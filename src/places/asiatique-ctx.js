// กฎเฉพาะของย่านเอเชียทีค: คุ้งแม่น้ำเจ้าพระยาช่วงถนนตก ย่านเจริญกรุง 72 ถึง 80 และฝั่งธนบุรี
// ตึกรอบโครงการใช้แบบละเอียดจากคลัง ไกลออกไปใช้ตึกแบบเบา ช่องที่แผนที่ยังไม่มีผังตึกเติมด้วยเมืองสุ่ม (ไม่ใช่ตำแหน่งจริง)
import * as THREE from 'three';
import osm0 from '../../data/asiatique.osm.json';
import { unpack } from '../osm-pack.js';
import { SPEC as S } from './asiatique/spec.js';
import { kit } from '3d-engine/kit.js';
import { Builder } from '3d-engine/struct.js';
import { THAI } from './river-parts.js';
import { inPoly, mid, local, world, wetGrid, LEVEL, lightTown, riverWater, cityGround, banks, spanner, pontoon, fleet, bankLamps, matchTall } from './river-town.js';
export const OSM = unpack(osm0); export const RIVER = OSM.water[0];
const LL = (la, lo) => [(lo - OSM.origin.lon) * 111320 * Math.cos(OSM.origin.lat * Math.PI / 180), (la - OSM.origin.lat) * 110574], uv = local(S), W = world(S), SITE = [...S.bank, ...S.back].map(p => W(...p));
const wet = wetGrid(RIVER, -3700, -4400), inSite = (x, y) => inPoly(x, y, SITE), near = (x, y, k = 1, m = 0) => Math.hypot(x - S.center.e, y - S.center.n) < 330 * k - m;
const cover = (x, y) => OSM.cover.some(([a, b, c, d]) => x > a && x < b && y > c && y < d), FULL = new Set(OSM.full.map(([i, j]) => i * 999 + j));
// ช่อง 24 ม. ที่มีถนนหรือตึกจากแผนที่ ไม่เติมเมืองสุ่มทับ
const BUSY = new Set(), mark = (x, y) => BUSY.add(Math.floor(x / 24) * 9999 + Math.floor(y / 24)); for (const b of OSM.buildings) for (const p of b.p) for (const [a, c] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) mark(p[0] + a, p[1] + c); for (const r of OSM.roads) for (let i = 0; i < r.p.length - 1; i++) { const [a, b] = [r.p[i], r.p[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8); for (let k = 0; k <= n; k++) for (const [e, f] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) mark(a[0] + (b[0] - a[0]) * k / n + e, a[1] + (b[1] - a[1]) * k / n + f); }
const PARKS = [...OSM.green, ...OSM.parking.map(p => p.p), ...OSM.pitch.map(p => p.p)], free = (x, y) => !BUSY.has(Math.floor(x / 24) * 9999 + Math.floor(y / 24)) && !FULL.has(Math.floor(x / 80) * 999 + Math.floor(y / 80)) && !PARKS.some(p => inPoly(x, y, p));
// ตึกสูงริมน้ำ [ละติจูด, ลองจิจูด, สูง ม. (ประมาณจากจำนวนชั้นและภาพ), สี]
const TALL = [[13.70655, 100.50602, 190, 0x8d9499], [13.70786, 100.50602, 118, 0xe6e2d8], [13.7105, 100.50108, 170, 0xe9e6de], [13.70944, 100.50155, 170, 0xe9e6de], [13.7105, 100.5058, 40, 0xdcd5c6], [13.70253, 100.49986, 34, 0xe8dfd0], [13.7074, 100.4964, 96, 0xe8e2d4], [13.7027, 100.4935, 42, 0xe2d8c4], [13.7114, 100.5081, 44, 0xe4dccb]];
const HI = matchTall(TALL, OSM.buildings, LL), gone = [], light = []; for (const b of OSM.buildings) { const [x, y] = mid(b.p); if (inSite(x, y)) gone.push(b); else if (HI.has(b.id) || !near(x, y)) light.push(b); }
const HIDE = new Set([...gone, ...light].map(b => b.id));

function works(g) { const { m, add } = kit({ conc: [0xb8b3a7, {}, 'concrete', { streak: .6 }], deck: [0x5d6063, {}, 'asphalt'], line: [0xe6e6e0], steel: [0x5f7f6a, { roughness: .5 }], rail: [0x8f999c], roof: [0xb7bcc0, {}, 'sheet'], pont: [0x5a4a40], blue: [0x35608c] }), b = new Builder(m, null), span = spanner(b);
  span([-1330, -222], [-1075, -362], 23, 34, { piers: [.2, .8], ramp: 420, camber: 3 }); span([-1352, -262], [-1112, -400], 17, 9, { piers: [.3, .7], arch: true, ramp: 150, camber: .4 }); span([872, 1748], [1136, 1690], 34, 13, { piers: [.25, .75], ramp: 260 }); // พระราม 3, สะพานกรุงเทพ, สะพานสมเด็จพระเจ้าตากสิน
  for (const [la, lo] of [[13.7086, 100.5049], [13.7119, 100.5076], [13.7051, 100.4962], [13.7009, 100.4934]]) pontoon(b, ...LL(la, lo), RIVER, wet); add(g); void THAI; }
function ground({ pave }) { const g = new THREE.Group(); g.name = 'river-ground'; this.root = g; const V = p => new THREE.Vector2(p[0], p[1]), land = new THREE.Shape(Array.from({ length: 72 }, (_, i) => new THREE.Vector2(Math.cos(i / 72 * 6.2832) * 12000, Math.sin(i / 72 * 6.2832) * 12000))); land.holes.push(new THREE.Path(RIVER.map(V)));
  const flat = (s, y, m, n) => { const q = new THREE.Mesh(new THREE.ShapeGeometry(s), m); q.rotation.x = -Math.PI / 2; q.position.y = y; q.receiveShadow = true; q.name = n; g.add(q); }; flat(land, -.3, cityGround(), 'land'); flat(new THREE.Shape(RIVER.map(V)), LEVEL, riverWater(), 'river'); for (const p of OSM.plaza) if (!inSite(...mid(p))) flat(new THREE.Shape(p.map(V)), -.17, pave, 'plaza');
  banks(g, RIVER, (x, y) => { const [u, v] = uv(x, y); return u > -186 && u < 190 && v > 40 && v < 100; }); }
function around() { const g = new THREE.Group(), solid = [], trees = []; g.name = 'asiatique-around'; g.add(CTX.root); lightTown(g, solid, { light, HI }); works(g); let n = 0; for (const [u, v, id, s] of S.trees) { const [x, y] = W(u, v); trees.push({ id, x, z: -y, y: 0, s, a: n++ * 1.7 }); }
  const clear = (x, y) => { const [u, v] = uv(x, y); return !(u > -130 && u < 125 && v > 0 && v < 118); }, at = (u, v, a, id) => [...W(u, v), (S.tiltDeg + a) * Math.PI / 180, id], night = fleet(g, { cover: OSM.cover, wet, clear, n: 46, fixed: [at(30, 140, 0, 'tour'), at(-70, 170, 180, 'tour'), at(-30, 112, 4, 'longtail'), at(110, 118, 180, 'ferry'), at(150, 180, 0, 'express')] });
  return { group: g, night, solid, trees, lawns: OSM.green, avoid: [] }; }
export const CTX = {
  name: 'asiatique', land: true, level: LEVEL, isWet: (x, y) => wet(x, y), half: 1400, cx: 0, cy: 0, near: 3000, far: 0, wet: RIVER, hot: gone.map(b => b.id), replaced: { includes: id => HIDE.has(id) }, around, ground,
  inside: (x, y, m = 0) => near(x, y, 1.3, m), front: () => false, built: (x, y) => wet(x, y) || inSite(x, y), cut: (x, y) => inSite(x, y) || wet(x, y), extras({ put }) { bankLamps(RIVER, put, (x, y) => !inSite(x, y), 1700); },
  spot: r => { if (r() < .4) { const a = r() * 6.283, d = Math.sqrt(r()) * 430; return [S.center.e + Math.cos(a) * d, S.center.n + Math.sin(a) * d]; } const z = OSM.cover[Math.floor(r() * OSM.cover.length)]; return [z[0] + r() * (z[1] - z[0]), z[2] + r() * (z[3] - z[2])]; }, trees: [420, 620, 820], tries: 12000,
  city: { n: 26000, trees: 5200, spread: 5200, tall: (x, y) => Math.hypot(x, y) > 1500, ok: (x, y) => (!cover(x, y) || free(x, y)) && !near(x, y, .8) && ![[0, 0], [36, 0], [-36, 0], [0, 36], [0, -36]].some(([a, b]) => inPoly(x + a, y + b, RIVER)) },
  width: r => r.k === 'primary' ? 13 : r.k === 'secondary' ? 14 : 0, lite: (x, y) => !near(x, y, .72), main: r => r.k !== 'residential', classify: (b, a) => { const r = (b.id % 97) / 97; return a < 95 ? { style: 'house', floors: 2 } : a < 420 ? { style: 'shophouse', floors: 2 + Math.floor(r * 2.5) } : a < 1500 ? { style: 'apartment', floors: 4 + Math.floor(r * 3) } : { style: 'hall', floors: 2 }; },
};
