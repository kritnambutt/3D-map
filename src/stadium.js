import * as THREE from 'three';
import { SPEC as S } from './spec.js';
import { Mesher } from './mesher.js';
import * as B from './bowl.js';
const { RAD, BAY, inner, rimR, colR, rOf, dOf, dRim, zLine, soffit, zRim, archTop, inBlock, isWest, adiff } = B;
const P = (r, th, y) => [r * Math.cos(th), y, -r * Math.sin(th)];
const D2 = THREE.DoubleSide;
import { skin } from './assets/skins.js';
export const COLORS = { concrete: 0xc4c1b7, fin: 0x9fb0bd, white: 0xe9e7df, soffit: 0xc9c4b6, roof: 0xc4c9cb, roofUnder: 0x8f969b, steel: 0x8b9299, seat: [0xd8533c, 0xe6b63a, 0xf0efe9, 0x4fa3cf] };

function canvasTex(w, h, draw, srgb = true) { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

function fieldTexture() { // พื้นสนามทั้งแอ่ง: 200×200 ม. รอบกลางสนามหญ้า
  const N = 4096, k = N / 200, T = S.track;
  return canvasTex(N, N, (g) => { const X = x => (x + 100) * k, Y = y => (100 - y) * k;
    g.fillStyle = '#b4634f'; g.fillRect(0, 0, N, N);
    const oval = r => { const h = T.straight / 2; g.beginPath(); g.moveTo(X(r), Y(-h)); g.lineTo(X(r), Y(h)); g.arc(X(0), Y(h), r * k, 0, Math.PI, true); g.lineTo(X(-r), Y(-h)); g.arc(X(0), Y(-h), r * k, Math.PI, 0, true); g.closePath(); };
    oval(T.r + T.lane * T.lanes); g.fillStyle = '#a85443'; g.fill(); oval(T.r); g.fillStyle = '#b96c58'; g.fill();
    g.strokeStyle = '#f3e9e2'; g.lineWidth = .06 * k; for (let i = 0; i <= T.lanes; i++) { oval(T.r + i * T.lane); g.stroke(); }
    // เส้นชัย + ช่องกระโดด
    g.fillStyle = '#fff'; g.fillRect(X(T.r), Y(-T.straight / 2), T.lane * T.lanes * k, .08 * k);
    g.fillStyle = '#d9c79c'; for (const s of [-1, 1]) g.fillRect(X(s * 52 - 1.4), Y(s * 26 + 4.5), 2.8 * k, 9 * k);
    const { w, l, grassW: gw, grassL: gl } = S.pitch; g.save(); g.beginPath(); g.rect(X(-gw / 2), Y(gl / 2), gw * k, gl * k); g.clip(); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#58803f' : '#668f49'; g.fillRect(X(-gw / 2), Y(gl / 2) + i * gl * k / 18, gw * k, gl * k / 18 + 1); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '20,50,15' : '150,180,90'},.10)`; g.fillRect(X(-gw / 2 + Math.random() * gw), Y(gl / 2 - Math.random() * gl), 3, 9); } g.restore();
    g.strokeStyle = '#f5f7f0'; g.lineWidth = .12 * k; const R = (x, y, a, b) => g.strokeRect(X(x), Y(y), a * k, b * k); R(-w / 2, l / 2, w, l); g.beginPath(); g.moveTo(X(-w / 2), Y(0)); g.lineTo(X(w / 2), Y(0)); g.stroke(); g.beginPath(); g.arc(X(0), Y(0), 9.15 * k, 0, 7); g.stroke();
    for (const s of [1, -1]) { const y = s * l / 2; R(-20.16, s > 0 ? y : y + 16.5, 40.32, 16.5); R(-9.16, s > 0 ? y : y + 5.5, 18.32, 5.5); g.beginPath(); const py = y - s * 11, an = Math.acos(5.5 / 9.15); g.arc(X(0), Y(py), 9.15 * k, s * Math.PI / 2 - an, s * Math.PI / 2 + an); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(0), Y(py), .2 * k, 0, 7); g.fill(); }
    g.beginPath(); g.arc(X(0), Y(0), .2 * k, 0, 7); g.fill(); });
}

