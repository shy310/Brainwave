# Redesign: where it stands

Branch `redesign`, made from `nonstop-upgrade` (3564e8f). Never push or merge to `main`. The nonstop cycles are stopped.
A new session: read this file, then DESIGN.md, and go on from "Next".

## Now
- **Step 1: three designs** at `/design/1`, `/design/2`, `/design/3` (code in `src/design/`, temporary). Then stop and wait for Shy's choice.

## Next
1. Shy picks a design (or a mix) and says yes or no to the improved Wave.
2. Step 2 of the request: rules in DESIGN.md, shared parts, every page, delete `/design` and the old styles.

## Decisions
- `/design/...` needs no account, uses real content (the example lecture, the real games) and the app's own texts where there are any.
- Each design is its own download, so the app's first download does not grow.
- "Before" pictures: made with `npx tsx scripts/walk/walk.ts <folder> <student …>` on the last build of `nonstop-upgrade` (77 pages; phone and laptop, English and Hebrew, light and dark). A small set is in `docs/redesign/before/`.

## Higgsfield credits (limit 50 in total, never buy)
| When | What | Credits | Total |
|---|---|---|---|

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
