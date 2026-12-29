// กฎเฉพาะของย่านแม่น้ำเจ้าพระยา: แม่น้ำต่ำกว่าตลิ่ง เขื่อนริมน้ำ เมืองสองฝั่ง สะพานอื่น เรือ วัดและวังที่เป็นฉากหลัง
// ใกล้สามสถานที่หลักใช้ตึกละเอียดจากคลัง ไกลออกไปใช้ตึกแบบเบารวมเป็นผืนเดียว   ความสูงตึกที่ไม่มีข้อมูลเป็นค่าประมาณตามขนาดผัง
import * as THREE from 'three';
import osm0 from '../../data/chao-phraya.osm.json';
import { unpack } from '../osm-pack.js';
import { SPEC as WAT } from './wat-arun/spec.js';
import { SPEC as R8 } from './rama8-bridge/spec.js';
import { SPEC as ICON } from './iconsiam/spec.js';
import { SPEC as SL } from './sanam-luang/spec.js';
import { SPEC as GP } from './grand-palace/spec.js';
import { SPEC as GM } from './golden-mount/spec.js';
import { SPEC as LP } from './loha-prasat/spec.js';
import { SPEC as SU } from './wat-suthat/spec.js';
import { SPEC as PO } from './wat-pho/spec.js';
import { SPEC as MH } from './wat-mahathat/spec.js';
import { SPEC as RK } from './wat-rakhang/spec.js';
import { SPEC as KL } from './wat-kalayanamit/spec.js';
import { SPEC as YW } from './yaowarat/spec.js';
import { SPEC as DM } from './democracy-monument/spec.js';
import { skin } from '3d-engine/assets/skins.js';
import { kit } from '3d-engine/kit.js';
import { Builder } from '3d-engine/struct.js';
import { thaTien, inLane } from './tha-tien.js';
import { THAI, BODY, COB, loft, thaiRoof, trident, mondop } from './river-parts.js';
import { inPoly, mid, area, local, world, wetGrid, LEVEL, lightTown, turned, riverWater, cityGround, banks, spanner, pontoon, fleet, bankLamps, matchTall } from './river-town.js';
export const OSM = unpack(osm0); export const RIVER = OSM.water[0];
const LL = (la, lo) => [(lo - OSM.origin.lon) * 111320 * Math.cos(OSM.origin.lat * Math.PI / 180), (la - OSM.origin.lat) * 110574];
const uvW = local(WAT), uvR = local(R8), uvI = local(ICON), wW = world(WAT), wR = world(R8), wI = world(ICON);
// เขตของสามสถานที่ (แกนอาคาร): ตึกจาก OSM ในเขตนี้มีโมเดลแทนแล้ว
const inWat = (x, y) => { const [u, v] = uvW(x, y); return u > -98 && u < 100 && v > -36 && v < 125 && !(u > 38 && u < 70 && v < -24); }, inR8 = (x, y) => { const [u, v] = uvR(x, y); return Math.abs(v) < 21 && u > -330 && u < 470 || Math.hypot(u, v) < 34; }, inIcon = (x, y) => ICON.site.some(p => inPoly(...uvI(x, y), p));
// สนามหลวงกับวัดพระแก้ว และราชดำเนินกลางช่วงอนุสาวรีย์: เขตที่โมเดลของสถานที่ปูพื้นเองแล้ว (inX) กับตึกที่โมเดลปั้นแทน (ownX)
const uvS = local(SL), uvD = local(DM), inRing = (u, v) => { const R = SL.ring, y = v < R.s ? (R.s - v) / R.ry : v > R.n ? (v - R.n) / R.ry : 0; return ((u - R.u) / R.half) ** 2 + y * y < 1; }, inBox = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
const inSanam = (x, y) => { const [u, v] = uvS(x, y); return inRing(u, v); }, ownSanam = inSanam;
// พระบรมมหาราชวัง: เขตที่โมเดลปั้นเองคือชั้นนอก ชั้นกลาง และสวนศิวาลัย ชั้นในใช้หลังคาไทยแบบเบาจากผัง OSM
const uvP = local(GP), WALL = [...GP.wall.pts, ...GP.wall.west.slice(0, 1), ...GP.wall.east.slice().reverse()], inWall = (x, y) => inPoly(...uvP(x, y), WALL), inPalace = (x, y) => { const [u, v] = uvP(x, y); return (v > -208 || u > 2 && v > -300) && inPoly(u, v, WALL); };
const inDemo = (x, y) => { const [u, v] = uvD(x, y); return Math.hypot(u, v) < 49 || Math.abs(u) < DM.avenue.u && Math.abs(v) < DM.avenue.walk; }, BLOCKS = new Set([3557, 3568, 3578, 3587, 3584, 3597, 3624, 3647]), ownDemo = (x, y, id) => { const [u, v] = uvD(x, y); return Math.hypot(u, v) < 48 || BLOCKS.has(id); };
// วัดรอบเกาะรัตนโกสินทร์: รูปขอบเขตที่โมเดลปูพื้นและปั้นอาคารเองแล้ว (แกนของแต่ละวัด)
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], disc = r => Array.from({ length: 24 }, (_, i) => [r * Math.cos(i * .2618), r * Math.sin(i * .2618)]);
const WATS = [[GM, disc(58), rect(92, 124, -53, 1), rect(138, 206, -52, 0)], [LP, LP.yard], [SU, SU.wall.pts, SU.plaza], [PO, PO.wall.pts], [MH, MH.court], [RK, RK.yard], [KL, KL.yard, KL.front]].map(([q, ...P]) => ({ c: q.center, uv: local(q), P, r: Math.max(...P.flat().map(p => Math.hypot(...p))) + 2 }));
const inTemple = (x, y) => WATS.some(w => Math.hypot(x - w.c.e, y - w.c.n) < w.r && w.P.some(p => inPoly(...w.uv(x, y), p)));
// เยาวราช: ถนนกับทางเท้าและตึกแถวสองฝั่งมีโมเดลแทนแล้ว  offYao = [ห่างจากกลางถนน, ระยะตามถนน]
const uvY = local(YW), offYao = (x, y) => { const [u, v] = uvY(x, y); if (Math.abs(u) > 520 || Math.abs(v) > 130) return [1e9, 0]; let m = 1e9, s = 0, d = 0; for (let i = 0; i < YW.line.length - 1; i++) { const [a, b] = YW.line[i], [c, e] = YW.line[i + 1], l = Math.hypot(c - a, e - b), t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (e - b)) / l / l)), q = Math.hypot(u - a - (c - a) * t, v - b - (e - b) * t); if (q < m) { m = q; s = d + l * t; } d += l; } return [m, s]; };
const onYao = (x, y) => offYao(x, y)[0] < YW.road.half + YW.road.walk + .4, ownYao = b => { const c = mid(b.p), [m, s] = offYao(...c), K = YW.road.half + YW.road.walk; return s > YW.detail[0] + 6 && s < YW.detail[1] + 4 && (m < K + YW.shop.depth * .8 || b.p.some(q => offYao(...q)[0] < K + 5)) || b.p.some(q => offYao(...q)[0] < K - .5) || m < K + 2; };
const NEAR = [[WAT.center, 235], [R8.center, 230], [ICON.center, 250], [SL.center, 250], [GP.center, 240], [DM.center, 230]], zone = (x, y, k = 1, m = 0) => NEAR.some(([c, r]) => Math.hypot(x - c.e, y - c.n) < r * k - m);
const wet = wetGrid(RIVER, -1700, -3300);
const cover = (x, y) => OSM.cover.some(([a, b, c, d]) => x > a && x < b && y > c && y < d);
// วังและวัดฉากหลัง: หลังคาไทย [ตะวันตก, ตะวันออก, ใต้, เหนือ]
const box = (a, b) => { const p = LL(...a), q = LL(...b); return [p[0], q[0], p[1], q[1]]; }, TEMPLES = [box([13.7486, 100.4896], [13.7521, 100.4934]), box([13.7452, 100.4908], [13.7478, 100.4946]), box([13.7519, 100.4845], [13.7533, 100.4862]), box([13.7388, 100.4900], [13.7403, 100.4919]), box([13.7553, 100.4893], [13.7560, 100.4915])], kuti = (x, y) => Math.hypot(x - WAT.center.e + 30, y - WAT.center.n) < 250, thai = (x, y) => TEMPLES.some(([a, b, c, d]) => x > a && x < b && y > c && y < d);
// ตึกสูงที่รู้ความสูง [ละติจูด, ลองจิจูด, สูง ม., สี]
const TALL = [[13.72872, 100.51098, 123, 0xe9e6de, 'hilton'], [13.72922, 100.51385, 101, 0xe4ddcf], [13.7263, 100.5150, 132, 0x7fa9a6], [13.7228, 100.5112, 152, 0x93a5a8], [13.7216, 100.5141, 96, 0xe8dfcf], [13.7238, 100.5144, 62, 0xe9e4d8], [13.7580, 100.4858, 78, 0xe6e8e6], [13.7566, 100.4853, 52, 0xdfe4e6], [13.7728, 100.4940, 62, 0xe9e7e0]];
const HI = matchTall(TALL, OSM.buildings, LL);
const gone = [], light = []; for (const b of OSM.buildings) { const [x, y] = mid(b.p); if (inWat(x, y) || inR8(x, y) || inIcon(x, y) || inLane(x, y) || ownSanam(x, y) || inPalace(x, y) || inTemple(x, y) || b.p.filter(q => inTemple(...q)).length >= b.p.length * .4 || ownDemo(x, y, b.id) || ownYao(b)) gone.push(b); else if (HI.has(b.id) || thai(x, y) || kuti(x, y) || !zone(x, y)) light.push(b); }
const HIDE = new Set([...gone, ...light].map(b => b.id));

