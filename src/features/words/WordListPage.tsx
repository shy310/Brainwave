import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Check, PenLine, Play, Trash2, Volume2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { useFailed } from '@/lib/useFailed';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { askConfirm } from '@/ui/Confirm';
import { NoConnection } from '@/ui/NoConnection';
import { BackLink, PageHeader } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { Loading } from '@/ui/Wave';
import { lectureRepo, type Lecture } from '@/features/lectures/repo';
import { rate, reviewRepo } from '@/features/lectures/reviews';
import { cardKey, type CardState } from '@shared/srs';
import { ROUND } from '@shared/words';
import { canWrite, knownCount, languageName, listAsLecture, wordsOf } from './lists';
import { ListEditor } from './ListEditor';
import { Practice } from './Practice';
import { useWordVoice } from './useWordVoice';
import { WORD_TEXTS } from './wordTexts';

/** One word list: what is known, and rounds of practice (`?go=1`, so "back" leads here). */
export default function WordListPage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const tx = WORD_TEXTS[locale];
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const going = params.get('go') === '1';
  const { failed, failOr, attempt, retry } = useFailed();
  const [list, setList] = useState<Lecture | null | undefined>(undefined);
  const [states, setStates] = useState<Map<string, CardState>>(new Map());
  const [ear, setEar] = useState(false);
  const [editing, setEditing] = useState(false);
  const [notDeleted, setNotDeleted] = useState(false);
  const [round, setRound] = useState<{ n: number; words: number[] } | null>(null);
  useEffect(() => {
    Promise.all([lectureRepo.get(id), reviewRepo.list()]).then(([l, st]) => { setStates(st); setList(l); }).catch(failOr(() => setList(null)));
  }, [id, attempt, failOr]);

  const pairs = useMemo(() => wordsOf(list?.flashcards), [list]);
  const info = list?.flashcards?.words;
  const { voice, say } = useWordVoice(info?.lang ?? 'en');
  const stateOf = (i: number) => states.get(cardKey(id, pairs[i].word));
  /** Words due again first, then new ones, then what was written longest ago. */
  const order = () => {
    const now = Date.now(), all = pairs.map((_, i) => i), due = (i: number) => stateOf(i)?.due ?? Infinity;
    return [...all.filter((i) => due(i) <= now).sort((a, b) => due(a) - due(b)), ...all.filter((i) => !stateOf(i)), ...all.filter((i) => stateOf(i) && due(i) > now).sort((a, b) => due(a) - due(b))];
  };
  const begin = (except: number[] = []) => {
    const rest = order().filter((i) => !except.includes(i));
    setRound((r) => ({ n: (r?.n ?? 0) + 1, words: (rest.length ? rest : order()).slice(0, ROUND) }));
  };
  useEffect(() => { if (going && list && !round && pairs.length) begin(); if (!going) setRound(null); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [going, list, round]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (list === undefined) return <Loading label={t.common.loading} />;
  if (!list || !info || !pairs.length) return <div className="mx-auto max-w-2xl space-y-4"><BackLink to="/words" label={tx.back} /><Alert>{tx.notFound}</Alert></div>;

  const spelling = Boolean(info.spell?.length), known = knownCount(id, pairs, states), language = languageName(info.lang, locale);
  const save = async (patch: Partial<Lecture>) => { await lectureRepo.update(id, patch); setList((l) => l && { ...l, ...patch }); };

  if (going && round) {
    /** Words that aren't written yet or are due again, apart from this round's. */
    const waiting = pairs.filter((_, i) => !round.words.includes(i) && (!canWrite(stateOf(i)) || (stateOf(i)?.due ?? 0) <= Date.now())).length;
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <h1 className="sr-only">{list.title}</h1>
        <Practice key={round.n} tx={tx} lang={info.lang} all={pairs} round={round.words} isNew={(i) => !stateOf(i)} spelling={spelling} ear={ear} also={info.also ?? {}}
          onWritten={(i, right, helped) => {
            const had = stateOf(i), early = had && had.box > 0 && had.due > Date.now();
            // Practising more on the same day is good, but it doesn't push a word further into the future. Nor do ready-made letters.
            if (right && (early || (helped && had && had.box > 1))) return;
            const next = new Map(states);
            void rate(next, { key: cardKey(id, pairs[i].word), lectureId: id }, right ? 'good' : 'again').then(() => setStates(next));
          }}
          onAlso={(i, answer) => {
            const { word } = pairs[i], also = { ...info.also, [word]: [...(info.also?.[word] ?? []), answer].slice(-5) };
            void save({ flashcards: { ...list.flashcards!, words: { ...info, also } } }).catch(() => {});
            const next = new Map(states);
            void rate(next, { key: cardKey(id, word), lectureId: id }, 'good').then(() => setStates(next));
          }}
          more={Math.min(ROUND, waiting)} onMore={() => begin(round.words)} onStop={() => setParams({}, { replace: true })} />
      </div>
    );
  }

  if (editing) return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ListEditor tx={tx} start={{ name: list.title, lang: info.lang, pairs }} onCancel={() => setEditing(false)} onSave={async ({ name, lang, pairs: now, renamed }) => {
        await save(listAsLecture({ name, info: { ...info, lang }, pairs: now, tx, locale }));
        const next = new Map(states);
        for (const [from, to] of renamed) {
          const old = states.get(cardKey(id, from)), key = cardKey(id, to);
          if (old && !states.has(key)) { next.set(key, { ...old, key }); void reviewRepo.save({ ...old, key }).catch(() => {}); }
        }
        setStates(next);
        setEditing(false);
      }} />
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader back={{ to: '/words', label: tx.back }} title={list.title} subtitle={`${spelling ? tx.spelling : language} · ${known === pairs.length ? tx.allKnown : known ? tx.known(known, pairs.length) : tx.count(pairs.length)}`} />
      <Card className="space-y-4 p-4 sm:p-6">
        {spelling ? <p>{voice ? tx.spellingNote : tx.noVoiceSpelling(language)}</p>
          : voice ? <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><span aria-hidden="true" className="font-semibold">{tx.how}</span><Segmented label={tx.how} value={ear ? 'ear' : 'meaning'} onChange={(v) => setEar(v === 'ear')} options={[{ value: 'meaning', label: tx.byMeaning }, { value: 'ear', label: tx.byEar }]} /></div>
            : <p className="text-muted">{tx.noVoice(language)}</p>}
        <Button size="lg" icon={<Play className="size-5 rtl:-scale-x-100" weight="fill" />} onClick={() => setParams({ go: '1' })}>{tx.practise}</Button>
      </Card>
      <ul className="divide-y divide-line rounded-[var(--radius-card)] bg-surface px-4 shadow-[var(--shadow-soft)] sm:px-6">
        {pairs.map((p, i) => (
          <li key={p.word} className="flex min-h-14 items-center gap-3 py-2.5">
            <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', canWrite(stateOf(i)) ? 'bg-emerald-600 text-white' : 'border-2 border-line')}>{canWrite(stateOf(i)) ? <Check className="size-3.5" weight="bold" aria-label={tx.canWrite} /> : <span className="sr-only">{tx.remember}</span>}</span>
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere] sm:flex sm:gap-4"><bdi lang={info.lang} className="block font-semibold sm:flex-1">{p.word}</bdi>{p.meaning && <span className="block text-muted sm:flex-1"><bdi>{p.meaning}</bdi></span>}</span>
            {voice && <Button size="icon" variant="ghost" aria-label={tx.hearOf(p.word)} onClick={() => say(p.word)}><Volume2 className="size-5" aria-hidden="true" /></Button>}
          </li>
        ))}
      </ul>
      {!spelling && (
        <p className="text-muted">{tx.also} <Link to={`/lectures/${id}`} className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">{tx.toCards}</Link></p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={<PenLine className="size-4" />} onClick={() => setEditing(true)}>{tx.edit}</Button>
        <Button variant="ghost" icon={<Trash2 className="size-4" />} onClick={async () => {
          if (!await askConfirm({ message: tx.confirmDelete, action: 'delete' })) return;
          await lectureRepo.remove(id).then(() => navigate('/words', { replace: true }), () => setNotDeleted(true));
        }}>{t.common.delete}</Button>
      </div>
      {notDeleted && <Alert tone="error">{tx.deleteFailed}</Alert>}
    </div>
  );
}
