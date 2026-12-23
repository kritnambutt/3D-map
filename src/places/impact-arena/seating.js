// ที่นั่งของอิมแพ็ค อารีน่า: ชื่อโซน จำนวนที่นั่ง แถว และตำแหน่งทุกตัว  ไฟล์นี้ไม่พึ่ง Three.js จึงใช้กับระบบจองหรือ tools/export.mjs ได้ตรงๆ
// ของจริงจาก Facility Guide (27 ส.ค. 2025): ชื่อโซน จำนวนต่อโซน ตัวอักษรแถว แนวบันได ผังเก้าอี้พื้นราบ   ของประมาณ: จำนวนที่ต่อแถวในโซนโค้ง และเลขที่นั่ง
import { SPEC as S } from './spec.js';
const F = S.floor, L = S.lower, U = S.upper, RAD = Math.PI / 180;
// ---------- รูปตัวยู: ด้านตรงสองข้าง + เหลี่ยม 5 ด้านทางใต้ วัดเป็นระยะ d จากขอบพื้นราบ และ t ตามแนวด้าน ----------
export const FAC = [[0, F.half], [-30, F.facetB], [-60, F.facetC], [-90, -F.south], [-120, F.facetC], [-150, F.facetB], [180, F.half]].map(([a, c]) => ({ a, c, n: [Math.cos(a * RAD), Math.sin(a * RAD)], t: [-Math.sin(a * RAD), Math.cos(a * RAD)] }));
const meet = (i, j, d) => { const A = FAC[i], B = FAC[j], D = A.n[0] * B.n[1] - A.n[1] * B.n[0], p = A.c + d, q = B.c + d; return [(p * B.n[1] - q * A.n[1]) / D, (A.n[0] * q - B.n[0] * p) / D]; };
FAC.forEach((f, i) => { f.o = 0; if (i % 6 && i !== 3) { const T = p => p[0] * f.t[0] + p[1] * f.t[1]; f.o = (T(meet(i, i + 1, 0)) + T(meet(i - 1, i, 0))) / 2; } });
export const at = (i, d, t0) => { const f = FAC[i], t = t0 + f.o; return [f.n[0] * (f.c + d) + f.t[0] * t, f.n[1] * (f.c + d) + f.t[1] * t]; };
export const lim = (i, d, north = F.north) => { const f = FAC[i], T = p => p[0] * f.t[0] + p[1] * f.t[1] - f.o; const a = i === 6 ? -north : T(meet(i, i + 1, d)), b = i === 0 ? north : T(meet(i - 1, i, d)); return [a, b]; };
export const locate = (u, v) => { let d = -1e9, i = 0; FAC.forEach((f, k) => { const x = u * f.n[0] + v * f.n[1] - f.c; if (x > d) { d = x; i = k; } }); return { d, i, t: u * FAC[i].t[0] + v * FAC[i].t[1] - FAC[i].o }; };
export const GATES = FAC.map((f, i) => i === 0 ? S.gates.side : i === 6 ? S.gates.side.map(v => -v) : i === 3 ? S.gates.south : [0]);
// ---------- แนวบันไดตามผัง ----------
export const LOWER_AISLE = FAC.map((f, i) => i === 0 || i === 6 ? S.gates.side.slice(2).map(g => i ? -g : g) : i === 3 ? [-L.southAisle, L.southAisle] : [0]);
export const CUT = 6, VH = 1.3, FLANK = VH + .65;                            // แถวที่ถูกช่องทางออกผ่ากลาง, ครึ่งช่อง, บันไดข้างช่อง
// บันไดชั้นบน: [แนว t, แถวเริ่ม, แถวจบ]  ข้างช่องทางออกขึ้นแถว A-G แล้วรวมเป็นบันไดกลางแถว H-Q
export const UPPER_AISLE = FAC.map((f, i) => i === 3 ? [-U.southAisle, U.southAisle].map(t => [t, 0, U.rows]) : GATES[i].flatMap(g => [[g - FLANK, 0, CUT], [g + FLANK, 0, CUT], [g, CUT, U.rows]]));
export const HALF = .6;                                                       // ครึ่งความกว้างบันได
export const letter = k => String.fromCharCode(65 + k);
// ---------- โซน: จำนวนตามคู่มือ และช่วงบนแต่ละด้าน [ด้าน, เริ่ม, จบ] (null = ถึงมุม) เรียงจากฝั่งตะวันตกเหนือ อ้อมใต้ ไปตะวันออกเหนือ ----------
const [g0, g1, g2, g3, g4] = S.gates.side, sa = L.southAisle, su = U.southAisle; void g0;
const mirror = z => z.map(([i, a, e]) => [6 - i, e === null ? null : -e, a === null ? null : -a]).reverse();
const LW = [[[6, -L.north, -g2]], [[6, -g2, -g3]], [[6, -g3, -g4]], [[6, -g4, null], [5, null, 0]], [[5, 0, null], [4, null, 0]], [[4, 0, null], [3, null, -sa]]];
const UW = [[[6, -F.north, -g1]], [[6, -g1, -g2]], [[6, -g2, -g3]], [[6, -g3, -g4]], [[6, -g4, null]], [[5, null, 0]], [[5, 0, null]], [[4, null, 0]], [[4, 0, null]], [[3, null, -su]]];
const LS = [...LW, [[3, -sa, sa]], ...[...LW].reverse().map(mirror)], US = [...UW, [[3, -su, su]], ...[...UW].reverse().map(mirror)];
const LN = [160, 160, 160, 191, 160, 136, 152, 136, 160, 191, 160, 160, 160], UN = [336, 297, 297, 297, 306, 258, 256, 276, 276, 264, 198, 264, 276, 276, 256, 258, 306, 297, 297, 297, 336];
const LG = ['2-3', '3-4', '4-5', '5-6', '6-7', '7-8', '8-9', '9-10', '10-11', '11-12', '12-13', '13-14', '14-15'], UG = ['1-2', '2-3', '3-4', '4-5', '5', '6', '6', '7', '7', '8', '8-9', '9', '10', '10', '11', '11', '12', '12-13', '13-14', '14-15', '15-16'];
export const TIERS = { upper: 'ชั้น 4-5', lower: 'ชั้น 3', portable: 'อัฒจันทร์เลื่อน ชั้น 1', floor: 'เก้าอี้พื้นราบ ชั้น 1' };
export const ZONES = [...LS.map((segs, k) => ({ id: 'S' + letter(k + 1), tier: 'lower', count: LN[k], rows: L.rows, gate: LG[k], segs })), ...US.map((segs, k) => ({ id: letter(k), tier: 'upper', count: UN[k], rows: U.rows, gate: UG[k], segs }))];
const rowOf = (z, k) => z.tier === 'lower' ? [L.d + (k + .62) * L.depth, L.z + k * L.rise] : [U.d + (k + .62) * U.depth, U.z + k * U.rise];
// ช่วงที่วางเก้าอี้ได้ในแถว k ของด้าน i หลังหักบันไดและช่องทางออก
function free(z, k, d) { const out = []; for (const [i, a, e] of z.segs) { const [l0, l1] = lim(i, d), up = z.tier === 'upper', corner = up ? .45 : .28; let list = [[a === null ? l0 + corner : Math.max(l0, a) + (Math.abs(a) === F.north || Math.abs(a) === L.north ? .15 : HALF), e === null ? l1 - corner : Math.min(l1, e) - (Math.abs(e) === F.north || Math.abs(e) === L.north ? .15 : HALF)]];
    const cut = []; if (up) { for (const g of GATES[i]) if (i === 3) { if (k < CUT) cut.push([g - VH - .2, g + VH + .2]); } else cut.push(k <= CUT ? [g - FLANK - .5, g + FLANK + .5] : [g - .5, g + .5]); if (i === 3 && z.id === 'K' && k === U.rows - 1) cut.push([-9, 9]); } // แถว Q ของโซน K เป็นห้องควบคุม
    for (const [x, y] of cut) list = list.flatMap(([p, q]) => y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([m, n]) => n - m > .3)); out.push(...list.filter(([p, q]) => q > p).map(([p, q]) => [i, p, q])); } return out; }
