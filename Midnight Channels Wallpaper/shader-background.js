// ============================================================
//  THE BACKGROUND: sky, threads, stars and glitter (the silk itself is in silk.js)
//
//  The text between the backticks is a shader, written in a language called GLSL.
//  It is not run once. The graphics card runs it for every single pixel, every frame,
//  and each run answers one question: "what color am I?"
//
//  Words you will see a lot:
//    vec2, vec3        two or three numbers together (a position, or a color)
//    mix(a, b, 0.3)    30% of the way from a to b
//    smoothstep(a, b, x)   0 below a, 1 above b, and a soft ramp in between
//    exp(-d * 10.0)    1 when d is 0, then fades away quickly. This makes things glow
//    length(p)         how far p is from the middle
//
//  Numbers always need a dot in GLSL: write 2.0, not 2
// ============================================================

const SHADER_HELPERS = `
// Color 0 is black and 1 is full light, so this is white
const vec3 WHITE = vec3(1.0);
const float TURN = 6.2831853;   // one full circle

// The opposite of smoothstep: 1 when d is close, 0 when d is far
float fade(float close, float far, float d) {
  return 1.0 - smoothstep(close, far, d);
}

// A number that looks random, but is always the same for the same place.
// A shader can't remember where it put a star, so it works it out again every time.
float random(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Soft, cloudy randomness: random numbers in a grid, blended together
float softRandom(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float top    = mix(random(cell),                  random(cell + vec2(1.0, 0.0)), f.x);
  float bottom = mix(random(cell + vec2(0.0, 1.0)), random(cell + 1.0),            f.x);
  return mix(top, bottom, f.y);
}
`;

const SHADER_CURVE = `
// One long, slow curve. It is three sine waves of different lengths and speeds
// added together, so it never quite repeats. "shape" gives each curve its own form.
// The silk, the threads and the dust all use it, so they move together.
float curve(float x, float shape, float t) {
  t *= WAVE_SPEED;
  return WAVE_HEIGHT * (
      0.110 * sin(x * 1.15 + t * 0.21 + shape)
    + 0.065 * sin(x * 2.03 - t * 0.16 + shape * 2.3)
    + 0.030 * sin(x * 3.70 + t * 0.27 + shape * 4.1));
}
`;

