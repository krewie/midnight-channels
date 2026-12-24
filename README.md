# Midnight Channels

A dreamy black-and-blue theme for the Steam Deck's Game Mode, made for [CSS Loader](https://docs.deckthemes.com/). It has the mood of an early-2000s console menu: a dark sky, a few stars, and a thin silk veil drifting behind your games.

![Midnight Channels on a Steam Deck](docs/home.png)

![The Violet color](docs/violet.png)

These two are from a Steam Deck. The pictures further down are mock-ups.

## Features

- Animated silk veil and drifting stars behind the home screen, with two other wave styles to choose from
- Tumbling glass cubes, on their own or woven into the veil
- 12 colors for the whole interface
- Glowing game tiles, navy glass panels, and matching menus and pop-ups
- Blue-to-cyan sliders, toggles and progress bars
- Button hints in PlayStation colors
- Oxanium font across the interface

![All 12 colors](docs/colors.png)

| Settings | Controls |
| --- | --- |
| ![Settings](docs/settings.png) | ![Controls](docs/controls.png) |

![Button hints](docs/buttons.png)

![Pop-ups](docs/popups.png)

## Install

You need [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) and the CSS Loader plugin.

1. In Desktop Mode, download this repository and extract it.
2. Open Konsole in the extracted folder and run:

   ```bash
   sudo rm -rf ~/homebrew/themes/"Midnight Channels"
   sudo cp -r "Midnight Channels" ~/homebrew/themes/
   ```

3. In Game Mode, open Decky, then CSS Loader. Press **Refresh** and turn on **Midnight Channels**.

Updating this way resets the theme's options to their defaults.

## Options

| Option | Choices | Default |
| --- | --- | --- |
| Color | Midnight, Frost, Lagoon, Emerald, Aurora, Amber, Sunset, Ember, Rose, Blossom, Violet, Smoke | Midnight |
| Background | Silk Veil, Glass Cubes, Soft Wave, Ribbons (each also as Still), Cubes and Veil, Glass Panes, None | Silk Veil |
| Stars | Drifting, Still, Few, Off | Drifting |
| Wave Height | 0 (lowest) to 8 (highest) | 6 |
| Button Colors | PlayStation, Blue, White | PlayStation |
| Play Button | Soft Green, Blue, Steam Green | Soft Green |
| Font | Headings, Everywhere, Steam Default | Everywhere |

If you notice stutter or extra battery use, set **Stars** to **Still** first, then pick a **Still** background. Cubes and Veil is the heaviest one.

The theme also works together with the Round theme.

## Customizing

Each color is a small file in `Midnight Channels/colors`. Change `--mc-h` (hue) and `--mc-s` (saturation) in one of them, then press **Refresh** in CSS Loader.

## Known limits

- Store and community pages are web pages, so they keep Steam's look.
- Steam updates can rename parts of the interface and break some styles. The news reader is the most likely to be affected.

## Credits

- Font: [Oxanium](https://github.com/sevmeyer/oxanium), under the SIL Open Font License (see `Midnight Channels/FONT-LICENSE.txt`).
- Idea and direction by krewie. The code and artwork were made with Claude, an AI model.

This is a fan project. It is not affiliated with Valve or Sony, and the theme itself contains none of their artwork. Game covers in the screenshot belong to their owners.
