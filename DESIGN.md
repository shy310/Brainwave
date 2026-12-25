---
name: BrainWave
description: From lecture to exam-ready. Playful Intelligence for students of every age.
colors:
  primary: "#0064e6"
  primary-electric: "#3d98ff"
  primary-pressed: "#003ef0"
  primary-deep: "#0039b0"
  sky: "#dbeaff"
  navy-ink: "#0b2559"
  periwinkle-ground: "#f4f8fe"
  surface: "#ffffff"
  surface-sunk: "#e9f0fa"
  line: "#d6e1f2"
  muted-ink: "#4b5d80"
  purple: "#8b5cf6"
  mint: "#22c997"
  mint-deep: "#0d7f5e"
  sunshine: "#febf46"
  coral: "#ff7468"
  coral-deep: "#c43c2a"
  night-ground: "#15295a"
  night-surface: "#1d3570"
typography:
  display:
    fontFamily: "Varela Round, Rubik, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Varela Round, Rubik, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  control: "0.875rem"
  card: "1.25rem"
  field: "2rem"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-pressed}"
  button-sun:
    backgroundColor: "{colors.sunshine}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.control}"
    height: "56px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.control}"
    height: "44px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.control}"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    height: "36px"
---

# A study app with a living Wave (the new design, being tried at `/design/5`)

From Shy's message of 25 December 2026. It replaces "Wave's world" (design 4): no other characters, no peach, no scenes behind the content. Until Shy says yes this is a proposal; the rules under "The live app until then" still describe the live app.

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

Wave himself is `#007efd` with `#003ef0` for his shade. No peach, teal, wine-red or green pages.

## Letters and lines
- **Rubik** for all four languages. Titles 800 to 850 and tight (37 px on home, 46 px on a lecture), text 18 px with 1.68 line height, at most 680 px wide.
- Lists are lines on the page. A box is only for something you can pick up, press or answer: a card, a question, a button. Never a box in a box.
- Corners 12 px on buttons, 18 to 20 px on cards. No blur, no glow; a card has a 2 px edge below it.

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

**In code:** `src/wave/`. A page says what happened with `tellWave({ is: 'right', inARow: 2 })` and marks the things he may stand on with `data-wave="card"`. `shape.ts` draws him, `actor.ts` moves him, `director.ts` decides, `lines.ts` has what he says. No page animates him itself.

## Not allowed
Other mascots. Hills, waves or scenes behind the content. Pale blobs, sparkles, blue gradients, tilted cards, boxes in boxes, an icon in a pale circle, the same header on two kinds of page, yellow that means nothing, a Wave who only sits there.

---

# The live app until then: Design System BrainWave 2.0

## Overview

**Creative North Star: "Playful Intelligence" (2.0)**

2.0 keeps the blue identity, the fonts and Wave, and rebuilds how the app is held together: a sidebar with every tool, a "+ New" key on every screen, Home as today's path of real study steps, keycap tiles as the signature object, and a faint dot-grid ground like squared paper. The palette leans a little toward electric indigo with a deeper ink, fresher mint, warmer sunshine and pinker coral; every value is contrast-checked.

BrainWave is a study companion that is playful but not childish, colourful but not chaotic, animated but not distracting, and professional but not boring. It has to feel right to a nine-year-old, a high-school student and a university student at the same time. The system gets there by putting its personality around the content and not inside it. There is a confident blue field, tactile buttons that press down, Wave the brain mascot at chosen moments, one signature brainwave line, and a colour field for each subject. Learning content itself (lessons, notes, questions) stays calm, readable and quiet.

Density is comfortable: generous touch targets (44px and up), roomy cards, one clear next step per screen. Motion is short and physical. Presses sink, fields lift, and pieces settle with a soft overshoot. Everything is still under reduced motion.

