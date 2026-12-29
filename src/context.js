// พื้นที่รอบๆ สถานที่: พื้น ถนน ตึก ต้นไม้ ของริมทาง  ตำแหน่งถนน/ตึก/สนามมาจาก OSM ส่วนต้นไม้ รถ เสาไฟ วางตามกฎ (ไม่ได้สำรวจทีละต้น)
import * as THREE from 'three';
import { skin, plain } from '3d-engine/assets/skins.js';
import { town, buildingHeight, STYLES } from '3d-engine/assets/buildings.js';
import { forest } from '3d-engine/assets/trees.js';
import { scatter } from '3d-engine/assets/props.js';
import { Mesher } from '3d-engine/mesher.js';
const DEG = 180 / Math.PI;
// H = กฎเฉพาะของย่าน (ดู src/places/hua-mak-ctx.js และ muang-thong-ctx.js):
//   name, half (ครึ่งความกว้างที่ใส่รายละเอียด), ring (จุดศูนย์กลางวงแหวนรอบสนาม ถ้ามี), around() ของที่ปั้นเอง, replaced (ตึก OSM ที่มีโมเดลแล้ว),
//   ย่านใหญ่ริมน้ำใช้เพิ่มได้ (ไม่ใส่ก็เหมือนเดิม): land = วาดพื้นและแม่น้ำเองใน ground(), inside(x,y,ระยะเผื่อ) เขตที่ใส่ของริมทาง, spot(rnd) สุ่มจุดปลูกต้นไม้, trees = เพดานจำนวนต้นไม้ 3 รอบ, tries = จำนวนครั้งที่สุ่ม, city = { n, trees, spread, ok(x,y), tall(x,y) มีตึกสูงได้ไหม } เมืองไกล, wet = แม่น้ำที่เดินลงไม่ได้
//   built(x,y,around) พื้นที่ที่ห้ามวางของ, cut(x,y) ช่วงถนนที่ไม่วาด, green, ground(api), extras(api), classify(b), more(api) ตึกที่ OSM ไม่มี
export const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const area = p => Math.abs(p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0) / 2);
const width = { secondary: 11, tertiary: 9, residential: 5.5, unclassified: 6, service: 5, footway: 2, cycleway: 2.5, secondary_link: 6 };
const FOOT = k => k === 'footway' || k === 'cycleway';
// ชนิดและจำนวนชั้น: ใช้ข้อมูล OSM ถ้ามี ที่เหลือเลือกตามชนิดและขนาดอาคาร (ประมาณ)
export function classify(b) {
  const a = area(b.p), r = (b.id % 97) / 97, n = b.n || ''; let style, floors;
  if (/แม็คโคร/.test(n)) [style, floors] = ['retail', 1];
  else if (b.l === 'sports_hall' || /ยิงปืน|เอ็กซ์ตรีม|ยูโด|เทควันโด/.test(n)) [style, floors] = ['hall', 2];
  else if (b.k === 'residential' && a > 3000) [style, floors] = ['condo', b.lv || 19];
  else if (b.k === 'university' || ['LIB', 'VKB', 'AOB', 'SLB', 'LTB'].includes(n)) [style, floors] = ['university', a > 1500 ? 6 : 4];
  else if (b.k === 'office' || b.k === 'commercial' || b.l === 'sports_centre') [style, floors] = b.k === 'commercial' ? ['shophouse', 5] : ['office', 3];
  else if (b.k === 'school') [style, floors] = ['university', 3];
  else if (b.k === 'apartments' || (a > 260 && a < 900 && r > .45)) [style, floors] = ['apartment', b.lv || 5 + Math.floor(r * 4)];
  else if (a < 130) [style, floors] = ['house', 2]; else if (a > 1400) [style, floors] = ['hall', 1]; else [style, floors] = ['shophouse', 3 + Math.floor(r * 3)];
  return { style, floors: b.lv || floors };
}
export function buildContext(osm, H) {
  const C = H.ring || { e: 1e6, n: 1e6 }, HALF = H.half || 430, inHalf = H.inside || ((x, y, m = 0) => Math.abs(x - (H.cx || 0)) < HALF - m && Math.abs(y - (H.cy || 0)) < HALF - m), any = H.spot || ((r, k) => [(H.cx || 0) + (r() - .5) * k * HALF, (H.cy || 0) + (r() - .5) * k * HALF]), [T1, T2, T3] = H.trees || [430, 660, 860];
  const g = new THREE.Group(); g.name = H.name; const solid = [], rnd = rng(7);
  const flat = (pts, y, mat, name) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; m.name = name; g.add(m); return m; };
  const disc = (geo, y, mat, name, e = 0, n = 0) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(e, y, -n); m.receiveShadow = true; m.name = name; g.add(m); return m; };
  const lawn = skin('lawn'), dirt = skin('dirt', { color: 0x918a79, vary: .6, macro: .4 }), pave = skin('plaza', { color: 0x99958c });
  if (!H.land) { disc(new THREE.CircleGeometry(5000, 64), -.42, skin('dirt', { color: 0x7f8468, macro: .35, vary: .4 }), 'ground'); disc(new THREE.CircleGeometry(H.near || 620, 64), -.3, dirt, 'ground-near', H.cx, H.cy); } H.ground?.({ disc, flat, lawn, dirt, pave, skin });
  const water = plain(0x3f5a4e, { name: 'canal', roughness: .08, metalness: .05, envMapIntensity: 1.2 }), court = { tennis: skin('paint', { color: 0x3d6f9a, streak: 0, foot: 0 }), running: skin('dirt', { color: 0xa0553f }), soccer: skin('turf') };
  for (const p of osm.green) flat(p, -.2, lawn, 'green'); for (const p of osm.water) if (p !== H.wet) flat(p, -.12, water, 'water'); for (const p of osm.pitch) flat(p.p, -.1, court[p.s] || court.soccer, 'pitch');
  const greens = H.green || []; for (const p of greens) flat(p, -.21, lawn, 'wood'); for (const q of osm.parking || []) if (!H.replaced.includes(q.id)) flat(q.p, -.11, skin('asphalt', { color: 0x77756f }), 'parking');

  // ---------- ถนน ----------
  const segs = []; for (const r of osm.roads) { if (r.br || r.tn || H.skip?.(r)) continue; for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .01) continue; const add = (t0, t1) => segs.push({ r, a: [a[0] + dx * t0 / l, a[1] + dy * t0 / l], b: [a[0] + dx * t1 / l, a[1] + dy * t1 / l], dx: dx / l, dy: dy / l, l: t1 - t0, w: H.width?.(r) || width[r.k] || 5, foot: FOOT(r.k) });
    if (!H.cut) { add(0, l); continue; } const n = Math.ceil(l / 4); let from = null; for (let k = 0; k < n; k++) { const t = (k + .5) * l / n, bad = H.cut(a[0] + dx * t / l, a[1] + dy * t / l); if (!bad && from === null) from = k * l / n; if (from !== null && (bad || k === n - 1)) { add(from, bad ? k * l / n : l); from = null; } } } }
  const G = 40, grid = new Map(); segs.forEach(s => { const m = 9; for (let i = Math.floor((Math.min(s.a[0], s.b[0]) - m) / G); i <= Math.floor((Math.max(s.a[0], s.b[0]) + m) / G); i++) for (let j = Math.floor((Math.min(s.a[1], s.b[1]) - m) / G); j <= Math.floor((Math.max(s.a[1], s.b[1]) + m) / G); j++) { const k = i * 9999 + j; (grid.get(k) || grid.set(k, []).get(k)).push(s); } });
  // ระยะจากจุดถึงขอบถนนที่ใกล้ที่สุด (ติดลบ = อยู่บนถนน)
  const edge = (x, y, skip, cars) => { let m = 1e9; for (const s of grid.get(Math.floor(x / G) * 9999 + Math.floor(y / G)) || []) { if (s.r === skip || cars && s.foot) continue; const t = Math.max(0, Math.min(s.l, (x - s.a[0]) * s.dx + (y - s.a[1]) * s.dy)); m = Math.min(m, Math.hypot(x - s.a[0] - s.dx * t, y - s.a[1] - s.dy * t) - s.w / 2); } return m; };
  const M = { road: new Mesher(), path: new Mesher(), white: new Mesher(), yellow: new Mesher(), kerb: new Mesher(), walk: new Mesher(), wire: new Mesher() };
  const strip = (m, s, o0, o1, t0, t1, y) => { const q = (t, o) => [s.a[0] + s.dx * t - s.dy * o, y, -(s.a[1] + s.dy * t + s.dx * o)]; m.quad(q(t0, o0), q(t1, o0), q(t1, o1), q(t0, o1)); };
  const props = [], put = (id, x, y, a = 0, o = {}) => props.push({ id, x, z: -y, y: 0, a, ...o });
  const ringR = (x, y) => Math.hypot(x - C.e, y - C.n);
  for (const s of segs) { const e = Math.min(s.w * .28, 1.6), h = s.w / 2; strip(s.foot ? M.path : M.road, s, -h, h, -e, s.l + e, s.foot ? 0 : .02 + (s.w > 8 ? .03 : 0)); }
  const byRoad = new Map(); for (const s of segs) (byRoad.get(s.r) || byRoad.set(s.r, []).get(s.r)).push(s);
  for (const [r, L] of byRoad) { if (FOOT(r.k)) continue; const w = L[0].w, h = w / 2, big = w >= 9, pop = big || !!H.main?.(r); let run = 0, lampT = 14, side = 1; const poles = [];
    for (const s of L) { const P = (t, o) => [s.a[0] + s.dx * t - s.dy * o, s.a[1] + s.dy * t + s.dx * o], ang = Math.atan2(s.dy, s.dx);
      const far1 = H.lite && !big && H.lite(...s.a) && H.lite(...s.b), N = Math.max(1, Math.round(s.l / (far1 ? 8 : 2))), d = s.l / N; for (let i = 0; i < N; i++) { const t0 = i * d, t1 = t0 + d, tm = t0 + d / 2, k = Math.floor((run + tm) / 2);
        if (pop) { if (k % 5 < 2) strip(M.white, s, -.07, .07, t0, t1, .07); if (w > 10 && k % 5 < 2) for (const o of [-2.8, 2.8]) strip(M.white, s, o - .06, o + .06, t0, t1, .07); }
        for (const q of [-1, 1]) { const [x, y] = P(tm, q * (h + .15)); if (edge(x, y, r, true) < .1) continue; const ring = ringR(x, y) < 215; if (pop || ring) strip(M.yellow, s, q * (h - .32) - .05, q * (h - .32) + .05, t0, t1, .065);
          if (w < 5 && !ring && !pop) continue; const c = pop || ring ? (k % 2 ? (H.main ? 0x9e4a42 : 0xc23a2c) : 0xf0eee6) : 0xb9b5aa, a0 = P(t0, q * h), a1 = P(t1, q * h), b0 = P(t0, q * (h + .22)), b1 = P(t1, q * (h + .22)), z = .16, V = (p, y) => [p[0], y, -p[1]]; M.kerb.tint(c); M.kerb.quad(V(a0, 0), V(a1, 0), V(a1, z), V(a0, z)); M.kerb.quad(V(a0, z), V(a1, z), V(b1, z), V(b0, z)); M.kerb.quad(V(b1, -.3), V(b0, -.3), V(b0, z), V(b1, z));
          if (big) { const c0 = P(t0, q * (h + 2.4)), c1 = P(t1, q * (h + 2.4)); if (edge(...P(tm, q * (h + 1.6)), r, true) > .8) { M.walk.quad(V(b0, z - .01), V(b1, z - .01), V(c1, z - .01), V(c0, z - .01)); M.walk.quad(V(c1, -.3), V(c0, -.3), V(c0, z - .01), V(c1, z - .01)); } } } }
      // เสาไฟ เสาไฟฟ้า
      for (; lampT < run + s.l; lampT += big ? 28 : 34) { const t = lampT - run, o = side * (h + (big ? .8 : 1.1)), [x, y] = P(t, o); if (!inHalf(x, y)) continue; const m = edge(x, y, r, true), rr = ringR(x, y); if (m < .7 || rr < 156) continue; if (big || rr < 215 || w > 5.2 && w < 6) { if (rr < 215 || big && side < 0) put('lamp-post', x, y, ang + (big ? 0 : Math.PI / 2)); else { put(poles.length % 6 === 3 ? 'transformer' : 'power-pole', x, y, ang); poles.push([x, y, ang]); } } if (big) side = -side; }
      run += s.l; }
    for (let i = 0; i < poles.length - 1; i++) { const [a, b] = [poles[i], poles[i + 1]], D = Math.hypot(a[0] - b[0], a[1] - b[1]); if (D > 75) continue; for (const [hh, z, sag, th] of [[11.2, -1.05, .6, .022], [11.2, -.35, .6, .022], [11.2, .35, .6, .022], [11.2, 1.05, .6, .022], [7.6, -.2, .9, .05], [7.35, .1, 1.05, .07], [7.2, .3, 1.2, .045], [6.9, 0, 1.1, .06]]) { let p = null; for (let k = 0; k <= 7; k++) { const t = k / 7, n = a[2] + Math.PI / 2, q = [a[0] + (b[0] - a[0]) * t + Math.cos(n) * z, hh - sag * 4 * t * (1 - t), -(a[1] + (b[1] - a[1]) * t + Math.sin(n) * z)]; if (p) M.wire.beam(p, q, th); p = q; } } } }
  // ทางม้าลายข้ามถนนวงแหวนตรงบันไดใหญ่ และทางแยกหลัก
  { const seen = []; for (const s of segs) if (!s.foot && s.w >= 5 && s.l > 14 && inHalf(...s.a, 10)) { const t = s.l / 2, x = s.a[0] + s.dx * t, y = s.a[1] + s.dy * t; if (seen.some(q => Math.hypot(q[0] - x, q[1] - y) < 95)) continue; if (!(s.w >= 9 || ringR(x, y) < 210)) continue; seen.push([x, y]); for (let o = -s.w / 2 + .4; o < s.w / 2 - .3; o += 1) strip(M.white, s, o, o + .5, t - 1.7, t + 1.7, .072); } }
  const add = (n, mat, name, cast) => { if (!M[n].p.length) return; const m = M[n].mesh(mat, name); m.castShadow = !!cast; m.receiveShadow = true; g.add(m); return m; };
  add('path', skin('paving'), 'paths'); add('road', skin('asphalt'), 'roads'); const line = c => skin('paint', { color: c, streak: 0, foot: 0, macro: .7, vary: 1 }); add('white', line(0xe6e6e0), 'lines'); add('yellow', line(0xe3b23a), 'edge-lines'); add('kerb', skin('paint', { color: 0xffffff, streak: 0, macro: .6, foot: 0, stain: .6 }), 'kerbs', true); add('walk', skin('paving'), 'sidewalks', true); const wr = add('wire', plain(0x151617, { name: 'wire' }), 'wires', true); if (wr) wr.userData.noBake = true;

  // ---------- ตึก ----------
  const list = []; for (const b of osm.buildings) { const cx = b.p.reduce((a, q) => a + q[0], 0) / b.p.length, cy = b.p.reduce((a, q) => a + q[1], 0) / b.p.length; if (ringR(cx, cy) < 150 || H.replaced.includes(b.id)) continue; const { style, floors } = H.classify?.(b, area(b.p)) || classify(b); list.push({ style, floors, p: b.p, seed: b.id % 100000 }); solid.push({ p: b.p, h: buildingHeight(style, floors) }); }
  const around = H.around(osm); g.add(around.group); solid.push(...around.solid);
  // ---------- ต้นไม้ ----------
  const built = (x, y) => H.built(x, y, around);
  // ตารางช่องของสิ่งกีดขวาง ถามว่าจุดนี้อยู่ในตึกไหม
  const cells = new Map(); let filed = 0; const inSolid = (x, y) => { for (; filed < solid.length; filed++) { const b = solid[filed], X = b.p.map(q => q[0]), Y = b.p.map(q => q[1]); for (let i = Math.floor(Math.min(...X) / 30); i <= Math.floor(Math.max(...X) / 30); i++) for (let j = Math.floor(Math.min(...Y) / 30); j <= Math.floor(Math.max(...Y) / 30); j++) { const k = i * 9999 + j; (cells.get(k) || cells.set(k, []).get(k)).push(b); } } return !!cells.get(Math.floor(x / 30) * 9999 + Math.floor(y / 30))?.some(b => inPoly(x, y, b.p)); };
  const clear = (x, y) => !built(x, y) && !inSolid(x, y) && !osm.water.some(p => inPoly(x, y, p)) && !osm.pitch.some(p => inPoly(x, y, p.p));
  const front = (x, y) => H.front ? H.front(x, y) : ringR(x, y) < 225 && Math.abs(Math.atan2(y - C.n, x - C.e) * DEG - 58) < 34; // ลานหน้าบันไดใหญ่ต้องโล่ง
  if (H.more) for (const b of H.more({ segs, edge, clear, inHalf, rnd, area })) { list.push(b); solid.push({ p: b.p, h: buildingHeight(b.style, b.floors) }); }
  // รอบพุ่มใบต้องไม่ทะลุตึก
  const ok = (x, y, r = 2) => ringR(x, y) > 153 && !front(x, y) && edge(x, y) > 1.4 && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => clear(x + a, y + b));
  const trees = [], plant = (id, x, y, s = 1) => trees.push({ id, x, z: -y, y: 0, s, a: rnd() * 6.28 }), far = (x, y, d) => !trees.some(t => Math.hypot(t.x - x, -t.z - y) < d), pick = L => L[Math.floor(rnd() * L.length)];
  const PARK = ['rain-tree', 'rain-tree-young', 'mango', 'padauk', 'golden-shower', 'flame-tree', 'tabebuia', 'bungur', 'black-afara', 'sea-almond', 'padauk', 'rain-tree-young'], ROW = ['black-afara', 'padauk', 'bungur', 'rain-tree-young', 'golden-shower'];
  for (let i = 0; i < (H.tries || 9000) && trees.length < T1; i++) { const [x, y] = any(rnd, 2), w = greens.some(p => inPoly(x, y, p)) || osm.green.some(p => inPoly(x, y, p)) || around.lawns.some(p => inPoly(x, y, p)); if (!w && rnd() > .2) continue; const id = pick(PARK), big = id === 'rain-tree'; if (far(x, y, big ? 11 : 6.5) && ok(x, y, big ? 5 : 3)) plant(id, x, y, .8 + rnd() * .4); }
  // ต้นไม้ริมถนนเป็นแถว ชนิดเดียวกันต่อหนึ่งสาย
  for (const [r, L] of byRoad) { if (FOOT(r.k) || L[0].w < 5) continue; const id = ROW[Math.floor(rnd() * ROW.length)], h = L[0].w / 2; let run = 0, nx = 6; for (const s of L) { for (; nx < run + s.l; nx += 11 + rnd() * 5) for (const q of [-1, 1]) { const o = q * (h + (h > 4 ? 3.4 : 2.4)), t = nx - run, x = s.a[0] + s.dx * t - s.dy * o, y = s.a[1] + s.dy * t + s.dx * o; if (!inHalf(x, y) || trees.length > T2) continue; if (rnd() < .62 && far(x, y, 6) && ok(x, y, 2.2)) plant(id, x, y, .7 + rnd() * .3); } run += s.l; } }
  for (let i = 0; i < (H.tries || 2600) && trees.length < T3; i++) { const [x, y] = any(rnd, 1.77); if (rnd() < .5 ? edge(x, y, null, true) > 6 : false) continue; if (far(x, y, 3) && ok(x, y, 1.2)) plant(pick(['shrub-ixora', 'banana', 'coconut', 'foxtail-palm', 'royal-palm', 'bamboo', 'shrub-ixora', 'ashoka']), x, y, .8 + rnd() * .4); }
  for (const t of around.trees || []) trees.push(t); g.add(forest(trees));
  // ---------- รถและของริมทาง ----------
  const CARS = ['car-sedan', 'car-sedan', 'car-sedan', 'car-pickup', 'car-pickup', 'car-van', 'car-taxi-yg', 'car-taxi-pink', 'motorbike', 'motorbike']; let cars = 0; const parked = [];
  const car = (id, x, y, a, tight) => { if (parked.some(p => Math.hypot(p[0] - x, p[1] - y) < tight)) return; parked.push([x, y]); put(id, x, y, a); cars++; if (id !== 'motorbike') { const c = Math.cos(a), s = Math.sin(a), l = id === 'bus' ? 5.7 : 2.3, w = id === 'bus' ? 1.3 : .95; solid.push({ p: [[-l, -w], [l, -w], [l, w], [-l, w]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), h: 1.5, car: true }); } };
  for (const s of segs) { if (s.foot || s.l < 8) continue; const big = s.w >= 9, step = big ? 17 : 6.4; for (let t = 5; t < s.l - 4; t += step * (.8 + rnd() * .5)) { const x0 = s.a[0] + s.dx * t, y0 = s.a[1] + s.dy * t; if (!inHalf(x0, y0, 10)) continue; const q = rnd() < .5 ? -1 : 1, ang = Math.atan2(s.dy, s.dx);
      if (big) { if (rnd() < .7) { const o = -q * (rnd() < .5 ? 1.5 : 4.1), id = rnd() < .08 ? 'bus' : pick(CARS); car(id, x0 - s.dy * o, y0 + s.dx * o, ang + (q > 0 ? Math.PI : 0), id === 'bus' ? 11 : 6); } }
      else if (rnd() < (ringR(x0, y0) < 230 ? .3 : .42)) { const o = q * (s.w / 2 + 1.3), x = x0 - s.dy * o, y = y0 + s.dx * o; if (ringR(x, y) > 156 && !front(x, y) && edge(x, y, null, true) > .9 && clear(x, y) && far(x, y, 1.4)) car(pick(CARS), x, y, ang, 5.4); } } }
  H.extras?.({ put, edge, clear, car, solid, DEG, rnd, pick, CARS });
  { let k = 0; for (const s of segs) if (!s.foot && s.w > 5.2 && s.l > 20 && k++ % 5 === 0) { const o = s.w / 2 + .9, x = s.a[0] + s.dx * 6 - s.dy * o, y = s.a[1] + s.dy * 6 + s.dx * o; if (inHalf(x, y, 10) && ringR(x, y) > 153 && edge(x, y, s.r, true) > .5 && clear(x, y)) put('road-sign', x, y, Math.atan2(s.dy, s.dx) + Math.PI); } }
  // รั้วเหล็กดำแนวถนนใหญ่ฝั่งศูนย์กีฬา
  if (H.lite) for (const t of list) t.lite ??= H.lite(...t.p[0]); g.add(town(list)); { const cell = new Map(); for (const t of props) { const k = Math.floor(t.x / 170) + '|' + Math.floor(t.z / 170); (cell.get(k) || cell.set(k, []).get(k)).push(t); } for (const L of cell.values()) g.add(scatter(L)); }
  // เมืองไกลๆ นอกขอบเขตข้อมูล: กล่องตึกสุ่มเพื่อให้เส้นขอบฟ้าไม่ว่าง ไม่ใช่ตำแหน่งจริง
  { const L = [], f = new THREE.Object3D(), c = new THREE.Color(), tones = [0xd9d4c8, 0xc9c6bd, 0xb8b5ac, 0xe3ded0, 0x9aa3a8, 0xc4b6a2]; for (let i = 0; i < (H.city?.n || 4600); i++) { const a = rnd() * 6.283, r = (H.far ?? 520) + rnd() ** (H.city ? .62 : 1.5) * (H.city?.spread || 2300), x = (H.cx || 0) + r * Math.cos(a), y = (H.cy || 0) + r * Math.sin(a); if (H.city && !H.city.ok(x, y)) continue; const tall = rnd() < .022 && (!H.city?.tall || H.city.tall(x, y)); L.push([x, y, 9 + rnd() * 16, 9 + rnd() * 22, tall ? 45 + rnd() * 60 : 5 + rnd() ** 2 * 17, Math.round(rnd() * 2) * .8 + .2, tones[Math.floor(rnd() * 6)]]); } L.push(...H.city?.towers || []);
    const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0); const im = new THREE.InstancedMesh(geo, plain(0xffffff, { name: 'far-city', side: THREE.FrontSide }), L.length); im.material.customProgramCacheKey = () => 'real-city'; const base = im.material.onBeforeCompile; im.material.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif ( abs( vWN.y ) < .5 ) { vec2 w = vec2( abs( vWN.x ) > abs( vWN.z ) ? vWP.z : vWP.x, vWP.y ); vec2 f = fract( w / vec2( 3.4, 3.2 ) ); float k = step( .2, f.x ) * step( f.x, .8 ) * step( .35, f.y ) * step( f.y, .85 ); float d = clamp( 1. - max( fwidth( w.x ), fwidth( w.y ) ) * .35, 0., 1. ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .09, .11, .13 ), mix( .3, k * .85, d ) ); if ( uNight > 0. ) nGlow = mix( vec3( .05, .038, .026 ) * ( 1. + 2.4 * smoothstep( 34., 70., vWP.y ) ), nRoom( floor( w / vec2( 3.4, 3.2 ) ) + floor( vWN.xz * 9. ), .36 ) * k * .8, d ); } else diffuseColor.rgb *= .8;'); };
    L.forEach(([x, y, w, d, h, a, t], i) => { f.position.set(x, -.4, -y); f.rotation.y = a; f.scale.set(w, h, d); f.updateMatrix(); im.setMatrixAt(i, f.matrix); im.setColorAt(i, c.set(t)); }); im.name = 'far-city'; im.userData.noBake = true; im.computeBoundingSphere(); g.add(im);
    const T = []; for (let i = 0; i < (H.city?.trees || 1700); i++) { const a = rnd() * 6.283, r = (H.far ?? 520) - 50 + rnd() ** (H.city ? .62 : 1.5) * (H.city?.spread || 1700), x = (H.cx || 0) + r * Math.cos(a), y = (H.cy || 0) + r * Math.sin(a); if (H.city && !H.city.ok(x, y)) continue; T.push([x, y, 4 + rnd() * 6, rnd()]); } const tree = n => { const ig = new THREE.IcosahedronGeometry(1, n), p = ig.attributes.position; for (let i = 0; i < p.count; i++) { const k = .82 + .3 * Math.abs(Math.sin(p.getX(i) * 7 + p.getY(i) * 5) * Math.cos(p.getZ(i) * 6)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } ig.computeVertexNormals(); return ig; }, near = tree(1), far = tree(0);
    // แบ่งเป็นช่อง 900 ม. เพื่อข้ามช่องที่อยู่นอกจอ ช่องไกลใช้พุ่มที่หยาบกว่า
    const mat = plain(0xffffff, { name: 'far-trees', side: THREE.FrontSide, roughness: 1 }), cell = new Map(); for (const t of T) { const k = Math.floor(t[0] / 900) + '|' + Math.floor(t[1] / 900); (cell.get(k) || cell.set(k, []).get(k)).push(t); } for (const Q of cell.values()) { const [x0, y0] = Q[0], tm = new THREE.InstancedMesh(Math.hypot(x0 - (H.cx || 0), y0 - (H.cy || 0)) > (H.far ?? 520) + 700 ? far : near, mat, Q.length); Q.forEach(([x, y, s, k], i) => { f.position.set(x, s * .75, -y); f.rotation.y = k * 6; f.scale.setScalar(s); f.updateMatrix(); tm.setMatrixAt(i, f.matrix); tm.setColorAt(i, c.setHSL(.25 + k * .06, .34, .15 + k * .09)); }); tm.name = 'far-trees'; tm.userData.noBake = true; tm.computeBoundingSphere(); g.add(tm); } }
  g.userData = { solid, wet: H.wet, night: around.night, counts: { trees: trees.length, props: props.length, cars, buildings: list.length } }; return g;
}
