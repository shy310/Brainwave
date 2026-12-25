# For Shy

Test link: the Vercel comment in https://github.com/shy310/Brainwave/pull/108

## 1. The best changes

None of these needs AI or credits.

- **Try before signing up.** Open the first page signed out → "Try something first". The example lessons, episodes and games now open without an account, so you can send anyone a link like `/videos/example-pill`.
- **Video lessons.** `/videos/example` (stop at "You drive" and drag the point). They can now also draw geometry, maps, molecules, circuits, forces, heredity, chance, a heart or a cell, the Moon, a walk with its graph, running programs, and tones you really hear (`/videos/example-hum`, sound on): `/videos/example-moon` (for young children too), `/videos/example-walk`, `/videos/example-seasons`, `/videos/example-heart`, `/videos/example-corner`, `-summer`, `-flame`, `-lights`, `-push`, `-peas`, `-loop`, `-six`.
- **Podcasts.** Podcasts → "Listen to an example". A second one, a true story, is under "More examples". New, for older students: "The test says yes. So are you ill?". The hosts wait for your answer and react to it. "On the go" is for the bus.
- **You're the guest.** Under any episode: a host who knows nothing asks *you* to explain it (the page opens without AI, the talk needs it).
- **Review by ear.** Flashcards read to you on a walk: Lectures → Review → "Review by ear".
- **It fits a first-grader now.** Settings → grade 1, then look at Home, play "Make ten" and watch "Where does the Sun go at night?" (Video lessons) and listen to "Who took my puddle?" (Podcasts).
- **"Pea detective"**, a new game about heredity: Games → Pea detective. The games page itself is shorter too.
- **"On the line"**, a new game about fractions, decimals and negative numbers: Games → On the line.
- **"Where is the Moon?"**, a new game: Games → Where is the Moon?
- **"Name the part"**, a new game: cell, flower, heart, eye. Games → Name the part.
- **"Pure luck?"**, a new game: Games → Pure luck? Try to fake a coin.
- **Go on where you stopped**: play a video or podcast for a bit, leave, and open Videos, Podcasts or the home page.
- **A wrong answer gets a second look**: a reason or a hint, and one more try before the answer. New: then you see where the lecture says it. Answer something wrong in the example lecture's quiz.
- **"Let someone quiz you"**: give the phone to somebody and let them ask. Lectures → Review.
- **The app checks the AI's sums** and puts a wrong one right under the answer. It only shows when the AI slips.
- **Before a video lesson sums up, it asks you first.** `/videos/example-six`, the last part.
- **Weak spots show what went wrong**, and ask again two days later before they let a question go. Miss something in the example lecture's quiz, then open Lectures → Weak spots.
- **Wave reads quiz questions aloud**, by itself up to grade 2.
- **A new student has something to try at once.** Private window → "Try BrainWave" → "Try an example lecture". In it, try "From memory" and "Read to me".
- **"See your voice"**, new: hum and watch the waves of your own voice. Games → See your voice.
- **Economics has its first lesson and game**, new: `/videos/example-tickets`, then Games → The right price.
- **A podcast debate where you take a side**, new: Podcasts → open the example → "Can you study with music on?" in the list below it.
- **Sums in columns, up to long division**, new: Games → Column by column. Make mistakes on purpose, for example always take the smaller digit from the larger one.
- **A lesson about money for young children**, new: "What is money good for?" at `/videos/example-coin`, then Games → Wave's shop.
- **A lesson about evolution**, new: "Why did the medicine stop working?" at `/videos/example-pill`, then Games → Hidden moths.
- **Twenty new games.** Games → try "Wave's day" with a young child (setting a clock), "Hidden moths" (you're the bird), "Fingers up!" with a friend, "Draw the walk", "Which came first?", "Light it up" and "Push and pull".
- **A smarter tutor.** Chats are kept, and there are workspaces for maths, code and essays. AI tutor → "Maths workspace": make a mistake on purpose.
- **Word lists** for vocabulary and spelling tests: the grid button at the top → "Word lists". New: "From a photo" (needs AI).
- **It works without internet and opens much faster.** Sign in on your phone, wait ten seconds, turn on flight mode, reload.
- **Mistakes can be reported**, and there is a privacy page (`/privacy`).
- **"Download everything"**: all of a student's notes, cards and results in one file. Settings → Account.
- Everything else, with how to try it: CHANGES.md.

## 2. What you must do yourself

- Only for the Android app: in Supabase → Authentication → URL Configuration → Redirect URLs, add `com.brainwave.app://signin`. Without it, Google sign-in in the app ends in the browser instead of the app. The website doesn't need it.
- Database: run `supabase/migrations/0032_ai_reports.sql` (Supabase → SQL Editor → paste → Run). Reports from students then appear in Table Editor → `ai_reports`. Look there often. Without it they only go to the Vercel log ("AI report").
- Database: also run `supabase/migrations/0033_exam_progress.sql`, so the ticks in an exam's plan appear on all of a student's devices. Without it they stay on the device where they were made.
- Database: also run `supabase/migrations/0034_essays.sql`, so essays appear on all of a student's devices. Without it they stay on one device.
- Before launch, read the new privacy page (`/privacy`) and let someone who knows the law check it. I described what the code does; I'm not a lawyer, and it doesn't name you or a company. Two things are yours to decide: may children under 13 use it (parents' permission, stricter Google Play rules), and do you want to add terms of use.
- Set `VITE_SUPPORT_EMAIL` in Vercel, if it isn't set yet, so students have an address to write to. The privacy page shows it.
- Turn on two-step sign-in for your GitHub, Vercel, Supabase, OpenRouter and Google accounts, if it isn't on yet. The biggest school data theft came through one account without it.
- In Supabase → Advisors → Security, press "Rerun" and look for red ones. I checked the files, but I can't see the real database.
- In Google Play, the privacy link is `https://brainwave-kappa-livid.vercel.app/privacy` once this is live. In the "Data safety" form, also declare audio: recordings are stored if the student keeps them, and speech may be sent to Google by the phone.

## 3. What to try with real AI (I only used fake answers and voices)

- **First: ask the tutor one question, upload one recording, paste one YouTube link and play one voice.** AI requests now go only to services that don't keep students' work. OpenRouter lists such a service for each of our models, but I couldn't try a real call. If something says the AI has a problem, set `OPENROUTER_ZDR=off` in Vercel and tell me.
- **Paste a YouTube lecture longer than an hour.** Before, its end was lost without a word. Is the last minute there now? Then ask the tutor something long and press Stop.
- On the test link, look once at everything that comes from outside: sign in (also with Google), a YouTube lecture, a voice, a photo. The browser now refuses everything it doesn't know, and I could only test that with stand-ins. If something stays empty, tell me which page.
- Without AI: hum into "See your voice" (Games) on your phone, and an iPhone if you can. Does the line stand still while you hold a tone, and are the four tasks easy enough? In the Android app, also play a video lesson (it should speak now) and ask the tutor something in Talk mode: neither could work there before.
- Once it's live, send the link to yourself on WhatsApp: is there a blue picture with the logo?
- Make 3–4 video lessons: one maths, one history, one for a young child (set the grade to 1: is it simple enough?), one from a lecture; in Hebrew and English. Check: is the opening interesting, do pictures come at the right word, is everything true? Ask for one about graphs or fractions (does it ask you to place a point?) and one about English grammar (does it take a sentence apart?).
- Make a podcast in each style. Do they sound like two people? Are quick replies too quick? The pauses are in `gapBefore` in `shared/podcast.ts`.
- Ask someone who learned maths in Arabic to look at a quiz in Arabic. All maths runs from left to right; schools in some countries teach it from the right. Is it what they expect?.
- Ask the tutor a homework question and give a wrong answer. Does it find out why, and does it help instead of only asking back? Only real AI can show this.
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
