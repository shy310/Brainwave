import type { Locale } from '@shared/locales';

export interface MyDataTexts {
  row: string; body: string; device: string; not: string; button: string; busy: string; done: string; failed: string;
  /** Names of the folders in the file. */
  lectures: string; cards: string; essays: string; everything: string;
}

export const MY_DATA_TEXTS: Record<Locale, MyDataTexts> = {
  en: {
    row: 'Download everything', body: 'One file (.zip) with your lectures and notes to read in any browser, your flashcards for Anki, your essays, and the rest of your data for other programs.',
    device: 'Chats with the tutor come from this device only.', not: 'Recordings aren’t in it. You can download each one on its lecture’s page.',
    button: 'Download my data', busy: 'Collecting your data…', done: 'Your file is ready.', failed: 'Couldn’t collect everything, so nothing was downloaded. Check your internet connection and try again.',
    lectures: 'Lectures', cards: 'Flashcards', essays: 'Essays', everything: 'everything',
  },
  he: {
    row: 'להוריד את הכול', body: 'קובץ אחד (\u2066.zip\u2069) עם ההרצאות והסיכומים לקריאה בכל דפדפן, הכרטיסיות בשביל Anki, החיבורים, וכל שאר הנתונים בשביל תוכנות אחרות.',
    device: 'השיחות עם המורה נלקחות רק מהמכשיר הזה.', not: 'ההקלטות לא נכללות. אפשר להוריד כל אחת בעמוד ההרצאה שלה.',
    button: 'להוריד את הנתונים שלי', busy: 'אוספים את הנתונים…', done: 'הקובץ מוכן.', failed: 'לא הצלחנו לאסוף את הכול, ולכן לא ירד שום קובץ. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.',
    lectures: 'הרצאות', cards: 'כרטיסיות', essays: 'חיבורים', everything: 'הכול',
  },
  ar: {
    row: 'نزّل كل شيء', body: 'ملف واحد (\u2066.zip\u2069) فيه محاضراتك وملخصاتها لتقرأها في أي متصفح، وبطاقاتك لبرنامج Anki، ومقالاتك، وبقية بياناتك لبرامج أخرى.',
    device: 'المحادثات مع المعلّم تؤخذ من هذا الجهاز فقط.', not: 'التسجيلات ليست فيه. يمكنك تنزيل كل تسجيل من صفحة محاضرته.',
    button: 'نزّل بياناتي', busy: 'نجمع بياناتك…', done: 'ملفك جاهز.', failed: 'لم نتمكن من جمع كل شيء، لذلك لم يُنزَّل أي ملف. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.',
    lectures: 'المحاضرات', cards: 'البطاقات', essays: 'المقالات', everything: 'كل البيانات',
  },
  ru: {
    row: 'Скачать всё', body: 'Один файл (.zip): лекции и конспекты, которые откроет любой браузер, карточки для Anki, эссе и остальные данные для других программ.',
    device: 'Чаты с репетитором берутся только с этого устройства.', not: 'Записей в нём нет. Каждую можно скачать на странице её лекции.',
    button: 'Скачать мои данные', busy: 'Собираем ваши данные…', done: 'Файл готов.', failed: 'Не удалось собрать всё, поэтому файл не скачан. Проверьте интернет и попробуйте ещё раз.',
    lectures: 'Лекции', cards: 'Карточки', essays: 'Эссе', everything: 'все данные',
  },
};
