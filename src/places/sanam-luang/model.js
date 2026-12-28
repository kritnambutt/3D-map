// สนามหลวง: ลานพระเมรุมาศครึ่งใต้ สนามหญ้าครึ่งเหนือ ถนนและทิวมะขามรอบวง กำแพงวังกับหมู่ยอดวัดพระแก้วทางใต้
import { structure } from '3d-engine/struct.js';
import { THAI, BODY, COB, loft, thaiRoof, trident, lattice } from '../river-parts.js';
import { SPEC as S } from './spec.js';
import palace from './palace.js';
import { meru, thamma, sala, tower, gatePav, grow, chat } from './meru.js';
const TAU = Math.PI * 2, mix = (a, c, t) => a + (c - a) * t;
const G = (c, r = .34) => [c, { roughness: r, metalness: .5, envMapIntensity: 1.4 }];
export const MATS = () => { const T = THAI(), keep = ['white', 'gold', 'tileO', 'tileR', 'tileG', 'tileY', 'trim', 'edge', 'yod', 'red', 'dark', 'stone', 'floor', 'step', 'pave', 'low']; return { ...Object.fromEntries(keep.map(k => [k, T[k]])),
  goldL: G(0xe6bd58), goldT: [0xffffff, { map: lattice('#c08f33', '#f3d98c'), roughness: .4, metalness: .25 }], goldD: G(0xb9862f), greenG: G(0x6b7d3f), blueT: [0x4d6f8e, { roughness: .4 }], tileBl: [0x5b86ab, {}, 'rooftile'], tileBd: [0x446f96, {}, 'rooftile'], tilePo: [0x7fa3ab, {}, 'rooftile'], tileS: [0xaab3b6, {}, 'rooftile'], tileN: [0x34466c, {}, 'rooftile'], yod2: G(0xc09a4c), wallW: [0xeeebe2, {}, 'paint', { streak: .35, stain: .25 }],
  porcA: [0xe6e6e4, { roughness: .5 }], porcB: [0xdfe4ea, { roughness: .5 }], porcC: [0xeae2da, { roughness: .5 }], porcD: [0xdde6df, { roughness: .5 }], cream: [0xe9dcbc, {}, 'paint'], panel: [0x8fbbe6, { roughness: .45 }], panelG: [0xd8bd77, { roughness: .4, metalness: .3 }], screen: G(0xd5a240), rose: [0xb8503f, { roughness: .5 }], drape: [0xa31f22, { roughness: .8, side: 2 }], carpet: [0x8e1f22, { roughness: .9 }], stepW: [0xe6e2d8, {}, 'concrete'],
  court: [0x5a5d63, {}, 'paving'], teal: [0x5d868d, {}, 'paving'], peach: [0xd8a27f, {}, 'paving'], road: [0x55575a, {}, 'asphalt'], line: [0xf0efe8], lineY: [0xe2b93b], tile: [0xb9a893, {}, 'paving'], lawn: [0x6f9450, {}, 'lawn'], lawnD: [0x7c8f5c, {}, 'turf'], vine: [0x4f7a38, {}, 'lawn'], water: [0x2f6f86, { roughness: .08 }], fence: [0x1f5a44, { roughness: .4, side: 2 }], lampG: [0x1f5a44, { roughness: .4 }], globe: [0xfff3d8, { roughness: .3 }], marble: [0xe9e2d8, { roughness: .4 }], kerbR: [0xb9352c], tent: [0xe9ebee, { roughness: .6 }] }; };
