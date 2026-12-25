// ============================================================
//  LIGHTS: draws the seven flying lights and their trails
//
//  The rods are worked out pixel by pixel, in shader-clock.js. The lights are done the
//  normal way: we build shapes out of triangles, and the graphics card fills them in.
//  A trail is a long thin ribbon through all the places the light has just been.
// ============================================================

const TRAIL_POINTS = 110;
const TRAIL_WIDTH = 0.032;     // half the width, with room for the glow
const HEAD_WIDTH = 0.42;       // half the size of the square around each light

// Every corner of a triangle has five numbers: x, y, and three that tell the shader what it's part of
const NUMBERS_PER_CORNER = 5;

const LIGHTS_CORNERS = `
attribute vec2 place;
attribute vec3 info;
uniform vec2 clockPosition;
uniform float clockSize, aspect;
varying vec3 v;
void main() {
  v = info;
  gl_Position = vec4((clockPosition + place * clockSize) * 2.0 / vec2(aspect, 1.0), 0.0, 1.0);
}
`;

const LIGHTS_PIXELS = `
varying vec3 v;
void main() {
  vec3 light;
  if (v.z > 0.5) {
    // the light itself: a bright core with a soft glow around it
    float d = length(v.xy) * HEAD_WIDTH;
    float size = d / LIGHT_SIZE;
    light = mix(lineColor, WHITE, 0.85) * fade(0.030, 0.046, size)                // a small white ball
          + mix(glowColor, lineColor, 0.3) * 0.62 * exp(-size * 12.0);          // and its glow
    light *= fade(0.6, 1.0, length(v.xy));
  } else {
    // the trail: v.x goes from -1 to 1 across it, and v.y is its age, from 0 to 1
    float d = abs(v.x) * TRAIL_WIDTH;
    float young = 1.0 - v.y;
    float shape = 0.85 * fade(0.0, max(0.011, pixelSize * 2.2), d) + 0.16 * exp(-d * 60.0) * fade(0.5, 1.0, abs(v.x));
    // it starts nearly white and turns into the deep color as it fades, like on the PS2
    light = shape * young * mix(glowColor, mix(lineColor, WHITE, 0.5), young * young);
  }
  gl_FragColor = vec4(light * clockAmount, 1.0);
}
`;

// Fills a list with the corners of all triangles
function buildLights(seconds) {
  const resting = restingDirections();
  const corners = [];
  const triangle = (...three) => three.forEach(corner => corners.push(...corner));
  const square = (a, b, c, d) => { triangle(a, b, c); triangle(b, d, c); };

  for (let number = 0; number < lightCount(); number++) {
    // Where has this light been? Ask for its position now, a bit ago, a bit before that...
    const points = [];
    for (let i = 0; i < TRAIL_POINTS; i++) {
      const ago = i / (TRAIL_POINTS - 1) * TWEAK.trailSeconds;
      points.push(toScreen(lightPosition(number, seconds - ago, resting)));
    }

    // Put a left and a right side on every point, so the line becomes a ribbon
    const sides = points.map(([x, y], i) => {
      const [x1, y1] = points[Math.max(0, i - 1)];
      const [x2, y2] = points[Math.min(TRAIL_POINTS - 1, i + 1)];
      const length = Math.hypot(x2 - x1, y2 - y1) || 1;
      const sideX = -(y2 - y1) / length * TRAIL_WIDTH;
      const sideY = (x2 - x1) / length * TRAIL_WIDTH;
      const age = i / (TRAIL_POINTS - 1);
      return [[x + sideX, y + sideY, 1, age, 0], [x - sideX, y - sideY, -1, age, 0]];
    });
    for (let i = 1; i < TRAIL_POINTS; i++) square(...sides[i - 1], ...sides[i]);

    // And a square for the light itself
    const [x, y] = points[0];
    const w = HEAD_WIDTH;
    square([x - w, y - w, -1, -1, 1], [x + w, y - w, 1, -1, 1], [x - w, y + w, -1, 1, 1], [x + w, y + w, 1, 1, 1]);
  }
  return new Float32Array(corners);
}
