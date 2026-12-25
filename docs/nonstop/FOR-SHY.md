# For Shy

Test link: the Vercel comment in https://github.com/shy310/Brainwave/pull/108

## 1. The best changes

None of these needs AI or credits. Everything else, with how to try it, is in CHANGES.md.

1. **Try before signing up.** Open the first page signed out → "Try something first". Example lessons, episodes and all 22 games open without an account, so you can send anyone a link.
2. **Video lessons that draw while they talk.** `/videos/example` (stop at "You drive" and drag the point), `/videos/example-pill`, `/videos/example-hum` (sound on). New: `/videos/example-debt` (how fast a debt doubles) and `/videos/example-half` (percentages). For young children: `/videos/example-coin`.
3. **Podcasts that wait for your answer.** Podcasts → "Listen to an example". New: "Fifteen now, the rest later" (paying in parts) and "Can you study with music on?" (you take a side).
4. **22 new games**, sorted by subject. Games → try "Lines in order" (new, coding without typing), "Story in bars" (word problems), "Column by column" (make mistakes on purpose) and "Hidden moths".
5. **A tutor that helps instead of answering.** AI tutor → "Maths workspace": make a mistake on purpose. Chats are kept. New: after a chat, "Now without help" shows whether you can do it alone.
6. **A wrong answer gets a second look** and comes back later: answer something wrong in the example lecture's quiz, then open Lectures → Weak spots.
7. **Study without a screen or with a friend.** Lectures → Review → "Review by ear", or "Let someone quiz you".
8. **It fits a first-grader.** Settings → grade 1, then look at Home and play "Make ten".
9. **It works without internet and opens much faster.** Sign in on your phone, wait ten seconds, turn on flight mode, reload.
10. **Safer to launch.** The app checks the AI's sums, mistakes can be reported, there is a privacy page (`/privacy`), and students can download everything (Settings → Account).

## 2. What you must do yourself