const SHADER_BACKGROUND = `
// On a steep part of a curve, straight up is longer than the shortest way there.
// This corrects for it, so lines keep the same thickness everywhere.
float steepness(float x, float shape, float t) {
  float slope = (curve(x + 0.01, shape, t) - curve(x - 0.01, shape, t)) / 0.02;
  return 1.0 / sqrt(1.0 + slope * slope);
}

// ---------- The specks ----------

// One layer of stars. The sky is cut into a grid, and each square gets one star or none.
float starLayer(vec2 p, float gridSize, float seed, float amount) {
  p.x += time * 0.0040 * STAR_SPEED * (1.0 + seed * 0.35);
  p.y += sin(time * 0.013 + seed) * 0.012;

  vec2 square = floor(p * gridSize);
  vec2 inSquare = fract(p * gridSize) - 0.5;
  float lottery = random(square + seed * 17.0);
  float big     = random(square + seed * 31.0 + 7.0);
  if (lottery > amount) return 0.0;   // no star in this square

  vec2 star = (vec2(random(square + 3.1 + seed), random(square + 9.7 + seed)) - 0.5) * 0.7;
  float d = length(inSquare - star) / gridSize * min(resolution.y, 1080.0);
  float size = 0.55 + 1.5 * big * big * big;   // cubed, so most of them stay small
  float twinkle = 0.65 + 0.35 * sin(time * (0.4 + big) + lottery * 90.0);

  float dot_ = fade(size * 0.3, size + 0.8, d);
  float halo = 0.10 * exp(-d / (size * 3.2)) * step(0.8, big);   // only the biggest have one
  return twinkle * (dot_ + halo) * (0.35 + 0.65 * big);
}

// Glitter that travels along with the wave. Same grid trick as the stars, but "fromWave"
// (how far we are from the wave) decides how much of it there is.
//
// Each speck is a tiny flake, tumbling in the air. Most of the time it's dim. When it happens
// to face the light, it flashes, and then it's gone again. The flash has a bit of rainbow in it.
vec3 flakeLayer(vec2 p, float gridSize, float seed, float fromWave) {
  float closeness = exp(-fromWave * fromWave / 0.0075);
  if (closeness < 0.02) return vec3(0.0);

  p.x += time * 0.0085 * DUST_SPEED * (1.0 + seed * 0.2);
  float cluster = smoothstep(0.30, 0.72, softRandom(vec2(p.x * 1.5 + seed * 3.0, seed + time * 0.01)));
  float amount = closeness * (0.10 + 0.90 * cluster) * 0.62 * DUST_AMOUNT;
  if (amount < 0.01) return vec3(0.0);

  vec2 grid = vec2(p.x, fromWave + 0.5 + seed) * gridSize;
  vec2 square = floor(grid);
  vec2 inSquare = fract(grid) - 0.5;
  float lottery = random(square + seed * 13.0);
  float big     = random(square + seed * 41.0 + 3.0);
  if (lottery > amount) return vec3(0.0);

  // how the flake is turned right now, and how well it catches the light
  float tumble = time * FLAKE_TUMBLE * (0.35 + 0.75 * random(square + 21.0 + seed)) + lottery * 200.0;
  float flash = pow(abs(cos(tumble)), 36.0);

  vec2 speck = (vec2(random(square + 5.3 + seed), random(square + 11.9 + seed)) - 0.5) * 0.6;
  float d = length(inSquare - speck) / gridSize * min(resolution.y, 1080.0);
  float size = (0.7 + 1.5 * big * big) * (1.0 + 0.5 * flash);
  float dot_ = fade(size * 0.25, size + 0.8, d);
  float halo = exp(-d / (size * 2.4));
  float insideSquare = fade(0.02, 0.20, length(inSquare - speck));   // so the glow never reaches the next square

  vec3 rainbow = 0.62 + 0.38 * cos(TURN * (lottery * 9.0 + tumble * 0.12 + vec3(0.0, 0.33, 0.67)));
  vec3 calm = mix(lineColor, WHITE, 0.55) * (0.20 + 0.28 * big) * dot_;
  vec3 bright = mix(WHITE, rainbow, 0.45) * (1.35 * dot_ + 0.55 * halo) * flash;
  return (calm + bright) * insideSquare;
}

// A few flakes are so close to you that they're out of focus: big, soft and faint
vec3 closeFlakes(vec2 p, float fromWave) {
  float closeness = exp(-fromWave * fromWave / 0.030);
  if (closeness < 0.03) return vec3(0.0);
  vec2 grid = vec2(p.x + time * 0.017 * DUST_SPEED, fromWave + 4.0 + sin(time * 0.05) * 0.02) * 6.0;
  vec2 square = floor(grid);
  float lottery = random(square + 71.0);
  if (lottery > 0.36 * closeness * DUST_AMOUNT) return vec3(0.0);

  vec2 speck = (vec2(random(square + 3.0), random(square + 8.0)) - 0.5) * 0.7;
  float d = length(fract(grid) - 0.5 - speck) / 6.0;
  float size = 0.004 + 0.007 * random(square + 5.0);
  float comesAndGoes = 0.35 + 0.65 * pow(abs(cos(time * 0.21 + lottery * 90.0)), 3.0);
  return mix(lineColor, WHITE, 0.3) * 0.17 * comesAndGoes * fade(size * 0.55, size, d);
}
`;

