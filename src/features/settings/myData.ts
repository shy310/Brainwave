// Everything a student has in BrainWave, as one file they can keep: pages to read, cards for Anki, and all of it as data.
import type { Locale } from '@shared/locales';
import { textOf, type Essay } from '@shared/essay';
import { flush } from '@/lib/outbox';
import { isMissingTable } from '@/lib/connection';
import { knownAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { essays } from '@/features/essay/plans';
import { formatTime } from '@/features/lectures/audio';
import { ankiTsv, fileName, zipStore } from '@/features/lectures/exporters';
import { notesLabels, notesLocale, notesToHtml } from '@/features/lectures/notesExport';
import { isTimed, type Lecture } from '@/features/lectures/repo';
import { allChats } from '@/features/tutor/chats';
import type { MyDataTexts } from './myDataTexts';

/** Each table with the student's own rows: whose row it is, what to sort by, and how many rows to ask for at once (a lecture is big). */
const TABLES: Record<string, [owner: string, key: string, page: number]> = {
  profiles: ['id', 'id', 10], topic_progress: ['user_id', 'topic_id', 1000], study_days: ['user_id', 'day', 1000],
  class_slots: ['user_id', 'id', 1000], deadlines: ['user_id', 'id', 1000], exams: ['user_id', 'id', 1000], reminder_settings: ['user_id', 'user_id', 10],
  lectures: ['user_id', 'id', 20], lecture_folders: ['user_id', 'id', 1000], card_reviews: ['user_id', 'card_key', 1000], mistakes: ['user_id', 'key', 500],
  media: ['user_id', 'id', 50], essays: ['user_id', 'id', 100], grader_tasks: ['user_id', 'id', 100],
};
type Row = Record<string, unknown>;

/** All rows, or an error: a file with a part missing would look complete. */
const rowsOf = async (table: string, user: string): Promise<Row[]> => {
  const [owner, key, page] = TABLES[table], out: Row[] = [];
  for (;;) {
    const { data, error } = await supabase!.from(table).select('*').eq(owner, user).order(key).range(out.length, out.length + page - 1);
    if (isMissingTable(error)) return []; // its migration hasn't been run: nobody has any
    if (error) throw error;
    out.push(...(data as Row[]));
    if (data.length < page) return out;
  }
};

/** What a student without an account has: this browser's own keys, but nothing about the device itself. */
const onDevice = (): Row => {
  const out: Row = {};
  for (const k of Object.keys(localStorage).sort()) {
    if (!k.startsWith('bw.') || /^bw\.(push|scroll|outbox)/.test(k)) continue;
    const raw = localStorage.getItem(k)!;
    try { out[k.slice(3)] = JSON.parse(raw); } catch { out[k.slice(3)] = raw; }
  }
  return out;
};

export interface MyData { lectures: Lecture[]; essays: Essay[]; data: Row }
export const collect = async (): Promise<MyData> => {
  const user = knownAccount();
  if (!supabase) {
    const data = onDevice();
    return { lectures: Array.isArray(data.lectures) ? data.lectures as Lecture[] : [], essays: essays.here(), data };
  }
  if (!user) throw new Error('Not signed in');
  await flush();
  const data: Row = { email: user.email };
  for (const table of Object.keys(TABLES)) data[table] = await rowsOf(table, user.id);
  data.chats_on_this_device = allChats();
  return { lectures: data.lectures as Lecture[], essays: await essays.list(), data };
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** A lecture as a page that opens in any browser, without the app and without internet. */
export const lecturePage = (l: Pick<Lecture, 'title' | 'notes' | 'segments' | 'source'>, title: string, transcriptTitle: string, app: Locale): string => {
  const locale = l.notes ? notesLocale(l.notes, app) : app;
  const said = l.segments.filter((s) => s.text.trim() || s.jots?.length);
  return `<!DOCTYPE html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
<style>body{font:1.05rem/1.6 system-ui,sans-serif;max-width:44rem;margin:2rem auto;padding:0 1.25rem;color:#0b2559}h1,h2{line-height:1.25}h2{color:#0064e6;margin-top:2rem}p{white-space:pre-wrap}small{color:#4d6182}</style></head><body>
${l.notes ? notesToHtml(title, l.notes, notesLabels(locale), locale) : `<h1 dir="auto">${esc(title)}</h1>`}
${said.length ? `<h2 dir="auto">${esc(transcriptTitle)}</h2>\n${said.map((s) => `<p dir="auto">${isTimed(l) ? `<small>${formatTime(s.start)}</small> ` : ''}${esc(s.text.trim())}</p>${(s.jots ?? []).map((j) => `<p dir="auto"><b>✎ ${esc(j.text)}</b></p>`).join('')}`).join('\n')}` : ''}
</body></html>
`;
};

/** Pure: the files in the zip. Two lectures with one name get two files. */
export const filesOf = ({ lectures, essays: written, data }: MyData, o: { t: MyDataTexts; untitled: string; transcript: string; locale: Locale }): { name: string; text: string }[] => {
  const used = new Set<string>();
  const place = (folder: string, title: string, ext: string) => {
    for (let n = 1; ; n++) {
      const name = `${folder}/${fileName(n === 1 ? title : `${title.slice(0, 70)} (${n})`, ext)}`;
      if (!used.has(name.toLowerCase())) { used.add(name.toLowerCase()); return name; }
    }
  };
  const named = lectures.map((l) => ({ l, title: l.title?.trim() || l.notes?.title?.trim() || o.untitled }));
  return [
    ...named.filter(({ l }) => l.notes || l.segments?.some((s) => s.text.trim())).map(({ l, title }) => ({ name: place(o.t.lectures, title, 'html'), text: lecturePage({ ...l, segments: l.segments ?? [] }, title, o.transcript, o.locale) })),
    ...named.filter(({ l }) => l.flashcards?.cards?.length).map(({ l, title }) => ({ name: place(o.t.cards, title, 'txt'), text: ankiTsv(title, l.flashcards!.cards) })),
    ...written.map((e) => ({
      name: place(o.t.essays, e.question.trim().slice(0, 70) || o.untitled, 'txt'),
      text: [e.question, e.answer, ...e.points.flatMap((p) => [p.text, p.evidence, p.why]), e.other, e.reply, textOf(e) && `──────────\n\n${textOf(e)}`].filter((s) => s.trim()).join('\n\n'),
    })),
    { name: `${o.t.everything}.json`, text: JSON.stringify(data, null, 2) },
  ];
};

export const zipOf = (files: { name: string; text: string }[]): Blob => {
  const enc = new TextEncoder();
  return new Blob([zipStore(files.map((f) => ({ name: f.name, data: enc.encode(f.text) }))) as BlobPart], { type: 'application/zip' });
};
