# Aster Linux in 5 minutes

Aster replaces the Home screen of Steam's Game Mode. It runs as a Decky plugin.

## 1. The big picture

```
   You press a button
          │
          ▼
 ┌──────────────────┐      ┌──────────────────┐
 │  STEAM + DECKY   │─────▶│  src/index.tsx   │  START HERE: plugs Aster in
 └──────────────────┘      └────────┬─────────┘
                                    ▼
                           ┌──────────────────┐
                           │  home/Home.tsx   │  the main screen
                           └────────┬─────────┘
                                    ▼
        ┌───────────────┬───────────┴───┬────────────────┐
        ▼               ▼               ▼                ▼
    library/          pages/        animation/        video/
    all games       game page,      eye and crab      trailers
                    settings                          and sound
```

Everyone uses these: `steam/` (game data) · `input/` (buttons, touch) · `theme/` (colours, CSS) · `core/` (settings, text)

## 2. How one button press works

```
 press  ──▶  home/controls/  ──▶  home/hooks/  ──▶  home/view/
             what to do          what changed      draw it again
```

## 3. Where do I go?

```
I want to change...
├─ A or B button ................ home/controls/buttons.ts
├─ D-pad moving ................. home/controls/dpad.ts
├─ Open, search, sort ........... home/controls/actions.ts
├─ How Home looks ............... home/view/  +  theme/css/
├─ Library ...................... library/Library.tsx  (rules: library/tabs.ts)
├─ Game page .................... pages/GamePage.tsx
├─ Downloads .................... pages/DownloadPage.tsx
├─ Launch animation ............. animation/launch/
├─ Shader compiling bar ......... animation/launch/LaunchShaders.tsx, steam/live.ts
├─ Crab building a download ..... animation/mascots/BuildCrew.tsx
├─ Tea party on Downloads ....... animation/mascots/TeaParty.tsx
├─ Crab in Steam menus .......... animation/mascots/PanelCrab.tsx, theme/css/menuFriends.ts
├─ Game logo beat and halo ...... home/parts/hero.tsx, theme/css/hero.ts
├─ Friends, cloud, update ....... components/GameSigns.tsx
├─ Languages .................... core/lang.ts, lang/*.json
├─ A setting .................... core/prefs.ts  +  pages/settings/
├─ Words on screen .............. core/words.ts, core/i18n.ts, text in lang/*.json
├─ Colours and themes ........... theme/look.ts
├─ Trailer ...................... video/player/playIn.ts
├─ Game list and art ............ steam/steam.ts
├─ Top right icons .............. components/Corner.tsx
├─ Controller test screen ....... controller/ControllerLab.tsx, controller/tabs/
└─ Python (files, logs) ......... ../main.py
```

## 4. The eye

```
animation/Eye.tsx ............ the drawing
animation/eye/
├─ gaze.ts ................... look, blink
├─ mood.ts ................... show a feeling
├─ sleep.ts, napCrab.ts ...... sleep, wake, the crab
├─ acts.ts ................... crab acts, the kick
└─ listen.ts, live.ts ........ mouse, sticks, requests from others
animation/moods/ ............. the list of feelings
animation/acts/ .............. the list of crab acts
animation/mascots/ ........... crab scenes: building, tea, Steam menus
animation/launch/ ............ everything between Play and the game
animation/eye/timing.ts ...... how fast everything is
```

## 5. Screens

```
 Shelf ──A──▶ Game page ──▶ Options · Screenshots · Achievements
   │ └──Y──▶ Tonight
   └─────▶ Library ──A──▶ Game page

 B = go back, always
```

| Controller | A | B | X | Y | L1 R1 | L2 R2 |
| --- | --- | --- | --- | --- | --- | --- |
| Keyboard | Enter | Esc | F3 | F4 | F6 F7 | PgUp PgDn |
| Does | open | back | play | sort / tonight | tabs | pages |

## 6. Three rules

1. **Never break Steam.** If Aster crashes, Steam's own Home shows.
2. **The player can always go back.**
3. **Controller test changes nothing** on the controller, and every vibration can be stopped.

## 7. After you change something

```
npm run format    tidy the code
npm run links     update "Uses / Used by" at the top of each file
npm run package   test, build, make the ZIP
```

Tests use a fake Steam. Also try it on a real Linux machine.

Every file starts with what it does, what it `Uses` and who it is `Used by`.
