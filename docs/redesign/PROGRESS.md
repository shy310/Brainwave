# Redesign: where it stands

Branch `redesign`, made from `nonstop-upgrade` (3564e8f). Never push or merge to `main`. The nonstop cycles are stopped.
A new session: read this file, then DESIGN.md, and go on from "Next".

## Now
- Designs 1 to 3 (25 December 2026). Shy: "much less AI-made, but too minimalistic", Wave like a sticker.
- Design 4, Wave's world. Shy: not right. Pi and Sprout look weird, it looks like a children's game, it isn't in Wave's colours, and Wave isn't alive. **Removed**, except the 22 game drawings, which are in the new colours in `src/design/five/Scenes.tsx`.
- **Design 5, a real study app with a living Wave, is built** at `/design/5`: home, lecture, quiz, and a page with a button for every moment of Wave. Rules in DESIGN.md, research in INSPIRATION.md (third round), pictures and films in `docs/redesign/design5/`. Draft pull request: https://github.com/shy310/Brainwave/pull/109
- While it was being built Shy wrote: "dont make him human!", "he doesnt need to have pupils!", "no mouth!", "he doesnt have hands!". All four are done, and they win over the first message, which still allowed a mouth and small arms.
- **Waiting for Shy's answer.** Don't start step 2 before it.

## Next
1. Shy says yes, or what to change.
2. Then alone, without questions: the shared parts, every other page, real events for Wave, then delete the old styles, the unused pictures and all `/design` pages, and write FOR-SHY.md.

## How design 5 is made
- `src/wave/` stays after `/design` is gone. `shape.ts` numbers in, drawing out. `actor.ts` springs, jumps, what he carries. `director.ts` every moment as a small script that can be stopped at any time. `lines.ts` what he says, in four languages. `bus.ts` `tellWave(...)`. `WaveLayer.tsx` the one layer he lives in; it never takes a click.
- Things he may stand on carry `data-wave="name"`. If such a thing is replaced, he stays when the new one is at the same height, otherwise he leaves.
- He is a separate download of about 20 kB, fetched after the page. The page works without him.
- `src/design/five/`: the pages. Nothing is sent, recorded or asked for real: the upload, the recording and the tutor's answers are played.

## Not done yet (step 2)
- Wave gets his news only on the design pages. In the real app he must be told by the real upload, recording, quizzes, tutor, connection and "back after some days".
- The pages are in English and Hebrew only; Wave's lines are in all four languages.
- The example lecture, the exam and the numbers are examples, not a real student.

## Decisions
- `/design/...` needs no account, uses real content (the example lecture, the real games) and the app's own texts where there are any.
- Each design is its own download, so the app's first download does not grow.
- **1, clean and calm:** the app as a well-set book. No boxes and almost no icons; the home page is one sentence; one yellow marker shows what matters now; key terms stand in the margin. Fonts: Frank Ruhl Libre, Assistant.
- **2, bold and playful:** a wall of posters. Every part of the app has its own colour, the menu is a row of coloured tabs, letters and numbers are the pictures, a big Wave on the home page. Fonts: Karantina, Anton (digits only: Karantina's 8 looks like a 0), Assistant.
- **3, smooth like an Apple app:** a shelf of books and a pile of cards that turn and can be thrown off the pile. Book covers bring the colour. Font: Google Sans.
- Fonts come from `@fontsource` and are all OFL-1.1 (free to use). Only Google Sans covers all four languages. Design 1 still needs Russian (Literata) and Arabic (Noto Naskh); design 2 needs Russian (Oswald) and Arabic (Lalezar).
- `/design` is only in English and Hebrew, as asked. `tests/e2e/design.spec.ts` checks it and goes away with it.
- The names, the exam and the number of cards on the home pages are examples, not a real student.
- The improved Wave of designs 1 to 3 (`src/design/NewWave.tsx`): drawn as three clean shapes, traced from the second Higgsfield picture; shine and texture taken out, new eyes. References: the current Wave from the live site.
- "Before" pictures: made with `npx tsx scripts/walk/walk.ts <folder> <student …>` on the last build of `nonstop-upgrade` (77 pages; phone and laptop, English and Hebrew, light and dark). A small set is in `docs/redesign/before/`.

## Higgsfield credits (limit 120 in total, never buy)
| When | What | Credits | Total |
|---|---|---|---|
| 25 Dec 2026 | Improved Wave, two tries (2k, 1.5 credits each) | 3 | 3 |
| 25 Dec 2026 | Pi, first try: looked like an elephant, thrown away (job 5e014887) | 1.5 | 4.5 |
| 25 Dec 2026 | Sprout, accepted (job dbcb47a5) | 1.5 | 6 |
| 25 Dec 2026 | Pi, second try, accepted (job c0e5dae3) | 1.5 | 7.5 |
| 25 Dec 2026 | Sheet to plan Wave's poses (job c7b84d4a). It drew fingers, pupils, eyebrows and a mouth; none of that is used | 1.5 | 9 |

## What makes the app look AI-made
From Shy:
1. Every page starts the same way: a white card with a title, one sentence, an icon in a pale circle and a tiny Wave.
2. Everything is a floating rounded box: the menu, the tips, the buttons, even boxes inside boxes.
3. Pale blobs, blue gradients, sparkles and tilted cards as decoration without meaning.
4. Wave up to three times on one screen, so he isn't special.
5. Thin round titles, and everything has the same weight and softness, so nothing stands out.

Found by looking at the pages:
6. The top bar carries seven round things (logo, streak, grid, light/dark, timer, language, account) on every page, and none of them is what the student came for.
7. Icons do the work of words: four "tool" icons in coloured squares on Lectures, three on the tutor, one on every settings row. The colour says nothing about the content.
8. Everything is a pill: buttons, filters, tabs, tags, examples, dates. What can be pressed and what is only a label look the same.
9. A lecture opens with a blue box of tags, then a tab box, then four pills, then a white box with a tip; the notes themselves start below the first screen.
10. Every heading is followed by a sentence that explains the page again.
11. Pages that do different jobs (exams, groups, word lists, weak spots, calendar) have the same skeleton.
12. The floating menu and the round "+" cover the text behind them, on every page.
13. Two-colour icons, filled icons, 3D-looking keys and drawn pictures are mixed on one screen.
14. Everything is the same pale blue: page, boxes, buttons, pictures, Wave. Blue is the background, the brand, the button and the decoration at once.
15. Centred little stacks (icon, title, sentence, button) in the middle of a box for every empty place.
16. On a laptop the phone layout is stretched: one middle column with a floating menu on the left and Wave's box on the right.
17. Example prompts with a spark icon ("How do black holes form?"), the most copied AI pattern there is.
