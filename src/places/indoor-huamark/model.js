// อินดอร์สเตเดียม หัวหมาก: โถงกลม หลังคาพับจีบ กลีบตาข่ายรอบอาคาร และอัฒจันทร์ภายใน
import * as THREE from 'three';
import { SPEC as S } from './spec.js';
import { skin } from '3d-engine/assets/skins.js';
import { kit, canvasTex, plane, seatGroup, P, RAD, TAU, adiff } from '3d-engine/kit.js';
const { lower: L, upper: U, cross: X, drum: D, roof: R } = S, SEG = 192, DA = TAU / SEG;
const near = (th, list, half) => list.some(a => Math.abs(adiff(th, a * RAD)) < half * RAD);
const tunnel = th => near(th, S.tunnels, S.tunnelHalf), vom = th => near(th, S.voms, S.vomHalf);
const canopyAt = th => S.canopies.find(c => Math.abs(adiff(th, (c.from + c.to) / 2 * RAD)) < (c.to - c.from) / 2 * RAD);
const AISLES = Array.from({ length: 16 }, (_, k) => (11.25 + 22.5 * k) * RAD);
const aisle = (r, th, half = .62) => AISLES.some(a => Math.abs(adiff(th, a)) * r < half);
const DOORS = [76, 84, 92, 100, 108, 198, 205, 212, -38, -30, -22]; const door = th => near(th, DOORS, 2.6);
const zl = r => L.z + Math.min(L.rows - 1, Math.floor((r - L.r) / L.depth)) * L.rise, zu = r => U.z + Math.min(U.rows - 1, Math.floor((r - U.r) / U.depth)) * U.rise;
const TUN_OPEN = L.r + 6 * L.depth, VOM_OPEN = U.r + 2 * U.depth, VOM_R = 46.5;
const zTun = r => (r - S.floorR) / (36.5 - S.floorR) * S.plinth.z, zVom = r => S.plinth.z + (VOM_R - r) / (VOM_R - X.r1) * (X.z - S.plinth.z);
const zAisle = r => 5.6 + .95 * (r - 35.4);

// ช่วงทึบ [ล่าง, บน] ที่จุด (u,v) ใช้ตอนเดิน
export function solids(u, v) {
  const pu = Math.hypot(u - S.pavilion.u, v - S.pavilion.v); if (pu < 11.5) return [[0, S.pavilion.top]];
  const r = Math.hypot(u, v); if (r > 78) return []; const th = Math.atan2(v, u), c = canopyAt(th), z1 = S.plinth.z, out = [];
  const edge = c ? 74 : S.plinth.r; if (r > edge + 2) return []; if (r > edge) return [[-1, r > edge + 1 ? .34 : .67]];
  if (c && r > 51) { out.push([S.canopy.valley, S.canopy.ridge]); for (const [rc, n] of [[69, 6], [58, 6]]) for (let i = 0; i < n; i++) { const a = (c.from + (i + .5) * (c.to - c.from) / n) * RAD; if (Math.hypot(u - rc * Math.cos(a), v - rc * Math.sin(a)) < .5) return [[-1, 4.4]]; } }
  if (!c && r > 50 && r < S.solar.r1 && Math.abs(adiff(th, (S.solar.from + S.solar.to) / 2 * RAD)) < (S.solar.to - S.solar.from) / 2 * RAD) return [[-1, S.solar.z]];
  if (r > D.r) return [[-1, z1], ...out];
  if (r > S.back.r1) return door(th) ? [[-1, z1], [4.2, 20]] : [[-1, 20]];
  if (r < S.floorR) return [[-1, 0], [S.ceiling.ringZ[0], 20]];
  if (r < 36.5 && tunnel(th)) { const o = [[-1, zTun(r)]]; if (r > TUN_OPEN) o.push([(r < X.r0 ? zl(r) : X.z) - .4, r < X.r0 ? zl(r) : X.z]); if (r > X.r1) o.push([5, zu(r)]); return o; }
  if (r < L.r) return [[-1, 2.3]];
  if (r < X.r0) return [[-1, zl(r)]];
  const ai = r > 35.4 && r < 42 && aisle(r, th), za = ai ? zAisle(r) : 0;
  if (r < X.r1) return [[-1, ai ? Math.max(X.z, za) : X.z]];
  if (vom(th)) { const o = [[-1, r < VOM_R ? zVom(r) : z1]]; if (r > VOM_OPEN) { const z = r < S.back.r0 ? zu(r) : S.back.z; o.push([z - .45, r < VOM_OPEN + .15 ? z + 1 : z]); } return o; }
  if (r < 45 && near(th, S.voms, S.vomHalf + .35)) return [[-1, r < S.back.r0 ? zu(r) + (r < VOM_OPEN ? 1 : 0) : S.back.z]];
  const z = r < S.back.r0 ? zu(r) : S.back.z; const base = [[-1, z1]];
  if (r < 36.5) base[0][1] = 6;
  if (ai && za < z) return [...base, [Math.max(z1 + 3, za - 1.4), za]];
  base.push([z - .45, r < U.r + .15 && !ai ? z + 1 : z]); return base;
}

