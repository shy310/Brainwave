// Texts for word lists. Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';
import type { Pair, Verdict } from '@shared/words';

export interface WordTexts {
  title: string; subtitle: string; back: string; make: string; paste: string; pasteHint: string; file: string; badFile: string; example: string; read: string; nothing: string; tooMany: (n: number) => string;
  check: string; word: string; meaning: string; swap: string; add: string; remove: (w: string) => string; missing: (n: number) => string; name: string; namePlaceholder: string; lang: string; save: string; saveChanges: string; saveFailed: string; cancel: string;
  spelling: string; spellingNote: string; count: (n: number) => string; known: (n: number, of: number) => string; allKnown: string;
  practise: string; how: string; byMeaning: string; byEar: string; noVoice: (l: string) => string; noVoiceSpelling: (l: string) => string; also: string; toCards: string; edit: string; remember: string; canWrite: string; notFound: string; confirmDelete: string; deleteFailed: string;
  isNew: string; look: string; cover: string; gotIt: string; hear: string; hearOf: (w: string) => string; pickAsk: string; writeAsk: string; earAsk: string; coverAsk: string; answer: string; checkIt: string; dontKnow: string; letters: string; keyboard: string; erase: string;
  almost: Record<Exclude<Verdict, 'right' | 'wrong'>, string>; once: string; right: string; itIs: string; yours: string; mine: string; mineSaved: string; next: string; later: string;
  progress: (n: number, of: number) => string; done: string; first: (n: number, of: number) => string; moreTime: string; more: (n: number) => string; enough: string; tomorrow: string; stop: string;
  summary: (n: number, lang: string) => string; sample: { name: string; lang: string; pairs: Pair[] };
  photo: string; reading: string; noWords: string; photoOf: string; bigger: string; smaller: string; compare: string; unsure: string; itsRight: string; rightOf: (w: string) => string; doubts: (n: number) => string; allRight: string;
}

const pair = (word: string, meaning: string): Pair => ({ word, meaning });
const ru = (n: number, one: string, few: string, many: string) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many; };
const arWords = (n: number) => (n === 1 ? 'كلمة واحدة' : n === 2 ? 'كلمتان' : n % 100 >= 3 && n % 100 <= 10 ? `${n} كلمات` : `${n} كلمة`);

