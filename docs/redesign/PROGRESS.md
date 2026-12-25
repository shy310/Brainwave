# Redesign: where it stands

Branch `redesign`, made from `nonstop-upgrade` (3564e8f). Never push or merge to `main`. The nonstop cycles are stopped.
A new session: read this file, then DESIGN.md, and go on from "Next".

## Now
- Designs 1 to 3 were shown on 25 December 2026. Shy: "much less AI-made, but too minimalistic", and Wave looked like a sticker added later.
- **Design 4, Wave's world, is built** at `/design/4` (code in `src/design/four/`, rules in DESIGN.md, research in INSPIRATION.md, pictures and film in `docs/redesign/design4/`). Home, a lecture and games; phone, tablet and computer; English and Hebrew; light and dark. Draft pull request: https://github.com/shy310/Brainwave/pull/109
- **Waiting for Shy's answer.** Don't start step 2 before it.

## Next
1. Shy says yes, or what to change.
2. Then alone, without questions: the shared parts, every page (list in Shy's request: quizzes, recording, tutor, videos, podcasts, exams, calendar, groups, settings, sign-in, first visit, all empty and error pages), the other friends, then delete the old styles and `/design`, and write FOR-SHY.md.

## How design 4 is made
- `Cast.tsx`: Wave, Pi and Sprout as parts that move (body, eyes, spark, leaf, head), six moods. The shapes are in `castPaths.ts`, traced from the Higgsfield pictures.
- `Scenes.tsx`: a moving scene for each of the 22 games. `Covers.tsx`: the three lecture covers and the landscape. `Four.tsx`: the pages. Nothing moves off screen or when a student prefers less movement.
- The app's real subjects are maths, science, geography, history, coding and economics. Languages exist only as word lists. So there will be seven friends.
- "Your week" uses example numbers; the real app already stores minutes, cards and lectures for each day (`shared/activity.ts`).

## Decisions
- `/design/...` needs no account, uses real content (the example lecture, the real games) and the app's own texts where there are any.
- Each design is its own download, so the app's first download does not grow.
- **1, clean and calm:** the app as a well-set book. No boxes and almost no icons; the home page is one sentence; one yellow marker shows what matters now; key terms stand in the margin. Fonts: Frank Ruhl Libre, Assistant.
- **2, bold and playful:** a wall of posters. Every part of the app has its own colour, the menu is a row of coloured tabs, letters and numbers are the pictures, a big Wave on the home page. Fonts: Karantina, Anton (digits only: Karantina's 8 looks like a 0), Assistant.
- **3, smooth like an Apple app:** a shelf of books and a pile of cards that turn and can be thrown off the pile. Book covers bring the colour. Font: Google Sans.
- Fonts come from `@fontsource` and are all OFL-1.1 (free to use). Only Google Sans covers all four languages. Design 1 still needs Russian (Literata) and Arabic (Noto Naskh); design 2 needs Russian (Oswald) and Arabic (Lalezar).
- `/design` is only in English and Hebrew, as asked. `tests/e2e/design.spec.ts` checks it and goes away with it.
- The names, the exam and the number of cards on the home pages are examples, not a real student.
- The improved Wave (`src/design/NewWave.tsx`): drawn as three clean shapes, traced from the second Higgsfield picture; shine and texture taken out, new eyes. References: the current Wave from the live site.
- "Before" pictures: made with `npx tsx scripts/walk/walk.ts <folder> <student …>` on the last build of `nonstop-upgrade` (77 pages; phone and laptop, English and Hebrew, light and dark). A small set is in `docs/redesign/before/`.

## Higgsfield credits (limit 120 in total, never buy)
| When | What | Credits | Total |
|---|---|---|---|
| 25 Dec 2026 | Improved Wave, two tries (2k, 1.5 credits each) | 3 | 3 |
| 25 Dec 2026 | Pi, first try: looked like an elephant, thrown away (job 5e014887) | 1.5 | 4.5 |
| 25 Dec 2026 | Sprout, accepted (job dbcb47a5) | 1.5 | 6 |
| 25 Dec 2026 | Pi, second try, accepted (job c0e5dae3) | 1.5 | 7.5 |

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
