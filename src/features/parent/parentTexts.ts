import type { Locale } from '@shared/locales';

export interface ParentTexts {
  title: string; account: string; askTitle: string; what: string[]; privacy: string; until: (day: string) => string; yes: string; no: string;
  openTitle: string; thanks: string; mailed: string; saidYes: (day: string) => string; show: string; loading: string; failed: string;
  name: string; grade: string; none: string; counts: Record<'lectures' | 'media' | 'essays' | 'card_reviews' | 'mistakes' | 'topic_progress' | 'study_days' | 'exams' | 'deadlines' | 'class_slots' | 'grader_tasks' | 'ai_reports', string>;
  download: string; downloadBody: string; done: string; recordings: string; recordingsBody: string; recording: string;
  remove: string; removeBody: string; sure: string; removed: string; removedBody: string;
  lost: string; lostBody: string; noLink: string; noLinkBody: string; email: string; check: string; sendLink: string; linkSent: string; contact: (email: string) => string;
}

export const PARENT_TEXTS: Record<Locale, ParentTexts> = {
  en: {
    title: 'For parents', account: 'Account', askTitle: 'May your child use BrainWave?',
    what: [
      'BrainWave is a study app. Lessons, texts and recordings become notes, quizzes and flashcards.',
      'We keep what learning needs: your child’s email address, first name or nickname, school year, languages and the day they turn 13, what they study (with recordings they choose to keep) and their results. We also keep your address.',
      'Questions, files and recordings go to our AI providers only to do what your child asked for.',
      'There are no ads, and we never sell data. A child’s account can’t share anything, join groups or change its name.',
      'You can look at everything or have it deleted, at any time: on this page, or by replying to our email.',
    ],
    privacy: 'How we handle data', until: (d) => `Without a yes by ${d}, we delete the account.`, yes: 'I’m the parent, and I say yes', no: 'No, delete the account',
    openTitle: 'Your child’s account', thanks: 'Thank you! Your child can start now.', mailed: 'We’ve sent you an email with a new link to their data.', saidYes: (d) => `You said yes on ${d}.`, show: 'Show my child’s data', loading: 'Collecting everything…', failed: 'That didn’t work. Check your internet connection and try again.',
    name: 'Name', grade: 'School year', none: 'Nothing yet',
    counts: { lectures: 'Lectures', media: 'Videos and podcasts', essays: 'Essays', card_reviews: 'Flashcards practised', mistakes: 'Questions to practise again', topic_progress: 'Topics started', study_days: 'Days studied', exams: 'Exams', deadlines: 'Deadlines', class_slots: 'Lessons in the timetable', grader_tasks: 'Checked answers', ai_reports: 'Reported mistakes' },
    download: 'Download everything', downloadBody: 'One file (.zip): lectures and notes to read in any browser, and all other data.', done: 'The file is ready.', recordings: 'Recordings', recordingsBody: 'These links work for one hour.', recording: 'Recording',
    remove: 'Delete the account', removeBody: 'The account, everything in it and all recordings are deleted for good. Nobody can bring them back.', sure: 'Delete everything', removed: 'The account is deleted', removedBody: 'Everything we kept about your child in it is gone.',
    lost: 'This link doesn’t work any more', lostBody: 'A link works for 7 days, and a yes can be given once. A newer email may also have replaced it. You can get a new link here.', noLink: 'For parents', noLinkBody: 'This page opens with the link from our email.', email: 'Your email address', check: 'Please check the address.', sendLink: 'Send me a new link', linkSent: 'If a child’s account belongs to this address, a new link is on its way. Please look in the spam folder too.', contact: (e) => `Questions? Write to ${e}.`,
  },
  he: {
    title: 'להורים', account: 'חשבון', askTitle: 'לאשר לילד או לילדה להשתמש ב־BrainWave?',
    what: [
      'BrainWave היא אפליקציית לימודים. שיעורים, טקסטים והקלטות הופכים בה לסיכומים, לחידונים ולכרטיסיות.',
      'אנחנו שומרים מה שצריך ללימודים: כתובת המייל של הילד או הילדה, שם פרטי או כינוי, כיתה, שפות והיום שבו ימלאו להם 13, מה הם לומדים (כולל הקלטות שבחרו לשמור) והתוצאות שלהם. אנחנו שומרים גם את הכתובת שלכם.',
      'שאלות, קבצים והקלטות נשלחים לספקי ה־AI שלנו רק כדי לבצע את מה שהילד או הילדה ביקשו.',
      'אין פרסומות, ואנחנו אף פעם לא מוכרים מידע. מחשבון של ילד אי אפשר לשתף, להצטרף לקבוצות או לשנות את השם.',
      'אפשר בכל רגע לראות הכול או לבקש למחוק: בעמוד הזה, או בתשובה למייל שלנו.',
    ],
    privacy: 'איך אנחנו שומרים על מידע', until: (d) => `אם לא יגיע אישור עד ${d}, נמחק את החשבון.`, yes: 'כן, אני ההורה ואני בעד', no: 'לא, למחוק את החשבון',
    openTitle: 'החשבון של הילד או הילדה', thanks: 'תודה! אפשר להתחיל ללמוד.', mailed: 'שלחנו לכם מייל עם קישור חדש למידע.', saidYes: (d) => `האישור ניתן ב־${d}.`, show: 'להציג את המידע', loading: 'אוספים את הכול…', failed: 'זה לא הצליח. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.',
    name: 'שם', grade: 'כיתה', none: 'עדיין אין כלום',
    counts: { lectures: 'הרצאות', media: 'סרטונים ופודקאסטים', essays: 'חיבורים', card_reviews: 'כרטיסיות שתורגלו', mistakes: 'שאלות לתרגול חוזר', topic_progress: 'נושאים שהתחילו', study_days: 'ימי לימוד', exams: 'מבחנים', deadlines: 'מועדי הגשה', class_slots: 'שיעורים במערכת', grader_tasks: 'תשובות שנבדקו', ai_reports: 'טעויות שדווחו' },
    download: 'להוריד את הכול', downloadBody: 'קובץ אחד (\u2066.zip\u2069): הרצאות וסיכומים לקריאה בכל דפדפן, וכל שאר הנתונים.', done: 'הקובץ מוכן.', recordings: 'הקלטות', recordingsBody: 'הקישורים האלה עובדים שעה אחת.', recording: 'הקלטה',
    remove: 'מחיקת החשבון', removeBody: 'החשבון, כל מה שיש בו וכל ההקלטות נמחקים לתמיד. אי אפשר לשחזר אותם.', sure: 'למחוק את הכול', removed: 'החשבון נמחק', removedBody: 'כל מה ששמרנו בו על הילד או הילדה נמחק.',
    lost: 'הקישור הזה כבר לא עובד', lostBody: 'קישור עובד 7 ימים, ואפשר לאשר בו פעם אחת. ייתכן גם שמייל חדש יותר החליף אותו. כאן אפשר לקבל קישור חדש.', noLink: 'להורים', noLinkBody: 'העמוד הזה נפתח עם הקישור מהמייל שלנו.', email: 'כתובת המייל שלכם', check: 'כדאי לבדוק את הכתובת.', sendLink: 'לשלוח לי קישור חדש', linkSent: 'אם יש חשבון של ילד עם הכתובת הזאת, קישור חדש כבר בדרך. כדאי לבדוק גם בתיקיית הספאם.', contact: (e) => `שאלות? אפשר לכתוב אל ${e}.`,
  },
  ar: {
    title: 'للوالدين', account: 'الحساب', askTitle: 'هل تسمح لطفلك باستخدام BrainWave؟',
    what: [
      'BrainWave تطبيق للدراسة. تتحول فيه الدروس والنصوص والتسجيلات إلى ملخصات واختبارات وبطاقات.',
      'نحفظ ما يحتاجه التعلّم: بريد طفلك الإلكتروني، واسمه الأول أو لقبه، وصفه، ولغاته، ويوم بلوغه 13 عامًا، وما يدرسه (مع التسجيلات التي يختار الاحتفاظ بها) ونتائجه. ونحفظ عنوانك أيضًا.',
      'تُرسل الأسئلة والملفات والتسجيلات إلى مزوّدي الذكاء الاصطناعي لدينا فقط لتنفيذ ما طلبه طفلك.',
      'لا إعلانات، ولا نبيع البيانات أبدًا. حساب الطفل لا يستطيع مشاركة أي شيء ولا الانضمام إلى مجموعات ولا تغيير اسمه.',
      'يمكنك في أي وقت أن ترى كل شيء أو تطلب حذفه: في هذه الصفحة، أو بالرد على رسالتنا.',
    ],
    privacy: 'كيف نتعامل مع البيانات', until: (d) => `إن لم تصل موافقتك حتى ${d}، نحذف الحساب.`, yes: 'أنا أحد الوالدين، وأوافق', no: 'لا، احذف الحساب',
    openTitle: 'حساب طفلك', thanks: 'شكرًا لك! يمكن لطفلك أن يبدأ الآن.', mailed: 'أرسلنا إليك رسالة فيها رابط جديد إلى بياناته.', saidYes: (d) => `وافقت في ${d}.`, show: 'اعرض بيانات طفلي', loading: 'نجمع كل شيء…', failed: 'لم ينجح ذلك. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.',
    name: 'الاسم', grade: 'الصف', none: 'لا شيء بعد',
    counts: { lectures: 'المحاضرات', media: 'الفيديوهات والبودكاست', essays: 'المقالات', card_reviews: 'بطاقات تدرّب عليها', mistakes: 'أسئلة للتدرّب مجددًا', topic_progress: 'مواضيع بدأها', study_days: 'أيام الدراسة', exams: 'الامتحانات', deadlines: 'مواعيد التسليم', class_slots: 'حصص في الجدول', grader_tasks: 'إجابات صُحّحت', ai_reports: 'أخطاء أبلغ عنها' },
    download: 'نزّل كل شيء', downloadBody: 'ملف واحد (\u2066.zip\u2069): المحاضرات وملخصاتها لتقرأها في أي متصفح، وكل البيانات الأخرى.', done: 'الملف جاهز.', recordings: 'التسجيلات', recordingsBody: 'تعمل هذه الروابط ساعة واحدة.', recording: 'تسجيل',
    remove: 'حذف الحساب', removeBody: 'يُحذف الحساب وكل ما فيه وكل التسجيلات نهائيًا. لا يستطيع أحد استعادتها.', sure: 'احذف كل شيء', removed: 'حُذف الحساب', removedBody: 'حُذف كل ما حفظناه فيه عن طفلك.',
    lost: 'لم يعد هذا الرابط يعمل', lostBody: 'يعمل الرابط 7 أيام، ويمكن الموافقة به مرة واحدة. وربما حلّت محلّه رسالة أحدث. يمكنك الحصول على رابط جديد هنا.', noLink: 'للوالدين', noLinkBody: 'تُفتح هذه الصفحة بالرابط الموجود في رسالتنا.', email: 'بريدك الإلكتروني', check: 'تحقق من العنوان من فضلك.', sendLink: 'أرسل لي رابطًا جديدًا', linkSent: 'إن كان لهذا العنوان حساب طفل، فالرابط الجديد في الطريق. ابحث أيضًا في مجلد الرسائل غير المرغوبة.', contact: (e) => `أسئلة؟ اكتب إلى ${e}.`,
  },
  ru: {
    title: 'Для родителей', account: 'Аккаунт', askTitle: 'Разрешить ребёнку заниматься в BrainWave?',
    what: [
      'BrainWave — приложение для учёбы. Уроки, тексты и записи превращаются в конспекты, тесты и карточки.',
      'Мы храним то, что нужно для учёбы: почту ребёнка, имя или прозвище, класс, языки и день, когда ему исполнится 13, учебные материалы (и записи, которые он решит сохранить) и результаты. Ещё мы храним ваш адрес.',
      'Вопросы, файлы и записи отправляются нашим поставщикам ИИ, только чтобы выполнить то, о чём попросил ребёнок.',
      'Рекламы нет, и мы никогда не продаём данные. С детского аккаунта нельзя ничем делиться, вступать в группы и менять имя.',
      'В любой момент можно всё посмотреть или попросить удалить: на этой странице или ответив на наше письмо.',
    ],
    privacy: 'Как мы обращаемся с данными', until: (d) => `Если разрешения не будет до ${d}, мы удалим аккаунт.`, yes: 'Я родитель и разрешаю', no: 'Нет, удалить аккаунт',
    openTitle: 'Аккаунт вашего ребёнка', thanks: 'Спасибо! Ребёнок может начинать.', mailed: 'Мы отправили вам письмо с новой ссылкой на его данные.', saidYes: (d) => `Вы дали разрешение ${d}.`, show: 'Показать данные ребёнка', loading: 'Собираем всё…', failed: 'Не получилось. Проверьте интернет и попробуйте ещё раз.',
    name: 'Имя', grade: 'Класс', none: 'Пока ничего',
    counts: { lectures: 'Лекции', media: 'Видео и подкасты', essays: 'Эссе', card_reviews: 'Карточки в работе', mistakes: 'Вопросы на повторение', topic_progress: 'Начатые темы', study_days: 'Дни учёбы', exams: 'Экзамены', deadlines: 'Сроки сдачи', class_slots: 'Уроки в расписании', grader_tasks: 'Проверенные ответы', ai_reports: 'Сообщения об ошибках' },
    download: 'Скачать всё', downloadBody: 'Один файл (.zip): лекции и конспекты, которые откроет любой браузер, и все остальные данные.', done: 'Файл готов.', recordings: 'Записи', recordingsBody: 'Эти ссылки работают один час.', recording: 'Запись',
    remove: 'Удалить аккаунт', removeBody: 'Аккаунт, всё его содержимое и все записи удаляются навсегда. Вернуть их не сможет никто.', sure: 'Удалить всё', removed: 'Аккаунт удалён', removedBody: 'Всё, что мы хранили в нём о вашем ребёнке, удалено.',
    lost: 'Эта ссылка больше не работает', lostBody: 'Ссылка работает 7 дней, и дать разрешение по ней можно один раз. Её могло заменить и более новое письмо. Здесь можно получить новую.', noLink: 'Для родителей', noLinkBody: 'Эта страница открывается по ссылке из нашего письма.', email: 'Ваша почта', check: 'Проверьте адрес, пожалуйста.', sendLink: 'Прислать новую ссылку', linkSent: 'Если к этому адресу привязан аккаунт ребёнка, новая ссылка уже в пути. Загляните и в папку «Спам».', contact: (e) => `Есть вопросы? Напишите на ${e}.`,
  },
};
