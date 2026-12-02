---
name: Holiday Feud!
description: A holiday survey game show staged as a 1960s-70s TV special, where light marks what is on air.
colors:
  cranberry-stage: "#5c0f1c"
  cranberry-stage-hi: "#74172a"
  cranberry-stage-lo: "#3a0811"
  evergreen-enamel: "#0f3d2e"
  evergreen-enamel-hi: "#18533f"
  evergreen-enamel-lo: "#08261c"
  wrapping-red: "#d7263d"
  wrapping-red-lo: "#9c1528"
  bulb-glow: "#ffe3a0"
  bulb-hot: "#fff8e3"
  ribbon-brass: "#e2ad4f"
  cue-cream: "#fbf3e3"
  cue-cream-2: "#f0e3c9"
  cocoa-ink: "#2b1510"
  cocoa-ink-soft: "#6a4a3c"
  on-stage: "#fff4e6"
  on-stage-soft: "#f2cfc6"
  hit-green: "#3cc483"
  team-gingerbread: "#f6a04a"
  team-peppermint: "#58d6c4"
  flip-card: "#1d1412"
typography:
  display:
    fontFamily: "Shrikhand, Georgia, serif"
    fontSize: "6.4em"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.02
  title:
    fontFamily: "Figtree Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "2em"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, system-ui, sans-serif"
    fontSize: "0.95em"
    fontWeight: 700
    letterSpacing: "0.08em"
  scoreboard:
    fontFamily: "Big Shoulders Display Variable, Arial Narrow, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  flip: "0.1em"
  tile: "0.45em"
  face: "0.55em"
  cabinet: "1.1em"
  control: "12px"
  card: "18px"
  pill: "999px"
spacing:
  phone-gutter: "16px"
  host-gap: "0.9em"
  host-columns-gap: "1.4em"
  bulb-ring: "1.05em"
components:
  button-primary:
    backgroundColor: "{colors.bulb-glow}"
    textColor: "{colors.cocoa-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.62em 1.3em 0.58em"
  button-primary-hover:
    backgroundColor: "{colors.bulb-hot}"
  button-primary-on-cue:
    backgroundColor: "{colors.wrapping-red}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.control}"
    padding: "0.62em 1.3em 0.58em"
  icon-button:
    backgroundColor: "{colors.cranberry-stage-lo}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.pill}"
    size: "2.9em"
  marquee-board:
    backgroundColor: "{colors.evergreen-enamel}"
    rounded: "{rounded.cabinet}"
    padding: "{spacing.bulb-ring}"
  marquee-cue:
    backgroundColor: "{colors.cue-cream}"
    textColor: "{colors.cocoa-ink}"
    rounded: "{rounded.cabinet}"
  question-card:
    backgroundColor: "{colors.cue-cream}"
    textColor: "{colors.cocoa-ink}"
    typography: "{typography.title}"
    rounded: "0.7em"
    padding: "0.65em 1.6em 0.7em"
  present-tile:
    backgroundColor: "{colors.wrapping-red}"
    rounded: "{rounded.tile}"
  answer-tile:
    backgroundColor: "{colors.cue-cream}"
    textColor: "{colors.cocoa-ink}"
    rounded: "{rounded.tile}"
  flip-digit:
    backgroundColor: "{colors.flip-card}"
    textColor: "{colors.bulb-hot}"
    typography: "{typography.scoreboard}"
    rounded: "{rounded.flip}"
  text-input:
    backgroundColor: "#ffffff"
    textColor: "{colors.cocoa-ink}"
    rounded: "{rounded.control}"
    padding: "14px 16px"
  code-input:
    backgroundColor: "#1a1110"
    textColor: "{colors.bulb-hot}"
    rounded: "{rounded.control}"
  badge:
    backgroundColor: "{colors.bulb-glow}"
    textColor: "{colors.cocoa-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2em 0.85em"
---

# Design System: Holiday Feud!

## Overview

**Creative North Star: "The Holiday TV Special Soundstage"**

