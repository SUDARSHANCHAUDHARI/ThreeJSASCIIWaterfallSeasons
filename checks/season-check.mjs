// Known-answer check for the season timeline, day and night, and the particles in ../index.html. It cuts the block
// between `// SIM-START` and `// SIM-END` out of the page itself, so it tests the code the page runs.
// Hand-worked answers (ss = smoothstep, x² (3 - 2x) with x clamped to 0..1):
// 1. t = 0: full spring. Spring 1, every other weight 0, auto time is day.
// 2. t = 10.25: halfway into summer. ss(9, 11.5, 10.25) = 0.5, so summer 0.5 and spring 0.5; the name is already summer.
// 3. t = 22: summer to autumn. x = 0.4, ss = 0.16 * 2.2 = 0.352, so autumn 0.352 and summer 0.648; no litter yet.
// 4. t = 30: autumn 1 and fallen leaves (litter) 1.   t = 40: winter, snow and ice all 1, litter 0.
// 5. t = 46.25: winter to spring. Winter 0.5, spring 0.5; snow 1 - ss(45.5, 48) = 1 - 0.216 = 0.784; ice 1 - 0.784 = 0.216.
// 6. Names switch at 9 (summer), 21 (autumn), 33 (winter) and 45 (spring). N jumps 0 -> 9, 9 -> 21, 46 -> 57, -8 -> -3.
// 7. The loop is 48 s, also for negative times (?t=-8 shows the same frame as t = 40); weights stay in 0..1, sum to 1,
//    and the end of the loop meets its start.
// 8. Auto night: t = 0 day (0), t = 6 night (1), t = 4.25 dusk (ss(6.5, 8, 7.25) = 0.5). Day mode 0, night mode 1.
// 9. Particles: winter makes snowflakes and no petals or leaves; a spring day has 6 butterflies and no fireflies,
//    a spring night 40 fireflies and no butterflies. Two scenes from the same seed are identical after 300 steps.
// 10. Gust: a click 2 units left of a resting snowflake gives it vx 28 * (0.4 + 0.6 * 11/12) = 26.6 and vy 7 * 11/12;
//     a click on its right pushes it left; a flake lying on the ground is lifted again; one 30 units away does not move.
// Usage: node season-check.mjs            (checks the page)
//        control: node control-season.mjs (same check with the negative-time wrap removed; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
export const pageSim = () => {
  const html = readFileSync(here('../index.html'), 'utf8');
  const m = html.match(/\/\/ SIM-START[\s\S]*?\/\/ SIM-END/);
  assert.ok(m, 'SIM-START ... SIM-END block not found in index.html');
  return m[0];
};

const NAMES = ['CYCLE', 'seasonParams', 'nightAuto', 'nightLevel', 'nextSeasonTime', 'makeSim', 'stepSim', 'poke', 'counts',
               'statusText', 'GUST_POWER'];
const load = (code) => new Function(`${code}\nreturn { ${NAMES.join(', ')} };`)();
const WEIGHTS = ['spring', 'summer', 'autumn', 'winter', 'snow', 'ice', 'litter'];
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;

function expect(S, t, want) {
  const got = S.seasonParams(t);
  for (const [k, v] of Object.entries(want)) {
    if (typeof v === 'string') assert.equal(got[k], v, `t=${t}: ${k} is ${got[k]}, expected ${v}`);
    else assert.ok(near(got[k], v), `t=${t}: ${k} is ${got[k]}, expected ${v}`);
  }
}

