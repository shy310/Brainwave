# Redesign: where it stands

Branch `redesign`, made from `nonstop-upgrade` (3564e8f). Never push or merge to `main`. The nonstop cycles are stopped.
A new session: read this file, then DESIGN.md, and go on from "Next".

## Now
- **Step 1 is done: three designs** at `/design/1`, `/design/2`, `/design/3` (code in `src/design/`, temporary; `/design` also shows the current and the improved Wave). Pictures side by side: `docs/redesign/designs/`. Draft pull request: https://github.com/shy310/Brainwave/pull/109
- **Waiting for Shy's choice.** Don't start step 2 before it.

## Next
1. Shy picks a design (or a mix) and says yes or no to the improved Wave.
2. Step 2 of the request: rules in DESIGN.md, shared parts, every page, delete `/design` and the old styles.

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

## Higgsfield credits (limit 50 in total, never buy)
| When | What | Credits | Total |
|---|---|---|---|
| 25 Dec 2026 | Improved Wave, two tries (2k, 1.5 credits each) | 3 | 3 |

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
