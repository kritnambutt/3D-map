// กฎเฉพาะของย่านหัวหมาก: วงแหวนรอบราชมังคลา ลานหน้าสนาม และเขตของสถานที่ที่ปั้นแล้ว
import * as THREE from 'three';
import { SPEC as S } from '../spec.js';
import { SPEC as IN } from './indoor-huamark/spec.js';
import { SPEC as PL } from './pool-huamark/spec.js';
import { buildAround, REPLACED } from './hua-mak-around.js';
import { inPoly } from '../context.js';
const C = S.center, DEG = 180 / Math.PI;
const local = (x, y, P) => { const a = P.tiltDeg * Math.PI / 180, dx = x - P.center.e, dy = y - P.center.n; return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)]; };
export const HUA_MAK_CTX = {
  name: 'hua-mak', ring: C, half: 430, replaced: REPLACED, around: buildAround, green: [[[-255, -20], [-175, -40], [-160, 60], [-185, 165], [-290, 140]]],
  ground({ disc, pave, skin }) { disc(new THREE.CircleGeometry(205, 96), -.24, pave, 'ring-apron', C.e, C.n); disc(new THREE.CircleGeometry(149, 96), -.08, skin('plaza'), 'plaza', C.e, C.n); },
  built(x, y, around) { const [u, v] = local(x, y, IN), r = Math.hypot(u, v), d = Math.atan2(v, u) * DEG; if (r < 61 || Math.hypot(u - IN.pavilion.u, v - IN.pavilion.v) < 19 || (r < 96 && IN.canopies.some(c => d > c.from - 4 && d < c.to + 4 || d + 360 > c.from - 4 && d + 360 < c.to + 4)) || (r < 70 && d > IN.solar.from - 3 && d < IN.solar.to + 3)) return true; const [p, q] = local(x, y, PL); return p > -69 && p < 34 && Math.abs(q) < 53 || Math.abs(p) < 12 && q > 0 && q < 72 || around.avoid.some(a => inPoly(x, y, a)); },
  // ลานหน้าบันไดใหญ่: รถเข็นขายของ กรวย แผงกั้น ม้านั่ง ถังขยะ ธง
  extras({ put, edge, clear }) {
  const pol = (d, r) => [C.e + r * Math.cos(d / DEG), C.n + r * Math.sin(d / DEG)]; const at = (id, d, r, o = {}) => { const [x, y] = pol(d, r); if (edge(x, y) > .6 && clear(x, y)) put(id, x, y, d / DEG + (o.turn || 0), o); };
  for (let i = 0; i < 9; i++) at('food-stall', 26 + i * 2.1, 168 + (i % 3) * 1.2, { turn: Math.PI, c: [0xd8402e, 0x2f6fb5, 0xe6b32e, 0x3f9a5a, 0xe8e4da][i % 5] }); for (let i = 0; i < 14; i++) at('barrier', 38 + i * .75, 163, {}); for (let i = 0; i < 6; i++) at('cone', 54 + i * 1.2, 166);
  for (let d = 0; d < 360; d += 6) { at(d % 12 ? 'bench' : 'bench-wood', d, 151.5); if (d % 18 === 0) at('bin', d + 1.4, 151.5); if (d % 24 === 0) at('garden-lamp', d + 3, 150.2); if (d % 9 === 0) at('planter', d + 4.4, 150.6); }
  for (let i = 0; i < 12; i++) at('banner', 24 + i * 5.6, 150.4, { turn: Math.PI / 2 }); for (let i = 0; i < 7; i++) at('flag-th', 50 + i * 2, 172);
  for (const [d, r] of [[20, 188], [75, 190], [140, 186], [215, 186], [290, 188]]) at('flood-mast', d, r);
  },
};
