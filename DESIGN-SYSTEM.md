# Aster Linux design system

This file is the map of the project: what each part does, where it lives, what it is linked to,
and where to look when something breaks. You do not need to know the code to start here.

## 1. How the pieces fit

```
Steam (Game Mode)
  └─ Decky Loader / Decky Reloaded
       ├─ main.py            Python: log file, folder list, game detection, YouTube sound
       └─ src/index.tsx      replaces Steam's Home with Aster
             └─ home/Home.tsx    the main screen; connects everything below
                   ├─ library/       game grid, tabs, search, add a game
                   ├─ pages/         game page, downloads, settings, achievements, Wi-Fi
                   ├─ controller/    controller test screen
                   ├─ components/    top right corner (network, battery, controllers, shortcuts)
                   ├─ animation/     the eye, the crab, opening animation
                   ├─ video/         trailers, music, sharpening, sounds
                   ├─ input/         controller, keyboard, mouse, touch
                   ├─ steam/         everything read from Steam and the stores
                   ├─ theme/         colours, CSS, icons, fonts
                   └─ core/          settings, text, power saving, screen size, logging
```

`core/`, `steam/` and `theme/` are the foundation; screens are built on top of them.

**Start reading here.**

1. `src/index.tsx` is the main file. It plugs Aster into Steam. Rule: never break Steam; one failed part must not stop the others.
2. `src/home/Home.tsx` is the main screen. Rule: the player can always move and go back. It only connects its parts:

   ```
   home/
   ├─ hooks/      what is selected and open     (start at useHomeState.ts)
   ├─ controls/   what a press does             actions.ts, buttons.ts (A, B), dpad.ts, paging.ts, list.ts
   ├─ view/       what you see                  Backdrop, TopBar, Shelf, LibraryArea, Overlays
   ├─ memory.ts   what survives leaving the screen
   └─ Fallback.tsx  Steam's own screen if Aster crashes
   ```
3. Then open only the folder for the thing you are changing (section 6 says which).

## 2. Design tree

```
Design
├─ Look            theme/look.ts (themes, accent colours, focus styles), theme/font.ts, theme/icons.tsx
├─ Layout          core/unit.ts (sizes), theme/fit.ts (unusual screens), theme/css/ (one file per area)
├─ Animation
│   ├─ Eye         animation/Eye.tsx (drawing), animation/eye/ (behaviour)
│   │   ├─ moods           animation/moods/reactions.ts, genresAction.ts, genresCalm.ts
│   │   ├─ look, blink     animation/eye/gaze.ts
│   │   ├─ show a mood     animation/eye/mood.ts
│   │   ├─ sleep, wake     animation/eye/sleep.ts, napCrab.ts
│   │   ├─ acts, kick      animation/eye/acts.ts
│   │   ├─ what it hears   animation/eye/listen.ts, live.ts, signals.ts
│   │   └─ timing          animation/eye/timing.ts
│   ├─ Eye + crab  animation/duo.ts (drawing), animation/acts/ (one group of genres per file)
│   ├─ Crab nap    animation/NapCrab.tsx, animation/Crab.tsx
│   ├─ Opening     animation/Waking.tsx, intro.ts (when), finales.ts (endings)
│   ├─ Screen      animation/motion.tsx, home/hooks/usePageMove.ts, home/hooks/useScenes.ts
│   └─ Game start  home/Launch.tsx, home/LaunchWave.tsx
├─ UI (what you see)
│   ├─ Home        home/parts/hero.tsx, home/parts/shelf.tsx, home/Now.tsx, home/TonightReel.tsx
│   ├─ Library     library/Library.tsx, library/AddGame.tsx
│   ├─ Game page   pages/GamePage.tsx, pages/TrophyRoom.tsx
│   ├─ Downloads   pages/DownloadPage.tsx
│   ├─ Settings    pages/AuroraPage.tsx, pages/settings/ (one file per section)
│   └─ Corner      components/Corner.tsx, components/corner/
├─ UX (how it behaves)
│   ├─ Power       core/beat.ts (slower when idle), core/front.ts (stop when hidden)
│   ├─ Picking     home/tonight.ts, library/tabs.ts
│   └─ Sound       video/sounds.ts, video/player/song.ts, video/player/fade.ts
├─ Navigation      section 4
└─ Controller      section 5
```

## 3. Look and sizes

**Sizes.** Nothing is a fixed pixel size. `rem(n)` is `n` steps of the screen unit (`UNIT` in `core/unit.ts`),
`txt(n)` is the same for text and never goes below 10.5px. `narrow(n)` and `low(n)` are rules for narrow or
low windows.

**Colours.** All CSS variables start with `--aster-` (a test enforces it, because Steam already owns short names).
The main ones: `--aster-accent` (highlight), `--aster-base` (background), `--aster-panel` (menus),
`--aster-ink`, `--aster-ink-2`, `--aster-ink-3` (text, strongest first).

**Themes.** `dynamic`, `aurora`, `midnight`, `oled`, `frosted`, `mono` in `theme/look.ts`.
**Focus styles** (how the chosen item looks): `glow`, `ring`, `lift`.

**CSS order.** `theme/style.ts` joins the files in `theme/css/`. A later file wins over an earlier one,
and `touch.ts` must stay last. Class names link a CSS file to a component; the top of each CSS file says which.