export function buildSeats() {
  const seats = []; const ring = (t, n, tier) => { const r = t.r + (n + .5) * t.depth, z = t.z + n * t.rise, k = Math.floor(TAU * r / .5); for (let i = 0; i < k; i++) { const th = (i + .5) / k * TAU; if (aisle(r, th, .72)) continue; if (tier === 1 && r < TUN_OPEN && near(th, S.tunnels, S.tunnelHalf + 14 / r)) continue; if (tier === 2 && r < VOM_OPEN + .3 && near(th, S.voms, S.vomHalf + 14 / r)) continue;
    const b = Math.floor((th / RAD - 11.25 + 360) % 360 / 22.5); seats.push({ u: r * Math.cos(th), v: r * Math.sin(th), z, face: th + Math.PI, c: (b + tier) % 5 === 0 ? 1 : 0, key: `${tier}${String.fromCharCode(65 + b)}`, row: n + 1 }); } };
  for (let n = 0; n < L.rows; n++) ring(L, n, 1); for (let n = 0; n < U.rows; n++) ring(U, n, 2); return seats;
}

function courtTex() { const N = 2048, w = 49, k = N / w; return canvasTex(N, N, g => { const Q = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect((w / 2 - a / 2 + x) * k, (w / 2 - b / 2 + y) * k, a * k, b * k); };
  g.fillStyle = '#4a9fce'; g.fillRect(0, 0, N, N); Q('#d9c49b', 0, 0, 34, 19); for (let i = 0; i < 19 * 5; i++) { g.fillStyle = `rgba(120,80,30,${.03 + .06 * Math.random()})`; g.fillRect((w / 2 - 17) * k, (w / 2 - 9.5 + i / 5) * k, 34 * k, .19 * k); }
  Q('#2f63ad', 0, 0, 24, 15); Q('#d8bd90', 0, 0, 18, 9); g.strokeStyle = '#fff'; g.lineWidth = .06 * k; g.strokeRect((w / 2 - 9) * k, (w / 2 - 4.5) * k, 18 * k, 9 * k); for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo((w / 2 + x) * k, (w / 2 - 4.5) * k); g.lineTo((w / 2 + x) * k, (w / 2 + 4.5) * k); g.stroke(); } }); }
const louverTex = () => canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = '#8f8a80'; g.fillRect(i * 32 + 20, 0, 12, h); g.fillStyle = '#c9c3b6'; g.fillRect(i * 32 + 15, 0, 5, h); } }, true);
const ribTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = '#c4b5b0'; g.fillRect(0, i * 8, w, 3); } }, true);

