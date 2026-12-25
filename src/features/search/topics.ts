/** Topics of Learn by name. The curriculum is heavy, so this file is only loaded by the search page. */
import { bandForGrade, BANDS, COURSES, type Band, type Course, type Subject, type Topic } from '@shared/curriculum';
import type { Grade } from '@shared/grades';
import { LOCALES, type Locale } from '@shared/locales';
import { FINDS, findTools, fit, repaired } from './finds';

export interface TopicHit { id: string; title: string; subject: Subject; band: Band }

const every = COURSES.flatMap((c) => c.units.flatMap((unit) => unit.topics.map((topic) => ({ course: c, unit, topic }))));

/** The best topics, and of equally good ones those near the student's own grade. */
export const searchTopics = (query: string, locale: Locale, grade: Grade | undefined, most: number): TopicHit[] => {
  const hit = (course: Course, topic: Topic): TopicHit => ({ id: topic.id, title: topic.title[locale], subject: course.subject, band: course.band });
  const own = grade ? BANDS.indexOf(bandForGrade(grade)) : 4;
  const find = (q: string) => every.map(({ course, unit, topic }) => ({
    ...hit(course, topic),
    score: fit(q, topic.title[locale], `${topic.description[locale]} ${unit.title[locale]} ${LOCALES.filter((l) => l !== locale).map((l) => topic.title[l]).join(' ')}`), far: Math.abs(BANDS.indexOf(course.band) - own),
  })).filter((x) => x.score > 0).sort((a, b) => b.score - 4 * b.far - (a.score - 4 * a.far)).slice(0, most);
  let list = find(query);
  if (!list.length) {
    const better = repaired(query, every.map((x) => `${x.topic.title[locale]} ${x.unit.title[locale]}`));
    if (better) list = find(better);
  }
  // What the best tool for it belongs to: "derivative" also leads to "Differentiation", which doesn't have the word in its name.
  const tool = findTools(query, locale, 1)[0];
  const more = every.filter(({ topic }) => tool && FINDS[tool.id].topics?.[topic.id] !== undefined && !list.some((x) => x.id === topic.id))
    .map(({ course, topic }) => ({ ...hit(course, topic), far: Math.abs(BANDS.indexOf(course.band) - own) })).sort((a, b) => a.far - b.far);
  return [...list, ...more].slice(0, most).map(({ id, title, subject, band }) => ({ id, title, subject, band }));
};
