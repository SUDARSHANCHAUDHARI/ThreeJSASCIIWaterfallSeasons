// Control for season-check.mjs: the same check with the negative-time wrap removed (plain t % CYCLE, the easy
// mistake: ?t=-8 would then show spring instead of the winter at t = 40). It must fail.
import { check, pageSim } from './season-check.mjs';

const code = pageSim();
const broken = code.replace('((t % CYCLE) + CYCLE) % CYCLE', 't % CYCLE');
if (broken === code) {
  console.error('control could not find the wrap in wrapT(); update control-season.mjs');
  process.exit(2);
}
check(broken);
console.log('control passed: season-check cannot tell a broken wrap');
