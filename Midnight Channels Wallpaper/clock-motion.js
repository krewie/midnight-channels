// ============================================================
//  CLOCK MOTION: where everything in the clock is right now
//
//  This follows how the PS2's own clock moves:
//    - The whole clock flips like a coin, once a minute.
//      The coin turns around the rod of the current hour, so that rod stays put.
//    - Every rod also spins around itself, four times a minute.
//    - The rod of the current hour starts full of light, and drains until the next hour.
//    - Seven lights fly in circles. The first does 21 laps a minute, the next 22, then 23...
//      They only meet at 0 seconds, when they all point at the hour.
//    - The circle they fly in spins too, 1100 times an hour. That's what makes the trails fan out.
//    - The ball of lights is small when the hour starts, and grows until it ends.
//
//  Thanks to github.com/JeanxPereira/CrystalClockVK, where the original was measured.
//
//  A 3D point is a list of three numbers: [right, up, away from you].
//  The middle of the clock is [0, 0, 0].
// ============================================================

const FULL_TURN = Math.PI * 2;
const EYE_DISTANCE = 3.2;      // how far you are from the clock
const REFILL_SECONDS = 5;      // how long the new rod takes to fill at a new hour

// ---------- Small 3D helpers ----------

const scale = (v, amount) => v.map(x => x * amount);
const add = (...vectors) => [0, 1, 2].map(i => vectors.reduce((sum, v) => sum + v[i], 0));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Turns a point around a line through the middle, like a wheel around its axle
function turnAround(point, axle, angle) {
  return add(
    scale(point, Math.cos(angle)),
    scale(cross(axle, point), Math.sin(angle)),
    scale(axle, dot(axle, point) * (1 - Math.cos(angle))),
  );
}

// ---------- Time ----------

// Everything below only needs one number: how many seconds have passed since midnight.
// From that, we can work out where things are now, or where they were 2 seconds ago.
const part = (seconds, length) => ((seconds / length) % 1 + 1) % 1;   // how far through something, 0 to 1
const throughMinute = seconds => part(seconds, 60);
const throughHour = seconds => part(seconds, 3600);
const throughTwelveHours = seconds => part(seconds, 12 * 3600);

// ---------- Which way the clock is facing ----------

// The three directions of the clock before it flips. We look at it slightly from the side.
function restingDirections() {
  const calm = settings.motion === 'calm';
  const leanUp   = -0.10 + (calm ? 0.10 * Math.sin(time * 0.071) : 0);
  const leanSide = -0.20 + (calm ? 0.20 * Math.sin(time * 0.053) : 0);
  const right = [Math.cos(leanSide), 0, -Math.sin(leanSide)];
  const up = [Math.sin(leanUp) * Math.sin(leanSide), Math.cos(leanUp), Math.sin(leanUp) * Math.cos(leanSide)];
  return { right, up, away: cross(right, up) };
}

// Points from the middle to a place on the clock face. 0 is at twelve, 0.25 at three.
const towards = (place, { right, up }) =>
  add(scale(right, Math.sin(place * FULL_TURN)), scale(up, Math.cos(place * FULL_TURN)));

const coinAngle = seconds => settings.motion === 'calm' ? 0 : throughMinute(seconds) * FULL_TURN;

// The three directions after the coin flip
function clockDirections(seconds) {
  const resting = restingDirections();
  const hour = Math.floor(throughTwelveHours(seconds) * 12);
  const axle = towards(hour / 12, resting);
  const angle = coinAngle(seconds);
  return {
    right: turnAround(resting.right, axle, angle),
    up: turnAround(resting.up, axle, angle),
    away: turnAround(resting.away, axle, angle),
  };
}

// ---------- The rod of the current hour ----------

// 1 is full and 0 is empty
function lightLeft(seconds) {
  const sinceNewHour = throughHour(seconds) * 3600;
  return Math.min(1 - throughHour(seconds), sinceNewHour / REFILL_SECONDS);
}

// ---------- The flying lights ----------

function ballSize(seconds) {
  const sinceNewHour = throughHour(seconds) * 3600;
  const shrinking = Math.max(0, 1 - sinceNewHour / REFILL_SECONDS);
  const growth = Math.max(throughHour(seconds), shrinking);
  return TWEAK.ballSmall + (TWEAK.ballBig - TWEAK.ballSmall) * growth;
}

// Where light number 0, 1, 2... is at a moment in time
function lightPosition(number, seconds, resting) {
  // The hour hand of a normal clock: it slides slowly from one rod to the next
  const hourHand = towards(throughTwelveHours(seconds), resting);

  // The circle they fly in flips along with the coin, and also spins quickly around the hour hand.
  // Because it turns while they fly, the trails never close up. They fan out into loops.
  const circleAngle = (throughMinute(seconds) - TWEAK.circleTurnsPerHour * throughHour(seconds)) * FULL_TURN;
  const otherWay = turnAround(resting.away, hourHand, circleAngle);

  const laps = (TWEAK.lapsPerMinute + number) * throughMinute(seconds);
  return scale(add(
    scale(hourHand, Math.cos(laps * FULL_TURN)),
    scale(otherWay, Math.sin(laps * FULL_TURN)),
  ), ballSize(seconds));
}

// Things farther away look smaller. This turns a 3D point into a flat place on the screen.
function toScreen([x, y, away]) {
  const smaller = EYE_DISTANCE / (EYE_DISTANCE + away);
  return [x * smaller, y * smaller];
}