**Key Characteristics:**
- Blue (#0064e6) is the brand; sunshine yellow is the rare highlight for the single most important call to action.
- Tactile controls: a 3px "lip" under primary buttons that the press absorbs.
- Wave the mascot reacts to the moment (waving, reading, thinking, encouraging, celebrating, confused), and is decorative to assistive tech.
- The brainwave line: the field edge, the step connector, the loader.
- Each subject owns a colour field and an illustrated scene that comes alive on hover.

## Colors

A saturated blue world on a cool sky ground, with four friendly accents that each have one job. Since December 2026 the blues, the navy and the sunshine come straight from the logo and Wave the drop: Drop Blue #007efd, Drop Shade #003ef0, Wordmark Navy #003176 and Sparkle Yellow #febf46.

### Primary
- **BrainWave Blue** (#0064e6): primary buttons, active navigation, the "Next up" field, selection. White text 5.3:1.
- **Drop Blue** (#007efd, brand-500): the logo's blue. Fills with ink or large white type only (3.9:1).
- **Electric Blue** (#3d98ff): light strokes and glows on blue fields. Never a fill behind white text (2.9:1).
- **Pressed Blue** (#003ef0, the drop's shade): hover on blue controls. Hovers darken, so white text keeps AA (7.1:1).
- **Deep Blue** (#0039b0): the button lip and the bottom of blue gradients.
- Brand-coloured text uses #003ef0, which passes on every surface; #0064e6 passes only on pure white.
- **Wordmark Navy** (#003176, brand-900): the logo's letters. Midnight Ink (#0b2559, brand-950) is the landing hero field, so Wave the drop stands out on it.
- **Sky** (#dbeaff): the active nav pill, info tints, the lesson hook callout.

### Secondary
- **Sunshine** (#febf46): the one big call to action on a blue field (the landing's start button), the brainwave line on blue fields, the mascot's sparks. Text on it is navy.

### Tertiary
- **Mint** (#22c997, deep #0d7f5e): correct answers, mastery progress, key points. Marks on mint use the deep shade for contrast.
- **Coral** (#ff7468, deep #c43c2a): a wrong pick in a quiz. It is kind, never alarming red. System errors keep rose.
- **Deep Blue** (the `violet` tokens, #003ef0 to #003176): discovery tools (podcasts, review, concept maps), the quiz tag. It replaced purple in December 2026 so every colour in the app comes from the logo. Tailwind's `teal`, `amber`, `orange` and `slate` are also re-pointed to the logo's bright blue, sparkle yellow and navy-tinted greys.
- **Navy chrome**: the sidebar and the phone tab bar sit on Midnight Ink (#0b2559) with the white-letter wordmark, echoing the logo.

### Neutral
- **Navy Ink** (#0b2559): all body text and headings in light mode.
- **Muted Ink** (#4b5d80): secondary text (5.9:1 on the ground).
- **Periwinkle Ground** (#f4f8fe) / **Surface** (#ffffff) / **Sunk Surface** (#e9f0fa) / **Line** (#d6e1f2): page, cards, tracks and wells, borders.
- **Night Ground** (#15295a) / **Night Surface** (#1d3570): dark mode, a mid navy rather than near-black. Blue fields and subject fields stay saturated in dark mode.

### Named Rules
**The Right-and-Wrong-Never-By-Colour Rule.** Mint and coral always come with a mark: a check, an X, or a letter. A correct answer the student didn't pick gets a dashed mint outline.

**The One Sun Rule.** Sunshine fills at most one control per screen.

**The Fields-Carry-White Rule.** Every coloured field that carries text (the hero, Next up, course headers) passes 4.5:1 with full-opacity white. No translucent white text on colour.

### Tool Identities
Every tool owns a hue, the way every subject does (`src/ui/tools.ts`, `TOOL_META`): an icon, a header `field`, a `soft` chip tint, a `tile` gradient for icon tiles, a `spark` for its scene and a `hue` for its ink on white. Tools that appear side by side (the study tools grid, Home's quick actions) never share a hue.

| Tool | Hue | Field |
|---|---|---|
| Learn, Lectures, Search | BrainWave Blue | #0064e6 → #0039b0 |
| Tutor, Settings | Deep blue / navy | #003ef0 → #0b2559 |
| Videos, Weak spots | Coral (deep) | #c2412d → #9c3222 |
| Podcasts, Concept maps | Purple | #7c45db → #522b93 |
| Review flashcards | Deep purple | #6533b8 → #3f2470 |
| Exams, Cheat sheets | Sunshine (navy ink) | #febf46 → #ffc52e |
| Calendar, Class schedule, Grader | Mint (deep) | #0e6f55 → #0b4637 |
| Games | Orange | #c2410c → #9a3412 |
| Study groups | Teal | #0f766e → #115e59 |

Every field passes 4.5:1 with white (sunshine fields carry navy, 9.8:1). Lecture thumbnails follow the same logic by source: recordings blue, uploads purple, documents mint, photos teal, YouTube coral.

## Typography

**Display Font:** Varela Round (with Rubik for Arabic and Russian)
**Body Font:** Rubik (all four languages). Both are served by the app (`@fontsource`, SIL OFL 1.1), never from Google

**Character:** Varela Round's soft, round letters make headings playful and friendly (one weight: titles never fake bold). Rubik keeps body text friendly and highly legible in Latin, Hebrew and Cyrillic.

### Hierarchy
- **Display** (700–800, 2.25–3.75rem, 1.05–1.1): page titles (`h1`), the landing headline, quiz scores. Letter-spacing −0.02em, optical sizing on.
- **Headline** (700, 1.5rem): card titles on fields (Next up, subject cards, feedback verdicts).
- **Title** (600, 1.125rem): section headings.
- **Body** (400, 1rem, 1.6): lessons and notes; lessons cap their measure in a single column.
- **Label** (600, 0.875rem): buttons, chips, tabs. Sentence case, never all caps.

### Named Rules
**The No-Eyebrow Rule.** No uppercase micro-labels above headings. A unit number is a coloured number badge plus the heading.

## Layout

Single column on phones with a 16px gutter. The content container is max 72rem (`max-w-6xl`) with 24px gutters from `sm`. Grids step from 1 to 2 to 3 columns (`sm`, `lg`). On phones the main navigation is a floating five-tab pill at the bottom with a round **+** beside it; from `md` it is an icon rail, and from `lg` a 256px sidebar (see App shell). Behind everything is a faint dot grid (`--grid-dot`), like squared paper; reading surfaces sit on solid cards above it. Vertical rhythm is 24px between sections on phones and 32px from `sm` (`space-y-6 / sm:space-y-8`). The landing hero is a fixed 560×470 scene scaled to fit, so it composes the same at 320px and at 1920px.

## Elevation & Depth

A hybrid: surfaces are flat white cards on the periwinkle ground, with soft navy-tinted shadows. Coloured fields (the hero, Next up, subject headers) lift the most. Depth also comes from the tactile lip, a solid 3px shadow directly under a button that the press removes.

### Shadow Vocabulary
- **Soft** (`0 1px 2px rgb(23 35 68 / 0.05), 0 10px 28px -14px rgb(23 35 68 / 0.2)`): resting cards, the selected segment.
- **Lift** (`0 2px 6px rgb(23 35 68 / 0.07), 0 22px 44px -18px rgb(23 35 68 / 0.3)`): coloured fields, hovered cards, the tab bar.
- **Float** (`0 4px 10px rgb(23 35 68 / 0.08), 0 30px 60px -24px rgb(50 104 245 / 0.45)`): the sign-in panel and floating overlays.
- **Lip** (`0 3px 0 var(--lip)`): tactile buttons only; the lip colour is the button's deep shade.

## Shapes

Bubbly on purpose (2027): buttons, chips and tabs are full pills, controls use 16px corners, cards 28px and large fields 36px. Answer options use 16px corners with a 2px border, so state changes read as a change of outline. The brainwave appears as a rounded sine stroke: the wavy lower edge of coloured fields, dashed step connectors and the loader.

## Components

### Buttons
- **Shape:** fully round pills (`rounded-full`), 44px tall (xl: 56px).
- **Primary:** blue with white text and a deep-blue lip. On press the button sinks 2px and the lip shrinks. A short brainwave pulse ring expands from the press.
- **Sun:** sunshine with navy text, for the single hero call to action.
- **Secondary:** white with a hairline ring and a line-coloured lip.
- **Ghost / onColor:** text-only buttons, or a white outline on blue fields.
- **Hover:** fine pointers only, a 1px lift and a darker fill (200ms). A lighter fill would drop white text below AA.

### Chips
- **Style:** full pills, 36px. Unselected chips sit on the sunk surface (or transparent inside a sunk track); the selected chip is blue with white text and a soft shadow.

### Cards / Containers
- **Corner Style:** 28px. **Background:** surface. **Border:** none; a hairline ring in a soft line colour. **Shadow:** soft at rest, lift on hover with a 2px rise. **Padding:** 20–24px.
- **Subject card:** a 128px subject field with its scene, then title (display), topic count, units, and a mint mastery bar.

### Inputs / Fields
- **Style:** 1px line border, surface fill, 14px corners, 44px tall. Hover tints the border blue.
- **Focus:** blue border plus a 4px blue ring at 15%. The caret is brand blue.

### App shell and navigation (`src/app/AppShell.tsx`, `WaveBuddy.tsx`, `CreateSheet.tsx`, `nav.tsx`)
One shell that changes shape with the screen: a bottom tab bar on phones and tablets, a side column on wide screens (`lg`, 1024px+), and Wave's corner on the far side from `xl` (1280px+).
- **Top bar:** the logo (the app icon plus the wordmark from `sm`), your streak sticker, a **grid** button (every study and help tool as a sheet of illustrated icons), the **theme switch**, Focus, language and account. Solid ground colour (95%), no blur: blurred bars repaint on every scroll frame and made phones lag.
- **Theme switch** (`ThemeToggle`): a pill `role="switch"` track (pale Sunshine in light, deep blue in dark) with a white knob that springs across and shows a sun or a moon.
- **Tab bar** (`nav aria-label="Main"`): a floating white capsule (navy in dark) with the five places, each an icon over a tiny bold label. One Signature Blue **pill** slides to the open place on a spring (`translate`, 420ms) and the icon turns filled and white; a small live Wave rides on the pill and hops when you switch. The navy **+** sits apart as its own circle and opens the create sheet. Cells size from the viewport (`--cell`); labels hide below 380px. On `lg` the same element becomes a column at the start: rows of icon and label, the pill sliding vertically, Wave at the row's end, and **+ New** as a full-width button under it. Pages with their own bottom dock (a lecture) hide it on phones only.
- **Wave's corner** (`WaveBuddy`, `xl` only, hidden while focusing and on pages with their own dock; on Home only the tip card, since Wave is already big in the middle): a big live Wave that says something about where you are (a line per tab), changes face per place, answers pokes with a different line and a burst of sparks, plus a navy **Study tip** card with **Another tip**. Decoration; nothing in it is needed to use the app.
- **Working on the side** (`src/lib/jobs.ts`, `JobsTray.tsx`): a YouTube import, notes, quiz, flashcards, a video or a podcast keeps going when you leave the page. While anything is working, Wave in the corner does it (see Wave's props) and says what it's doing; when it's ready Wave holds up the page and says so. The **Working on it** list sits under Wave (a spinner per job, then **Open**). Below `xl` it is a small pill above the tab bar that opens itself when something is ready. Jobs live until a reload.
- **+** opens one sheet with every way to make something: record (a Sunshine bubble, first and full width), upload, YouTube, a document, a video lesson, a podcast, the tutor. Its tiles settle in 40ms apart.
- The page column is max 64rem (`max-w-5xl`), centred in the space left between the side column and Wave's corner.

### Keycaps (`KeyTile`, `.key-tile`)
The 2.0 signature object. A chunky tile of colour: a two-stop gradient (the tool's or subject's `tile`), a glossy top, a darker lip along the bottom and a soft cast shadow. Inside a pressed `.group` it sinks 2px onto its lip. `IconTile` renders the same look, so every tile in the app is a keycap.

### Icons (`src/ui/icons.tsx`)
One family only: **Phosphor**. Every icon comes from `@/ui/icons`, which re-exports Phosphor glyphs under the app's own names (`Mic`, `Layers`, `ChevronRight`…); nothing imports an icon package directly. `IconProvider` (in `main.tsx`) makes every icon `bold`, 24px and `aria-hidden` unless a call site says otherwise; `size-*` classes still set the size. Icons are decoration: the button or link around them carries the accessible name.
- **Weight by role:** `bold` for everything in the chrome (buttons, menus, carets, chips, players' secondary controls). `fill` on colour: keycaps (`KeyTile`, `IconTile`, sidebar tiles, list-row keys, path steps), stickers, the open phone tab and play/pause. `duotone` only on alerts, where the icon sits on a soft tint with no tile.
- **Size on keycaps:** the glyph is half the tile (sm 20/40, md 24/48, lg 28/56, xl 36/72). Phosphor glyphs fill more of their box than outline sets, so don't push them larger.
- **Meaning over literalness:** flashcards are `Cards`, exams `CalendarStar`, grading `Exam`, the concept map `Graph`, computer science `Code`. No brand logos as UI icons (a YouTube source is `MonitorPlay`).
- **RTL:** directional glyphs (carets, arrows, sign-out, send) keep their `rtl:rotate-180` / `rtl:-scale-x-100` classes.
- **Bundle:** `icons.tsx` is plain re-exports from per-icon modules, so each page's chunk carries only its icons; a Vite transform (`phosphorWeights` in `vite.config.ts`) drops the thin, light and regular paths the app never draws.

### Study paths (`StudyPath`)
Round keycap steps in a gentle zig-zag, joined by a curving line. Finished steps are mint with a check and the line up to them turns mint; the step to do now is lit in its tool's colour, pulses once and has Wave beside it; the rest are quiet outlined keys. Used for Home's "Next up" and for every course unit (topics, mastered = done). Each step is a link; the path is an ordered list.

### Stickers (`Sticker`)
Rounded badges with a white keyline and a little lift for real numbers only: streak (sunshine), minutes today, cards due (purple).

### Home (Wave's stage)
Home opens for fun, not for study numbers.
- **The stage:** a big white card with soft blue circles, holding your greeting in the display face, a big live Wave (follows the pointer, tap to react) and a pale speech bubble with a **Did you know?** fact. **Tell me another** rolls a new one and surprises Wave. A row of mood faces lets you make Wave happy, laughing, in love, starry, surprised or sleepy.
- **The way on (`GoOn`):** for a student who comes back, at most two flat rows above the stage, their place kept while they load: what was left open (a video or podcast stopped halfway, else the lecture opened last) and what can't wait (an exam within a week, else cards that are due). New students don't see it.
- **Quick start, a bento playground:** a big blue **Play a game** tile, then tiles of different sizes in white and blues (record, podcasts, video, review, upload), with Ask AI the one Sunshine tile and chips for the rest.
- **Study side, after the fun:** today's numbers as small pills, the Today's plan path on navy, and on wide screens a side column with your week, Continue and Your week.

### Tool masthead (`ToolHero`)
Every tool's main page opens on one white bubble (radius `--radius-field`): the title in the display face (extrabold, 2–3rem), one line about the tool, its actions (`heroAction`: blue and pale-blue pills) and any stat stickers. At its end the tool's illustrated icon (`ToolArt`) sits on a big soft disc of its colour that runs off the card's corner, with a spark, and Wave peeks from beside it (eyes on the pointer, tap for a reaction). The first time a tool is opened in a visit its icon settles in and the spark twinkles.

### Illustrated icons (`ToolArt`, `public/brand/icons`)
Flat, chunky blue-and-Sunshine icons made with Higgsfield (record, learn, videos, podcasts, review, exams). They mark the big tools in the masthead, Home's bubbles, the + sheet and the tools sheet; tools without one fall back to their flat colour tile. Line icons elsewhere use Phosphor; every `duotone` icon's soft layer is painted solid Sunshine (`svg[data-icon] [opacity="0.2"]`, override with `--icon-duo`), so the two sets read as one family.

### Page header (`PageHeader`)
Item pages (a lecture, an episode, an exam, a group) use a back pill, the tool's illustrated icon (or tile), the title in the display face and chips or a line of detail. No field: the item's own content is the colour.

### Covers, thumbnails and cartridges
- **Media covers** (`Cover`): generated from the item's id. Videos are 16:9 coral with a white play disc and a sunshine brainwave; podcasts are square purple with sound bars, one of them sunshine. Three shades per kind, so a library never looks like one card repeated.
- **Lecture thumbnails** (`LectureThumb`): the source's icon tile; in lists it leans in (−6°, 1.06) when its row is hovered.
- **Game cartridges** (`GameArt`): Glide is a paper plane on a blue sky with a dashed sunshine flight path; Lane Rush is a three-lane road with a white car and coins; Dive is the sea getting darker with a dotted path down; Make the number is blue tiles that make a sunshine one. On hover the plane bobs and the road rolls.

### Learn subjects
Each subject is a big tilted sticker card (alternately ±1.5°) in its subject blue: the subject art on top, a topics chip, the name in the display face, a Sunshine mastery ring and a white round arrow. On hover the card straightens and lifts.

### Lecture page
The lecture opens on a blue cover card: the title in white extrabold, chips (folder in Sunshine), and Wave peeking from the corner reading. Tabs are a pill track with a blue sliding pill and two-tone icons; on phones only the open tab shows its word. The "Turn into" row is soft pill chips.
Notes sections can carry one **visual** the app draws (`NoteVisual`), on a soft `surface-2` panel under the points: a **flow** (numbered steps with arrows, stacked on phones), a small **table** (blue header rule), or a **graph** of y = f(x) in page colours. The AI adds one only where a picture explains better than words; visuals that can't be drawn are dropped.

### Flashcards (`FlipCard`)
A card on top of a fanned deck (a Sunshine card and a blue card peek out, tilted). The front is white with the question in the display face; the back is Signature Blue with white text. Turning the card plays a 260ms turn-in from the edge (a fade under reduced motion). Only the side showing is rendered.

### Difficulty (`DifficultyPicker`)
Easier / Normal / Harder as a pill radiogroup above **Start** on a Learn lesson and on the quiz setup. The choice is remembered on the device and the lesson is made again for that level; Learn quizzes ask only about the lesson just read.

### Players
The podcast player sits on the purple field: the two hosts' initials, the chapter in the display face, a small sunshine equaliser while it plays, a white play disc and white controls. The line being read is lit purple in the transcript. While it plays, the speaking host's disc grows with a Sunshine ring and their line shows big on the stage. Video scenes hold 1.6s after their last sentence, and a small Wave in the corner changes face with the scene.

### Loading
`Loading` / `WaveLoader`: the brainwave travelling beside the words, never a bare spinner. Where the AI is writing something big (a quiz, a video, an episode), Wave thinks beside the button.

### App icon (`public/brand/app-icon.png`, `public/icons`, `public/favicon.png`, Android `mipmap-*`)
One bold shape, like the top-chart icons (Snapchat, Mimo, Duolingo): the whole tile is Wave's face. Blue body with a soft gradient, two big white pill eyes in the middle, the tail curling in at the top-right corner with the Sunshine spark. Made with Higgsfield from Wave's own art. `public/brand/app-icon.png` is the 1024px master; every size is rendered from it. Android's adaptive and the web's maskable icons shrink the art (70% and 86%) over a blurred copy of itself, so the tail and spark survive the mask. The same icon is the header logo (`LogoMark`), with BrainWave in the display face beside it from 640px up; phones show the icon alone.

### Wave (signature)
A blue drop with a curled tail, two white eyes (no pupils, no mouth) and a yellow sparkle: the same character as the logo. Live Wave (`src/ui/LiveWave.tsx`) is vector art that is **alive** everywhere it appears:
- **Art style:** flat, exactly as the expression sheet in `public/brand/mascot/`: two blues (Drop Blue body, Drop Shade crescent and tail), white eyes, the Sunshine sparkle. No gradients, gloss or shadows on Wave. Neutral, happy, wink, thinking (a dash and a pill), surprised (rings) and sleepy (melted into a flat puddle) use the sheet's own shapes (`src/ui/waveFaces.ts`, generated from the pose SVGs). The body is the sheet's front pose (`front.svg`, in `src/ui/waveBody.ts`): one smooth round bottom with a single dark crescent, no notches or extra lobes.
- **Breathing:** big Waves only (56px+ or interactive): a slow squash and stretch from the bottom (3.4s, stepped), quicker for happy faces (2.2s), slower when sleepy (5s). Small Waves just blink.
- **Blinks** on an uneven CSS beat (one, a quick double, one), each Wave at its own speed so no two blink together.
- **Glances and idle moves** from one shared 2.5s ticker: the eyes look around; bigger Waves (56px+ or interactive) now and then look around (a slow lean left, then right), wiggle, stretch, peek at the sparkle or, less often, hop. Every move eases step by step on a linear clock: a hop is squash, rise (slowing), fall (speeding up), squash on landing, settle. Never one springy curve over a whole move: that made Wave jerk.
- **Props** (`doing`, `src/ui/waveProps.tsx`, art in `public/brand/props/` made with Higgsfield in the scenes' style): Wave works with a **book** (eyes run along the lines), a **magnifying glass** (sweeps up over one eye, the lens see-through) or **headphones** (sways to the beat, Sunshine notes drift up). The prop rises in from behind (420ms); when the work ends Wave puts it away (240ms), holds up a **finished page** with a check, hops and sparks (2.6s), then goes back to normal. Background jobs pick the prop: YouTube and videos the magnifier, podcasts headphones, the rest the book. `mood="reading"` takes the book by itself. Busy Waves only nod when tapped.
- **Hobbies** (`hobby`): in Wave's corner, Wave now and then picks up its place's prop on its own for 6-9s (Learn the book, Lectures the magnifier, Podcasts headphones).
- **Cheering** (`cheer`, excited and celebrating moods): two hops inside the drawing on arrival.
- **Body language per face:** sad slumps, surprised stretches up, thinking tilts back, confused tilts the other way, determined stands tall (a spring between them).
- **Mouse:** `follow` Waves track the pointer with their eyes and lean toward it; interactive Waves perk up on hover.
- **Tap:** a hop, a new happy face for 1.5s and a burst of sparks (hearts for love); four quick taps and Wave gets the giggles.
- **Faces not on the sheet**, drawn in the same line weight: love hearts, starry sparkles, sad (soft tilted pills and a tear), determined (shorter steady pills), confused (one big pill, one small raised), laughing (> <). No eyebrows, no question marks.
- Everything stops while Wave is off screen (IntersectionObserver) or the tab is hidden, and under reduced motion Wave holds still.
Full-body gestures (waving, side, back...) are the drawn poses in `public/brand/mascot/`, used through `src/ui/Mascot.tsx`, which maps moods to faces. It is `aria-hidden` unless it carries a label.

### Quiz answer
Wave asks the question: the prompt sits in a speech bubble beside a live Wave who thinks, then reacts (starry when right, wink when partly right, determined when wrong). Answers are chunky tiles with a bottom lip.
- **Default:** a 2px line border, a round letter badge and a lip.
- **Selected:** a solid blue tile with white text.
- **Correct:** mint, with a check that draws in.
- **Wrong pick:** coral, with an X and a short shake.
- **Missed correct:** a dashed mint outline.

The feedback panel slides up on a soft tint with kind copy; Wave reacts in the question above.

## Motion

Tokens live in `src/styles.css`: `--dur-press` 140ms, `--dur-hover` 200ms, `--dur-enter` 320ms, `--dur-expressive` 520ms; `--ease-out` cubic-bezier(0.23, 1, 0.32, 1) for almost everything, `--ease-drawer` for sheets, `--ease-spring` only for one-off moments.

| Moment | Motion | Frequency |
|---|---|---|
| Press a tactile button | sinks 2px onto its lip, one brainwave pulse ring | every tap, 140ms |
| Hover a card / row | lifts 2px, its tile leans in | fine pointers only, 200–240ms |
| Open any screen (and switch lecture tabs) | a quiet settle: the page fades in (150ms) and its sections rise 8px, 40ms apart, all in place by 420ms; grids and lists come in with their section, not item by item; sections holding a fixed bar and elements with their own entrance are skipped. The five tabs' code is fetched while idle so a tab never waits | every navigation, 300ms per piece, no spring |
| Tab bar | the blue pill slides to the open place, Wave hops on it | every navigation, 420ms spring |
| Wave | big Waves breathe (stepped, ~7 redraws a second: it repaints, so it stays light), every Wave blinks and glances; big ones idle (hop, wiggle, stretch); reacts to hover and tap. All movement transforms groups inside the SVG, so Wave is always drawn sharp | always, paused off screen |
| Open a tool | its keycap settles in, the spark twinkles twice | first visit per session only |
| Open Home or a course | the "now" step rings twice (scale + fade) | each visit, 2 rings |
| Press a keycap or path step | sinks 2–3px onto its lip | every tap, 140ms |
| Open + New / Study | the sheet slides up, its tiles settle in 40ms apart | occasional |
| Turn a flashcard | the new side turns in | 260ms |
| Pick an answer | check draws in / X shakes | per answer |
| Finish a quiz | Wave celebrates, one confetti burst | rare |
| Podcast playing | sunshine equaliser | while playing; still under reduced motion |

Everything is transform, opacity or clip-path, and no fixed or sticky bar uses `backdrop-filter`. Under `prefers-reduced-motion` movement stops and only fades remain.

## Do's and Don'ts

### Do:
- **Do** keep each screen to one primary (blue) action. Use sunshine only for the hero action on a blue field.
- **Do** pair every right/wrong colour with a mark.
- **Do** keep motion to transform and opacity, 140–520ms, and give every animation a reduced-motion state.
- **Do** use Wave only at moments that carry a feeling (arrival, waiting, mistake, success, empty, lost), at most once per view.
- **Do** keep lesson and note text calm: no animation once content is showing.
- **Do** open every tool's main page with its `ToolHero` masthead, and every item page with a `PageHeader` and the tool's keycap.
- **Do** use keycaps (`KeyTile`/`IconTile`) for every tool, source and subject icon; never a flat icon square.
- **Do** use the tool's own hue from `TOOL_META` for its tiles, chips and fields; never pick a colour ad hoc.

### Don't:
- **Don't** use uppercase eyebrow labels, gradient text on headings, or emoji as icons in UI chrome.
- **Don't** use spring overshoot on frequent controls; it is reserved for one-off moments (the mascot popping in, a star, the hero pieces).
- **Don't** invent users, ratings, testimonials or outcome numbers anywhere.
- **Don't** add streak pressure, countdowns or other anxiety mechanics.
- **Don't** put a coloured bar down one side of a box (summary, quote, marked line); use a tint, a ring or a leading icon.
- **Don't** show a bare spinner; use the brainwave loader.
