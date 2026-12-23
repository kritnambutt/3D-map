// ตั้งต้นสถานที่ใหม่: สร้างไฟล์ตามโครงมาตรฐาน ไม่ทับของเดิม
// node tools/new-place.mjs <slug> --name "ชื่อไทย" --en "English" --lat 13.7437 --lon 100.4889 --area <ย่าน>
import fs from 'node:fs'; import { args, die, toLocal } from './place-lib.mjs';
const { _: [slug], name, en, lat, lon, area } = args();
if (!slug || !name || !en || !area || !isFinite(lat) || !isFinite(lon)) die('ใช้: node tools/new-place.mjs <slug> --name "ชื่อไทย" --en "English" --lat .. --lon .. --area <ย่าน>');
for (const s of [slug, area]) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) die(`"${s}" ต้องเป็นตัวอังกฤษเล็ก ตัวเลข และขีดกลาง`);
const osm = `data/${area}.osm.json`, has = fs.existsSync(osm);
const origin = has ? JSON.parse(fs.readFileSync(osm)).origin : { lat: +lat, lon: +lon };
const [e, n] = toLocal(+lat, +lon, origin), far = Math.hypot(e, n);
if (far > 1500) die(`จุดนี้ห่างจากจุดอ้างอิงของย่าน ${area} ${Math.round(far)} ม. ให้ตั้งย่านใหม่ (--area ชื่ออื่น)`);
const T = { SLUG: slug, NAME: name, EN: en, LAT: lat, LON: lon, AREA: area, E: e.toFixed(1), N: n.toFixed(1), DATE: new Date().toISOString().slice(0, 10) };
const fill = f => fs.readFileSync(new URL('./templates/' + f, import.meta.url), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => T[k]);
fs.mkdirSync(`src/places/${slug}`, { recursive: true }); fs.mkdirSync(`refs/${slug}`, { recursive: true }); fs.mkdirSync('plans', { recursive: true });
for (const [to, from] of [[`plans/${slug}.survey.md`, 'survey.md'], [`src/places/${slug}/spec.js`, 'spec.js.txt'], [`src/places/${slug}/model.js`, 'model.js.txt']])
  if (fs.existsSync(to)) console.log('มีอยู่แล้ว ไม่แตะ', to); else { fs.writeFileSync(to, fill(from)); console.log('สร้าง', to); }
console.log(has ? `ใช้ผังย่านเดิม ${osm} (จุดนี้อยู่ที่ตะวันออก ${T.E} เหนือ ${T.N} ม.)` : `ย่านใหม่: ต้องดึงผัง OSM มาเป็น ${osm} ก่อน (tools/osm-area.mjs)`);
