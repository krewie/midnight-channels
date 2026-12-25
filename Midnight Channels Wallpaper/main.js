// ============================================================
//  MAIN: works out the time and colors, and tells the
//  graphics card to draw a new picture many times a second
// ============================================================

const canvas = document.getElementById('gl');
const cubeBox = document.getElementById('cubes');
const digits = document.getElementById('digits');

// ---------- Small helpers ----------

// The point that is "amount" of the way from a to b, for a whole list of numbers
const blend = (a, b, amount) => a.map((x, i) => x + (b[i] - x) * amount);

const from255 = color => color.map(x => x / 255);

// Hue, saturation and lightness to red, green and blue (0 to 1)
function hsl(hue, saturation, lightness) {
  hue = ((hue % 360) + 360) % 360;
  const strength = Math.min(1, saturation) * Math.min(lightness, 1 - lightness);
  return [0, 8, 4].map(offset => {
    const k = (offset + hue / 30) % 12;
    return lightness - strength * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
}

// ---------- Time ----------

let pretendHour = null;      // the Hour slider in the browser panel sets this
let frozenSeconds = null;    // only used while making preview pictures

function currentHour() {
  if (pretendHour !== null) return pretendHour;
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

// 0 is night, 1 is evening, 2 is day, and anything in between
function daylightNow() {
  if (settings.time !== 'auto') return { night: 0, evening: 1, day: 2 }[settings.time] ?? 1;
  const hour = currentHour();
  for (let i = 1; i < DAYLIGHT.length; i++) {
    const [startHour, startLight] = DAYLIGHT[i - 1];
    const [endHour, endLight] = DAYLIGHT[i];
    if (hour <= endHour) return startLight + (endLight - startLight) * (hour - startHour) / (endHour - startHour);
  }
  return 0;
}

// Seconds since midnight. The clock works out everything from this one number.
function secondsToday() {
  const now = new Date();
  const seconds = frozenSeconds ?? now.getSeconds() + now.getMilliseconds() / 1000;
  const hour = pretendHour ?? now.getHours() + now.getMinutes() / 60;
  return Math.floor(hour * 60 + 0.001) * 60 + seconds;
}

// ---------- Colors ----------

const currentColor = () => COLORS[settings.color] || COLORS[MONTHS[new Date().getMonth()]];

// Everything that can change slowly, in one long list of numbers,
// so the wallpaper can glide from one look to another.
function makeLook() {
  const color = currentColor();
  const sky = (hue, saturation, lightness) => hsl(hue + color.hue, saturation * color.saturation, lightness);

  // the sky at night, in the evening and in the day: top, bottom, glow
  const skies = [
    { top: sky(228, 0.83, 0.024), bottom: sky(228, 0.83, 0.024), haze: from255(color.haze), amount: 0.5 },
    { top: sky(228, 0.65, 0.12),  bottom: sky(226, 0.70, 0.09),  haze: sky(218, 0.75, 0.30), amount: 0.8 },
    { top: sky(218, 0.64, 0.34 * color.day), bottom: sky(220, 0.62, 0.23 * color.day), haze: sky(212, 0.75, 0.52 * color.day), amount: 0.8 },
  ];
  const daylight = daylightNow();
  const first = Math.min(1, Math.floor(daylight));
  const a = skies[first];
  const b = skies[first + 1];
  const part = daylight - first;

  return [
    ...blend(a.top, b.top, part),           // 0, 1, 2
    ...blend(a.bottom, b.bottom, part),     // 3, 4, 5
    ...blend(a.haze, b.haze, part),         // 6, 7, 8
    a.amount + (b.amount - a.amount) * part, // 9
    ...from255(color.line),                 // 10, 11, 12
    ...from255(color.glow),                 // 13, 14, 15
    daylight,                               // 16
    { few: 0.35, normal: 1, many: 2, off: 0 }[settings.stars] ?? 1, // 17
    settings.scene === 'cubes' ? 0 : 1,     // 18, how much wave
    1 - settings.height / 100,              // 19, where the wave is
    settings.clock === 'off' ? 0 : 1,       // 20, how much clock
  ];
}

let look = makeLook();   // what's on screen
let goal = look;         // what it's gliding toward

// ---------- Cubes and numbers ----------

// [which picture, left %, top %, height in % of the screen]
const CUBES = {
  both:  [[0, 74, 12, 25], [2, 17, 9, 14]],
  cubes: [[2, 10, 12, 14], [0, 73, 13, 26], [1, 14, 52, 19], [1, 85, 60, 12]],
};

function updateCubes() {
  const { scene } = settings;
  const visible = scene !== 'veil';

  if (visible && cubeBox.dataset.scene !== scene) {
    cubeBox.dataset.scene = scene;
    cubeBox.innerHTML = CUBES[scene].map(([picture, left, top, height]) => {
      const opacity = picture === 0 ? 0.95 : 0.75;
      return `<img alt="" src="cube${picture}.webp" style="left:${left}%; top:${top}%; height:${height}vh; opacity:${opacity}">`;
    }).join('');
  }

  // the pictures are blue, so turn them to the right color
  const { hue, saturation } = currentColor();
  cubeBox.style.filter = hue || saturation < 1 ? `hue-rotate(${hue}deg) saturate(${saturation})` : '';
  cubeBox.style.opacity = visible ? 1 : 0;

  // remove them once they have faded out, so they don't cost anything
  if (!visible) setTimeout(() => {
    if (settings.scene !== 'veil') return;
    cubeBox.innerHTML = '';
    delete cubeBox.dataset.scene;
  }, 1600);
}

function updateDigits() {
  const twoDigits = n => String(Math.floor(n)).padStart(2, '0');
  const now = new Date();
  const hours = pretendHour === null ? now.getHours() : pretendHour % 24;
  const minutes = pretendHour === null ? now.getMinutes() : pretendHour % 1 * 60;
  digits.textContent = `${twoDigits(hours)}:${twoDigits(minutes)}`;
  digits.style.opacity = settings.clock === 'digits' ? 0.92 : 0;
}

let lastDetail = settings.detail;

// Call this after changing anything in settings
function settingsChanged() {
  if (lastDetail !== settings.detail) {
    lastDetail = settings.detail;
    resetSharpness();
    resize();
  }
  goal = makeLook();
  updateCubes();
  updateDigits();
}

// ---------- Talking to the graphics card ----------

const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });

// "Uniforms" are the values we send to the shader for every picture
const UNIFORMS = {
  resolution: 'vec2', time: 'float',
  skyTop: 'vec3', skyBottom: 'vec3', hazeColor: 'vec3', lineColor: 'vec3', glowColor: 'vec3',
  hazeAmount: 'float', daylight: 'float', starAmount: 'float', waveAmount: 'float', wavePosition: 'float',
  clockAmount: 'float', clockPosition: 'vec2', clockSize: 'float',
  hour: 'float', lightLeft: 'float', rodSpin: 'float',
  faceRight: 'vec3', faceUp: 'vec3', faceAway: 'vec3',
};

const lightCount = () => Math.max(1, Math.round(TWEAK.lightCount));

// Turns the TWEAK numbers into constants for the shader: rodLength becomes ROD_LENGTH
function tweakConstants() {
  return Object.entries(TWEAK).filter(([name]) => name !== 'clockSize').map(([name, value]) => {
    const constant = name.replace(/[A-Z]/g, letter => '_' + letter).toUpperCase();
    return name === 'lightCount'
      ? `const int ${constant} = ${lightCount()};`
      : `const float ${constant} = ${Number(value).toFixed(5)};`;
  }).join('\n');
}

// A "program" is two shaders together. The first one places the corners of triangles,
// and the second one colors the pixels inside them.
function makeProgram(cornerShader, pixelShader) {
  const compile = (type, code) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

    // show the line it complains about, since the line numbers don't match the files
    const message = gl.getShaderInfoLog(shader);
    const line = Number((message.match(/0:(\d+)/) || [])[1]);
    throw Error(`${message}\n${line ? 'Look for this line: ' + code.split('\n')[line - 1].trim() : ''}`);
  };

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, cornerShader));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, pixelShader));
  gl.linkProgram(program);

  // lets us write picture.uniform('time') to find where a value goes
  const found = {};
  const uniform = name => found[name] ??= gl.getUniformLocation(program, name);
  return { program, uniform, buffer: gl.createBuffer() };
}