// วงรีสนาม: ปลายโค้งเหนือใต้ ช่วงกลางตรง
const oval = (u, a, s, n, ry, k = 26) => [...Array.from({ length: k + 1 }, (_, i) => { const t = i / k * Math.PI; return [u + a * Math.cos(t), n + ry * Math.sin(t)]; }), ...Array.from({ length: k + 1 }, (_, i) => { const t = Math.PI + i / k * Math.PI; return [u + a * Math.cos(t), s + ry * Math.sin(t)]; })];
const walk = (L, step, f, d0 = 0) => { let left = d0; for (let i = 0; i < L.length; i++) { const A = L[i], B = L[(i + 1) % L.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < .01) continue; let d = left; for (; d < l; d += step) f(mix(A[0], B[0], d / l), mix(A[1], B[1], d / l), Math.atan2(B[1] - A[1], B[0] - A[0])); left = d - l; } };
const F = S.field, RG = S.ring, IN = oval(F.u, F.half, F.s, F.n, F.ry), OUT = oval(RG.u, RG.half, RG.s, RG.n, RG.ry), at = k => oval(mix(F.u, RG.u, k), mix(F.half, RG.half, k), mix(F.s, RG.s, k), mix(F.n, RG.n, k), mix(F.ry, RG.ry, k));
const NORTH = [...IN.filter(p => p[1] > F.n - 1), [F.u - F.half, 99], [F.u + F.half, 99]];
const gateGap = (u, v) => Math.abs(v - 90) < 9 || Math.abs(v + 83) < 9 && u < -80 || Math.abs(v - 5) < 4;
function ground(b) {
  b.poly('tile', OUT, .09, .4); b.poly('lawn', IN.filter(p => p[1] < F.s + 1), .14, .3); b.box('lawn', F.u - F.half, F.u + F.half, 28, 80, -.16, .14); b.poly('lawnD', NORTH, .14, .3); b.poly('tile', [[-130, -296], [-140, -347], [84, -289], [98, -286], [154, -430], [188, -430], [96, -190], [80, -190]], -.06, .3); b.box('court', RG.u - RG.half, RG.u + RG.half, 80, 99, -.2, .15);
  b.poly('court', [[-98, -196], [57, -196], [57, 28], [-98, 28]], .15, .3); b.box('court', -14, 14, 28, 80, -.1, .15); b.box('court', -122, -90, -92, -74, -.1, .155);
  // ลานหน้าด้านเหนือ: กรอบสี่เหลี่ยมและดอกสี่กลีบบนพื้น
  for (const [a, c] of [[11.5, 24], [10.6, 23.1]]) b.box(a > 11 ? 'peach' : 'court', -a, a, 54 - c + 4, 54 + c - 4, 0, a > 11 ? .19 : .23); for (const v of [54, 12, -8, -26]) { b.poly('peach', [[-3.6, v], [0, v - 3], [3.6, v], [0, v + 3]], .26, .05); b.poly('court', [[-2.4, v], [0, v - 2], [2.4, v], [0, v + 2]], .29, .05); b.poly('white', [[-1, v], [0, v - .8], [1, v], [0, v + .8]], .32, .05); }
  // สระน้ำพุ
  for (const [u, v] of S.ponds) { const C = (r, n = 28) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * TAU), v + r * Math.sin(i / n * TAU)]); b.poly('peach', C(5.4), .22, .2); b.poly('marble', C(3.9), .62, .5); b.poly('water', C(3.5), .64, .05); b.poly('lawn', C(2.1), .8, .3); b.col('marble', u, v, .5, .7, 1.7); b.col('goldL', u, v, .9, 1.7, 1.9, 14, 1.1); grow(b, Array.from({ length: 9 }, (_, i) => [u + 1.5 * Math.cos(i / 9 * TAU), v + 1.5 * Math.sin(i / 9 * TAU), 'shrub-ixora', .55]), .8); }
  // สวนกลีบบัวด้านเหนือและสวนฝ้ายกับหม่อนด้านใต้
  const g = S.garden, petal = (u, v, r) => { for (const [k, m, z] of [[1, 'vine', .5], [.72, 'lawn', .3], [.42, 'rose', .36]]) b.poly(m, Array.from({ length: 20 }, (_, i) => { const t = i / 20 * TAU, q = r * k * (.62 + .38 * Math.abs(Math.sin(t))) ; return [u + q * Math.cos(t) * .8, v + q * Math.sin(t)]; }), z, z); }; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) petal(g.u0 + 6 + i * 11.2 + (j % 2) * 5, g.v0 + 5.5 + j * 9.6, 5.2); for (let i = 0; i < 5; i++) petal(-62 + i * 22, -226 - (i % 2) * 14, 6);
  // ถนนกลาง ราชดำเนินใน และรถจอดครึ่งเหนือ
  const [r0, r1] = S.road; void r0; for (let v = -210; v < 210; v += 9) b.box('line', r1 - 4.1, r1 - 3.95, v, v + 4, -.05, .02, { faces: 't', solid: false });
  // แยกหน้าพระลาน: ต่อผิวถนนสามสายที่เส้นแผนที่ขาดช่วงตรงแยก
  const at = (v, d) => [107 + (-277 - v) * .4276 + d, v - d * .4276]; b.poly('road', [at(-290, -7), at(-318, -7), at(-318, 7), at(-290, 7)], -.015, .1); b.poly('road', [[49, -271], [40, -279], [31, -287], [66, -279], [57, -281]], -.015, .1); b.poly('road', [[88, -273], [88, -283], [112, -290], [104, -268]], -.015, .1);
  for (const d of [-1.9, 1.9]) for (let v = -296; v > -312; v -= 6) b.poly('line', [at(v, d - .08), at(v - 3, d - .08), at(v - 3, d + .08), at(v, d + .08)], -.005, .02);
  for (const v of [112, 122, 134, 146, 158]) for (let u = -78, i = 0; u < 48; u += 3) { i++; if ((i * 7 + v) % 11 < 4 || Math.abs(u + 16) < 4) continue; b.put(['car-sedan', 'car-pickup', 'car-van', 'car-sedan', 'car-sedan', 'car-taxi-yg'][(i * 5 + v) % 6], u, v + (i % 2) * .6, .14, Math.PI / 2 * (i % 3 ? 1 : -1)); }
}
function edge(b) {
  // ทิวต้นมะขาม: วงใน กลาง นอก
  const T = []; for (const [k, st, d] of [[.2, 9.5, 0], [.48, 9.5, 4.7], [.78, 9.5, 2]]) walk(at(k), st, (u, v) => { if (!gateGap(u, v)) T.push([u, v, T.length % 5 === 2 ? 'padauk' : 'rain-tree-young', .56 + (T.length * 7 % 6) * .045]); }, d); grow(b, T, .12);
  // รั้วเหล็กสีเขียวปลายทองและเสาโคมเขียวทอง
  const L = at(.92); for (let i = 0; i < L.length; i++) { const A = L[i], B = L[(i + 1) % L.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < .1) continue; const n = Math.max(1, Math.round(l / 2.6)); for (let k = 0; k < n; k++) { const p = [mix(A[0], B[0], k / n), mix(A[1], B[1], k / n)], q = [mix(A[0], B[0], (k + 1) / n), mix(A[1], B[1], (k + 1) / n)], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (gateGap(...m)) continue; b.beam('fence', [...p, .1], [...p, 1.7], .12); b.beam('gold', [...p, 1.7], [...p, 1.95], .14); for (const z of [.35, 1.35]) b.beam('fence', [...p, z], [...q, z], .05); if (b.m) for (let j = 1; j < 7; j++) { const x = mix(p[0], q[0], j / 7), y = mix(p[1], q[1], j / 7), w = .025; b.q('fence', [x - w, y - w, .2], [x + w, y + w, .2], [x + w, y + w, 1.5], [x - w, y - w, 1.5]); b.q('gold', [x - w * 1.6, y - w * 1.6, 1.5], [x + w * 1.6, y + w * 1.6, 1.5], [x, y, 1.68], [x, y, 1.68]); } b.wallSolid(p, q, .1, 1.7); } }
  walk(at(1.03), 26, (u, v) => lamp(b, u, v), 8); walk(at(.02), 42, (u, v) => { if (v > 80 || v < -200) lamp(b, u, v); }, 5);
}
export function lamp(b, u, v, z = .1) { b.beam('lampG', [u, v, z], [u, v, z + .9], .42); b.beam('gold', [u, v, z + .9], [u, v, z + 1.05], .46); b.beam('lampG', [u, v, z + 1], [u, v, z + 5.4], .15); b.beam('gold', [u, v, z + 3.2], [u, v, z + 3.4], .24); for (const [x, y] of [[1, 0], [-1, 0]]) { b.beam('lampG', [u, v, z + 4.6], [u + x * .8, v + y, z + 5.1], .07); b.col('globe', u + x * .8, v + y, .2, z + 5.15, z + 5.6, 8, .26); } b.col('globe', u, v, .24, z + 5.5, z + 6.05, 8, .3); b.beam('gold', [u, v, z + 6.05], [u, v, z + 6.5], .1); }
// อนุสาวรีย์ช้างสำริดหน้าแยกป้อมเผด็จ ทรงย่อ
function elephants(b) { const [u, v] = S.elephants; b.poly('kerbR', Array.from({ length: 20 }, (_, i) => [u + 7 * Math.cos(i / 20 * TAU), v + 5 * Math.sin(i / 20 * TAU)]), .2, .3); b.poly('vine', Array.from({ length: 20 }, (_, i) => [u + 6.6 * Math.cos(i / 20 * TAU), v + 4.6 * Math.sin(i / 20 * TAU)]), .45, .3); b.box('white', u - 3.4, u + 3.4, v - 1.9, v + 1.9, 0, 2); b.box('white', u - 1.3, u + 1.3, v - 1.3, v + 1.3, 2, 4.4); for (let i = 0; i < 4; i++) { const r = 1.2 * (1 - i * .22); b.box('gold', u - r, u + r, v - r, v + r, 4.4 + i * .8, 5 + i * .8, { solid: false }); } b.beam('gold', [u, v, 7.4], [u, v, 9], .2); if (b.m) for (const s of [-1, 1]) { const P = (f, l, z) => [u + s * (1.2 + f), v + l, 2 + z]; for (const l of [-.45, .45]) { b.beam('marble', P(.1, l, 0), P(.1, l, 1.2), .42); b.beam('marble', P(1.3, l, 0), P(1.3, l, 1.2), .42); } b.beam('marble', P(-.2, 0, 1.6), P(1.6, 0, 1.6), 1.25, 1.2); b.beam('marble', P(1.6, 0, 2), P(2.3, 0, 2.1), .85, .9); b.beam('marble', P(2.3, 0, 1.9), P(2.6, 0, .5), .28); b.beam('marble', P(1.7, -.7, 1.9), P(1.8, .7, 1.9), .1, .8); } }
// ศาลหลักเมือง: ศาลาขาวหลังคาสี่มุขเขียวขอบทอง ยอดปรางค์ขาว ทรงย่อ
function shrineLM(b) { const [u, v] = S.lakmueang; b.box('white', u - 11, u + 11, v - 11, v + 11, 0, .8, { top: 'floor' }); b.box('white', u - 6, u + 6, v - 6, v + 6, .8, 7); for (const ax of ['u', 'v']) thaiRoof(b, u, v, ax, 10.5, 5.4, 6.4, 12.4, { tiers: 3, colors: ['tileS', 'tileS', 'gold'], ridge: 'white', gable2: 'white' }); for (const x of [-9, -4.6, 4.6, 9]) for (const y of [-4.2, 4.2]) { b.beam('white', [u + x, v + y, .8], [u + x, v + y, 6.4], .5); b.beam('white', [u + y, v + x, .8], [u + y, v + x, 6.4], .5); } b.box('white', u - 3.4, u + 3.4, v - 3.4, v + 3.4, 9, 13, { solid: false }); loft(b, 'white', BODY, [[3.5, 13], [3.3, 14], [2.7, 14.6], [2.5, 16.4], [2.1, 17], [2, 19]], u, v); loft(b, 'white', COB, [[1.95, 19], [2, 20.6], [1.75, 23], [1.35, 25.4], [.7, 27], [.1, 27.6]], u, v); trident(b, u, v, 27.4, 2.8, 'white'); grow(b, Array.from({ length: 20 }, (_, i) => [u - 13.5 + (i % 10) * 3, v + (i < 10 ? -13 : 13), 'shrub-ixora', 1.3]), 0); }
function main(b) {
  ground(b); edge(b); meru(b); thamma(b); for (const [u, v, ax, a, w] of S.halls) sala(b, u, v, ax, a, w);
  for (const [a, c, d, e] of S.thim) { const U = c - a > e - d; sala(b, (a + c) / 2, (d + e) / 2, U ? 'u' : 'v', (U ? c - a : e - d) / 2, 3.5, { z: .4, h: 3.2, rise: 2.7, tiers: 1, barge: 'white', gable: 'white' }); }
  for (const p of S.towers) tower(b, ...p); gatePav(b, ...S.gate); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { chat(b, s * 16.5 + s * i * 6, 27.6, .15, 5.6, 'gold', .6); chat(b, s * 16.5 + s * i * 6, -196.8, .15, 5.6, 'gold', .6); }
  grow(b, Array.from({ length: 14 }, (_, i) => [24 + i * 2.2, i % 2 ? 31 : 72, 'shrub-ixora', 1.2]), .14);
  elephants(b); palace(b); shrineLM(b);
}
export const { build, solids } = structure(MATS, main);
const R = (a, c, d, e) => [[a, d], [c, d], [c, e], [a, e]], C = (u, v, r, n = 24) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * TAU), v + r * Math.sin(i / n * TAU)]), T = S.thamma;
export const PLAN = { floors: [{ id: 'G', name: 'พื้นสนาม', z: 0, shapes: [
  { n: 'ทางเดินใต้ต้นมะขาม', k: 'out', quiet: true, p: OUT, go: [68, -40] }, { n: 'สนามหญ้าฝั่งเหนือ', k: 'out', p: NORTH, go: [-16, 200] }, { n: 'ลานพระเมรุมาศ', k: 'hall', p: C(0, -83, 45), go: [-36, -83], dz: .2 }, { n: 'ฐานพระเมรุมาศ', k: 'main', p: R(-23.6, 23.6, -108, -58), go: [-21.8, -78], dz: .9 }, { n: 'พระเมรุมาศ', k: 'void', p: R(-7.5, 7.5, -90.5, -75.5) }, { n: 'พระที่นั่งทรงธรรม', k: 'room', p: R(T.u - 11, T.u + 11, -145, -21), go: [-64, -120], dz: 1.2 }, { n: 'มุขกลาง', k: 'room', p: R(-104, -52, -90.5, -75.5), go: [-80, -83], dz: 1.2 },
  ...S.halls.map(([u, v, ax, a, w], i) => ({ n: 'ศาลาลูกขุน ' + (i + 1), k: 'room', p: ax === 'u' ? R(u - a, u + a, v - w, v + w) : R(u - w, u + w, v - a, v + a), go: [u, v], dz: .75 })), { n: 'พลับพลายก', k: 'room', p: R(29, 47, 39, 51), go: [38, 45], dz: 1.4 }, { n: 'สวนด้านเหนือ', k: 'out', p: R(-86, -18, 32, 72) }, { n: 'วัดพระแก้ว (ชมจากข้างนอก)', k: 'void', p: [[-36, -354], [70, -322], [112, -458], [6, -486]] }, { n: 'ประตูมณีนพรัตน์', k: 'void', p: R(3, 13, -321, -311) },
] }] };
export const SPOTS = [
  { id: 'north', name: 'ลานหน้าด้านเหนือ', mode: 'walk', uv: [0, 40, .2], to: [0, -83, 17] },
  { id: 'meru', name: 'ใกล้พระเมรุมาศ', mode: 'walk', uv: [-31, -60, .2], to: [0, -83, 16] },
  { id: 'terrace', name: 'หน้าพระที่นั่งทรงธรรม', mode: 'walk', uv: [-46, -83, .2], to: [0, -83, 18] },
  { id: 'thamma', name: 'ในพระที่นั่งทรงธรรม', mode: 'walk', inside: true, uv: [-64, -138, 1.2], to: [-64, -96, 3.4] },
  { id: 'air', name: 'มุมสูงมองลงใต้ เห็นวัง', mode: 'drone', uv: [-20, 135, 82], to: [-4, -110, 0] },
  { id: 'west', name: 'มุมสูงจากทางตะวันตก', mode: 'drone', uv: [-196, -83, 74], to: [0, -83, 4] },
  { id: 'corner', name: 'แยกป้อมเผด็จ มองวัดพระแก้ว', mode: 'drone', uv: [166, -224, 27], to: [44, -380, 13] },
  { id: 'shrine', name: 'เหนือศาลหลักเมือง มองพระบรมมหาราชวัง', mode: 'drone', uv: [170, -204, 31], to: [44, -364, 11] },
  { id: 'wall', name: 'ถนนหน้าพระลาน เลียบกำแพงวัง', mode: 'walk', uv: [62, -283, 0], to: [4, -372, 13] },
  { id: 'tamarind', name: 'ใต้ทิวต้นมะขาม', mode: 'walk', uv: [66, 40, .09], to: [62, -80, 4] },
  { id: 'field', name: 'สนามหญ้าฝั่งเหนือ', mode: 'walk', uv: [-10, 175, .14], to: [0, -83, 26] },
  { id: 'sky', name: 'บินเหนือสนามหลวง', mode: 'drone', uv: [230, 190, 170], to: [0, -160, 0] },
];
