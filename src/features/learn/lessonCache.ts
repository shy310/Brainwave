import { useState } from 'react';
import { storage } from '@/lib/storage';
import { DIFFICULTIES, LessonSchema, type Difficulty, type Lesson } from '@shared/learn';

/** One saved lesson per topic, language, grade and difficulty. */
export const lessonKey = (topicId: string, locale: string, grade: string, difficulty: Difficulty) =>
  `bw.lesson.${topicId}.${locale}.${grade}${difficulty === 'normal' ? '' : `.${difficulty}`}`;

export const readLesson = (key: string): Lesson | null => {
  try {
    const parsed = LessonSchema.safeParse(JSON.parse(storage.get(key) ?? 'null'));
    return parsed.success ? parsed.data : null;
  } catch { return null; }
};

/** The lesson as plain text, so a quiz can ask about exactly what it taught. */
export const lessonText = (l: Lesson) => [
  l.hook,
  ...l.sections.map((s) => `${s.heading}\n${s.body}`),
  `Example: ${l.example.problem}\n${l.example.steps.join('\n')}\nAnswer: ${l.example.answer}`,
  `Key points:\n${l.keyPoints.join('\n')}`,
].join('\n\n').slice(0, 8000);

const DIFFICULTY_KEY = 'bw.difficulty';

/** The level a student picked last, shared by lessons and quizzes. */
export const useDifficulty = () => {
  const [level, setLevel] = useState<Difficulty>(() => {
    const saved = storage.get(DIFFICULTY_KEY);
    return (DIFFICULTIES as readonly string[]).includes(saved ?? '') ? saved as Difficulty : 'normal';
  });
  const set = (d: Difficulty) => { setLevel(d); storage.set(DIFFICULTY_KEY, d); };
  return [level, set] as const;
};
