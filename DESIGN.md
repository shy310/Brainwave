---
name: BrainWave
description: My material goes in; notes, quizzes, flashcards and podcasts come out. A study app with a living Wave.
colors:
  primary: "#0064e6"
  link: "#0058cc"
  navy-ink: "#0b2559"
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
  board: "18px"
  box: "20px"
---

# A study app with a living Wave

The rules for every page, from Shy's message of 25 December 2026 and what they corrected while it was being built. Tokens are in `src/styles.css` (`@theme`).

**Two tests.** Cover the name and Wave: it must still be clearly a study app. Take away sound and text: you must still see what Wave feels and wants.

## What a page is for
My material goes in; notes, quizzes, flashcards and podcasts come out.
- **Home**, in this order: add something (record, file, link, question); today (cards, next exam, go on); my material by subject, with progress. On a laptop all three without scrolling, on a phone the first two. The first card can be answered right there: one tap and you are studying.
- **Lecture**: contents, notes, tools. On a phone the notes first, and the tools in the bar at the bottom, always one tap away.
- **Quiz**: one question, a clear answer, a kind reason, progress. A wrong one comes back at the end.
- **Games** are a break. They come last and never lead.
- A recording looks like a recording, a video like a video, a document like a page, a folder like a folder.

## Colour
Taken from Wave: his blues, navy, white, and yellow only for what is finished or matters now.

| | Light | Dark | For |
|---|---|---|---|
| Page | `#ffffff`, `#edf5ff` | `#0b2559`, `#12326f` | Pages and quiet areas. Dark is navy, never black |
| Navy | `#0b2559` | `#06163a` | The menu, the "add" band, asking Wave. This is what gives the pages their strong light and dark |
| Text | `#0b2559`, `#4a6190` | `#edf4ff`, `#a9c0ea` | |
| Blue | `#0064e6` | `#0a69ea` | The next thing to do, and the flashcard |
| Yellow | `#febf46` | same | Finished, solid, or a key term. Never decoration, never a background |
| Right | `#0b7a4b` with ✓ | `#6fe0aa` | Always colour and symbol |
| Wrong | `#c12a4a` with ✕ | `#ff9db0` | Always colour and symbol |
| Subjects | `#6d5ce8`, `#1a9be8`, `#e0589a` | same | Only covers and small labels |

In code: `bg-navy` for navy areas (never `bg-brand-950`, which is the page itself in dark mode), `text-link` for links and list icons, `bg-surface-2` for a quiet area, `accent-400` for the yellow. Inside a drawing that explains something, yellow may be the second of two colours that are compared.

Wave himself is `#007efd` with `#003ef0` for his shade. No peach, teal, wine-red or green pages.

## Letters
**Rubik** for all four languages, served by the app itself (`@fontsource-variable/rubik`, OFL), never from Google.

| | Size | |
|---|---|---|
| Page title | 32 px, 42 px from 640 px wide | 800, tight (`leading-[1.08] tracking-tight`) |
| Section title | 26 px for a big one, 20 px for a normal one | 800, tight |
| Reading | 17 to 18 px, line height about 1.68 | At most 680 px wide |
| Text | 16 px | |
| Small | 15 px (`text-sm`), 13.5 px (`text-xs`) | Never smaller |

## Shapes
- **Lists are lines on the page.** A 2 px ink line on top (`border-t-2 border-fg`), 1.5 px lines between rows, at least 56 px high, a plain blue icon.
- **A section** starts with that same ink line and some room, not with a box.
- **A box is only for something you pick up, press or answer**: a question, a flashcard, a choice (`rounded-[1.25rem] border-2 border-line`). Never a box in a box, never around a page's own text or form.
- **Quiet area:** `rounded-xl bg-surface-2`. What the app says about an answer stands in one.
- **Navy board:** drawings, graphs and players (`rounded-[var(--radius-card)] bg-navy`, white text).
- Corners: 12 px on buttons and fields, 18 px on boards, 20 px on boxes. Only real circles are round (a dot, a clock, a die).
- No blur, no glow, no gradient, no shadow on the page. Only windows and menus that float have one.
- Everything you press is at least 44 px high.

## Buttons
One blue button on a screen: the next thing to do. The others are quiet (`bg-surface-2`, `hover:bg-line`) or plain blue text. A chosen filter is ink on the page (`bg-fg text-bg`); a chosen answer has a blue edge.

## Icons
Phosphor through `@/ui/icons`, bold or filled. One colour, no coloured square or pale circle behind it. If the word is enough, no icon.

## Pages have their own shape
A page to read, a game, a list and a form don't look the same. The page title may come with a line under it; it never sits in a card, and never with an icon and Wave beside it. Every page has one clear main thing.

- **Pictures:** the 22 free games have a drawing each (`src/features/game/scenes`); four of them move, the lists don't. Subject drawings are only on covers. No photos.
- **Progress:** a bar 10 to 12 px high. Yellow is done, blue is now, the line colour is still to come.
- **Podcast voices** are two speech bubbles, not faces.

## Movement
`--dur-press` 140 ms, `--dur-hover` 200 ms, `--dur-enter` 320 ms, `--ease-out` for almost everything. Only transform and opacity. A button goes down 2 px and comes back; a page settles in once; nothing lifts, tilts or grows under the pointer. With "less movement" things only fade.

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

**Where he is in the app:** on the edge of Home's add band, a question or an end screen; beside the recording; on the tray while notes are being made; at an error or an empty page. In full-screen windows, and inside a game's drawing, he is a still picture (`WaveStill`), so the living one is away. Settings → Appearance has lively, calm and off, and shows every feeling.

**In code:** `src/wave/`. A page says what happened with `tellWave({ is: 'right', inARow: 2 })` and marks the things he may stand on with `data-wave="card"`. `shape.ts` draws him, `actor.ts` moves him, `director.ts` decides, `lines.ts` has what he says. No page animates him itself. `<WaveHere />` as the first thing in a box makes room for him on its edge. `room.ts` finds a place for his speech bubble that hides no words and no buttons; if there is none, he says nothing.

## Words and people
- Kind and short. A mistake is part of learning. No streak pressure, countdowns or guilt.
- Right and wrong always have a colour **and** a symbol.
- No invented students, ratings or numbers. No capitals-only labels, no emoji as icons.
- WCAG 2.2 AA, keyboard and screen readers, English, Hebrew, Arabic and Russian, right-to-left, light and dark.
- A page file loads on its own; the first download stays under 290 kB (`tests/e2e/first-load.spec.ts`).

## Not allowed
Other mascots or faces. Hills, waves or scenes behind the content. Pale blobs, sparkles, blue gradients, tilted cards, boxes in boxes, an icon in a pale circle, the same header on two kinds of page, yellow that means nothing, a Wave who only sits there.
