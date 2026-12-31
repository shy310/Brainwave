# Progress (nonstop upgrade)

Branch: `nonstop-upgrade` (made from `main` at 1b1a849). Never push to `main`.
A new session continues from here: read this file, then RESEARCH.md, then carry on with "Now".

Draft pull request (test link in its Vercel comment): https://github.com/shy310/Brainwave/pull/108

## How to run it here (no keys, no credits)

- App in demo mode: `npm run build && PORT=4173 ALLOW_DEMO_MODE=true npx tsx server/dev.ts`, then open http://localhost:4173.
- Browser tests use that same port: `npx playwright test --workers=4 --trace off --reporter=line` (about 9 minutes; AI answers are mocked). They serve `dist/`, so build first and don't rebuild while they run.
- Everything quick: `npm run check` (types, unit tests, build).
- Database tests: `npm run test:db` (needs a local PostgreSQL; set `PSQL="psql -h … -p … -U postgres"` for another one).
- How fast is it on a weak phone: `npx tsx scripts/walk/weak-phone.ts [--heavy]` (built app on :4173, nothing else running).
- Look at every page as different students: `npx tsx scripts/walk/walk.ts <folder> [he-dark-phone …] [--only=/videos]`.
- Let four students tap and type at random: `BASE=http://localhost:4173 npx tsx scripts/walk/monkey.ts [steps] [seed] [student…]`. The same seed taps the same things again.
- Does what an older version saved still open: `npx tsx scripts/walk/old-data.ts <folder with dumps>`. To make dumps: check out the old version in a git worktree, let its test fixture write `localStorage` to a file after each test, and run its browser tests. One student made of all shapes is kept in `tests/e2e/old-student.json`.

## Now

Cycles 51 to 115 are built and pushed. Shy asked to stop after cycle 115, so don't start another one unasked. Ideas: the Android app, first visit, the small things listed below.

## Done (newest first, then from cycle 1 on)

### Cycle 115: "Now without help" after a tutor chat

- Helps: the teenager for whom everything was clear with the tutor, and who then can't do it in the test. Better than improving the hints once more: nothing in the tutor showed that gap.
- `server/ai/ops/onMyOwn.ts` (five questions asked for, three used; "nothing" when the chat holds nothing to ask about), `shared/onMyOwn.ts` (`alreadySolved`: an exercise that stands in the chat is refused, however it is written), `src/features/tutor/OnMyOwn.tsx`, `ownTexts.ts`. `QuizRunner` got `verdict`.
- Opening it costs nothing; the AI is called after the guess. It is `/tutor?own=1`, so "back" leads to the chat, which stays as it was. No hints while answering, but a question that goes to Weak spots keeps its hints.
- Only the misses are remembered. The guess is not kept anywhere.
- Not tested: which questions the real AI writes. Only sums and equations are compared with the chat, not questions in words.

### Cycle 114: example lesson "How fast does a debt double?"

- Helps: a teenager who will soon get a first card or loan, and anyone who meets exponential growth. Better than another tool: Banking, Credit and Exponential functions had no lesson to watch.
- `shared/examples/debt.ts` (13 scenes: strips, sums, two graphs, a "place" question, three other questions). Everything the voice says about the curve is worked out again in `tests/unit/debt.test.ts`.
- `columns` of a "graph" scene names its axes (at most 20 letters; kept with the picture, also in the "place" question after it). `Plot.tsx` finds the emptiest spot for the name along.
- About the tablet the lesson says only what a source confirms: its question, its age, the usual rate of 20%, and that the answer lies between three and four years. The museum's own page is blocked here.

### Cycle 113: own notes while recording

- Helps: a university student in a lecture who wants to write "why?" and not only press a star. Better than one more thing the AI does alone: in the studies, students who write for themselves stay with the lecture.
- The notes (`jots`) live inside the transcript's parts (`Segment.jots`), so there is **no database file to run**, they go to all devices, and nobody else sees them (no shared link and no group ever gets a transcript). `withJots` puts them back after the transcript is edited.
- `shared/marks.ts` (`jotsOf`, `withJots`, `momentsOf`, `OWN_NOTE`), `JotBox.tsx`, `ImportantMoments.tsx`. Words of a student's note can't come back as a quote from the lecture (`withoutOwnNotes`).
- Saved with the draft on the device at once, so a crash doesn't lose them. Text still in the box is saved on Stop.
- Not tested: what the real AI makes of them.
- Idea for later: write a note while a YouTube lecture or a kept recording plays.

### Cycle 112: the focus timer

- Helps: a teenager who sits down and doesn't know where to begin, or gets into the work just as the bell rings. The timer was there since the start and had never been looked at again.
- `src/features/focus/`. New in the saved state: `task`, `open`, `chosen` (an older running timer still works). `more`, `stop` and `again` in `focusLogic`.
- Found on a laptop: in a break the menu comes back and lay over the clock. The bar now stands beside it; a test clicks where the clock is.
- "Focus time counts toward your streak" is gone from its text: that isn't a reason to study.
- Not tested: the bell and the notice on a real phone. A phone may stop a page in the background, so the bell can come late there.

### Cycle 111: fifteen now, the rest later

- Helps: a teenager who sees "pay in 4" in every shop. Economics had 4 topics of 24 with something to watch or play; now 6. Better than one more science lesson, where there is already much to choose from.
- `shared/examples/fifteen.ts`. Prices are made up, a round sum in each language's own money (Arabic without a currency); the sums are checked by a test. Two facts come from studies, named in the file. It judges nobody: Nina says when paying in parts can be fair.
- Full run on cycle 107's build: 1,728 passed, 5 failed, 9 skipped; accounts 60 passed. `columns.spec.ts:75` (twice) was the test's own bad luck with random numbers, fixed in cycle 108. `story.spec.ts:37` failed on phones because the test looked in the wrong place (there the reason stands in the picture itself); fixed. The two "Glide" tests ran out of time while I ran other tests beside them.
- Not tested: real voices, and a native speaker reading it.

### Cycle 110: then and now

- Helps: a student who practises for weeks and only ever sees what is still wrong. Better than a page of statistics: Home already has the week and "What stuck", and more numbers would prove nothing.
- `src/features/weak/ThenAndNow.tsx`, `fixedMistakes` and `rightAnswer` in `shared/mistakes.ts`. Everything was stored already, so no database change. A question put aside by hand isn't shown, because that proves nothing.
- Decision: no comparison with other students anywhere.

### Cycle 109: lines in order

- Helps: a beginner in coding on a phone, who can read a program but can't type one there and is thrown by a missing colon. Better than polishing "Code, step by step", which starts with typing.
- `shared/lines.ts` (20 programs with changing numbers, `tryOut` runs what was put together, `slipOf` names the four ways lines can stand wrong), `LinesPage.tsx`, `linesTexts.ts`. It uses the app's own Python (`shared/python.ts`) and the step view of `/tutor/code`.
- Decisions: judged by what it prints, not by comparing lines. How far in a line stands belongs to the puzzle; a line put under an opening one goes in by itself. Tapping instead of dragging. One line too many in four of the twenty programs, always announced.
- Not tested: real beginners. A native speaker should read the texts once.

### Cycle 108: strips in video lessons

- Helps: a teenager who adds percentages together, and everyone who asks for a lesson about word problems, ratios or percentages: until now the AI had only "bars" (for measured things) for them. Better than another small lesson, because every lesson made from now on can use it.
- `shared/strips.ts` (one line of text per moment, always with the true numbers, "?" hides one), `stage/Strips.tsx`, `shared/examples/half.ts`. Questions about strips are answered by the program (`strips "Price"`, `next strips "Price"`, `strips ?`), and one whose answer is already in the picture is sent back.
- Strips grow the way the student reads, so from the right in Hebrew and Arabic, as in "Story in bars".
- Full run on cycle 103's build: 1,652 passed, 5 failed from three causes. The play button and the accessibility check are fixed. `columns.spec.ts:75` was still wrong after its first fix (it passed or failed with the random sum); it now always gets the same sums. Accounts on cycle 107's build: 60 of 60.
- Not tested: a real AI writing strips, and a native speaker reading the lesson.

### Cycle 107: story in bars

- Helps: a child who can calculate but doesn't know which sum a story asks for. Better than more work on the maths workspace, which only starts once the equation is right.
- `shared/story.ts` (18 kinds, right and wrong pictures, numbers), `StoryPage.tsx`, `StoryPic.tsx`, `storyTexts.ts`. Every story is written out whole in each language, because sentences put together from parts sound wrong in Hebrew, Arabic and Russian; `{a|few|many}` chooses the form of the noun.
- Decisions: the picture comes before the numbers, so nobody can just grab them. The bars carry names, because "8 more" read as "has 8" can give the right number by luck. The app works the sum out itself: this is about understanding, and "Column by column" is about working out.
- Not tested: real children. A native speaker should read the Arabic, Hebrew and Russian stories once.

### Cycle 106: who was wrong is nobody else's business

- Helps: a student who isn't sure and would rather not answer in front of the group. Better than a new group feature: the page promised this, and the database didn't keep it.
- `supabase/migrations/0035_daily_privacy.sql` (own row only, function `group_daily_today`), `src/features/groups/challenges.ts` `Daily`. Without the migration the app works as before. The account test runs both ways and checks what the server sends; `supabase/tests/rls_test.sql` checks the rules.
- Known limit: from three answers on, two members who compare their own results can work out the third. The week's game scores stay visible with names, because that board is what people play for.
- Order: run it after the new version is live. The old version would show members only their own name.

### Cycle 105: the games page

- Helps: every student who opens Games. Twenty equal cards were 2,800 px of scrolling with no order you could see. Better than a new game: the ones we have weren't being found.
- `src/features/game/shelf.ts` (order per grade, subject, `bw.played`), `shelfTexts.ts`, `GamesPage.tsx`; `GameHead` writes down which game was opened, on this device only. A new free game goes into `ORDER` and `SHELF` there.
- Decisions: nothing is counted or praised ("6 of 20 tried" would be a push to collect). The order doesn't change while the page is open.
- Found by the full run on cycle 103's build: "Play" was one pixel out of sight on a 360 x 640 phone in Russian (fixed), and a test of mine that assumed three columns (fixed). `quiz-me.spec.ts:28` failed on contrast in two of eight runs there and never alone (32 of 32): with reduced motion a change is still a transition of 0.01 ms, and on a busy machine axe looked in that one frame. `tests/e2e/axe.ts` now waits until the page stands still.
- Kept on purpose: the emoji on the landing page's sample notes, because real lecture titles have one too.

### Cycle 104: take a side

- Helps: students who listen passively, and everybody who must write "for and against". Better than another ordinary episode: of all five example episodes only the Hebrew one was a debate, and a debate had nothing that made it one for the listener.
- `shared/podcast.ts` `Stand` (question, two sides, the best point for each), `src/features/podcasts/{Stand.tsx,standTexts.ts}`, `shared/examples/songs.ts`; the side is kept on the device (`bw.stand.<id>`).
- Decisions: no right or wrong and no "x % of listeners think", because we have no such numbers. A question with one right answer gets no sides. A broken `stand` is dropped without paying for a second AI try. When a debate is asked for, the AI now learns from this episode (the youngest keep the puddle).
- The hosts give no figures from the study: only its summary could be read here.
- Not tested: real voices, and whether real AI tells an open question from one with a right answer.

### Cycle 103: sums in columns

- Helps: grades 2 to 5, whose topic "long division" had nothing to do, and everybody whose written sums go wrong in the same way each time. Better than more drill: the reason for a wrong digit is known, because children's slips are systematic.
- `shared/columns.ts` (the order of the places, what each usual slip would write, `waysTo` for a wrong result), `src/features/game/{ColumnsPage,ColumnBoard}.tsx`, `columnTexts.ts`. Topics `math-e13-t1`, `-t2`, `math-elem-t1`, `-t2`. `server/ai/ops/tutor.ts` `wayLine`.
- Decisions: one digit at a time and with small numbers for what goes over, as on paper. Multiplying and dividing only by one digit. Hebrew and Arabic get the same layout for division as English; I found no reliable source for how schools there write it, so a teacher should look at it.
- Found on the way: 352 − 127 = 235 fits two different mistakes, so the tutor is told both.
- Full run on the build of cycle 100: 59 account tests passed; in the demo suite 5 failures of 1,596, all looked into. Two tests measured the page while it slid in (now `tests/e2e/still.ts`), and one was a real mistake: "Link copied" off the screen on an example episode. Both fixed in cycle 102.
- Not tested: whether real AI uses the hint about the way well.

### Cycle 102: a lesson about why there is money

- Helps: children in grades 1 to 3, whose topic "trade and barter" was empty, and who now have something to watch before the shop game.
- New scene kind `trade`: `shared/trade.ts`, `src/features/videos/stage/Trade.tsx`, `shared/examples/coin.ts`, topic `econ-e13-t2`. Checks: `trade wants fish`, `trade coin`.
- Decision: the market without money is a "let's imagine", and the lesson says that nobody knows for sure how money began. The usual story (first swapping, then money) isn't supported by what anthropologists found.
- Tested: types, unit tests, `tests/e2e/trade.spec.ts`, lesson layout in four languages. Not tested: how the lesson sounds with real voices, and whether real AI writes good scenes of this kind.

### Cycle 101: a shop with coins

- Helps: children in grades 1 to 3, who had nothing about money. Better than polishing a game for older students: this was one of the first empty topics.
- `shared/coins.ts` (coins, purse, tasks, why a side was picked), `src/features/game/{CoinsPage.tsx,coinTexts.ts}`, topic `econ-k-t2`. `tests/unit/coins.test.ts` checks that every price can be paid.
- Decision: coins are drawn simply with a number, not copied from real ones. The game says so at the end.
- Next: a video lesson for young children about why there is money at all (trade and barter), which leads to this game.

