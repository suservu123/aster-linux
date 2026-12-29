<div align="center">

# Aster Linux

**A console-style Home for Steam Game Mode**, in the style of [Aster](https://github.com/LoZazaMastro/Aster).<br>
A Decky Loader plugin, made for the controller.

**English** · [Tiếng Việt](README.vi.md)

[**Download**](https://github.com/suservu123/aster-linux/releases/latest/download/aster-linux.zip) · [What's new](https://github.com/suservu123/aster-linux/releases/latest)

</div>

https://github.com/user-attachments/assets/d25613cf-3df6-4561-90e3-c69564ef91ba

## Features

| | |
|---|---|
| ![Home](docs/home.jpg) | ![Game page](docs/game.jpg) |
| **Home**: artwork, logo, playtime, trailers behind | **Game page**: scores, achievements, trailers and pictures |
| ![Library](docs/library.jpg) | ![Downloads](docs/downloads.jpg) |
| **Library** with search as you type | **Downloads**: pause, stop, reorder |
| ![What to play tonight](docs/tonight.jpg) | ![Achievements](docs/trophies.jpg) |
| **What to play tonight?**: spin for a random game | **Achievements** |
| ![Appearance](docs/appearance.jpg) | ![The eye](docs/eye.jpg) |
| **Its own settings**: 12 pages with a live preview | **The eye**: has moods and takes the game's colours |
| ![Controller Lab](docs/lab.jpg) | ![Stick test](docs/sticks.jpg) |
| **Controller Lab**: a 3D controller | Test buttons, sticks, triggers, motion and vibration |

- 7 startup animations, picked at random
- Trailers for non-Steam games too, sharpened with Anime4K
- The game's own music once its trailers are over, which can be turned off
- Low power mode below 20% battery: no trailers or music, less motion
- A mute button beside Home; the battery turns yellow, then red
- Game launch animation, navigation sounds, several trailer sound styles, loudness compensation
- Wi-Fi panel, wired network, device and controller battery
- Adapts from small screens to 4K and ultrawide
- Rests while you play
- Tells you about new versions and updates through Decky

## Compared with the original Aster

| | Aster | Aster Linux |
|---|:---:|:---:|
| Runs on | Windows | Linux, Steam Game Mode |
| Home, game page, trailers, achievements | ✓ | ✓ |
| Launch animation, What to play tonight? | ✓ | ✓ |
| Steam Deck-style eye, 7 startup animations | – | ✓ |
| Controller Lab with a 3D controller | – | ✓ |
| Touch buttons that appear when no controller is in use, and a Remote streaming size for phones | – | ✓ |
| Spotify, Discord, films, emulation, more game stores | ✓ | – |

## Install

1. Download [aster-linux.zip](https://github.com/suservu123/aster-linux/releases/latest/download/aster-linux.zip) on your Linux machine.
2. In Game Mode, open the `…` menu → Decky → gear icon → turn on **Developer mode**.
3. Open the **Developer** tab → **Install Plugin from ZIP File** → pick the file.

Needs a recent Decky Loader. The same ZIP works on Decky Reloaded, where it has been installed on a real machine. You can install over an older version. If something breaks, open Decky → Aster → **Export log** and attach `aster-log.txt` when you [report it here](https://github.com/suservu123/aster-linux/issues).

> [!NOTE]
> This is an early version. To find game music, and trailers and descriptions for non-Steam games, the plugin sends the game's name to Steam, IGN, YouTube and Wikipedia; you can turn this off in the settings.

## Development

```
npm install
npm run package   # test, build and create aster-linux.zip
```

## License and credits

GPL-3.0-or-later, see [LICENSE](LICENSE).

- The design, layout, CSS and motion of Home and the game page are based on **Aster** by [LoZazaMastro](https://github.com/LoZazaMastro/Aster) (GPL-3.0-or-later), rewritten for Decky in December 2026.
- `src/LaunchWave.tsx` and the motion in `src/Launch.tsx` come from Aster's code, changed to run in Steam's window.
- `src/trailers.ts` and its test come from **decky-trailer-hero** by [Ak4ai (Henrique)](https://github.com/Ak4ai/decky-trailer-hero), BSD-3-Clause, see [LICENSE-decky-trailer-hero](LICENSE-decky-trailer-hero). Sound was added.
- `src/anime4k.ts` holds the upscaling networks of **[Anime4K](https://github.com/bloc97/Anime4K)** (bloc97), MIT, see [LICENSE-Anime4K](LICENSE-Anime4K). `src/upscale.ts` runs them with WebGL.
- **FluxArc / punktfunk** (MIT or Apache-2.0): how direction is worked out from the gyro and how the DualSense model is cut, see [LICENSE-FluxArc](LICENSE-FluxArc).
- How trailers are found on IGN comes from [Decky Metadata](https://github.com/beallio/Decky-Metadata) by beallio (GPL-3.0-or-later).
- The idea of music after the trailers comes from [Game Theme Music](https://github.com/OMGDuke/SDH-GameThemeMusic) by OMGDuke; none of its code is used.
- 3D controller models (CC BY 4.0) by AHarmlessPotato, shaielwolf, umkhero and wffefefefesfrte4t4, see [CREDITS-models.txt](CREDITS-models.txt).
- **Google Sans** (SIL Open Font License 1.1), the font Aster uses, see [LICENSE-GoogleSans](LICENSE-GoogleSans).
- `@decky/api` (LGPL-2.1), by the Decky team, is part of the built file.
- The eye is drawn after the Steam Deck icon, a trademark of Valve. Game artwork belongs to its owners.

Not an official product of Aster, Valve or Decky.
