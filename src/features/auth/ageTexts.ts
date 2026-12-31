import type { Locale } from '@shared/locales';

export interface AgeTexts {
  title: string; born: string; day: string; month: string; year: string; why: string; age: (n: number) => string; check: string;
  parentTitle: string; parentBody: string; parentEmail: string; parentCheck: string; own: string; send: string;
  waitTitle: string; sending: string; sent: (email: string) => string; spam: string; notSent: (email: string) => string; until: (day: string) => string;
  help: (email: string) => string; look: string; still: string; again: string; other: string; sentAgain: string; slow: string; later: string; asked: string; failed: string; remove: string;
  nameOnce: string; nameStays: string; groupsTitle: string; groupsBody: string; toMaterial: string;
}

export const AGE_TEXTS: Record<Locale, AgeTexts> = {
  en: {
    title: 'One question first', born: 'When were you born?', day: 'Day', month: 'Month', year: 'Year', why: 'So that your account is set up the right way.', age: (n) => `Your age: ${n}`, check: 'Please check the date.',
    parentTitle: 'Ask a parent', parentBody: 'Before you can start, a parent has to say yes. We send them an email with a link.', parentEmail: 'Your parent’s email address', parentCheck: 'Please check the address.', own: 'That’s your own address. We need your parent’s.', send: 'Send the email',
    waitTitle: 'Waiting for your parent to approve', sending: 'Writing to your parent…', sent: (e) => `We wrote to ${e}. As soon as they approve, you can start. This page looks by itself.`, spam: 'Is nothing there? Then look in the spam folder together.',
    notSent: (e) => `The email to ${e} couldn’t be sent. You did nothing wrong. Please try again.`, until: (d) => `Without a yes by ${d}, we delete this account. You can make a new one at any time.`,
    help: (e) => `Questions? A parent can write to ${e}.`, look: 'Look again', still: 'No answer yet.', again: 'Send the email again', other: 'Use another address', sentAgain: 'We sent the email again.', later: 'That’s enough emails for today. You can send another one tomorrow.', asked: 'We also wrote to your parent. As soon as they approve, you can start.', slow: 'An email was sent a moment ago. Please wait a little before the next one.', failed: 'That didn’t work. Check your internet connection and try again.', remove: 'Delete this account',
    nameOnce: 'A first name or nickname is enough. It can’t be changed later.', nameStays: 'Your name stays as it is. A parent can write to us to change it.',
    groupsTitle: 'Study groups start at 13', groupsBody: 'Everything else in BrainWave is here for you.', toMaterial: 'To my material',
  },
  he: {
    title: 'קודם שאלה אחת', born: 'מתי נולדתם?', day: 'יום', month: 'חודש', year: 'שנה', why: 'כדי שנפתח לכם את החשבון המתאים.', age: (n) => `הגיל שלכם: ${n}`, check: 'כדאי לבדוק את התאריך.',
    parentTitle: 'צריך לשאול את ההורים', parentBody: 'לפני שמתחילים, אחד ההורים צריך לאשר. נשלח להם מייל עם קישור.', parentEmail: 'כתובת המייל של אחד ההורים', parentCheck: 'כדאי לבדוק את הכתובת.', own: 'זו הכתובת שלכם. צריך את הכתובת של אחד ההורים.', send: 'לשלוח את המייל',
    waitTitle: 'מחכים לאישור של ההורים', sending: 'כותבים להורים…', sent: (e) => `כתבנו אל ${e}. ברגע שיגיע אישור, אפשר להתחיל. העמוד הזה בודק לבד.`, spam: 'לא הגיע כלום? כדאי לבדוק יחד גם בתיקיית הספאם.',
    notSent: (e) => `לא הצלחנו לשלוח את המייל אל ${e}. לא עשיתם שום דבר לא נכון. אפשר לנסות שוב.`, until: (d) => `אם לא יגיע אישור עד ${d}, נמחק את החשבון. אפשר לפתוח חדש בכל רגע.`,
    help: (e) => `שאלות? אחד ההורים יכול לכתוב אל ${e}.`, look: 'לבדוק שוב', still: 'עדיין אין תשובה.', again: 'לשלוח את המייל שוב', other: 'כתובת אחרת', sentAgain: 'שלחנו את המייל שוב.', later: 'מספיק מיילים להיום. מחר אפשר לשלוח עוד אחד.', asked: 'כתבנו גם לאחד ההורים. ברגע שיגיע אישור, אפשר להתחיל.', slow: 'רגע לפני כן כבר נשלח מייל. כדאי לחכות קצת לפני הבא.', failed: 'זה לא הצליח. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.', remove: 'למחוק את החשבון הזה',
    nameOnce: 'מספיק שם פרטי או כינוי. אי אפשר לשנות אותו אחר כך.', nameStays: 'השם נשאר כמו שהוא. אחד ההורים יכול לכתוב לנו כדי לשנות אותו.',
    groupsTitle: 'קבוצות לימוד מתחילות בגיל 13', groupsBody: 'כל השאר ב־BrainWave מחכה לכם.', toMaterial: 'לחומר שלי',
  },
  ar: {
    title: 'سؤال واحد أولًا', born: 'متى وُلدت؟', day: 'اليوم', month: 'الشهر', year: 'السنة', why: 'كي نجهّز لك الحساب المناسب.', age: (n) => `عمرك: ${n}`, check: 'تحقق من التاريخ من فضلك.',
    parentTitle: 'اسأل أحد والديك', parentBody: 'قبل أن تبدأ، يجب أن يوافق أحد والديك. سنرسل إليه رسالة فيها رابط.', parentEmail: 'البريد الإلكتروني لأحد والديك', parentCheck: 'تحقق من العنوان من فضلك.', own: 'هذا عنوانك أنت. نحتاج إلى عنوان أحد والديك.', send: 'أرسل الرسالة',
    waitTitle: 'في انتظار موافقة أحد والديك', sending: 'نكتب إلى والديك…', sent: (e) => `كتبنا إلى ${e}. ما إن تصل الموافقة يمكنك أن تبدأ. تتحقق هذه الصفحة وحدها.`, spam: 'لم يصل شيء؟ ابحثا معًا في مجلد الرسائل غير المرغوبة أيضًا.',
    notSent: (e) => `تعذّر إرسال الرسالة إلى ${e}. لم تفعل شيئًا خاطئًا. حاول مرة أخرى.`, until: (d) => `إن لم تصل الموافقة حتى ${d}، نحذف هذا الحساب. يمكنك فتح حساب جديد في أي وقت.`,
    help: (e) => `أسئلة؟ يمكن لأحد والديك أن يكتب إلى ${e}.`, look: 'تحقق مرة أخرى', still: 'لا جواب بعد.', again: 'أرسل الرسالة مرة أخرى', other: 'عنوان آخر', sentAgain: 'أرسلنا الرسالة مرة أخرى.', later: 'تكفي هذه الرسائل اليوم. يمكنك إرسال رسالة أخرى غدًا.', asked: 'كتبنا أيضًا إلى أحد والديك. ما إن تصل الموافقة يمكنك أن تبدأ.', slow: 'أُرسلت رسالة قبل لحظات. انتظر قليلًا قبل الرسالة التالية.', failed: 'لم ينجح ذلك. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.', remove: 'احذف هذا الحساب',
    nameOnce: 'يكفي الاسم الأول أو لقب. لا يمكن تغييره لاحقًا.', nameStays: 'يبقى اسمك كما هو. يمكن لأحد والديك أن يكتب إلينا لتغييره.',
    groupsTitle: 'مجموعات الدراسة تبدأ من عمر 13', groupsBody: 'كل ما عدا ذلك في BrainWave متاح لك.', toMaterial: 'إلى موادي',
  },
  ru: {
    title: 'Сначала один вопрос', born: 'Когда вы родились?', day: 'День', month: 'Месяц', year: 'Год', why: 'Чтобы правильно настроить аккаунт.', age: (n) => `Ваш возраст: ${n}`, check: 'Проверьте дату, пожалуйста.',
    parentTitle: 'Спросите родителей', parentBody: 'Прежде чем начать, нужно разрешение мамы, папы или опекуна. Мы отправим им письмо со ссылкой.', parentEmail: 'Почта одного из родителей', parentCheck: 'Проверьте адрес, пожалуйста.', own: 'Это ваш собственный адрес. Нужен адрес родителя.', send: 'Отправить письмо',
    waitTitle: 'Ждём разрешения родителей', sending: 'Пишем вашим родителям…', sent: (e) => `Мы написали на ${e}. Как только родители разрешат, можно начинать. Страница проверяет сама.`, spam: 'Письма нет? Загляните вместе в папку «Спам».',
    notSent: (e) => `Не удалось отправить письмо на ${e}. Вы всё сделали правильно. Попробуйте ещё раз.`, until: (d) => `Если разрешения не будет до ${d}, мы удалим этот аккаунт. Новый можно создать в любое время.`,
    help: (e) => `Есть вопросы? Родитель может написать на ${e}.`, look: 'Проверить снова', still: 'Ответа пока нет.', again: 'Отправить письмо ещё раз', other: 'Другой адрес', sentAgain: 'Мы отправили письмо ещё раз.', later: 'На сегодня писем достаточно. Завтра можно отправить ещё одно.', asked: 'Мы написали и твоим родителям. Как только они разрешат, можно начинать.', slow: 'Письмо только что отправлено. Подождите немного перед следующим.', failed: 'Не получилось. Проверьте интернет и попробуйте ещё раз.', remove: 'Удалить этот аккаунт',
    nameOnce: 'Достаточно имени или прозвища. Потом его нельзя изменить.', nameStays: 'Имя останется таким. Родитель может написать нам, чтобы изменить его.',
    groupsTitle: 'Учебные группы — с 13 лет', groupsBody: 'Всё остальное в BrainWave доступно.', toMaterial: 'К моим материалам',
  },
};