const fieldMat = () => { const f = skin('turf', { color: typeof document === 'undefined' ? 0x5a8242 : 0xe2e2e2, vary: .75, macro: .22, greenOnly: true }, { map: fieldTexture(), roughness: 1, name: 'field' }); f.userData.albedo = [.12, .2, .06]; return f; };
export function buildStadium({ seatsData } = {}) {
  const root = new THREE.Group(); root.name = 'rajamangala';
  const M = {}; const std = (n, color, sk, so = {}, o = {}) => M[n] = sk ? skin(sk, { color, ...so }, { name: n, ...o }) : new THREE.MeshStandardMaterial({ name: n, color, roughness: .9, metalness: 0, side: D2, ...o });
  std('concrete', COLORS.concrete, 'concrete'); std('fin', COLORS.fin, 'paint', { streak: .4, foot: .8 }); std('white', COLORS.white, 'paint', { streak: .35 }); std('soffit', COLORS.soffit, 'soffit'); std('dark', 0x7d8080, 'concrete');
  std('roof', COLORS.roof, 'sheet', {}, { roughness: .5, metalness: .2 }); std('roofUnder', COLORS.roofUnder, 'sheet', { vary: .5, streak: 0 }); std('steel', COLORS.steel, null, {}, { roughness: .5, metalness: .4 }); std('stair', 0x93806f, 'steps'); std('rail', 0xe8eaec, null, {}, { roughness: .4, metalness: .3 });
  std('lamp', 0xffffff, null, {}, { emissive: 0xfff3d6, emissiveIntensity: .6 }); std('gold', 0xc9a23c, null, {}, { roughness: .4, metalness: .6 });
  const m = Object.fromEntries(Object.keys(M).map(k => [k, new Mesher()]));
  const seg = 4, TH = []; for (let i = 0; i <= S.bays * seg; i++) TH.push(i * BAY / seg);

  // ---------- อัฒจันทร์ ----------
  for (const t of S.tiers) for (let n = 0; n < t.rows; n++) { const d0 = t.d + n * t.depth, d1 = d0 + t.depth, z = t.z + n * t.rise, zp = n ? z - t.rise : z - (t.name === 1 ? t.z : .5);
    for (let i = 0; i < TH.length - 1; i++) { const a = TH[i], b = TH[i + 1], mid = (a + b) / 2; if (t.name > 1 && inBlock(mid)) continue; const Da = dRim(a), Db = dRim(b); if (d0 >= Da && d0 >= Db) continue;
      const steps = [[a, b]]; const vc = t.name === 2 ? B.vomAt(mid) : null; let list = steps;
      if (vc != null && d1 > B.VOM.d0 && d0 < B.VOM.d1) { const r = rOf(d0, mid), h = B.VOM.half / r; list = []; if (a < vc - h) list.push([a, Math.min(b, vc - h)]); if (b > vc + h) list.push([Math.max(a, vc + h), b]); }
      for (const [x, y] of list) { const Dx = dRim(x), Dy = dRim(y), c = (d, D) => Math.min(d, D); const r0x = rOf(c(d0, Dx), x), r0y = rOf(c(d0, Dy), y), r1x = rOf(c(d1, Dx), x), r1y = rOf(c(d1, Dy), y);
        m.concrete.quad(P(r0x, x, z), P(r1x, x, z), P(r1y, y, z), P(r0y, y, z)); m.concrete.quad(P(r0x, x, zp), P(r0x, x, z), P(r0y, y, z), P(r0y, y, zp));
        if (!(t.name === 1 && n < 4)) { const q = .45; m.soffit.quad(P(r0x, x, z - q), P(r0y, y, z - q), P(r1y, y, z - q), P(r1x, x, z - q)); m.soffit.quad(P(r1x, x, z - q), P(r1y, y, z - q), P(r1y, y, z - q + t.rise), P(r1x, x, z - q + t.rise)); } } }
    // ขั้นบันไดทางเดินระหว่างโซน
    for (let k = 0; k < S.bays; k++) { const a = k * BAY; if (t.name > 1 && inBlock(a)) continue; if (d0 + .45 > dRim(a) || !n) continue; const r = rOf(d0, a), h = .55 / r; const y = z - t.rise / 2; const f = r - .42 * B.stretch(a); m.white.quad(P(f, a - h, y), P(r, a - h, y), P(r, a + h, y), P(f, a + h, y)); m.white.quad(P(f, a - h, y - t.rise / 2), P(f, a - h, y), P(f, a + h, y), P(f, a + h, y - t.rise / 2)); }
  }
  const ring = (mesh, r0, r1, y0, y1, th = TH, skip = () => false) => { for (let i = 0; i < th.length - 1; i++) { const a = th[i], b = th[i + 1]; if (skip((a + b) / 2)) continue; const A0 = r0(a), B0 = r0(b), A1 = r1(a), B1 = r1(b); if (A1 <= A0 && B1 <= B0) continue; const ya = typeof y0 === 'function' ? y0 : () => y0, yb = typeof y1 === 'function' ? y1 : () => y1;
    mesh.quad(P(A0, a, yb(a)), P(A1, a, yb(a)), P(B1, b, yb(b)), P(B0, b, yb(b))); mesh.quad(P(A0, a, ya(a)), P(B0, b, ya(b)), P(B1, b, ya(b)), P(A1, a, ya(a))); mesh.quad(P(A0, a, ya(a)), P(A0, a, yb(a)), P(B0, b, yb(b)), P(B0, b, ya(b))); mesh.quad(P(A1, a, ya(a)), P(B1, b, ya(b)), P(B1, b, yb(b)), P(A1, a, yb(a))); } };
  const rail = (rf, zf, th = TH, skip = () => false, h = 1.0) => { for (let i = 0; i < th.length - 1; i++) { const a = th[i], b = th[i + 1]; if (skip((a + b) / 2)) continue; for (const y of [h, h * .55]) m.rail.beam(P(rf(a), a, zf(a) + y), P(rf(b), b, zf(b) + y), .06); m.rail.beam(P(rf(a), a, zf(a)), P(rf(a), a, zf(a) + h), .06); } };
  const isAcc = th => B.ACCESS.some(a => Math.abs(adiff(th, a)) * inner(th) < 1.3);
  const fine = []; for (let i = 0; i <= S.bays * 8; i++) fine.push(i * BAY / 8);
  // กำแพงหน้าอัฒจันทร์ + ราว
  ring(m.white, th => inner(th), th => rOf(.35, th), 0, S.tiers[0].z + .15, fine, isAcc); ring(m.concrete, th => rOf(.35, th), th => rOf(2, th), S.tiers[0].z - .3, S.tiers[0].z, fine, isAcc); rail(th => rOf(.18, th), () => S.tiers[0].z + .15, fine, isAcc, .85);
  for (const a of B.ACCESS) for (let i = 0; i < 12; i++) { const h = 1.3 / inner(a), z = S.tiers[0].z * (i + 1) / 12, d = -4 + i * .5; m.white.quad(P(rOf(d, a), a - h, z), P(rOf(d + .5, a), a - h, z), P(rOf(d + .5, a), a + h, z), P(rOf(d, a), a + h, z)); m.white.quad(P(rOf(d, a), a - h, 0), P(rOf(d, a), a - h, z), P(rOf(d, a), a + h, z), P(rOf(d, a), a + h, 0)); for (const s of [-1, 1]) m.white.quad(P(rOf(d, a), a + s * h, 0), P(rOf(d + .5, a), a + s * h, 0), P(rOf(d + .5, a), a + s * h, z), P(rOf(d, a), a + s * h, z)); }
  // ทางเดินหลังชั้น 1, ขอบหน้าชั้น 2 และ 3
  ring(m.concrete, th => rOf(19, th), th => Math.min(rOf(24, th), colR(th)), 11.1, 11.5);
  ring(m.white, th => rOf(20.3, th), th => rOf(20.6, th), 13.7, 14.75, TH, inBlock); rail(th => rOf(20.45, th), () => 14.75, TH, inBlock, .6);
  const no3 = th => dRim(th) < S.tiers[2].d + 1;
  ring(m.concrete, th => rOf(40.9, th), th => rOf(42.2, th), 25.25, 25.7, TH, no3); ring(m.white, th => rOf(42.1, th), th => rOf(42.25, th), 25.7, 26.6, fine, th => no3(th) || Math.abs(adiff(th, Math.round(th / BAY) * BAY)) < BAY / 14);
  // ขอบบน
  ring(m.white, th => rimR(th) - .3, th => rimR(th) + .5, th => zRim(th) - 1.3, th => zRim(th) + 1.15, TH, inBlock);

  // ---------- ช่องทางออกชั้น 2 ----------
  for (let k = 0; k < S.bays; k++) { const c = B.vomAt((k + .5) * BAY); if (c == null || !(k % 2 === 0)) continue; const { d0, d1, z, half } = B.VOM; const ra = rOf(d0, c), rb = rOf(d1, c); for (const s of [-1, 1]) { const n = 6; for (let i = 0; i < n; i++) { const da = d0 + (d1 - d0) * i / n, db = d0 + (d1 - d0) * (i + 1) / n, A = rOf(da, c), Bq = rOf(db, c); m.white.beam(P(A, c + s * (half + .1) / A, 0).map((v, j) => j === 1 ? (z + zLine(da) + 1.0) / 2 : v), P(Bq, c + s * (half + .1) / Bq, 0).map((v, j) => j === 1 ? (z + zLine(db) + 1.0) / 2 : v), .22, Math.max(.4, (zLine((da + db) / 2) + 1 - z) + .3)); } }
    const h = half / ra; m.concrete.quad(P(ra, c - h, z), P(rb, c - h, z), P(rb, c + h, z), P(ra, c + h, z)); const y1 = zLine(d1) + 1; m.white.beam(P(rb, c - h * 1.1, (z + 2.4 + y1) / 2), P(rb, c + h * 1.1, (z + 2.4 + y1) / 2), .25, y1 - z - 2.4); }

  // ---------- โถงแต่ละชั้น ----------
  const floorSkip = z => th => z > 14 && soffit(colR(th), th) < z + 2.2;
  for (const z of S.floors) { const sk = floorSkip(z);
    // พื้น เว้นช่องบันได
    for (let i = 0; i < fine.length - 1; i++) { const a = fine[i], b = fine[i + 1], c = (a + b) / 2; if (sk(c)) continue; const r1 = z === 4.5 ? S.podium.r : colR(c); let spans = [[B.floorInner(z, c), r1]]; for (const f of B.FLIGHTS) if (f.z1 === z && Math.abs(adiff(c, f.c)) * f.r1 < f.run / 2) spans = spans.flatMap(([x, y]) => [[x, Math.min(y, f.r0)], [Math.max(x, f.r1), y]].filter(q => q[1] > q[0] + .01));
      for (const [x, y] of spans) { m.concrete.quad(P(x, a, z), P(y, a, z), P(y, b, z), P(x, b, z)); const q = z === 4.5 ? .6 : .4; m.soffit.quad(P(x, a, z - q), P(x, b, z - q), P(y, b, z - q), P(y, a, z - q)); m.soffit.quad(P(y, a, z - q), P(y, b, z - q), P(y, b, z), P(y, a, z)); m.soffit.quad(P(x, a, z - q), P(x, a, z), P(x, b, z), P(x, b, z - q)); } }
    if (z !== 11.5) ring(m.white, th => B.floorInner(z, th) - .3, th => B.floorInner(z, th), z, th => Math.min(z + 3.1, soffit(B.floorInner(z, th), th) + .4), fine, th => sk(th) || (z === 18.5 && B.vomAt(th) != null && Math.abs(adiff(th, B.vomAt(th))) * 100 < 1.9));
    if (z > 4.5) { ring(m.white, th => colR(th) - .35, th => colR(th) + .05, z - .45, z + .45, TH, th => sk(th) || inBlock(th)); rail(th => colR(th) - .15, () => z + .45, TH, th => sk(th) || inBlock(th), .55); }
  }
  for (const f of B.FLIGHTS) { const n = 20, r = (f.r0 + f.r1) / 2; for (let i = 0; i < n; i++) { const a0 = f.c + f.dir * (-.5 + i / n) * f.run / r, a1 = f.c + f.dir * (-.5 + (i + 1) / n) * f.run / r, y = f.z0 + (f.z1 - f.z0) * (i + 1) / n, yp = y - (f.z1 - f.z0) / n; m.white.quad(P(f.r0, a0, y), P(f.r1, a0, y), P(f.r1, a1, y), P(f.r0, a1, y)); m.white.quad(P(f.r0, a0, yp), P(f.r0, a0, y), P(f.r1, a0, y), P(f.r1, a0, yp)); m.soffit.quad(P(f.r0, a0, yp - .3), P(f.r0, a1, y - .3), P(f.r1, a1, y - .3), P(f.r1, a0, yp - .3)); for (const q of [f.r0, f.r1]) { m.soffit.quad(P(q, a0, yp - .3), P(q, a1, y - .3), P(q, a1, y), P(q, a0, y)); } }
    for (const q of [f.r0, f.r1]) { const a = f.c - f.dir * .5 * f.run / r, b = f.c + f.dir * .5 * f.run / r; m.rail.beam(P(q, a, f.z0 + 1), P(q, b, f.z1 + 1), .06); } }

  // ---------- เสาครีบ + ผนังซุ้มโค้ง ----------
  for (let k = 0; k < S.bays; k++) { const a = k * BAY; if (!inBlock(a)) { const rc = colR(a), rr = rimR(a), west = isWest(a), A = archTop(a), zt = zRim(a); const tipR = west ? B.roofOuterR(a) : rr + 1.1, tipZ = west ? B.roofZ(1, a) + 1.3 : zt + 1.9; const zs = Math.min(A - 1.5, soffit(rc, a) - 2);
      const front = [], back = [], n = 14; front.push([rc + .95, 0]); back.push([rc - .75, 0]); front.push([rc + .95, zs]); back.push([rc - .75, zs]); const q0 = [rc + .95, zs], q1 = [rc + 1.5, soffit(rc, a) - 1.2], q2 = [tipR, west ? tipZ - 2.6 : zt - 1.9];
      for (let i = 1; i <= n; i++) { const t = i / n, x = (1 - t) ** 2 * q0[0] + 2 * t * (1 - t) * q1[0] + t * t * q2[0], y = (1 - t) ** 2 * q0[1] + 2 * t * (1 - t) * q1[1] + t * t * q2[1]; front.push([x, y]); const br = rc - .75 + (rr - .1 - rc + .75) * t; back.push([br, Math.max(y * 0 + soffit(br, a) + .25, zs)]); }
      front.push([tipR + .15, tipZ]); back.push([tipR - .7, west ? tipZ - 1.2 : tipZ - .5]);
      const w = .42; for (let i = 0; i < front.length - 1; i++) { const F0 = front[i], F1 = front[i + 1], K0 = back[i], K1 = back[i + 1]; const p = (q, s) => { const o = s * w / q[0]; return P(q[0], a + o, q[1]); }; for (const s of [-1, 1]) m.fin.quad(p(F0, s), p(F1, s), p(K1, s), p(K0, s)); m.fin.quad(p(F0, -1), p(F0, 1), p(F1, 1), p(F1, -1)); if (i < 1 || i === front.length - 2) m.fin.quad(p(K0, -1), p(K1, -1), p(K1, 1), p(K0, 1)); } }
    // ซุ้มโค้ง
    const c = (k + .5) * BAY; if (inBlock(c)) continue; const n = 14, h = BAY / 2 - .45 / colR(c), lo = c - BAY / 2 + .45 / colR(c); const wM = h * colR(c); const wall = x => { const th = c + x * h; const A = archTop(th); const rise = Math.min(wM, A - 6.5); return A - rise + rise * Math.sqrt(Math.max(0, 1 - x * x)); };
    for (let i = 0; i < n; i++) { const xa = -Math.cos(Math.PI * i / n), xb = -Math.cos(Math.PI * (i + 1) / n), a0 = c + xa * h, b0 = c + xb * h, ya = wall(xa), yb = wall(xb); for (const o of [0, .5]) { const ra = colR(a0) - o + .25, rb = colR(b0) - o + .25; m.fin.quad(P(ra, a0, ya), P(rb, b0, yb), P(rb, b0, soffit(rb, b0) + .3), P(ra, a0, soffit(ra, a0) + .3)); } m.fin.quad(P(colR(a0) - .25, a0, ya), P(colR(b0) - .25, b0, yb), P(colR(b0) + .25, b0, yb), P(colR(a0) + .25, a0, ya)); }
  }
  // เสาใต้อัฒจันทร์ และเสาโพเดียม
  for (let k = 0; k < S.bays; k++) { const a = k * BAY; if (inBlock(a)) continue; for (const [d, z0] of [[15, 0], [21.5, 11.5], [30, 4.5]]) { const r = rOf(d, a); if (r > colR(a) - 4) continue; const y = d === 21.5 ? 14 : soffit(r, a) + .2; m.fin.beam(P(r, a, z0), P(r, a, y), .7); } const r = S.podium.r - 1.2; m.white.beam(P(r, a, 0), P(r, a, 4), .7); }

  // ---------- โพเดียมและบันไดใหญ่ ----------
  const pg = B.podiumGate; ring(m.white, () => S.podium.r - .35, () => S.podium.r, 3.7, th => pg(th) ? 4.5 : 5.55, fine);
  for (const s of S.stairs) { const a = s.at * RAD, n = 30; const Q = (x, y, z) => [x * Math.cos(a) - y * Math.sin(a), z, -(x * Math.sin(a) + y * Math.cos(a))]; const x0 = Math.sqrt(S.podium.r ** 2 - s.half ** 2); m.concrete.quad(Q(x0 - .5, -s.half, 4.49), Q(S.podium.r, -s.half, 4.49), Q(S.podium.r, s.half, 4.49), Q(x0 - .5, s.half, 4.49)); for (const e of [-1, 1]) m.white.quad(Q(x0 - .5, e * s.half, 0), Q(S.podium.r, e * s.half, 0), Q(S.podium.r, e * s.half, 4.5), Q(x0 - .5, e * s.half, 4.5));
    for (let i = 0; i < n; i++) { const xa = S.podium.r + S.stairRun * i / n, xb = S.podium.r + S.stairRun * (i + 1) / n, z = 4.5 * (1 - i / n), zn = 4.5 * (1 - (i + 1) / n); m.stair.quad(Q(xa, -s.half, z), Q(xb, -s.half, z), Q(xb, s.half, z), Q(xa, s.half, z)); m.stair.quad(Q(xb, -s.half, zn), Q(xb, s.half, zn), Q(xb, s.half, z), Q(xb, -s.half, z)); }
    for (const e of [-1, 1]) { const y = e * (s.half + .25), X = S.podium.r + S.stairRun; for (const o of [-.25, .25]) m.white.quad(Q(S.podium.r - .3, y + o, 0), Q(X, y + o, 0), Q(X, y + o, .9), Q(S.podium.r - .3, y + o, 5.55)); m.white.quad(Q(S.podium.r - .3, y - .25, 5.55), Q(X, y - .25, .9), Q(X, y + .25, .9), Q(S.podium.r - .3, y + .25, 5.55)); m.white.quad(Q(X, y - .25, 0), Q(X, y + .25, 0), Q(X, y + .25, .9), Q(X, y - .25, .9)); } }

  // ---------- อาคารทึบหัว-ท้าย ----------
  for (const b of S.blocks) { const a = b.at * RAD, h = b.half * RAD, n = 16, th = []; for (let i = 0; i <= n; i++) th.push(a - h + 2 * h * i / n); const ro = t => rimR(t) + 1.5, ri = t => rOf(19.5, t); const top = t => S.blockTop + 1.2 * Math.cos((t - a) / h * 1.2); 
    ring(m.white, ri, ro, 14, top, th); ring(m.white, t => ro(t) - .8, ro, 0, 14.05, th); for (const e of [th[0], th[n]]) { m.white.quad(P(ri(e), e, 14), P(ro(e), e, 14), P(ro(e), e, top(e)), P(ri(e), e, top(e))); m.white.quad(P(colR(e) - 2, e, 0), P(ro(e), e, 0), P(ro(e), e, 14), P(colR(e) - 2, e, 14)); }
    if (typeof document !== 'undefined') { // ป้ายชื่อด้านนอก
      const tx = canvasTex(1024, 512, (g, w, hh) => { g.clearRect(0, 0, w, hh); g.fillStyle = '#b98d2c'; g.textAlign = 'center'; g.font = '700 118px "Sukhumvit Set","Thonburi","Noto Sans Thai","Loma",sans-serif'; g.fillText('ราชมังคลากีฬาสถาน', w / 2, 330); g.font = '700 54px "Helvetica Neue",Arial,sans-serif'; g.fillText('RAJAMANGALA NATIONAL STADIUM', w / 2, 420, 960); });
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(17, 8.5), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5, name: 'sign' })); sg.position.set(...P(ro(a) + .25, a, 16.5)); sg.rotation.y = a + Math.PI / 2; sg.name = 'sign-' + b.id; root.add(sg);
      if (b.id === 'S') { const sc = canvasTex(1024, 384, (g, w, hh) => { g.fillStyle = '#07090c'; g.fillRect(0, 0, w, hh); g.fillStyle = '#ffb52e'; g.textAlign = 'center'; g.font = '700 92px "Sukhumvit Set","Thonburi","Noto Sans Thai","Loma",sans-serif'; g.fillText('ราชมังคลากีฬาสถาน', w / 2, 170); g.fillStyle = '#e8eef2'; g.font = '700 74px Arial'; g.fillText('THA  0 – 0  VIS', w / 2, 300); }); const s = new THREE.Mesh(new THREE.PlaneGeometry(20, 7.5), new THREE.MeshStandardMaterial({ map: sc, emissiveMap: sc, emissive: 0xffffff, emissiveIntensity: .8, name: 'screen' })); s.position.set(...P(ri(a) - .35, a, 23)); s.rotation.y = a - Math.PI / 2; s.name = 'scoreboard'; root.add(s); } }
    // ตราวงกลมแบบย่อ (ไม่ได้ลอกตราจริง)
    for (let i = 0; i < 24; i++) { const o = t => { const f = t / 24 * 2 * Math.PI; return P(ro(a) + .2, a + 2.1 * Math.cos(f) / ro(a), 23.6 + 2.6 * Math.sin(f)); }; m.gold.beam(o(i), o(i + 1), .45, .3); } m.gold.beam(P(ro(a) + .2, a, 26), P(ro(a) + .2, a, 28.3), .5);
    if (b.id === 'N') { const r = (ri(a) + ro(a)) / 2; for (let i = 0; i < 12; i++) { const f0 = i / 12 * 2 * Math.PI, f1 = (i + 1) / 12 * 2 * Math.PI, c = P(r, a, 0); const q = (R, f, y) => [c[0] + R * Math.cos(f), y, c[2] + R * Math.sin(f)]; m.gold.quad(q(1.2, f0, 30), q(1.2, f1, 30), q(2.8, f1, 33.4), q(2.8, f0, 33.4)); m.dark.quad(q(.9, f0, 33), q(.9, f1, 33), q(2.8, f1, 33.4), q(2.8, f0, 33.4)); } } }

  // ---------- หลังคาฝั่งตะวันตก ----------
  { const h = S.roof.half * RAD, nT = 116, nR = 10, ti = [...Array(nT + 1)].map((_, i) => Math.PI - h + 2 * h * i / nT); const R = (t, th) => { const i = B.roofInner(th); return i + (B.roofOuterR(th) - i) * t; }; const pt = (t, th, o = 0) => P(R(t, th), th, B.roofZ(t, th) + o);
    for (let i = 0; i < nT; i++) for (let j = 0; j < nR; j++) { const a = ti[i], b = ti[i + 1], u = j / nR, w = (j + 1) / nR; m.roof.quad(pt(u, a), pt(w, a), pt(w, b), pt(u, b)); m.roofUnder.quad(pt(u, a, -.35), pt(u, b, -.35), pt(w, b, -.35), pt(w, a, -.35)); }
    for (let i = 0; i < nT; i++) { m.roof.quad(pt(1, ti[i], -.6), pt(1, ti[i + 1], -.6), pt(1, ti[i + 1], .1), pt(1, ti[i], .1)); m.roof.quad(pt(0, ti[i], -.4), pt(0, ti[i], .1), pt(0, ti[i + 1], .1), pt(0, ti[i + 1], -.4)); }
    for (const e of [ti[0], ti[nT]]) for (let j = 0; j < nR; j++) m.roof.quad(pt(j / nR, e, -.6), pt((j + 1) / nR, e, -.6), pt((j + 1) / nR, e, .1), pt(j / nR, e, .1));
    for (let k = 0; k < S.bays; k++) { const a = k * BAY; if (Math.abs(adiff(a, Math.PI)) > h) continue; for (let j = 0; j < nR; j++) { m.white.beam(pt(j / nR, a, .3), pt((j + 1) / nR, a, .3), .35, .7); m.steel.beam(pt(j / nR, a, -1.05), pt((j + 1) / nR, a, -1.05), .4, 1.3); } }
    for (const u of [.12, .25, .38, .51, .64, .77, .9]) for (let i = 0; i < nT; i += 2) m.steel.beam(pt(u, ti[i], -.6), pt(u, ti[i + 2], -.6), .18, .3);
    // โครงถักขอบใน + โคมไฟ
    const tr = (o, y) => th => P(B.roofInner(th) + o, th, B.roofZ(0, th) + y), c1 = tr(-1.1, 1.0), c2 = tr(-1.1, -1.7), c3 = tr(1.2, -.9); for (let i = 0; i < nT; i++) { const a = ti[i], b = ti[i + 1]; for (const c of [c1, c2, c3]) m.steel.beam(c(a), c(b), .24); const o = i % 2; m.steel.beam((o ? c1 : c2)(a), (o ? c2 : c1)(b), .13); m.steel.beam((o ? c2 : c3)(a), (o ? c3 : c2)(b), .13); m.steel.beam((o ? c3 : c1)(a), (o ? c1 : c3)(b), .13); if (i % 4 === 1 && i > 12 && i < nT - 12) { const q = tr(-1.6, .9)(a), q2 = tr(-1.6, .9)(b); m.lamp.beam(q, q2, .5, .9); } } }

  // ---------- หอไฟ ----------
  for (const t of S.towers) { const a = t.at * RAD, H = S.towerH; const Q = (x, y, z) => [(t.r + x) * Math.cos(a) - y * Math.sin(a), z, -((t.r + x) * Math.sin(a) + y * Math.cos(a))]; for (const s of [-4, 4]) for (let i = 0; i < 8; i++) { const w = 2.3 - i * .14; m.fin.beam(Q(0, s, H * i / 8), Q(0, s, H * (i + 1) / 8), w * .8, w); } for (const y of [H - 5.5, H - 1]) { m.steel.beam(Q(-1.2, -8, y), Q(-1.2, 8, y), .4); m.steel.beam(Q(1.2, -8, y), Q(1.2, 8, y), .4); } for (let i = 0; i < 8; i++) for (const x of [-1.2, 1.2]) { m.steel.beam(Q(x, -8 + i * 2, H - (i % 2 ? 5.5 : 1)), Q(x, -6 + i * 2, H - (i % 2 ? 1 : 5.5)), .2); } m.steel.beam(Q(0, -8, H - 6.2), Q(0, 8, H - 6.2), 5, .25); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) m.lamp.beam(Q(-1.75, -7.4 + i * 1.8, H - 4.9 + j * 1.7), Q(-1.5, -7.4 + i * 1.8, H - 4.9 + j * 1.7), 1.2); for (let y = 1; y < H - 7; y += 1.2) m.steel.beam(Q(.0, 2.7, y), Q(0, 1.9, y), .06); }

  // ---------- ที่ประทับกลางฝั่งตะวันตก + ม้านั่งสำรอง + ประตู ----------
  { const a = Math.PI, r0 = rOf(19.2, a), w = 7.2 * RAD; const th = [...Array(9)].map((_, i) => a - w + 2 * w * i / 8); ring(m.white, () => r0, () => r0 + 6.6, 14.1, 14.6, th); ring(m.white, () => r0, () => r0 + .25, 14.6, 15.6, th); const pk = i => 18 + 1.5 * (1 - Math.abs(i - 4) / 4); for (let i = 0; i < 8; i++) m.white.quad(P(r0 - .6, th[i], pk(i)), P(r0 - .6, th[i + 1], pk(i + 1)), P(r0 + 7, th[i + 1], pk(i + 1) + .4), P(r0 + 7, th[i], pk(i) + .4)); for (const i of [0, 2, 4, 6, 8]) m.white.beam(P(r0 + .3, th[i], 14.6), P(r0 + .3, th[i], pk(i)), .4); }
  const ox = S.pitchOffsetU; for (const s of [-1, 1]) { const z = -s * S.pitch.l / 2, q = (x, y, d) => [ox + x, y, z - s * d]; for (const x of [-3.66, 3.66]) { m.rail.beam(q(x, 0, 0), q(x, 2.44, 0), .12); m.rail.beam(q(x, 2.44, 0), q(x, 1.8, 1.4), .05); m.rail.beam(q(x, 1.8, 1.4), q(x, 0, 2), .05); } m.rail.beam(q(-3.66, 2.44, 0), q(3.66, 2.44, 0), .12); for (let i = 0; i <= 24; i++) { const x = -3.66 + i * .305; m.rail.beam(q(x, 2.4, .05), q(x, 0, 2), .015); } for (let i = 1; i < 8; i++) m.rail.beam(q(-3.66, 2.4 * i / 8, 2 - 1.95 * i / 8), q(3.66, 2.4 * i / 8, 2 - 1.95 * i / 8), .015); }

  for (const k in m) if (m[k].p.length) root.add(m[k].mesh(M[k], k));
  // พื้นสนาม
  const field = new THREE.Mesh(new THREE.BufferGeometry(), fieldMat()); { const p = [], uv = [], add = q => { p.push(q[0], .03, q[2]); uv.push((q[0] - ox + 100) / 200, (100 - q[2]) / 200); }; for (let i = 0; i < TH.length - 1; i++) { add([ox, 0, 0]); add(P(inner(TH[i]) + .1, TH[i], 0)); add(P(inner(TH[i + 1]) + .1, TH[i + 1], 0)); } field.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); field.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); field.geometry.computeVertexNormals(); field.receiveShadow = true; field.name = 'field'; root.add(field); }

  // ---------- เก้าอี้ (instanced แยกตามโซน เพื่อเลือก/ซ่อนได้) ----------
  const data = seatsData || B.buildSeats(); const g = seatGeometry(); const sm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .45, vertexColors: true, name: 'seat' }); const seats = new THREE.Group(); seats.name = 'seats'; const o = new THREE.Object3D(), col = COLORS.seat.map(c => new THREE.Color(c)), tmp = new THREE.Color();
  for (const s of data.sections) { const im = new THREE.InstancedMesh(g, sm, s.count); im.name = s.id; for (let i = 0; i < s.count; i++) { const q = data.seats[s.first + i]; o.position.set(q.u, q.z, -q.v); o.rotation.y = q.face; o.updateMatrix(); im.setMatrixAt(i, o.matrix); const j = ((i * 7919) % 97) / 97; tmp.copy(col[q.c]).multiplyScalar(.9 + j * .16); im.setColorAt(i, tmp); } im.receiveShadow = true; im.computeBoundingSphere(); im.userData.section = s; seats.add(im); }
  root.add(seats); root.userData = { materials: M, seats: data };
  return root;
}
// เก้าอี้พับ: เบาะ + พนัก หันหน้าไปทาง +x
export function seatGeometry() { const m = new Mesher(); const box = (x0, x1, y0, y1, w, tilt = 0) => { const h = w / 2, a = [[x0, y0], [x1, y0], [x1 - tilt, y1], [x0 - tilt, y1]]; m.quad([a[3][0], a[3][1], h], [a[2][0], a[2][1], h], [a[2][0], a[2][1], -h], [a[3][0], a[3][1], -h]); m.quad([a[1][0], a[1][1], h], [a[1][0], a[1][1], -h], [a[2][0], a[2][1], -h], [a[2][0], a[2][1], h]); m.quad([a[0][0], a[0][1], -h], [a[0][0], a[0][1], h], [a[3][0], a[3][1], h], [a[3][0], a[3][1], -h]); for (const s of [1, -1]) { const q = a.map(p => [p[0], p[1], s * h]); s > 0 ? m.quad(q[0], q[1], q[2], q[3]) : m.quad(q[3], q[2], q[1], q[0]); } }; box(-.14, .24, .36, .43, .44); box(-.2, -.14, .3, .82, .44, .08); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); { const c = []; for (let i = 0; i < m.p.length; i += 3) { const y = m.p[i + 1], v = y > .5 ? 1 : y > .4 ? (m.p[i] < -.1 ? .55 : .95) : .35; c.push(v, v, v); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); } g.computeVertexNormals(); return g; }
