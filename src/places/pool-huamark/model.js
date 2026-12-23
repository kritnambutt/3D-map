// สระว่ายน้ำ กกท. หัวหมาก: หลังคาโค้งโครงถัก เปิดหัวท้าย อัฒจันทร์สองฝั่ง แท่นกระโดดน้ำ และสระฝึกหลังคาแบนด้านตะวันตก
import * as THREE from 'three';
import { SPEC as S } from './spec.js';
import { water, skin } from '3d-engine/assets/skins.js';
import { kit, canvasTex, plane, seatGroup } from '3d-engine/kit.js';
const { roof: R, stands: T, deck: Z, annex: A } = S, H = Math.PI / 2;
const zRoof = u => R.edge + (R.crown - R.edge) * (1 - (u / R.half) ** 2), vEnd = u => R.len + R.bow * (1 - (u / R.half) ** 2);
const COLV = Array.from({ length: S.columns.n }, (_, i) => -R.len + .8 + i * (2 * R.len - 1.6) / (S.columns.n - 1));
const zs = u => T.z + Math.min(T.rows - 1, Math.floor((u - T.u) / T.depth)) * T.rise, topZ = T.z + (T.rows - 1) * T.rise;
const aisle = (v, h = .62) => S.aisles.some(a => Math.abs(v - a) < h), STEP0 = T.u - 1.7, zStep = u => Z + (u - STEP0) * (T.z - Z) / (T.u - STEP0);
const inBox = (u, v, w, v0, v1) => Math.abs(u) < w / 2 && v > v0 && v < v1;

export function solids(u, v) {
  const a = Math.abs(u), out = [], av = Math.abs(v);
  { // สระฝึก
    const x = Math.abs(u - A.u), y = Math.abs(v - A.v); if (x < A.w / 2 && y < A.l / 2) { if (x < A.pool[0] / 2 && y < A.pool[1] / 2) return [[-1, 3]]; if (u - A.u < -A.w / 2 + .4) return [[-1, 4.4]]; return [[-1, Z], [A.z, A.z + .5]]; }
    for (const [e, z] of [[.6, .8], [1.2, .4]]) if (x < A.w / 2 + e && y < A.l / 2 + e) return [[-1, z]]; }
  const ve = 46; if (a > 30.6 || av > ve + 1.2) return []; if (av > ve) return [[-1, av > ve + .6 ? .4 : .8]];
  if (COLV.some(c => Math.hypot(a - S.columns.u, v - c) < S.columns.r + .1)) return [[-1, 12]];
  if (inBox(u, v, S.pool.w, S.pool.v0, S.pool.v1) || inBox(u, v, S.diving.w, S.diving.v0, S.diving.v1)) return [[-1, 3.2]];
  if (a < 1.6 && Math.abs(v - S.tower.v) < 1.3) return [[-1, 12]];
  if (v > 44.4 && v < 44.8 && a < 9 && a > 2) return [[-1, 6]];
  if (av < T.len + .7) {
    if (a > T.u) { if (a > 29.4) return [[-1, 7]]; return [[-1, a < S.back.u0 ? zs(a) : topZ]]; }
    if (a > STEP0 && aisle(v, .8)) return [[-1, zStep(a)]];
    if (a > T.u - .2) return [[-1, T.z + .9]];
  } else if (a > 29.4) return [[-1, 2.2]];
  return [[-1, Z]];
}

export function buildSeats() { const seats = []; const pal = [0, 1, 2, 3, 0]; for (const s of [-1, 1]) for (let n = 0; n < T.rows; n++) for (let v = -T.len + .5; v <= T.len - .4; v += .5) { if (aisle(v, .85)) continue; const b = S.aisles.findIndex((a, i) => v > a && v < S.aisles[i + 1]); seats.push({ u: s * (T.u + (n + .5) * T.depth), v, z: T.z + n * T.rise, face: s > 0 ? Math.PI : 0, c: pal[s > 0 ? b : (b + 2) % 5], key: `${s > 0 ? 'E' : 'W'}${b + 1}`, row: n + 1 }); } return seats; }

