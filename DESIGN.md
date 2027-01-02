---
name: BrainWave
description: My material goes in; notes, quizzes, flashcards and podcasts come out. A study app with a living Wave.
colors:
  primary: "#0064e6"
  link: "#0058cc"
  navy-ink: "#0b2559"
  ground: "#e3eefe"
  page: "#ffffff"
  quiet: "#edf5ff"
  line: "#d3e2f7"
  muted-ink: "#4a6190"
  yellow: "#febf46"
  right: "#0b7a4b"
  wrong: "#c12a4a"
  night-page: "#0b2559"
  night-surface: "#12326f"
  night-navy: "#06163a"
typography:
  fontFamily: "Rubik Variable, Rubik, system-ui, sans-serif"
rounded:
  control: "12px"
  card: "20px"
---

# A study app with a living Wave

The rules for every page: design 6 (end of December 2026, "a full redesign of the whole app"), built on design 5 and on what Shy said about Wave. What it took from other apps, with links, is in `docs/redesign/INSPIRATION.md`. Tokens are in `src/styles.css` (`@theme`).

**Two tests.** Cover the name and Wave: it must still be clearly a study app. Take away sound and text: you must still see what Wave feels and wants.

## What a page is for
My material goes in; notes, quizzes, flashcards and podcasts come out.

**Five places, one word each:** Home, Library (my material), Practice (what makes it stick), Ask Wave, Explore (something new). Every tool lives on the page of one place, never in a list of its own, and the menu always shows which place you are in (`src/app/nav.tsx`). On a phone the bar has four of them around the blue "New"; Ask Wave is in the line on top.

- **Home**: the next thing to do is the one big blue card; beside it, adding something; then today and my newest material as covers.
- **Library**: covers in a grid, folders as a row of pills.
- **Practice** and **Explore**: every tool as a tile, each in its own colour, under what it is for.
- **Lecture**: notes first, the tools beside them (on a phone in the bar at the bottom), each with its own sign and colour.
- **Quiz, flashcards, review**: studying takes the whole screen. See "While studying".
- **Games** are a break. They come last and never lead.

## Colour
Wave's colours carry the app: his blues, navy, white, and yellow only for what is finished or matters now. The tools have five colours of their own.

| | Light | Dark | For |
|---|---|---|---|
| Ground (`bg-ground`) | `#e3eefe` | `#081c48` | Behind the sheet: the menu's side, and everything while studying |
| Sheet and page (`bg-surface`, `bg-bg`) | `#ffffff` | `#12326f`, `#0b2559` | What you read and work on. Dark is navy, never black |
| Quiet card (`bg-surface-2`) | `#edf5ff` | `#143675` | Lists, rows, settings |
| Text | `#0b2559`, `#4a6190` | `#edf4ff`, `#a9c0ea` | |
| Blue | `#0064e6` | `#0a69ea` | The next thing to do, and the flashcard |
| Yellow | `#febf46` | same | Finished, solid, or a key term. Never decoration, never a background |
| Right | `#0b7a4b` with ✓ | `#6fe0aa` | Always colour and symbol |
| Wrong | `#c12a4a` with ✕ | `#ff9db0` | Always colour and symbol |
| Navy | `#0b2559` | `#06163a` | Drawings, graphs and players |

**The tools' colours** (`HUES` and `TOOL_META` in `src/ui/tools.ts`): blue, teal, grape, rose, mint. Only the small square sign carries it (`bg-*-deep`); what the sign stands on is always the same pale blue (`bg-surface-2`). A tool's sign has the same colour everywhere: on its tile, on its page, on a lecture. **Colour comes last:** a screen must be clear in black and white first. These colours mean a tool and nothing else: right and wrong keep their own colours with a symbol.

In code: `text-link` for links, `accent-400` for the yellow, `bg-navy` for navy (never `bg-brand-950`). Wave himself is `#007efd` with `#003ef0` for his shade.

## Letters
**Rubik** for all four languages, served by the app itself (`@fontsource-variable/rubik`, OFL), never from Google.

| | Size | |
|---|---|---|
| Page title | 28 px (`text-title`) | 800, tight. One line on a phone of 375 px in all four languages: too long means rewrite it |
| Section title | 20 px (`text-xl`) | 800, tight. 32 px above it, 12 px below |
| Reading | 17 to 18 px, line height about 1.68 | At most 680 px wide |
| Text | 16 px | |
| Small | 15 px (`text-sm`), 13.5 px (`text-xs`) | Never smaller |

Inside a lecture's notes the headings follow the reading size the student chose, and the start page has a larger title from 640 px wide. A student's own title may take more lines.

