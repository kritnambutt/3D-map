// ตรวจว่าแต่ละขั้นครบก่อนไปขั้นต่อไป: node tools/check-place.mjs <slug> survey|model|done
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { args, die, table } from './place-lib.mjs';
const { _: [slug, stage = 'done'] } = args(); const N = ['survey', 'model', 'done'].indexOf(stage); if (!slug || N < 0) die('ใช้: node tools/check-place.mjs <slug> survey|model|done');
const bad = [], need = (ok, m) => { if (!ok) bad.push(m); return ok; }, has = f => fs.existsSync(f), blank = c => !c || c.includes('…'), none = c => /^ไม่มี:\s*\S/.test(c || '');
const sv = `plans/${slug}.survey.md`; if (!has(sv)) die(`ไม่พบ ${sv} เริ่มด้วย tools/new-place.mjs`);
const md = fs.readFileSync(sv, 'utf8'), area = md.match(/ย่าน: `([^`]+)`/)?.[1];
const body = md.replace('เติมทุกช่องที่เป็น …', ''); const left = body.split('\n').filter(l => l.includes('…')); need(!left.length, `${sv} ยังมีช่องว่าง ${left.length} บรรทัด: ${left.slice(0, 3).map(l => l.trim().slice(0, 50)).join(' / ')}`);
need(has(`data/${area}.osm.json`), `ยังไม่มีผังย่าน data/${area}.osm.json`);
// มุมที่หันดูต้องล้อมครบรอบ ไม่ใช่สี่มุมที่อยู่ทางเดียวกัน
const round = c => { const a = [...new Set((c?.split('เงย')[0].match(/\d+(\.\d+)?/g) || []).map(v => v % 360))].sort((x, y) => x - y); return a.length >= 4 && a.every((v, i) => (i ? v - a[i - 1] : v + 360 - a.at(-1)) <= 130); };
const look = table(md, '2') || []; for (const side of ['N', 'E', 'S', 'W', 'ข้างใน']) { const rows = look.filter(r => r[0] === side); if (!need(rows.length, `ข้อ 2 ไม่มีแถวด้าน ${side}`)) continue;
  need(rows.some(r => r.slice(1).some(none) || (/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(r[1]) && !blank(r[2]) && round(r[4]) && /เงย\s*\d/.test(r[4]))), `ข้อ 2 ด้าน ${side}: ต้องมีพิกัด pano ID มุมที่หันดูครบรอบตัว (ห่างกันไม่เกิน 130°) และมุมที่เงยดูยอด เขียนแบบ 3, 92, 181, 270 เงย 181 หรือเขียน "ไม่มี: ลองอะไรแล้ว"`); }
need(look.some(r => /^-?\d+\.\d+/.test(r[1])), 'ข้อ 2 ไม่มีจุดที่ไปยืนดูจริงเลย');
for (const r of table(md, '4') || []) need(/measured|source|estimate/.test(r[2]), `ข้อ 4 "${r[0]}" ไม่ได้บอกวิธีได้มา`);
need(has(`refs/${slug}/survey-board.jpg`), `ยังไม่มีกระดานรวมภาพ refs/${slug}/survey-board.jpg (tools/survey-board.py)`);
if (N >= 1) { const dir = `src/places/${slug}`, load = async f => { try { return await import(pathToFileURL(f)); } catch (e) { bad.push(`${f} โหลดไม่ได้: ${e.message.split('\n')[0]}${/three/.test(e.message) ? ' (รัน pnpm install ก่อน)' : ''}`); return {}; } };
  const { SPEC = {}, SOURCES = {} } = await load(`${dir}/spec.js`), m = await load(`${dir}/model.js`), keys = Object.keys(SPEC).filter(k => !['id', 'center', 'tiltDeg'].includes(k));
  need(SPEC.id === slug, `${dir}/spec.js: id ต้องเป็น ${slug}`); need(keys.length, `${dir}/spec.js ยังไม่มีขนาด`); for (const k of keys) need(['measured', 'source', 'estimate'].includes(SOURCES[k]?.basis) && SOURCES[k].from, `${dir}/spec.js: ค่า ${k} ไม่มีที่มาใน SOURCES`);
  for (const f of ['build', 'solids']) need(typeof m[f] === 'function', `${dir}/model.js ไม่มี ${f}()`); if (m.build) { try { let n = 0; m.build().traverse(o => { if (o.isMesh) n++; }); need(n, `${dir}/model.js: build() ยังไม่มีรูปทรง`); } catch (e) { console.log('ข้าม build() ใน Node:', e.message); } }
  for (const k of ['walk', 'drone']) need(m.SPOTS?.some(s => s.mode === k), `${dir}/model.js: SPOTS ไม่มีจุดชมโหมด ${k}`);
  if (keys.length) { fs.writeFileSync(`plans/${slug}.plan.json`, JSON.stringify({ subject: SPEC.id, units: 'metres', axes: 'u=ตะวันออก v=เหนือ z=สูง รอบ center', spec: SPEC, sources: SOURCES }, null, 1)); console.log(`เขียน plans/${slug}.plan.json จาก spec.js`); } }
if (N >= 2) { need(has('src/places.js') && [`'${slug}'`, `/${slug}/spec.js'`].some(t => fs.readFileSync('src/places.js', 'utf8').includes(t)), `src/places.js ยังไม่มีหมุด ${slug}`); need(has(`refs/${slug}/compare-board.jpg`), `ยังไม่มีภาพเทียบของจริงกับโมเดล refs/${slug}/compare-board.jpg`); need(has('export') && fs.readdirSync('export').some(f => f.startsWith(slug) && f.endsWith('.glb')), `ยังไม่มี export/${slug}*.glb`);
  const src = ['spec.js', 'model.js'].map(f => `src/places/${slug}/${f}`).filter(has); need(has('dist/index.html') && src.every(f => fs.statSync(f).mtimeMs <= fs.statSync('dist/index.html').mtimeMs), 'dist/index.html เก่ากว่าโมเดล ให้รัน pnpm run build');
  const zoned = `data/${area}.${slug}.light.bin`, light = has(zoned) ? zoned : `data/${area}.light.bin`, t = f => fs.statSync(f).mtimeMs; if (need(has(light) && src.every(f => t(f) <= t(light)), `${light} ไม่มีหรือเก่ากว่าโมเดล ให้รัน node tools/bake.mjs ${area} <python>${has(zoned) ? ' ' + slug : ''} แล้ว pnpm run build`)) need(has('dist/index.html') && t(light) <= t('dist/index.html'), `dist/index.html เก่ากว่า ${light} ให้รัน pnpm run build`); }
if (bad.length) { console.log(`ยังไม่ผ่านขั้น ${stage}:\n- ` + bad.join('\n- ')); process.exit(1); } console.log(`ผ่านขั้น ${stage}`);
