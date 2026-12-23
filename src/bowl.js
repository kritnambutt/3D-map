// รูปทรงของสนามในเชิงคณิตศาสตร์: ใช้ทั้งสร้างผิวโมเดลและคำนวณพื้น/กำแพงตอนเดิน
import { SPEC as S } from './spec.js';
export const RAD = Math.PI / 180, BAY = (2 * Math.PI) / S.bays;
const TAU = Math.PI * 2;
export const norm = a => ((a % TAU) + TAU) % TAU;
export const adiff = (a, b) => { const d = norm(a - b); return d > Math.PI ? d - TAU : d; };
const cache = new Float64Array(7201);
const solveInner = th => {
  const c = Math.cos(th), s = Math.sin(th), { a, b, n } = S.inner; let lo = 20, hi = 120;
  for (let i = 0; i < 40; i++) { const r = (lo + hi) / 2;
    (Math.abs((r * c - S.pitchOffsetU) / a) ** n + Math.abs(r * s / b) ** n < 1) ? lo = r : hi = r; }
  return lo;
};
for (let i = 0; i <= 7200; i++) cache[i] = solveInner(i / 7200 * TAU);
export const inner = th => { const f = norm(th) / TAU * 7200, i = Math.min(7199, Math.floor(f)); return cache[i] + (cache[i + 1] - cache[i]) * (f - i); };
const mix = (e, n, th) => n + (e - n) * (1 - Math.abs(Math.sin(th)) ** 3);
export const rimR = th => mix(S.rim.ew, S.rim.ns, th);
export const colR = th => mix(S.col.ew, S.col.ns, th);
// ฝั่งตะวันตกอัฒจันทร์ลึกกว่า จึงยืดความลึกแถวตามสัดส่วน
export const stretch = th => Math.max(1, (rimR(th) - inner(th)) / S.depthMax);
export const dOf = (r, th) => (r - inner(th)) / stretch(th);
export const rOf = (d, th) => inner(th) + d * stretch(th);
export const dRim = th => (rimR(th) - inner(th)) / stretch(th);
const [T1, T2, T3] = S.tiers;
// ผิวเส้นตรงเฉลี่ยของอัฒจันทร์
export const zLine = d => {
  const f = t => t.z + (d - t.d) * t.rise / t.depth;
  if (d < T2.d) return Math.min(f(T1), S.walkway.z);
  return d < T3.d ? Math.min(f(T2), 26) : f(T3);
};
export const soffit = (r, th) => zLine(dOf(r, th)) - S.slab - 0.15;
export const zRim = th => zLine(dRim(th));
export const archTop = th => Math.min(mix(S.arch.ew, S.arch.ns, th), soffit(colR(th), th) - 0.7);
export const inBlock = th => S.blocks.some(b => Math.abs(adiff(th, b.at * RAD)) < b.half * RAD);
export const isWest = th => Math.abs(adiff(th, Math.PI)) < S.roof.half * RAD;
export const roofInner = th => { const c = Math.cos(th), s = Math.sin(th), h = S.roof.inCx; const b = -h * c; return -b + Math.sqrt(b * b - h * h + S.roof.inR ** 2); };
const roofW = th => Math.cos(Math.min(1, Math.abs(adiff(th, Math.PI)) / (S.roof.half * RAD)) * Math.PI / 2) ** 1.05;
export const roofOuterR = th => rimR(th) + 1.5 + (S.roof.ro - S.rim.ew - 1.5) * roofW(th);
export const roofZ = (t, th) => { // t: 0 ขอบใน → 1 ขอบนอก
  const w = roofW(th), R = S.roof, zi = R.ziEnd + (R.ziMid - R.ziEnd) * w, zo = Math.max(R.zoEnd + (R.zoMid - R.zoEnd) * w, zRim(th) + 2.4);
  return zi + (zo - zi) * t + 2.2 * w * Math.sin(Math.PI * t);
};
// ช่องทางออกบนชั้น 2 (กล่องขาวในภาพถ่าย): อยู่ทุก 2 ช่วงเสา ที่ระดับ 18.5 ม.
export const VOM = { d0: 27.3, d1: 33.4, z: 18.5, half: 1.7 };
export const vomAt = th => { const k = Math.floor(norm(th) / BAY); if (k % 2) return null; const c = (k + 0.5) * BAY;
  if (Math.abs(Math.cos(c)) < 0.62 || dOf(colR(c), c) < 35) return null; return c; };
export const inVom = (r, th) => { const c = vomAt(th); if (c == null) return false; const d = dOf(r, th); return d > VOM.d0 && d < VOM.d1 && Math.abs(adiff(th, c)) * r < VOM.half; };
// บันไดในโถงระหว่างชั้น: วิ่งตามแนวโค้ง ช่วงเสาคี่
export const FLIGHTS = [];
for (let k = 1; k < S.bays; k += 4) { const c = (k + 0.5) * BAY; if (Math.abs(Math.cos(c)) < 0.62) continue;
  for (let f = 0; f < 4; f++) { const r1 = colR(c) - 1.6 - ((f + 1) % 2) * 2.6; FLIGHTS.push({ c, r0: r1 - 2.3, r1, run: 6.4, z0: S.floors[f], z1: S.floors[f + 1], dir: f % 2 ? -1 : 1 }); } }
