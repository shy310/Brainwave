import { WAIT_DAYS } from '../shared/age.js';
import { dateLocale, isRtl, type Locale } from '../shared/locales.js';
import type { Mail } from './mail.js';

/** ask: please say yes. approved: thank you, and here is your page. link: a new link, because the old one was lost. */
export type ParentMailKind = 'ask' | 'approved' | 'link';
interface Facts { /** Partly hidden. */ account: string; link: string; privacy: string; until: string | null }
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
      end: ['Not your child, or you don’t want this? Do nothing, or delete the account behind the same link.', 'The link is only for you. Please don’t pass it on.'],
    }),
    approved: (f) => ({
      subject: 'Your child can now use BrainWave',
      lines: ['Hello,', `you said yes to the BrainWave account ${f.account}. Your child can start studying.`, 'Keep this email. Behind the link you can see and download everything we keep about your child, or delete the account, at any time.'],
      button: 'Your child’s data',
      end: ['That wasn’t you? Then please delete the account behind the link, or reply to this email.', 'The link is only for you. Please don’t pass it on.'],
    }),
    link: (f) => ({
      subject: 'Your BrainWave link for parents',
      lines: ['Hello,', `here is a new link for your child’s BrainWave account ${f.account}. Older links don’t work any more.`],
      button: 'Open the page for parents',
      end: ['You didn’t ask for this? Then you don’t need to do anything.', 'The link is only for you. Please don’t pass it on.'],
    }),
  },
  he: {
    ask: (f) => ({
      subject: 'הילד או הילדה שלך רוצים להשתמש ב־BrainWave',
      lines: [
        'שלום,',
        `ילד או ילדה מתחת לגיל 13 רוצים להשתמש ב־BrainWave, ומסרו לנו את הכתובת שלך ככתובת של הורה. החשבון הוא ${f.account}.`,
        'BrainWave היא אפליקציית לימודים. בעזרת AI היא הופכת שיעורים, טקסטים והקלטות לסיכומים, לחידונים ולכרטיסיות. אין בה פרסומות, ואנחנו אף פעם לא מוכרים מידע.',
        'אנחנו שומרים את כתובת המייל של הילד או הילדה, שם פרטי או כינוי, כיתה, שפות, התאריך שבו ימלאו להם 13, מה הם לומדים (כולל הקלטות שבחרו לשמור) והתוצאות שלהם, וגם את הכתובת שלך. מחשבון של ילד אי אפשר לשתף או להצטרף לקבוצות.',
        `החשבון נעול עד שיגיע אישור ממך. אם לא יגיע אישור עד ${f.day} (${WAIT_DAYS} ימים מפתיחת החשבון), נמחק אותו.`,
      ],
      button: 'לראות ולהחליט',
      end: ['זה לא הילד שלך, או שלא מתאים לך? אפשר לא לעשות כלום, או למחוק את החשבון באותו קישור.', 'הקישור מיועד רק לך. בבקשה לא להעביר אותו הלאה.'],
    }),
    approved: (f) => ({
      subject: 'אפשר להתחיל ללמוד ב־BrainWave',
      lines: ['שלום,', `אישרת את החשבון ${f.account} ב־BrainWave. אפשר להתחיל ללמוד.`, 'כדאי לשמור את המייל הזה. בקישור אפשר בכל רגע לראות ולהוריד את כל מה שאנחנו שומרים, או למחוק את החשבון.'],
      button: 'המידע של הילד שלי',
      end: ['האישור לא הגיע ממך? אפשר למחוק את החשבון בקישור, או להשיב למייל הזה.', 'הקישור מיועד רק לך. בבקשה לא להעביר אותו הלאה.'],
    }),
    link: (f) => ({
      subject: 'הקישור שלך להורים ב־BrainWave',
      lines: ['שלום,', `הנה קישור חדש לחשבון ${f.account} ב־BrainWave. קישורים קודמים כבר לא עובדים.`],
      button: 'לעמוד להורים',
      end: ['לא ביקשת את זה? לא צריך לעשות כלום.', 'הקישור מיועד רק לך. בבקשה לא להעביר אותו הלאה.'],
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
      end: ['ليس طفلك، أو لا تريد ذلك؟ لا تفعل شيئًا، أو احذف الحساب من الرابط نفسه.', 'هذا الرابط لك وحدك. من فضلك لا ترسله إلى أحد.'],
    }),
    approved: (f) => ({
      subject: 'يمكن لطفلك الآن استخدام BrainWave',
      lines: ['مرحبًا،', `وافقت على حساب BrainWave ‏${f.account}. يمكن لطفلك أن يبدأ الدراسة.`, 'احتفظ بهذه الرسالة. من الرابط يمكنك في أي وقت أن ترى وتنزّل كل ما نحفظه عن طفلك، أو أن تحذف الحساب.'],
      button: 'بيانات طفلي',
      end: ['لم تكن أنت من وافق؟ احذف الحساب من الرابط، أو ردّ على هذه الرسالة.', 'هذا الرابط لك وحدك. من فضلك لا ترسله إلى أحد.'],
    }),
    link: (f) => ({
      subject: 'رابطك الخاص بالوالدين في BrainWave',
      lines: ['مرحبًا،', `إليك رابطًا جديدًا لحساب طفلك في BrainWave ‏${f.account}. الروابط السابقة لم تعد تعمل.`],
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
      end: ['Это не ваш ребёнок или вы против? Ничего не делайте или удалите аккаунт по этой же ссылке.', 'Ссылка только для вас. Пожалуйста, не передавайте её.'],
    }),
    approved: (f) => ({
      subject: 'Ваш ребёнок может заниматься в BrainWave',
      lines: ['Здравствуйте!', `Вы разрешили аккаунт ${f.account} в BrainWave. Ребёнок может начинать учиться.`, 'Сохраните это письмо. По ссылке можно в любой момент посмотреть и скачать всё, что мы храним о ребёнке, или удалить аккаунт.'],
      button: 'Данные моего ребёнка',
      end: ['Это были не вы? Удалите аккаунт по ссылке или ответьте на это письмо.', 'Ссылка только для вас. Пожалуйста, не передавайте её.'],
    }),
    link: (f) => ({
      subject: 'Ваша ссылка BrainWave для родителей',
      lines: ['Здравствуйте!', `Вот новая ссылка для аккаунта вашего ребёнка в BrainWave: ${f.account}. Прежние ссылки больше не работают.`],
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