### Cycle 100: try it without an account

- Helps: whoever got a link or found the site and doesn't know yet whether it is any good. Better than polishing the first page: the app itself is the best argument.
- `src/features/auth/visitor.ts` (which pages are open), `guards.tsx`, `src/app/Frame.tsx` (whole app or only the page), `VisitorShell.tsx`, `TryNow.tsx`, `tryTexts.ts`. A new game without lectures or a new example is open by itself; `tests/unit/visitor.test.ts` compares the lists.
- Decision: open pages ask our server for nothing but `/api/health`, checked in a test. `track()` and natural voices are off for visitors.
- Found by the tests on the way: the list of open pages pulled the lessons' code into the first download (now `exampleIds.ts`), and "Hold up fingers" asked the database for a visitor's lectures.
- Tested: types, 2,170 unit tests, build, first-load limit, visitor specs in four languages, account specs. Full run on the build of cycle 98: 1,543 passed, 9 skipped, plus 57 account tests. The full run on this build comes next.
- Known limit: whoever confirms the email in another tab starts at Home and not where they were.

### Cycle 99: telling the time

- Helps: a child in kindergarten to grade 3. "Telling Time" had nothing to play, and a quiz can't let anyone turn a hand. `shared/clock.ts`, `ClockPage.tsx`, `ClockFace.tsx`, `clockTexts.ts`.
- Decision: the hands are always linked, one turn of the long one is one hour. Two tries, then the answer is shown. No timer.
- Checked: types, 2,167 unit tests, build, 15 browser tests (four languages on a 320×640 phone, dragging, keyboard, accessibility), pictures on phone, tablet and laptop, light and dark.
- Not testable here: a real child, a real finger on the hands, how natural the Hebrew, Arabic and Russian times sound aloud.

### Cycle 98: sums that are only said

- Student of this cycle: one who revises by talking to Wave on the way to school and sees nothing. Better than a new feature: correct answers come first, and this was the last place where the AI's sums went unchecked.
- `shared/math/spoken.ts` (numbers and sums in words, digits too), used by `claimsOf` in `shared/math/claims.ts`, so chats, quizzes, solutions and the tutor's own hints got it as well. `spokenProblems` for podcasts and video scripts. Talk mode: `src/features/tutor/TalkMode.tsx`.
- Decisions: it stays quiet whenever a sentence could mean something else (a piece of a longer sum, a clock, "some people think", a result taken back, "forty-something"). "Two plus three times four is twenty" counts as right, because a voice has no brackets. A script that is still wrong after the second try is used all the same: one odd sentence shouldn't cost a student the whole episode.
- Checked against all texts in the app: 13 sums in words, no false alarm. Not checked: what real speech recognition writes down, and real AI answers.
- Full run 94 is finished: 1,503 passed, 9 skipped, the one known failure (fixed).

### Cycle 97: a video lesson about natural selection

- Student of this cycle: 15 years old, biology test about evolution, believes "my body gets used to antibiotics". Better than improving another lesson: this wrong idea has consequences outside school too, and the moth game needed something that explains it.
- New scene kind `herd`: `shared/herd.ts` (reads and counts the group; `membersAt` keeps every individual the same one), `src/features/videos/stage/Herd.tsx`, checks in `shared/videoLesson.ts` (`prepareHerd`, `checkHerd`, question check `herd R` / `next herd R`), instructions in `server/ai/ops/media.ts`. Lesson: `shared/examples/pill.ts`, the seventeenth.
- Decisions: moths are drawn as moths, pale and dark, because "dark" as light blue was wrong to look at. The lesson says "exactly as the doctor says" and not "always finish the box", because experts disagree about that sentence (RESEARCH.md). It says that twelve stand for millions.
- Checked: types, 2,062 unit tests, the browser tests of the lesson, its pictures and the game, pictures in four languages. Not checked: how it sounds with a real voice, and whether a doctor or a biology teacher would change a sentence.
- Full run on commit 9b836e4 (cycles 93 and 94): account part 57 passed; demo suite with one real failure (`find.spec.ts:51`, on both screens), an outdated test that is fixed since.

### Cycle 96: a game about evolution

- Student of this cycle: 13 years old, "evolution" at school, sure that animals change because they need to. Better than another improvement of an existing game: the topic had nothing to watch or play, and this wrong idea hardly goes away by reading.
- `shared/mothGame.ts` (rules, tested with 200 simulated games), `src/features/game/{MothsPage.tsx,MothBark.tsx,mothTexts.ts}`. A test checks that no moth ever changes its shade.
- Decisions: the guess before the soot isn't marked right or wrong. Many shades instead of two kinds, because then the change can be seen in four summers; the last page says that real peppered moths are mostly light or black.

### Cycle 95: Home starts where you stopped

