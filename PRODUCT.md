# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Students (players):** US school students at a school winter event, each on their own phone. They join with a 4-letter code or QR, make an avatar, pick a team, buzz in and type answers. Short attention, playing in a noisy room, glancing between phone and the big screen.
- **Host (teacher or student organizer):** runs the game from a laptop hooked to a classroom TV or smartboard, advancing with Space / a button or a phone remote. Often a beginner at hosting; needs the next step to be obvious.
- **Audience:** the rest of the class watching the TV/smartboard from their seats, 5 to 30 feet away.

## Product Purpose
Holiday Feud! is a browser Family Feud-style holiday survey game show. Two teams, a face-off buzz, play or pass, three strikes and a steal, then a Fast Money-style bonus round called the Snowball Sprint (two players from the winning team, 20s and 25s, 150 points to win). Success: a class plays a full game with zero setup friction and everyone in the room can follow the board.

## Positioning
Survey points come from real data (Wikimedia December pageview spikes blended with word frequency and a curated order), not made up, and everything runs free in a browser with phones as buzzers.

## Operating Context
- Big screen is a **TV or smartboard** at the front of a classroom (user-confirmed), lights on.
- Phones are students' own devices, any size, portrait.
- Hosting is free (Render free plan); no paid assets or services.

## Capabilities and Constraints
- Stack: Node + Express + Socket.IO server, React + Vite + TypeScript client. Screens: Home, Host (TV), Player (phone), Remote (host's phone).
- 85 holiday/winter survey questions; answers must be general and fair for US students, no niche answers.
- Sounds are mellow / lofi; nothing loud or grating.
- Budget: prefer free options; ask before spending Scenario credits.

## Brand Commitments
- Name: **Holiday Feud!** (bonus round: Snowball Sprint).
- Keep (user-confirmed): the 3D "Holiday Feud!" logo art (`client/public/ui/logo.webp`), answers hidden under **wrapped presents that flip over**, and **lumps of coal** as strikes (`client/public/ui/coal.webp`).
- Not binding (user chose not to keep): the dark-green ballroom stage background photo.
- User's complaint about the previous UI: generic/template-y (dark glass boxes, gold gradients), layouts that feel empty or off, cheap-feeling phone screens.

## Evidence on Hand
- Assets: `client/public/ui/` (logo, coal, holly-corner, trophy, snowball), DiceBear avatars, lofi SFX in `client/public/audio/sfx/`, voice lines in `client/public/audio/voice/`.
- Data credit line for the survey method lives on the host screen.

## Product Principles
1. Readable from the back of the classroom: the board and scores win every hierarchy fight.
2. Obvious next step for the host and for each player, at every phase.
3. Festive but calm: cozy and mellow, never loud or gimmicky.
4. Free and frictionless: no installs, no accounts, works on any phone.

## Accessibility & Inclusion
School audience: high contrast on a TV, large tap targets on phones, respect reduced motion, no reliance on color alone for team identity.