export const flightAt = (r, th) => FLIGHTS.filter(f => r > f.r0 && r < f.r1 && Math.abs(adiff(th, f.c)) * r < f.run / 2);
// ทางลงสนามจากแถวแรก
export const ACCESS = [8, 24, 40, 56, 0, 32].map(k => k * BAY);
export const floorInner = (z, th) => { // ผนังด้านในของโถงแต่ละชั้น
  const d = { 4.5: 10.8, 8: 17.6, 11.5: 19, 15: 27.6, 18.5: 33.4 }[z]; return rOf(d, th); };
const floorOK = (z, th) => z < 14 || soffit(colR(th), th) > z + 2.2;
const inStairs = (u, v) => { for (const s of S.stairs) { const a = s.at * RAD, x = u * Math.cos(a) + v * Math.sin(a), y = -u * Math.sin(a) + v * Math.cos(a);
  const r0 = Math.sqrt(S.podium.r ** 2 - s.half ** 2); if (Math.abs(y) < s.half && x > r0 - 0.5 && x < S.podium.r + S.stairRun) return { x, y, s }; } return null; };
export const podiumGate = th => S.stairs.some(s => Math.abs(adiff(th, s.at * RAD)) < Math.asin(s.half / S.podium.r));

// ช่วงความสูงที่เป็นของแข็ง ณ จุด (u,v) รอบ C → [[ล่าง, บน], ...]
export function solids(u, v) {
  const r = Math.hypot(u, v), out = [[-5, 0]]; if (r < 50 || r > 150) return out;
  const th = Math.atan2(v, u), d = dOf(r, th), D = dRim(th), rc = colR(th), P = S.podium;
  const block = inBlock(th);
  // บันไดลงสนาม
  if (d > -4 && d < 2) for (const a of ACCESS) if (Math.abs(adiff(th, a)) * r < 1.3) { out.push([0, T1.z * (d + 4) / 6]); return out; }
  if (d > 0 && d < T1.d) out.push([0, d < 0.35 ? T1.z + 0.9 : T1.z]);
  for (const t of S.tiers) { const n = Math.floor((d - t.d) / t.depth);
    if (n >= 0 && n < t.rows && d < D && !(block && t.name > 1)) { const z = t.z + n * t.rise;
      if (t.name === 2 && inVom(r, th)) continue; out.push([t.name === 1 && d < 8 ? 0 : z - S.slab - 0.2, z]); } }
  if (d > S.walkway.d0 && d < S.walkway.d1 && r < rc) out.push([S.walkway.z - 0.4, S.walkway.z]);
  if (!block) { if (d > T2.d - 0.15 && d < T2.d + 0.1) out.push([T2.z - .5, T2.z + 1]); if (d > T3.d - 1.35 && d <= T3.d && D > T3.d) out.push([25.2, 25.7]); if (d > T3.d - 0.15 && d < T3.d + 0.02 && D > T3.d + 1 && Math.abs(adiff(th, Math.round(th / BAY) * BAY)) * r > 0.8) out.push([25.7, 26.9]); }
  if (d > D - 0.3 && r < rimR(th) + 0.5) out.push([zRim(th) - 1, zRim(th) + 1.1]);
  const bl = S.blocks.find(b => Math.abs(adiff(th, b.at * RAD)) < b.half * RAD);
  if (bl && d > 19.5 && r < rimR(th) + 1.5) { out.push([14, S.blockTop]); if (r > rimR(th) + 0.7) out.push([0, S.blockTop]); }
  const fl = flightAt(r, th);
  for (const z of S.floors) { if (z > 4.5 && r > rc) continue; if (!floorOK(z, th)) continue; const fi = floorInner(z, th);
    if (z === 4.5 && r > P.r) continue;
    if (r > fi && !fl.some(f => f.z1 === z)) out.push([z - (z === 4.5 ? P.thick : 0.4), z]);
    if (z !== 11.5 && r > fi - 0.4 && r < fi && !(z === 18.5 && vomAt(th) != null && Math.abs(adiff(th, vomAt(th))) * r < VOM.half)) out.push([z, z + 2.4]); }
  const vc = vomAt(th); if (vc != null) { const w = Math.abs(adiff(th, vc)) * r; if (d > VOM.d0 && d < VOM.d1 + .5) { if (w < VOM.half) out.push([VOM.z - .4, VOM.z]); else if (w < VOM.half + 0.2) out.push([VOM.z, zLine(d) + 1]); } }
  for (const f of fl) { const t = 0.5 + f.dir * adiff(th, f.c) * r / f.run; const z = f.z0 + (f.z1 - f.z0) * t; out.push([z - 0.5, z]); }
  if (r > rc - 0.6 && r < rc + 0.9 && !bl) { const k = Math.round(th / BAY); if (Math.abs(adiff(th, k * BAY)) * r < 0.45) out.push([0, 25]); else for (const z of S.floors) if (z > 4.5 && floorOK(z, th) && r < rc) out.push([z - .4, z + 1]); }
  if (r > P.r - 0.35 && r < P.r && !podiumGate(th)) out.push([P.z, P.z + 1.05]);
  const st = inStairs(u, v); if (st && r > P.r - .3) { const t = Math.max(0, Math.min(1, (st.x - P.r) / S.stairRun)); out.push([0, P.z * (1 - Math.floor(t * 30) / 30)]); }
  for (const t of S.towers) for (const o of [-4, 4]) { const a = t.at * RAD, x = t.r * Math.cos(a) - o * Math.sin(a), y = t.r * Math.sin(a) + o * Math.cos(a); if (Math.hypot(u - x, v - y) < 1.4) out.push([0, 58]); }
  return out;
}

