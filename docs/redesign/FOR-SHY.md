# The redesigns, for Shy

## The 40 tests and the testers' second visit (live since 31 December 2026)

Everything the 40 tests and the second visit of the testers found is fixed and live. It includes the testers' first 20 fixes.

**Accounts**
- A page for the new password after "Forgot password?". A used or old link says so.
- After signing out nothing private stays on the device for the next person. What wasn't sent yet waits for its owner.
- Clear messages for an empty or wrong email. A password of only spaces is refused.

**Money**
- A daily ceiling for the whole app, next to the limit for each student. You can change both numbers in Vercel (`AI_APP_DAILY_LIMIT`, `TTS_APP_DAILY_CHARS`).

**Bad connections**
- When the server doesn't answer, the page says so after a while and offers "Try again". Before, it loaded for ever.
- Without internet the message is about the internet, not about the AI.
- Students with more than 1,000 learned cards get all of them back.
- Two quick taps make one group, not two.
- When you come back to a list after half a minute or more, it shows what you did on your other device.
- Reminders follow you to another time zone.

**Files**
- A PDF called "photo.jpg" is read as a PDF. Something that is no photo is refused at once, with a clear message.

**Smaller things**
- The phone's back button leaves the cards or the quiz first, then the lecture.
- Leaving a dive asks first. A practice exam says "Practice exam done". A lecture that ticked itself in the plan says why.
- Hebrew answers have א, ב, ג, ד. Arabic and Russian have their own letters too.
- With text at 200% the hints inside the fields fit, in all four languages.
- Home pressed on Home goes to the top. Practice has one small link to the games, at the very end.

**Needs you**
- Done on 31 December 2026: `0037_length_limits.sql` on the real database. It refuses texts far longer than the app can make.
- Done on 1 January 2027: Google sign-in is on in Supabase. Google and email on one address are one account, with its lectures.
- Done on 1 January 2027: the Google app is "In production", so it is no longer only for test accounts.
- Still open: sign in once with a Google account that was never on the test list.
- To try by hand: a real password email, and the keyboard on a real iPhone.

## The testers' fixes (part of the above)

Four AI testers used the app like students: one in Hebrew, one in Arabic on the smallest phone, one in Russian with the text at 200%, one with an exam in five days. All 20 problems they found are fixed on the branch `testers-fixes`, then the same four tested again. What you'll notice most: large text works everywhere, pasted text is kept, Wave stays out of the way, and Hebrew always says "you" in one way.

## Design 6: the whole app again (live since the end of December 2026)

You asked for a full redesign with Mobbin and open-ui as help. This is it.

### What changed

- **The frame.** A white sheet on a pale ground, with a quiet menu. The menu has five places: Home, Library, Practice, Ask Wave, Explore. Before, there were eleven lines.
- **Home** shows one thing to do next, large. After it: adding something, and your material.
- **Library** shows your lectures as covers, so you recognise them before you read the name.
- **Practice and Explore** are new pages with every tool as a coloured tile. The tiles say what is waiting: "4 cards to review".
- **Every tool has its own colour**, the same everywhere: on its tile, on its page and beside your notes.
- **Quizzes and flashcards take the whole screen.** The X brings you back. What you answered is kept.
- **The answer sheet.** The result of an answer comes up from behind the button. This is the part made from two examples of open-ui, see below.
- **The start page, sign-up, the parent's page and shared lectures** have the same look.
- Nothing was removed. Lists that were lines are now cards you can press.

### The answer sheet

![The answer sheet on a phone](design6/answer-sheet.webp)

- It starts when you press "Check".
- The question and the button stay where they are. "Check" and "Next" are one button in one place, so your thumb never has to look for it.
- The sheet comes in about a quarter of a second and leaves twice as fast. The next question is there at once, even while the old sheet is still leaving.
- Pull it up or press the handle to read more. On a keyboard: arrows, Enter, Escape. With "less movement" it only fades.

