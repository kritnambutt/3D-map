// แมปย่อแบบในเกม: ตอนเดินหรือบินโดรน มุมจอแสดงผังรอบตัวเรา ลูกศรบอกตำแหน่งและทิศที่หัน พร้อมชื่อโซนที่อยู่
// ในอาคารใช้แปลนชั้นนั้นกับโซนของงานที่เปิดอยู่ (ข้อมูลชุดเดียวกับ plan.js) นอกอาคารใช้ผังตึกและถนนของย่าน
import { inPoly } from './context.js';
import { KINDS } from './plan.js';
const ring = s => s.p || [[s.r[0], s.r[2]], [s.r[1], s.r[2]], [s.r[1], s.r[3]], [s.r[0], s.r[3]]];
const hit = (s, u, v) => { const p = ring(s); return inPoly(u, v, p) && !(p.h && inPoly(u, v, p.h)); };
const box = p => [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))];
const area = b => (b[1] - b[0]) * (b[3] - b[2]), away = (b, u, v) => Math.hypot(Math.max(b[0] - u, 0, u - b[1]), Math.max(b[2] - v, 0, v - b[3]));
const zones = (f, ev) => f.event && ev?.zones ? ev.zones.filter(z => z.f === undefined || z.f === f.id) : [];

// อยู่ชั้นไหน: คนเดินใช้ชั้นที่ใกล้เท้าที่สุด โดรนใช้ชั้นสูงสุดที่อยู่ข้างล่าง และตรงนั้นต้องเป็นพื้นจริง ไม่ใช่ช่องโล่ง → { f, s: ห้องที่ยืน, z: โซนงาน, near: โซนใกล้สุด } หรือ null ถ้าอยู่นอกอาคาร
export function whereIn(p, ev, u, v, h, fly) {
  if (!p.plan || h > p.pin) return null;
  const small = L => L.sort((a, b) => area(box(ring(a))) - area(box(ring(b))))[0];
  // ผังที่นั่งรวมหลายระดับไว้ในแผ่นเดียว จึงเทียบความสูงของแต่ละโซน
  const close = L => { const c = L.map(z => [away(box(ring(z)), u, v), z]).sort((a, b) => a[0] - b[0])[0]; return c && c[0] < 7 ? c[1] : null; };
  const seat = p.plan.floors.find(f => f.id === 'SEAT'), Z = seat && zones(seat, ev);
  if (seat) { const near = s => hit(s, u, v) && (fly || Math.abs(seat.z + (s.dz || 0) - h) < 3.4), z = small(Z.filter(near)), s = small(seat.shapes.filter(s => s.k !== 'exit' && near(s))); if (z || s) return { f: seat, s, z, near: !z && s.k === 'main' ? close(Z) : null }; }
  for (const f of p.plan.floors.filter(f => f.id !== 'SEAT' && f.z <= h + 1.2 && (fly || h - f.z < 4.9)).sort((a, b) => fly ? b.z - a.z : Math.abs(a.z - h) - Math.abs(b.z - h))) {
    const s = small(f.shapes.filter(s => s.k !== 'void' && s.k !== 'out' && hit(s, u, v))); if (!s) continue;
    const L = zones(f, ev), z = small(L.filter(z => hit(z, u, v))); return { f, s, z, near: !z && s.k === 'main' ? close(L) : null };
  }
  // แถวบนสุดของอัฒจันทร์สูงกว่ากลางโซนมาก: ใช้โซนที่ความสูงใกล้ที่สุด
  const c = seat && h > 4 ? [...Z, ...seat.shapes].filter(s => s.k !== 'exit' && s.dz && hit(s, u, v)).sort((a, b) => Math.abs(a.dz - h) - Math.abs(b.dz - h))[0] : null;
  return c ? { f: seat, s: c } : null;
}
const name = s => s.t || s.s || s.n; // s = ชื่อสั้น
export function createMini(root, { onOpen }) {
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), cap = root.querySelector('b'), sub = root.querySelector('i'); const face = getComputedStyle(document.body).fontFamily; let sig = '', at = 0, wide = false, now = null, cache = new Map();
  const path = L => { const o = new Path2D(); for (const p of L) { p.forEach((q, i) => o[i ? 'lineTo' : 'moveTo'](q[0], q[1])); o.closePath(); if (p.h) { p.h.forEach((q, i) => o[i ? 'lineTo' : 'moveTo'](q[0], q[1])); o.closePath(); } } return o; };
  const layer = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
  const indoor = (p, f, ev) => layer(p.id + f.id + (ev?.id || ''), () => { const Z = zones(f, ev), L = [...f.shapes.map(s => ({ s, c: KINDS[s.k]?.[1] || '#ddd', quiet: s.quiet || s.k === 'void' || Z.length && s.k === 'main' })), ...Z.map(s => ({ s, c: s.c, zone: true }))]; for (const o of L) { const p = ring(o.s); o.path = path([p]); o.b = box(p); o.n = o.s.s || o.s.n; o.at = o.s.at || (o.s.p ? [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length] : [(o.b[0] + o.b[1]) / 2, (o.b[2] + o.b[3]) / 2]); } return L; });
  const outdoor = A => layer(A.id, () => { const own = q => A.places.some(p => Math.hypot(q[0] - p.center.e, q[1] - p.center.n) < 34), one = (p, c) => ({ path: path([p]), b: box(p), c, at: [0, 1].map(i => p.reduce((a, q) => a + q[i], 0) / p.length) });
    return { flat: [...A.osm.green.map(p => one(p, '#cfe0bd')), ...A.osm.water.map(p => one(p, '#a9d3e2')), ...A.osm.pitch.map(o => one(o.p, '#b9d6a4'))], roads: A.osm.roads.map(r => { const o = new Path2D(); r.p.forEach((q, i) => o[i ? 'lineTo' : 'moveTo'](q[0], q[1])); return { path: o, b: box(r.p), w: /motorway|trunk/.test(r.k) ? 11 : /primary|second|tert/.test(r.k) ? 8 : /foot|path|steps|cycle/.test(r.k) ? 1.6 : 5 }; }), built: A.osm.buildings.map(b => { const o = one(b.p, '#cbc6ba'); if (own(o.at) || !A.ctx.ring && A.ctx.replaced.includes(b.id)) o.c = '#e3a99d'; return o; }) }; });
  // คำที่ยาวเกินช่องไม่แสดง ชื่อที่มีเว้นวรรคตัดบรรทัดได้
  function text(t, x, y, w, h, s, turn) { g.font = `600 ${s}px ${face}`; const W = x => g.measureText(x).width, L = String(t).split(' ').reduce((L, x) => { if (L.length && W(L.at(-1) + ' ' + x) < w) L[L.length - 1] += ' ' + x; else L.push(x); return L; }, []); if (L.some(t => W(t) > w) || L.length * s * 1.25 > h) return turn ? false : text(t, x, y, h, w, s, true); g.save(); g.translate(x, y); if (turn) g.rotate(-Math.PI / 2); g.lineWidth = 3; g.strokeStyle = '#fffd'; g.fillStyle = '#16212b'; L.forEach((t, i) => { const Y = (i - (L.length - 1) / 2) * s * 1.25; g.strokeText(t, 0, Y); g.fillText(t, 0, Y); }); g.restore(); return true; }
  // m = { A ย่าน, p อาคาร, ev งาน, u v ตำแหน่งในแกนอาคาร, a มุมหันในแกนอาคาร, x y b ตำแหน่งและมุมในแกนโลก, h สูงจากพื้นอาคาร, fly }
  function draw(m, t) {
    if (t - at < 60) return; const W = cv.clientWidth, H = cv.clientHeight; if (!W) return; const dpr = Math.min(devicePixelRatio, 2), key = [m.p?.id, m.ev?.id, m.x.toFixed(1), m.y.toFixed(1), m.b.toFixed(2), m.h.toFixed(0), W, H, wide, m.A.id].join(); if (key === sig) return; sig = key; at = t;
    if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const w = m.p && whereIn(m.p, m.ev, m.u, m.v, m.h, m.fly); now = w ? { p: m.p, f: w.f.id, n: w.z ? name(w.z) : w.near ? `ใกล้ ${name(w.near)}` : name(w.s) } : null; root.dataset.in = w ? w.f.id : ''; root.dataset.at = w ? name(w.z || w.s) : '';
    const [cu, cv_, ang] = w ? [m.u, m.v, m.a] : [m.x, m.y, m.b], B = w && box(w.f.shapes.flatMap(ring)), span = w ? Math.max(38, Math.min(74, Math.min(B[1] - B[0], B[3] - B[2]) * .5)) : (wide ? 620 : 230) + (m.fly ? m.h * 2 : 0), k = Math.min(W, H) / span, cy = H / 2;
    const X = u => W / 2 + (u - cu) * k, Y = v => cy - (v - cv_) * k, see = b => X(b[1]) > 0 && X(b[0]) < W && Y(b[2]) > 0 && Y(b[3]) < H, world = () => g.setTransform(k * dpr, 0, 0, -k * dpr, X(0) * dpr, Y(0) * dpr), screen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    screen(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = w ? '#f3f1ea' : '#ece9e0'; g.fillRect(0, 0, W, H); world();
    if (w) { const L = indoor(m.p, w.f, m.ev).filter(o => see(o.b)), me = w.z || (w.s.k !== 'main' && !w.s.quiet ? w.s : null); for (const o of L) { g.fillStyle = o.c; g.fill(o.path, 'evenodd'); g.lineWidth = (o.zone ? 1.4 : .8) / k; g.strokeStyle = o.zone ? '#fff' : '#4b5a6699'; g.stroke(o.path); }
      const on = me && L.find(o => o.s === me); if (on) { g.lineWidth = 3 / k; g.strokeStyle = '#cf3f29'; g.stroke(on.path); } screen();
      for (const o of L) if (!o.quiet) { const x0 = Math.max(0, X(o.b[0])), x1 = Math.min(W, X(o.b[1])), y0 = Math.max(0, Y(o.b[3])), y1 = Math.min(H, Y(o.b[2])), whole = !o.s.p; text(o.n, whole ? (x0 + x1) / 2 : X(o.at[0]), whole ? (y0 + y1) / 2 : Y(o.at[1]), x1 - x0 - 6, y1 - y0 - 3, 11); } }
    else { const O = outdoor(m.A); for (const o of O.flat) if (see(o.b)) { g.fillStyle = o.c; g.fill(o.path); } g.lineCap = 'round'; for (const c of ['#c9c4b6', '#fff']) for (const r of O.roads) if (see(r.b)) { g.strokeStyle = c; g.lineWidth = Math.max(r.w, 1.4 / k) + (c === '#fff' ? 0 : 1.6 / k); g.stroke(r.path); } for (const o of O.built) if (see(o.b)) { g.fillStyle = o.c; g.fill(o.path); g.lineWidth = .8 / k; g.strokeStyle = '#8f897a'; g.stroke(o.path); } screen(); for (const p of m.A.places) text(p.name.replace(/^อิมแพ็ค /, ''), X(p.center.e), Y(p.center.n), 96, 60, 11); }
    // ลำแสงบอกทิศที่มอง และลูกศรตัวเรา (ang = มุมจากทิศตะวันออก ทวนเข็ม)
    g.save(); g.translate(W / 2, cy); g.rotate(-ang); const R = Math.min(W, H) * .36, gr = g.createRadialGradient(0, 0, 4, 0, 0, R); gr.addColorStop(0, '#cf3f2999'); gr.addColorStop(1, '#cf3f2900'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -.55, .55); g.fill(); g.beginPath(); g.moveTo(11, 0); g.lineTo(-8, 7.5); g.lineTo(-4, 0); g.lineTo(-8, -7.5); g.closePath(); g.lineWidth = 3.5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#cf3f29'; g.fill(); g.restore();
    const ev = w && w.f.event && m.ev?.zones?.length ? m.ev.name : '', n = w ? now.n : m.p ? `ใกล้ ${m.p.name}` : m.A.name, s = w ? [ev || m.p.name, w.f.name].join(' ') : 'ด้านนอกอาคาร'; if (cap.textContent !== n) cap.textContent = n; if (sub.textContent !== s) sub.textContent = s; root.setAttribute('aria-label', `แมปย่อ อยู่ที่ ${n} ${s} แตะเพื่อ${w ? 'เปิดแปลนเต็มจอ' : 'ย่อหรือขยาย'}`);
  }
  const press = () => { if (now) onOpen(now.p, now.f, now.n); else { wide = !wide; sig = ''; } }; root.onclick = () => { root.blur(); press(); };
  return { draw, press, reset: () => { sig = ''; }, clear: () => { cache.clear(); sig = ''; now = null; }, get now() { return now; } };
}