export function check(code) {
  const S = load(code);
  assert.equal(S.CYCLE, 48, 'loop length changed');

  // 1-5. hand-worked timeline answers
  expect(S, 0, { name: 'spring', spring: 1, summer: 0, autumn: 0, winter: 0, snow: 0, ice: 0, litter: 0 });
  expect(S, 10.25, { name: 'summer', summer: 0.5, spring: 0.5, autumn: 0, winter: 0 });
  expect(S, 22, { name: 'autumn', autumn: 0.352, summer: 0.648, spring: 0, litter: 0 });
  expect(S, 30, { name: 'autumn', autumn: 1, litter: 1, snow: 0 });
  expect(S, 40, { name: 'winter', winter: 1, snow: 1, ice: 1, litter: 0, spring: 0 });
  expect(S, 46.25, { name: 'spring', winter: 0.5, spring: 0.5 });
  const melt = S.seasonParams(46.25);
  assert.ok(near(melt.snow, 0.784) && near(melt.ice, 0.216), `t=46.25: snow ${melt.snow}, ice ${melt.ice}`);

  // 6. season names and N
  for (const [t, name] of [[8.99, 'spring'], [9, 'summer'], [20.99, 'summer'], [21, 'autumn'], [32.99, 'autumn'],
    [33, 'winter'], [44.99, 'winter'], [45, 'spring'], [47.99, 'spring']]) {
    assert.equal(S.seasonParams(t).name, name, `t=${t}: season ${S.seasonParams(t).name}, expected ${name}`);
  }
  for (const [t, want] of [[0, 9], [9, 21], [46, 57], [-8, -3]]) {
    assert.ok(near(S.nextSeasonTime(t), want), `N from t=${t} went to ${S.nextSeasonTime(t)}, expected ${want}`);
  }

  // 7. negative times wrap into the same loop; weights in range; the seam is smooth
  for (const t of [-8, -3, -48, -40.5]) {
    const a = S.seasonParams(t), b = S.seasonParams(t + 48);
    assert.equal(a.name, b.name, `t=${t}: season ${a.name}, but t=${t + 48} is ${b.name}`);
    for (const k of WEIGHTS) assert.ok(near(a[k], b[k], 1e-9), `t=${t}: ${k} ${a[k]} vs ${b[k]} one loop later`);
  }
  for (let i = 0; i <= 4800; i++) {
    const s = S.seasonParams(i / 100);
    for (const k of WEIGHTS) assert.ok(s[k] >= 0 && s[k] <= 1, `t=${i / 100}: ${k} = ${s[k]} outside 0..1`);
    assert.ok(near(s.spring + s.summer + s.autumn + s.winter, 1, 1e-12), `t=${i / 100}: season weights do not sum to 1`);
    const n = S.nightAuto(i / 100);
    assert.ok(n >= 0 && n <= 1, `t=${i / 100}: night ${n} outside 0..1`);
  }
  const end = S.seasonParams(S.CYCLE - 1e-9), start = S.seasonParams(0);
  for (const k of WEIGHTS) assert.ok(near(end[k], start[k], 1e-6), `loop seam: ${k} jumps from ${end[k]} to ${start[k]}`);
  assert.ok(near(S.nightAuto(S.CYCLE - 1e-9), S.nightAuto(0), 1e-6), 'loop seam: night jumps');

  // 8. day and night
  assert.ok(near(S.nightAuto(0), 0) && near(S.nightAuto(6), 1) && near(S.nightAuto(4.25), 0.5),
    `auto night at 0, 6, 4.25: ${S.nightAuto(0)}, ${S.nightAuto(6)}, ${S.nightAuto(4.25)}`);
  assert.equal(S.nightLevel(6, 'day'), 0, 'day mode');
  assert.equal(S.nightLevel(0, 'night'), 1, 'night mode');

  // 9. particles by season and time of day
  const winter = S.counts(S.makeSim(1.5, 40, 'day'));
  assert.ok(winter.flake > 100 && winter.petal === 0 && winter.leaf === 0, `winter counts ${JSON.stringify(winter)}`);
  const springDay = S.counts(S.makeSim(1.5, 0, 'day')), springNight = S.counts(S.makeSim(1.5, 0, 'night'));
  assert.ok(springDay.petal > 50 && springDay.butterfly === 6 && springDay.firefly === 0, `spring day ${JSON.stringify(springDay)}`);
  assert.ok(springNight.firefly === 40 && springNight.butterfly === 0, `spring night ${JSON.stringify(springNight)}`);
  assert.ok(springDay.spray > 20, `spray ${springDay.spray}`);
  const p1 = S.makeSim(1.6, 12, 'auto', 3), p2 = S.makeSim(1.6, 12, 'auto', 3);
  for (let i = 0; i < 300; i++) { S.stepSim(p1, 1 / 30); S.stepSim(p2, 1 / 30); }
  assert.deepEqual(p1.parts.map((p) => [p.x, p.y]), p2.parts.map((p) => [p.x, p.y]), 'same seed gave different scenes');
  assert.match(S.statusText(p1), /^waterfall · (spring|summer|autumn|winter) · (day|night) · spray \d+/, 'status line');

  // 10. the gust
  const g = S.makeSim(1.5, 40, 'day');
  const flake = g.parts.find((p) => p.kind === 'flake' && !p.landed);
  const far = g.parts.find((p) => p.kind === 'flake' && p !== flake);
  g.parts = [flake, far];
  Object.assign(flake, { x: 50, y: 60, vx: 0, vy: 0 });
  Object.assign(far, { x: 50, y: 30, vx: 0, vy: 0, landed: true });
  assert.equal(S.poke(g, 48, 60), 1, 'the gust should move exactly the near flake');
  assert.ok(near(flake.vx, S.GUST_POWER * (0.4 + 0.6 * 11 / 12)) && near(flake.vx, 26.6, 1e-9), `vx after a click on the left: ${flake.vx}`);
  assert.ok(near(flake.vy, 7 * 11 / 12), `vy after the gust: ${flake.vy}`);
  const gustVx = flake.vx;
  assert.ok(far.landed && far.vx === 0, 'a flake 30 units away moved');
  Object.assign(flake, { vx: 0, vy: 0 });
  S.poke(g, 52, 60);
  assert.ok(flake.vx < -20, `a click on the right should push left, vx ${flake.vx}`);
  far.y = 60; far.x = 55;
  S.poke(g, 50, 60);
  assert.ok(!far.landed && far.vx > 0 && far.land < far.y, 'a flake lying on the ground was not lifted');

  const f = (x) => x.toFixed(4);
  return `t=22 autumn ${f(S.seasonParams(22).autumn)} (0.352); t=46.25 snow ${f(melt.snow)} (0.784), ice ${f(melt.ice)} (0.216); `
    + `gust vx ${f(gustVx)} (26.6); spring day ${springDay.butterfly} butterflies, spring night ${springNight.firefly} fireflies`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(check(pageSim()));
  console.log('season-check passed: names switch at 9, 21, 33, 45; t=-8 matches t=40; weights in 0..1 and sum to 1; seam smooth; '
    + 'auto night; particles by season; determinism; gust');
}
