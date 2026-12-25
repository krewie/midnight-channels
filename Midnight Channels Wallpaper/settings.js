// ============================================================
//  SETTINGS
//  This is the file to play with. Change a number, save,
//  and refresh index.html in your browser to see it.
// ============================================================

// What the wallpaper starts with. Wallpaper Engine's own settings replace these.
const settings = {
  color: 'month',     // 'month', or a name from COLORS below
  time: 'auto',       // 'auto', 'night', 'evening' or 'day'
  scene: 'veil',      // 'veil', 'both' or 'cubes'
  stars: 'normal',    // 'few', 'normal', 'many' or 'off'
  clock: 'glass',     // 'glass', 'digits' or 'off'
  motion: 'ps2',      // 'ps2', or 'calm' if you don't want the clock to flip
  speed: 100,         // percent
  height: 50,         // how high up the wave sits, percent
  detail: 'full',     // 'full' or 'light'
};

// The fun numbers. 1 means "as it was designed", unless it says something else.
// Try big changes first (double it, or halve it), so you can see what each one does.
const TWEAK = {
  // the clock (these are close to the PS2's own proportions)
  clockSize: 0.255,       // part of the screen height
  rodLength: 0.81,
  rodThickness: 0.088,
  rodStart: 0.62,         // how far from the middle the rods begin

  // the lights in the middle
  lightCount: 7,          // whole numbers only
  lapsPerMinute: 21,      // for the first light. Each one after it does one more. Whole numbers only
  circleTurnsPerHour: 1100,   // how fast their circle spins. Whole numbers only. Try 0
  lightSize: 1,
  trailSeconds: 2.5,
  ballSmall: 0.31,        // how big their circle is when an hour starts...
  ballBig: 0.535,         // ...and when it ends. Keep it below rodStart, or they hit the rods

  // the wave
  waveHeight: 1,          // how tall the swings are
  waveSpeed: 1,
  silkWidth: 0.30,        // part of the screen height
  silkFolds: 1,           // 0 is smooth, 2 is very wrinkled
  violet: 1,              // 0 is plain, 1 is a hint, 3 is a lot

  // the specks
  dustAmount: 1,          // the glitter along the wave
  flakeTumble: 1,         // how quickly each flake turns, and so how often it flashes
  dustSpeed: 1,
  starSpeed: 1,
};

// Which color each month gets, January to December
const MONTHS = [
  'Frost', 'Rose', 'Emerald', 'Blossom', 'Aurora', 'Lagoon',
  'Amber', 'Sunset', 'Violet', 'Ember', 'Smoke', 'Midnight',
];

// How light it is at different hours: 0 is night, 1 is evening, 2 is day.
// It slides smoothly from one row to the next.
const DAYLIGHT = [
  // [hour, light]
  [0, 0],
  [5, 0],
  [7, 1],
  [9.5, 2],
  [16, 2],
  [19, 1],
  [21.5, 1],
  [23.5, 0],
  [24, 0],
];

// hue:         how far the blue sky is turned around the color wheel, in degrees
// saturation:  how strong the color is
// day:         turns bright colors down a little in daytime
// haze, line, glow: the soft light, the thin lines and the strong light, as red, green, blue (0 to 255)
const COLORS = {
  Midnight: { hue: 0, saturation: 1, day: 0.874, haze: [38, 78, 200], line: [138, 172, 255], glow: [50, 120, 255] },
  Frost:    { hue: -14, saturation: 0.6, day: 0.715, haze: [70, 117, 168], line: [161, 198, 232], glow: [91, 162, 214] },
  Lagoon:   { hue: -32, saturation: 0.95, day: 0.553, haze: [42, 162, 196], line: [141, 233, 252], glow: [55, 225, 250] },
  Emerald:  { hue: -58, saturation: 0.75, day: 0.55, haze: [58, 180, 154], line: [153, 240, 218], glow: [76, 229, 182] },
  Aurora:   { hue: -82, saturation: 0.62, day: 0.585, haze: [69, 169, 108], line: [160, 233, 185], glow: [89, 216, 126] },
  Amber:    { hue: 177, saturation: 0.8, day: 0.609, haze: [184, 145, 54], line: [243, 211, 150], glow: [234, 170, 71] },
  Sunset:   { hue: 160, saturation: 0.88, day: 0.715, haze: [190, 108, 48], line: [248, 184, 145], glow: [243, 121, 62] },
  Ember:    { hue: 142, saturation: 0.85, day: 0.853, haze: [188, 67, 50], line: [246, 154, 147], glow: [240, 70, 65] },
  Rose:     { hue: 112, saturation: 0.8, day: 0.837, haze: [184, 54, 103], line: [243, 150, 189], glow: [234, 71, 148] },
  Blossom:  { hue: 92, saturation: 0.62, day: 0.806, haze: [169, 69, 140], line: [233, 160, 215], glow: [216, 89, 192] },
  Violet:   { hue: 48, saturation: 0.85, day: 0.983, haze: [126, 50, 188], line: [197, 147, 246], glow: [145, 65, 240] },
  Smoke:    { hue: 0, saturation: 0.2, day: 0.752, haze: [103, 111, 135], line: [185, 192, 208], glow: [132, 146, 173] },
};
