import type { Locale } from '@shared/locales';

export interface PrivacyText { title: string; intro: string; sections: { q: string; /** Children under 13. */ child?: boolean; a: string[] }[]; /** How parents see and delete the data: stands where a section says PARENTS. */ parents: (email: string) => string; parentsNoEmail: string; contact: (email: string) => string; noContact: string; howToDelete: string }

export const PARENTS = 'PARENTS';

/**
 * How BrainWave handles a student's data, in words a student can read. Every line describes what
 * the code does: when the code changes (a new service, a new table), change this too.
 */
export const PRIVACY: Record<Locale, PrivacyText> = {
  en: {
    title: 'Your privacy',
    intro: 'What BrainWave knows about you, where it goes, and how to delete it.',
    sections: [
      { q: 'What do we save?', a: [
        'Your email address, the name you typed, your grade and your languages.',
        'If you continue with Google, Google gives us your email address, your name and a link to your profile picture. We never see your Google password, and the app doesn’t show the picture.',
        'What you study: your lectures, their text, notes, flashcards, quizzes, videos and podcasts, and your essays.',
        'Your progress: answers you got wrong, scores, study days, exams, deadlines and class schedule.',
        'Your date of birth when you sign up: we only keep that you are 13 or older. For a child under 13 we keep the day they turn 13 and a parent’s email address.',
        'It is saved in a database in Frankfurt, Germany.',
      ] },
      { q: 'Children under 13', child: true, a: [
        'Children under 13 can use BrainWave only after a parent approves by email. Until then the account is locked. If nobody approves within 7 days, we delete it.',
        'We collect only what is needed for learning. There are no ads, and we never sell data.',
        'Files and questions are sent to our AI provider only to run the feature your child uses.',
        'A child’s account can’t share anything, join study groups or change its name, and there are no profile pictures.',
        PARENTS,
        'If we learn that a child under 13 signed up without approval, we delete the account and its data.',
      ] },
      { q: 'What happens to a recording?', a: [
        'The sound is sent to an AI service that turns it into text.',
        'Afterwards you choose: keep the recording or delete it. A kept recording is private to you.',
        'Before you record a class, ask your teacher if that’s okay.',
      ] },
      { q: 'What happens when I speak to the app?', a: [
        'When you ask something out loud, your browser or phone turns your voice into words. It may send the sound to the company that makes it, for example Google, Microsoft or Apple. We only get the words.',
        'In the game “See your voice” the sound doesn’t leave your device.',
      ] },
      { q: 'What does the AI see?', a: [
        'What it needs for the job: your question, the photo or file you send, or the text of your lecture. Also your grade and language, and what you like, if you told Wave. We don’t send your email address, and your first name only when you ask the podcast hosts something, so they can answer you by name.',
        'We ask for AI services that don’t train on your work and don’t keep it. If a safety check flags a text, Google may keep it for up to 90 days.',
        'Please don’t write secrets, addresses or phone numbers to the AI.',
      ] },
      { q: 'Which companies help us?', a: [
        'Supabase keeps the accounts and the data. Vercel runs the website.',
        'AgentMail sends our emails to parents.',
        'OpenRouter passes requests to AI from Google, OpenAI and Microsoft, and to voices from ElevenLabs. Voices can also come from Microsoft.',
        'If you paste a YouTube link, YouTube and Google’s AI get that link.',
        'If you turn on reminders in a browser, its maker (such as Google or Apple) delivers them.',
      ] },
      { q: 'What can other people see?', a: [
        'Nothing, until you share it.',
        'With a share link, anyone who has the link can see the notes and flashcards of that lecture. You can switch the link off. We ask search engines not to list these pages.',
        'In a study group, the members see your name, what you share there and your challenge scores.',
      ] },
      { q: 'Are there ads or trackers?', a: ['No. BrainWave has no ads and no tracking tools.'] },
      { q: 'What stays on your device?', a: [
        'A copy of your lectures, so you can study offline, your chats with the tutor, what you like (for examples), and settings such as the dark theme. Signing out removes the lectures, the chats and what you like from the device.',
      ] },
      { q: 'What if I report a mistake?', a: ['We get the text you reported, your note and which account sent it, so that a person can check it.'] },
      { q: 'Can I take my data with me?', a: ['Yes. In Settings, choose “Download everything”. You get your lectures, notes, flashcards, essays and results as files.'] },
      { q: 'How do I delete everything?', a: ['In Settings, choose “Delete my account”. Your account, your data and your recordings are then deleted for good.'] },
    ],
    parents: (email) => `Parents can view or delete their child’s data with the link in our email, or by replying to it or writing to ${email}.`,
    parentsNoEmail: 'Parents can view or delete their child’s data with the link in our email.',
    contact: (email) => `Questions about your data? Write to ${email}.`,
    noContact: 'Questions about your data? Contact us from the app store listing.',
    howToDelete: 'How to delete your account',
  },
  he: {
    title: 'הפרטיות שלכם',
    intro: 'מה BrainWave יודעת עליכם, לאן זה הולך ואיך מוחקים.',
    sections: [
      { q: 'מה אנחנו שומרים?', a: [
        'כתובת המייל, השם שהקלדתם, הכיתה והשפות שלכם.',
        'כשממשיכים עם Google, היא מעבירה לנו את כתובת המייל, את השם וקישור לתמונת הפרופיל שלכם. את הסיסמה ל-Google אנחנו אף פעם לא רואים, והתמונה לא מוצגת באפליקציה.',
        'מה שלומדים: ההרצאות, הטקסט שלהן, הסיכומים, הכרטיסיות, החידונים, הסרטונים, הפודקאסטים והחיבורים.',
        'ההתקדמות: תשובות שגויות, ציונים, ימי לימוד, מבחנים, מועדי הגשה ומערכת השעות.',
        'תאריך הלידה בהרשמה: אנחנו שומרים רק שמלאו לכם 13. לילדים מתחת לגיל 13 אנחנו שומרים את היום שבו ימלאו להם 13 ואת כתובת המייל של אחד ההורים.',
        'הכול נשמר במסד נתונים בפרנקפורט, גרמניה.',
      ] },
      { q: 'ילדים מתחת לגיל 13', child: true, a: [
        'ילדים מתחת לגיל 13 יכולים להשתמש ב־BrainWave רק אחרי שאחד ההורים מאשר במייל. עד אז החשבון נעול. אם אין אישור תוך 7 ימים, אנחנו מוחקים אותו.',
        'אנחנו אוספים רק מה שצריך ללימודים. אין פרסומות, ואנחנו אף פעם לא מוכרים מידע.',
        'קבצים ושאלות נשלחים לספק ה־AI שלנו רק כדי להפעיל את מה שהילד או הילדה משתמשים בו.',
        'מחשבון של ילד אי אפשר לשתף, להצטרף לקבוצות לימוד או לשנות את השם, ואין תמונות פרופיל.',
        PARENTS,
        'אם נגלה שילד או ילדה מתחת לגיל 13 נרשמו בלי אישור, נמחק את החשבון ואת הנתונים שלו.',
      ] },
      { q: 'מה קורה להקלטה?', a: [
        'הקול נשלח לשירות AI שהופך אותו לטקסט.',
        'אחר כך בוחרים: לשמור את ההקלטה או למחוק אותה. הקלטה שנשמרה פתוחה רק לכם.',
        'לפני שמקליטים שיעור, כדאי לשאול את המורה אם זה בסדר.',
      ] },
      { q: 'מה קורה כשמדברים אל האפליקציה?', a: [
        'כששואלים בקול, הדפדפן או הטלפון הופכים את הקול למילים. ייתכן שהם שולחים את הקול לחברה שמייצרת אותם, למשל Google, Microsoft או Apple. אלינו מגיעות רק המילים.',
        'במשחק ”לראות את הקול“ הקול לא יוצא מהמכשיר.',
      ] },
      { q: 'מה ה-AI רואה?', a: [
        'מה שצריך למשימה: השאלה, התמונה או הקובץ ששלחתם, או הטקסט של ההרצאה. וגם הכיתה, השפה, ומה שאתם אוהבים, אם סיפרתם ל־Wave. את כתובת המייל אנחנו לא שולחים, ואת השם הפרטי רק כששואלים משהו את מגישי הפודקאסט, כדי שיוכלו לפנות אליכם בשם.',
        'אנחנו מבקשים שירותי AI שלא מתאמנים על החומר שלכם ולא שומרים אותו. אם בדיקת בטיחות מסמנת טקסט, Google עשויה לשמור אותו עד 90 יום.',
        'בבקשה לא לכתוב ל-AI סודות, כתובות או מספרי טלפון.',
      ] },
      { q: 'אילו חברות עוזרות לנו?', a: [
        'Supabase שומרת את החשבונות והנתונים. Vercel מפעילה את האתר.',
        'AgentMail שולחת את המיילים שלנו להורים.',
        'OpenRouter מעבירה בקשות ל-AI של Google, OpenAI ו-Microsoft, ולקולות של ElevenLabs. קולות יכולים להגיע גם מ-Microsoft.',
        'כשמדביקים קישור ל-YouTube, הקישור מגיע ל-YouTube ול-AI של Google.',
        'כשמפעילים תזכורות בדפדפן, החברה שיצרה אותו (כמו Google או Apple) מעבירה אותן.',
      ] },
      { q: 'מה אנשים אחרים רואים?', a: [
        'שום דבר, עד שמשתפים.',
        'עם קישור שיתוף, כל מי שיש לו את הקישור רואה את הסיכום והכרטיסיות של אותה הרצאה. אפשר לכבות את הקישור. אנחנו מבקשים ממנועי חיפוש לא להציג את הדפים האלה.',
        'בקבוצת לימוד, החברים רואים את השם שלכם, את מה ששיתפתם שם ואת התוצאות באתגרים.',
      ] },
      { q: 'יש פרסומות או מעקב?', a: ['לא. ב-BrainWave אין פרסומות ואין כלי מעקב.'] },
      { q: 'מה נשאר במכשיר?', a: [
        'עותק של ההרצאות, כדי ללמוד בלי אינטרנט, השיחות עם המורה, הדברים שאתם אוהבים (בשביל דוגמאות), והגדרות כמו מצב כהה. התנתקות מוחקת מהמכשיר את עותקי ההרצאות, את השיחות ואת הדברים שאתם אוהבים.',
      ] },
      { q: 'ומה אם מדווחים על טעות?', a: ['אנחנו מקבלים את הטקסט שדווח, את ההערה ומאיזה חשבון נשלחו, כדי שאדם יוכל לבדוק.'] },
      { q: 'אפשר לקחת את הנתונים שלי?', a: ['כן. בהגדרות בוחרים ”להוריד את הכול“ ומקבלים את ההרצאות, הסיכומים, הכרטיסיות, החיבורים והתוצאות כקבצים.'] },
      { q: 'איך מוחקים הכול?', a: ['בהגדרות בוחרים ”מחיקת החשבון שלי“. החשבון, הנתונים וההקלטות נמחקים לתמיד.'] },
    ],
    parents: (email) => `הורים יכולים לראות או למחוק את הנתונים של הילד או הילדה בקישור מהמייל שלנו, או בתשובה למייל או בכתיבה אל ${email}.`,
    parentsNoEmail: 'הורים יכולים לראות או למחוק את הנתונים של הילד או הילדה בקישור מהמייל שלנו.',
    contact: (email) => `שאלות על המידע שלכם? אפשר לכתוב אל ${email}.`,
    noContact: 'שאלות על המידע שלכם? אפשר לפנות אלינו מדף האפליקציה בחנות.',
    howToDelete: 'איך מוחקים את החשבון',
  },
  ar: {
    title: 'خصوصيتك',
    intro: 'ما الذي يعرفه BrainWave عنك، وإلى أين يذهب، وكيف تحذفه.',
    sections: [
      { q: 'ماذا نحفظ؟', a: [
        'بريدك الإلكتروني، والاسم الذي كتبته، وصفك، ولغاتك.',
        'إذا تابعت باستخدام Google، فإنها تعطينا بريدك الإلكتروني واسمك ورابط صورة ملفك الشخصي. لا نرى كلمة مرور Google أبدًا، ولا يعرض التطبيق الصورة.',
        'ما تدرسه: محاضراتك ونصوصها، والملخصات، والبطاقات، والاختبارات، والفيديوهات، والبودكاست، ومقالاتك.',
        'تقدمك: الإجابات الخاطئة، والدرجات، وأيام الدراسة، والامتحانات، ومواعيد التسليم، وجدول الحصص.',
        'تاريخ ميلادك عند التسجيل: نحفظ فقط أنك بلغت 13 عامًا. وللأطفال دون 13 عامًا نحفظ يوم بلوغهم 13 عامًا والبريد الإلكتروني لأحد الوالدين.',
        'كل ذلك محفوظ في قاعدة بيانات في فرانكفورت بألمانيا.',
      ] },
      { q: 'الأطفال دون 13 عامًا', child: true, a: [
        'لا يستطيع الأطفال دون 13 عامًا استخدام BrainWave إلا بعد أن يوافق أحد الوالدين عبر البريد الإلكتروني. وحتى ذلك الحين يبقى الحساب مقفلًا. إن لم تصل الموافقة خلال 7 أيام، نحذفه.',
        'نجمع فقط ما يحتاجه التعلّم. لا إعلانات، ولا نبيع البيانات أبدًا.',
        'تُرسل الملفات والأسئلة إلى مزوّد الذكاء الاصطناعي لدينا فقط لتشغيل الميزة التي يستخدمها طفلك.',
        'حساب الطفل لا يستطيع مشاركة أي شيء ولا الانضمام إلى مجموعات الدراسة ولا تغيير اسمه، ولا توجد صور شخصية.',
        PARENTS,
        'إن علمنا أن طفلًا دون 13 عامًا سجّل بلا موافقة، نحذف الحساب وبياناته.',
      ] },
      { q: 'ماذا يحدث للتسجيل؟', a: [
        'يُرسل الصوت إلى خدمة ذكاء اصطناعي تحوله إلى نص.',
        'بعد ذلك تختار: الاحتفاظ بالتسجيل أو حذفه. التسجيل المحفوظ خاص بك وحدك.',
        'قبل تسجيل حصة، اسأل معلمك إن كان ذلك مسموحًا.',
      ] },
      { q: 'ماذا يحدث عندما أتحدث إلى التطبيق؟', a: [
        'عندما تسأل بصوتك، يحوّل المتصفح أو الهاتف صوتك إلى كلمات. وقد يرسل الصوت إلى الشركة التي تصنعه، مثل Google أو Microsoft أو Apple. لا يصلنا إلا الكلمات.',
        'في لعبة «انظر إلى صوتك» لا يغادر الصوت جهازك.',
      ] },
      { q: 'ماذا يرى الذكاء الاصطناعي؟', a: [
        'ما يحتاجه للمهمة: سؤالك، أو الصورة أو الملف الذي ترسله، أو نص محاضرتك. وكذلك صفك ولغتك وما تحبه، إن أخبرت Wave به. لا نرسل بريدك الإلكتروني، ونرسل اسمك الأول فقط عندما تسأل مقدمي البودكاست، ليجيبوك باسمك.',
        'نطلب خدمات ذكاء اصطناعي لا تتدرب على عملك ولا تحتفظ به. إذا أوقف فحص الأمان نصًا ما، فقد تحتفظ به Google مدة تصل إلى 90 يومًا.',
        'من فضلك لا تكتب للذكاء الاصطناعي أسرارًا أو عناوين أو أرقام هواتف.',
      ] },
      { q: 'ما الشركات التي تساعدنا؟', a: [
        'تحفظ Supabase الحسابات والبيانات. وتشغّل Vercel الموقع.',
        'ترسل AgentMail رسائلنا إلى الوالدين.',
        'تنقل OpenRouter الطلبات إلى الذكاء الاصطناعي من Google وOpenAI وMicrosoft، وإلى أصوات ElevenLabs. وقد تأتي الأصوات أيضًا من Microsoft.',
        'إذا لصقت رابط YouTube، يصل الرابط إلى YouTube وإلى الذكاء الاصطناعي من Google.',
        'إذا فعّلت التذكيرات في متصفح، فالشركة التي صنعته (مثل Google أو Apple) هي التي توصلها.',
      ] },
      { q: 'ماذا يرى الآخرون؟', a: [
        'لا شيء، إلى أن تشاركه.',
        'برابط المشاركة، يرى كل من لديه الرابط ملخص تلك المحاضرة وبطاقاتها. يمكنك إيقاف الرابط. ونطلب من محركات البحث ألا تعرض هذه الصفحات.',
        'في مجموعة الدراسة، يرى الأعضاء اسمك وما تشاركه هناك ونتائجك في التحديات.',
      ] },
      { q: 'هل توجد إعلانات أو أدوات تتبع؟', a: ['لا. لا توجد في BrainWave إعلانات ولا أدوات تتبع.'] },
      { q: 'ماذا يبقى على جهازك؟', a: [
        'نسخة من محاضراتك لتدرس بلا إنترنت، ومحادثاتك مع المعلّم، والأشياء التي تحبها (من أجل الأمثلة)، وإعدادات مثل الوضع الداكن. تسجيل الخروج يزيل من الجهاز نسخ المحاضرات والمحادثات والأشياء التي تحبها.',
      ] },
      { q: 'وماذا لو أبلغت عن خطأ؟', a: ['نستلم النص الذي أبلغت عنه وملاحظتك والحساب الذي أرسلهما، كي يراجعه شخص.'] },
      { q: 'هل يمكنني أخذ بياناتي معي؟', a: ['نعم. في الإعدادات اختر «نزّل كل شيء». تحصل على محاضراتك وملخصاتك وبطاقاتك ومقالاتك ونتائجك في ملفات.'] },
      { q: 'كيف أحذف كل شيء؟', a: ['في الإعدادات اختر «احذف حسابي». عندها يُحذف حسابك وبياناتك وتسجيلاتك نهائيًا.'] },
    ],
    parents: (email) => `يستطيع الوالدان رؤية بيانات طفلهما أو حذفها بالرابط الموجود في رسالتنا، أو بالرد عليها أو بالكتابة إلى ${email}.`,
    parentsNoEmail: 'يستطيع الوالدان رؤية بيانات طفلهما أو حذفها بالرابط الموجود في رسالتنا.',
    contact: (email) => `أسئلة عن بياناتك؟ اكتب إلى ${email}.`,
    noContact: 'أسئلة عن بياناتك؟ تواصل معنا من صفحة التطبيق في المتجر.',
    howToDelete: 'كيف تحذف حسابك',
  },
  ru: {
    title: 'Ваши данные',
    intro: 'Что BrainWave знает о вас, куда это попадает и как это удалить.',
    sections: [
      { q: 'Что мы сохраняем?', a: [
        'Адрес почты, введённое вами имя, класс и языки.',
        'Если вы входите через Google, он передаёт нам ваш адрес почты, имя и ссылку на фото профиля. Пароль от Google мы никогда не видим, а фото в приложении не показываем.',
        'То, что вы учите: лекции и их текст, конспекты, карточки, тесты, видео, подкасты и сочинения.',
        'Ваши успехи: ошибки, результаты, дни учёбы, экзамены, сроки сдачи и расписание.',
        'Дата рождения при регистрации: мы храним только то, что вам есть 13. Для детей младше 13 — день, когда исполнится 13, и почту одного из родителей.',
        'Всё хранится в базе данных во Франкфурте, в Германии.',
      ] },
      { q: 'Дети младше 13 лет', child: true, a: [
        'Дети младше 13 лет могут пользоваться BrainWave, только когда родитель разрешит это по почте. До этого аккаунт закрыт. Если разрешения нет 7 дней, мы его удаляем.',
        'Мы собираем только то, что нужно для учёбы. Рекламы нет, и мы никогда не продаём данные.',
        'Файлы и вопросы отправляются нашему поставщику ИИ, только чтобы работала функция, которой пользуется ребёнок.',
        'С детского аккаунта нельзя ничем делиться, вступать в учебные группы и менять имя, а фото профиля у нас нет.',
        PARENTS,
        'Если мы узнаем, что ребёнок младше 13 зарегистрировался без разрешения, мы удалим аккаунт и его данные.',
      ] },
      { q: 'Что происходит с записью?', a: [
        'Звук отправляется в сервис ИИ, который превращает его в текст.',
        'Потом вы решаете: сохранить запись или удалить. Сохранённая запись доступна только вам.',
        'Прежде чем записывать урок, спросите разрешения у учителя.',
      ] },
      { q: 'Что происходит, когда я говорю с приложением?', a: [
        'Когда вы спрашиваете вслух, браузер или телефон превращает голос в слова. При этом он может отправить звук своему производителю, например Google, Microsoft или Apple. К нам попадают только слова.',
        'В игре «Увидеть свой голос» звук не покидает устройство.',
      ] },
      { q: 'Что видит ИИ?', a: [
        'То, что нужно для задачи: ваш вопрос, присланное фото или файл либо текст лекции. А ещё класс, язык и то, что вам нравится, если вы рассказали об этом Wave. Адрес почты мы не отправляем, а имя — только когда вы задаёте вопрос ведущим подкаста, чтобы они ответили вам по имени.',
        'Мы просим сервисы ИИ, которые не обучаются на ваших материалах и не хранят их. Если проверка безопасности отметит текст, Google может хранить его до 90 дней.',
        'Пожалуйста, не пишите ИИ секреты, адреса и номера телефонов.',
      ] },
      { q: 'Какие компании нам помогают?', a: [
        'Supabase хранит аккаунты и данные. На Vercel работает сайт.',
        'AgentMail отправляет наши письма родителям.',
        'OpenRouter передаёт запросы ИИ от Google, OpenAI и Microsoft и голосам ElevenLabs. Голоса могут быть и от Microsoft.',
        'Если вы вставите ссылку на YouTube, её получат YouTube и ИИ от Google.',
        'Если включить напоминания в браузере, их доставляет его создатель (например, Google или Apple).',
      ] },
      { q: 'Что видят другие люди?', a: [
        'Ничего, пока вы не поделитесь.',
        'По ссылке любой, у кого она есть, увидит конспект и карточки этой лекции. Ссылку можно отключить. Мы просим поисковики не показывать эти страницы.',
        'В учебной группе участники видят ваше имя, то, чем вы там делитесь, и результаты в состязаниях.',
      ] },
      { q: 'Есть ли реклама или слежка?', a: ['Нет. В BrainWave нет рекламы и средств отслеживания.'] },
      { q: 'Что остаётся на устройстве?', a: [
        'Копия лекций, чтобы учиться без интернета, чаты с репетитором, то, что вам нравится (для примеров), и настройки, например тёмная тема. При выходе из аккаунта копии лекций, чаты и то, что вам нравится, удаляются с устройства.',
      ] },
      { q: 'А если я сообщу об ошибке?', a: ['Мы получим этот текст, ваш комментарий и увидим, с какого аккаунта они пришли, чтобы человек мог всё проверить.'] },
      { q: 'Можно ли забрать мои данные?', a: ['Да. В настройках выберите «Скачать всё». Вы получите лекции, конспекты, карточки, эссе и результаты в виде файлов.'] },
      { q: 'Как удалить всё?', a: ['В настройках выберите «Удалить аккаунт». Аккаунт, данные и записи удалятся навсегда.'] },
    ],
    parents: (email) => `Родители могут посмотреть или удалить данные ребёнка по ссылке из нашего письма, ответив на него или написав на ${email}.`,
    parentsNoEmail: 'Родители могут посмотреть или удалить данные ребёнка по ссылке из нашего письма.',
    contact: (email) => `Вопросы о ваших данных? Пишите на ${email}.`,
    noContact: 'Вопросы о ваших данных? Свяжитесь с нами через страницу приложения в магазине.',
    howToDelete: 'Как удалить аккаунт',
  },
};
