# Midnight Channels

A dreamy black-and-blue theme for the Steam Deck's Game Mode, made for [CSS Loader](https://docs.deckthemes.com/). It has the mood of an early-2000s console menu: a dark sky, a few stars, and a slow silk wave drifting behind your games.

![Home screen mock-up](docs/home.png)

The images here are mock-ups rendered with Steam's own styles, not photos of a Deck.

## Features

- Animated wave and stars behind the home screen
- Glowing game tiles, navy glass panels and matching menus
- Blue-to-cyan sliders, toggles and progress bars
- Button hints in PlayStation colors
- Oxanium font across the interface

| Settings | Controls |
| --- | --- |
| ![Settings](docs/settings.png) | ![Controls](docs/controls.png) |

![Button hints](docs/buttons.png)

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
| Background | Wave, Wave (Still), Glass Panes, Stars Only, Plain | Wave |
| Wave Height | 0 (lowest) to 8 (highest) | 6 |
| Button Colors | PlayStation, Blue, White | PlayStation |
| Play Button | Soft Green, Blue, Steam Green | Soft Green |
| Font | Headings, Everywhere, Steam Default | Everywhere |

Use **Wave (Still)** if you notice stutter or extra battery use.

## Customizing

The main colors are variables at the top of `Midnight Channels/shared.css`. Change them, then press **Refresh** in CSS Loader.

## Known limits

- Store and community pages are web pages, so they keep Steam's look.
- Steam updates can rename parts of the interface and break some styles. The news reader is the most likely to be affected.

## Credits

- Font: [Oxanium](https://github.com/sevmeyer/oxanium), under the SIL Open Font License (see `Midnight Channels/FONT-LICENSE.txt`).
- Made by krewie with Claude.

This is a fan project. It is not affiliated with Valve or Sony and includes none of their artwork.