let ready = false;
let picture;   // the background and the rods
let flying;    // the lights and their trails

function startGraphics() {
  const uniformLines = Object.entries(UNIFORMS).map(([name, type]) => `uniform ${type} ${name};`).join('\n');

  // This corner shader only places one big triangle that covers the whole screen
  picture = makeProgram(
    'attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }',
    ['precision highp float;', uniformLines, tweakConstants(), 'uniform vec3 lights[LIGHT_COUNT];',
      'uniform sampler2D silkSheet;', SHADER_HELPERS, SHADER_CURVE, SHADER_BACKGROUND, SHADER_CLOCK, SHADER_MAIN].join('\n'),
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, picture.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  startSilk();

  flying = makeProgram(
    LIGHTS_CORNERS,
    ['precision highp float;', 'uniform vec3 lineColor, glowColor;', 'uniform float clockAmount, pixelSize;',
      tweakConstants(), `const float TRAIL_WIDTH = ${TRAIL_WIDTH.toFixed(4)};`, `const float HEAD_WIDTH = ${HEAD_WIDTH.toFixed(4)};`,
      SHADER_HELPERS, LIGHTS_PIXELS].join('\n'),
  );

  ready = true;
  resize();
}

const CLOCK_POSITION = [0, 0.02];   // from the middle of the screen

// On a tall, narrow screen the width decides instead
const clockSize = () => TWEAK.clockSize * Math.min(1, innerWidth / innerHeight * 1.0694);

let time = 100 + Math.random() * 400;   // a random start, so it looks different every time

function draw() {
  const seconds = secondsToday();
  drawSilk();
  drawPicture(seconds);
  if (look[20] > 0.003) drawLights(seconds);
}

function drawPicture(seconds) {
  const { program, uniform, buffer } = picture;
  const fromLook = (name, i) => gl.uniform3f(uniform(name), look[i], look[i + 1], look[i + 2]);
  const vec3 = (name, value) => gl.uniform3f(uniform(name), ...value);
  const float = (name, value) => gl.uniform1f(uniform(name), value);

  gl.useProgram(program);
  gl.disable(gl.BLEND);
  gl.bindTexture(gl.TEXTURE_2D, silkPicture.texture);
  gl.uniform2f(uniform('resolution'), canvas.width, canvas.height);
  float('time', time);

  fromLook('skyTop', 0);
  fromLook('skyBottom', 3);
  fromLook('hazeColor', 6);
  float('hazeAmount', look[9]);
  fromLook('lineColor', 10);
  fromLook('glowColor', 13);
  float('daylight', look[16]);
  float('starAmount', look[17]);
  float('waveAmount', look[18]);
  float('wavePosition', look[19]);

  // the clock: see clock-motion.js
  const face = clockDirections(seconds);
  float('clockAmount', look[20]);
  gl.uniform2f(uniform('clockPosition'), ...CLOCK_POSITION);
  float('clockSize', clockSize());
  float('hour', Math.floor(throughTwelveHours(seconds) * 12));
  float('lightLeft', lightLeft(seconds));
  float('rodSpin', coinAngle(seconds) * 4);
  vec3('faceRight', face.right);
  vec3('faceUp', face.up);
  vec3('faceAway', face.away);
  const resting = restingDirections();
  const places = Array.from({ length: lightCount() }, (_, i) => lightPosition(i, seconds, resting));
  gl.uniform3fv(uniform('lights[0]'), places.flat());

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  usePart(program, 'corner', 2, 2, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function drawLights(seconds) {
  const { program, uniform, buffer } = flying;
  const corners = buildLights(seconds);

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);   // adds light, but never burns out
  gl.uniform3f(uniform('lineColor'), look[10], look[11], look[12]);
  gl.uniform3f(uniform('glowColor'), look[13], look[14], look[15]);
  gl.uniform1f(uniform('clockAmount'), look[20]);
  gl.uniform2f(uniform('clockPosition'), ...CLOCK_POSITION);
  gl.uniform1f(uniform('clockSize'), clockSize());
  gl.uniform1f(uniform('aspect'), canvas.width / canvas.height);
  gl.uniform1f(uniform('pixelSize'), 1 / (canvas.height * clockSize()));

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.DYNAMIC_DRAW);
  usePart(program, 'place', 2, NUMBERS_PER_CORNER, 0);
  usePart(program, 'info', 3, NUMBERS_PER_CORNER, 2);
  gl.drawArrays(gl.TRIANGLES, 0, corners.length / NUMBERS_PER_CORNER);
}

// Tells the graphics card which of the numbers in a buffer belong to which name
function usePart(program, name, count, numbersPerCorner, start) {
  const place = gl.getAttribLocation(program, name);
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, count, gl.FLOAT, false, numbersPerCorner * 4, start * 4);   // a number is 4 bytes
}

