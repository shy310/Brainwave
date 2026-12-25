import type { Locale } from '@shared/locales';
import { gradeBand, isYoung, type Grade } from '@shared/grades';

/** What to suggest on a page where the student can ask for anything. */
export interface Ideas { placeholder: string; video: string[]; podcast: string[]; tutor: string[] }

/** Up to grade 3, and grades 4 to 8. Older students get the suggestions in the main texts. */
const IDEAS: Record<'young' | 'middle', Record<Locale, Ideas>> = {
  young: {
    en: { placeholder: 'e.g. Why do cats purr? · How do planes stay up? · Adding to 20', video: ['Why does the moon change its shape?', 'How does a seed become a tree?', 'What is half of something?'], podcast: ['Why did the dinosaurs disappear?', 'Why is the sea salty?', 'How do bees make honey?'], tutor: ['Ask me an animal riddle', 'Help me add 8 + 5', 'Why is the sky blue?'] },
    he: { placeholder: 'למשל: למה חתולים מגרגרים? · איך מטוס נשאר באוויר? · חיבור עד 20', video: ['למה הירח משנה צורה?', 'איך זרע נהיה עץ?', 'מה זה חצי של משהו?'], podcast: ['למה הדינוזאורים נעלמו?', 'למה הים מלוח?', 'איך דבורים מכינות דבש?'], tutor: ['לשאול אותי חידה על חיות', 'לעזור לי לחשב 8 + 5', 'למה השמיים כחולים?'] },
    ar: { placeholder: 'مثال: لماذا تخرخر القطط؟ · كيف تبقى الطائرة في الجو؟ · الجمع حتى 20', video: ['لماذا يتغيّر شكل القمر؟', 'كيف تصبح البذرة شجرة؟', 'ما هو نصف الشيء؟'], podcast: ['لماذا اختفت الديناصورات؟', 'لماذا ماء البحر مالح؟', 'كيف يصنع النحل العسل؟'], tutor: ['اسألني لغزًا عن الحيوانات', 'ساعدني في جمع 8 + 5', 'لماذا السماء زرقاء؟'] },
    ru: { placeholder: 'Например: Почему кошки мурлычут? · Как летает самолёт? · Сложение до 20', video: ['Почему Луна меняет форму?', 'Как из семечка вырастает дерево?', 'Что такое половина?'], podcast: ['Почему исчезли динозавры?', 'Почему море солёное?', 'Как пчёлы делают мёд?'], tutor: ['Загадай мне загадку о животных', 'Помоги сложить 8 + 5', 'Почему небо голубое?'] },
  },
  middle: {
    en: { placeholder: 'e.g. How do volcanoes erupt? · Adding fractions · Life in ancient Egypt', video: ['Why do we have seasons?', 'How do you add fractions?', 'How did the Egyptians build the pyramids?'], podcast: ['What lives in the deepest sea?', 'How do vaccines work?', 'Who invented the numbers we use?'], tutor: ['Help me understand this topic', 'Check my answer to a problem', 'Quiz me with one question'] },
    he: { placeholder: 'למשל: איך מתפרץ הר געש? · חיבור שברים · החיים במצרים העתיקה', video: ['למה יש עונות שנה?', 'איך מחברים שברים?', 'איך בנו המצרים את הפירמידות?'], podcast: ['מי חי במעמקי הים?', 'איך חיסונים עובדים?', 'מי המציא את הספרות שלנו?'], tutor: ['עזרו לי להבין את הנושא', 'בדקו את התשובה שלי לתרגיל', 'תנו לי שאלה אחת לתרגול'] },
    ar: { placeholder: 'مثال: كيف يثور البركان؟ · جمع الكسور · الحياة في مصر القديمة', video: ['لماذا توجد فصول السنة؟', 'كيف نجمع الكسور؟', 'كيف بنى المصريون الأهرامات؟'], podcast: ['من يعيش في أعماق البحر؟', 'كيف تعمل اللقاحات؟', 'من اخترع الأرقام التي نستخدمها؟'], tutor: ['ساعدني على فهم هذا الموضوع', 'تحقق من إجابتي عن مسألة', 'اختبرني بسؤال واحد'] },
    ru: { placeholder: 'Например: Как извергается вулкан? · Сложение дробей · Жизнь в Древнем Египте', video: ['Почему бывают времена года?', 'Как складывать дроби?', 'Как египтяне строили пирамиды?'], podcast: ['Кто живёт на дне океана?', 'Как работают вакцины?', 'Кто придумал наши цифры?'], tutor: ['Помоги разобраться в этой теме', 'Проверь моё решение задачи', 'Задай мне один вопрос'] },
  },
};

export const ideasFor = (grade: Grade | undefined, locale: Locale): Ideas | null => {
  if (!grade) return null;
  if (isYoung(grade)) return IDEAS.young[locale];
  return ['elementary', 'middle'].includes(gradeBand(grade)) ? IDEAS.middle[locale] : null;
};