## Shapes
- **Room:** 4, 8, 12, 16, 24 or 32 px, nothing in between. Above 32 only what a thing needs to work (a bar it must not go under).
- **The sheet.** The app is one white sheet (20 px corners) on the pale ground; the menu lies on the ground beside it. Pages outside the app (start, sign-up, privacy, a parent's page) stand on the same sheet (`src/ui/Paper.tsx`).
- **A tool's page** opens on a card with its sign, its name, and what you can do there (`ToolHero` with `back`). The five places, a lecture, a game and settings have no band: words on the page.
- **Lists:** things you open are cards with a little room between them (`className="cards"`). Rows that belong together lie on one card (`className="rows"`, `ListSection`), or straight on the page (`className="lines"`). Thin lines appear by themselves from five rows on, and start where the words start (`[--from:2.25rem]`); fewer rows have only room. Never draw a line by hand. What stands on a card is one step lighter than the card.
- **A section** starts with its heading and room, without a line.
- **One card** (`className="card"`): 20 px corners, 16 px inside (24 px from 640 px wide), pale blue, no edge, no shadow. While studying the ground is pale, so the card is white.
- **Long names** take two lines and then "…" (`line-clamp-2 [overflow-wrap:anywhere]`), never one cut line. Try them with 40 letters (`tests/e2e/by-hand.spec.ts`).
- **Covers:** each piece of material has a drawn cover, made from its own id and kind (`src/features/lectures/Cover.tsx`), so it is recognised again.
- **Navy board:** drawings, graphs and players (`rounded-[var(--radius-card)] bg-navy`, white text).
- Corners: 12 px on buttons and fields, 20 px on cards, pictures and boards. Only real circles are round.
- No blur, no glow, no gradient, no shadow on the page. Only windows and menus that float have one.
- Everything you press is at least 44 px high.
- **What opens from a button stands at that button** (`src/ui/Pop.tsx`): below it, or above it where there is no room, edges in line, whole inside the screen, mirrored in Hebrew and Arabic. Beside the narrow menu of a lecture it stands next to it. Never place one by hand.
- Text sizes are in rem, so they follow the size a student sets on the phone. For text at 150% to 200% there is the variant `big:`: one column, whole words, nothing cut (`tests/e2e/large-text.spec.ts`).

## Placement
Nothing may look as if it was just put there. Where a thing stands has a reason that can be seen. `tests/e2e/placement.spec.ts` measures most of this, in four languages, on a phone and a computer.

- **One column, two straight edges.** What is on a page starts at its start edge; what is wide ends at its end edge. The tools' pages are all 768 px wide (`max-w-3xl`), so nothing jumps from one page to the next.
- **What stands together is equal.** Two buttons side by side are two halves of the line, in a group `className="even"`: of three, the first has the whole line on a phone. Cards in one line are one height.
- **None alone in the last line.** Three tiles on a phone: two, and one across (`Tile wide="phone"`). On a computer three in a line, or four.
- **The same things at the same height:** the names of tiles in a line start together, and the bars of a row of lectures lie on one line.
- **A sign stands beside the first line** of what it belongs to, and the words under it start at the edge of the card, not somewhere under the sign.
- **The one thing to do fills the line on a phone.** Small things for a page (edit, delete) stand in the line of the way back, at the end.
- **Nearer is together:** the room between groups is at least twice the room inside one.
- **Centred** only empty pages, success and a message that is alone; then everything of it is centred, its button too.
- **Hebrew and Arabic** are the exact mirror. A name in another language reads in its own direction but stands at the side of the page.

## It must not look made by a machine
Tools that draw pages come out alike because they choose what is most usual ([Anthropic on this](https://claude.com/blog/improving-frontend-design-through-skills)). What helps, and how it is done here:

| Gives it away | Here |
|---|---|
| A usual font, purple gradients, glow | Rubik, Wave's blue, flat colours |
| Everything in the same card, in threes | Each page has its own shape; cards only for what opens |
| Things placed one by one | The rules of Placement, measured |
| Movement everywhere | One small movement, as the answer to a click |
| Invented numbers, names, praise | Real content, or `[NEED: …]` |
| Judged from the code | Look at real pages: 320 px, 375 px and a computer, four languages, names of 40 letters, without colours |

**To ask for a new screen:** say who it is for and the one thing they came to do; name a page of BrainWave that it should be like, and what must be different; ask for the words first and the places second; then look at a picture of it and take away everything that is not missed.

## Buttons
One blue button on a screen: the next thing to do. The others are quiet (`bg-surface-2`, `hover:bg-line`) or plain blue text. A chosen filter is ink on the page (`bg-fg text-bg`); a chosen answer has a blue edge.

- **One or two words** on a button, tab or chip. What it is about stands in the heading above it.
- **Pressed:** everything you can press turns 80% clear at once (the rule is in `styles.css`, so nothing has to ask for it); main buttons (`press`) also go down 2 px.
- **While typing on a phone** (`src/app/keyboard.ts`) the main button stands right above the keyboard and the field stays in sight. Mark the button, or the row it is in, with `data-main`; a window's footer has it already.

## Icons
Phosphor through `@/ui/icons`: bold, 16, 20 or 24 px. Filled only for what is chosen or on (the open tab, a marked star). A tool's sign is its icon in white on a square of its own colour: on its tile, on its page and on a lecture, nowhere else. Other icons are one colour with nothing behind them. If the word is enough, no icon.

## Pages have their own shape
A page to read, a game, a list and a form don't look the same; only the tools' own pages share the card at the top. Never that card and Wave side by side. Every page has one clear main thing.

- **Pictures:** the 22 free games have a drawing each (`src/features/game/scenes`); four of them move, the lists don't. Subject drawings are only on covers. No photos.
- **Progress:** a bar 10 to 12 px high. Yellow is done, blue is now, the line colour is still to come.
- **Podcast voices** are two speech bubbles, not faces.

## While studying
A quiz, flashcards and today's review take the whole screen: the menu goes, the ground turns pale, and only this stays: the way out (✕), how far you are, and one card. `useStudying` in `src/app/chrome.ts`; the round is marked `data-round`, and anything beside it that must stay is marked `data-stay`.

**The answer sheet** (`src/features/learn/AnswerDock.tsx`), made after two recordings in open-ui:
- *What starts it:* checking an answer.
- *What stays still:* the question, the choices, the progress, and above all the button. "Check" becomes "Next" in the same place, so the thumb never has to look for it.
- *How it comes:* the sheet rises from behind the button in 280 ms, fast first and soft at the end. "Explain more" makes the same sheet grow to the top (420 ms) while the old words fade; it is not a new window.
- *How it goes:* in 140 ms, and the next question is already there. Nobody waits for a movement.
- By touch it can be pulled up and down; with the keyboard Enter goes on, Escape makes it small again; with "less movement" it only fades.

**Flashcards** (`src/features/lectures/CardRound.tsx`): the first turn of a card starts the round. The card is as big as fits, the answer keys are always at the bottom.

**The back button** leaves the round first and the page second (`BackLeaves`). Something that would be lost asks before it goes (`AskBeforeLeaving`). The letters in front of answers are those of the language (`optionLetter`).

## Movement
`--dur-press` 140 ms, `--dur-hover` 200 ms, `--dur-enter` 320 ms, `--ease-out` for almost everything. Only transform and opacity. A button goes down 2 px and comes back; a page settles in once; nothing lifts, tilts or grows under the pointer. With "less movement" things only fade.

**The menu answers a click:** the key goes down 2 px, the white mark slides to the place you chose, and its sign plays its own small movement, once, for less than a second (`src/app/Sign.tsx`, "sign-" in `src/styles.css`): the door of Home opens, the leaning book of Library stands up and falls back, the bar of Practice is lifted, Ask Wave types three dots, the needle of Explore finds north; New, search, focus, light/dark, language and the logo's drop have theirs. A new key in the menu gets its own too. Only on a click, never under the pointer, and it ends exactly as the usual sign. With "less movement" the mark is simply there and no sign moves.

**So does every other sign** (`src/app/signs.ts`, "the signs of the whole app" in `src/styles.css`): the sign in a button, link, tab or row that is clicked does what it stands for. The lid of the bin opens, the book opens, the bell rings, the clapperboard claps, the pencil writes, the gear turns. A tool's sign goes on moving on the page it opens. The same rules: once per click, under a second, ends as it began, never under the pointer or by itself, one click is one sign, nothing with "less movement". A new icon gets one line in `styles.css`; if only a part of it moves, also one in `CUTS`. Arrows that only open and close (carets) stay still.

**Other things move when it says something** ("What else answers" in `src/styles.css`). Each has its reason:

| What | How | Says |
|---|---|---|
| A list that changes: sorted, filtered, one added or gone | The others glide to their new place, a new one grows into the gap (`GlideList` instead of `<ul>`) | where it went |
| Next month, another day | Comes from the side it lies on (`useSlide`) | before or after |
| A bar, a ring, the columns of the week | Fill once when they come, and go on from where they were (`grows`, `grows-up`, `ring-fills`) | how far |
| A tick | Is drawn; a line is drawn through what is done (`DrawCheck`, `strike`; every `input[type=checkbox]` has it) | done |
| The cards that are due | Are dealt out from under the first one | there are more |
| A lecture's cover | Its pages spread while it is pressed | this one |
| A question to Wave | Comes up from the field it was written in | sent |
| What opens in place, the lines of a menu | Come out from under their heading, one after the other | belongs to it |
| Light and dark | The new light flows over the page from the button (`ThemeProvider.tsx`) | you did that |

Before adding one: what does it say? If nothing, leave it out. Never for waiting, never in a loop, never while someone reads or answers, and nothing has to wait for it.

## Wave
**Who he is:** curious, a bit cheeky, very proud of the student, sometimes clumsy. Never mean, never pushy, no guilt.

**What he is:** water. A drop with a curl, two white eyes and a yellow spark. Shy's words: "dont make him human", "he doesnt need to have pupils", "no mouth", "he doesnt have hands". So: no mouth, pupils, eyebrows, arms, hands or legs, and no human poses. This is stronger than the first message, which still allowed small arms and a mouth.

**What he does it with instead:**
- **His body** catches, carries (on top of his head), pushes, gets flat, gets tall, peeks and leans.
- **His spark** leaves him for a moment to write on the page, to run along a line of text, to draw in the air, to be played with. It always comes back.
- **His curl** greets, looks over the edge first, and droops when he sleeps.
- **His eyes** move first, then the body. Feelings are eyes, body, curl and spark.

**How he moves:** every number is on a spring, so nothing starts or stops suddenly and anything can be interrupted. He leans before he moves, stretches in the air, gets flat when he lands, and settles. Small things in between (blinking, looking around, a tickle) come at uneven times.

**When he comes:** with a reason. He does something, and leaves.

| News from the page | What he does |
|---|---|
| Upload | Jumps for the file, is squashed by it, carries it in on his head, writes on it, and tosses the finished notes into their row |
| Recording | Headphones fall on his head; the spark writes when someone speaks and waits when it's quiet |
| Question | Looks over the edge of the card |
| Right | Jumps; higher and wilder with several in a row |
| Wrong | Thinks along, comes down to the explanation, and his spark runs along it |
| Stuck for 18 s | Pushes a hint in from the side. It opens only if the student wants it |
| Asking | Listens, thinks, and explains by getting big and small and drawing with his spark |
| Finished | One of four parties; all four before one comes back |
| Back after days | Jumps out, glad |
| Nothing happens | Plays with his spark, yawns, falls asleep; wakes when the student moves |
| Touched | One of five answers, never the same twice in a row |
| Error, no internet | Pushes the plug in with his side; it jumps out again until the page works |

**Manners:** he never lies on words the student is reading, never takes a click, and there is never more than one of him. While the student reads he is gone. A line is under 48 letters, funny or useful, and not said again soon. Settings: lively, calm, off. With "less movement" he changes his pose and stays where he is. Every page works the same without him.

**Where he is in the app:** on the edge of Home's big blue card, a question or an end screen; beside the recording; on the tray while notes are being made; at an error or an empty page. In full-screen windows, and inside a game's drawing, he is a still picture (`WaveStill`), so the living one is away. Settings → Appearance has lively, calm and off, and shows every feeling.

**In code:** `src/wave/`. A page says what happened with `tellWave({ is: 'right', inARow: 2 })` and marks the things he may stand on with `data-wave="card"`. `shape.ts` draws him, `actor.ts` moves him, `director.ts` decides, `lines.ts` has what he says. No page animates him itself. `<WaveHere />` as the first thing in a box makes room for him on its edge. `room.ts` finds a place for his speech bubble that hides no words and no buttons; if there is none, he says nothing.

## Words and people
- Kind and short. A mistake is part of learning. No streak pressure, countdowns or guilt.
- Right and wrong always have a colour **and** a symbol.
- **Dates** the way people say them: Today, Yesterday, Tuesday, then 23 Dec (`sayDay`, `sayTime` in `src/lib/day.ts`). A full date only where days are compared (a syllabus, the calendar) or on paper.
- No invented students, ratings or numbers. No capitals-only labels, no emoji as icons.
- WCAG 2.2 AA, keyboard and screen readers, English, Hebrew, Arabic and Russian, right-to-left, light and dark.
- **The phone's bar with the clock** has the colour of the page under it, light and dark; `src/app/statusBar.ts` reads it from the page.
- **Settings:** groups of a few rows; signing out and deleting alone at the bottom.
- A page file loads on its own; the first download stays under 290 kB (`tests/e2e/first-load.spec.ts`).

## Not allowed
Other mascots or faces. Hills, waves or scenes behind the content. Pale blobs, sparkles, gradients, tilted cards, heavy black lines, a tool in two colours, a colour that means nothing, a second blue button that shouts, a Wave who only sits there.