// ---------- Size and sharpness ----------

let sharpness = 1;   // goes down a little by itself if the graphics card can't keep up

function resize() {
  const screenScale = Math.min(devicePixelRatio || 1, 3);
  const widest = settings.detail === 'light' ? 1920 : 3840;
  const scale = screenScale * Math.min(1, widest / (innerWidth * screenScale)) * sharpness;
  canvas.width = Math.round(innerWidth * scale);
  canvas.height = Math.round(innerHeight * scale);
  if (ready) gl.viewport(0, 0, canvas.width, canvas.height);
  digits.style.top = 48 + clockSize() * 173 + '%';
}

let frames = 0;
let frameTime = 0;
let slowBefore = 0;
let settled = false;

function resetSharpness() {
  sharpness = 1;
  frames = frameTime = slowBefore = 0;
  settled = false;
}

// Every 90 frames: if it's slower than about 45 a second, try a lower resolution.
// If that didn't help, the problem is somewhere else, so go back.
function checkSpeed(gap) {
  if (settled || document.hidden || gap <= 0 || gap > 250 || (fpsLimit && fpsLimit < 50)) return;
  frameTime += gap;
  if (++frames < 90) return;
  const average = frameTime / frames;
  frames = frameTime = 0;

  if (slowBefore && average > slowBefore * 0.92) {
    sharpness = Math.min(1, sharpness / 0.8);
    settled = true;
    resize();
  } else if (average > 22 && sharpness > 0.5) {
    slowBefore = average;
    sharpness *= 0.8;
    resize();
  } else {
    slowBefore = 0;
  }
}