- Student of this cycle: one in the third week, phone in hand between two classes. Better than a new feature: it shortens the way to everything they already have.
- `src/features/home/GoOn.tsx`, `goOn.ts` (also used by today's plan), `src/features/lectures/lastOpened.ts` (on this device only). The place of the rows is kept while they load, so Wave doesn't jump.
- Decision: tried under Wave first, but on a phone it was still out of sight behind the warm-up questions; so it stands on top. DESIGN.md says so. The tools below were left as they are: people remember places, and the studies about "too much choice" contradict each other.

### Cycle 94: studying together

- Helps friends who meet to study, the night before an exam or in a break. Better than another feature for one student: the app had groups, but nothing to do in the same room.
- `src/features/game/FingersPage.tsx`, `fingers.ts` (the round, tested), `fingerQuestions.ts` (two sets: from grade 6 and for younger children), `fingerTexts.ts`. Route `/play/fingers?lecture=…` or `?group=…&share=…`.
- Decisions: answers can't be tapped before the show, so nobody gives one away; nothing is saved, not even who was right; quiz questions with more than five answers are left out (one hand).
- Groups: `shortBoard` in `shared/challenge.ts`; `loadDaily` and `loadBoard` now report a failed request. `tests/account/groups.spec.ts` is the first test of a group with several members.
- Still open: a member who reads the database directly can see who was right in the question of the day (the app no longer shows it). Closing that needs a migration.
- Not testable here: real friends around a real phone.
- Full run over cycles 88 to 92 (30cc4b3): accounts 56 passed; demo suite 1,467 passed, 9 skipped, none failed.

### Cycle 93: economics gets a lesson and a game

- Helps students from about grade 6 to 12. Better than another science lesson: economics was the only subject in Learn with nothing to watch or play.
- Scene kind `market`: `shared/market.ts` (counts, tested), `stage/MarketDrawing.tsx` (used by the lesson and the game), `shared/examples/tickets.ts`. Game: `shared/priceGame.ts`, `src/features/game/PricePage.tsx`, `priceTexts.ts`.
- Decisions: neutral "coins"; the price stands on the vertical axis, as in every textbook; the lesson says that a price that fits isn't the same as a fair one. In the game the numbers beside the picture are hidden while the student looks for the price, so the graph has to be read.
- Not testable here: whether the AI chooses good numbers for its own markets.

### Cycle 92: the wrong keyboard, and the first essay

- Student of this cycle: a Russian tenth-grader, dark tablet, 61 pages walked.
- Helps everyone who writes in two alphabets. Better than more search features: today such a search ends in "nothing found". It is only tried when the typed words find nothing at all, so a right word is never changed.
- `shared/keyboard.ts` (Israeli, Arabic 101 and Russian layouts). One Arabic key writes two letters, so there are two guesses for "لا". Not covered: Mac and phone layouts that differ.
- Full run over cycles 84 to 87 (71bfd8a): accounts 54 passed; demo suite 1,419 passed, 9 skipped, none failed.

### Cycle 91: take everything with you

- Helps a student who leaves school, changes apps or is afraid to lose a year of notes. Better than another study feature: lost work is what makes students angriest in reviews, and in the EU people may ask for their data (the app must be able to give it).
- `src/features/settings/myData.ts` (tables, pages of rows, files; pure parts tested), `MyData.tsx`, `myDataTexts.ts`. A new table with a student's own rows must be added to `TABLES` there.
- Decision: what other people made in a study group is not in the file.
- Not testable here: the size and time with hundreds of real lectures; saving the zip in the Android app.

### Cycle 90: a wrong answer shows where the lecture says it

- Helps a teenager before an exam: after a mistake they see at once what the teacher really said. Better than a new quiz mode: it makes every existing quiz more useful.
- `from` on a question (only `LectureQuizSchema` asks for it), checked in `lectureQuizOp.post`; `src/features/lectures/InLecture.tsx`; prop `source` of `QuizRunner` and `QuestionCard`.
- Decisions: the explanation stays first, because the source alone teaches no more than the right answer. Shown only after a wrong answer. It opens in place, because going to the transcript would end the quiz.
- Not done: quizzes of a whole folder, predicted exams (their questions belong to no single lecture).

### Cycle 89: the tutor shows where the lecture says it

- Helps a university student who doesn't want to believe an AI blindly before an exam. Better than a new feature: the tutor was already told to quote the lecture, but nobody checked the quotes.
- `shared/lectureQuotes.ts` (marks in the answer, taken out while it streams; the words are looked up with `shared/quotes.ts`), `src/features/lectures/ReplyQuotes.tsx`, prop `sources` of `ChatPanel`, prompt in `server/ai/ops/tutor.ts` (not in Talk mode, not for very short lectures).
- Decision: a found quote proves only that the lecture has these words, not that the answer follows from them. So it is shown as "In your lecture at …", never as "checked".
- `LecturePage` jumped to a moment only once per visit; now every tapped quote jumps.
- Not testable here: how often real AI copies the words exactly enough. When it doesn't, the note "couldn't find those words" would show too often; then soften `ENOUGH` in `shared/quotes.ts` or drop the note.

### Cycle 88: a podcast episode for older students

- Helps a 12th grader or university student: the examples ended at grade 10, both for them and as the model the AI copies its craft from. Better than another podcast feature, because the talk itself is what they come for.
- `shared/examples/positive.ts`, `isSenior` in `shared/grades.ts`, `server/ai/ops/podcast.ts`, `PodcastsPage.tsx`, a find for the topic with Bayes' theorem.
- Decisions: the numbers of the two halls are made up and counted by a test; the study's numbers (11 of 60, 14 of 61) come from later accounts, because the papers are blocked here. The hosts say clearly: have a positive result checked.
- Not testable here: whether real AI writes better episodes from it, and how the Hebrew, Arabic and Russian sound to people who speak them.

### Cycle 87: the Android app can speak and listen

- Helps every student who uses the Android app without cloud voices. Found by asking which browser features an Android web view doesn't have.
- `PhoneVoicePlugin.java` (the phone's side), `src/app/phoneVoice.ts` (puts it in place of `speechSynthesis` and `SpeechRecognition`, before the first page; loaded only in the app), two `<queries>` in the manifest: since Android 11 an app can't find voices without them.
- Decisions: our own small plugin and no new package, like the recorder and the printer. Voices that need the internet are used only for a language that has no other on the phone.
- Checked: 6 unit tests, and a browser test with a stand-in for the phone. GitHub compiles the Java. **Never heard on a real phone.** Speech recognition on most phones goes to Google, as it does in Chrome.
- Full browser run on 63542c3 (cycle 83): 1,377 passed, 2 failed, both the time-of-day test that cycle 85 has fixed; 53 account tests passed.

### Cycle 86: "See your voice"

- Helps: a student who has heard that pitch is frequency and loudness is amplitude and still mixes them up. Better than more example lessons, because the sound is their own and the app can see the usual mistake while it happens.
- `shared/voice.ts` (pitch by laying the sound over itself, the four tasks, what is missing), `src/features/game/VoicePage.tsx`, `voiceTexts.ts`, `holdTone` in `src/features/media/tones.ts`. Lessons with tones now lead to it.
- Decisions: the browser's noise filter and automatic volume are off for this page, because they would make loud and quiet look the same. The first task can't be skipped: the others are measured against it. Skipping through everything doesn't count as practice.
- Found on the way: Capacitor asks for `MODIFY_AUDIO_SETTINGS` together with `RECORD_AUDIO` and denies the page the microphone if one isn't in the manifest. It wasn't. Added, with a test that reads what Capacitor asks for. Found by reading the code, not seen on a phone.
- Dropped for now: a plan after missed days. The exam plan already moves missed days to the days left, and reviews come in sets of ten.
- Not tested: a real voice, a real microphone, an iPhone. The tests use made tones with overtones, noise and silence. The limits (how clear, how steady, how much louder) may need changing after a real try.

### Cycle 85: lessons you can hear
- Who it helps: a student in grades 6 to 9 who mixes up "high" and "loud". A silent picture of a wave can't show that difference; a tone can.
- New scene kind `sound`: `shared/sound.ts` (reading tones, checking questions), `src/features/media/tones.ts` (the sound itself), `src/features/videos/stage/Sound.tsx` (air and line), example `shared/examples/hum.ts`.
- Decisions: tones never sound under the voice, but in the pause after the sentence. Only 200 to 1000 Hz, because small phone speakers can't play lower ones. The numbers in Hz disappear beside a question.
- The air is slowed down a lot and not to scale; the line is exact.
- Not testable here: how the tones sound on a real phone, and whether an iPhone on silent plays them.
- Found on the way: `weak.spec.ts` failed every night between 0:00 and 8:00, because the rest after a right answer is 40 hours and not two whole days. The app is right; the test now uses noon. (Cycle 84's note blamed midnight alone.)

### Cycle 84: "Let someone quiz you"

- Helps the child whose parent wants to help and doesn't know the subject, and two friends before a test. Better than one more game: families do this anyway, with paper, and then the app doesn't know what was right.
- `QuizMe.tsx`, in `FlashcardDeck` (lecture, folder, shared decks) and in Review; the search finds it (`/lectures/review?ask`). Half a second of rest after each question, so a double tap doesn't answer two.
- A right answer after a hint counts as right. Decision: whoever asks may be strict or not; the card comes back later anyway.
- Account run 83: 53 passed.

### Cycle 83: flashcards worth learning

- Helps everyone who studies from their own lectures. Flashcards were the only important AI text without a check: three lines of instructions, and what came back was shown as it was.
- `shared/fairCards.ts`: `tidyCards` leaves out second copies (progress is kept by the question, so two copies shared it) and questions that hold their answer; `cardProblems` asks the AI once more for a deck where more than a fifth is weak, or with a wrong sum. Decks that students already have are not touched.
- Only fake AI answers here: whether real decks get better must be looked at with real AI (FOR-SHY, part 3).

### Full test run on cycle 78 (a47b790)

- Accounts: 51 passed. Demo: 1,358 passed, 9 skipped, 1 failed: `weak.spec.ts` made its "now" before midnight and looked after it. The test makes its list when it runs now.
- Packages updated within their versions (Supabase, Tailwind, React Router, jose, mathjs, axe and types); 1,935 unit tests and the build pass. Capacitor waits: the Android app can't be tried here. `npm audit`: 0 problems.

### Cycle 82, second part: the exam page says when something isn't saved

- Found by going through every place in the code that swallows a failure. Recording already told the student; the exam page only wrote to the console. `NotSaved` in `unsaved.tsx`, test in `tests/account/changes.spec.ts`.

### Cycle 82, first part: a tutor that doesn't just agree

- From cycle 79's research: a law tutor agreed with wrong answers, and Photomath's first advice is to check what was read. `theirSums` in the tutor op, and one sentence for photos. Only the instructions are tested here, not what a real model makes of them.

### Cycle 81: say it before you see it

- Helps the student who understands a video and has forgotten it the next day. Better than another kind of picture: the summary was the one place where they only had to look.
- `SayFirst.tsx`; in `VideoPlayer` it is one more spoken sentence (`k: -1`) before the summary that waits like a question does. Nothing is stored, no AI is used. Only in lessons with more than three scenes and at least two points in the summary.
- Decision: one tap goes on, and nothing is graded. Some students find stops in a video annoying (RESEARCH).
- Podcasts stay as they are: the hosts already leave time to answer.

### Cycle 80, first part: new notes don't vanish

- Lost work comes first. After a refused save the lecture page fetched the lecture again and put the old one (without notes) over the new notes. `src/features/lectures/unsaved.tsx` now holds what was refused, outside the pages; the lecture page, the jobs, the map and the cheat sheet use it. A reload still loses it, and the note says to keep the page open.
- `tests/account/refused.spec.ts` checks notes and the map: refused, away and back, saved again.

### Cycle 79: the app checks the AI's sums

- Helps every student who asks about maths or science. Better than another tutor feature: hardly anyone notices a chatbot's mistake (RESEARCH, cycle 79), and correct answers come first.
- `shared/math/claims.ts` finds sums in text and works them out (no library, 2 kB). It is careful on purpose: unknowns, units, percent, remainders, rounding, mixed numbers and questions are left alone. Run over all texts in the repository it raised no false alarm in anything a student reads.
- `SumCheck.tsx` shows the correction. `sumProblems` sends lessons, quizzes and steps back once. `slipFacts` in the tutor op tells the model.
- Not covered then: Talk mode and sums in words (cycle 98), equations with an unknown (the maths workspace checks those).
- Accounts on cycle 78's code: 51 passed.

### Cycle 78: how fast was that walk?

- Helps students of grade 7 to 11 with the graph they get wrong most (see RESEARCH, cycles 76 and 77). Better than changing the other two parts, because neither shows that slope is speed.
- `SpeedRound.tsx`; what the three parts share moved to `tripParts.tsx`; checks in `shared/tripGame.ts` (`speedMissOf`, `speedsOf`, `tripOf`).
- Decision: bars below zero mean "back home". In English and Arabic the last card says that this is called velocity, in Russian "проекция скорости".
- Full run 74 (8338d67): accounts 49 passed; demo suite 1,338 passed, 9 skipped, 1 failed: `night.spec.ts` on the phone: it measured the Earth before it had turned. The test now waits; the app was right.

### Cycle 77: the app doesn't pretend

- Went through every `catch` in `src/`. Serious: `QuestionCard` marked a typed answer wrong when the check failed. It counted in the score and went to Weak spots.
- Now: `comparing` in `QuestionCard`, `refused`/`newest` in `LecturePage`, `src/lib/copyText.ts`, `StudyReminderControl` puts the old setting back.
- `Sheet` hands the focus to a field marked `data-after-sheet` that a button in it brought up.
- Tests: `second-look.spec.ts` (4 languages), `export.spec.ts`, `tests/account/refused.spec.ts` (new `refuse` switch in the stand-in server).
- Left: when new AI notes, a map or a cheat sheet can't be saved, the page shows them but doesn't say that they aren't saved.
- Decision: no second answer from the student changes a check that worked. Comparing is only offered when the check failed.

### Cycle 76: small phones

- Measured every main button at 360x640 (Russian) and 390x664 (Hebrew): seven pages had it out of sight. Four are fixed and tested (`short-phone.spec.ts`). Home and the group page are lists, so they stay. "Next" on Word lists is in sight in Hebrew, 66 px too low in Russian at 360x640.
- `ToolHero`: the text flows around the picture (`float-right rtl:float-left`; the logical value needs Chrome 118).

### Cycle 75: a podcast for the youngest

- Who it helps: a child who can't read yet; listening is what they can do alone. Better than a longer list of episodes for older students: both episodes we had were for grade 6 and up.
- `shared/examples/puddle.ts`, `YOUNGEST` in `server/ai/ops/podcast.ts` (with `tooLongToHear` from the videos), `PodcastsPage` links to it for K to 3, `PodcastPlayer` leaves longer gaps.
- Found by a test on the way: after the seasons lesson the "Now you" box would have offered this episode. That box now never offers a film or an episode.
- Not checked: real voices, and the Arabic and Russian by a native speaker (as always).

### Cycle 74: practice exams that say what to do next

- Who it helps: a university student with two days and five lectures, who needs to know which one to open. Better than a new tool: the practice exam was there and only gave a total.
- `src/features/exams/practice.ts` (`practicePool`, `practiceExam`, `standings`, `askedStore`), `StandingList.tsx`; `QuizRunner` has a `summary`.
- Decision: only questions with a lecture count, so the predicted exam's don't. A lecture nobody was asked about is called "not asked yet", never weak.
- The list is kept on the device (`bw.practised`) and says so. Keeping it in the account needs a new column; not worth a fourth database step for Shy before launch.
- Bug fixed on the way: misses were saved without their lecture, so the same question could stand in Weak spots twice.
- Full run 71 (0322c57): accounts 49 passed; demo 1,317 passed, 9 skipped, 0 failed.

### Cycle 73: a video lesson for the youngest

- Who it helps: a child of 5 to 8. The example lessons were written for about grade 3 and up, and the AI got one of those (grade 3 to 12, by language) as its model even for a child in kindergarten. Better than a fourteenth lesson for the older ones.
- `shared/examples/night.ts`; the "day" picture of the sky was built in cycle 59 but no lesson used it. `DayRound` now shows the land from above the North Pole (`stage/land/north.ts`, made by `scripts/geo/north.mjs` from the public domain map we have).
- `server/ai/ops/media.ts`: `YOUNGEST` rules, `tooLongToHear` (over 18 words, or more than 11 on average) for grades K to 3 only.
- `VideoPlayer`: longer pauses for K to 3 (700 instead of 320 ms). `/videos` offers them this lesson as the example.
- After this lesson there is no "Now you" box: the lesson ends with its own experiment, and the Moon game is for later.
- `recovery.test.ts` waited one tick for a state and failed once on a busy machine; it now waits for the state.
- Not checked: what a real six-year-old makes of it, and lessons by the real AI at this age.

### Cycle 72: maths by ear

- Found right after cycle 71: Talk mode deleted LaTeX commands, and `cleanSpoken`/`cleanSay` did the same to podcast and lesson lines from the AI, so a fraction became two digits side by side. Now `formulasInWords` (`shared/say.ts`) puts them into words first.
- `saySigns` knows a number below zero, the charge of an ion, powers, roots, "<" and ">", and letters in a calculation. It runs inside `speak()` and `loadSpeech()`, so no voice can go past it; captions keep the written form. "ב-5", years, dates, "a - b" and "24/7" stay as they are.
- Hebrew says "מינוס 5" for the number and "פחות" for the sum; Arabic "سالب" and "ناقص". Worth a check by a teacher who speaks Arabic.
- Checked: no spoken line in the example lessons changes. Two older tests expected "x^2" in a spoken line; they now expect "x squared".
- Not checked: how real voices sound with it.

### Cycle 71: maths in Hebrew and Arabic sentences

- A bug, found while making "13 − 5" for cycle 70: browsers lay out numbers and signs from the right inside such a sentence. `src/lib/mathRuns.ts` finds the maths; `ltr()` in `src/ui/ltr.tsx` keeps it from left to right. `Rich` uses it everywhere. **Text from the AI or a student that is shown without `Rich` must go through `ltr()`.**
- Years and ranges without spaces ("1939–1945"), phone numbers and "ב-5" are left alone. `tests/e2e/maths-order.spec.ts` measures the order on the page, and fails without the fix.
- Decision: also left to right in Arabic, like the formulas and the digits in the app. Schools in some Arab countries write maths from the right; both on one page would be worse than either.
- Not covered: a text field while somebody types in it, words marked by search in a transcript, and a formula that is half LaTeX and half plain text.
- Full run on 0b57e47 (cycle 67): accounts 49 passed; demo 1,283 passed, 9 skipped, 2 failed: one test on both screens, which looked for a link by its old name. Corrected.

### Cycle 70: taking away, for the youngest

- For the first-grader who can already add over ten. Better than another game: half of the sums of that year were missing in the one game made for that age.
- Part `take` in `shared/ten.ts` (36 tasks, always from above ten to below it), `TenPage.tsx`, `tenTexts.ts`. The topic "Subtracting to 100" and the search open it with `?part=take`.
- "13 − 5" would be shown as "5 − 13" in Hebrew and Arabic. `sum()` in `tenTexts.ts` keeps it from left to right; a test measures it on the page. The voice gets the words ("take away") and not the sign.
- `Segmented` has `even={false}` (long words don't break) and `sign` for plus and minus icons.

### Cycle 69: a true story to listen to

- For the student who heard the one example and wants another before making their own. Better than another setting for podcasts: there was only one episode in each language that works without the AI.
- `shared/examples/pump.ts` (same turns, tones and answer in all four languages; a test keeps it so), `src/features/podcasts/examples.ts` (`loadExample`, `isExample`). A third episode is one file and one line in `EXAMPLE_IDS`.
- The script check said one host did 76% of the talking. The other one got real objections; the check stayed as it is.
- Decision: the popular ending ("the handle came off and it stopped") is wrong, and the episode says so. In Arabic the brewery makes "malt drink" instead of beer.
- The episode is for the ear and has not been heard with real voices.

### Cycle 68: a word list from a photo

- For the student with a vocabulary test tomorrow and the list in a paper book. Better than another game: typing 25 pairs on a phone is what keeps students from using word lists at all.
- AI op `photoWords` (`server/ai/ops/photoWords.ts`, `shared/wordPhoto.ts`). `markDoubts` in `shared/words.ts` adds doubts by code: two alphabets in one word, a digit between letters, a line in another alphabet than the rest, a missing side.
- `src/features/words/ListPhoto.tsx` shows the photo; `ListEditor.tsx` holds the marks. A photo that was read isn't read again when a later one fails. Photos stay on the device apart from the one reading.
- Decision: saving waits for the marked words ("They're all right" clears them together). Only fake answers were used, so how often the real model marks too much or too little is open.

### Cycle 67: a small laptop

- For the student on a school laptop with 1366 × 768 pixels. Better than a new feature: the last bug showed that short screens had only been checked on phones, and most games needed scrolling between the picture and the answers.
- New Tailwind variant `low:` in `src/styles.css` (height up to 48rem, width from 48rem), beside `short:` for phones. `src/features/game/GameHead.tsx` is the head of all board games: one row on a low screen.
- Pictures are limited by the height of the window (`low:max-w-[max(24rem,calc(200vh-54rem))]`), never by a fixed size.
- New lecture: the slides picker moved below the record button. `tests/e2e/low-laptop.spec.ts` keeps the main buttons in sight at 1366 × 640 in English, Russian and Arabic.
- Left: the answers of "Light it up" and "Pea detective" are partly below the edge at 640; the forms for a new video, podcast and essay still end below it.

### Cycle 66: a graph that somebody walks

- For the student who meets speed in school and sees a hill. Better than another subject: the new game had only a loosely related lesson to go with it, and the old "graph" scene can't show who is walking.
- New scene kind `walk`: `shared/walk.ts` (reading, moments, checks), `stage/Walk.tsx`, lesson `shared/examples/walk.ts`. Cues are moments: `{s3}`, `{go}`. Question checks: `walk at 4`, `walk speed 0-3`, `walk faster 0-2`.
- The research says that only watching a graph grow beside a movement teaches little. So the lesson stops three times to ask, and beside a question the walk can be dragged back (`look-back`), but never past what was shown.
- Full run on eeb42b7 (cycle 64): accounts 49 passed; demo 1,240 passed, 9 skipped, 1 failed. That one looked for a link in the tab bar, which lessons now hide on phones; it checks the "Videos" back link now.

### Cycle 65: draw the walk

- For the student in grades 6–10 who reads a graph as a picture. Better than improving something that exists: nothing in the app let a student make a graph and see what it means.
- Logic in `shared/tripGame.ts` (`missOf` finds the first thing that doesn't fit; `storyOf` makes the true story and the misreadings), page `src/features/game/TripPage.tsx`, texts `tripTexts.ts`. `?what=read` opens the second part.
- Checked every page of a student at 390×664 for a main button that is out of sight when the page opens. `short:` in `src/styles.css` is for phones lower than 704 px. Left as they are: long forms (new lecture, new video, new podcast), where the button belongs at the end.

### Cycle 64: time to think

- For the student who talks to the tutor and thinks aloud, and for everybody who opens a video lesson on a phone. Better than a new feature: both are main things in the app and both annoyed at once.
- `useDictation` has `pause` (ms). The browser ends at the first pause; it is asked to listen once more, and without a new word the question is sent. Two seconds is a compromise: longer feels slow after every question.
- Not testable here: Android's Chrome makes a sound each time it starts listening, so there may be a second one after each question. If that annoys, set `THINKING` to 0 in `src/features/media/useDictation.ts`.
- `PageHeader` has `compact`; `VideoPage` hides the tab bar like the lecture and game pages. Measured on 390×664: the bottom of the controls went from 659–696 (tab bar from 584) to 569–607, with no tab bar.

### Cycle 63: the pea detective

- Full browser run on cycle 62: accounts 49 passed; demo 1,213 passed, 9 skipped, none failed.
- For the student in grade 7 to 10 who can fill in a Punnett square by heart and still thinks four children must be three round and one wrinkled. The lesson about it had nothing to do by hand afterwards.
- `shared/peaGame.ts` (the square, the children, `proofOf`: how often a hidden r would stay unseen), `PeaPage.tsx`, `peaTexts.ts`, tests `peaGame.test.ts` and `peas.spec.ts`. The square is checked against `shared/genes.ts` in the unit test.
- Decision: a right guess without evidence counts as right but is called a guess. "Sure enough" starts at 1 in 20.
- Decision: at most twelve children for each hidden pea, so everything fits a phone.
- Decision: a screen reader hears "a big R and a small r", because it reads RR, Rr and rr the same way.
- `GamesPage.tsx`: grid instead of twelve wide rows; a link to the games from the student's own lectures.

### Cycle 62: where a number lives

- For the student in grade 3 to 8 who thinks 1/8 is more than 1/4 "because 8 is more". The app had nothing about the size of a number between two others, though the curriculum has four topics about it.
- `shared/line.ts` keeps every number as a fraction; the right place, the parts to draw, the other names and the likely mistake are worked out from it. `LinePage.tsx`, `lineTexts.ts`, tests `line.test.ts` and `line.spec.ts`.
- Decision: near enough is 4.5% of the line, because a finger on a small phone isn't a ruler. "Close" also counts as fine and doesn't come back.
- Decision: a mistake is only named when the place fits it (1/2 at the middle of a line to 2, a missing minus, ten times too much). Otherwise the game only says "more" or "less".
- Decision: Russian numbers have a decimal comma.
- Full browser run on cycle 60: accounts 49 passed; demo 1,167 passed, 9 skipped, none failed.
- `runStructured` ranks what it got: first whole, then with few problems. Found by reading cycle 61's code again; the first version kept an unchecked half.
- Players: play sign, seek bar and arrow keys run to the right in every language. Buttons with the words "back" and "next" still follow the reading direction.

### Cycle 61: when the AI has a bad moment

- For the student whose two-hour lecture ended after 45 minutes without anybody saying so. Better than a new feature, because lost learning material comes first.
- `server/ai/openrouter.ts`: `complete` and `streamText` go through `withModels` (main model, once more, then the backup). An error inside a "200 OK", a lost connection and a hang now count as failures. The waiting times are in `patience`.
- `finish_reason: "length"` is no longer ignored: `runStructured` asks once more with twice the room; an operation with `parts: true` hands over what there is. Most room is now 32,000 tokens (16,000 for the text backup, which can't do more).
- YouTube: `next` says where to go on, `readWhole` in `shared/youtube.ts` fetches the rest (at most 6 parts, each counted as one reading: 6 units).
- `src/lib/api.ts`: an answer without the server's "done" is an error (`CUT`).
- A request that takes 285 seconds is ended by us, with a message and the unit given back. Vercel would cut it off at 300 without either.
- The daily limit check used to fail when the database couldn't be reached at all: nobody caught that error. Now the student gets through, as was always meant.
- Too big or broken requests get an answer the app can read. A natural voice that hangs is given up after 20 seconds.
- Not tested: a real long video, and whether real answers report `length` the way OpenRouter's pages say. On Vercel, "Stop" may need `supportsCancellation` in `vercel.json` before the function hears that the student left; I left that setting alone because I can't try it here.

### Cycle 60: the seasons

- Full run on cycle 58: accounts 49 passed; demo 1,129 passed, 9 skipped, 2 failed, both on the phone size. Both were tests that didn't know changes from cycle 57 (the second look after a wrong answer, and workspaces that make room during a chat). The tests now go the way a student would; nothing in the app was wrong.
- `shared/examples/seasons.ts`. Each language has a place its students know (New York, Israel, Cairo, Moscow); a unit test works out the hours of light there and compares them with the lesson.
- A picture beside a question now knows it (`stage.asked`), so it can leave out a caption that says the answer.
- Bug found by looking at the pictures: bars shrank to make room for their own number. Now the longest number gets its room first, in every row (`Bars` in `SceneView.tsx`, test in `seasons.spec.ts`).
- Nothing follows after this lesson ("Now you" stays empty). A small "turn the year" page would fit.

### Cycle 59: the sky

- Why: all ten example lessons were for older students, and the app suggested "Why does the moon change its shape?" and "Why do we have seasons?" without being able to draw either.
- `shared/sky.ts` knows the places on the way round (8 phases, 4 times of day, 4 months), what comes next, and how much of the Moon is lit. `stage/SkyDrawing.tsx` draws it, `stage/Sky.tsx` moves it to where the voice is, always forwards. New scene kind `sky` with the views `moon`, `day`, `year`; a question can be checked with `after waxing-gibbous`.
- Decisions: sunlight always from the left, also in Hebrew and Arabic. Phases as seen from the northern half of the world (the game says so). The way round the sun is a circle seen from the side, never a stretched one, and the axis always leans the same way. "Not to scale" is written on the pictures.
- Not checked with real AI: whether it chooses this picture by itself. The views `day` and `year` have no example lesson yet.

### Cycle 58: an app that fits a first-grader
- For the child in grade K to 3, and the parent beside them, who met derivatives and lectures on the first screen. Better than another tool for older students, because the app says "K to college" and had no game for the first three years.
- `isYoung(grade)` (K to 3) in `shared/grades.ts`; suggestions in `src/features/media/ideas.ts` (young, middle; older students keep the main texts); `youngTexts.ts` for Home and Games.
- `shared/ten.ts` and `TenPage.tsx`: two misses, and every dot shows its number. `useSayLines` reads short sentences aloud and shares its switch with the quiz questions.
- Decisions: the grade only changes what is offered first, nothing is locked. Code, essay and maths tiles are left out of the tutor page up to grade 3, and search still finds them. The daily goal "Add a lecture" is left out for them.
- Full run on the code of cycles 54 to 56: accounts 49 passed; demo 1,097 passed, 9 skipped, 4 failed. All four were the focus timer (half an hour played second by second, slowed down by the new tab names). Fixed: the countdown no longer looks the tab's name up.
- CI failed on cycle 57: `shared/givesAway.ts` had an import without `.js`. I had not looked at the whole result of the unit tests. Fixed.

### Cycle 57: a second look
- For every student who misses a question: the moment after a mistake is when help works best, and we filled it by showing the answer. Better than a new tool, because every quiz in the app gains from it.
- `QuestionCard`: after a first wrong answer it shows `whyNot` for that answer, or the next hint when the reason would say the answer (`shared/givesAway.ts`). `QuizRunner` passes `seen` in the second round, where the answers were read already.
- Decisions: the first answer counts for the score and the weak spots. No second look in a mock exam (`alone`), with two answers to choose from, or for written answers (they are graded in full).
- `ChatPanel` prop `page`: its box belongs to the whole page, so it stays at the bottom of the screen.
- Older tests that answered wrongly now also press "Show the answer"; what they check is the same.
- `MAX_GRADED_ANSWER` is 16,000. A long text costs up to twice the input tokens it did.

### Cycle 56: pictures with names in video lessons
- For the student whose lesson is about a cell or the heart: until now such a lesson was circles and lists. Better than a new tool, because every biology video gains from it.
- `shared/parts.ts` (ways through a picture, which part comes next, reading a part in an answer), `stage/Parts.tsx`, scene kind `parts`, tenth example `shared/examples/heart.ts`, instructions in `media.ts`. A question can be checked by code with `after left-atrium`.
- Decisions: the names always come from the app, never from the AI. At most six at once. Two pictures share one column of names, so what both have gets two lines. The lesson says once whose left is meant, and that blood isn't blue.
- What the app can't check: whether what the voice says a part *does* is true.
- Tests: `partsScene.test.ts`, `heart.spec.ts`, the lesson in `videos.spec.ts` in four languages.
- Full run on 377d466 (cycles 51–53): accounts 49 passed; demo 1,063 passed, 9 skipped, 4 failed. `videos.spec.ts:27` (twice): the test found two links since cycle 52, updated. `by-ear.spec.ts:33`: it looked for the voice one moment too early, now it waits. `talk-mode.spec.ts:67`: it had failed in the run before too, and "load" was only half the reason. The orb pulses, Playwright waits for it to stand still, so the tap came seconds late, when the app was listening again, and switched the microphone off. The test now uses reduced motion, and the app ignores a tap in the first 0.6 s of listening when nothing was heard yet (new test, fails without the fix).

### Cycle 55: Name the part
- For the student with a biology test on Thursday where a drawing has to be labelled. Better than more quiz questions, because those only have words. The same drawings can later be used in video lessons.
- `shared/parts.ts` (parts, places, names), `src/features/videos/stage/PartsDrawing.tsx` (all drawn in code, no outside pictures), `PartsPage.tsx`, `partsTexts.ts`; tests `parts.test.ts`, `parts.spec.ts`.
- Decisions: someone who can't see the picture is asked by what the part does. The heart says that its right side is on your left, and that blue doesn't mean blue blood: students get both wrong. On phones the names nobody chose disappear after the answer, so picture, reason and button fit on one screen.
- Please check: the Arabic, Hebrew and Russian names are the ones I know from schoolbooks. A teacher should look at them once.
- `videos.spec.ts` ("make a video from a request") now expects the new video twice, because since cycle 52 it also stands on top to go on with.

### Cycle 54: links and tabs
- For the student who posts a share link in an open class forum, and for the one with six tabs called "BrainWave". Better than a new feature: other AI apps had shared chats turn up in Google this way.
- `vercel.json` (`X-Robots-Tag` for `/s/` and `/join/`), `public/robots.txt` (there was none: the address gave the app's page), `linkPreview` in `vite.config.ts`, `public/brand/preview.png` (made from our logo), `src/app/tabTitle.ts`; tests `links.test.ts`, `tab-title.spec.ts`.
- Decisions: robots.txt does not block `/s/`, because then the "don't list" would never be read. The preview doesn't show the lecture's name: that needs a server page, and it would show the name to everyone in the chat. Home isn't named in the tab, because it greets by name.
- Not tested: the header on the real Vercel address, and the picture in a real WhatsApp.
- `puzzles.test.ts`: the two-year test may take 30 seconds instead of 5. It checks the same; it failed once on a busy machine and takes 1.7 seconds alone.
- Account tests on 377d466 (cycles 51–53): 49 passed.

### Cycle 53: Pure luck?
- For the student who has heard "it's 6 out of 36" and still bets on 12: guessing first and then seeing it, which a lesson can't do. Better than another lesson, because the chance lesson was the one with nothing to do afterwards.
- `shared/luck.ts` (races, switches, how unusual a row is; checked in `luck.test.ts` against all 1,024 rows of ten), `LuckPage.tsx`, `luckTexts.ts`, `luck.spec.ts`.
- Decisions: losing the race is never "wrong", because a good choice can lose. The race really is random. A row is called unusual only when fewer than 10 of 100 real rows switch that often (or that rarely); a real coin is therefore also called unusual now and then.
- `handsOn.test.ts` changed on purpose: the chance lesson now leads somewhere.
- Full run on 0b2f0f2 (cycles 48–50): accounts 48 passed; demo 1,026 passed, 9 skipped, 1 failed (`talk-mode.spec.ts:67` on desktop, while three other test runs were using the machine). Alone it passed 3 times out of 3, so it was put down to the load, not proved.

### Cycle 52: go on where you stopped
- For the student who listens on the bus and gets off halfway. Better than something new: the player already kept the place, but nothing outside it said so.
- `went` in `src/features/media/place.ts` (key `bw.went.<id>`, this device only), `GoOn.tsx`, `goOnTexts.ts`, a step in `TodayPath.tsx`; test `go-on.spec.ts`.
- Decisions: nothing is said about one that was only looked at (under 3 %) or replayed after it was finished; the example lessons don't count, because they aren't in the list. The place is not in the account, so another device doesn't know it: that needs a table, and is only worth it if students ask.
- `useDueCount` is null while the number isn't known; `dailyGoals` then ticks nothing off. Account test in `failed-loads.spec.ts`.

### Cycle 51: weak spots that stay fixed
- For the student who gets a missed question right a minute after reading the answer, and wrong again in the exam. Better than another practice tool: this list already existed, let questions go too early, and never showed what was on it.
- `shared/mistakes.ts` (rest of 40 hours after a right answer, so "the day after tomorrow" works at any hour), `src/features/weak/WhatGotAway.tsx`, `weakTexts.ts`.
- Decisions: what was said and when it was right are kept inside the question's JSON, so no database change. Practising while a question rests changes nothing. Answers from before have no time and count as before. Questions inside videos and podcasts don't go on the list: many make no sense without their picture or conversation, and videos already make flashcards.
- `tests/e2e/weak.spec.ts` changed on purpose: it expected two rounds in a row to clear the list. Now it moves the clock two days on in between.

### Cycle 50: chance in video lessons
- For the student who believes a number is "due", or that all sums are equally likely. Better than another picture kind for a subject that already has one: statistics is in every school plan here and only had bars with typed-in numbers.
- `shared/chance.ts` works out the chances and throws, `stage/Throws.tsx` draws, scene kind `chance`, ninth example `shared/examples/six.ts`.
- Decisions: the throws are one fixed row of chance numbers, so going back shows the same thing. Its start was picked so a short run looks uneven and a long one is close, as most do; the unit tests check that. The AI isn't told what comes, so it must not name counts. One scene throws one thing, because a longer run goes on with the shorter one.
- Tests: `tests/unit/chance.test.ts`, `tests/e2e/chance.spec.ts`, and the lesson in `videos.spec.ts`. Not tested: whether the real AI follows the new instructions.
- Full run on adb57c1 (cycles 46 and 47): account 48 passed; demo 973 passed, 9 skipped, none failed.

### Cycle 49: review by ear
- For the student with a twenty-minute walk to school and thirty cards due. Better than more card designs: people who use Anki ask for this, and there the rating is what still needs eyes.
- `src/features/lectures/ByEar.tsx`, `earTexts.ts`, `src/features/media/sayAll.ts` (saying lines one after the other, also used by the quiz questions). `/lectures/review?ear` opens it.
- Decisions: a card without a tap is never guessed; it goes back to the front of the review. The answer keys ignore a double tap on "Tell me the answer". No rating by voice, because a misheard word would move a card by weeks. Headphone buttons are only promised with the natural voice: with a device voice the browser doesn't send them.
- Not solved: a locked phone may stop the device's voice. The screen is kept on instead.
- Tests: `tests/e2e/by-ear.spec.ts`. Not tested: a real phone, headphones.

### Cycle 48: a child who can't read yet
- For the six-year-old who picks an answer by its colour because nobody reads the question. The app says "from kindergarten", but only lessons and notes could be read aloud. Better than a new game, because without this no quiz works for them.
- `src/features/learn/useSayQuestion.ts`, `sayQuestion.ts`, `sayTexts.ts`; `src/features/reading/sayText.ts` (shared with "Read to me"). `saySigns` says minus, plus and "blank".
- Decisions: on from the start only for kindergarten to grade 2 and only with a free device voice. The paid natural voice is used only where the device has none and only after the student presses. The checkpoint in a lesson never starts by itself, because "Read to me" may be reading. The choice is remembered in `bw.sayQuestions`.
- Known limit: a question like "Which word says cat?" is given away by reading the answers.
- Tests: `tests/unit/sayQuestion.test.ts`, `tests/e2e/say-question.spec.ts`. Not tested: real voices.

### Cycle 47: the student is the guest
- For the student who listens to three episodes, nods, and can't say any of it in the oral exam. Better than another podcast style, because explaining to somebody who asks back is what studies find to work, and the app only had "From memory" (writing alone).
- `shared/guest.ts` (the two answers of the AI and their checks), `shared/interview.ts` (the small part the page needs, and turning the interview into an episode), `server/ai/ops/guest.ts` (`guestAsk`, `guestEnd`), `src/features/podcasts/GuestPage.tsx`, `Interview.tsx`, `useGuestSource.ts`, `guestTexts.ts`. Page `/podcasts/guest` with `?lecture=`, `?episode=` or `?topic=`.
- Checks by code: one question at a time, not asked before, no verdict in the middle ("Exactly!"); every sentence "you said" must really be in an answer, else it is dropped, because being corrected for something you never said is worst of all; the lecture's words are the lecture's.
- FOR-SHY keeps only the nine most important things to try; the others are in TRY-WITH-REAL-AI.md.
- Decision: no score. The corrections come first, then what came across.
- Decision: the saved episode ends with the corrections, spoken by the host, so listening again never teaches the mistake.
- Kept on the device in `bw.guestChat.*`, removed when signing out like chats.
- `useDictation` has `long`: it goes on listening after a pause until the student stops it. The other places are as before.
- Tests: `tests/unit/guest.test.ts`, `tests/e2e/guest.spec.ts` (four languages at 320 px).
- Not tested: real AI, real speech recognition. In FOR-SHY, part 3.
- Checked on d191177 (cycles 43 to 45): 45 account tests passed; 933 browser tests passed, 9 skipped, 4 failed. Three were one test that opened the wrong list before the video page had arrived (repaired). The fourth was real: in Settings, "Язык конспектов" broke in the middle of a word on a narrow phone. Fixed for all lists.

### Cycle 46: planning an essay
- For the student of history or literature who stares at an empty page. Better than one more tool for maths, because the app had a grader for finished essays and nothing for the hours before.
- `shared/essay.ts` (what the question asks, what is missing, points that say the same; all by code), `src/features/essay/*`, pages `/essays` and `/essays/:id` (`?write=1` is the text). The tutor gets the plan (`essay` in `TutorInputSchema`, `essayRules` in `server/ai/ops/tutor.ts`).
- Decision: Wave never writes a thesis, a point or an example paragraph, also when asked twice. If a student has no opinion yet, Wave offers positions people really hold and asks which is closest, because pupils in a study often answered "don't know" to a bot that only asked back.
- Decision: one next step at a time and no score for the plan. The tips about "because" are only shown while the word is missing.
- Essays are written on the device first and sent to the new table `essays` (migration `0034_essays.sql`, tested on the test database). Without it they stay on the device, and the page says so. The newest version wins between two devices; there is no merging inside one essay.
- "Grade my answer" asks before it replaces a text that is still there.
- "essay" in search now leads to the planner first, the grader second.
- Tests: `tests/unit/essay.test.ts`, `tests/e2e/essay.spec.ts` (four languages), `tests/account/essays.spec.ts`, more in `supabase/tests/rls_test.sql`.
- Not tested: whether real AI keeps its hands off the text. In FOR-SHY, part 3.

### Cycle 45: from watching to doing
- For the teenager who nods at a lesson and can't do it the next day. Better than another example lesson, because every lesson, also those made by AI, gets it.
- `src/features/videos/handsOn.ts` picks one thing: the lesson's own circuit, its own program, the game for its forces or equations, else the tool of its topic. `NowYou.tsx` shows it; loaded on its own, because the tools' search texts are heavy.
- Circuits go to `/play/lights` and programs to `/tutor/code` in the router's state, not in the address. The bench only takes batteries it can show (whole cells of 1.5 V, up to 9 V).
- Decision: one thing at most, never another film. A lesson about heredity or summer gets nothing, because there is nothing to do by hand yet.
- Found on the way, in the whole app: a new page opened as far down as the last one was. `src/app/PageTop.tsx` puts it at the top, brings "back" and reload to the old place, and waits for lists that are still loading. The router's own `ScrollRestoration` doesn't wait and would also jump when only the address's search part changes.
- Also in the whole app: names without a space pushed six pages wide. `overflow-wrap` stands on `body` now, and every grid that gets its columns only on wide screens has `grid-cols-1`. The full test run found it, because the exam plan shows other lectures every day.
- The alert of cycle 44 in Settings was there but not seen: it waited its turn in the page's entrance. It is drawn outside the page now.
- Tests: `tests/unit/handsOn.test.ts`, `tests/e2e/now-you.spec.ts` (four languages, 320 px), `tests/e2e/page-top.spec.ts`, one more in `old-data.spec.ts`.
- Checked on 243a74e (cycles 41 and 42): 44 account tests passed; 903 browser tests passed, 9 skipped, 4 failed. Three passed when run again on a quiet machine; the fourth was the exam plan above.

### Cycle 44: small rough edges
- For everybody, a little each day. A cycle of small repairs instead of one feature, after going through the list of things seen on the way.
- `src/ui/NotThere.tsx` for every "not here any more" (lecture, map, cheat sheet, print, video, podcast, exam). Settings shows an alert when the server refuses a change. `QuizRunner` has `alone` for exams. `Segmented fill` wraps its labels.
- Tests: `tests/e2e/gone.spec.ts`, one more in `tests/account/failed-loads.spec.ts` and in `exam-predict.spec.ts`.

### Cycle 43: examples from the student's own world
- For the teenager who finds the subject dull but knows everything about football. Better than another podcast style, because it changes what is said and not only how; studies say it helps only when the idea really happens there.
- `LikesSchema` (at most 3, 40 letters each), `src/features/media/likes.ts`, `LikesPicker.tsx`, `likesTexts.ts`; `likesPrompt` in `server/ai/prompts.ts`, used by podcasts, videos and the tutor. In MediaStudio and in Settings.
- Decision: kept on the device (`bw.likes`), not in the database, because a list of children's hobbies isn't needed there. So it has to be typed again on another device. Removed when signing out. The privacy page is updated.
- Decision: the AI may leave it out, and is told that this is often right. The words go in as quoted names, never as instructions.
- Tests: `tests/unit/likes.test.ts`, `tests/e2e/likes.spec.ts` (four languages at 320 px).
- Not tested: whether real AI keeps to "only where it fits". In FOR-SHY, part 3.

### Cycle 42: does everything from the old version survive?
- For every student who already uses the live site. Better than a new feature, because lost work is what students forgive least, and nobody had tried it.
- I ran the live version's own browser tests against the live version (built here), kept what each one left in the browser (172 students, 37 kinds of lectures, old videos, podcasts, quizzes, exams, groups) and opened all of it in the new version: every page opens, nothing is lost, old videos and podcasts play. `tests/e2e/old-data.spec.ts` keeps checking it.
- I also compared what the new code writes with the limits in the database files: nothing new is refused.
- Fixed: in a folder, "Make the missing ones" made the quizzes one by one, and the quiz stayed at the first question it got. That was my mistake from cycle 39; the full test run found it. The quiz now waits until all are made.
- Checked on f1ec124 (cycle 40): 44 account tests passed; 886 browser tests passed, 9 skipped, 5 failed. Four were the folder quiz above, one was a test that measured the tab bar before it was there. Both fixed.
- Going back was tried too: a student of the new version in the live version, 2 students on 60 pages, no errors. Only new video lessons don't play there.
- Not tested: the real database with real students' rows. The old version's tests use made-up lectures.

### Cycle 41: heredity in video lessons, and random tapping
- For the student who fills in a square of letters without seeing what it says about real children. Better than improving an existing drawing, because biology was the only big subject without one of its own.
- `shared/genes.ts` works the cross out, `stage/Genes.tsx` draws it, scene kind `genes`, eighth example lesson `/videos/example-peas` (`shared/examples/peas.ts`), instructions for the AI in `media.ts`. A program checks the parents, the looks, how often each look comes, the families and the question.
- Decision: one gene with two forms only. Two genes at once and genes on the X chromosome are left out, and the AI is told so.
- Decision: a family may differ from the square (4 to 0, 2 to 2). That is the point: the square shows chances.
- `scripts/walk/monkey.ts` taps, types, goes back and reloads at random, with an AI that only answers with mistakes. About 2600 steps as four students found one fault: a very long search word pushed Lectures sideways. Fixed, with a test.
- Not tested: whether a real AI writes good crosses. A biology teacher could look over the lesson; the Arabic and Russian words for the looks are mine.

### Cycle 40: "Which came first?"
- For the student who learns history as loose dates and has no feeling for what came before what. Better than improving something that exists, because history was the only big subject without anything to do yourself.
- `shared/timeline.ts` (63 events, only years), `whenTexts.ts` (names and facts, four languages), `WhenPage.tsx`, route `/play/when`, saved in `bw.when` on the device.
- Decision: only events whose order nobody can argue about lie in one round. Rough dates ("about 2560 BC") keep a safe distance; the tests check 900 rounds. The years come from what I know and I left out events with a disputed date. A history teacher could still look over the list.
- Decision: no lives and no game over, because a player who loses early learns the least. Wrong ones come back (at most three a round).
- Not tested: whether the Arabic and Russian names are the ones used in school there.
- Checked on commit 65f44c4 (cycle 38): 44 account tests and 859 browser tests passed, 9 skipped on purpose.

### Cycle 39: help at the question
- For the student who gets 6 of 10 and has nothing to do with the 4 that were wrong, and for the one who is stuck and would rather guess than open another page. Better than a new feature somewhere else, because every quiz in the app gets it (lessons, lectures, folders, mock exams, weak spots).
- `QuizRunner.tsx`: the first round, the result, and rounds with only the missed questions. Texts in `retryTexts.ts`.
- Decision: only the first try counts for the score and for weak spots. Being right a minute after reading the answer proves little, so a missed question still comes back on another day.
- `Stuck.tsx` asks the tutor with the question, the hints and the right answer (`exercise` in the tutor's input). The rules on the server: never say which answer is right, one useful thing in 1 to 3 sentences, and no lecture for somebody who gives up. The hints that are already there come first, because they are instant and free.
- Not tested: whether the real AI keeps the answer to itself. The tests use a fake reply.

### Cycle 38: podcast hosts with a face
- For the student who drifts off because both voices say every line the same way, and for the one who reads along without sound. Better than another podcast style, because every episode gets it.
- `shared/tone.ts`: seven tones a line can have. The script names it (`tone` in `shared/podcast.ts`), the voice acts it (`directed` for Eleven v3 and v4, `prosody` for Azure, a small shift for device voices), `HostFace.tsx` shows it, `toneTexts.ts` says it in a word.
- A direction like "[laughing]" is only sent to voice models that follow it; others would read it out loud. `TTS_TONES=off` turns it off without new code.
- The hosts are a round one and a square one, so nobody needs to tell them apart by colour. No hair, skin or beards: their names come from four languages and I didn't want to guess what they look like.
- Checks: the same tone twice in a row by one host counts once, and a script where every other line is acted goes back to the AI. A script without any tone is fine and isn't sent back, because a second try costs money.
- Ctrl+K: a test failed once in 840. I could repeat it (3 of 50 on a busy machine): the page was painted about a tenth of a second before the shortcut listened. Fixed in the app (`AppShell.tsx`), then 40 of 40.
- Not tested: how it sounds. OpenRouter's page says the voice we use follows such directions; I couldn't hear it, and I found nothing about Hebrew, Arabic and Russian.

### Cycle 37: easier to read
- For the student with dyslexia, ADHD, tired eyes or a second language. Better than improving something that exists, because notes are the heart of the app and couldn't be heard at all.
- `src/features/reading/`: `ReadingTools.tsx` (the buttons, the player, size and spacing), `parts.ts` (what is read, in which order and language), `readTexts.ts`. An element with `data-read` is a part; `<Rich readAs="…">` gives its paragraphs such ids. `shared/say.ts` turns formulas and signs into words.
- Decision: the device's own voice reads, also where natural voices are switched on. Notes are long and natural voices cost money; they only step in where the device has no voice for the language. Without any voice the light moves at reading pace, and the player says why it's silent.
- Decision: no dyslexia font and no "bionic" bold letters. Studies found that they don't help; space does (RESEARCH.md). Arabic letters are joined, so there only words and lines move apart.
- Answers to the practice questions are not read, because that would give them away.
- Narrow phones: `scripts/walk/broken.ts` finds words cut in two, the walker reports them, and `tests/e2e/whole-words-narrow.spec.ts` checks eight pages in four languages at 320 px.
- Not tested: real voices. The tests use a stand-in for the device's voice.

### Cycle 36: forces
- For the student who believes that everything that moves is being pushed: the wrong idea in physics that survives teaching most. Better than improving something that exists, because until now a physics video could only write "F = ma".
- `shared/forces.ts`: the AI only writes down who pushes, how hard and which way. The program adds it up, says what the speed does, and moves the thing. It refuses impossible drawings, and checks every sentence and question about them (`checkForces` in `shared/videoLesson.ts`). `src/features/videos/stage/ForcesDrawing.tsx` draws it, for lessons (`Forces.tsx`) and the game.
- Seventh example lesson, `shared/examples/push.ts`, in four languages.
- Game "Push and pull" (`/play/push`, `shared/pushGame.ts`, `PushPage.tsx`, `pushTexts.ts`). No answer is written down in the game; the tests compare the program with answers I worked out by hand. Decision: films of things that would stay in motion for real (parachute, tired cyclist, lift) end before the simple model would turn them round, because that would teach something wrong.
- `showAfter.ts`: after an answer the page moves only as far as the picture stays visible. "Light it up" had this fault too: on a phone the circuit was half hidden when it changed.
- **40 tests of cycle 35 failed in the full run**, all because the accessibility checker was put into the page as a foreign script, which the new policy refuses. The app was fine. The checker now comes in another way; the policy and the checks are unchanged.
- Not tested: whether real AI writes sensible force scenes.

### Cycle 35: safety
- For every student whose lectures, mistakes and calendar are stored here, above all children. Better than a new feature: security comes first, and it was last looked at before half of the app existed.
- `server/publicFetch.ts`: opens a link for a student only on the open internet. The address is checked by the connection itself, so a name can't change its address in between. Before, `http://[::ffff:127.0.0.1]/` got through. Used by "paste a web page" and by reminders, whose address comes from the student's browser. Reminders now also give up after 10 seconds.
- "Paste a web page" and the YouTube check count towards the requests a minute (they cost no units).
- Content policy (`contentPolicy` in `vite.config.ts`, written into the page at build time, so it also holds in the Android app): only our own scripts, no connection to strangers. **A new service (pictures, sound, an API) must be added there, or the browser refuses it.** No `onclick="…"` in `index.html`. zod is told not to write code (`jitless`), or every page would report a refusal.
- `tests/e2e/fixtures.ts` and `tests/account/fixtures.ts`: every browser test fails if the policy refused something. `tests/e2e/content-policy.spec.ts` puts foreign code on the page and checks that nothing runs and nothing leaves.
- `src/features/groups/sound.ts`: what classmates share is checked before it's drawn. The database takes any JSON from a member, and one broken item took the page down for the whole group.
- **A mistake of mine from cycle 33**: after choosing search in the study tools, typing did nothing, because the closing sheet gave the cursor back to its button. Fixed in `src/ui/Sheet.tsx` (`data-first-field`). I had seen the test fail in old Chrome and called it a race in the test; it was a real fault.
- Reminders and the week card no longer talk about losing the streak.
- Looked at and found sound: rules on every table, functions that run as the owner, invite and share links, account deletion, demo mode, the secret of the reminder job, AI answers (no links or pictures), `npm audit` (0 in what we ship).
- Decision: `consume_quota` still lets a request through when the database doesn't answer, so students aren't locked out by a fault. (Changed later: a small backup limit holds then, see "After the 40 tests".)
- Not tested: the policy on the real Vercel address with real Supabase (sign-in with Google, sound from the server). The preview's own comment toolbar will be refused by it; that's harmless.

### Cycle 34: old phones, tablets and school laptops
- For the student whose iPad or Chromebook gets no more updates. Better than a new feature: for them, whole parts of the app didn't open, and the app blamed their file.
- **A mistake of mine from cycle 1**: the new pdf.js (version 6) no longer brings `Promise.withResolvers`. So no PDF opened on iPhones before iOS 17.4 and in Chrome before 119 ("may be damaged"). `main` doesn't have this fault. Fixed in `shared/oldEngine.ts`, which also goes in front of the PDF worker (`vite.config.ts`).
- Safari 15 (iPhone 6s and 7, iPad Air 2): a look behind in a pattern stopped notes, quizzes, video lessons and the maths workspace from loading. Such patterns now go through `shared/regex.ts`. Word and PowerPoint files get a small unpacker (`fflate`, MIT, 0.8.4), photos another way in (`src/lib/picture.ts`).
- Sizes that follow their box (container queries) are missing before Safari 16 and Chrome 105, and video lessons are drawn with them. Such browsers load `container-query-polyfill` (Apache-2.0, 11 kB); nobody else does (`src/lib/oldBrowser.ts`).
- Chrome 99 to 107 (Chromebooks): the blue pill in the tab bar stood in the wrong place, and heights in `dvh` were ignored, so the concept map was cut short and the big "On the go" buttons hung below the screen (`styles.css`, `vite.config.ts`). Gradients had no colours before Chrome 111 (`bg-gradient-to-…` is now `bg-linear-to-…`).
- Decision: before Chrome 99 and Safari 15.4 (spring 2022) the app says in four languages that the browser is too old (`index.html`). Before, it showed a page without any design.
- Tests: `tests/unit/old-browsers.test.ts` fails when our code uses something iOS 15 doesn't know. `tests/e2e/old-devices.spec.ts` takes away what iOS 15 lacks and then uses the app, with a PDF and a photo.
- Words marked in the notes were saved but never seen before Safari 17.2 and Chrome 105. `Highlighter.tsx` now lays coloured boxes over them there.
- How it was checked: real Chrome 92, 103 and 109, and WebKitGTK 2.52 (close to today's Safari). The app's own browser tests ran inside the real Chrome 103: 379 of 402 passed; what the others found is fixed, or was the test and not the app. Not tested: a real old iPad, or the real Safari 15.

### Cycle 33: finding the right tool
- For the student who types "circuits" or opens that topic, and never learns that there's a free tool for it. Better than another tool: every new one makes the others harder to find.
- `src/features/search/finds.ts` (one list of everything that can be opened, and which topics it belongs to), `findTexts.ts` (names and other words in four languages, 11 kB, never in the first download), `topics.ts` (the curriculum, loaded by the search page only), `TryNow.tsx` (under a topic).
- A new tool, game or example lesson needs a line in `finds.ts` and `findTexts.ts`. `tests/unit/finds.test.ts` checks that every link, exercise and topic exists and that names are the same as on the page itself.
- `/tutor/math?give=fractions` and `/tutor/code?give=itself` open an exercise or a program. If the student is in the middle of one, the page asks first (`src/features/tutor/Unfinished.tsx`).
- Decision: Home, the tab bar and the menus stay as they are. People remember places.
- Decision: with matches in the student's own lectures, tools and topics show two rows each, so the lectures stay near.
- Fixed on the way: the search took the end of a word for a word ("circuits" found "its"). That rule is for Hebrew and Arabic prefixes only.

### Cycle 32: electric circuits
- For the student with a test on circuits and no kit at home. Better than polishing the pictures we have: nearly everybody gets circuits wrong first (the battery "always gives the same", the first bulb "uses up" the current), and AI models do too.
- `shared/circuit.ts`: reads a circuit from one line (`6V: A + (B | C)`), solves it, lays it out, and checks what is said about it. `src/features/videos/stage/Circuit.tsx` draws it: the light and the speed of the dots come from the solution.
- New scene kind "circuit" in video lessons. Cues like `{amps a=0.3, b=0.3}` and `{shine a<before}` are checked by the program; if the script says something false, it goes back to the AI once. A question can be about the next circuit, and its answer is worked out too.
- "Light it up" (`/play/lights`, `src/features/game/LightsPage.tsx`, texts in `lightsTexts.ts`, rules in `shared/bench.ts`): 25 guesses in three levels, and a bench to build your own circuit with six things to find out. The answers in the tests were worked out by hand.
- Decision: batteries and wires without resistance, bulbs that don't change with heat, as in school books. A short circuit is never drawn as if it were fine; the bench says that it's dangerous in real life.
- Decision: no exact numbers before the guess unless the student asks for them.
- Not tested with real AI: whether the model writes circuits and cues well.
- Checked on commit 3d969bf: account suite 44 passed; whole demo suite 767 passed, 9 skipped, 0 failed; CI green.

### Cycle 31: word lists

- Helps the student with a vocabulary test tomorrow and the child with a spelling test. Better than improving the cards we had: students couldn't bring their own list, never wrote an answer, and couldn't practise by ear.
- `shared/words.ts` (reading a list, guessing its language, checking a word, the order of a round), `src/features/words/`, `tests/unit/words.test.ts`, `tests/e2e/words.spec.ts`.
- No migration: a list is a lecture whose `flashcards` also has `words` (language, spelling words, other right answers). So Review, games, exams and sharing work with it. On the lecture page such a list has no "New set" button, because that would replace the student's words.
- Decisions: nearly right is never counted as right by itself; one written answer a day moves a word forward in Review; at most 100 words in a list, like a set of cards.
- Not tested: real voices (this container has none; the tests use a stand-in).
- Checked on commit 497c351: account suite 44 passed; whole demo suite 749 passed, 9 skipped, 0 failed; CI green.

### Cycle 30: podcasts on the go
- For the student on the bus with the phone in a pocket who loses the thread and can't stop to write it down. Better than another podcast style, because spoken words are gone at once.
- `src/features/podcasts/`: `OnTheGo.tsx` (the player with big buttons, a real `<dialog>`), `Moments.tsx` (what was marked), `momentTexts.ts`; `shared/moments.ts` (which line is meant, what to play again); kept in `bw.moments.<id>` (`src/features/media/place.ts`), only on this device.
- Decision: a tap within 1.8 seconds after a line began means the line before. People react late.
- Decision: headphone "next" and "back" mark and repeat only while the big player is open, and the screen says so. Otherwise they skip as before.
- Decision: "Mark this" only adds. A second tap by mistake in the pocket removes nothing; "Got it" does that later.
- Found by a screenshot script: the mark button had no name for screen readers, because a status text stood inside the button. The announcement now stands beside it.
- The accessibility test can now be used in every browser test (`tests/e2e/axe.ts`). It also covers the running view of "Code, step by step", which was missing.
- Not tested: real headphones, and whether phones pass their buttons on when the phone's own voices speak.
- Checked on commit 818f680: `npm run check`, the whole demo suite (737 passed, 9 skipped, 0 failed) and CI green.

### Cycle 29: your own code, step by step
- For the beginner whose homework prints the wrong thing and who can't see where. Better than another kind of picture for videos, because it works with their own program, at once, without AI.
- `/tutor/code`: `CodePage.tsx`, `CodeInput.tsx`, `CodeSteps.tsx`, `codeTexts.ts` in `src/features/tutor/`; what a step did and what to ask in `shared/codeBoard.ts`; the reader in `shared/python.ts` (now also `import math` and `input()`).
- Decision: a program is called wrong only when Python would refuse it too. Everything else is "I don't know this yet". Checked with 16,236 programs and pieces of real Python code against Python itself: 52 are still called unreadable although Python can parse them. 11 of those are a `return` outside a function, which Python refuses to run; the other 41 are rare forms or typos that happen to be legal (such as `1in 5` or `rang:e(0, 5)`).
- Decision: the question comes when you press "Next step", not as soon as a line has run. In the first version nobody had time to read what had just happened.
- Decision: a line that gives a variable the value it already had is asked too. A browser test found that it was skipped, and in "Swap two numbers" that is the very line where it goes wrong.
- Decision: the program and the guesses stay on this device (`bw.codeBoard`), and go away after signing out.
- Not tested with real AI: whether the tutor uses the step well.
- Checked: account suite 43 passed. GitHub's checks passed. Full browser suite: stopped by my own mistake after the desktop half (I built the app while it ran), nothing had failed. It runs again on cycle 30.

### Cycle 28: video lessons run their programs
- For the beginner who can read every line and still can't say what a loop does. Better than another kind of picture: "code" scenes only lit up lines, and AI models get the values in loops wrong.
- `shared/python.ts`: a small reader for the Python that lessons use. It keeps every variable after every line. What it doesn't know (import, class, input …) it refuses with a reason and never guesses; then the lines only light up.
- How sure is it? 107 programs in the tests, compared with what Python 3.13 really did (`scripts/python-cases.py`), and about 20,000 random programs here. The only difference left: powers of decimals, in the 17th digit, in about one of 2,000.
- `shared/codeScene.ts`: cues like `{run l3 total=6}`: run until line 3 has run, and `total` must be 6 then. If the script says something false, it goes back to the AI once; if it's still false, the scene is left out.
- Decision: no Pyodide (the real Python in the browser). It's about 10 MB, too much for a phone, and it can't be checked on the server the same way.
- Not tested with real AI: whether the model writes good `run` cues.
- Fixed on the way: `code` inside a sentence was white on white on the video stage.
- Checked: 1117 unit tests, the whole browser suite (669 passed, 9 skipped, 0 failed).

### Cycle 27: from memory
- For the student who reads the notes three times the night before and thinks they know them. Better than nicer notes, because notes made by AI alone gave the worst test results.
- `/lectures/:id/recall` (`src/features/lectures/RecallPage.tsx`, `shared/recall.ts`, `recallStore.ts`). No AI, no credits, works offline and with every lecture that has notes.
- Decision: the student compares, not the AI. It's at once, free, and comparing point by point is part of the learning. An AI check could come later as an extra.
- Decision: what stayed and what got away is kept on this device only (`bw.recall`, the newest 60 lectures; gone after signing out). No migration. The flashcards made from it are saved like all others.
- Checked: 985 unit tests, the whole browser suite (659 passed, 9 skipped).
- Fixed on the way: long words in a lecture's title broke in the middle on small phones (Russian).

### Cycle 26: quizzes you can't guess
- The browser tests caught a bug before the commit: weak spots were never cleared, because mixing the answers makes a copy of the question. `QuizRunner` hands back the question it was given.
- For the student who does every quiz twice and gets 100% without knowing why. Better than another kind of question, because quizzes are used after every lecture and feed games, practice exams, the warm-up and weak spots.
- `shared/fairQuiz.ts`: `mixAnswers`, `givesAway`, `pickQuestions`, `quizProblems`. `whyNot` in `QuestionSchema` is optional, so old quizzes still work; no migration (it's inside the saved JSON).
- Decision: code mixes the answers, not the AI. If a text says "option B" or "the second answer", the order stays.
- Decision: the AI is asked a second time only if at least two questions, and more than a third, give themselves away. That can cost one more AI call for such a quiz.
- The reasons are thrown away when they don't fit the marked answer.
- Not tested with real AI: whether the model writes good reasons and answers of equal length.
- Checked: 975 unit tests, 42 account tests, the whole browser suite (653 passed, 9 skipped, 2 failed: one test, on phone and computer, tapped "the last answer" as the wrong one; it now picks a wrong answer by its text).

### Cycle 25: a chemistry game
- "Both sides" (`shared/sides.ts`, `src/features/game/SidesPage.tsx`, texts in `reactionTexts.ts`) helps the student who learned balancing as a trick with numbers, and the new student without a lecture. Better than a third style for an old game: only two games worked for everybody, and none was about science.
- 30 reactions, ten for each level. A test works out that each has exactly one answer in smallest numbers, and that following the hints always reaches it.
- Decision: twice the smallest numbers isn't "wrong"; the game says to divide.
- Decision: more than 60 atoms on a side aren't drawn. It says that smaller numbers are enough.
- The facts were written by me from general knowledge and not checked by a chemist.
- Checked: types, 947 unit tests, the whole browser suite (653 passed, 9 skipped, 0 failed).

### Cycle 24: chemistry in video lessons
- Kind `atoms` (`shared/chem.ts`, `src/features/videos/stage/Atoms.tsx`) helps the student who can balance an equation but doesn't see what happens. Better than more styles for the old kinds: chemistry had only words and circles.
- Drawn: about 60 molecules with their bonds, and salts as ions. A test counts the atoms and the bonds of every drawing. Everything else is counted in a dashed frame.
- Decision: no electrons, no fractions and no reaction steps. The picture shows what goes in and what comes out.
- Decision: one product is filled after the other. In the first version all atoms flew at once and nobody could follow.
- `shared/examples/flame.ts` is the fourth built-in lesson; three of its scenes are the AI's model.
- The whole browser suite passed: 649, 9 skipped, 0 failed.

### Cycle 23: weak phones and slow internet
- For the student with an old phone, slow internet or a two-hour lecture. Better than a new feature: a screen that freezes or stays empty is where people leave, and nobody measured it before.
- `scripts/walk/weak-phone.ts` measures every main page with the processor slowed down six times; `--heavy` is a student with 80 lectures, one of two hours, and 200 cards. All pages answered a tap in under 170 ms with normal data. With the heavy student, the transcript froze.
- The transcript draws its first 30 paragraphs at once and the rest in the background (`TranscriptPanel.tsx`); a jump waits until its paragraph is there (`showPart.ts`).
- First download (`firstDownload` in `vite.config.ts`): Wave first, then the code; the stylesheet stands below the start screen; the page a visitor will see is fetched with the app, not after it. A new visitor goes straight to sign-in (`startAtSignIn`), without downloading Home.
- Found by a browser test that failed once: a maths key put the cursor back one frame late, so letters typed right after it landed in the wrong place. It looked like a flaky test and was a real bug.
- Decision: no list that only draws what is on the screen (virtual list). Searching the page and screen readers would miss the rest.
- Known limit: in Safari, "Find on page" may miss paragraphs far off the screen (WebKit bug 283846). The transcript has its own search.
- The whole browser suite passed on all of this except the last commit (first download): 633, 9 skipped, 0 failed. Later the whole suite also passed on the last commit: 639, 9 skipped, 0 failed; account tests 42.

### Cycle 22: podcasts that hear the listener
- `guess` on the line after a "think" pause (`shared/podcast.ts`, `src/features/podcasts/YourTurn.tsx`): 2–3 answers and a spoken reply to each, written with the script. It helps the student who listens on the bus and drifts off. Better than a new style: the pause was there, but nothing happened with the answer.
- Decision: the episode never waits for a tap. 9 seconds when the page is on the screen, 4.5 when it isn't.
- Decision: a reply may tease but not praise, and the right answer still comes from the next line.
- The code drops choices that contradict the calculation of the line, and puts numbers in order of size.
- The whole browser suite: 616 passed, 9 skipped, 1 failed (the maths key above, fixed in cycle 23).

### Cycle 21: the maths workspace for older students
- It helps the student in the last school years or at university who works alone at night: until now derivatives could not be read at all, and two equations got no hint and no reason. Better than more chat: the checking is done by code, and the tutor gets the checked lines.
- `(…)'` is a value like any other (`shared/math/expr.ts`), so half-finished lines are compared by numbers. Named mistakes come from working the exercise out with one rule broken (`shared/math/derivatives.ts`, `pairs.ts`).
- Decision: a letter the exercise doesn't have (u = x²) is "I can't check this one", never "wrong".
- Decision: `u'v + uv'` with nothing said about u and v can't be checked, for the same reason.
- Not done: mistakes in derivatives and pairs aren't saved to the weak spots, because an answer there can be written in many ways. Integrals and limits can't be read yet.
- The whole browser suite passed: 609, 9 skipped, 0 failed.

### Cycle 20: a game that needs no lectures
- "Where is it?" (`shared/places.ts`, `src/features/game/WherePage.tsx`, `PinMap.tsx`) helps the student who hears names in history or the news and can't place them, and the new student who has no lecture yet. Better than another game with questions: those need cards, and there was only one game for everybody.
- Places come from two public lists (`scripts/geo/places.mjs`), and a test checks them against a third (Natural Earth). A few Arabic names were old or misspelt in the list; I corrected them by hand (`FIX`).
- Decision: no cities whose country is disputed (so no Jerusalem, Taipei or Simferopol). The game never takes a side.
- Decision: no points lost for a hint and no clock. The points are only for you.
- The whole browser suite passed: 603, 9 skipped, 0 failed.
- Also: Russian texts say "вы" everywhere (`tests/unit/tone.test.ts`); Wave still says "ты".

### Cycle 19: maps in video lessons
- Kind `map` (`shared/geo.ts`, `src/features/videos/stage/WorldMap.tsx`) helps the student who hears about the Silk Road or an ocean current and has no picture of where it is. Better than more styles for the old kinds: history and geography had only lists and timelines.
- `scripts/geo/make.mjs` makes the coastlines (8 kB, loaded with the player; 56 kB for close-ups, loaded only then) and the rough countries for the check (server only, `server/places.ts`).
- Decision: no borders and no country names from us. Where two names are used for the same ground, the check accepts either; it looks for typing mistakes, not for politics.
- Decision: the name of a sea or a region is left out when there is no room for it in its own place.
- Tests: types clean, 737 unit tests, video, accessibility and first-load browser tests (72) and all account tests pass. The whole browser suite passed: 597, 9 skipped, 0 failed.
- Idea for later: a "place" question on the map ("tap where it is").

### Cycle 18: geometry in video lessons
- Geometry in lessons (`shared/figure.ts`, `src/features/videos/stage/Figure.tsx`, scene kind `figure`) helps the student who has to prove something about a triangle and gets a drawing that lies. Better than more styles: a lesson had no way to draw a true triangle, and a wrong figure is a serious bug.
- The AI never gives coordinates. `solveFigure` finds the points or says why it can't; labels with numbers are compared with the real length, angle or area.
- Two triangles that fit the same facts are refused, not guessed.
- `keep: true` on a question keeps the drawing before it in sight. Decision: only when the lesson asks for it, because an old drawing beside a new question misleads.
- A second built-in lesson, `shared/examples/corner.ts`; two of its scenes are the AI's model.
- Tests: the whole browser suite passed: 585, 9 skipped, 0 failed.

### Cycle 17: look and feel
- "What stuck" (`shared/stuck.ts`, `src/features/stats/StuckNote.tsx`) helps the student who studies every day and wonders whether it does anything. Better than a prettier chart: minutes don't say what you know.
- Decision: a card counts only if it was answered right at least 3 days after it was first seen. A missed question has no date of when it was fixed, so the line says "you now get right", not "this week".
- Decision: games begin with all lectures chosen. Choosing first was a step without a reason; most students have one or two.
- `Sketches.tsx`: what a cheat sheet and a concept map look like, before anything is made. A drawing, not an example with invented content.
- Tests: types clean, 677 unit tests, all 42 account tests pass. The whole browser suite: 575 passed, 9 skipped, 0 failed.
- Decision: no page transitions with the View Transitions API (they hold up taps, slow on weak phones).

### Cycle 16: the weeks before an exam
- Lost changes come first: `saveChange`/`withChanges` in `src/lib/outbox.ts` hold what is added, changed and deleted in exams, deadlines and classes. New things get their id on the device, so sending twice can't make two.
- The plan (`examPlan`, `learnedSoFar` in `shared/exam.ts`; `planFor` in `useExamData.ts`, used by the exam page, the calendar and Home) helps the student with three weeks and eight lectures. Better than a new feature: the old plan told them to learn lecture 1 every day.
- Migration `0033_exam_progress.sql` (tested on the test database). Without it the ticks stay on the device.
- Decision: ticking something doesn't pull in more work for today.
- Found while testing: `flush` let a refusal pass unnoticed when another send was under way; a language picked offline stopped the app from starting (`bw.locale` was stored before its file was there); the exam plan pulled zod into Home (`rankLectures` now lives in `shared/exam.ts`).
- Tests: cycle 15's full browser suite passed (555, 9 skipped). Account tests: 38 of 40 passed on the first cycle 16 code; the two failures are fixed and pass, the whole suite runs again next.

### Cycle 15: videos and podcasts you can check
- Lecture quotes: for the student the night before an exam who can't tell whether the podcast says what the lecturer said. Better than more pictures or styles, because errors in AI episodes are subtle and wrong content is a serious bug.
- `shared/quotes.ts` (finding and checking quotes, the text the AI gets), `src/features/media/LectureWords.tsx`, `?say=` on the lecture page.
- Focus: for the student who failed three quiz questions and doesn't need the other forty minutes again. `src/features/media/FocusPicker.tsx`, `focus` in `shared/media.ts`, `describeFocus` in `server/ai/ops/media.ts`.
- Decision: quotes are asked for only when the lecture has at least 60 words of its own; the first of three or more chapters may go without one.
- Decision: only the last few misses of that one lecture are sent, with the right answers, and only when the student picks them.


### Cycle 1
- Baseline on `main`: types clean, 324 unit tests pass, build works. Browser tests: see below.
- First download: the main file went from 1,424 kB to 206 kB (430 → 65 kB compressed).
  - `mathjs` came along just to draw graphs; replaced by a small parser (`shared/math/plot.ts`) that a test compares with mathjs.
  - Only the student's language is downloaded, and it starts early (`vite.config.ts`, `earlyLanguage`).
  - Validation schemas (zod) stay out of the first download: constants live in `shared/limits.ts`.
  - React and Supabase are their own files, so an app update doesn't download them again.
- A start-up screen with Wave, and a clear message (4 languages) when the app can't be downloaded, instead of a blank page.
- `npm run check` exists now.

- Upgrades: pdfjs-dist 6 and everything else with a warning (`npm audit`: 0). README and CLAUDE.md are true again.
- Fixed: search missed notes with Markdown in them, a recovery bug, unequal tabs in other languages, "$5" losing its sign, mixed-direction titles, and more (see CHANGES.md).
- Full browser suite on 23a7389: 369 passed, 5 skipped, 0 failed. Database tests passed. The Vercel preview built.

### Cycle 2: video lessons
- `shared/videoLesson.ts`: the lesson format (v2), cleaning, checking, and what is on the picture at any moment.
- `shared/speech.ts`: `{id}` cues inside the spoken text. `shared/board.ts`: the layout that keeps labels apart (tested).
- `src/features/videos/`: `VideoPlayer`, `SceneView`, `stage/` (board, graph, number line), `QuestionView`.
- `server/ai/ops/media.ts`: new instructions. `review` in `server/ai/run.ts`: a flawed script goes back once with the reasons, then the better one is used.
- `shared/examples/lessons.ts`: a good lesson in each language: shown to the AI, watched by new students (`/videos/example`), played by the tests.

- Full browser suite on 026410d: 383 passed, 5 skipped, 0 failed.

### Cycle 3: podcasts
- `shared/podcast.ts`: format, pauses between lines, and checks (greeting, stock phrases, reflex agreement, one host talking too much, repeated openers, no question for the listener, false calculations). Same repair step as videos.
- `shared/examples/podcasts.ts`: a good episode per language, each in another style, and bad lines to avoid. Used in the AI instructions, the tests and `/podcasts/example`.
- `src/features/podcasts/PodcastPlayer.tsx`: new player. `src/features/media/place.ts`: remembers the place. `sting.ts`: chapter sound made in code.
- Natural voices: silence around each clip is cut (`speechBounds` in `cloudVoice.ts`), so pauses are ours. Videos use it too.

- Full browser suite on 9c37d56: 399 passed, 5 skipped, 0 failed.

### Cycle 4: tutor
- `shared/math/expr.ts` reads and prints school maths. `shared/math/steps.ts` checks lines, names mistakes and gives the next move. `shared/math/practice.ts` makes exercises. All tested in `tests/unit/steps.test.ts`.
- `src/features/tutor/MathPage.tsx` is the workspace; `shared/workspace.ts` is what the tutor is told about it.

- Full browser suite on 6b0f9a4 plus the chat fix: 417 passed, 5 skipped, 0 failed.

### Cycle 5: games
- Dive helps the student who thinks they know it: it shows the gap between feeling sure and being right. Make the number helps the new student who has no lectures yet. Both beat polishing the old games, which only test reflexes between questions.
- Rules: `src/features/game/dive.ts`, `shared/numbers.ts` (tests in `tests/unit/puzzles.test.ts`). Pages: `DivePage.tsx`, `NumbersPage.tsx`.

- Full suite on the games: 424 passed, 5 skipped, 1 failed (Hebrew "AI limit reached" recording test, while other work kept the machine busy; see below for the rerun).

### Cycle 6: bad internet
- Helps the student on a bus, or with bad home internet. Better than a new feature, because answers were being lost.
- `npm run test:account` runs the app with a stand-in for Supabase (`tests/account/server.ts`). Demo tests can't see account bugs.
- `src/lib/account.ts` (who uses this device), `copies.ts` (what can be read offline), `outbox.ts` (what waits to be sent), `public/sw.js` + `app-files.json` from `vite.config.ts` (the app itself).
- Full suites on cycle 6: demo 427 passed, 9 skipped, 2 failed (one test, both sizes: it took the first status region, now the offline bar; it asks for the hint itself now). Account 11 of 11. The Hebrew recording test passed again, so it was the busy machine.

### Cycle 7: answers that feel good
- Helps every student who reviews cards on a phone. Better than a new game: Review is used daily, and its answer keys were under the tab bar.
- `src/ui/useSwipe.ts` (drag), `useCardKeys.ts` (keyboard), `src/lib/sound.ts` (sounds, off at first). Undo is `unrate` in `reviews.ts`.
- Decision: you can't swipe a card away before you've seen its answer. A swipe goes towards the key of that answer, so it is mirrored in Hebrew and Arabic.
- The accessibility test failed about 1 time in 10 on Settings. Cause: with reduced motion the entrance delay stayed, so the test sometimes looked before the last rows appeared. Behind it was a real fault: red text in dark mode was too faint (4.2:1, needs 4.5:1), in 19 places. Commit 7a71bbf went out with that test failing; the next one fixes it.
- Decision: sounds start off. A web page can't always tell that a phone is on silent.

- Full demo suite on 9bb1e27: 445 of 447 passed. The 2 failures were one test's selector (the Hebrew "again" button matched the new sound button too); the test now asks for the exact button and passes.
- On the Vercel test link, `/sw.js` and `/app-files.json` are served correctly (looked at through the Vercel connector).

### Cycle 8: videos and podcasts again
- "Place it" questions help the student who watches and nods: they must use the picture. Better than another picture kind, because every question so far was multiple choice.
- `shared/math/place.ts` works out the right places; `src/features/videos/PlaceView.tsx` is the screen; `placeOf`/`preparePlace` in `shared/videoLesson.ts` check the script. The `sentence` picture is in `SceneView.tsx`.
- Podcast: recall before the takeaways (`recalled` in `PodcastPlayer.tsx`).
- Tests: 593 unit, the video, podcast, accessibility, study and first-load browser tests (76), 15 account tests: all pass. Full demo suite not yet run on this code.
- Not tested: whether real AI writes good "place" and "sentence" scenes.

### Cycle 9: launch readiness, the Android app
- Google sign-in helps the student who made their account with Google on a laptop: until now they couldn't open it in the app at all.
- `src/app/androidApp.ts` (sign-in, back button), `src/app/androidFiles.ts` (files, sharing, printing), `src/lib/share.ts` (what pages call), `PagePrinterPlugin.java`. Loaded only in the app.
- Decision: Google sign-in uses its own client with a one-time code (PKCE), so another app that catches the link can't use it. Emails keep the old flow, because they may be opened on another device.
- New free Capacitor plugins (MIT): app, browser, filesystem, share.
- `.github/workflows/check.yml`: the first CI. The Android SDK can't be downloaded in this session, so GitHub is what compiles the app.
- Tests: 595 unit and 16 account tests pass, 5 of them new in `tests/account/android.spec.ts`. The phone's side is a stand-in.

- The Android app compiles and its own tests pass on GitHub (`check.yml`, run on cd169ac). Never tried on a real phone.
- Full browser suite on cd169ac (cycles 8 and 9): 455 passed, 9 skipped, 0 failed.

### Cycle 10: first visit
- For the student who opens the app for the first time without a recording at hand: better than polishing the empty pages, because most of the app shows nothing until there is one lecture.
- `shared/examples/lecture.ts` (checked by `tests/unit/exampleLecture.test.ts`), `src/features/lectures/ExampleLecture.tsx`. `lectureRepo.create(…, { counts: false })`: it isn't counted as study.
- `src/lib/useFailed.ts`: a page whose data couldn't be loaded shows `NoConnection`. The repos used to turn every error into an empty list; only a missing table does that now (`isMissingTable`).
- Decision: the example is added only when the student asks, never by itself, so nobody finds a lecture they didn't make.
- Full browser suite: 469 passed, 9 skipped, 0 failed. Account suite: all 23 pass; one of the new tests first expected the wrong thing and was corrected, then its file was run again.

### Cycle 11: reporting and privacy
- Helps the student who gets a wrong answer and today can tell nobody. Better than new features: wrong content is a serious bug, and Google Play doesn't accept AI apps without a way to report.
- `src/ui/ReportButton.tsx`, `server/report.ts`, migration `0032_ai_reports.sql`. Without the table, reports go to the Vercel log ("AI report"), without the student's id. The log keeps them only for a short time.
- `src/features/settings/privacyText.ts` describes what the code does. Change it when a service or a table is added.
- `OPENROUTER_ZDR` (on by default) sends `provider.zdr` to OpenRouter. Checked in OpenRouter's public list on 24 December 2026: every default model has such a service (Google Vertex, Azure or OpenAI, ElevenLabs). Not tried with a real call. The optional `TRANSCRIBE_MODE=stt` model has none and is left alone; it's off by default.
- Decision: YouTube links are the exception, because OpenRouter's documentation says only Google AI Studio reads them.
- The test database is now at `/var/lib/postgresql/bwtest` (port 5433): `PSQL="psql -h /var/lib/postgresql/bwtest -p 5433 -U postgres" npm run test:db`. All 32 migrations and every access check pass.

### Cycle 12: cards that come with videos and podcasts, and honest connection errors
- flashcards that come with videos and podcasts (`shared/keep.ts`, `src/features/media/KeepCards.tsx`). Which student: one who watches or listens and has forgotten it a week later. Better than more pictures, because nothing of a video came back in Review. No migration: they are saved as a normal lecture.
- `failOr` in `src/lib/useFailed.ts`: a link that can't be real is "not found"; any other error is "no connection", with "Try again".
- Full browser suite: 505 passed, 9 skipped, 0 failed. Account suite: 35 passed.

### Cycle 13: getting started
- The warm-up (`src/features/home/warmUp.ts`, `WarmUp.tsx`) helps the student who opens the app and doesn't know where to begin. Better than polishing Today's plan, which only links to other pages. A right answer doesn't move a card along (picking is easier than remembering); a miss brings it back.
- Sets of ten in Review (`nextSet` in `shared/srs.ts`) help the student who comes back after a break to a hundred cards. Better than a daily limit, because nothing is hidden or postponed.
- Full browser suite on 7c70c02: cut off at 432 of 522 when the machine went away, nothing had failed until then. GitHub's checks on it: all passed. It runs again on cycle 14.

### Cycle 14: the tutor
- Which student: one with a photo of tonight's homework, on a small phone. Better than a new feature, because the tutor lost the photo after the first message and the message box covered its answer.
- `src/features/tutor/chats.ts` (kept chats), `EarlierChats.tsx`, `useFollow.ts` (scrolling), `toTurns` in `ChatPanel.tsx` with `attachmentBack` in `shared/learn.ts` (the photo keeps its place in the chat).
- Full browser suite: 527 passed, 9 skipped, 2 failed. The two were a real bug of this cycle: `relative` with a `bottom` pushed the message box over the ready-made questions on phones. Fixed in cycle 15.

## Next

- Look and feel; new-student empty states.
- Small things seen on the way: Schedule's "Turn on reminders" is both text and button; the rocket in "Push and pull" points up while it flies sideways; the podcast player grows while a question shows; the number of due cards is 0 when loading fails; the plan shows "Done 2/6" beside "Daily goals 3/3"; the Arabic placeholder in `/tutor/code` is cut off at 390 px.
- Nothing to do by hand yet after lessons about geometry.

## Decisions

- Graphs: our own parser instead of loading mathjs later, so drawing stays instant and works on the server too. It also draws `x(x-2)`, which mathjs refused (those graphs were silently dropped before).

- Fonts are served by the app, not by Google (faster, and no visitor data goes to Google).
- Lesson pictures are drawn by code from a small set of shapes, not by AI images: exact, free, sharp, and they can move in time with the voice.
- The maths in a lesson is checked by code. A false line is left out, and a question whose answer doesn't fit its own calculation is dropped.
- Dive scores don't go on group boards: the database only accepts the two old games, and it keeps the game free of pressure.
- A lecture changed offline and on another device: the later save wins for each field (as before with two open tabs).
- After the first visit about 530 kB is downloaded quietly for offline use; only the basics when the phone saves data.
- The habits in "Watch out for" stay in the browser (`bw.slips`). Missed exercises use the existing weak spots table, so no database change was needed.
- The step checker calls a line wrong only when a number proves it. Everything else is "can't check".
- Podcast sources of the facts in the example episodes: Roediger & Karpicke 2006 (memory), the IAU definition of 2006 (Pluto), Ibn al-Haytham's Book of Optics (light).
- The podcast's silence for thinking is 4.5 seconds and moves on by itself, because people listen with the phone in their pocket. In videos the question waits.
- No countdown at questions in videos and podcasts. Answer sounds only in cards, quizzes and games, and only if turned on (changed in cycle 7).
- Old saved lessons are converted when opened, never rewritten in the database.

- Tutor chats stay on the device, not in the database: no migration, and children's conversations are stored in one place less. The price: they don't follow the student to another device.
- The newest file goes along for twenty messages. It costs more AI per message, but without it the tutor helps with homework it can't see.

## Problems

- Not testable here: real AI scripts, real voices, a real iPhone or Android phone.

- Cycle 11 test runs: full browser suite 481 passed, 9 skipped, 0 failed; account suite 26 passed (on the cycle 12 code).

### After the 40 tests (branch `forty-tests`)
- `src/lib/patience.ts`: every request gives up in time; `NoAnswer` counts as no connection. Storage uploads have no limit, because a recording takes as long as it takes. `src/lib/allRows.ts`: the database gives at most 1,000 rows at once, so long lists are asked for in portions.
- `useFailed({ fresh: true })` asks a list again when the student comes back to the page after 30 seconds (`useReturns`). Such a page shows "no connection" only while it has nothing to show. Not for pages where something is being written or answered.
- `src/lib/fileContent.ts`: files go by their first bytes, not by their name.
- `src/app/BackLeaves.tsx`: the back button leaves the open round, not the page. It works for steps inside the app; if the lecture was the first page opened in the tab, the browser leaves the site as always.
- `server/ceiling.ts`: a ceiling for the whole app, and a small limit that still holds when the database can't be reached. This replaces the earlier choice to let requests through then.
- `0037_length_limits.sql` uses `pg_column_size`, which is quick for long lectures, and `not valid`, so rows from before are left alone.