export function build() {
  const root = new THREE.Group(); root.name = S.id;
  const { M, m, add } = kit({
    wall: [0xe9e4d6, {}, 'paint'], white: [0xeeebe2, {}, 'paint'], roof: [0xe4dfd2, { roughness: .7 }, 'paint', { stain: 1, macro: .5 }], dome: [0xbfbab8, { roughness: .6 }, 'sheet', { bump: .4 }], canopy: [0xe9e6dc, {}, 'paint', { stain: .8 }], conc: [0xbdb8ac, {}, 'terrazzo', { stain: .5 }], step: [0xa79c8c, {}, 'steps'], dark: [0x3b3f43, { roughness: .4 }], glaze: [0x34434c, { roughness: .1, envMapIntensity: 1.5 }], glass: [0x3f6f90, { roughness: .1, metalness: .1, envMapIntensity: 1.5 }], louver: [0xffffff, { map: louverTex() }],
    net: [0xbfbfbb, { transparent: true, opacity: .66, depthWrite: false, roughness: 1 }], steel: [0xe4e5e4, { roughness: .5, metalness: .3 }],
    stand: [0xaeaba2, {}, 'concrete'], standWall: [0xd3cdbf, {}, 'paint'], beam: [0xefeae0, {}, 'paint', { streak: 0, foot: 0 }], infill: [0x8a4a40, { map: ribTex() }], ring: [0x8a3a29, { roughness: .6 }], lampIn: [0xffffff, { emissive: 0xfff0d8, emissiveIntensity: 1.6 }], solar: [0x1d2c42, { roughness: .12, metalness: .3 }], slab: [0x9b9a94, {}, 'concrete'],
  });
  const arc = (a, b, f) => { const n = Math.max(1, Math.round((b - a) / 1.875)); for (let i = 0; i < n; i++) f((a + (b - a) * i / n) * RAD, (a + (b - a) * (i + 1) / n) * RAD); };
  const flat = (q, r0, r1, z, a, b, z2 = z) => q.quad(P(r0, a, z), P(r1, a, z2), P(r1, b, z2), P(r0, b, z)), up = (q, r, z0, z1, a, b, r2 = r) => q.quad(P(r, a, z0), P(r, b, z0), P(r2, b, z1), P(r2, a, z1));

  // ---- ฐาน บันไดหน้าอาคาร ผนังโถง ----
  for (let i = 0; i < SEG; i++) { const a = i * DA, b = a + DA, th = a + DA / 2, c = canopyAt(th), e = c ? 74 : S.plinth.r, z1 = S.plinth.z;
    flat(m.conc, 36.5, e, z1, a, b); for (let s = 0; s < 3; s++) { const z = z1 * (1 - s / 3); up(m.step, e + s, z - z1 / 3, z, a, b); if (s < 2) flat(m.step, e + s, e + s + 1, z - z1 / 3, a, b); }
    for (const e2 of [a, b]) if (!!c !== !!canopyAt(e2 === a ? a - DA / 2 : b + DA / 2)) m.step.quad(P(S.plinth.r, e2, -.1), P(e, e2, -.1), P(e, e2, z1), P(S.plinth.r, e2, z1));
    const d = door(th); if (d) { up(m.wall, D.r, 4.2, D.band[0], a, b); up(m.standWall, S.back.r1, 4.2, 15.3, a, b); } else { up(c ? m.glaze : m.wall, D.r, z1, c ? 4.2 : D.band[0], a, b); if (c) up(m.wall, D.r, 4.2, D.band[0], a, b); up(m.standWall, S.back.r1, z1, 15.3, a, b); if (!c && i % 4 !== 0) up(m.glaze, D.r + .04, 5.4, 6.8, a, b); }
    up(m.white, D.r + .7, ...D.band, a, b); flat(m.white, D.r, D.r + .7, D.band[0], a, b); flat(m.white, D.r, D.r + .7, D.band[1], a, b);
  }
  for (const d of DOORS) for (const s of [-1, 1]) m.standWall.quad(P(S.back.r1, (d + s * 2.6) * RAD, 1), P(D.r, (d + s * 2.6) * RAD, 1), P(D.r, (d + s * 2.6) * RAD, 4.2), P(S.back.r1, (d + s * 2.6) * RAD, 4.2));
  // ---- ผนังบานเกล็ด ช่องสามเหลี่ยมสีฟ้า และหลังคาพับจีบ ----
  const F = TAU / D.folds; for (let k = 0; k < D.folds; k++) { const a = k * F, b = a + F, c = a + F / 2, r = D.r + .1;
    for (const [x, y] of [[a, c], [c, b]]) { up(m.louver, r, D.band[1], D.louver, x, y); }
    m.beam.beam(P(D.r + .5, a, 8.2), P(D.r + .75, a, R.valley + .2), .5, .9); const e = .1;
    const zr = (r2, e, z0) => z0 + (R.ringZ - z0) * (e - r2) / (e - R.ringR), va = zr(D.r + .5, R.eaveR, R.valley) - .1, ri = zr(D.r + .5, R.eaveR + .6, R.ridge); // ระดับใต้หลังคาตรงแนวผนัง
    m.glass.quad(P(r, a, D.louver), P(r, c, D.louver), P(r, c, ri), P(r, a, va)); m.glass.quad(P(r, c, D.louver), P(r, b, D.louver), P(r, b, va), P(r, c, ri));
    for (const x of [a, b]) m.white.beam(P(D.r + .4, x, va - .3), P(D.r + .4, c, ri - .3), .5, .6); m.white.beam(P(D.r + .35, a, D.louver), P(D.r + .35, b, D.louver), .3, .35);
    for (const x of [a, b]) m.white.quad(P(R.eaveR, x, R.valley - .55), P(R.eaveR + .6, c, R.ridge - .55), P(R.eaveR + .6, c, R.ridge), P(R.eaveR, x, R.valley));
    for (const x of [a, b]) m.roof.quad(P(R.eaveR, x, R.valley), P(R.eaveR + .6, c, R.ridge), P(R.ringR, c, R.ringZ + .25), P(R.ringR, x, R.ringZ - .15));
  }
  // ---- โดมผ้าใบ: ยอดเล็ก 12 จุดล้อมยอดกลาง ----
  const domeZ = (r, th) => { const t = 1 - r / R.ringR; let z = R.ringZ + (R.domeZ - R.ringZ) * t ** .85 - 1.1 * Math.sin(Math.PI * Math.min(1, t * 1.7)) * (1 - Math.abs(Math.cos(6 * (th - 15 * RAD)))) + (R.topZ - R.domeZ) * Math.exp(-r / 2.6);
    for (let k = 0; k < 12; k++) { const a = (15 + 30 * k) * RAD, d = Math.hypot(r * Math.cos(th) - R.peakR * Math.cos(a), r * Math.sin(th) - R.peakR * Math.sin(a)); z += 2.4 * Math.exp(-d / 1.5); } return z; };
  const rr = [0, 1, 2.5, 4.5, 7, 9.5, 12, 14, 15, 16, 17, 18, 20, 23, 27, 31, 35, 38]; for (let i = 0; i < 144; i++) { const a = i * TAU / 144, b = a + TAU / 144; for (let j = 0; j < rr.length - 1; j++) { const [p, q] = [rr[j], rr[j + 1]]; m.dome.quad(P(p, a, domeZ(p, a)), P(q, a, domeZ(q, a)), P(q, b, domeZ(q, b)), P(p, b, domeZ(p, b))); } up(m.steel, R.ringR + .15, R.ringZ - .3, R.ringZ + .5, a, b); }
  // ---- กลีบตาข่ายและเสาค้ำ ----
  const T = S.petals, tips = new Set(); for (let k = 0; k < T.n; k++) { const d0 = k * 360 / T.n; if (T.missing.includes(d0)) continue; tips.add((d0 + 15) % 360).add((d0 + 345) % 360); const N = 16;
    const E = s => [T.r - 1.6 * (1 - Math.abs(s)), (d0 + 15 * s) * RAD, T.midZ + (T.tipZ - T.midZ) * Math.abs(s) ** 1.7 + 1.6 * Math.exp(-Math.abs(s) * 9)], base = s => T.dropZ + (T.tipZ - .4 - T.dropZ) * Math.abs(s) ** .62;
    for (let i = 0; i < N; i++) { const s0 = i / N * 2 - 1, s1 = (i + 1) / N * 2 - 1, J = 8; const at = (s, t) => { const e = E(s), r = R.ringR + .4 + (e[0] - R.ringR - .4) * t, w = Math.max(.02, t); return P(r, d0 * RAD + (e[1] - d0 * RAD) * w ** .8, R.ringZ + .5 + (e[2] - R.ringZ - .5) * t - 1.3 * Math.sin(Math.PI * t) * (1 - Math.abs(s) * .3)); };
      for (let j = 0; j < J; j++) m.net.quad(at(s0, j / J), at(s0, (j + 1) / J), at(s1, (j + 1) / J), at(s1, j / J));
      const skirt = (s, t) => { const e = E(s), zb = base(s); return P(e[0] - 1.6 * Math.sin(Math.PI * t) * (1 - Math.abs(s)), e[1], e[2] + (zb - e[2]) * t); }; for (let j = 0; j < 4; j++) m.net.quad(skirt(s0, j / 4), skirt(s1, j / 4), skirt(s1, (j + 1) / 4), skirt(s0, (j + 1) / 4)); }
    m.steel.beam(P(D.r + .8, d0 * RAD, D.louver), P(T.r - 1.6, d0 * RAD, T.midZ + 1.5), .14); }
  for (const t of tips) { const tip = P(T.r, t * RAD, T.tipZ); for (const d of [-4, 4]) m.steel.beam(P(D.r + .9, (t + d) * RAD, D.louver - .3), tip, .28); m.steel.beam(P(R.ringR + .3, t * RAD, R.ringZ + .4), tip, .08); m.steel.beam(P(D.r + .9, t * RAD, 8.4), tip, .08); }

  // ---- กันสาดพับจีบ 3 ด้าน ----
  const C = S.canopy; for (const c of S.canopies) { const w = (c.to - c.from) / c.folds; for (let k = 0; k < c.folds; k++) { const a = (c.from + k * w) * RAD, b = a + w * RAD, x = (a + b) / 2; for (const e of [a, b]) for (const [q, dz] of [[m.canopy, 0], [m.canopy, -.22]]) q.quad(P(C.r0, e, C.valley + .5 + dz), P(C.r1, e, C.valley + dz), P(C.r1 + 1.2, x, C.ridge + dz), P(C.r0, x, C.ridge + dz));
      for (const e of [a, b]) m.white.quad(P(C.r1, e, C.valley - .22), P(C.r1, e, C.valley), P(C.r1 + 1.2, x, C.ridge), P(C.r1 + 1.2, x, C.ridge - .22)); }
    for (const [x, y] of [[c.from, 1], [c.to, 1]]) m.white.quad(P(C.r0, x * RAD, C.valley + .28), P(C.r1, x * RAD, C.valley - .22), P(C.r1, x * RAD, C.valley), P(C.r0, x * RAD, C.valley + .5));
    for (const rc of [69, 58]) for (let i = 0; i < 6; i++) { const mid = c.from + (i + .5) * (c.to - c.from) / 6, a = mid * RAD, half = (c.to - c.from) / 12 * .92; m.canopy.beam(P(rc, a, .9), P(rc, a, 3.3), .75, .55); for (const s of [-1, 1]) m.canopy.beam(P(rc, a, 3.1), P(rc, (mid + s * half) * RAD, C.valley + .15), .55, .3); } }
  // หลังคาแผงโซลาร์ และศาลาจีบด้านใต้
  arc(S.solar.from, S.solar.to, (a, b) => { flat(m.slab, S.solar.r0, S.solar.r1, S.solar.z, a, b); up(m.wall, S.solar.r1, 0, S.solar.z, a, b); }); for (const x of [S.solar.from, S.solar.to]) m.wall.quad(P(S.solar.r0, x * RAD, 0), P(S.solar.r1, x * RAD, 0), P(S.solar.r1, x * RAD, S.solar.z), P(S.solar.r0, x * RAD, S.solar.z));
  for (let k = 0; k < 6; k++) { const a = S.solar.from + 2.5 + k * 4.2; flat(m.solar, 52, 64.5, S.solar.z + .2, a * RAD, (a + 3) * RAD, S.solar.z + .5); }
  const V = S.pavilion, pv = (r, th, z) => { const q = P(r, th, z); return [q[0] + V.u, q[1], q[2] - V.v]; }; for (let k = 0; k < V.folds; k++) { const w = TAU / V.folds, a = k * w, b = a + w, x = a + w / 2; for (const e of [a, b]) m.canopy.quad(pv(V.r - 1.6, e, V.eave), pv(V.r, x, V.eave + 1.5), pv(.4, x, V.top), pv(.4, e, V.top)); m.dark.quad(pv(10.8, a, 0), pv(10.8, b, 0), pv(10.8, b, V.eave + .6), pv(10.8, a, V.eave + .6)); m.white.beam(pv(11, a, 0), pv(11.4, a, V.eave + .4), .4); }

  // ---- อัฒจันทร์ภายใน ----
  for (let i = 0; i < SEG; i++) { const a = i * DA, b = a + DA, th = a + DA / 2, tu = tunnel(th), vo = vom(th);
    if (!tu) up(m.standWall, L.r - .2, 0, 2.3, a, b); if (!tu) { up(m.standWall, L.r, 1.4, 2.3, a, b); flat(m.white, L.r - .2, L.r, 2.3, a, b); }
    for (let n = 0; n < L.rows; n++) { const r = L.r + n * L.depth, z = L.z + n * L.rise; if (tu && r < TUN_OPEN - .01) continue; flat(m.stand, r, r + L.depth, z, a, b); if (n) up(m.stand, r, z - L.rise, z, a, b); }
    flat(m.conc, L.r + L.rows * L.depth, X.r1, X.z, a, b);
    if (tu) { for (let j = 0; j < 4; j++) { const r = S.floorR + j * 3.03; flat(m.conc, r, r + 3.03, zTun(r), a, b, zTun(r + 3.03)); } up(m.standWall, TUN_OPEN, zl(TUN_OPEN + .01) - .4, zl(TUN_OPEN + .01) + 1, a, b); flat(m.standWall, TUN_OPEN, 36.5, 3.5, a, b, 5.2); up(m.standWall, 36.5, 5, U.z, a, b); } else if (!vo) up(m.standWall, 36.5, 1, U.z + .3, a, b);
    if (!vo) { up(m.standWall, U.r, X.z, U.z + (AISLES.some(x => x >= a - .001 && x <= b + .001) ? 0 : 1), a, b); }
    for (let n = 0; n < U.rows; n++) { const r = U.r + n * U.depth, z = U.z + n * U.rise; if (vo && n < 2) continue; flat(m.stand, r, r + U.depth, z, a, b); if (n) up(m.stand, r, z - (vo && n === 2 ? .5 : U.rise), z + (vo && n === 2 ? 1 : 0), a, b); }
    flat(m.conc, S.back.r0, S.back.r1, S.back.z, a, b); flat(m.standWall, vo ? VOM_OPEN : 36.5, S.back.r1, vo ? U.z + .55 : U.z - 1.2, a, b, S.back.z - .45);
    if (vo) { const N = 26, dr = (VOM_R - X.r1) / N; for (let j = 0; j < N; j++) { const r = VOM_R - j * dr, z = S.plinth.z + (j + 1) * (X.z - S.plinth.z) / N; up(m.step, r, z - (X.z - 1) / N, z, a, b); flat(m.step, r - dr, r, z, a, b); } }
  }
  for (const t of S.tunnels) for (const s of [-1, 1]) { const a = (t + s * S.tunnelHalf) * RAD, rs = [S.floorR, ...Array.from({ length: 6 }, (_, n) => L.r + (n + 1) * L.depth), 36.5]; for (let i = 0; i < rs.length - 1; i++) { const top = rs[i] < TUN_OPEN - .01 ? L.z + i * L.rise + .9 : 5.6; m.standWall.quad(P(rs[i], a, 0), P(rs[i + 1], a, 0), P(rs[i + 1], a, top), P(rs[i], a, top)); } }
  for (const t of S.voms) for (const s of [-1, 1]) { const a = (t + s * S.vomHalf) * RAD; m.standWall.quad(P(U.r, a, 1), P(46, a, 1), P(46, a, 2), P(U.r, a, 6.6)); m.standWall.quad(P(U.r, a, X.z), P(VOM_OPEN, a, X.z - .8), P(VOM_OPEN, a, U.z + 1.9), P(U.r, a, U.z + 1.4)); m.standWall.quad(P(VOM_OPEN, a, 4), P(44, a, 2), P(44, a, 11), P(VOM_OPEN, a, 7.8)); }
  // ขั้นบันไดทางเดินระหว่างที่นั่ง
  for (const a of AISLES) { const box = (q, r0, r1, z0, z1) => { const h = .6 / r0, k = .6 / r1; q.prism([P(r0, a - h, 0), P(r1, a - k, 0), P(r1, a + k, 0), P(r0, a + h, 0)].map(p => [p[0], p[2]]), z0, z1); };
    for (let n = 1; n < L.rows; n++) { const r = L.r + n * L.depth; box(m.step, r - .42, r, L.z + (n - 1) * L.rise, L.z + (n - .5) * L.rise); }
    for (let j = 0; j < 20; j++) { const r = 35.4 + j * .28, z = zAisle(r + .28); if (z > zu(r + .14) + .02 && r > U.r) break; box(m.step, r, r + .28, r < U.r ? X.z : z - .3, z); } for (let n = 5; n < U.rows; n++) { const r = U.r + n * U.depth; box(m.step, r - .42, r, U.z + (n - 1) * U.rise, U.z + (n - .5) * U.rise); } }
  // ---- เพดาน: คานพับสีขาวสอบเข้าหาวงแหวนกลางสีไม้แดง ----
  const Q = S.ceiling, B = TAU / Q.beams, [q0, q1] = Q.ringZ, r1 = S.back.r1; for (let k = 0; k < Q.beams; k++) { const c = k * B, wi = B / 2, wo = 3.1 / r1; const lo = r => 15.2 - (r - 12.6) * .036, hi = r => lo(r) + 1.4; const X0 = 12.6;
    for (const s of [-1, 1]) { m.beam.quad(P(X0, c, lo(X0)), P(r1, c, lo(r1)), P(r1, c + s * wo, hi(r1)), P(X0, c + s * wi, hi(X0))); m.infill.quad(P(X0, c + s * wi, hi(X0)), P(r1, c + s * wo, hi(r1)), P(r1, c + s * B / 2, hi(r1) + .1), P(X0, c + s * wi, hi(X0))); }
    for (const r of [22, 31, 40]) { const p = P(r, c, lo(r) - .75); m.dark.beam([p[0], p[1] - .35, p[2]], [p[0], p[1] + .35, p[2]], .9, .5); m.dark.beam([p[0], p[1] + .3, p[2]], P(r, c, lo(r)), .06); const f = P(r, c, lo(r) - 1.13); m.lampIn.quad([f[0] - .38, f[1], f[2] - .22], [f[0] + .38, f[1], f[2] - .22], [f[0] + .38, f[1], f[2] + .22], [f[0] - .38, f[1], f[2] + .22]); } }
  for (let i = 0; i < 96; i++) { const a = i * TAU / 96, b = a + TAU / 96; up(m.ring, Q.ringR - .6, q0, q1, a, b, Q.ringR + .4); up(m.ring, Q.ringR - 1.4, q0, q1 + 1, a, b); flat(m.beam, Q.ringR - 1.4, Q.ringR - .6, q0, a, b); flat(m.dark, 0, Q.ringR - 1.4, q1 + 1, a, b); if (i % 4 === 0) m.lampIn.quad(P(Q.ringR - 1.2, a, q0 - .03), P(Q.ringR - .8, a, q0 - .03), P(Q.ringR - .8, b, q0 - .03), P(Q.ringR - 1.2, b, q0 - .03)); }
  // จอ LED สองฝั่ง และเน็ตวอลเลย์บอล
  for (const a of [10, 190]) { const c = a * RAD, h = 5 / 45; m.dark.quad(P(45, c - h, 12), P(45, c + h, 12), P(45, c + h, 14.8), P(45, c - h, 14.8)); }
  for (const s of [-1, 1]) m.ring.beam([0, 0, s * 5.2], [0, 2.5, s * 5.2], .12); m.net.quad([0, 1.4, -5], [0, 1.4, 5], [0, 2.4, 5], [0, 2.4, -5]);
  add(root); const fl = new THREE.Mesh(new THREE.CircleGeometry(S.floorR, 96), skin('court', { color: 0xffffff, vary: .45, fallback: {} }, { map: courtTex(), roughness: .3, name: 'court' })); fl.rotation.x = -Math.PI / 2; fl.position.y = .02; fl.receiveShadow = true; fl.name = 'court'; root.add(fl);
  const seats = buildSeats(); root.add(seatGroup(seats, [0xdd4a2f, 0xeab23a])); root.userData = { materials: M, seats: seats.length, lamps: [{ c: [0, 8, 0], r: 48, power: 75, fill: .8, at: [22, 31, 40].flatMap((r, k) => Array.from({ length: 6 + k * 3 }, (_, i) => P(r, (i + k * .3) * TAU / (6 + k * 3), 13))) }] }; return root;
}
// จุดชม: at/look = [มุม°, รัศมี, สูง] รอบศูนย์กลางอาคารนี้
export const SPOTS = [
  { id: 'in-front', name: 'ลานหน้าทางเข้าหลัก', mode: 'walk', at: [92, 104, 0], look: [92, 40, 11] },
  { id: 'in-canopy', name: 'ใต้กันสาดพับจีบ', mode: 'walk', at: [96, 66, 1], look: [84, 50, 3.2] },
  { id: 'in-upper', name: 'อัฒจันทร์ชั้นบน', mode: 'walk', at: [233, 43.3, 11.2], look: [53, 14, 6] },
  { id: 'in-court', name: 'กลางสนามในร่ม', mode: 'walk', at: [200, 15, 0], look: [20, 30, 7.5] },
  { id: 'in-roof', name: 'บินเหนือกลีบหลังคา', mode: 'drone', at: [128, 100, 46], look: [0, 0, 16] },
];
