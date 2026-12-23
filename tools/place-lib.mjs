// ของใช้ร่วมของ new-place, osm-area และ check-place
export const die = m => { console.error(m); process.exit(1); };
export const args = (a = process.argv.slice(2)) => { const o = { _: [] }; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) o[a[i].slice(2)] = a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[++i]; else o._.push(a[i]); return o; };
// ละติจูด/ลองจิจูด → เมตร [ตะวันออก, เหนือ] จากจุดอ้างอิงของย่าน
export const toLocal = (lat, lon, o) => [(lon - o.lon) * 111320 * Math.cos(o.lat * Math.PI / 180), (lat - o.lat) * 110574];
// ตารางใน Markdown ใต้หัวข้อที่ขึ้นต้นด้วยข้อความที่ให้ → แถวของช่อง
export const table = (md, head) => { const s = md.split(/^## /m).find(x => x.startsWith(head)); if (!s) return null; return s.split('\n').filter(l => l.trim().startsWith('|')).slice(2).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); };