const tiles = (w, l, lanes, deep) => canvasTex(1024, Math.round(1024 * l / w), (g, W, L) => { const k = W / w; g.fillStyle = deep ? '#1f7fb8' : '#46abd6'; g.fillRect(0, 0, W, L); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1; for (let i = 0; i < w; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, L); g.stroke(); } for (let i = 0; i < l; i++) { g.beginPath(); g.moveTo(0, i * k); g.lineTo(W, i * k); g.stroke(); }
  if (lanes) { const q = w / lanes; g.fillStyle = '#10243f'; for (let i = 0; i < lanes; i++) { const x = (i + .5) * q * k; g.fillRect(x - .13 * k, 2 * k, .26 * k, L - 4 * k); for (const y of [2, l - 2]) g.fillRect(x - .5 * k, y * k - .13 * k, k, .26 * k); } } });
const mosaic = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#2c63b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#4c86d6'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); const x = i * 32 + 16, y = j * 32 + 16; g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } }, true);
const sign = () => canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#f6f5f1'; g.fillRect(0, 0, w, h); g.fillStyle = '#23262a'; g.textAlign = 'center'; g.font = '700 110px "Sukhumvit Set","Thonburi","Noto Sans Thai","Loma",sans-serif'; g.fillText('สระว่ายน้ำ', w / 2, 130); g.font = '600 52px "Helvetica Neue",Arial,sans-serif'; g.fillText('SWIMMING POOL', w / 2, 212); });

