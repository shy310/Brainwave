import { Link } from 'react-router';
import type { Lang } from './content';
import { NewWave } from './NewWave';
import { Pi, Sprout, Wave } from './four/Cast';
import './four/four.css';

const TEXT = {
  en: { title: 'Wave’s world, and the three designs before it', cast: 'Wave and his first two friends', castNote: 'Pi belongs to maths, Sprout to science. The others come once the direction is right.', names: ['Pi', 'Wave', 'Sprout'], four: ['Wave’s world', 'The order and the books of 3, the colour and size of 2, and Wave’s own curl, light and spark in everything.'], list: [['Clean and calm', 'The app as a well-set book: your day is one sentence, and a yellow marker shows what matters.'], ['Bold and playful', 'A wall of posters: every part of the app has its own colour, and the letters are the pictures.'], ['Smooth, like an Apple app', 'A shelf of books and a pile of real cards you can turn over and throw off the pile.']], wave: 'Wave', now: 'Now', next: 'Improved', small: 'Small', note: 'The same Wave with a smoother outline and more weight, and with eyes that look at his spark. He is drawn in clean shapes, so he stays sharp at every size.' },
  he: { title: 'העולם של Wave, ושלושת העיצובים שלפניו', cast: 'Wave ושני החברים הראשונים שלו', castNote: 'פאי שייך למתמטיקה, ונבט למדעים. האחרים יצטרפו כשהכיוון יהיה נכון.', names: ['פאי', 'Wave', 'נבט'], four: ['העולם של Wave', 'הסדר והספרים של 3, הצבע והגודל של 2, והסלסול, האור והניצוץ של Wave בכול.'], list: [['נקי ורגוע', 'האפליקציה כמו ספר ערוך היטב: היום שלך הוא משפט אחד, ומרקר צהוב מראה מה חשוב עכשיו.'], ['נועז ושובב', 'קיר של פוסטרים: לכל חלק באפליקציה יש צבע משלו, והאותיות הן התמונות.'], ['חלק, כמו אפליקציה של Apple', 'מדף של ספרים וערימה של כרטיסיות אמיתיות שאפשר להפוך ולזרוק מהערימה.']], wave: 'Wave', now: 'היום', next: 'משופר', small: 'קטן', note: 'אותו Wave עם קו חלק יותר, יותר משקל, ועיניים שמסתכלות על הניצוץ שלו. הוא מצויר בצורות נקיות, ולכן נשאר חד בכל גודל.' },
};
/** The way in: the designs, the cast, and Wave as he was beside the improved one. */
const Start = ({ lang }: { lang: Lang }) => {
  const t = TEXT[lang];
  return (
    <main className="design-start">
      <h1>{t.title}</h1>
      <ol>{[[4, ...t.four] as const, ...t.list.map(([name, body], i) => [i + 1, name, body] as const)].map(([n, name, body]) => <li key={n}><Link to={`/design/${n}/home`}><b>{n}</b><span><strong>{name}</strong>{body}</span></Link></li>)}</ol>
      <h2>{t.cast}</h2>
      <div className="cast">{[<Pi key="p" title={t.names[0]} />, <Wave key="w" title={t.names[1]} />, <Sprout key="s" title={t.names[2]} />].map((who, i) => <figure key={i}>{who}<figcaption>{t.names[i]}</figcaption></figure>)}</div>
      <p>{t.castNote}</p>
      <h2>{t.wave}</h2>
      <div className="waves">
        {[<img key="o" src="/brand/mascot/front.svg" alt={t.now} />, <NewWave key="n" title={t.next} />].map((pic, i) => <figure key={i}>{pic}<figcaption>{i ? t.next : t.now}</figcaption></figure>)}
        <figure className="tiny"><span><img src="/brand/mascot/front.svg" alt="" /><NewWave /></span><figcaption>{t.small}</figcaption></figure>
      </div>
      <p>{t.note}</p>
    </main>
  );
};
export default Start;
