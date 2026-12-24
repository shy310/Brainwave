# For Shy

Test link: the Vercel comment in https://github.com/shy310/Brainwave/pull/108

## 1. The best changes

- **Video lessons are new.** Open Video lessons → "Watch an example" (shown while you have no videos; or go to `/videos/example`). Try it in Hebrew too. It uses no credits. In the English one, stop at "You drive" and drag the point.
- **Video lessons can draw true geometry.** Open `/videos/example-corner`: a lesson about a tape measure and a square corner. Count the tiles.
- **And real maps.** Open `/videos/example-summer`: how a volcano in Indonesia made it snow in New England in June.
- **And real molecules.** Open `/videos/example-flame`: why gas gets heavier when it burns.
- **And programs that run.** Open `/videos/example-loop`: what a loop really does.
- **And electric circuits.** Open `/videos/example-lights`: why the other lights stay on when one bulb dies.
- **After the circuit or loop lesson, look under the player: "Now you"** opens the lesson's own circuit or program, to take apart.
- **And forces.** Open `/videos/example-push`: does a moving thing need a push?
- **And heredity.** Open `/videos/example-peas`: how two round peas get a wrinkled child.
- **Podcasts are new too.** Podcasts → "Listen to an example", then try the styles (friends, debate, true story, exam). When a host asks you something, tap an answer: the host reacts to it. The hosts have faces now that show how they mean it.
- **Examples from your own world.** Podcasts → "Examples from your world" → type football, or whatever you like. New podcasts, videos and the tutor may take an example from it (making one needs real AI).
- **Review by ear.** Flashcards read to you on a walk: Lectures → Review → "Review by ear". Try it on your phone with headphones.
- **Wave reads quiz questions aloud**, by itself up to grade 2. Set your grade to 1 in Settings and start a quiz in Learn. Listen in Hebrew and Arabic: it is your phone's own voice.
- **Now you are the guest.** Under any episode → "You're the guest": a host who knows nothing asks you to explain it. The page opens without AI; the interview needs real AI (part 3).
- **Podcasts for the bus.** In the example podcast, tap "On the go". Tap "Mark this" while they talk, close it, and look under the player.
- **A new student now has something to try at once.** Open the test link in a private window → "Try BrainWave" → "Try an example lecture". It uses no credits.
- **Podcasts and videos show where your lecture says it**, and you can choose what they are about: a part of the lecture, or what you got wrong. Open a lecture → "Podcast". Making one needs real AI (part 3).
- **An exam plan that moves with you.** Exams → add one → tick lectures off. The rest is spread over the days left.
- **Flashcards under every video and podcast**, which come back in Review. Try them under `/videos/example`.
- **Home shows whether studying works**: which cards you still knew days later. It needs three days of real use before it has anything to say.
- **Three questions from Wave** on Home, once a day, from the student's own lectures.
- **The tutor remembers.** AI tutor: ask something, close the tab, come back → "Earlier chats". There are quick replies under each answer.
- **Report a mistake**: the small flag under a tutor answer, and in quizzes, notes, videos and podcasts.
- **"From memory" in the notes.** Open a lecture (the example works too) → the yellow button. Write what you still know, compare, and turn what got away into flashcards. It uses no credits.
- **Quizzes you can't guess.** Answers change places every time, and a wrong answer tells you at once what was wrong with it (new quizzes; making one needs real AI).
- **Seven new games.** Games → Where is it?, Which came first? (put events on a timeline), Light it up (guess what a circuit does, or build one), Push and pull (what do these forces do?), Both sides (chemistry), Dive and Make the number. All but Dive work without any lecture.
- **It works without internet.** Sign in on your phone, wait ten seconds, turn on flight mode and reload: the newest lectures and Review still work.
- **Swipe the flashcards** on your phone, and turn on the sounds with the little speaker. Do you like them?
- **Notes can be read out loud.** Open a lecture → "Read to me", then tap a part further down. "Aa" next to it makes letters bigger and wider. It's free and needs no AI.
- **Plan an essay.** AI tutor → "Plan an essay" → "Look at a finished plan". Move a point under "The plan in one go", then tap "Write it". It needs no AI.
- **Word lists.** The grid button at the top → "Word lists" → "Fill in an example". Write a word with one letter wrong and see what it says. For a spelling test, paste only the words. It needs no AI.
- **Maths workspace.** AI tutor → "Maths workspace". Solve something and make a mistake on purpose. It now also does derivatives and two equations. It needs no AI.
- **Your own Python, slowly.** AI tutor → "Code, step by step" → "Swap two numbers. Or not?". Guess each line. It needs no AI.
- **Search finds everything now**, not only lectures. Press Ctrl+K and type "circuits" or "dark mode". And topics in Learn show what can be tried at once: open "Electricity & Magnetism".
- **It works on old iPads and school Chromebooks**, where parts of it didn't open before.
- **The app opens much faster** on phones: the main file is about six times smaller, and on slow internet Wave is there at once instead of an empty screen. Long lectures no longer freeze weak phones.
- Everything else: CHANGES.md.

