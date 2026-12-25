# How this wallpaper works

You don't need to install anything to play with it. Double-click `index.html`, and it opens in your browser.
Change something in a file, save, and refresh the page. If you make a typo in a shader, a red box tells you which line.

Work on a copy of this folder, so you always have one that works.

## The files

| File | What it does |
| --- | --- |
| `settings.js` | **Start here.** Colors, months, daylight hours and all the fun numbers |
| `silk.js` | Draws the big silk wave |
| `shader-background.js` | Draws the sky, the thin threads, the stars and the glitter |
| `clock-motion.js` | **How the clock moves**, just like on the PS2 |
| `shader-clock.js` | Draws the glass rods |
| `lights.js` | Draws the flying lights and their trails |
| `main.js` | Works out the time and the colors, and starts a new picture on every refresh |
| `style.css` | The numbers under the clock, the cubes and the little panel |
| `try-panel.js` | The panel you see in a browser |
| `project.json` | The settings list in Wallpaper Engine |

## The one big idea

Normally you tell a computer "draw a line here". A shader works the other way around.
It is a tiny program that runs once for every pixel, and each pixel asks: "what color am I?"

A glowing dot is just this:

```glsl
float d = length(p - dot);          // how far am I from the dot?
color += lightColor * exp(-d * 11.0);   // close is bright, far is dark
```

Nearly everything here is that same question with something else in the middle:
how far am I from the wave, from an edge of a rod, from a light?

## Things to try, easiest first

1. In `settings.js`, set `lightCount` to 1, and then to 30.
2. Set `trailSeconds` to 0.5, `waveHeight` to 2, or `violet` to 3.
3. Set `rodLength` to 0.3 and `rodThickness` to 0.13. Now it's a very different clock.
4. Swap two months in `MONTHS`, or make your own color in `COLORS`.
5. In `clock-motion.js`, find `coinAngle` and put `* 4` at the end. Now it flips four times a minute.
6. In `clock-motion.js`, find `const laps =` and remove `+ number`. Why do you only see one light now?
7. In `shader-clock.js`, find `1.45`, which is how much the glass bends light. Water is 1.33 and diamond is 2.42.
8. In `settings.js`, set `silkFolds` to 0, and then to 3. Then set `silkWidth` to 0.6.
9. In `silk.js`, find `facing / 0.42` and try 0.1. Now only the sharpest folds light up.

In a shader, numbers always need a dot: `2.0`, not `2`. That's the most common mistake.

## Getting your changes into Wallpaper Engine

Import your changed `index.html` the same way as the first time.
If you add a new setting to `project.json`, it also needs a line with the same name in `settings` in `settings.js`.
