import type { Locale } from '@shared/locales';

/** What Wave says. Short, useful or a little cheeky, never about guilt. Each one waits its turn before it comes back. */
export type Saying = 'hello' | 'back' | 'caught' | 'ready' | 'quiet' | 'fine' | 'three' | 'done' | 'wake' | 'poke' | 'trouble' | 'solved';
export const LINES: Record<Locale, Record<Saying, string[]>> = {
  en: {
    hello: ['Got a lecture for me?', 'What are we learning?', 'I’m thirsty for notes.'], back: ['You’re here! I kept your place.', 'There you are! I missed the questions.'],
    caught: ['Got it!', 'Oof, a heavy one.', 'Mine now. I mean ours.'], ready: ['Ta-da! Your notes.', 'Done. I only spilled a little.', 'Fresh notes!'], quiet: ['Shh… I’m waiting.', 'Is that all? I’m listening.'],
    fine: ['All right, you’ve got this.', 'Good. I’ll hold on to it.'], three: ['Look at you go!', 'You’re on a roll!', 'Again! Again!'],
    done: ['You did all of it!', 'That’s in your head now.', 'I told everyone. Well, my spark.'],
    wake: ['I wasn’t asleep.', 'I was thinking. With my eyes shut.'], poke: ['That tickles!', 'Splash!', 'I’m mostly water, you know.', 'Hey! Again.'],
    trouble: ['No internet. I’m on it.', 'Hold on, something came loose.'], solved: ['There. We’re back.', 'Fixed it. With water. Don’t ask.'],
  },
  he: {
    hello: ['יש הרצאה בשבילי?', 'מה לומדים היום?', 'אני צמא לסיכומים.'], back: ['איזה כיף, חזרת! שמרתי לך את המקום.', 'הנה מי שחיכיתי לו!'],
    caught: ['תפסתי!', 'אוף, כבד.', 'שלי. כלומר, שלנו.'], ready: ['טא־דם! הסיכום מוכן.', 'מוכן. נשפך רק קצת.', 'סיכום טרי!'], quiet: ['ששש… אני מחכה.', 'זה הכול? אני מקשיב.'],
    fine: ['סבבה, זה אצלכם.', 'טוב, אני שומר אותו אצלי.'], three: ['הולך לנו!', 'איזה רצף!', 'עוד! עוד!'],
    done: ['סיימתם הכול!', 'עכשיו זה בראש.', 'סיפרתי לכולם. טוב, לניצוץ שלי.'],
    wake: ['לא ישנתי.', 'חשבתי. בעיניים עצומות.'], poke: ['זה מדגדג!', 'שפריץ!', 'אני בעיקר מים, כן?', 'היי! עוד פעם.'],
    trouble: ['אין אינטרנט. אני מטפל בזה.', 'רגע, משהו השתחרר.'], solved: ['זהו, חזרנו.', 'תיקנתי. עם מים. אל תשאלו.'],
  },
  ar: {
    hello: ['هل لديك محاضرة لي؟', 'ماذا نتعلم اليوم؟', 'أنا عطشان للملخصات.'], back: ['أهلًا بعودتك! حفظت لك مكانك.', 'ها أنت هنا! اشتقت إلى الأسئلة.'],
    caught: ['أمسكتها!', 'أوه، ثقيلة.', 'لي. أقصد: لنا.'], ready: ['ها هو الملخص!', 'انتهيت. انسكب القليل فقط.', 'ملخص طازج!'], quiet: ['ششش… أنا أنتظر.', 'هل هذا كل شيء؟ أنا أسمع.'],
    fine: ['حسنًا، أنت قادر على هذا.', 'طيب، سأحتفظ به.'], three: ['سلسلة رائعة!', 'يا لها من سلسلة!', 'مرة أخرى!'],
    done: ['أنهيت كل شيء!', 'صار هذا في رأسك.', 'أخبرت الجميع. أعني شرارتي.'],
    wake: ['لم أكن نائمًا.', 'كنت أفكر. وعيناي مغمضتان.'], poke: ['هذا يدغدغ!', 'رشّة ماء!', 'أنا ماء في معظمي.', 'هيا! مرة أخرى.'],
    trouble: ['لا يوجد إنترنت. أنا أهتم بالأمر.', 'لحظة، شيء ما انفصل.'], solved: ['ها قد عدنا.', 'أصلحته. بالماء. لا تسأل.'],
  },
  ru: {
    hello: ['Есть лекция для меня?', 'Что сегодня учим?', 'Жажду конспектов.'], back: ['С возвращением! Я сохранил место.', 'А вот и ты! Я скучал по вопросам.'],
    caught: ['Поймал!', 'Ух, тяжёлая.', 'Моё. То есть наше.'], ready: ['Та-дам! Твой конспект.', 'Готово. Пролил совсем чуть-чуть.', 'Свежий конспект!'], quiet: ['Тсс… я жду.', 'Это всё? Я слушаю.'],
    fine: ['Хорошо, у тебя получится.', 'Ладно, подержу у себя.'], three: ['Ого, как идёт!', 'Вот это серия!', 'Ещё! Ещё!'],
    done: ['Всё пройдено!', 'Теперь это в голове.', 'Я всем рассказал. Ну, своей искре.'],
    wake: ['Я не спал.', 'Я думал. С закрытыми глазами.'], poke: ['Щекотно!', 'Плюх!', 'Я почти весь из воды.', 'Эй! Ещё раз.'],
    trouble: ['Нет интернета. Я этим займусь.', 'Погоди, что-то отошло.'], solved: ['Вот, мы снова на связи.', 'Починил. Водой. Не спрашивай.'],
  },
};