The two examples: [Duolingo Chess](https://github.com/21ar/open-ui/blob/main/guides/references/1013467536/DESIGN.md) and [Elevate](https://github.com/21ar/open-ui/blob/main/guides/references/1597478255/DESIGN.md). What I took from each, and all the Mobbin screens I looked at, are in [INSPIRATION.md](INSPIRATION.md).

### Home
| Before | After |
|---|---|
| ![Before](design6/home-en-light-laptop-before.webp) | ![After](design6/home-en-light-laptop-after.webp) |
| ![Before](design6/home-he-dark-phone-before.webp) | ![After](design6/home-he-dark-phone-after.webp) |

### Library
| Before | After |
|---|---|
| ![Before](design6/library-en-light-laptop-before.webp) | ![After](design6/library-en-light-laptop-after.webp) |
| ![Before](design6/library-he-dark-phone-before.webp) | ![After](design6/library-he-dark-phone-after.webp) |

### A lecture
| Before | After |
|---|---|
| ![Before](design6/lecture-en-light-laptop-before.webp) | ![After](design6/lecture-en-light-laptop-after.webp) |
| ![Before](design6/lecture-he-dark-phone-before.webp) | ![After](design6/lecture-he-dark-phone-after.webp) |

### A quiz, after a wrong answer
| Before | After |
|---|---|
| ![Before](design6/quiz-en-light-laptop-before.webp) | ![After](design6/quiz-en-light-laptop-after.webp) |
| ![Before](design6/quiz-he-dark-phone-before.webp) | ![After](design6/quiz-he-dark-phone-after.webp) |

### A tool
| Before | After |
|---|---|
| ![Before](design6/podcasts-en-light-laptop-before.webp) | ![After](design6/podcasts-en-light-laptop-after.webp) |
| ![Before](design6/podcasts-he-dark-phone-before.webp) | ![After](design6/podcasts-he-dark-phone-after.webp) |

### The start page
| Before | After |
|---|---|
| ![Before](design6/start-en-light-laptop-before.webp) | ![After](design6/start-en-light-laptop-after.webp) |
| ![Before](design6/start-he-dark-phone-before.webp) | ![After](design6/start-he-dark-phone-after.webp) |

### Practice (new)
![Practice](design6/practice-en-light-laptop-after.webp)

### Mistakes I found and fixed on the way

- On Home, the big card first showed your last lecture and then turned into "cards to review". Pressing it at that moment opened the wrong thing. Now it waits until it knows, and never changes under your finger.
- The menu didn't tell a screen reader where you were on the page of a tool.
- On very small phones two words were cut in the middle.
- The schedule said there is an Android app. There isn't one yet, so that sentence is gone.

### What I tested

- All browser tests on the final version, computer and phone size: 1,923 passed, none failed, 9 skipped (tests about phones, on a computer screen).
- 2,310 small tests, the type check and the build: all pass.
- Real accounts on bad connections, with a stand-in for the database: 82 of 82 pass.
- The answer sheet has its own tests: touch, keyboard, less movement, four languages, light and dark.

Some tests changed because the way to a tool changed (it is now under Practice or Explore). I removed no check to hide a mistake.

### What I couldn't test

- A real phone. Everything ran in a browser set to a phone's size.
- Real AI answers, because I didn't use your OpenRouter credits.
- Real students. Watch one or two of them use it before you put it live.

### To put it live

This branch also holds the parent's approval for under-13s ([shy310/Brainwave#110](https://github.com/shy310/Brainwave/pull/110)). Merge that one first, then this one.

---

# Design 5 (live since 25 December 2026)

BrainWave is now one tidy study app in Wave's colours. My material goes in; notes, quizzes, flashcards and podcasts come out. Wave comes when there is a reason, does something, and leaves again.

## Before and after

Left is before, right is after. More pictures (four of every page: light, dark, English, Hebrew) are in `before/` and `after/`.

### Home
| Before | After |
|---|---|
| ![Before](before/home-en-light-laptop.webp) | ![After](after/home-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/home-he-light-phone.webp) | ![After](after/home-he-light-phone.webp) |


### A lecture
| Before | After |
|---|---|
| ![Before](before/lecture-en-light-laptop.webp) | ![After](after/lecture-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/lecture-he-dark-phone.webp) | ![After](after/lecture-he-dark-phone.webp) |


### My lectures
| Before | After |
|---|---|
| ![Before](before/lectures-en-light-laptop.webp) | ![After](after/lectures-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/lectures-en-dark-phone.webp) | ![After](after/lectures-en-dark-phone.webp) |


### Learn
| Before | After |
|---|---|
| ![Before](before/learn-he-light-laptop.webp) | ![After](after/learn-he-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/learn-en-light-phone.webp) | ![After](after/learn-en-light-phone.webp) |


### Add something, or record
| Before | After |
|---|---|
| ![Before](before/record-en-light-laptop.webp) | ![After](after/record-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/record-he-light-phone.webp) | ![After](after/record-he-light-phone.webp) |


### Exams
| Before | After |
|---|---|
| ![Before](before/exams-en-dark-laptop.webp) | ![After](after/exams-en-dark-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/exams-he-light-phone.webp) | ![After](after/exams-he-light-phone.webp) |


### Tutor
| Before | After |
|---|---|
| ![Before](before/tutor-en-light-laptop.webp) | ![After](after/tutor-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/tutor-he-dark-phone.webp) | ![After](after/tutor-he-dark-phone.webp) |


### Games
| Before | After |
|---|---|
| ![Before](before/games-en-light-laptop.webp) | ![After](after/games-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/games-he-light-phone.webp) | ![After](after/games-he-light-phone.webp) |


### Calendar, videos and settings
| Before | After |
|---|---|
| ![Before](before/calendar-en-light-laptop.webp) | ![After](after/calendar-en-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/videos-he-light-laptop.webp) | ![After](after/videos-he-light-laptop.webp) |

| Before | After |
|---|---|
| ![Before](before/settings-en-dark-laptop.webp) | ![After](after/settings-en-dark-laptop.webp) |


Short films of Wave are in `design5/`: upload, recording, right, wrong, stuck, finished and falling asleep.

## What changed

- **Home** has three parts, in this order: add something, today, my material. On a laptop you see all three without scrolling.
- **A lecture** starts with the notes. On a computer the contents are on one side and the tools on the other: ask Wave, quiz, cards, podcast and video. On a phone the tools are always at the bottom.
- **A quiz** shows one question at a time, a clear answer with a symbol and a colour, a kind explanation, and progress.
- **Every other page** has its own layout. Lists are lines, not floating boxes. The same white card with a pale circle no longer starts every page.
- **Colours** come from Wave: his blues, navy, white and very light blue. Yellow is only for finished or important things. Dark mode is navy.
- **One font**, Rubik, and one icon style, in all four languages.
- **The menu** is navy: at the side on a computer, at the bottom on a phone. "Study tools" opens the list of all the tools. On a phone, videos, podcasts and games are in that list, so they are two taps away. The study tip from the old side panel is at the end of that list.
- **Games** kept their drawings, in the new colours, and don't lead the app.

## Wave

- He is a drop of water. No mouth, no pupils, no arms, no hands, nothing human. He shows what he feels with his shape, his eyes, his curl and his spark.
- He catches your file and works on the notes, listens while you record, peeks over the quiz card, jumps when you're right, thinks with you when you're wrong, brings a hint when you're stuck, celebrates in different ways, gets bored and falls asleep, and tries to fix it when there's no internet.
- He's gone while you read. He never covers words and never blocks a click. There is only one of him.
- Settings has lively, calm or off. With "less movement" on, he changes his pose and stays in his place.

## Mistakes I found and fixed on the way

- Dragging folders into another order didn't work on a computer.
- The box for notes was cut off while recording on some phones.
- A screen reader read out parts of Wave as nameless pictures.
- Wave's speech bubble covered a few words on Home on a phone. Now he looks for a free place, and says nothing when there is none.

## What I tested

- The complete set of browser tests on the final version, on a computer and on a phone: 1,883 passed, none failed, 9 skipped (tests about phones, on a computer screen). After that I only put the study tip back, with its own test, and ran the tests around it.
- 2,281 small tests, the type check and the build: all pass.
- Real accounts on bad connections, with a stand-in for the database: 60 of 60 pass.
- The first download is still under its limit of 290 kB. Wave is a separate small download that comes after the page.
- I looked at the pages myself: phone and computer, English and Hebrew, light and dark, and the most important ones in Arabic and Russian.

Some tests changed because the look changed (for example: on a phone you open videos through "Study tools"). I removed no check to hide a mistake.

## What I couldn't test

- A real phone. Everything ran in a browser set to a phone's size. Wave was light to draw there, but try him on an old phone.
- Real AI answers, because I didn't use your OpenRouter credits. The tests use made-up answers.
- The real database, and real sign-in with Google.
- Real students. Nobody has studied with the new design yet.

## What isn't good yet

- Videos, podcasts and games are two taps away on a phone.
- On very narrow phones (320 px) long titles and hints are still shortened with "…", and Wave says nothing on Home because there is no free place for his bubble.
- Wave has a limited number of lines and celebrations. After some weeks a student will know them.

## Higgsfield

9 of the 120 credits, none bought. 4.5 of them went to Pi and Sprout, who are gone. In the app Wave is drawn in code, not with pictures from Higgsfield.

## It is live

Since 25 December 2026, with everything from the nonstop upgrade ([shy310/Brainwave#108](https://github.com/shy310/Brainwave/pull/108)). Done:

- `0029_deadlines.sql` and `0035_daily_privacy.sql` ran on the real database.
- The support address is set in Vercel (`VITE_SUPPORT_EMAIL`).

Still for you:

1. Sign in on your phone, open a lecture and save a deadline.

## Children under 13 (live since 31 December 2026)

What happens now:

- Everybody gives their date of birth before making an account. Accounts from before are asked once.
- Under 13 we ask for a parent's email. The account is "pending_parent_approval": the child only sees "Waiting for your parent to approve", with a button to send the email again (one a minute, six a day). Everything else is closed, in the app, on the server and in the database.
- The parent gets an email from brainwave-team@agentmail.to right after the child signs up. They open the link and press "I'm the parent, and I say yes". Opening the link alone is not a yes. After a "no", or 7 days without a yes, the account and everything in it is deleted.
- The link works once and for 7 days. After the yes the parent gets a new link, to see the data; that one works 7 days too.
- A child's account has no sharing, no study groups, no results that others see, and a name that can't be changed. The database refuses these things too, not only the buttons. There are no profile pictures anywhere in BrainWave.
- A parent can see everything, download it and delete the account: with their link, or by replying to our email. brainwave-kappa-livid.vercel.app/parent sends a new link at any time.
- From 13 on we keep only "13 or older", not the date. On the 13th birthday a child's account becomes a normal one, and the date and the parent's address are deleted.

To finish it (4 is still open):

1. Done: `AGENTMAIL_API_KEY` is in Vercel.
2. Done on 31 December 2026: `0036_children.sql` on the real database.
3. Done on 1 January 2027: the hourly clean-up is on. It deletes a child's account that no parent approved within 7 days.
4. Try it once with your own address as the parent.

Good to know:

- If a student who already has an account says they are under 13, that account is closed too, and deleted after 7 days if no parent says yes.
- Parents may reply to the email, so please look into the brainwave-team@agentmail.to inbox often. To delete: `select public.delete_account_soon('child@example.com');` in Supabase deletes that account within the hour. To show the data: tell them to open brainwave-kappa-livid.vercel.app/parent and type their address.
- The test links use the real database, so an account made there is a real one.
- An email link is the simplest kind of parent's approval. Laws differ (in some countries the age is higher than 13), so please have someone who knows them look at this and at the privacy page.
- Tested: the whole way (signing up under 13, the email, a yes, a no, an old link, sending again, and 13 or older as before) through the real server code with a database of my own and a stand-in for AgentMail (`supabase/tests/children_flow.ts`); 80 of 80 browser tests with real accounts on a stand-in for the database; every rule of the database.
- Not tested: a real email, and the whole way on the real database.

Later, when the web version is as good as you want it: the Android and iPhone apps. Signing in from the Android app then needs `com.brainwave.app://signin` as a redirect address in Supabase.