## 4. Navigation

```
                  ┌── Eye (Steam menu; search in the Library)
Corner icons ─────┼── Network / battery
                  └── Home · Search · Downloads · Settings

Shelf (bottom row) ──A──▶ Game page ──▶ Options menu · Screenshots · Achievements
   │        └──Y──▶ Tonight
   └──▶ Library ──▶ tabs ──▶ grid ──A──▶ Game page
Running game ──▶ "Now" panel
```

`B` always closes whatever is on top. The order is written in `back()` in `home/controls/buttons.ts`.
The screen you are on is the `zone` value (`home/hooks/useZone.ts`).

## 5. Controls

| Controller | Keyboard | Does |
| --- | --- | --- |
| A | Enter | Open / select |
| B | Esc | Back |
| X | F3 | Play or resume |
| Y | F4 | Sort (Library), Tonight (shelf) |
| L1 / R1 | F6 / F7 | Previous / next Library tab |
| L2 / R2 | PgUp / PgDn | Previous / next page |
| D-pad / stick | Arrows | Move |

Touch and mouse: swipe or scroll moves, right click goes back (`input/hand.tsx`).
Which button names are shown depends on what you touched last (`input/input.ts`).

```
input/
├─ input.ts        what is the player using: controller, keys, mouse, touch
├─ InputWatch.tsx  which kind of controller
├─ buttons.ts      button names per controller, hold detection
├─ hand.tsx        touch and mouse
├─ pads.ts         connected controllers
├─ padFeed.ts      raw controller data
└─ rumble.ts       vibration

controller/        the controller test screen
├─ ControllerLab.tsx   frame and tab switching
├─ tabs/               one file per tab (Buttons, Analog, Triggers, Motion, Vibration...)
├─ lab.ts              readings and verdicts
├─ pad3d.ts, PadStage.tsx, Skins.tsx, padPlans.ts   the controller picture
└─ labWords.ts         its text
```

Safety rules for the test screen: it changes no calibration, firmware or Steam Input setting,
and every vibration test can be stopped.

## 6. Where to look when something is wrong

| Problem | Start here |
| --- | --- |
| A or B does the wrong thing | `home/controls/buttons.ts` |
| Moving with the D-pad is wrong | `home/controls/dpad.ts` |
| Opening, search, sort, tabs | `home/controls/actions.ts` |
| The screen shows the wrong thing | `home/view/`, then `home/hooks/` |
| Wrong button name on screen | `input/input.ts`, then `input/buttons.ts` |
| Touch or mouse misses | `input/hand.tsx`, `input/input.ts` |
| Something looks wrong | the file in `theme/css/` named after that area |
| Trailer does not play | `video/player/playIn.ts`, then `youtube.ts` or `file.ts` |
| Trailer keeps playing when it should not | `video/player/pause.ts` |
| Eye does the wrong thing | `animation/eye/mood.ts`, `sleep.ts`, `listen.ts` |
| Library order, search, tabs | `library/tabs.ts` |
| Game list or art is wrong | `steam/steam.ts` |
| Description or genre is wrong | `steam/storeInfo.ts`, `steam/genres.ts`, `steam/facts.ts` |
| A setting is not remembered | `core/settings.ts`, `core/prefs.ts` |
| Battery or CPU use is high | `core/beat.ts`, `video/quality.ts` |
| Error report | the log file written by `main.py` |

## 7. Links between files

The top of every source file lists:

- `Uses:` files it imports.
- `Used by:` files that import it. Check these before changing what it exports.
- `Python:` functions it calls in `main.py`.

These lines are written from the code by `npm run links`; a test fails if they are out of date.
Links that imports cannot show:

| From | To | Through |
| --- | --- | --- |
| `theme/css/*.ts` | components | class names |
| `video/player/youtube.ts` | `player.html` | window messages |
| `core/log.ts`, `library/AddGame.tsx`, `video/player/youtubeSound.ts` | `main.py` | Decky calls |
| `home/controls/`, `home/hooks/` and others | `animation/Eye.tsx` | requests in `animation/eye/signals.ts` |
| `theme/art.ts` | `art/render.mjs` | generated; edit the script, not the file |

## 8. Adding things

- **A mood:** add it to a file in `animation/moods/`. The order of the list matters for the previews.
- **An act:** add it to a file in `animation/acts/`, using the pieces in `acts/stage.ts`.
- **A setting:** define it in `core/prefs.ts`, show it in a file in `pages/settings/`, add its words.
- **A style:** edit the CSS file for that area. Name new variables `--aster-...`.
- **Text:** `core/i18n.ts` and `core/words.ts`, in every language they hold.

## 9. Before you finish a change

```
npm run format     # same layout everywhere
npm run links      # refresh the "Uses / Used by" lines
npm run package    # tests, build, ZIP, compatibility tests
```

The tests use a simulated Steam. Real Steam menus, controllers and video still need a try on a real Linux machine.

## 10. Known weak spots

- `home/hooks/useHomeState.ts` hands one large object to the controls and views. It is easy to follow
  but any part can read anything; narrow it when a part changes often.
- Some mood, art and data files are long because they are lists (moods, acts, shapes, words).
