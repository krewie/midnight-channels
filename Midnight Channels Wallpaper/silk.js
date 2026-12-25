// ============================================================
//  SILK: the big wave
//
//  This is one long sheet of cloth, made of a grid of small triangles in 3D.
//  The corner shader bends the grid into a wave, and the pixel shader lights it.
//
//  Real silk is nearly invisible when you look straight at it, and bright where it
//  turns away from you. That one rule draws all the folds. Nobody draws them by hand.
//  The PS3's wave works the same way, which we learned from
//  github.com/faquino/PlayStation-3-XMB and github.com/linkev/PlayStation-3-XMB
//
//  The sheet is drawn into a hidden picture first, and shader-background.js puts
//  that picture on the sky. That way the glass rods can bend it too.
// ============================================================

const SILK_ALONG = 240;    // squares from left to right. More is smoother, but slower
const SILK_ACROSS = 72;    // squares from one edge to the other

const SILK_CORNERS = `
attribute vec2 grid;       // both from 0 to 1: how far along the sheet, and how far across it
varying float across;
varying vec3 normal;       // which way the cloth is facing

// Where a point of the flat sheet ends up: x, y (down) and depth
vec3 bend(vec2 g) {
  float x = g.x * (aspect + 0.3) - 0.15;
  float t = time * WAVE_SPEED;
  float v = g.y - 0.5;

  // the sheet is wide in some places and narrow in others
  float width = SILK_WIDTH * (0.80 + 0.28 * sin(x * 1.3 - t * 0.11) + 0.12 * sin(x * 2.9 + t * 0.17));

  // soft folds that wander across it
  float fold = SILK_FOLDS * (0.062 * sin(v * 7.0 + x * 1.7 + t * 0.23)
                           + 0.026 * sin(v * 13.0 - x * 2.3 + t * 0.31 + 1.0));

  // and the whole sheet slowly twists, like a ribbon you hold at both ends
  float twist = 0.45 + 0.50 * sin(x * 1.05 - t * 0.13 + 0.6) + 0.22 * sin(x * 2.2 + t * 0.09);
  float y     = v * width * cos(twist) - fold * sin(twist);
  float depth = v * width * sin(twist) + fold * cos(twist);

  return vec3(x, wavePosition + curve(x, 0.4, time) + y, depth);
}

void main() {
  vec3 here = bend(grid);

  // To know which way the cloth faces, look at two points right next to this one
  vec3 alongSheet  = bend(grid + vec2(0.002, 0.0)) - here;
  vec3 acrossSheet = bend(grid + vec2(0.0, 0.004)) - here;
  normal = normalize(cross(alongSheet, acrossSheet));
  across = grid.y;

  gl_Position = vec4(here.x / aspect * 2.0 - 1.0, 1.0 - here.y * 2.0, 0.0, 1.0);
}
`;

// Red is the soft light on the cloth, green the bright folds, blue the thin line along its edges.
// The real colors come later. Overlapping layers simply add up.
const SILK_PIXELS = `
varying float across;
varying vec3 normal;
void main() {
  float facing = abs(normalize(normal).z);   // 1 is straight at you, 0 is seen from the side

  float cloth = 0.17 + 0.30 * pow(1.0 - facing, 1.5);
  float folds = smoothstep(0.0, 0.22, facing) * exp(-pow(facing / 0.42, 2.0));

  // it gets thinner toward both edges, so it never ends suddenly
  float toEdge = min(across, 1.0 - across);
  float solid = smoothstep(0.0, 0.22, toEdge) * smoothstep(0.0, 0.12, facing);
  float line = exp(-pow((toEdge - 0.006) / 0.005, 2.0)) * (across < 0.5 ? 1.0 : 0.45);

  gl_FragColor = vec4(cloth * solid, folds * solid * 0.44, line * 0.60 * smoothstep(0.0, 0.2, facing), 1.0);
}
`;

// ---------- The grid of triangles ----------

function buildSilkGrid() {
  const corners = [];
  for (let i = 0; i < SILK_ALONG; i++) {
    for (let j = 0; j < SILK_ACROSS; j++) {
      const left = i / SILK_ALONG, right = (i + 1) / SILK_ALONG;
      const top = j / SILK_ACROSS, bottom = (j + 1) / SILK_ACROSS;
      corners.push(left, top, right, top, left, bottom, right, top, right, bottom, left, bottom);
    }
  }
  return new Float32Array(corners);
}

let silk;           // the program
let silkPicture;    // the hidden picture it draws into

function startSilk() {
  silk = makeProgram(
    ['precision highp float;', 'uniform float time, aspect, wavePosition;', tweakConstants(), SHADER_CURVE, SILK_CORNERS].join('\n'),
    ['precision highp float;', SILK_PIXELS].join('\n'),
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, silk.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, buildSilkGrid(), gl.STATIC_DRAW);

  silkPicture = { texture: gl.createTexture(), frame: gl.createFramebuffer(), width: 0, height: 0 };
}

function drawSilk() {
  const { width, height } = canvas;

  gl.bindTexture(gl.TEXTURE_2D, silkPicture.texture);
  if (silkPicture.width !== width || silkPicture.height !== height) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    Object.assign(silkPicture, { width, height });
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, silkPicture.frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, silkPicture.texture, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  if (look[18] > 0.003) {
    gl.useProgram(silk.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);   // just add everything up
    gl.uniform1f(silk.uniform('time'), time);
    gl.uniform1f(silk.uniform('aspect'), width / height);
    gl.uniform1f(silk.uniform('wavePosition'), look[19]);
    gl.bindBuffer(gl.ARRAY_BUFFER, silk.buffer);
    usePart(silk.program, 'grid', 2, 2, 0);
    gl.drawArrays(gl.TRIANGLES, 0, SILK_ALONG * SILK_ACROSS * 6);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);   // back to the real screen
}