- Only for the Android app: in Supabase → Authentication → URL Configuration → Redirect URLs, add `com.brainwave.app://signin`. Without it, Google sign-in in the app ends in the browser instead of the app. The website doesn't need it.
- Database: 0032, 0033 and 0034 are **done** (25 December 2026). Reports from students will appear in Supabase → Table Editor → `ai_reports`: look there often.
- Database: `supabase/migrations/0029_deadlines.sql` was **never run**, so deadlines in the calendar can't be saved to an account, also on today's live site. It only adds one table. Supabase → SQL Editor → paste → Run.
- Database, **after** the new version is live: run `supabase/migrations/0035_daily_privacy.sql`. Then nobody in a study group can find out from the server who got the question of the day wrong.
- Before launch, read the new privacy page (`/privacy`) and let someone who knows the law check it. I described what the code does; I'm not a lawyer, and it doesn't name you or a company. Two things are yours to decide: may children under 13 use it (parents' permission, stricter Google Play rules), and do you want to add terms of use.
- Set `VITE_SUPPORT_EMAIL` in Vercel (I looked: it isn't set), so students have an address to write to. The privacy page shows it.
- Turn on two-step sign-in for your GitHub, Vercel, Supabase, OpenRouter and Google accounts, if it isn't on yet. The biggest school data theft came through one account without it.
- Supabase's security check (25 December 2026) shows nothing red. One yellow point is worth a click: Authentication → turn on "Leaked password protection", if your plan has it, so nobody can pick a password that is already known to thieves.
- In Google Play, the privacy link is `https://brainwave-kappa-livid.vercel.app/privacy` once this is live. In the "Data safety" form, also declare audio: recordings are stored if the student keeps them, and speech may be sent to Google by the phone.

## 3. What to try with real AI (I only used fake answers and voices)

- **First: ask the tutor one question, upload one recording, paste one YouTube link and play one voice.** AI requests now go only to services that don't keep students' work. OpenRouter lists such a service for each of our models, but I couldn't try a real call. If something says the AI has a problem, set `OPENROUTER_ZDR=off` in Vercel and tell me.
- **Paste a YouTube lecture longer than an hour.** Before, its end was lost without a word. Is the last minute there now? Then ask the tutor something long and press Stop.
- On the test link, look once at everything that comes from outside: sign in (also with Google), a YouTube lecture, a voice, a photo. The browser now refuses everything it doesn't know, and I could only test that with stand-ins. If something stays empty, tell me which page.
- Record two minutes of somebody talking and type two notes of your own meanwhile, one of them a question. Are both in the notes the AI writes, in the right place, and is the question answered only from what was said?
- Without AI: hum into "See your voice" (Games) on your phone, and an iPhone if you can. Does the line stand still while you hold a tone, and are the four tasks easy enough? In the Android app, also play a video lesson (it should speak now) and ask the tutor something in Talk mode: neither could work there before.
- Once it's live, send the link to yourself on WhatsApp: is there a blue picture with the logo?
- Make 3–4 video lessons: one maths, one history, one for a young child (set the grade to 1: is it simple enough?), one from a lecture; in Hebrew and English. Check: is the opening interesting, do pictures come at the right word, is everything true? Ask for one about graphs or fractions (does it ask you to place a point?) one about discounts (does it cut strips?) and one about English grammar (does it take a sentence apart?).
- Make a podcast in each style. Do they sound like two people? Are quick replies too quick? The pauses are in `gapBefore` in `shared/podcast.ts`.
- Ask someone who learned maths in Arabic to look at a quiz in Arabic. All maths runs from left to right; schools in some countries teach it from the right. Is it what they expect?.
- Ask the tutor a homework question and give a wrong answer. Does it find out why, and does it help instead of only asking back? Only real AI can show this.
- **New: solve an exercise with the tutor, then tap "Now without help".** Are the three questions about the same thing, but new, and are the right answers right?
- **Ask the tutor about a real lecture.** Under the answer there should be "In your lecture at …". Tap it: are these the right words? If you often read "couldn't find those words", tell me.
- **Write a wrong sum to the tutor** ("I got 3 x 14 = 44, right?"). It must not agree. Then send a photo of an exercise: does it first write down what it read, and is that right?
- **Make flashcards from a real lecture.** Would you understand each question a month from now? Are the answers short?
- **Try to get the answer out of Wave.** Start a quiz, use the hints, tap "I'm stuck" and ask for the answer. Wave should help without telling you.
- **Talk to the tutor** (AI tutor → Talk) and stop for a second in the middle of a sentence. Does it wait? Is the wait after each question too long? On Android, does the phone beep twice? Then ask how to add ½ and ¼: is the maths said clearly?
- Be the guest once, by voice, about a real lecture. Say one wrong thing on purpose. Does Maya ask something that makes you notice, without saying "wrong"? Is it put right at the end? Does the microphone go on when you pause? One interview is about six small AI calls.
- On a real phone: flight mode in the middle of Review, then internet again. Are the answers there on another device? I tested this with a stand-in for Supabase, not the real one.
- On a real Android phone (build in README → Android app): Google sign-in, the back button, downloading a file, "Save as PDF", sharing a lecture link.
- Play `/videos/example-hum` on your phone, also with the iPhone's silent switch on. Do you hear the tones, and are they as loud as the voice?
- 23 smaller things, when you have time: TRY-WITH-REAL-AI.md.

## 4. Ready to go live?

- The code: yes as far as I could test here. Please do the checks in part 3 first.
- What students saved with today's live version opens in the new one. I checked it with made-up students, not with the real database.
- Risk: the app now keeps itself on the student's device (`public/sw.js`), so it opens offline. New versions still arrive at once, and a test checks it. If it ever causes trouble, publish the old `public/sw.js`; browsers replace it by themselves.
- Risk: new video lessons are saved in a new format. If you go back to the old version later, videos made in the meantime won't play there (nothing is lost; they play again in the new version). Everything else opened without errors when I put a made-up student of the new version into the old one.
