/**
 * Made-up students and study material for the walker (scripts/walk/walk.ts): believable content in each
 * language, so screenshots show what a real student would see. Written for these tests; nobody real.
 */
import type { Locale } from '../../shared/locales';

const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d; };
const iso = (offset: number) => day(offset).toISOString();
const ymd = (offset: number) => { const d = day(offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

interface Words {
  name: string; grade: string;
  lecture: string; summary: string; heads: [string, string]; points: string[]; terms: [string, string][]; reminder: string;
  said: string[]; cards: [string, string][]; question: string; options: string[]; explanation: string; hint: string;
  second: string; folder: string; exam: string; deadline: string; course: string; room: string; group: string;
  video: string; podcast: string; scenes: [string, string][]; hosts: [string, string]; talk: string[]; chapter: string;
}

const WORDS: Record<Locale, Words> = {
  en: {
    name: 'Maya', grade: '10',
    lecture: 'Photosynthesis: how plants make food', summary: 'Plants turn light, water and carbon dioxide into sugar and oxygen. It happens in the chloroplasts, in two stages.',
    heads: ['The two stages', 'What changes the speed'],
    points: ['The light reactions happen in the thylakoids and make **ATP** and NADPH.', 'The Calvin cycle uses them to build sugar from $CO_2$.', 'More light helps, until something else runs short.', 'Enzymes slow down when it is too cold or too hot.'],
    terms: [['Chloroplast', 'The part of a plant cell where photosynthesis happens.'], ['Limiting factor', 'Whatever is in shortest supply, so it sets the speed.']],
    reminder: 'Lab report is due next Thursday.',
    said: ['Good morning everyone. Today we look at how a plant eats without a mouth.', 'The light reactions happen in the thylakoid membrane, and they split water.', 'So where does the oxygen come from? From the water, not from the carbon dioxide. This will be on the test.', 'Now the Calvin cycle. It needs no light directly, but it needs what the light made.'],
    cards: [['Where do the light reactions happen?', 'In the thylakoid membranes'], ['Where does the oxygen come from?', 'From water'], ['What does the Calvin cycle make?', 'Sugar (G3P)'], ['What is a limiting factor?', 'What is in shortest supply']],
    question: 'Where does the oxygen that plants release come from?', options: ['Carbon dioxide', 'Water', 'Sugar', 'Sunlight'], explanation: 'Light splits water, and its oxygen is let go.', hint: 'Which molecule is split by light?',
    second: 'World War I: how it started', folder: 'Biology', exam: 'Biology midterm', deadline: 'Lab report', course: 'Biology', room: 'Room 204', group: '10B Biology',
    video: 'Why leaves are green', podcast: 'The plant that eats light',
    scenes: [['Why are leaves green?', 'Look at any tree. Almost every leaf is green. Why not black, which would catch more light?'], ['Light is a mix', 'White light is a mix of colours. A leaf takes in red and blue, and sends green back.'], ['Remember', 'A leaf looks green because green is the light it does not use.']],
    hosts: ['Noa', 'Adam'], chapter: 'A strange meal', talk: ['Adam, what did you have for breakfast?', 'Toast. Why?', 'Because the tree outside had light.', 'Wait, you can eat light?', 'You can’t. A leaf can, and that is the whole story today.', 'Okay, now I am curious. Where does it start?'],
  },
  he: {
    name: 'נועה', grade: '10',
    lecture: 'פוטוסינתזה: איך צמחים מכינים אוכל', summary: 'צמחים הופכים אור, מים ופחמן דו-חמצני לסוכר ולחמצן. זה קורה בכלורופלסטים, בשני שלבים.',
    heads: ['שני השלבים', 'מה משפיע על הקצב'],
    points: ['תגובות האור מתרחשות בתילקואידים ומייצרות **ATP** ו-NADPH.', 'מעגל קלווין משתמש בהם כדי לבנות סוכר מ-$CO_2$.', 'יותר אור עוזר, עד שמשהו אחר מתחיל לחסור.', 'אנזימים מאטים כשקר מדי או חם מדי.'],
    terms: [['כלורופלסט', 'החלק בתא הצמח שבו מתרחשת הפוטוסינתזה.'], ['גורם מגביל', 'מה שיש ממנו הכי פחות, ולכן הוא קובע את הקצב.']],
    reminder: 'דוח המעבדה להגשה ביום חמישי הבא.',
    said: ['בוקר טוב לכולם. היום נראה איך צמח אוכל בלי פה.', 'תגובות האור מתרחשות בקרום התילקואיד, והן מפרקות מים.', 'אז מאיפה מגיע החמצן? מהמים, לא מהפחמן הדו-חמצני. זה יהיה במבחן.', 'ועכשיו מעגל קלווין. הוא לא צריך אור ישירות, אבל הוא צריך את מה שהאור ייצר.'],
    cards: [['איפה מתרחשות תגובות האור?', 'בקרומי התילקואיד'], ['מאיפה מגיע החמצן?', 'מהמים'], ['מה מייצר מעגל קלווין?', 'סוכר (G3P)'], ['מהו גורם מגביל?', 'מה שיש ממנו הכי פחות']],
    question: 'מאיפה מגיע החמצן שהצמח משחרר?', options: ['פחמן דו-חמצני', 'מים', 'סוכר', 'אור השמש'], explanation: 'האור מפרק מים, והחמצן שלהם משתחרר.', hint: 'איזו מולקולה מתפרקת בעזרת האור?',
    second: 'מלחמת העולם הראשונה: איך היא התחילה', folder: 'ביולוגיה', exam: 'מבחן אמצע בביולוגיה', deadline: 'דוח מעבדה', course: 'ביולוגיה', room: 'חדר 204', group: 'ביולוגיה י׳2',
    video: 'למה עלים ירוקים', podcast: 'הצמח שאוכל אור',
    scenes: [['למה עלים ירוקים?', 'הסתכלו על כל עץ. כמעט כל עלה ירוק. למה לא שחור, שהיה קולט יותר אור?'], ['אור הוא תערובת', 'אור לבן הוא תערובת של צבעים. עלה קולט אדום וכחול, ומחזיר ירוק.'], ['לזכור', 'עלה נראה ירוק כי ירוק הוא האור שהוא לא משתמש בו.']],
    hosts: ['נועה', 'אדם'], chapter: 'ארוחה מוזרה', talk: ['אדם, מה אכלת הבוקר?', 'טוסט. למה?', 'כי העץ בחוץ אכל אור.', 'רגע, אפשר לאכול אור?', 'אתה לא יכול. עלה כן, וזה כל הסיפור של היום.', 'טוב, עכשיו אני סקרן. איפה זה מתחיל?'],
  },
  ar: {
    name: 'ليان', grade: '10',
    lecture: 'البناء الضوئي: كيف يصنع النبات غذاءه', summary: 'تحوّل النباتات الضوء والماء وثاني أكسيد الكربون إلى سكر وأكسجين. يحدث ذلك في البلاستيدات الخضراء، على مرحلتين.',
    heads: ['المرحلتان', 'ما الذي يغيّر السرعة'],
    points: ['تحدث تفاعلات الضوء في الثايلاكويد وتنتج **ATP** وNADPH.', 'تستخدمها دورة كالفن لبناء السكر من $CO_2$.', 'المزيد من الضوء يساعد، إلى أن ينقص شيء آخر.', 'تبطئ الإنزيمات عندما يكون الجو باردًا جدًا أو حارًا جدًا.'],
    terms: [['البلاستيدة الخضراء', 'الجزء من خلية النبات الذي يحدث فيه البناء الضوئي.'], ['العامل المحدِّد', 'الشيء الأقل توفرًا، فهو الذي يحدد السرعة.']],
    reminder: 'موعد تسليم تقرير المختبر يوم الخميس القادم.',
    said: ['صباح الخير جميعًا. سنرى اليوم كيف يأكل النبات بلا فم.', 'تحدث تفاعلات الضوء في غشاء الثايلاكويد، وهي تفكك الماء.', 'فمن أين يأتي الأكسجين؟ من الماء، لا من ثاني أكسيد الكربون. سيكون هذا في الامتحان.', 'والآن دورة كالفن. لا تحتاج إلى الضوء مباشرة، لكنها تحتاج إلى ما صنعه الضوء.'],
    cards: [['أين تحدث تفاعلات الضوء؟', 'في أغشية الثايلاكويد'], ['من أين يأتي الأكسجين؟', 'من الماء'], ['ماذا تنتج دورة كالفن؟', 'السكر (G3P)'], ['ما هو العامل المحدِّد؟', 'الشيء الأقل توفرًا']],
    question: 'من أين يأتي الأكسجين الذي يطلقه النبات؟', options: ['ثاني أكسيد الكربون', 'الماء', 'السكر', 'ضوء الشمس'], explanation: 'يفكك الضوء الماء، فينطلق أكسجينه.', hint: 'أي جزيء يفككه الضوء؟',
    second: 'الحرب العالمية الأولى: كيف بدأت', folder: 'الأحياء', exam: 'اختبار نصف الفصل في الأحياء', deadline: 'تقرير المختبر', course: 'الأحياء', room: 'قاعة 204', group: 'أحياء العاشر ب',
    video: 'لماذا الأوراق خضراء', podcast: 'النبات الذي يأكل الضوء',
    scenes: [['لماذا الأوراق خضراء؟', 'انظر إلى أي شجرة. كل ورقة تقريبًا خضراء. لماذا ليست سوداء، فتلتقط ضوءًا أكثر؟'], ['الضوء خليط', 'الضوء الأبيض خليط من الألوان. تمتص الورقة الأحمر والأزرق، وتعيد الأخضر.'], ['تذكّر', 'تبدو الورقة خضراء لأن الأخضر هو الضوء الذي لا تستخدمه.']],
    hosts: ['ليان', 'آدم'], chapter: 'وجبة غريبة', talk: ['آدم، ماذا أكلت هذا الصباح؟', 'خبزًا محمصًا. لماذا؟', 'لأن الشجرة في الخارج أكلت ضوءًا.', 'لحظة، هل يمكن أكل الضوء؟', 'أنت لا تستطيع. الورقة تستطيع، وهذه قصتنا اليوم.', 'حسنًا، أصبحت فضوليًا. من أين نبدأ؟'],
  },
  ru: {
    name: 'Соня', grade: '10',
    lecture: 'Фотосинтез: как растения готовят еду', summary: 'Растения превращают свет, воду и углекислый газ в сахар и кислород. Это происходит в хлоропластах, в два этапа.',
    heads: ['Два этапа', 'Что меняет скорость'],
    points: ['Световые реакции идут в тилакоидах и дают **АТФ** и НАДФ·H.', 'Цикл Кальвина строит из них сахар, используя $CO_2$.', 'Больше света помогает, пока не закончится что-то другое.', 'Ферменты работают медленнее, когда слишком холодно или жарко.'],
    terms: [['Хлоропласт', 'Часть клетки растения, где идёт фотосинтез.'], ['Лимитирующий фактор', 'То, чего меньше всего: оно и задаёт скорость.']],
    reminder: 'Отчёт по лабораторной сдать в следующий четверг.',
    said: ['Доброе утро. Сегодня посмотрим, как растение ест без рта.', 'Световые реакции идут в мембране тилакоида и расщепляют воду.', 'Откуда же берётся кислород? Из воды, а не из углекислого газа. Это будет на контрольной.', 'Теперь цикл Кальвина. Свет ему напрямую не нужен, но нужно то, что сделал свет.'],
    cards: [['Где идут световые реакции?', 'В мембранах тилакоидов'], ['Откуда берётся кислород?', 'Из воды'], ['Что производит цикл Кальвина?', 'Сахар (G3P)'], ['Что такое лимитирующий фактор?', 'То, чего меньше всего']],
    question: 'Откуда берётся кислород, который выделяет растение?', options: ['Из углекислого газа', 'Из воды', 'Из сахара', 'Из солнечного света'], explanation: 'Свет расщепляет воду, и её кислород выходит наружу.', hint: 'Какую молекулу расщепляет свет?',
    second: 'Первая мировая война: как она началась', folder: 'Биология', exam: 'Контрольная по биологии', deadline: 'Лабораторный отчёт', course: 'Биология', room: 'Кабинет 204', group: 'Биология 10Б',
    video: 'Почему листья зелёные', podcast: 'Растение, которое ест свет',
    scenes: [['Почему листья зелёные?', 'Посмотри на любое дерево. Почти все листья зелёные. Почему не чёрные, ведь так можно поймать больше света?'], ['Свет — это смесь', 'Белый свет — смесь цветов. Лист забирает красный и синий, а зелёный отдаёт обратно.'], ['Запомни', 'Лист кажется зелёным, потому что зелёный свет он не использует.']],
    hosts: ['Соня', 'Артём'], chapter: 'Странный завтрак', talk: ['Артём, что ты ел на завтрак?', 'Тост. А что?', 'А дерево за окном ело свет.', 'Подожди, свет можно есть?', 'Тебе нельзя. А листу можно, и сегодня весь разговор об этом.', 'Так, теперь мне интересно. С чего всё начинается?'],
  },
};

/** Everything this student has in the browser (demo mode keeps it in localStorage). */
export const student = (locale: Locale, theme: 'light' | 'dark', kind: 'new' | 'busy' = 'busy'): Record<string, string> => {
  const w = WORDS[locale];
  const base = {
    'bw.locale': locale, 'bw.theme': theme,
    'bw.demoUser': 'demo',
    'bw.demoProfile': JSON.stringify({ id: 'demo', display_name: w.name, grade: w.grade, locale, onboarded: true }),
  };
  if (kind === 'new') return base;
  const question = { kind: 'choice', prompt: w.question, options: w.options, correctIndex: 1, answer: w.options[1], accepted: [], check: '', hint: w.hint, explanation: w.explanation };
  const lecture = {
    id: 'lec1', title: w.lecture, source: 'record', language: locale, status: 'ready', duration_sec: 2710,
    segments: w.said.map((text, i) => ({ start: i * 62, text })), slides_text: null,
    notes: { title: w.lecture, summary: w.summary, sections: w.heads.map((heading, i) => ({ heading, points: w.points.slice(i * 2, i * 2 + 2) })), keyTerms: w.terms.map(([term, definition]) => ({ term, definition })), reminders: [w.reminder], mode: 'detailed' },
    quiz: { questions: [question] }, flashcards: { cards: w.cards.map(([front, back]) => ({ front, back })) },
    folder_id: 'f1', favorite: true, marks: [124], created_at: iso(-1), updated_at: iso(-1),
  };
  const media = [
    { id: 'vid1', kind: 'video', title: w.video, origin: { prompt: w.video }, locale, created_at: iso(-1), script: { title: w.video, scenes: [
      { kind: 'title', heading: w.scenes[0][0], items: [], latex: '', fn: '', xMin: -5, xMax: 5, narration: w.scenes[0][1] },
      { kind: 'bullets', heading: w.scenes[1][0], items: w.options.slice(0, 3), latex: '', fn: '', xMin: -5, xMax: 5, narration: w.scenes[1][1] },
      { kind: 'graph', heading: 'x²', items: [], latex: 'y = x^2', fn: 'x^2', xMin: -3, xMax: 3, narration: w.scenes[1][1] },
      { kind: 'summary', heading: w.scenes[2][0], items: [w.scenes[2][1]], latex: '', fn: '', xMin: -5, xMax: 5, narration: w.scenes[2][1] },
    ] } },
    { id: 'pod1', kind: 'podcast', title: w.podcast, origin: { prompt: w.podcast }, locale, created_at: iso(-2), script: {
      title: w.podcast, hosts: w.hosts.map((name) => ({ name, role: '' })), lines: w.talk.map((text, i) => ({ speaker: i % 2, text, chapter: i === 0 ? w.chapter : i === 4 ? w.heads[0] : '' })) } },
  ];
  return {
    ...base,
    'bw.lectures': JSON.stringify([lecture,
      { ...lecture, id: 'lec2', title: w.second, source: 'youtube', favorite: false, folder_id: null, quiz: null, flashcards: null, duration_sec: 900, created_at: iso(-4) }]),
    'bw.lectureFolders': JSON.stringify([{ id: 'f1', name: w.folder, position: 0, created_at: iso(-9) }]),
    'bw.media': JSON.stringify(media),
    'bw.exams': JSON.stringify([{ id: 'ex1', title: w.exam, date: ymd(5), folderId: 'f1', lectureIds: [], bestScore: 70, attempts: 1 }]),
    'bw.deadlines': JSON.stringify([{ id: 'd1', title: w.deadline, course: w.course, date: ymd(3), kind: 'assignment', done: false }]),
    'bw.classSlots': JSON.stringify([1, 3].map((n) => ({ id: `c${n}`, name: w.course, weekday: (new Date().getDay() + n) % 7, starts: '09:00', ends: '10:30', folderId: 'f1', remindMinutes: 0 }))),
    'bw.groups': JSON.stringify({ groups: [{ id: 'g1', name: w.group, owner_id: 'demo', invite_code: 'abc123', created_at: iso(-6) }],
      members: [{ group_id: 'g1', user_id: 'demo', role: 'owner', display_name: w.name, joined_at: iso(-6) }],
      shares: [{ id: 's1', group_id: 'g1', shared_by: 'demo', sharer_name: w.name, title: w.lecture, notes: lecture.notes, flashcards: lecture.flashcards, quiz: lecture.quiz, created_at: iso(-1) }] }),
    'bw.studyDays': JSON.stringify([0, -1, -2, -4].map((n, i) => ({ day: ymd(n), minutes: [12, 25, 8, 31][i], cards: [6, 20, 0, 14][i], quizzes: i % 2, lectures: 1 }))),
    'bw.mistakes': JSON.stringify([{ key: 'm1', lectureId: 'lec1', question, wrong: 2, streak: 0, lastWrong: Date.now() - 864e5, resolved: false }]),
  };
};

/** The same student near the end of a long year: 80 lectures, one of them two hours long, and 200 cards. */
export const heavyStudent = (locale: Locale, theme: 'light' | 'dark'): Record<string, string> => {
  const data = student(locale, theme), w = WORDS[locale];
  const [first, second] = JSON.parse(data['bw.lectures']) as Record<string, unknown>[];
  const section = (first.notes as { sections: { heading: string; points: string[] }[] }).sections[0];
  const long = {
    ...first, duration_sec: 7200,
    segments: Array.from({ length: 480 }, (_, i) => ({ start: i * 15, text: w.said.join(' ') })),
    notes: { ...(first.notes as object), sections: Array.from({ length: 24 }, (_, i) => ({ heading: `${i + 1}. ${section.heading}`, points: w.points })) },
    flashcards: { cards: Array.from({ length: 200 }, (_, i) => ({ front: `${i + 1}. ${w.cards[i % w.cards.length][0]}`, back: w.cards[i % w.cards.length][1] })) },
  };
  const rest = Array.from({ length: 79 }, (_, i) => ({ ...second, id: `lec${i + 2}`, title: `${w.second} (${i + 1})`, created_at: iso(-2 - i) }));
  return { ...data, 'bw.lectures': JSON.stringify([long, ...rest]) };
};
