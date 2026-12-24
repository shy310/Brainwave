# For Shy

Test link: the Vercel comment in https://github.com/shy310/Brainwave/pull/108

## 1. The best changes

- **Video lessons are new.** Open Video lessons → "Watch an example" (shown while you have no videos; or go to `/videos/example`). Try it in Hebrew too. It uses no credits. In the English one, stop at "You drive" and drag the point.
- **Podcasts are new too.** Podcasts → "Listen to an example", then try the styles (friends, debate, true story, exam).
- **A new student now has something to try at once.** Open the test link in a private window → "Try BrainWave" → "Try an example lecture". It uses no credits.
- **Two new games.** Games → Dive and Make the number. The second one works without any lecture.
- **It works without internet.** Sign in on your phone, wait ten seconds, turn on flight mode and reload: the newest lectures and Review still work.
- **Swipe the flashcards** on your phone, and turn on the sounds with the little speaker. Do you like them?
- **Maths workspace.** AI tutor → "Maths workspace". Solve something and make a mistake on purpose. It needs no AI.
- **The app opens much faster** on phones: the main file is about six times smaller.
- Everything else: CHANGES.md.

## 2. What you must do yourself

- Only for the Android app: in Supabase → Authentication → URL Configuration → Redirect URLs, add `com.brainwave.app://signin`. Without it, Google sign-in in the app ends in the browser instead of the app. The website doesn't need it.
- No database files.

## 3. What to try with real AI (I only used fake answers and voices)

- Make 3–4 video lessons: one maths, one history, one for a young child, one from a lecture; in Hebrew and English. Check: is the opening interesting, do pictures come at the right word, is everything true? Ask for one about graphs or fractions (does it ask you to place a point?) and one about English grammar (does it take a sentence apart?).
- Ask the tutor a homework question and give a wrong answer. Does it find out why, and does it help instead of only asking back? Only real AI can show this.
- Make a podcast in each style. Do they sound like two people? Are quick replies too quick? The pauses are in `gapBefore` in `shared/podcast.ts`.
- Listen in Hebrew, Arabic and Russian: does the voice read numbers well?
- A video or podcast script with mistakes is now sent back to the AI once. That can double the AI cost of that one item; the student's quota isn't charged twice.
- On a real phone: flight mode in the middle of Review, then internet again. Are the answers there on another device? I tested this with a stand-in for Supabase, not the real one.
- On a real Android phone (build in README → Android app): Google sign-in, the back button, downloading a file, "Save as PDF", sharing a lecture link.
- On a real iPhone: full screen, and the voice after locking the screen.

## 4. Ready to go live?

- The code: yes as far as I could test here. Please do the checks in part 3 first.
- Risk: the app now keeps itself on the student's device (`public/sw.js`), so it opens offline. New versions still arrive at once, and a test checks it. If it ever causes trouble, publish the old `public/sw.js`; browsers replace it by themselves.
- Risk: new video lessons are saved in a new format. If you go back to the old version later, videos made in the meantime won't play there (nothing is lost; they play again in the new version).