// Puts all of the background together
const SHADER_MAIN = `
// "screen" goes from 0 to 1 in both directions.
// "p" is the same, but with y pointing down and x stretched, so circles stay round.
vec3 drawBackground(vec2 screen) {
  float aspect = resolution.x / resolution.y;
  vec2 p = vec2(screen.x * aspect, 1.0 - screen.y);
  float pixel = max(1.0, resolution.y / 1000.0) / resolution.y;

  // --- 1. The sky: dark at the top, with one big calm glow and a small one on the left ---
  vec3 color = mix(skyTop, skyBottom, smoothstep(0.0, 1.0, p.y));

  vec2 glowCenter = vec2(0.5, 1.0 - min(wavePosition + 0.2, 0.95));
  float bigGlow = pow(max(0.0, 1.0 - length((screen - glowCenter) / vec2(0.62, 0.46))), 1.4);
  color = mix(color, hazeColor, hazeAmount * bigGlow * mix(0.75, 0.85, min(daylight, 1.0)));

  float sideGlow = pow(max(0.0, 1.0 - length((screen - vec2(0.05, 0.42)) / vec2(0.38, 0.6))), 1.5);
  color += hazeColor * 0.16 * sideGlow * (1.0 - min(daylight, 1.0) * 0.6);

  // slightly darker toward the corners
  vec2 fromMiddle = (screen - 0.5) * vec2(1.05, 1.15);
  color *= 1.0 - 0.24 * smoothstep(0.15, 0.75, dot(fromMiddle, fromMiddle) * 1.6);

  // --- 2. The wave: the sheet of silk from silk.js, then a few thin threads crossing over it ---
  vec3 light = vec3(0.0);
  vec3 silkColor = mix(hazeColor, lineColor, 0.55) * (1.0 + vec3(0.10, -0.07, 0.0) * VIOLET);

  if (waveAmount > 0.003) {
    vec3 sheet = texture2D(silkSheet, screen).rgb;
    light += silkColor * sheet.r * 1.5
           + mix(silkColor, mix(lineColor, WHITE, 0.35), 0.75) * sheet.g
           + mix(lineColor, WHITE, 0.4) * sheet.b;
  }

  if (waveAmount > 0.003 && abs(p.y - wavePosition) < 0.45 * max(1.0, WAVE_HEIGHT)) {
    for (int i = 0; i < 2; i++) {
      float n = float(i);
      float shape = 1.3 + n * 1.9;
      float t = time * (0.9 + n * 0.13);
      float threadY = wavePosition - 0.02 + n * 0.022 + curve(p.x, shape, t) * (0.95 - n * 0.12);
      float d = abs(p.y - threadY);
      if (d > 0.06) continue;
      d *= steepness(p.x, shape, t);
      float thread = 0.42 * fade(0.0, pixel * 1.5, d) + 0.05 * exp(-d / 0.008);
      float comesAndGoes = 0.55 + 0.45 * sin(p.x * 2.1 + n * 2.0 + time * 0.1);
      light += thread * comesAndGoes * mix(lineColor, WHITE, 0.4);
    }
  }

  float dimmerAtSides = min(1.0, mix(0.72, 1.0, 0.25 + smoothstep(0.0, 0.35, screen.x) * fade(0.75, 1.0, screen.x)));
  light *= waveAmount * dimmerAtSides * 0.78;
  color += light * (1.0 - color * 0.75);   // adds less where it's already bright, so nothing burns out

  // --- 3. Stars everywhere, a few more near the wave, and glitter on the wave itself ---
  float firstCurve = curve(p.x, 0.4, time);
  float nearWave = exp(-pow((p.y - wavePosition - firstCurve * 0.8) / 0.13, 2.0));
  float amount = starAmount * (0.12 + 0.5 * nearWave * waveAmount);
  vec3 specks = WHITE * (starLayer(p, 14.0, 1.0, amount * 0.90)
               + starLayer(p, 27.0, 2.0, amount * 0.75) * 0.8
               + starLayer(p, 46.0, 3.0, amount * 0.55) * 0.6) * mix(lineColor, WHITE, 0.65);

  if (waveAmount > 0.003 && starAmount > 0.003) {
    float fromWave = p.y - wavePosition + 0.015 - firstCurve * 0.85;
    specks += waveAmount * min(starAmount, 1.4) * (
        flakeLayer(p, 32.0, 1.0, fromWave)
      + flakeLayer(p, 54.0, 2.0, fromWave + 0.015) * 0.85
      + closeFlakes(p, fromWave));
  }
  color += specks * mix(1.0, 0.75, clamp(daylight - 1.0, 0.0, 1.0));

  return color;
}

// Everything starts here, once for every pixel
void main() {
  vec2 screen = gl_FragCoord.xy / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 fromClock = (vec2((screen.x - 0.5) * aspect, screen.y - 0.5) - clockPosition) / clockSize;

  vec3 color;
  if (clockAmount > 0.003 && length(fromClock) < 2.1) {
    Glass glass = lookThroughRods(fromClock);

    // Glass bends light, so we draw the background from a slightly different place.
    // This one line is most of what makes the rods look like glass.
    color = drawBackground(screen + glass.bend * clockAmount * clockSize / vec2(aspect, 1.0));

    color = mix(color, skyBottom * 0.45, 0.80 * clockAmount * fade(0.30, 1.35, length(fromClock)));   // darker in the middle
    color *= mix(vec3(1.0), glass.tint, clockAmount);
    color += glass.light * (1.0 - color * 0.7) * clockAmount;
  } else {
    color = drawBackground(screen);
  }

  // a tiny bit of noise, or the dark sky would show stripes
  color += (random(gl_FragCoord.xy + fract(time) * 61.0) - 0.5) / 200.0;
  gl_FragColor = vec4(color, 1.0);
}
`;