## 2. What you must do yourself

- Only for the Android app: in Supabase → Authentication → URL Configuration → Redirect URLs, add `com.brainwave.app://signin`. Without it, Google sign-in in the app ends in the browser instead of the app. The website doesn't need it.
- Database: run `supabase/migrations/0032_ai_reports.sql` (Supabase → SQL Editor → paste → Run). Reports from students then appear in Table Editor → `ai_reports`. Look there often. Without it they only go to the Vercel log ("AI report").
- Database: also run `supabase/migrations/0033_exam_progress.sql`, so the ticks in an exam's plan appear on all of a student's devices. Without it they stay on the device where they were made.
- Database: also run `supabase/migrations/0034_essays.sql`, so essays appear on all of a student's devices. Without it they stay on one device.
- Before launch, read the new privacy page (`/privacy`) and let someone who knows the law check it. I described what the code does; I'm not a lawyer, and it doesn't name you or a company. Two things are yours to decide: may children under 13 use it (parents' permission, stricter Google Play rules), and do you want to add terms of use.
- Set `VITE_SUPPORT_EMAIL` in Vercel, if it isn't set yet, so students have an address to write to. The privacy page shows it.
- Turn on two-step sign-in for your GitHub, Vercel, Supabase, OpenRouter and Google accounts, if it isn't on yet. The biggest school data theft came through one account without it.
- In Supabase → Advisors → Security, press "Rerun" and look for red ones. I checked the files, but I can't see the real database.
- In Google Play, the privacy link is `https://brainwave-kappa-livid.vercel.app/privacy` once this is live.

## 3. What to try with real AI (I only used fake answers and voices)

- **First: ask the tutor one question, upload one recording, paste one YouTube link and play one voice.** AI requests now go only to services that don't keep students' work. OpenRouter lists such a service for each of our models, but I couldn't try a real call. If something says the AI has a problem, set `OPENROUTER_ZDR=off` in Vercel and tell me.
- On the test link, look once at everything that comes from outside: sign in (also with Google), a YouTube lecture, a voice, a photo. The browser now refuses everything it doesn't know, and I could only test that with stand-ins. If something stays empty, tell me which page.
- Make 3–4 video lessons: one maths, one history, one for a young child, one from a lecture; in Hebrew and English. Check: is the opening interesting, do pictures come at the right word, is everything true? Ask for one about graphs or fractions (does it ask you to place a point?) and one about English grammar (does it take a sentence apart?).
- Ask for a geometry video ("why do the angles of a triangle make 180?"). Are there real figures in it, and does what the voice says match them? The app checks the numbers on the drawing, not the spoken words.
- Ask for a history video with a map ("the Silk Road", "Magellan's journey"). Are the places right, and does the map help?
- Ask for a chemistry video ("what happens when iron rusts", "acid and base"). The app checks the equation; does the voice say the same as the picture?
- Ask for a video about a loop, a list or a function in Python. Does the program run on the screen with the voice, and does it stop for a guess? If the lines only light up, tell me.
- Ask for a video about series and parallel circuits. Is there a circuit that really runs, and does the voice say the same as the numbers on it?
- Ask for a video about Newton's laws or a parachute. Are the forces the right ones, and does the voice say the same as the arrows?
- Ask for a video about dominant and recessive genes. Is there a square that fills in, and does the voice say the same as the numbers?
- Ask the tutor a homework question and give a wrong answer. Does it find out why, and does it help instead of only asking back? Only real AI can show this.
- In an essay plan tap "Think it over with Wave" and ask twice: "Write my thesis". Wave should refuse kindly and still help. Then say "I have no opinion": does it offer real positions to choose from?
- Send the tutor a photo of an exercise, then answer its question twice. Does it still know what's in the photo? The photo now goes along with every message, so such a chat costs more than before.
- Make a podcast from a real recording. Under some lines it should say "In your lecture at …"; tap one. Is that really where the lecturer says it? If no line has it, tell me: then the AI doesn't copy the words exactly enough.
- Make a new quiz from a lecture and answer something wrong on purpose. Is the reason about *your* answer true and helpful? Are the wrong answers believable? A quiz with many easy-to-guess answers is sent back to the AI once, so it can cost one more call.
- Get a question wrong in a lecture quiz, then tap "Hear what you missed". Does the episode explain your mistake without making you feel bad?
- Look at the flashcards under a new video or podcast. Would they make sense to you a week later?
- In a new podcast, tap a wrong answer on purpose. Does the reply fit what you tapped, and does the next line still make sense after it?
- Be the guest once, by voice, about a real lecture. Say one wrong thing on purpose. Does Maya ask something that makes you notice, without saying "wrong"? Is it put right at the end? Does the microphone go on when you pause? One interview is about six small AI calls.
- Say in Settings → "What you like" that you like football and baking, then make a podcast about speed and one about the French Revolution. In the first an example from football could fit; in the second it should probably be left out. Does it ever feel forced, or wrong about the sport?
- Make a podcast in each style. Do they sound like two people? Are quick replies too quick? The pauses are in `gapBefore` in `shared/podcast.ts`.
- **Try to get the answer out of Wave.** Start a quiz, use the hints, tap "I'm stuck" and ask for the answer. Wave should help without telling you.
- **Play an episode with natural voices and listen for "[laughing]".** The voice now gets a direction for some lines. It should laugh, not say the word. If it says it, set `TTS_TONES=off` in Vercel and tell me. Is the laughing natural in Hebrew too?
- Listen in Hebrew, Arabic and Russian: does the voice read numbers well?
- On your own phone, press "Read to me" in Hebrew notes and in notes with formulas. This uses the phone's voice and costs nothing. Is it pleasant enough? Natural voices would sound better, but the one set now costs 40 dollars per million letters on OpenRouter (about 16 cents for notes of two pages); tell me if you want them there.
- A video or podcast script with mistakes is now sent back to the AI once. That can double the AI cost of that one item; the student's quota isn't charged twice.
- On a real phone: flight mode in the middle of Review, then internet again. Are the answers there on another device? I tested this with a stand-in for Supabase, not the real one.
- On a real Android phone (build in README → Android app): Google sign-in, the back button, downloading a file, "Save as PDF", sharing a lecture link.
- With real headphones: open a podcast → "On the go", then press "next" and "back" on the headphones. "Next" should mark (a soft tone), "back" should repeat the sentence. With the phone's own voices some phones don't pass the buttons on; I can't test that here.
- If anyone in the family has an old iPad or iPhone (iOS 15 or 16): open the test link, a video lesson, and a PDF. I only tried old Chrome versions and a copy of today's Safari engine, not a real old iPad.
- On a real iPhone: full screen, and the voice after locking the screen. Start a podcast, lock the phone for a minute: does it go on from line to line? I can't test that here.

## 4. Ready to go live?

- The code: yes as far as I could test here. Please do the checks in part 3 first.
- What students saved with today's live version opens in the new one. I checked it with made-up students, not with the real database.
- Risk: the app now keeps itself on the student's device (`public/sw.js`), so it opens offline. New versions still arrive at once, and a test checks it. If it ever causes trouble, publish the old `public/sw.js`; browsers replace it by themselves.
- Risk: new video lessons are saved in a new format. If you go back to the old version later, videos made in the meantime won't play there (nothing is lost; they play again in the new version). Everything else opened without errors when I put a made-up student of the new version into the old one.
