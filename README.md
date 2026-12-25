# Midnight Channels

A dreamy black-and-blue look inspired by early-2000s consoles: a dark sky, drifting stars, and a sheet of silk that slowly folds in the light. It comes in two parts:

- **[A theme for the Steam Deck](#steam-deck-theme)**, made for [CSS Loader](https://docs.deckthemes.com/)
- **[A live wallpaper with a glass clock](#wallpaper)**, for Wallpaper Engine or any modern browser

![The wallpaper on krewie's PC, just after midnight](docs/wallpaper.jpg)

![The home screen on Steam Deck](docs/home.png)

The first picture is a real screenshot, taken at 00:12. The Steam Deck pictures are mock-ups, drawn with the theme's own files.

# Steam Deck theme

- Folded silk with glitter that drifts behind the home screen, and several other backgrounds
- 12 colors for the whole interface, each for night, evening or day
- Buttons, sliders and menus made of light: a band shows what you're on, a thin line shows what you can press
- Soft glass pop-ups
- Button hints in PlayStation colors
- Oxanium font across the interface

![All 12 colors](docs/colors.png)

![Night, evening and day](docs/times.png)

| Pop-ups | Menus |
| --- | --- |
| ![Pop-ups](docs/popups.png) | ![Menus](docs/menus.png) |

## Install

You need [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) and the CSS Loader plugin.

1. In Desktop Mode, download [the theme](https://github.com/krewie/midnight-channels/releases/latest/download/Midnight-Channels-Steam-Deck.zip) and extract it.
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
| Button Style | Light Line, Framed | Light Line |
| Slider Style | Light Line, Glowing Bar | Light Line |
| Toggle Style | Orb, Switch | Orb |
| Pop-up Style | Soft Glass, Framed | Soft Glass |
| Soft Edges | On, Off | On |
| Button Colors | PlayStation, Blue, White | PlayStation |
| Play Button | Soft Green, Blue, Steam Green | Soft Green |
| Font | Headings, Everywhere, Steam Default | Everywhere |
| Time of Day | Night, Evening, Day | Evening |

If you notice stutter or extra battery use, set **Stars** to **Still** first, then pick a **Still** background. Cubes and Veil is the heaviest one.

The theme also works together with the Round theme.

## Changing the colors

Each color is a small file in `Midnight Channels/colors`. Change `--mc-h` (hue) and `--mc-s` (saturation) in one of them, then press **Refresh** in CSS Loader.

## Known limits

- Store and community pages are web pages, so they keep Steam's look.
- Steam updates can rename parts of the interface and break some styles. The news reader is the most likely to be affected.

# Wallpaper

![The wallpaper in motion](docs/wallpaper-moving.webp)

The clock works like the one in the PlayStation 2's menu:

- The rod of the current hour glows. It is full when the hour starts and drains until the next one.
- The whole clock flips like a coin around that rod, once a minute.
- Seven lights circle in the middle, each one lap a minute faster than the last. They all meet at 0 seconds.

It also gets brighter by day and darker by night, and it changes color every month. You can change the colors, time, scene, clock, stars, speed and more in its settings.

[Download the wallpaper](https://github.com/krewie/midnight-channels/releases/latest/download/Midnight-Channels-Wallpaper.zip) and extract it.

**In a browser:** open `Midnight Channels Wallpaper/index.html`. Move the mouse to see the settings.

**In Wallpaper Engine** (Windows): open the Wallpaper Editor and drag that same `index.html` onto **Create Wallpaper**.

The code is split into small files with plain comments, so it's easy to play with. Start with [`READ-ME-FIRST.md`](Midnight%20Channels%20Wallpaper/READ-ME-FIRST.md).

# Credits

- Idea and direction by krewie. The code and artwork were made with Claude, an AI model.
- Font: [Oxanium](https://github.com/sevmeyer/oxanium), under the SIL Open Font License (see `Midnight Channels/FONT-LICENSE.txt`).
- How the clock moves: measured by JeanxPereira in [CrystalClockVK](https://github.com/JeanxPereira/CrystalClockVK) and [CrystalOSD](https://github.com/JeanxPereira/CrystalOSD), which recreate the original faithfully. The code here is our own.
- How light falls on silk: learned from the PlayStation 3 wave research by [linkev](https://github.com/linkev/PlayStation-3-XMB) and [faquino](https://github.com/faquino/PlayStation-3-XMB).

This is a fan project. It is not affiliated with Valve or Sony, and it contains none of their artwork.