// ---- ผังที่นั่ง: ทุกตัวมีรหัส ใช้ต่อยอดระบบจองได้ ----
const F = { A: '01110100011000111111100011000110001', D: '11110100011000110001100011000111110', G: '01110100011000010111100011000101111', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110' };
const TEXT = { 1: ['STADIUM', 3, 1.9], 2: ['NATIONAL', 13, 1.5], 3: ['RAJAMANGALA', 1, 1.5] }; // [ข้อความ, แถวเริ่ม, แถวต่อจุด]
export function letterAt(tier, row, th) { // หนึ่งตัวอักษรต่อหนึ่งช่วงเสา มองจากฝั่งตะวันตก ซ้ายมือคือเหนือ
  const [w, r0, rp] = TEXT[tier], b = -adiff(th, 0) / BAY + Math.floor(w.length / 2); const i = Math.floor(b); if (i < 0 || i >= w.length || row < r0) return false;
  const cx = Math.floor((b - i - .14) / .72 * 5), cy = 6 - Math.floor((row - r0) / rp); if (cx < 0 || cx > 4 || cy < 0 || cy > 6) return false;
  return F[w[i]][cy * 5 + cx] === '1';
}
export const standOf = th => { const a = norm(th) / RAD; return a < 52 || a >= 308 ? 'E' : a < 128 ? 'N' : a < 232 ? 'W' : 'S'; };
export function buildSeats() {
  const seats = [], sections = [], count = {};
  for (const t of S.tiers) for (let k = 0; k < S.bays; k++) {
    const mid = (k + 0.5) * BAY, st = standOf(mid); if (t.name > 1 && inBlock(mid)) continue;
    const key = st + t.name; let n = 0; const id = key + '-' + String((count[key] || 0) + 1).padStart(2, '0'); const first = seats.length;
    for (let row = 0; row < t.rows; row++) {
      const d = t.d + (row + 0.42) * t.depth; if (d + 0.5 > dRim(mid)) break;
      const r = rOf(d, mid), len = r * BAY - S.aisle, m = Math.floor(len / S.seatPitch);
      for (let i = 0; i < m; i++) { const th = mid + ((i + 0.5) - m / 2) * S.seatPitch / r, rr = rOf(d, th);
        if (d + 0.45 > dRim(th)) continue; if (t.name > 1 && inBlock(th)) continue;
        const vc = vomAt(th); if (t.name === 2 && vc != null && d > VOM.d0 - .8 && d < VOM.d1 + .3 && Math.abs(adiff(th, vc)) * rr < VOM.half + .45) continue;
        const w = Math.abs(adiff(th, Math.PI)) / RAD;
        if (t.name === 2 && w < 7.6 && row < 6) continue;                       // ที่ประทับกลางอัฒจันทร์ตะวันตก
        const e = 0.004, dr = (rOf(d, th + e) - rOf(d, th - e)) / (2 * e), face = Math.atan2(-(Math.sin(th) * rr - dr * Math.cos(th) * 1) , -(Math.cos(th) * rr + dr * Math.sin(th)));
        let c = t.name === 3 && st !== 'W' ? 1 : 0; if (t.name === 3 && Math.cos(mid) < 0) c = 0; if (st === 'W' && t.name === 1 && w < 19) c = 2;
        if (st === 'E' && letterAt(t.name, row, th)) c = 3;
        seats.push({ s: id, row: row + 1, no: i + 1, u: rr * Math.cos(th), v: rr * Math.sin(th), z: t.z + row * t.rise, face, c, th }); n++; } }
    if (n) { count[key] = (count[key] || 0) + 1; sections.push({ id, stand: st, tier: t.name, bay: k, first, count: n }); }
  }
  return { seats, sections };
}