// วางเก้าอี้ให้ได้จำนวนตรงคู่มือ: หาระยะห่างที่เล็กที่สุดที่ยังพอดี แล้วตัดส่วนเกินจากปลายแถวบนสุด
function fill(z) { const rows = [...Array(z.rows)].map((_, k) => { const [d, h] = rowOf(z, k); return { k, d, h, seg: free(z, k, d) }; }), n = p => rows.map(r => r.seg.map(([, a, e]) => Math.max(0, Math.floor((e - a) / p + 1e-6)))), sum = N => N.flat().reduce((x, y) => x + y, 0); let lo = .3, hi = 1.2; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (sum(n(m)) >= z.count) lo = m; else hi = m; } const N = n(lo); let extra = sum(N) - z.count; for (let j = rows.length - 1; extra > 0; j = j ? j - 1 : rows.length - 1) { const s = N[j]; if (!s.length) continue; const m = s.indexOf(Math.max(...s)); s[m]--; extra--; }
  z.pitch = lo; const out = []; rows.forEach((r, j) => { let no = 0; r.seg.forEach(([i, a, e], m) => { const c = N[j][m], x0 = (a + e) / 2 - (c - 1) / 2 * lo; for (let q = 0; q < c; q++) { const [u, v] = at(i, r.d, x0 + q * lo); out.push({ u, v, z: r.h, face: FAC[i].a * RAD + Math.PI, zone: z.id, row: letter(r.k), n: ++no }); } }); }); z.perRow = rows.map((r, j) => N[j].reduce((x, y) => x + y, 0)); return out; }