Every screen is a set on a vintage holiday variety special. The ground is a wall of lacquered cranberry stage flats with vertical panel seams; the board is an evergreen enamel cabinet ringed with warm marquee bulbs; questions and copy sit on cream cue cards; scores tick over on dark split flip cards. Hidden answers are wrapped presents that flip over, and strikes are lumps of coal (both carried from the brand's confirmed assets).

Light is the state. Whatever is on air (the controlling team's tower, the board while a team is live, the phone card that wants a tap) has its bulbs chasing and blooming; everything else sits at a dim, nearly-out glow. Hierarchy comes from scale and light, not from extra labels or translucent panels. The TV layout is dense and fills the stage edge to edge so it reads from 30 feet; the phone layout is one cue card at a time with one obvious action.

The system rejects the dark-glass-panel, gold-gradient dashboard look the previous UI used: surfaces are opaque, painted materials (lacquer, enamel, card stock, brass ribbon), never frosted glass.

**Key Characteristics:**
- Opaque stage materials: cranberry lacquer ground, evergreen enamel cabinets, cream card stock, brass ribbon.
- Marquee bulb rings frame every primary container; their brightness and motion encode state.
- Three type voices: Shrikhand for show titles, Big Shoulders Display for scoreboards, answers and labels, Figtree for reading.
- Team identity is color plus pattern: gingerbread amber with dots, peppermint mint with diagonal stripes.
- A small game-show overshoot on the tile flip; everything else eases out calmly.

## Colors

A warm, saturated holiday palette of three painted materials (cranberry, evergreen, cream) lit by one warm bulb color.

### Primary
- **Wrapping Red** (wrapping-red, deepened by wrapping-red-lo): the present-tile wrapping, the bank plate, the phone buzzer, and the primary button when it sits on a cream cue card. Also the color of Shrikhand headlines on cream.
- **Bulb Glow** (bulb-glow, with bulb-hot at the filament): the light of the show. Marquee bulbs, the primary button on the stage, the active roster row, focus rings, multiplier pills, timer fill, and emphasized words in the status ticker.

### Secondary
- **Evergreen Enamel** (evergreen-enamel, with -hi for the cabinet's top sheen and -lo for frames, ticker wells and the dock menu): the board cabinet and team towers. Points boxes on revealed answers are evergreen with bulb-colored numerals.
- **Ribbon Brass** (ribbon-brass): ribbons crossing each present, the hairline ring outlining every marquee, and the inset border on revealed answer tiles.

### Tertiary
- **Team Gingerbread** (team-gingerbread) and **Team Peppermint** (team-peppermint): reserved for team plates, team picks, mini-score bands and team tags. Never used for generic UI.
- **Hit Green** (hit-green): the correct-answer mark, completed sprint dots and the hit toast. Nowhere else.

### Neutral
- **Cranberry Stage** (cranberry-stage, lit to -hi at center, falling to -lo at edges): the page ground on every screen; -lo also fills icon buttons, selects and the remote's background.
- **Cue Cream** (cue-cream, with cue-cream-2 for nested panels and dimmed rows): question card, cue-card marquee faces, revealed answers, phone cards.
- **Cocoa Ink** (cocoa-ink) and **Cocoa Ink Soft** (cocoa-ink-soft): all text on cream and on team plates.
- **On Stage** (on-stage) and **On Stage Soft** (on-stage-soft): text directly on cranberry or evergreen.
- **Flip Card** (flip-card): the split scoreboard card, darker below the seam.

### Named Rules
**The Light Is the State Rule.** Bulb glow means "on air". A marquee that is live chases at full brightness with a bloom; an idle one drops to a faint glow (0.15 opacity) with a dimmed brass ring. Never light something that is not the current focus.

**The Material, Not Glass Rule.** Every surface is an opaque painted material from the palette. Translucency is limited to overlays, ticker guess pills and quiet hover tints.

**The Team Is Color Plus Pattern Rule.** Gingerbread always carries its dot texture and peppermint its diagonal stripe on plates and selected picks, so team identity never relies on hue alone.

## Typography

**Display Font:** Shrikhand (with Georgia, serif)
**Board Font:** Big Shoulders Display Variable (with Arial Narrow, system-ui)
**Body Font:** Figtree Variable (with system-ui, Segoe UI)

**Character:** Shrikhand is the show's title-card script, round and festive. Big Shoulders is the condensed scoreboard and marquee lettering that carries answers, numbers and labels at distance. Figtree is the friendly, plain reading voice.

### Hierarchy
- **Display** (Shrikhand 400, 6.4em on TV title cards, 2.1-2.8rem on phone and home, line-height 1): round titles, the winner card, home card headings, phone celebration and lobby titles, the buzzer face, the "vs" mark. On cream it is Wrapping Red; on the stage it is Bulb Glow.
- **Headline** (Big Shoulders 800, 2.5rem on phone, line-height 1.02): phone status headlines and answer headers.
- **Title** (Figtree 800, 2em on the TV, line-height 1.12, -0.01em, balanced wrap): the question on its cue card.
- **Body** (Figtree 500-600, 1.1rem on phone, 1.4em in the TV ticker, line-height 1.45): explanations, status lines, ledes capped near 34em.
- **Label** (Big Shoulders 700-800, 0.95em, 0.08em tracking, uppercase): bank plate, field labels, dock headings, team tags, badges. Buttons use the same voice at 800 with 0.06em tracking.
- **Scoreboard** (Big Shoulders 800-900, tabular numerals, line-height 1): flip digits, board answers and points, join code, room codes.

### Named Rules
**The Three Voices Rule.** Shrikhand only for show titles, Big Shoulders only for things the room reads at distance (scores, answers, labels, buttons), Figtree for everything read up close. Do not set paragraphs in Big Shoulders or labels in Shrikhand.

**The Scale Not Eyebrow Rule.** Hierarchy comes from size and voice alone. Context labels follow or sit beside their headline; they are not stacked above it as an eyebrow.

## Layout

**TV host.** Root font size scales with the viewport (clamp 13px to 26px at 1.06vw), so every measurement is in em and the whole set scales as one. The game is a three-row grid: a thin top rail (logo, round pill with multiplier, join code on flip cards), a full-width question cue card, then three columns: a 15em team tower, the board cabinet taking all remaining width and height, and the other 15em tower (gap 1.4em; 13em towers below a 4:3 aspect ratio). A bottom band (4.7em) stays clear for the host dock and the data credit. The lobby splits into a join marquee and two team towers.

**Phone.** A single centered column capped at 480px (remote 520px), 16px gutters, honoring safe-area insets. A slim top bar (avatar, name, team tag, mini flip scores) and one cue-card marquee in the middle of the screen.

**Home.** A centered 1040px column with an auto-fit grid of cue-card marquees (min 300px).

Spacing is em-based on the TV (0.6-0.9em inside the board, 0.9em between rows) and px on phones (6, 10, 12, 14, 16, 22px).

## Elevation & Depth

Depth is physical stagecraft: soft, warm drop shadows tinted toward the cranberry (rgba(20, 0, 4, ...)) lift cabinets and cards off the flats, while inset highlights and bottom lips make surfaces read as enamel, lacquer and card stock. Light, not shadow, signals state.

### Shadow Vocabulary
- **Cabinet lift** (`box-shadow: 0 0 0 2px rgba(226, 173, 79, 0.55), 0 18px 40px rgba(20, 0, 4, 0.45)`): every marquee; the brass ring dims to 0.25 when idle.
- **Cue card lift** (`box-shadow: 0 2px 0 rgba(120, 80, 40, 0.25), 0 12px 28px rgba(20, 0, 4, 0.4)`): question card and phone cards, a card-stock edge plus soft drop.
- **Enamel sheen** (`box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.06), inset 0 -3px 0 rgba(0, 0, 0, 0.2)`): marquee faces and presents.
- **Recessed well** (`box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.35)`): status ticker, empty sprint cells, code input.
- **Bulb bloom** (`filter: drop-shadow(0 0 calc(var(--ring) * 0.3) rgba(255, 214, 130, 0.75))`): live bulbs only.
- **Winner glow** (`box-shadow: 0 0 0 3px #ffe3a0, 0 0 46px rgba(255, 227, 160, 0.45), 0 18px 40px rgba(20, 0, 4, 0.45)`): the winning tower.

### Named Rules
**The Warm Shadow Rule.** Drop shadows are soft and tinted cranberry-black; brightness changes come from bulb glow, never from a colder or harder shadow.

## Shapes

Softly rounded stage hardware. Marquee cabinets have generous corners (1.1em) with a tighter inner face (0.55em); board tiles, plates and ticker sit at 0.45-0.5em; flip cards are nearly square (0.1em) with a 1px black seam across the middle. Controls and inputs are 12px, phone cards 18px; badges, pills, toasts, the round pill and roster rows are full pills; icon buttons, coal, the buzzer and number medallions are circles. Borders are drawn as inset box-shadow rings, not CSS borders.

## Components

### Buttons
Chunky, lit studio buttons in the label voice.
- **Shape:** gently rounded (12px).
- **Primary on stage:** Bulb Glow face, Cocoa Ink uppercase Big Shoulders 800, a darker inset bottom lip (inset 0 -0.18em) and a soft drop.
- **Primary on cream:** switches to Wrapping Red with white text so it never disappears into the card.
- **Hover / Active:** brightens to Bulb Hot with a 4px bulb halo; presses down 2px. Focus is a 3px Bulb Glow outline offset 3px. Disabled goes to a faint translucent cream with no shadow.
- **Ghost:** transparent with a 2px inset cream ring that turns Bulb Glow on hover (Cocoa Ink ring on cream).
- **Icon button:** 2.9em circle in cranberry-lo with a faint bulb ring; "on" fills with Bulb Glow.
- **Size modifiers:** big (1.4em, full width) and huge (1.8em) for phone primary actions.

### Chips
- **Player chip:** avatar over a name, no background; lifts 3px on hover; active gets a bulb ring; offline drops to 40% opacity.
- **Badge:** Bulb Glow pill in the label voice; steal badges are Wrapping Red.

### Cards / Containers
- **Marquee:** the core container. A frame (evergreen-lo, or cranberry-lo for cue cards) holds two interleaved checkerboards of bulbs on a 2-ring tile, masked to the frame, around a face (evergreen for boards and towers, cream for cue cards). States: default steady 0.62, dim 0.15 with a faded ring, live chasing on a 0.9s step cycle with bloom.
- **Question card:** full-width cream cue card, Figtree 800, cue card lift; drops in on reveal.
- **Phone card:** cream, 18px corners, 18px padding.

### Inputs / Fields
- **Text input:** white field, 12px corners, 18px Figtree 700, 2px cocoa inset ring; focus swaps to a 2px Wrapping Red ring plus a soft red halo.
- **Code input:** dark well (#1a1110) with Bulb Hot Big Shoulders 900 at 0.45em tracking; focus adds a 3px red ring.
- **Select:** cranberry-lo with a bulb-colored chevron and faint bulb ring.

### Navigation
No persistent navigation. The TV has a top rail and a bottom-right host dock (primary advance button plus icon buttons) whose menu is an evergreen-lo panel with a brass ring and small translucent buttons. Phones use a slim top bar over a hairline bulb divider.

### Present Tiles (signature)
Each hidden answer is a red present with brass ribbons crossing at center and a cream medallion carrying the number in Big Shoulders 900. On reveal the tile rotates 180deg on the X axis over 0.75s with a slight overshoot and lands on a cream answer face with a brass inset border, the answer in uppercase Big Shoulders, and an evergreen points box with bulb numerals; a bulb-colored shine ripples out once.

### Flip-Digit Scoreboard (signature)
Dark split cards with warm Bulb Hot digits and a faint glow, padded with blank cards to a fixed width. Used for team scores, the bank, the sprint total, mini phone scores and the join code.

### Team Tower
An evergreen marquee holding a team plate (team color with its dot or stripe texture, ink name in Big Shoulders 900), a large flip score, and the roster anchored at the foot; the active player's row fills with Bulb Glow.

### Coal Strikes and Timer Ring
Strikes are three coal lumps on cream discs; unearned ones dim to 35% and shrink. The timer is an SVG ring with a Bulb Glow round-capped stroke over a dark track, turning coral-red and pulsing in the last five seconds.

### Buzzer (phone)
A big red domed button inside a cranberry-lo ring of chasing bulbs, Shrikhand on its face, sitting on a dark red base that it sinks into when pressed. That solid base is specific to this one physical control.

## Do's and Don'ts

### Do:
- **Do** wrap every primary container in a marquee and drive its state with the bulbs: live chases and blooms, idle dims to 0.15.
- **Do** put questions and phone copy on Cue Cream with Cocoa Ink text, and switch primary buttons to Wrapping Red on cream.
- **Do** show scores and codes on flip-digit cards in Big Shoulders with tabular numerals.
- **Do** pair each team color with its pattern (gingerbread dots, peppermint stripes).
- **Do** size the TV in em off the viewport-scaled root so the whole set scales together, and keep a bottom band clear for the dock.
- **Do** keep bulbs steady and drop animations under prefers-reduced-motion.
- **Do** use the 24px, 2px round-stroke icon set for controls.

### Don't:
- **Don't** use frosted glass panels or gold gradients; surfaces are opaque materials.
- **Don't** light a marquee that is not the current focus.
- **Don't** use team amber or mint for generic UI, or Hit Green for anything but correct answers.
- **Don't** stack an uppercase label above a headline as an eyebrow; hierarchy comes from scale.
- **Don't** use emoji or text glyphs as icons.
- **Don't** set body copy in Big Shoulders or Shrikhand.
