// ============================================================
//  THE GLASS RODS
//  (The flying lights are in lights.js, and how it all moves is in clock-motion.js)
//
//  The rods are real 3D. For each pixel we shoot an imaginary ray from
//  the eye into the scene, and work out where it enters and leaves the glass.
//  That's called ray tracing.
//
//  The clock is about 1 unit from its middle to the middle of a rod.
//  x points right, y points up, and z points away from you.
// ============================================================

const SHADER_CLOCK = `
const float EYE = 3.2;                             // how far away you are
const float ROD_HALF = ROD_LENGTH / 2.0;
const float ROD_CENTER = ROD_START + ROD_HALF;     // from the middle of the clock

// A rod has six long sides and two ends. That's four pairs of flat faces:
// 0 is the two ends, 1 to 3 are the sides, turned 60 degrees from each other.
vec3 faceDirection(int i) {
  if (i == 0) return vec3(1.0, 0.0, 0.0);
  if (i == 1) return vec3(0.0, 0.0, 1.0);
  if (i == 2) return vec3(0.0, 0.8660254, 0.5);
  return vec3(0.0, -0.8660254, 0.5);
}

float faceDistance(int i) {
  return i == 0 ? ROD_HALF : ROD_THICKNESS;
}

// Things farther away look smaller. This turns a 3D point into a place on the screen.
vec2 toScreen(vec3 point) {
  return point.xy * EYE / (EYE + point.z);
}

// What we find out for each pixel
struct Glass {
  vec2 bend;    // how far the glass moves the background
  vec3 tint;    // glass swallows a bit of the light that goes through it
  vec3 light;   // reflections, and everything that glows
};

// What the glass reflects. There's no real room around it, so this makes one up:
// a big soft lamp above, a thin bright one to the side, and a dim glow from below.
vec3 room(vec3 direction) {
  float above = smoothstep(0.25, 0.85, direction.y);
  float side  = smoothstep(0.80, 0.97, dot(direction, normalize(vec3(-0.75, 0.25, -0.6))));
  float below = smoothstep(0.1, 1.0, -direction.y);
  return lineColor * above * 0.9 + mix(lineColor, WHITE, 0.7) * side * 1.6 + glowColor * below * 0.30 + hazeColor * 0.25;
}

// s is where we are, measured from the middle of the clock
Glass lookThroughRods(vec2 s) {
  float pixel = 1.0 / (resolution.y * clockSize);

  // the ray from your eye through this pixel
  vec3 eye = vec3(0.0, 0.0, -EYE);
  vec3 ray = normalize(vec3(s, 0.0) - eye);

  vec2 bend = vec2(0.0);
  vec3 tint = vec3(1.0);
  vec3 light = vec3(0.0);

  // Look at all twelve rods, but skip the ones that are nowhere near this pixel
  for (int i = 0; i < 12; i++) {
    float angle = float(i) * TURN / 12.0;
    vec3 along = faceRight * sin(angle) + faceUp * cos(angle);     // from the middle of the clock, outward

    vec2 inner = toScreen(along * ROD_START);
    vec2 line  = toScreen(along * (ROD_START + ROD_LENGTH)) - inner;
    float toRod = length(s - inner - line * clamp(dot(s - inner, line) / dot(line, line), 0.0, 1.0));

    float glowing = 0.0;
    if (float(i) == hour) {
      glowing = 1.0;
      light += glowColor * (0.10 + 0.26 * lightLeft) * exp(-toRod * 7.0);   // soft light around it
    }
    if (toRod > ROD_THICKNESS * 2.6) continue;

    // The other two directions of the rod, turned by its own spin
    vec3 flat_ = faceRight * cos(angle) - faceUp * sin(angle);
    vec3 across = flat_ * cos(rodSpin) - faceAway * sin(rodSpin);
    vec3 out_   = flat_ * sin(rodSpin) + faceAway * cos(rodSpin);

    // Turn the ray, instead of the rod. Now the rod always lies still along x.
    vec3 start = vec3(dot(eye, along) - ROD_CENTER, dot(eye, across), dot(eye, out_));
    vec3 dir   = vec3(dot(ray, along), dot(ray, across), dot(ray, out_));

    // Where does the ray go in, and where does it come out?
    // It's inside the rod only while it is between both faces of every pair.
    float enter = -10000.0;
    float leave = 10000.0;
    vec3 enterFace = vec3(0.0);
    vec3 leaveFace = vec3(0.0);
    for (int f = 0; f < 4; f++) {
      vec3 face = faceDirection(f);
      float toward = dot(face, dir);
      if (abs(toward) < 0.00001) toward = 0.00001;
      float middle = -dot(face, start) / toward;
      float half_ = faceDistance(f) / abs(toward);
      if (middle - half_ > enter) { enter = middle - half_; enterFace = -face * sign(toward); }
      if (middle + half_ < leave) { leave = middle + half_; leaveFace =  face * sign(toward); }
    }
    float glass = smoothstep(0.0, pixel * 9.0, leave - enter);
    if (glass <= 0.0) continue;   // the ray missed this rod

    vec3 front = start + dir * enter;
    vec3 back  = start + dir * leave;

    // how close are we to an edge, on the front and on the back?
    float toFrontEdge = 9.0;
    float toBackEdge = 9.0;
    for (int f = 0; f < 4; f++) {
      vec3 face = faceDirection(f);
      float size = faceDistance(f);
      if (abs(dot(face, enterFace)) < 0.99) toFrontEdge = min(toFrontEdge, size - abs(dot(face, front)));
      if (abs(dot(face, leaveFace)) < 0.99) toBackEdge  = min(toBackEdge,  size - abs(dot(face, back)));
    }
    float edgeWidth = max(pixel * 2.2, 0.007);
    float frontEdge = fade(0.0, edgeWidth, toFrontEdge);
    float backEdge  = fade(0.0, edgeWidth, toBackEdge);
    float isEnd = max(abs(enterFace.x), abs(leaveFace.x));   // 1 if we look at the end of the rod

    vec3 frontNormal = along * enterFace.x + across * enterFace.y + out_ * enterFace.z;   // which way the surface points
    vec3 backNormal  = along * leaveFace.x + across * leaveFace.y + out_ * leaveFace.z;

    // Light slows down in glass, so it changes direction on the way in, and again on the way out.
    // 1.45 is how much slower. If it can't get out, it bounces off the inside instead.
    vec3 inside = refract(ray, frontNormal, 1.0 / 1.45);
    vec3 outside = refract(inside, -backNormal, 1.45);
    if (dot(outside, outside) < 0.01) outside = reflect(inside, backNormal);
    vec2 moved = (outside.xy - ray.xy) * 0.55;
    bend += glass * moved / max(1.0, length(moved) / 0.45);

    // This is the PS2's own trick. A face you look straight at is plain blue glass, but the more
    // you see it from the side, the brighter it gets. Every face has its own angle, so as the rods
    // turn, one face after another flares up nearly white and goes dark again.
    float straight = abs(dot(ray, frontNormal));
    float flare = pow(1.0 - straight, 4.0) * 9.0 * fade(0.90, 1.0, 1.0 - straight);
    float backFlare = pow(1.0 - abs(dot(ray, backNormal)), 4.0) * 2.0;
    float deep = min(1.0, (leave - enter) / (2.0 * ROD_THICKNESS));   // how much glass we look through

    vec3 body = mix(hazeColor, glowColor, 0.55);
    vec3 plain = body * (0.20 + 0.16 * deep)
               + mix(lineColor, WHITE, 0.35) * (flare + backFlare) * 0.55
               + room(reflect(ray, frontNormal)) * 0.10
               + lineColor * (0.30 * frontEdge + 0.05 * backEdge);

    // Real glass is never perfectly smooth. This gives it a very faint, frosty texture.
    float frost = softRandom(vec2(front.x * 26.0, (front.y + front.z) * 60.0) + float(i) * 7.0) - 0.5;
    plain *= 1.0 + 0.30 * frost;

    // The flying lights shine on it. Close by it's strong, and it fades quickly.
    vec3 here = along * (front.x + ROD_CENTER) + across * front.y + out_ * front.z;
    float lampLight = 0.0;
    float lampFacing = 0.0;
    for (int k = 0; k < LIGHT_COUNT; k++) {
      vec3 toLamp = lights[k] - here;
      float fromRay = length(cross(toLamp, outside));   // do we see this light through the glass?
      plain += mix(glowColor, lineColor, 0.6) * 0.55 * exp(-fromRay * fromRay * 90.0) * step(0.0, dot(toLamp, outside));
      float d = length(toLamp);
      float strength = 1.0 / (1.0 + d * d * d * 9.0);
      lampLight += strength;
      lampFacing += strength * (0.45 + 0.55 * max(dot(frontNormal, toLamp / d), 0.0));
    }
    lampLight  *= 1.7 / float(LIGHT_COUNT);
    lampFacing *= 1.7 / float(LIGHT_COUNT);
    plain = plain * (0.72 + 0.6 * lampLight)
          + mix(glowColor, lineColor, 0.35) * lampFacing * 1.15
          + mix(lineColor, WHITE, 0.6) * lampLight * lampLight * (1.5 * frontEdge + 0.4 * backEdge + 0.4 * isEnd);

    // The rod of the current hour is full of light, and drains from the outer end inward.
    // "place" is 0 at the inner end and 1 at the outer end.
    float place = (0.5 * (front.x + back.x) + ROD_HALF) / (2.0 * ROD_HALF);
    vec3 full = mix(glowColor, lineColor, 0.55) * 1.25 + 0.16 + 0.5 * plain;
    full += 0.35 * smoothstep(0.55, 0.0, place);                       // hottest closest to the lights
    vec3 drained = plain + mix(glowColor, lineColor, 0.25) * 0.20;     // still a bit lit, so you can always find the hour
    vec3 lit = mix(full, drained, smoothstep(lightLeft - 0.006, lightLeft + 0.006, place));

    light += glass * mix(plain, lit, glowing);
    tint *= 1.0 - glass * (0.30 + 0.30 * deep) * (1.0 - 0.6 * normalize(lineColor));
  }

  // exp() here squeezes very bright light, like a camera would
  return Glass(bend, tint, 1.0 - exp(-light * 1.15));
}
`;
