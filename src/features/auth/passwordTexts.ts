import type { Locale } from '@shared/locales';

export interface PasswordTexts {
  emailFirst: string; emailCheck: string; passwordFirst: string; notSpaces: string; notConfirmed: string; tooOften: string; badLink: string;
  title: string; body: string; label: string; save: string; saved: string; go: string; later: string; same: string; weak: string; gone: string;
  row: string; rowBody: string; send: string; sent: (email: string) => string;
}

export const PASSWORD_TEXTS: Record<Locale, PasswordTexts> = {
  en: {
    emailFirst: 'Type your email address first.', emailCheck: 'Please check the email address.', passwordFirst: 'Type your password.', notSpaces: 'A password can’t be only spaces.',
    notConfirmed: 'Confirm your email first: open the link we sent you. Look in the spam folder too.', tooOften: 'That was a lot of tries. Wait a few minutes, then try again.',
    badLink: 'That link doesn’t work any more. Each link works once and only for a short time. To get a new one, type your email and press “Forgot password?”.',
    title: 'Choose a new password', body: 'From now on you sign in with this one.', label: 'New password', save: 'Save password', saved: 'Your new password is saved.', go: 'Go to BrainWave', later: 'Keep my old password',
    same: 'That’s the password you already have. Choose another one.', weak: 'That password is too easy to guess. Choose a longer or less common one.', gone: 'The link has run out. Ask for a new one on the sign-in page.',
    row: 'Password', rowBody: 'We send you an email with a link. There you choose a new password.', send: 'Send me the link', sent: (e) => `We wrote to ${e}. Look in the spam folder too.`,
  },
  he: {
    emailFirst: 'קודם הקלידו את כתובת האימייל.', emailCheck: 'בדקו את כתובת האימייל.', passwordFirst: 'הקלידו את הסיסמה.', notSpaces: 'סיסמה לא יכולה להיות רק רווחים.',
    notConfirmed: 'קודם אשרו את האימייל: פתחו את הקישור ששלחנו. כדאי לבדוק גם בתיקיית הספאם.', tooOften: 'היו הרבה ניסיונות. חכו כמה דקות ונסו שוב.',
    badLink: 'הקישור הזה כבר לא עובד. כל קישור עובד פעם אחת ולזמן קצר. כדי לקבל קישור חדש, הקלידו את האימייל ולחצו על „שכחתם סיסמה?”.',
    title: 'בחרו סיסמה חדשה', body: 'מעכשיו מתחברים עם הסיסמה הזאת.', label: 'סיסמה חדשה', save: 'שמירת הסיסמה', saved: 'הסיסמה החדשה נשמרה.', go: 'המשך ל‑BrainWave', later: 'להשאיר את הסיסמה הישנה',
    same: 'זו הסיסמה שכבר יש לכם. בחרו סיסמה אחרת.', weak: 'קל מדי לנחש את הסיסמה הזאת. בחרו סיסמה ארוכה יותר או פחות נפוצה.', gone: 'תוקף הקישור פג. בקשו קישור חדש בעמוד ההתחברות.',
    row: 'סיסמה', rowBody: 'נשלח אליכם אימייל עם קישור, ושם תבחרו סיסמה חדשה.', send: 'שלחו לי קישור', sent: (e) => `כתבנו אל ${e}. כדאי לבדוק גם בתיקיית הספאם.`,
  },
  ar: {
    emailFirst: 'اكتب بريدك الإلكتروني أولًا.', emailCheck: 'تحقّق من عنوان البريد الإلكتروني.', passwordFirst: 'اكتب كلمة المرور.', notSpaces: 'لا يمكن أن تكون كلمة المرور مسافات فقط.',
    notConfirmed: 'أكّد بريدك أولًا: افتح الرابط الذي أرسلناه. ابحث أيضًا في مجلد الرسائل غير المرغوب فيها.', tooOften: 'محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.',
    badLink: 'لم يعد هذا الرابط يعمل. كل رابط يعمل مرة واحدة ولوقت قصير. للحصول على رابط جديد، اكتب بريدك واضغط «نسيت كلمة المرور؟».',
    title: 'اختر كلمة مرور جديدة', body: 'من الآن ستسجّل الدخول بها.', label: 'كلمة المرور الجديدة', save: 'حفظ كلمة المرور', saved: 'حُفظت كلمة المرور الجديدة.', go: 'إلى BrainWave', later: 'الإبقاء على كلمة المرور القديمة',
    same: 'هذه كلمة المرور الحالية نفسها. اختر كلمة أخرى.', weak: 'من السهل تخمين كلمة المرور هذه. اختر كلمة أطول أو أقل شيوعًا.', gone: 'انتهت صلاحية الرابط. اطلب رابطًا جديدًا من صفحة تسجيل الدخول.',
    row: 'كلمة المرور', rowBody: 'نرسل إليك رسالة فيها رابط تختار منه كلمة مرور جديدة.', send: 'أرسل لي الرابط', sent: (e) => `كتبنا إلى ${e}. ابحث أيضًا في مجلد الرسائل غير المرغوب فيها.`,
  },
  ru: {
    emailFirst: 'Сначала введите почту.', emailCheck: 'Проверьте адрес почты.', passwordFirst: 'Введите пароль.', notSpaces: 'Пароль не может состоять из одних пробелов.',
    notConfirmed: 'Сначала подтвердите почту: откройте ссылку из нашего письма. Загляните и в папку «Спам».', tooOften: 'Слишком много попыток. Подождите несколько минут и попробуйте снова.',
    badLink: 'Эта ссылка больше не работает. Каждая ссылка действует один раз и недолго. Чтобы получить новую, введите почту и нажмите «Забыли пароль?».',
    title: 'Придумайте новый пароль', body: 'Теперь вы будете входить с ним.', label: 'Новый пароль', save: 'Сохранить пароль', saved: 'Новый пароль сохранён.', go: 'Перейти в BrainWave', later: 'Оставить старый пароль',
    same: 'Это ваш нынешний пароль. Придумайте другой.', weak: 'Этот пароль легко угадать. Придумайте длиннее или необычнее.', gone: 'Срок действия ссылки истёк. Запросите новую на странице входа.',
    row: 'Пароль', rowBody: 'Мы отправим письмо со ссылкой. По ней вы придумаете новый пароль.', send: 'Отправить ссылку', sent: (e) => `Мы написали на ${e}. Загляните и в папку «Спам».`,
  },
};
