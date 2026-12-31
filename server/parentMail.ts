import { WAIT_DAYS } from '../shared/age.js';
import { dateLocale, isRtl, type Locale } from '../shared/locales.js';
import type { Mail } from './mail.js';

/** ask: please say yes. approved: thank you, and here is your page. link: a new link, because the old one was lost. */
export type ParentMailKind = 'ask' | 'approved' | 'link';
interface Facts { /** Partly hidden. */ account: string; link: string; /** Where a reply goes. */ inbox: string; privacy: string; until: string | null }
interface Texts { subject: string; lines: string[]; button: string; end: string[] }

const day = (iso: string | null, locale: Locale) =>
  (iso ? new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso)).replace(/\sг\.$/, '') : '');

const TEXTS: Record<Locale, Record<ParentMailKind, (f: Facts & { day: string }) => Texts>> = {
  en: {
    ask: (f) => ({
      subject: 'Your child wants to use BrainWave',
      lines: [
        'Hello,',
        `a child under 13 wants to use BrainWave and gave us your address as their parent. The account is ${f.account}.`,
        'BrainWave is a study app. It turns lessons, texts and recordings into notes, quizzes and flashcards, with the help of AI. There are no ads, and we never sell data.',
        'We keep the child’s email address, first name or nickname, school year, languages, the date they turn 13, what they study (with recordings they choose to keep) and their results, and your address. A child’s account can’t share anything or join groups.',
        `The account stays locked until you say yes. Without a yes by ${f.day} (${WAIT_DAYS} days after the account was set up), we delete it.`,
      ],
      button: 'Look at it and decide',
      end: [`Do you want to see your child’s data, or have it deleted? Reply to this email, or write to ${f.inbox}, at any time.`, 'Not your child, or you don’t want this? Do nothing, or say no behind the link: then we delete the account.', `The link works once and for ${WAIT_DAYS} days. It is only for you. Please don’t pass it on.`],
    }),
    approved: (f) => ({
      subject: 'Your child can now use BrainWave',
      lines: ['Hello,', `you said yes to the BrainWave account ${f.account}. Your child can start studying.`, `Behind the link you can see and download everything we keep about your child, or delete the account. It works for ${WAIT_DAYS} days; the page for parents sends you a new one at any time. You can also simply reply to this email, or write to ${f.inbox}.`],
      button: 'Your child’s data',
      end: ['That wasn’t you? Then please delete the account behind the link, or reply to this email.', 'The link is only for you. Please don’t pass it on.'],
    }),
    link: (f) => ({
      subject: 'Your BrainWave link for parents',
      lines: ['Hello,', `here is a new link for your child’s BrainWave account ${f.account}. It works for ${WAIT_DAYS} days, and older links don’t work any more. You can also reply to this email, or write to ${f.inbox}, to see or delete the data.`],
      button: 'Open the page for parents',
      end: ['You didn’t ask for this? Then you don’t need to do anything.', 'The link is only for you. Please don’t pass it on.'],
    }),
  },
  he: {
    ask: (f) => ({
      subject: 'הילד או הילדה שלכם רוצים להשתמש ב־BrainWave',
      lines: [
        'שלום,',
        `ילד או ילדה מתחת לגיל 13 רוצים להשתמש ב־BrainWave, ומסרו לנו את הכתובת שלכם ככתובת של הורה. החשבון הוא ${f.account}.`,
        'BrainWave היא אפליקציית לימודים. בעזרת AI היא הופכת שיעורים, טקסטים והקלטות לסיכומים, לחידונים ולכרטיסיות. אין בה פרסומות, ואנחנו אף פעם לא מוכרים מידע.',
        'אנחנו שומרים את כתובת המייל של הילד או הילדה, שם פרטי או כינוי, כיתה, שפות, התאריך שבו ימלאו להם 13, מה הם לומדים (כולל הקלטות שבחרו לשמור) והתוצאות שלהם, וגם את הכתובת שלכם. מחשבון של ילד אי אפשר לשתף או להצטרף לקבוצות.',
        `החשבון נעול עד שיגיע אישור מכם. אם לא יגיע אישור עד ${f.day} (${WAIT_DAYS} ימים מפתיחת החשבון), נמחק אותו.`,
      ],
      button: 'לראות ולהחליט',
      end: [`רוצים לראות את המידע של הילד או הילדה, או למחוק אותו? אפשר בכל רגע להשיב למייל הזה או לכתוב אל \u2066${f.inbox}\u2069.`, 'זה לא הילד שלכם, או שלא מתאים לכם? אפשר לא לעשות כלום, או לסרב בקישור, ואז נמחק את החשבון.', `הקישור עובד פעם אחת, ובמשך ${WAIT_DAYS} ימים. הוא מיועד רק לכם. בבקשה לא להעביר אותו הלאה.`],
    }),
    approved: (f) => ({
      subject: 'אפשר להתחיל ללמוד ב־BrainWave',
      lines: ['שלום,', `אישרתם את החשבון ${f.account} ב־BrainWave. אפשר להתחיל ללמוד.`, `בקישור אפשר לראות ולהוריד את כל מה שאנחנו שומרים, או למחוק את החשבון. הוא עובד ${WAIT_DAYS} ימים, ובעמוד להורים אפשר בכל רגע לקבל חדש. אפשר גם פשוט להשיב למייל הזה או לכתוב אל \u2066${f.inbox}\u2069.`],
      button: 'המידע של הילד שלי',
      end: ['האישור לא הגיע מכם? אפשר למחוק את החשבון בקישור, או להשיב למייל הזה.', 'הקישור מיועד רק לכם. בבקשה לא להעביר אותו הלאה.'],
    }),
    link: (f) => ({
      subject: 'הקישור שלכם להורים ב־BrainWave',
      lines: ['שלום,', `הנה קישור חדש לחשבון ${f.account} ב־BrainWave. הוא עובד ${WAIT_DAYS} ימים, וקישורים קודמים כבר לא עובדים. אפשר גם להשיב למייל הזה, או לכתוב אל \u2066${f.inbox}\u2069, כדי לראות את המידע או למחוק אותו.`],
      button: 'לעמוד להורים',
      end: ['לא ביקשתם את זה? לא צריך לעשות כלום.', 'הקישור מיועד רק לכם. בבקשה לא להעביר אותו הלאה.'],
    }),
  },
  ar: {
    ask: (f) => ({
      subject: 'طفلك يريد استخدام BrainWave',
      lines: [
        'مرحبًا،',
        `طفل دون 13 عامًا يريد استخدام BrainWave، وأعطانا عنوانك بصفتك أحد والديه. الحساب هو ${f.account}.`,
        'BrainWave تطبيق للدراسة. يحوّل الدروس والنصوص والتسجيلات إلى ملخصات واختبارات وبطاقات بمساعدة الذكاء الاصطناعي. لا إعلانات فيه، ولا نبيع البيانات أبدًا.',
        'نحفظ بريد الطفل الإلكتروني، واسمه الأول أو لقبه، وصفه، ولغاته، وتاريخ بلوغه 13 عامًا، وما يدرسه (مع التسجيلات التي يختار الاحتفاظ بها) ونتائجه، وعنوانك أنت. حساب الطفل لا يستطيع مشاركة أي شيء ولا الانضمام إلى مجموعات.',
        `يبقى الحساب مقفلًا حتى توافق. إن لم تصلنا موافقتك حتى ${f.day} (${WAIT_DAYS} أيام من فتح الحساب)، نحذفه.`,
      ],
      button: 'اطّلع ثم قرّر',
      end: [`هل تريد أن ترى بيانات طفلك أو أن تُحذف؟ ردّ على هذه الرسالة أو اكتب إلى \u2066${f.inbox}\u2069 في أي وقت.`, 'ليس طفلك، أو لا تريد ذلك؟ لا تفعل شيئًا، أو ارفض من الرابط، وعندها نحذف الحساب.', `يعمل الرابط مرة واحدة ولمدة ${WAIT_DAYS} أيام. هو لك وحدك. من فضلك لا ترسله إلى أحد.`],
    }),
    approved: (f) => ({
      subject: 'يمكن لطفلك الآن استخدام BrainWave',
      lines: ['مرحبًا،', `وافقت على حساب BrainWave ‏${f.account}. يمكن لطفلك أن يبدأ الدراسة.`, `من الرابط يمكنك أن ترى وتنزّل كل ما نحفظه عن طفلك، أو أن تحذف الحساب. يعمل ${WAIT_DAYS} أيام، وترسل لك صفحة الوالدين رابطًا جديدًا في أي وقت. ويمكنك أيضًا أن تردّ على هذه الرسالة أو تكتب إلى \u2066${f.inbox}\u2069.`],
      button: 'بيانات طفلي',
      end: ['لم تكن أنت من وافق؟ احذف الحساب من الرابط، أو ردّ على هذه الرسالة.', 'هذا الرابط لك وحدك. من فضلك لا ترسله إلى أحد.'],
    }),
    link: (f) => ({
      subject: 'رابطك الخاص بالوالدين في BrainWave',
      lines: ['مرحبًا،', `إليك رابطًا جديدًا لحساب طفلك في BrainWave ‏${f.account}. يعمل ${WAIT_DAYS} أيام، والروابط السابقة لم تعد تعمل. ويمكنك أيضًا أن تردّ على هذه الرسالة أو تكتب إلى \u2066${f.inbox}\u2069 لترى البيانات أو لتُحذف.`],
      button: 'افتح صفحة الوالدين',
      end: ['لم تطلب هذا؟ لا داعي لفعل أي شيء.', 'هذا الرابط لك وحدك. من فضلك لا ترسله إلى أحد.'],
    }),
  },
  ru: {
    ask: (f) => ({
      subject: 'Ваш ребёнок хочет заниматься в BrainWave',
      lines: [
        'Здравствуйте!',
        `Ребёнок младше 13 лет хочет пользоваться BrainWave и указал ваш адрес как адрес родителя. Аккаунт: ${f.account}.`,
        'BrainWave — приложение для учёбы. С помощью ИИ оно превращает уроки, тексты и записи в конспекты, тесты и карточки. В нём нет рекламы, и мы никогда не продаём данные.',
        'Мы храним почту ребёнка, имя или прозвище, класс, языки, дату, когда ему исполнится 13, учебные материалы (и записи, которые он решит сохранить), результаты, а также ваш адрес. С детского аккаунта нельзя ничем делиться и вступать в группы.',
        `Аккаунт закрыт, пока вы не разрешите. Если разрешения не будет до ${f.day} (${WAIT_DAYS} дней с создания аккаунта), мы его удалим.`,
      ],
      button: 'Посмотреть и решить',
      end: [`Хотите посмотреть данные ребёнка или удалить их? В любой момент ответьте на это письмо или напишите на ${f.inbox}.`, 'Это не ваш ребёнок или вы против? Ничего не делайте или откажитесь по ссылке: тогда мы удалим аккаунт.', `Ссылка работает один раз и ${WAIT_DAYS} дней. Она только для вас. Пожалуйста, не передавайте её.`],
    }),
    approved: (f) => ({
      subject: 'Ваш ребёнок может заниматься в BrainWave',
      lines: ['Здравствуйте!', `Вы разрешили аккаунт ${f.account} в BrainWave. Ребёнок может начинать учиться.`, `По ссылке можно посмотреть и скачать всё, что мы храним о ребёнке, или удалить аккаунт. Она работает ${WAIT_DAYS} дней; на странице для родителей всегда можно получить новую. Можно и просто ответить на это письмо или написать на ${f.inbox}.`],
      button: 'Данные моего ребёнка',
      end: ['Это были не вы? Удалите аккаунт по ссылке или ответьте на это письмо.', 'Ссылка только для вас. Пожалуйста, не передавайте её.'],
    }),
    link: (f) => ({
      subject: 'Ваша ссылка BrainWave для родителей',
      lines: ['Здравствуйте!', `Вот новая ссылка для аккаунта вашего ребёнка в BrainWave: ${f.account}. Она работает ${WAIT_DAYS} дней, а прежние ссылки больше не работают. Чтобы посмотреть или удалить данные, можно и просто ответить на это письмо или написать на ${f.inbox}.`],
      button: 'Открыть страницу для родителей',
      end: ['Вы этого не просили? Ничего делать не нужно.', 'Ссылка только для вас. Пожалуйста, не передавайте её.'],
    }),
  },
};
const PRIVACY: Record<Locale, string> = { en: 'How we handle data', he: 'איך אנחנו שומרים על מידע', ar: 'كيف نتعامل مع البيانات', ru: 'Как мы обращаемся с данными' };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const parentMail = (kind: ParentMailKind, locale: Locale, facts: Facts): Omit<Mail, 'to'> => {
  // An address in the middle of a Hebrew or Arabic sentence keeps its own direction.
  const rtl = isRtl(locale), t = TEXTS[locale][kind]({ ...facts, account: rtl ? `\u2066${facts.account}\u2069` : facts.account, day: day(facts.until, locale) });
  const p = (s: string, small = false) => `<p style="margin:0 0 16px;${small ? 'font-size:14px;color:#4a5b7c' : ''}">${esc(s)}</p>`;
  return {
    subject: t.subject,
    text: [...t.lines, `${t.button}:\n${facts.link}`, ...t.end, `${PRIVACY[locale]}: ${facts.privacy}`, 'BrainWave'].join('\n\n'),
    html: `<!doctype html><html lang="${locale}" dir="${rtl ? 'rtl' : 'ltr'}"><body style="margin:0;background:#ffffff"><div dir="${rtl ? 'rtl' : 'ltr'}" style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:Rubik,Arial,sans-serif;font-size:16px;line-height:1.55;color:#0b2559;text-align:${rtl ? 'right' : 'left'}">`
      + `<p style="margin:0 0 24px;font-size:20px;font-weight:700">BrainWave</p>${t.lines.map((l) => p(l)).join('')}`
      + `<p style="margin:24px 0"><a href="${esc(facts.link)}" style="display:inline-block;background:#0064e6;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 22px;border-radius:12px">${esc(t.button)}</a></p>`
      + `${t.end.map((l) => p(l, true)).join('')}<p style="margin:0;font-size:14px"><a href="${esc(facts.privacy)}" style="color:#0064e6">${esc(PRIVACY[locale])}</a></p></div></body></html>`,
  };
};
