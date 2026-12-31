# Redesign: where it stands

Branch `testers-fixes`, made from `main` (31 December 2026). Never push or merge to `main`. The nonstop cycles are stopped.
A new session: read this file, then DESIGN.md, and go on from "Next".

## Now
- **What the AI testers found** (31 December 2026): 20 fixes on this branch, with tests in `tests/e2e/testers.spec.ts`, `tests/e2e/large-text.spec.ts` or `tests/unit`. A report on 40 everyday tests went to Shy directly (this repository is public); nothing from its plan is built before Shy says go.
- **Design 6: the whole app again** (live since the end of December 2026), asked for by Shy with Mobbin and open-ui as help. The white sheet on the pale ground, five places, a colour for every tool, covers, studying on the whole screen, the answer sheet. Rules: DESIGN.md. Where it came from: INSPIRATION.md. It waits in its own pull request; the live site still has design 5.
- **Design 5** was live before it. Shy said "Do the whole app" on 25 December 2026. Every page is done, the old styles, unused pictures, old fonts and all `/design` pages are deleted. Rules: DESIGN.md. For Shy: FOR-SHY.md.
- https://github.com/shy310/Brainwave/pull/109 is merged and live since 25 December 2026. Later work goes on this branch again; only Shy decides when it goes live.
- **Children under 13** (pull request 110, live, with its database part): `0036_children.sql`, `server/children.ts`, `src/features/auth/AgeGate.tsx`, `src/features/parent/`. What Shy has to do first stands at the end of FOR-SHY.md.
- Shy's corrections of Wave always win: "dont make him human!", "he doesnt need to have pupils!", "no mouth!", "he doesnt have hands!".

## How it is made
- `src/styles.css`: all colours, sizes and speeds. `src/ui/`: buttons, lists, windows, players. `src/app/`: the sheet and the menu (at the side on a computer, at the bottom on a phone).
- `src/wave/`: the one Wave. `shape.ts` numbers in, drawing out. `actor.ts` springs, jumps, what he carries. `director.ts` every moment as a small script that can be stopped at any time. `lines.ts` what he says, in four languages. `bus.ts` `tellWave(...)`. `WaveLayer.tsx` the one layer he lives in; it never takes a click. `Here.tsx` a place for him on a box, `Still.tsx` a picture of him for full-screen windows.
- Things he may stand on carry `data-wave="name"`. He is a separate download of about 20 kB, fetched after the page. Away he costs almost nothing, asleep he moves in slow steps.
- `src/features/game/scenes/`: the drawings of the games. They were part of design 4 and got the new colours.
- `src/app/Wave.tsx` tells him about work that goes on anywhere (uploads, notes being made, no internet). Quizzes, the tutor, the recorder and the end screens tell him themselves.

## What was tried before
Designs 1 to 3 (too minimalistic, Wave like a sticker), design 4 (Pi and Sprout, a peach world: wrong). All removed; they are in the git history. Design 5 became the app.

## Higgsfield credits (limit 120 in total, never buy)
| When | What | Credits | Total |
|---|---|---|---|
| 25 Dec 2026 | Improved Wave, two tries (2k, 1.5 credits each) | 3 | 3 |
| 25 Dec 2026 | Pi, first try: looked like an elephant, thrown away (job 5e014887) | 1.5 | 4.5 |
| 25 Dec 2026 | Sprout, accepted (job dbcb47a5) | 1.5 | 6 |
| 25 Dec 2026 | Pi, second try, accepted (job c0e5dae3) | 1.5 | 7.5 |
| 25 Dec 2026 | Sheet to plan Wave's poses (job c7b84d4a). It drew fingers, pupils, eyebrows and a mouth; none of that is used | 1.5 | 9 |