// ยอดเจดีย์และอาคารเด่นริมน้ำ ทรงย่อ ตำแหน่งจากแผนที่ ความสูงจากข้อมูลทั่วไป (ประมาณ)
function landmarks(b, solid) {
  const chedi = (la, lo, h, r, m, S = COB) => { const [x, y] = LL(la, lo); loft(b, m, S, [[r, 0], [r, h * .08], [r * .9, h * .1], [r * .86, h * .18], [r * .78, h * .2], [r * .74, h * .27], [r * .8, h * .29], [r * .7, h * .38], [r * .46, h * .5], [r * .3, h * .55], [r * .32, h * .56], [r * .3, h * .6], [r * .2, h * .64], [r * .1, h * .82], [.04, h]], x, y); solid.push({ p: [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], h: h * .3 }); };
  chedi(13.7380, 100.49905, 60, 14, 'white'); // วัดประยุรวงศาวาส
  { const [x, y] = LL(13.73885, 100.49385); b.box('tileY', x - 8, x + 8, y - 14, y + 14, 0, 10); loft(b, 'tileR', COB, [[5.2, 12], [5, 14], [3.8, 17], [1.6, 19], [1.4, 21], [.1, 23]], x, y + 9); b.box('white', x - 5, x + 5, y + 4, y + 14, 10, 12); } // โบสถ์ซางตาครู้ส
  void trident;
}
// ---------- พื้น แม่น้ำ เขื่อน ----------
function ground({ lawn, dirt, pave }) { const g = new THREE.Group(); g.name = 'river-ground'; this.root = g; void lawn; const V = p => new THREE.Vector2(p[0], p[1]);
  const land = new THREE.Shape(Array.from({ length: 72 }, (_, i) => new THREE.Vector2(Math.cos(i / 72 * 6.2832) * 12000, Math.sin(i / 72 * 6.2832) * 12000))); land.holes.push(new THREE.Path(RIVER.map(V))); const flat = (s, y, m, n) => { const q = new THREE.Mesh(new THREE.ShapeGeometry(s), m); q.rotation.x = -Math.PI / 2; q.position.y = y; q.receiveShadow = true; q.name = n; g.add(q); return q; };
  flat(land, -.3, cityGround(), 'land'); flat(new THREE.Shape(RIVER.map(V)), LEVEL, riverWater(), 'river'); for (const p of OSM.plaza) if (!inIcon(...mid(p))) flat(new THREE.Shape(p.map(V)), -.17, pave, 'plaza'); void dirt;
  banks(g, RIVER, (x, y) => { const [u, v] = uvW(x, y); return u > 30 && u < 104 && v > -34 && v < 164 || inIcon(x, y); }); }