let cache; export function bowlSeats() { if (!cache) { cache = []; for (const z of ZONES) { z.seats = fill(z); cache.push(...z.seats); } } return cache; }
// ขอบเขตโซนบนแปลน
for (const z of ZONES) { const [d0, d1] = z.tier === 'lower' ? [0, L.d + L.rows * L.depth] : [S.upper.walk, S.back.d], N = z.tier === 'lower' ? L.north : F.north, A = [], B = []; for (const [i, a, e] of z.segs) for (const x of [a, e]) { const j = x === a ? 0 : 1, l0 = lim(i, d0, N), l1 = lim(i, d1, N); A.push(at(i, d0, x ?? l0[j])); B.push(at(i, d1, x ?? l1[j])); } z.p = [...A, ...B.reverse()].filter((q, k, P) => { const o = P[(k + 1) % P.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > .01; }); }

// ---------- อัฒจันทร์เลื่อน 13 บล็อก บล็อกละ 91 ที่: แถว A-H แถวละ 10 และแถว I 11 ที่ บันไดอยู่ข้างเดียว ----------
const P = S.portable;
export const PORTABLE = [...'ABCDEFGHIJKLM'].map((c, k) => { const west = k < 5, south = k >= 5 && k < 8, s = south ? 0 : west ? -1 : 1, m = west ? P.north - (k + .5) * P.width : south ? (k - 6) * P.width : P.north - (12 - k + .5) * P.width; // จุดกลางบล็อกตามแนวด้าน
  const X = (d, t) => south ? [m + t, F.south + (P.rows - d / P.depth) * P.depth] : [s * (F.half - (P.rows * P.depth - d)), m + t], seats = []; // d = ระยะจากแถวหน้า, t = ตามแนวแถว
  for (let r = 0; r < P.rows; r++) for (let j = 0; j < (r === P.rows - 1 ? 11 : 10); j++) { const off = P.width / 2 - .3 - j * .5, t = south ? off : -off, [u, v] = X((r + .55) * P.depth, t); seats.push({ u, v, z: P.z + r * P.rise, face: south ? Math.PI / 2 : s < 0 ? 0 : Math.PI, zone: c + c, row: letter(r), n: j + 1 }); }
  const D = P.rows * P.depth, w = P.width / 2; return { id: c + c, tier: 'portable', count: 91, rows: P.rows, perRow: [...Array(P.rows)].map((_, r) => r === P.rows - 1 ? 11 : 10), gate: west ? '1 หรือ 2' : south ? '2 หรือ 3' : '3 หรือ 4', door: true, side: south ? 's' : s < 0 ? 'w' : 'e', m, X, seats, p: [X(0, -w), X(D, -w), X(D, w), X(0, w)] }; });

// ---------- เก้าอี้พื้นราบ 2 ผังตามคู่มือ (ชื่อบล็อกตั้งเอง คู่มือไม่ได้ตั้งชื่อ) ----------
const chairs = (id, u0, nu, du, v0, nv, dv, cut = []) => { const seats = [], per = []; for (let r = 0; r < nv; r++) { const n = cut[r] ?? nu; per.push(n); for (let j = 0; j < n; j++) seats.push({ u: u0 + j * du, v: v0 - r * dv, z: 0, face: Math.PI / 2, zone: id, row: String(r + 1), n: j + 1 }); } const h = Math.abs(du) / 2, a = Math.min(u0, u0 + (nu - 1) * du) - h, e = Math.max(u0, u0 + (nu - 1) * du) + h, y1 = v0 + .5, y0 = v0 - (nv - 1) * dv - .5, k = cut.findIndex(x => x < nu), out = du > 0 ? e : a, last = u0 + (cut.at(-1) - .5) * du;
  return { id, tier: 'floor', count: seats.length, rows: nv, perRow: per, gate: '1-4', door: true, seats, made: true, p: k > 0 ? (du > 0 ? [[a, y0], [last, y0], [out, v0 - k * dv + .5], [out, y1], [a, y1]] : [[e, y0], [e, y1], [out, y1], [out, v0 - k * dv + .5], [last, y0]]) : [[a, y0], [e, y0], [e, y1], [a, y1]] }; };
const cutA = [...Array(18).fill(17), 16, 14, 13, 12, 11, 10, 8, 4];
export const FLOOR = { // u เริ่มจากแถวกลางออกไปด้านข้าง
  concert: [chairs('F1', -1.24, 22, -.51, 41, 23, .95), chairs('F2', .77, 23, .51, 41, 23, .95), chairs('F3', -1.24, 22, -.51, 18.5, 21, 1), chairs('F4', .77, 23, .51, 18.5, 21, 1)],
  theatre: [chairs('F1', -11.98, 17, -.5, 41, 24, 1), chairs('F2', -1, 19, -.5, 41, 24, 1), chairs('F3', 1, 19, .5, 41, 24, 1), chairs('F4', 11.98, 17, .5, 41, 24, 1), chairs('F5', -11.98, 17, -.5, 16, 26, 1, cutA), chairs('F6', -1, 19, -.5, 16, 28, 1), chairs('F7', 1, 19, .5, 16, 28, 1), chairs('F8', 11.98, 17, .5, 16, 26, 1, cutA)],
};
export const VIP_SEATS = { 1: 18, 2: 18, 3: 18, 4: 18, 5: 18, 6: 18, 7: 36, 8: 24, 9: 25, 10: 25, 11: 25, 12: 18, 14: 18, 15: 25, 16: 25, 17: 25, 18: 24, 19: 36, 20: 18, 21: 18, 22: 18, 23: 18, 24: 18, 25: 18 };
export const VIP_TOTAL = Object.values(VIP_SEATS).reduce((a, b) => a + b, 0);
export const layout = id => [...FLOOR[id], ...(id === 'concert' ? PORTABLE : [])];
export const total = id => ZONES.concat(layout(id)).reduce((a, z) => a + z.count, 0) + VIP_TOTAL;
// ข้อมูลสำหรับแสดงผล
const range = L => { const a = Math.min(...L), b = Math.max(...L); return a === b ? `${a}` : `${a}-${b}`; };
export const describe = z => { bowlSeats(); const n = z.perRow.filter(Boolean).length; return [`${z.count.toLocaleString('en')} ที่นั่ง`, TIERS[z.tier], `${n} แถว${z.tier === 'floor' ? '' : ` (${letter(0)}-${letter(n - 1)})`} แถวละ ${range(z.perRow.filter(Boolean))} ที่`, `${z.door ? 'ประตู' : 'Gate'} ${z.gate}`, z.made ? 'ชื่อบล็อกตั้งเอง' : ''].filter(Boolean).join(' · '); };
export const mid = z => { bowlSeats(); const r = letter(Math.floor(z.rows / 2)), L = z.seats.filter(s => s.row === (z.tier === 'floor' ? String(Math.ceil(z.rows / 2)) : r)); return L[Math.floor(L.length / 2)]; };
