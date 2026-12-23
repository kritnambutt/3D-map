// ผังตึกและถนนของย่านจาก OpenStreetMap
// 1) พิมพ์คำสั่งค้น:  node tools/osm-area.mjs --query --lat 13.7437 --lon 100.4889 --radius 450
// 2) แปลงผลดิบ:     node tools/osm-area.mjs <ไฟล์ดิบ> <ย่าน> --lat .. --lon ..
import fs from 'node:fs'; import { args, die, toLocal } from './place-lib.mjs';
const { _: [raw, area], lat, lon, radius = 450, query, force } = args();
if (!isFinite(lat) || !isFinite(lon)) die('ต้องมี --lat และ --lon');
if (query) { const a = `(around:${radius},${lat},${lon})`; console.log(`[out:json][timeout:60];(way[building]${a};relation[building]${a};way[highway]${a};way[natural=water]${a};way[leisure]${a};way[landuse]${a};);out tags geom;relation[natural=water]${a};out tags;`); process.exit(); }
if (!raw || !area) die('ใช้: node tools/osm-area.mjs <ไฟล์ดิบ> <ย่าน> --lat .. --lon ..');
const out = `data/${area}.osm.json`; if (fs.existsSync(out) && !force) die(`มี ${out} อยู่แล้ว สถานที่อื่นอาจใช้อยู่ จึงไม่ทับ`);
// ผลจากเบราว์เซอร์อาจมีข้อความอื่นห่อหน้าหลัง หรือถูกห่อเป็นสตริง
let t = fs.readFileSync(raw, 'utf8'); if (/^\s*"/.test(t)) { const m = t.match(/^\s*("(?:[^"\\]|\\.)*")/s); if (m) t = JSON.parse(m[1]); }
const i = t.indexOf('{'); if (i < 0 || /^\s*<|<html/i.test(t.slice(0, 400))) die('ไฟล์นี้ไม่ใช่ JSON ของ Overpass น่าจะเป็นหน้าแจ้งข้อผิดพลาด ให้ดึงใหม่');
let d = 0, q = false, j = i; for (; j < t.length; j++) { const c = t[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
let els; try { els = JSON.parse(t.slice(i, j + 1)).elements; } catch { die('JSON ขาดตอน อ่านผลจากเบราว์เซอร์มาไม่ครบ'); } if (!els?.length) die('ไม่มีข้อมูลในผลลัพธ์');
const nodes = new Map(els.filter(e => e.type === 'node').map(e => [e.id, e])); for (const e of els) if (!e.geometry && e.nodes) e.geometry = e.nodes.map(i => nodes.get(i)).filter(Boolean); // ผลจาก api.openstreetmap.org/api/0.6/map.json เก็บเป็นเลขจุด
const origin = { lat: +lat, lon: +lon }, r = v => +v.toFixed(1), pts = g => g.filter(Boolean).map(p => toLocal(p.lat, p.lon, origin).map(r)), num = v => { const n = parseFloat(v); return isFinite(n) ? n : null; };
const closed = p => p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1], o = { origin, source: '© OpenStreetMap contributors, ODbL 1.0', fetched: new Date().toISOString().slice(0, 10), buildings: [], roads: [], water: [], green: [], pitch: [], rail: [], parking: [] }, skip = []; // rail และ parking มีเฉพาะย่านที่ดึงข้อมูลมา
for (const e of els) { const g = e.tags || {}; const rings = e.geometry ? [pts(e.geometry)] : (e.members || []).filter(m => m.geometry && m.role !== 'inner').map(m => pts(m.geometry));
  if (!rings.length) { if (g.natural === 'water') skip.push(g.name || 'ผืนน้ำ ' + e.id); continue; }
  for (const p of rings) { if (g.building) { if (closed(p)) o.buildings.push({ id: e.id, k: g.building, lv: num(g['building:levels']), h: num(g.height), n: g.name || null, ne: g['name:en'] || null, l: g.leisure || null, p }); else skip.push('ตึก ' + e.id); }
    else if (g.highway) o.roads.push({ k: g.highway, n: g.name || null, ...(g.bridge && g.bridge !== 'no' ? { br: num(g.layer) || 1 } : {}), ...(g.tunnel || num(g.layer) < 0 ? { tn: 1 } : {}), ...(g.oneway === 'yes' ? { ow: 1 } : {}), ...(num(g.lanes) ? { ln: num(g.lanes) } : {}), p }); else if (/^(rail|light_rail|monorail|subway)$/.test(g.railway)) o.rail.push({ k: g.railway, ly: num(g.layer) || 0, p }); else if (!closed(p)) continue; else if (g.amenity === 'parking') o.parking.push({ id: e.id, n: g.name || null, p }); else if (g.natural === 'water') o.water.push(p);
    else if (g.leisure === 'pitch' || g.leisure === 'track') o.pitch.push({ s: g.sport || null, p }); else if (/^(park|garden)$/.test(g.leisure) || /^(grass|forest|recreation_ground|village_green)$/.test(g.landuse)) o.green.push(p); } }
fs.mkdirSync('data', { recursive: true }); fs.writeFileSync(out, JSON.stringify(o));
console.log(out, Object.fromEntries(['buildings', 'roads', 'water', 'green', 'pitch'].map(k => [k, o[k].length])), 'มีความสูงหรือจำนวนชั้น', o.buildings.filter(b => b.h || b.lv).length, 'หลัง'); if (skip.length) console.log('ต้องวาดเอง (ข้อมูลไม่เป็นรูปปิด):', skip.join(', '));