export function build() {
  const root = new THREE.Group(); root.name = S.id;
  const { M, m, add } = kit({ roof: [0xe2e1da, { roughness: .55 }, 'sheet'], under: [0x7d8790, {}, 'sheet', { streak: 0 }], sky: [0xdfe9ee, { transparent: true, opacity: .62, emissive: 0xdfeefa, emissiveIntensity: .35, roughness: .5 }], steel: [0xd9dde0, { roughness: .5, metalness: .25 }], white: [0xeceae1, {}, 'paint'], conc: [0xbab4a6, {}, 'concrete'], stand: [0xaeaaa0, {}, 'concrete'], deck: [0xb39d88, {}, 'terrazzo', { stain: .6 }], blueDeck: [0x3277b5, {}, 'walltile', { jointColor: 0x6b9cc6 }], dark: [0x4b545c], blue: [0xffffff, { map: mosaic() }], water: [0x4fb4dc, { transparent: true, opacity: .42, roughness: .06, metalness: .1, depthWrite: false }], rope: [0xe8c33a], rope2: [0xd8432f], board: [0x2f6fb5] });
  M.water = water(0x3fa9d6, { transparent: true, opacity: .38, depthWrite: false }, .35); M.sky.userData.bake = 1;
  const box = (q, u0, u1, v0, v1, z0, z1) => q.prism([[u0, -v0], [u1, -v0], [u1, -v1], [u0, -v1]], z0, z1);
  // ---- ผิวหลังคา: แถบขาวสลับแถบโปร่งแสงตรงกลาง ----
  const us = [-30.9, -27, -23, -19, -15.2, -11, -7, -3.5, 0, 3.5, 7, 11, 15.2, 19, 23, 27, 30.9], n = R.strips * 2;
  const pt = (u, t, d = 0) => [u, zRoof(u) + d, -vEnd(u) * t]; for (let i = 0; i < us.length - 1; i++) { const [a, b] = [us[i], us[i + 1]], mid = Math.abs((a + b) / 2) < R.skyHalf; for (let j = 0; j < n; j++) { const t0 = j / n * 2 - 1, t1 = (j + 1) / n * 2 - 1, sky = mid && j % 2 && Math.abs((t0 + t1) / 2) < .93; m[sky ? 'sky' : 'roof'].quad(pt(a, t0), pt(b, t0), pt(b, t1), pt(a, t1)); if (!sky) m.under.quad(pt(a, t0, -.14), pt(b, t0, -.14), pt(b, t1, -.14), pt(a, t1, -.14)); }
    for (const t of [-1, 1]) m.roof.beam(pt(a, t, -.35), pt(b, t, -.35), .5, .9); }
  for (const s of [-1, 1]) m.roof.beam([s * 30.9, R.edge - .3, R.len], [s * 30.9, R.edge - .3, -R.len], .9, .9);
  // ---- โครงถักสามมิติใต้หลังคา ----
  const NU = 14, NV = 20, low = (i, j) => { const u = (i / NU * 2 - 1) * 29.6, t = (j / NV * 2 - 1) * .985; return pt(u, t, -R.truss - .2); }, top = (i, j) => { const u = ((i + .5) / NU * 2 - 1) * 29.6, t = ((j + .5) / NV * 2 - 1) * .985; return pt(u, t, -.2); };
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { if (i < NU) m.steel.beam(low(i, j), low(i + 1, j), .13); if (j < NV) m.steel.beam(low(i, j), low(i, j + 1), .11); if (i < NU && j < NV) for (const [x, y] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) m.steel.beam(low(x, y), top(i, j), .08); }
  for (const s of [-1, 1]) for (const v of COLV) { m.white.beam([s * 30, 0, -v], [s * 30, 8, -v], .85, .85); for (const [du, dv] of [[-3.4, 0], [-1.2, 3], [-1.2, -3], [.2, 0]]) { const u = s * (30 + du); m.steel.beam([s * 30, 7.8, -v], [Math.max(-30.4, Math.min(30.4, u)), zRoof(Math.min(30.4, Math.abs(u))) - 2, -Math.max(-41.5, Math.min(41.5, v + dv))], .2); } }
  // ---- ฐาน พื้นรอบสระ ----
  const pads = [[-29.4, 29.4, 46, S.pool.v1], [-29.4, 29.4, S.pool.v0, S.diving.v1], [-29.4, 29.4, S.diving.v0, -46], [-29.4, -12.5, S.pool.v1, S.pool.v0], [12.5, 29.4, S.pool.v1, S.pool.v0], [-29.4, -12.5, S.diving.v1, S.diving.v0], [12.5, 29.4, S.diving.v1, S.diving.v0]]; for (const [a, b, c, d] of pads) box(m.deck, a, b, d, c, -.1, Z);
  for (const s of [-1, 1]) box(m.blueDeck, s > 0 ? 13.6 : -17.2, s > 0 ? 17.2 : -13.6, -38, 41, Z, Z + .02); for (const s of [-1, 1]) for (const [e, z] of [[.6, .8], [1.2, .4]]) box(m.conc, -29.4, 29.4, s > 0 ? 46 : -46 - e, s > 0 ? 46 + e : -46, -.1, z);
  for (const [p, lanes, deep] of [[S.pool, S.pool.lanes, false], [S.diving, 0, true]]) { const l = p.v1 - p.v0, c = (p.v0 + p.v1) / 2; root.add(plane(tiles(p.w, l, lanes, deep), p.w, l, 0, .1, -c, 'pool-floor')); m.water.quad([-p.w / 2, Z - .15, -p.v0], [p.w / 2, Z - .15, -p.v0], [p.w / 2, Z - .15, -p.v1], [-p.w / 2, Z - .15, -p.v1]);
    for (const [x0, y0, x1, y1] of [[-p.w / 2, p.v0, p.w / 2, p.v0], [p.w / 2, p.v0, p.w / 2, p.v1], [p.w / 2, p.v1, -p.w / 2, p.v1], [-p.w / 2, p.v1, -p.w / 2, p.v0]]) m.white.beam([x0, Z + .01, -y0], [x1, Z + .01, -y1], .45, .06); }
  for (let i = 1; i < S.pool.lanes; i++) { const x = -S.pool.w / 2 + i * S.pool.w / S.pool.lanes; m[i % 3 ? 'board' : 'rope'].beam([x, Z - .1, -S.pool.v0], [x, Z - .1, -S.pool.v1], .1); }
  for (const [v, d] of [[S.pool.v0 - .5, 1], [S.pool.v1 + .5, -1]]) for (let i = 0; i < S.pool.lanes; i++) { const x = -S.pool.w / 2 + (i + .5) * S.pool.w / S.pool.lanes; box(m.white, x - .25, x + .25, v - .3, v + .3, Z, Z + .55); box(m.board, x - .3, x + .3, v - .35 + d * .1, v + .35 + d * .1, Z + .55, Z + .64); }
  // ---- อัฒจันทร์สองฝั่ง ----
  for (const s of [-1, 1]) { const o = (q, u0, u1, v0, v1, z0, z1) => box(q, Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), v0, v1, z0, z1); for (let k = 0; k < T.rows; k++) { const u = T.u + k * T.depth; o(m.stand, u, k === T.rows - 1 ? S.back.u1 : u + T.depth, -T.len - .7, T.len + .7, Z, T.z + k * T.rise); }
    for (let i = 0; i < S.aisles.length - 1; i++) o(m.dark, T.u - .2, T.u, S.aisles[i] + .8, S.aisles[i + 1] - .8, Z, T.z + .9); o(m.white, S.back.u1, S.back.u1 + .3, -T.len - .7, T.len + .7, 0, 7); for (const e of [-1, 1]) { const v0 = e * (T.len + .7), v1 = e * 46; o(m.white, S.back.u1, S.back.u1 + .3, Math.min(v0, v1), Math.max(v0, v1), 0, 2.2); }
    for (const a of S.aisles) { for (let j = 0; j < 6; j++) { const u = STEP0 + j * (T.u - STEP0) / 6; o(m.conc, u, u + .29, a - .8, a + .8, Z, Z + (j + 1) * (T.z - Z) / 6); } for (let k = 1; k < T.rows; k++) { const u = T.u + k * T.depth; o(m.conc, u - .42, u, a - .6, a + .6, T.z + (k - 1) * T.rise, T.z + (k - .5) * T.rise); } } }
  // ---- แท่นกระโดดน้ำ 3 / 5 / 7.5 / 10 ม. ----
  { const v = S.tower.v, w = Z; box(m.white, -1, 1, v - 1, v + 1, 0, w + 10.4); for (const [i, h] of S.tower.h.entries()) { const u = [-3.4, 3.4, -2.6, 0][i], len = [5, 6, 6, 7][i], hw = i === 3 ? 1.5 : 1; box(m.white, u - hw, u + hw, v - 1, v - 1 + len, w + h - .3, w + h); if (u) box(m.white, Math.min(0, u), Math.max(0, u), v - .8, v + .8, w + h - .5, w + h - .3); for (const x of [u - hw, u + hw]) m.steel.beam([x, w + h + 1, -(v - .9)], [x, w + h + 1, -(v + len - 2)], .06); box(m.board, u - hw, u + hw, v - 1 + len - .5, v - .98 + len, w + h - .02, w + h + .02); }
    for (let j = 0; j < 40; j++) box(m.steel, 1.05, 2, v - 2.6 + (j % 10) * .18, v - 2.4 + (j % 10) * .18, w + j * .25, w + j * .25 + .06); for (const x of [-9, 9]) { box(m.board, x - .3, x + .3, S.diving.v0 - 1.6, S.diving.v0 + 1.7, w + 1, w + 1.06); box(m.white, x - .4, x + .4, S.diving.v0 - 1.8, S.diving.v0 - .6, w, w + .95); } }
  // ---- ซุ้มหัวท้าย ป้าย จอคะแนน ----
  for (const e of [-1, 1]) { const v = e * 45.2; for (const u of [-10, 10]) m.white.beam([u, 0, -v], [u, zRoof(10) - 1.6, -v], .9, .9); for (const z of [10.4, 12]) m.steel.beam([-10, z, -v], [10, z, -v], .22); for (let i = 0; i < 12; i++) { const u = -10 + i * 20 / 12; m.steel.beam([u, i % 2 ? 12 : 10.4, -v], [u + 20 / 12, i % 2 ? 10.4 : 12, -v], .12); } }
  for (const s of [-1, 1]) box(m.white, s > 0 ? 2 : -9, s > 0 ? 9 : -2, 44.4, 44.8, 0, 6); box(m.white, -2, 2, 44.4, 44.8, 4.2, 6); { const q = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshStandardMaterial({ map: sign(), roughness: .8 })); q.position.set(0, 5.1, -44.84); q.rotation.y = Math.PI; q.name = 'sign'; root.add(q); }
  box(m.dark, -21.5, -14.5, 42.6, 43, Z + 3, Z + 7); box(m.white, -18.3, -17.7, 42.7, 42.95, Z, Z + 3);
  // ---- สระฝึกหลังคาแบน ----
  { const { u, v, w, l, z } = A, x0 = u - w / 2, x1 = u + w / 2, y0 = v - l / 2, y1 = v + l / 2, [pw, pl] = A.pool; box(m.roof, x0, x1, y0, y1, z, z + .35); for (const x of [x0, x1]) m.roof.beam([x, z + .1, -y0], [x, z + .1, -y1], .9, .9); for (const y of [y0, y1]) m.roof.beam([x0, z + .1, -y], [x1, z + .1, -y], .9, .9);
    for (let i = 0; i <= 10; i++) for (const x of [x0 + 1.4, x1 - 1.4]) { const y = y0 + 1 + i * (l - 2) / 10; m.white.beam([x, 0, -y], [x, z, -y], .5, .5); } for (let i = 0; i <= 10; i++) { const y = y0 + 1 + i * (l - 2) / 10; m.steel.beam([x0 + 1, z - .35, -y], [x1 - 1, z - .35, -y], .25, .6); }
    for (const [a, b, c, d] of [[x0, x1, y0, v - pl / 2], [x0, x1, v + pl / 2, y1], [x0, u - pw / 2, v - pl / 2, v + pl / 2], [u + pw / 2, x1, v - pl / 2, v + pl / 2]]) box(m.deck, a, b, c, d, -.1, Z); for (const [e, z] of [[.6, .8], [1.2, .4]]) { box(m.conc, x0, x1 + e, y0 - e, y0, -.1, z); box(m.conc, x0, x1 + e, y1, y1 + e, -.1, z); box(m.conc, x1, x1 + e, y0, y1, -.1, z); }
    box(m.white, x0, x0 + .3, y0, y1, 0, 4.4); m.blue.quad([x0 + .32, 1.8, -y0], [x0 + .32, 1.8, -y1], [x0 + .32, 3.8, -y1], [x0 + .32, 3.8, -y0]); root.add(plane(tiles(pw, pl, 6, false), pw, pl, u, .1, -v, 'training-pool')); m.water.quad([u - pw / 2, Z - .15, -(v - pl / 2)], [u + pw / 2, Z - .15, -(v - pl / 2)], [u + pw / 2, Z - .15, -(v + pl / 2)], [u - pw / 2, Z - .15, -(v + pl / 2)]); }
  add(root); const seats = buildSeats(); root.add(seatGroup(seats, [0xc8452f, 0x2f8a5b, 0xe9b23a, 0xe08a2c])); root.userData = { materials: M, seats: seats.length, lamps: [{ c: [0, 9, 0], r: 46, power: 16, fill: .3, at: [-22, 0, 22].flatMap(u => [-34, -17, 0, 17, 34].map(v => [u, 14, v])) }] }; return root;
}
export const SPOTS = [
  { id: 'pl-front', name: 'หน้าทางเข้าสระ', mode: 'walk', at: [90, 66, 0], look: [90, 40, 9] },
  { id: 'pl-deck', name: 'ขอบสระ 50 เมตร', mode: 'walk', at: [70, 42.6, 1.2], look: [262, 34, 6] },
  { id: 'pl-stand', name: 'บนอัฒจันทร์', mode: 'walk', at: [15.5, 27.6, 6.4], look: [215, 28, 3] },
  { id: 'pl-train', name: 'สระฝึกด้านตะวันตก', mode: 'walk', at: [154, 45.5, 1.2], look: [203, 60, 2] },
  { id: 'pl-fly', name: 'บินลอดใต้หลังคา', mode: 'drone', at: [91, 41, 9.5], look: [270, 30, 6] },
];