export const WORD_TEXTS: Record<Locale, WordTexts> = {
  en: {
    photo: 'From a photo', reading: 'Reading your words…', noWords: 'There’s no list of words to read in this photo. Go closer, so the list fills the picture.', photoOf: 'Your photo', bigger: 'Make the photo bigger', smaller: 'Make the photo smaller',
    compare: 'Compare the words with your photo. A letter can be read wrong.', unsure: 'Hard to read', itsRight: 'It’s right', rightOf: (w) => `“${w}” is right`, doubts: (n) => (n === 1 ? 'Compare one more word with the photo.' : `Compare ${n} more words with the photo.`), allRight: 'They’re all right',
    title: 'Word lists', subtitle: 'Paste or photograph the words you have to learn, and practise until you can write them.', back: 'Word lists', make: 'New list',
    paste: 'Your words', pasteHint: 'One on each line: the word, then what it means. Copying from Quizlet, Anki or a table works too. For a spelling test, paste only the words.',
    file: 'Choose a file', badFile: 'This file has no text to read. Save it as .txt or .csv first.', example: 'Fill in an example', read: 'Next', nothing: 'Paste or type some words first.', tooMany: (n) => `A list holds 100 words. The last ${n} didn’t fit, so put them in a second list.`,
    check: 'Is this right?', word: 'Word', meaning: 'Meaning', swap: 'Swap the sides', add: 'Add a word', remove: (w) => `Remove ${w || 'this line'}`, missing: (n) => (n === 1 ? 'One word has no meaning yet.' : `${n} words have no meaning yet.`),
    name: 'Name of the list', namePlaceholder: 'Unit 3', lang: 'The words are in', save: 'Save and practise', saveChanges: 'Save', saveFailed: 'The list couldn’t be saved. It’s still here, so try again.', cancel: 'Cancel',
    spelling: 'Spelling', spellingNote: 'A spelling list: you look at each word, then write it without looking.', count: (n) => (n === 1 ? '1 word' : `${n} words`), known: (n, of) => `You can write ${n} of ${of}`, allKnown: 'You can write all of them',
    practise: 'Practise', how: 'You start from', byMeaning: 'the meaning', byEar: 'the sound', noVoice: (l) => `This device has no voice for ${l}, so you won’t hear the words.`, noVoiceSpelling: (l) => `This device has no voice for ${l}. You’ll look at each word, cover it and write it.`,
    also: 'These words also come up in Review and in the games.', toCards: 'As flashcards', edit: 'Edit the list', remember: 'Not written yet', canWrite: 'You can write it', notFound: 'This list isn’t here anymore.', confirmDelete: 'Delete this list? This can’t be undone.', deleteFailed: 'The list couldn’t be deleted. Try again.',
    isNew: 'New word', look: 'Look at it closely', cover: 'Cover it and write it', gotIt: 'Next', hear: 'Hear it', hearOf: (w) => `Hear “${w}”`, pickAsk: 'What does it mean?', writeAsk: 'Write the word', earAsk: 'Write what you hear', coverAsk: 'Now write it', answer: 'Your answer', checkIt: 'Check', dontKnow: 'I don’t know', letters: 'Tap letters', keyboard: 'Type instead', erase: 'Erase the last letter',
    almost: { accents: 'The letters are right. Look at the accents.', article: 'The word is right. Look at the little word before it.', letter: 'Almost. Look at the letters once more.' }, once: 'Try once more.',
    right: 'Right', itIs: 'It’s written like this', yours: 'You wrote', mine: 'My answer is right too', mineSaved: 'Fine, both count from now on.', next: 'Next', later: 'It comes back in a moment.',
    progress: (n, of) => `${n} of ${of} words done`, done: 'Round done', first: (n, of) => (n === of ? `All ${of} right the first time` : `${n} of ${of} right the first time`), moreTime: 'needed a second look', more: (n) => (n === 1 ? 'Next word' : `Next ${n} words`), enough: 'Enough for now', tomorrow: 'Come back tomorrow: a word stays when you meet it again on another day.', stop: 'Stop',
    summary: (n, l) => `A word list: ${n} ${n === 1 ? 'word' : 'words'}, ${l}.`,
    sample: { name: 'Spanish, first words', lang: 'es', pairs: [pair('el perro', 'dog'), pair('la casa', 'house'), pair('el agua', 'water'), pair('comer', 'to eat'), pair('el niño', 'child'), pair('pequeño', 'small'), pair('la escuela', 'school'), pair('la mañana', 'morning')] },
  },
  he: {
    photo: 'מתמונה', reading: 'קוראים את המילים…', noWords: 'לא מצאנו בתמונה רשימת מילים. כדאי להתקרב, כך שהרשימה תמלא את התמונה.', photoOf: 'התמונה שלכם', bigger: 'להגדיל את התמונה', smaller: 'להקטין את התמונה',
    compare: 'משווים את המילים לתמונה. לפעמים אות נקראת לא נכון.', unsure: 'קשה לקריאה', itsRight: 'זה נכון', rightOf: (w) => `„${w}” נכון`, doubts: (n) => (n === 1 ? 'נשארה מילה אחת להשוות לתמונה.' : `נשארו ${n} מילים להשוות לתמונה.`), allRight: 'כולן נכונות',
    title: 'רשימות מילים', subtitle: 'מדביקים או מצלמים את המילים שצריך ללמוד, ומתרגלים עד שיודעים לכתוב אותן.', back: 'רשימות מילים', make: 'רשימה חדשה',
    paste: 'המילים שלכם', pasteHint: 'מילה בכל שורה, ואחריה הפירוש. אפשר גם להעתיק מ-Quizlet, מ-Anki או מטבלה. להכתבה מדביקים רק את המילים.',
    file: 'לבחור קובץ', badFile: 'אין בקובץ הזה טקסט שאפשר לקרוא. כדאי לשמור אותו קודם כ-‎.txt או ‎.csv.', example: 'למלא דוגמה', read: 'הלאה', nothing: 'קודם מדביקים או כותבים כמה מילים.', tooMany: (n) => `ברשימה יש מקום ל-100 מילים. ${n} האחרונות לא נכנסו, אפשר לשים אותן ברשימה שנייה.`,
    check: 'זה נכון?', word: 'מילה', meaning: 'פירוש', swap: 'להחליף צדדים', add: 'להוסיף מילה', remove: (w) => `למחוק את ${w || 'השורה הזאת'}`, missing: (n) => (n === 1 ? 'למילה אחת עוד אין פירוש.' : `ל-${n} מילים עוד אין פירוש.`),
    name: 'שם הרשימה', namePlaceholder: 'יחידה 3', lang: 'השפה של המילים', save: 'לשמור ולתרגל', saveChanges: 'לשמור', saveFailed: 'לא הצלחנו לשמור את הרשימה. היא עדיין כאן, אפשר לנסות שוב.', cancel: 'ביטול',
    spelling: 'הכתבה', spellingNote: 'רשימה להכתבה: מסתכלים על כל מילה, ואז כותבים אותה בלי להציץ.', count: (n) => (n === 1 ? 'מילה אחת' : `${n} מילים`), known: (n, of) => `אתם יודעים לכתוב ${n} מתוך ${of}`, allKnown: 'אתם יודעים לכתוב את כולן',
    practise: 'לתרגל', how: 'מתחילים', byMeaning: 'מהפירוש', byEar: 'משמיעה', noVoice: (l) => `אין במכשיר הזה קול ל${l}, אז לא תשמעו את המילים.`, noVoiceSpelling: (l) => `אין במכשיר הזה קול ל${l}. תסתכלו על כל מילה, תכסו אותה ותכתבו אותה.`,
    also: 'המילים האלה יופיעו גם בחזרה ובמשחקים.', toCards: 'ככרטיסיות', edit: 'לערוך את הרשימה', remember: 'עוד לא נכתבה', canWrite: 'אתם יודעים לכתוב אותה', notFound: 'הרשימה הזאת כבר לא כאן.', confirmDelete: 'למחוק את הרשימה? אי אפשר לבטל את זה.', deleteFailed: 'לא הצלחנו למחוק את הרשימה. אפשר לנסות שוב.',
    isNew: 'מילה חדשה', look: 'מסתכלים עליה טוב', cover: 'לכסות ולכתוב', gotIt: 'הלאה', hear: 'להשמיע', hearOf: (w) => `להשמיע את ”${w}”`, pickAsk: 'מה הפירוש?', writeAsk: 'כותבים את המילה', earAsk: 'כותבים מה ששומעים', coverAsk: 'עכשיו כותבים אותה', answer: 'התשובה שלכם', checkIt: 'לבדוק', dontKnow: 'אין לי מושג', letters: 'להקיש אותיות', keyboard: 'להקליד במקום', erase: 'למחוק את האות האחרונה',
    almost: { accents: 'האותיות נכונות. כדאי להסתכל על הסימנים שמעליהן.', article: 'המילה נכונה. כדאי להסתכל על המילה הקטנה שלפניה.', letter: 'כמעט. כדאי להסתכל שוב על האותיות.' }, once: 'נסו עוד פעם.',
    right: 'נכון', itIs: 'ככה כותבים את זה', yours: 'כתבתם', mine: 'גם התשובה שלי נכונה', mineSaved: 'בסדר, מעכשיו שתיהן נחשבות.', next: 'הלאה', later: 'היא תחזור עוד רגע.',
    progress: (n, of) => `${n} מתוך ${of} מילים מאחוריכם`, done: 'סיימתם סיבוב', first: (n, of) => (n === of ? `כל ה-${of} נכונות בפעם הראשונה` : `${n} מתוך ${of} נכונות בפעם הראשונה`), moreTime: 'היה צריך עוד מבט', more: (n) => (n === 1 ? 'למילה הבאה' : `ל-${n} המילים הבאות`), enough: 'מספיק לעכשיו', tomorrow: 'כדאי לחזור מחר: מילה נשארת כשפוגשים אותה שוב ביום אחר.', stop: 'לעצור',
    summary: (n, l) => `רשימת מילים: ${n === 1 ? 'מילה אחת' : `${n} מילים`}, ${l}.`,
    sample: { name: 'אנגלית, מילים ראשונות', lang: 'en', pairs: [pair('friend', 'חבר'), pair('school', 'בית ספר'), pair('weather', 'מזג אוויר'), pair('to write', 'לכתוב'), pair('tomorrow', 'מחר'), pair('beautiful', 'יפה'), pair('kitchen', 'מטבח'), pair('because', 'כי')] },
  },
  ar: {
    photo: 'من صورة', reading: 'نقرأ كلماتك…', noWords: 'لم نجد في الصورة قائمة كلمات. اقترب أكثر حتى تملأ القائمة الصورة.', photoOf: 'صورتك', bigger: 'كبّر الصورة', smaller: 'صغّر الصورة',
    compare: 'قارن الكلمات بصورتك. قد يُقرأ حرف خطأً.', unsure: 'صعبة القراءة', itsRight: 'صحيحة', rightOf: (w) => `«${w}» صحيحة`, doubts: (n) => `بقي أن تقارن بالصورة: ${arWords(n)}.`, allRight: 'كلها صحيحة',
    title: 'قوائم الكلمات', subtitle: 'الصق الكلمات التي عليك تعلّمها أو صوّرها، وتدرّب حتى تستطيع كتابتها.', back: 'قوائم الكلمات', make: 'قائمة جديدة',
    paste: 'كلماتك', pasteHint: 'كلمة في كل سطر وبعدها معناها. يمكنك أيضًا النسخ من Quizlet أو Anki أو من جدول. للإملاء الصق الكلمات وحدها.',
    file: 'اختر ملفًا', badFile: 'لا يوجد في هذا الملف نص يمكن قراءته. احفظه أولًا بصيغة ‎.txt أو ‎.csv.', example: 'املأ مثالًا', read: 'التالي', nothing: 'الصق أو اكتب بعض الكلمات أولًا.', tooMany: (n) => `تتّسع القائمة لـ100 كلمة. لم تدخل آخر ${arWords(n)}، فضعها في قائمة ثانية.`,
    check: 'هل هذا صحيح؟', word: 'الكلمة', meaning: 'المعنى', swap: 'بدّل الجانبين', add: 'أضف كلمة', remove: (w) => `احذف ${w || 'هذا السطر'}`, missing: (n) => `بلا معنى حتى الآن: ${arWords(n)}.`,
    name: 'اسم القائمة', namePlaceholder: 'الوحدة 3', lang: 'لغة الكلمات', save: 'احفظ وتدرّب', saveChanges: 'احفظ', saveFailed: 'تعذّر حفظ القائمة. ما زالت هنا، فحاول مرة أخرى.', cancel: 'إلغاء',
    spelling: 'إملاء', spellingNote: 'قائمة إملاء: تنظر إلى كل كلمة، ثم تكتبها دون أن تنظر.', count: arWords, known: (n, of) => `تستطيع كتابة ${n} من ${of}`, allKnown: 'تستطيع كتابتها كلها',
    practise: 'تدرّب', how: 'تبدأ', byMeaning: 'من المعنى', byEar: 'من الصوت', noVoice: (l) => `لا يوجد في هذا الجهاز صوت لهذه اللغة (${l})، فلن تسمع الكلمات.`, noVoiceSpelling: (l) => `لا يوجد في هذا الجهاز صوت لهذه اللغة (${l}). ستنظر إلى كل كلمة، ثم تغطيها وتكتبها.`,
    also: 'تظهر هذه الكلمات أيضًا في المراجعة وفي الألعاب.', toCards: 'كبطاقات', edit: 'عدّل القائمة', remember: 'لم تُكتب بعد', canWrite: 'تستطيع كتابتها', notFound: 'هذه القائمة لم تعد هنا.', confirmDelete: 'هل تريد حذف القائمة؟ لا يمكن التراجع عن ذلك.', deleteFailed: 'تعذّر حذف القائمة. حاول مرة أخرى.',
    isNew: 'كلمة جديدة', look: 'انظر إليها جيدًا', cover: 'غطّها واكتبها', gotIt: 'التالي', hear: 'استمع', hearOf: (w) => `استمع إلى «${w}»`, pickAsk: 'ما معناها؟', writeAsk: 'اكتب الكلمة', earAsk: 'اكتب ما تسمعه', coverAsk: 'اكتبها الآن', answer: 'إجابتك', checkIt: 'تحقّق', dontKnow: 'لا أعرف', letters: 'انقر الحروف', keyboard: 'اكتب بدلًا من ذلك', erase: 'امسح الحرف الأخير',
    almost: { accents: 'الحروف صحيحة. انظر إلى العلامات عليها.', article: 'الكلمة صحيحة. انظر إلى الكلمة الصغيرة قبلها.', letter: 'تقريبًا. انظر إلى الحروف مرة أخرى.' }, once: 'حاول مرة أخرى.',
    right: 'صحيح', itIs: 'تُكتب هكذا', yours: 'كتبتَ', mine: 'إجابتي صحيحة أيضًا', mineSaved: 'حسنًا، كلتاهما تُحسب من الآن.', next: 'التالي', later: 'ستعود بعد قليل.',
    progress: (n, of) => `انتهيت من ${n} من ${of}`, done: 'انتهت الجولة', first: (n, of) => (n === of ? `كلها (${of}) صحيحة من المرة الأولى` : `${n} من ${of} صحيحة من المرة الأولى`), moreTime: 'احتاجت نظرة ثانية', more: (n) => (n === 1 ? 'الكلمة التالية' : n === 2 ? 'الكلمتان التاليتان' : `الـ${n} التالية`), enough: 'يكفي الآن', tomorrow: 'عُد غدًا: تبقى الكلمة عندما تلتقي بها من جديد في يوم آخر.', stop: 'توقّف',
    summary: (n, l) => `قائمة كلمات: ${arWords(n)}، ${l}.`,
    sample: { name: 'الإنجليزية، كلمات أولى', lang: 'en', pairs: [pair('friend', 'صديق'), pair('school', 'مدرسة'), pair('weather', 'طقس'), pair('to write', 'يكتب'), pair('tomorrow', 'غدًا'), pair('beautiful', 'جميل'), pair('kitchen', 'مطبخ'), pair('because', 'لأن')] },
  },
  ru: {
    photo: 'С фото', reading: 'Читаем ваши слова…', noWords: 'На фото не нашлось списка слов. Снимите ближе, чтобы список занял весь кадр.', photoOf: 'Ваше фото', bigger: 'Увеличить фото', smaller: 'Уменьшить фото',
    compare: 'Сравните слова с фото: буква могла прочитаться неверно.', unsure: 'Плохо видно', itsRight: 'Верно', rightOf: (w) => `«${w}» — верно`, doubts: (n) => `Осталось сравнить с фото: ${n} ${ru(n, 'слово', 'слова', 'слов')}.`, allRight: 'Всё верно',
    title: 'Списки слов', subtitle: 'Вставьте или сфотографируйте слова, которые нужно выучить, и тренируйтесь, пока не сможете их написать.', back: 'Списки слов', make: 'Новый список',
    paste: 'Ваши слова', pasteHint: 'По одному в строке: слово, потом значение. Можно скопировать из Quizlet, Anki или таблицы. Для диктанта вставьте только слова.',
    file: 'Выбрать файл', badFile: 'В этом файле нет текста, который можно прочитать. Сначала сохраните его как .txt или .csv.', example: 'Вставить пример', read: 'Дальше', nothing: 'Сначала вставьте или напишите несколько слов.', tooMany: (n) => `В списке помещается 100 слов. Последние (${n}) не вошли, сделайте для них второй список.`,
    check: 'Всё верно?', word: 'Слово', meaning: 'Значение', swap: 'Поменять стороны', add: 'Добавить слово', remove: (w) => `Удалить ${w || 'эту строку'}`, missing: (n) => `${n} ${ru(n, 'слово', 'слова', 'слов')} пока без значения.`,
    name: 'Название списка', namePlaceholder: 'Урок 3', lang: 'Язык слов', save: 'Сохранить и начать', saveChanges: 'Сохранить', saveFailed: 'Не удалось сохранить список. Он всё ещё здесь, попробуйте ещё раз.', cancel: 'Отмена',
    spelling: 'Диктант', spellingNote: 'Список для диктанта: вы смотрите на слово, а потом пишете его по памяти.', count: (n) => `${n} ${ru(n, 'слово', 'слова', 'слов')}`, known: (n, of) => `Вы можете написать ${n} из ${of}`, allKnown: 'Вы можете написать все слова',
    practise: 'Тренироваться', how: 'Начинать', byMeaning: 'со значения', byEar: 'на слух', noVoice: (l) => `На этом устройстве нет голоса для этого языка (${l}), слова не прозвучат.`, noVoiceSpelling: (l) => `На этом устройстве нет голоса для этого языка (${l}). Посмотрите на слово, закройте его и напишите.`,
    also: 'Эти слова появятся и в повторении, и в играх.', toCards: 'Как карточки', edit: 'Изменить список', remember: 'Ещё не написано', canWrite: 'Вы можете его написать', notFound: 'Этого списка больше нет.', confirmDelete: 'Удалить список? Отменить это нельзя.', deleteFailed: 'Не удалось удалить список. Попробуйте ещё раз.',
    isNew: 'Новое слово', look: 'Посмотрите внимательно', cover: 'Закрыть и написать', gotIt: 'Дальше', hear: 'Послушать', hearOf: (w) => `Послушать «${w}»`, pickAsk: 'Что это значит?', writeAsk: 'Напишите слово', earAsk: 'Напишите, что слышите', coverAsk: 'Теперь напишите его', answer: 'Ваш ответ', checkIt: 'Проверить', dontKnow: 'Не знаю', letters: 'Собрать из букв', keyboard: 'Печатать', erase: 'Стереть последнюю букву',
    almost: { accents: 'Буквы верные. Посмотрите на значки над ними.', article: 'Слово верное. Посмотрите на артикль.', letter: 'Почти. Посмотрите на буквы ещё раз.' }, once: 'Попробуйте ещё раз.',
    right: 'Верно', itIs: 'Пишется так', yours: 'Вы написали', mine: 'Мой ответ тоже верный', mineSaved: 'Хорошо, теперь засчитываются оба.', next: 'Дальше', later: 'Оно скоро вернётся.',
    progress: (n, of) => `Готово ${n} из ${of}`, done: 'Круг пройден', first: (n, of) => (n === of ? `Все ${of} верно с первого раза` : `${n} из ${of} верно с первого раза`), moreTime: 'понадобился ещё один взгляд', more: (n) => (n === 1 ? 'Следующее слово' : `Следующие ${n} ${ru(n, 'слово', 'слова', 'слов')}`), enough: 'Пока хватит', tomorrow: 'Возвращайтесь завтра: слово остаётся, когда встречаешь его снова в другой день.', stop: 'Остановиться',
    summary: (n, l) => `Список слов: ${n} ${ru(n, 'слово', 'слова', 'слов')}, ${l}.`,
    sample: { name: 'Английский, первые слова', lang: 'en', pairs: [pair('friend', 'друг'), pair('school', 'школа'), pair('weather', 'погода'), pair('to write', 'писать'), pair('tomorrow', 'завтра'), pair('beautiful', 'красивый'), pair('kitchen', 'кухня'), pair('because', 'потому что')] },
  },
};