// ---------- สะพานอื่น รถไฟฟ้าสายสีทอง ท่าเรือ ----------
function works(g, solid) {
  const { M, m, add } = kit({ conc: [0xb8b3a7, {}, 'concrete', { streak: .6 }], deck: [0x5d6063, {}, 'asphalt'], line: [0xe6e6e0], steel: [0x5f7f6a, { roughness: .5 }], pale: [0xd9d6cc, {}, 'paint'], rail: [0x8f999c], roof: [0xb7bcc0, {}, 'sheet'], pont: [0x5a4a40], wood: [0x7a5a3e], blue: [0x35608c], gold: [0xc99a3c] }); void M; const b = new Builder(m, null);
  const span = spanner(b);
  span([-1012, 1772], [-806, 1482], 26, 11.5, { piers: [.28, .72], ramp: 230 }); // สะพานสมเด็จพระปิ่นเกล้า
  span([-176, -817], [-246, -1012], 16.5, 8.5, { piers: [.34, .66], arch: true, ramp: 120, camber: .3 }); for (const [a, c] of [[[-57, -852], [-190, -1026]], [[-35, -864], [-166, -1038]]]) span(a, c, 13, 10.5, { piers: [.25, .75], ramp: 170 }); // สะพานพุทธ สะพานพระปกเกล้า
  // รถไฟฟ้าสายสีทองเลียบถนนเจริญนคร สถานีเจริญนครหน้าไอคอนสยาม
  { const L = [[786, -1846], [868, -1876], [955, -1909], [985, -1945], [1000, -2090], [1012, -2190], [1022, -2330], [1031, -2420], [1037, -2560], [1030, -2700], [1016, -2880], [1012, -3000], [1008, -3140]], z = 12; let left = 12; for (let i = 0; i < L.length - 1; i++) { const [p, q] = [L[i], L[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, y = (q[1] - p[1]) / l, W = (d, s, h) => [p[0] + x * d - y * s, p[1] + y * d + x * s, h]; b.beam('conc', W(-.5, 0, z - .9), W(l + .5, 0, z - .9), 4.4, 1.5); b.beam('conc', W(-.5, 0, z - .15), W(l + .5, 0, z - .15), 8.6, .35); for (const s of [-1, 1]) b.beam('conc', W(-.5, s * 4.2, z + .45), W(l + .5, s * 4.2, z + .45), .22, 1); for (; left < l; left += 30) { b.beam('conc', W(left, 0, -.3), W(left, 0, z - 2.4), 1.9); b.beam('conc', W(left, -2.6, z - 2), W(left, 2.6, z - 2), 1.8, 1); solid.push({ p: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => W(left + s, t, 0).slice(0, 2)), h: 9 }); } left -= l; }
    const c = [1023.5, -2345], a = Math.atan2(-90, 9), u = [Math.cos(a), Math.sin(a)], B = turned(b, { c, u, v: [-u[1], u[0]] }); B.box('conc', -37, 37, -9, 9, 5.4, 6.4); B.box('conc', -37, 37, -9.6, 9.6, z - .5, z + .3); for (const s of [-1, 1]) { B.box('pale', -37, 37, s > 0 ? 9.3 : -9.6, s > 0 ? 9.6 : -9.3, z + .3, z + 1.4); for (let k = -36; k <= 36; k += 8) { B.beam('pale', [k, s * 9, z], [k, s * 7.4, z + 5.4], .3); B.beam('pale', [k, s * 7.4, z + 5.4], [k, 0, z + 6.6], .3); } B.q('roof', [-39, s * 9.6, z + 4.9], [39, s * 9.6, z + 4.9], [39, 0, z + 6.9], [-39, 0, z + 6.9]); } for (let k = -30; k <= 30; k += 20) for (const s of [-7.4, 7.4]) B.beam('conc', [k, s, -.3], [k, s, 5.6], 1.5); B.box('gold', -14, 14, -9.72, -9.62, 7, 9.2); B.box('blue', -14, 14, 9.62, 9.72, 7, 9.2); }
  // ท่าเรือโป๊ะลอยหลังคาสีต่างๆ ตามตำแหน่งท่าจริง
  for (const [la, lo] of [[13.7461, 100.4902], [13.7527, 100.4882], [13.7553, 100.4880], [13.7568, 100.4872], [13.7627, 100.4934], [13.7525, 100.4867], [13.7414, 100.4958], [13.7391, 100.5017], [13.7384, 100.5067], [13.7306, 100.5131], [13.7291, 100.5127], [13.7235, 100.5139], [13.7212, 100.5130], [13.7300, 100.5114], [13.7710, 100.4999]]) pontoon(b, ...LL(la, lo), RIVER, wet);
  add(g);
}
const BOATS = [[125, -2, 'ferry'], [140, 38, 'longtail'], [158, -30, 'longtail'], [150, 95, 'express']].map(([u, v, id]) => [...wW(u, v), WAT.tiltDeg * Math.PI / 180 + Math.PI / 2, id]);
function around() { const g = new THREE.Group(), solid = [], trees = []; g.name = 'chao-phraya-around'; g.add(CTX.root); lightTown(g, solid, { light, HI, kuti, thai, more: landmarks }); works(g, solid); const night = fleet(g, { cover: OSM.cover, wet, clear: (x, y) => Math.abs(uvR(x, y)[1]) > 24, fixed: BOATS }), lane = thaTien(g, solid); night.water.push(...lane.water); Object.assign(night, { lights: lane.lights, spots: lane.spots }); this.lane = lane.put;
  let n = 0; const tree = (W, id, u, v, s = 1) => { const [x, y] = W(u, v); trees.push({ id, x, z: -y, y: 0, s, a: n++ * 1.7 }); };
  for (const [u, v, id, s] of WAT_TREES) tree(wW, id, u, v, s); for (const [u, v, id, s] of R8.trees) tree(wR, id, u, v, s); for (const [u, v, id, s] of ICON.trees) tree(wI, id, u, v, s);
  return { group: g, night, solid, trees, lawns: OSM.green, avoid: [] }; }
const WAT_TREES = [[69, 20, 'padauk', .8], [44, 50, 'rain-tree-young', .9], [52, 62, 'golden-shower', .9], [47, 76, 'padauk', 1], [54, 88, 'rain-tree', .55], [44, 104, 'rain-tree-young', 1], [30, 104, 'mango', 1], [18, 92, 'padauk', .9], [12, 70, 'rain-tree-young', 1], [24, 50, 'bungur', .9], [-20, 48, 'bodhi', .5], [-22, 78, 'mango', .9], [66, -18, 'mango', .9], [74, -14, 'padauk', .8], [82, -30, 'rain-tree-young', .9], [38, -22, 'golden-shower', .8], [66, 92, 'golden-shower', .7], [70, 58, 'coconut', .8], [79, 24, 'rain-tree-young', .75], [72, 36, 'shrub-ixora', 1], [60, 44, 'shrub-ixora', 1], [86, 2, 'shrub-ixora', 1], [88, -8, 'shrub-ixora', 1.1], [-38, 28, 'padauk', .8], [-40, -10, 'mango', .8]];
export const CTX = {
  name: 'chao-phraya', land: true, level: LEVEL, isWet: (x, y) => wet(x, y), half: 3300, cx: 0, cy: 0, near: 3000, far: 0, wet: RIVER, hot: gone.filter(b => !inLane(...mid(b.p))).map(b => b.id), replaced: { includes: id => HIDE.has(id) || id >= 9e8 && false }, around, ground,
  inside: (x, y, m = 0) => zone(x, y, 1.25, m), front: () => false, built: (x, y) => wet(x, y) || inWat(x, y) || inR8(x, y) || inIcon(x, y) || inLane(x, y) || inSanam(x, y) || inPalace(x, y) || inTemple(x, y) || inDemo(x, y) || onYao(x, y), cut: (x, y) => inWat(x, y) || inIcon(x, y) || inLane(x, y) || inSanam(x, y) || inWall(x, y) || inTemple(x, y) || inDemo(x, y) || onYao(x, y) || wet(x, y), extras({ put }) { for (const q of this.lane) put(...q);
    bankLamps(RIVER, put, (x, y) => !inWat(x, y) && !inR8(x, y) && !inIcon(x, y) && !inLane(x, y)); },
  spot: r => { const near = r() < .4, z = OSM.cover[Math.floor(r() * OSM.cover.length)]; if (near) { const [c, R] = NEAR[Math.floor(r() * NEAR.length)], a = r() * 6.283, d = Math.sqrt(r()) * R * 1.3; return [c.e + Math.cos(a) * d, c.n + Math.sin(a) * d]; } return [z[0] + r() * (z[1] - z[0]), z[2] + r() * (z[3] - z[2])]; }, trees: [700, 950, 1250], tries: 16000,
  city: { n: 22000, trees: 5000, spread: 5600, tall: (x, y) => Math.hypot(x - WAT.center.e, y - WAT.center.n) > 1700 && x > -1500 || Math.hypot(x, y) > 3200, ok: (x, y) => !cover(x, y) && ![[0, 0], [42, 0], [-42, 0], [0, 42], [0, -42]].some(([a, b]) => inPoly(x + a, y + b, RIVER) || inTemple(x + a * .4, y + b * .4)) },
  lite: (x, y) => !zone(x, y, .72), main: r => r.k === 'secondary' || r.k === 'primary', classify: (b, a) => { const r = (b.id % 97) / 97, [x, y] = mid(b.p); if (a >= 95 && Math.hypot(x - WAT.center.e, y - WAT.center.n) < 300) return a < 420 ? { style: 'shophouse', floors: 2 + Math.floor(r * 2) } : { style: 'university', floors: 2 + Math.floor(r * 2) }; return a < 95 ? { style: 'house', floors: 2 } : a < 520 ? { style: 'shophouse', floors: 3 + Math.floor(r * 2.5) } : a < 1500 ? { style: 'apartment', floors: 4 + Math.floor(r * 3) } : { style: 'university', floors: 4 }; },
};