// ---------- The loop ----------

let fpsLimit = 0;      // 0 means as smooth as the screen allows
let lastRefresh = 0;
let lastDrawn = 0;
let refreshTime = 0;   // how long your screen takes between two pictures, measured as we go
let skipped = 0;

// The browser calls this every time the screen is about to refresh
function frame(now) {
  requestAnimationFrame(frame);
  const gap = now - lastRefresh;
  lastRefresh = now;
  if (gap > 0 && gap < 100) refreshTime = refreshTime ? refreshTime + (gap - refreshTime) * 0.05 : gap;

  // With an FPS limit, draw on every 2nd or 3rd refresh, so the steps are always even
  const every = fpsLimit && refreshTime ? Math.max(1, Math.round(1000 / fpsLimit / refreshTime)) : 1;
  if (++skipped < every) return;
  skipped = 0;

  const passed = Math.min(0.1, (now - lastDrawn) / 1000);   // in seconds
  lastDrawn = now;
  time += passed * settings.speed / 100;
  look = blend(look, goal, 1 - Math.exp(-passed * 2.2));
  if (ready) draw();
  checkSpeed(gap);
}

// ---------- Start ----------

addEventListener('resize', resize);
canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); ready = false; });
canvas.addEventListener('webglcontextrestored', startGraphics);

try {
  startGraphics();
} catch (error) {
  console.error(error);
  const box = document.getElementById('error');
  box.textContent = 'The picture could not be drawn.\n\n' + error.message;
  box.hidden = Boolean(window.wallpaperRegisterAudioListener);   // not on your desktop

  // still show a nice sky
  const css = i => `rgb(${goal.slice(i, i + 3).map(x => Math.round(x * 255))})`;
  document.body.style.background = `linear-gradient(${css(0)}, ${css(6)} 70%, ${css(3)})`;
}

resize();
updateCubes();
updateDigits();
requestAnimationFrame(frame);
setInterval(updateDigits, 1000);
setInterval(() => { goal = makeLook(); updateCubes(); }, 60000);   // follow the clock and the month

// Wallpaper Engine calls these when you change something in its settings
window.wallpaperPropertyListener = {
  applyUserProperties(properties) {
    for (const name in settings) if (properties[name]) settings[name] = properties[name].value;
    settingsChanged();
  },
  applyGeneralProperties(properties) {
    if (properties.fps) fpsLimit = properties.fps.value ?? properties.fps;
  },
};

// Draws one exact moment. Only used to make the preview picture.
window.__film = (atTime, changes, hour, seconds = 24) => {
  frozenSeconds = seconds;
  Object.assign(settings, changes);
  if (hour !== undefined) pretendHour = hour;
  settingsChanged();
  look = goal;
  time = atTime;
  if (ready) draw();
  return ready;
};
