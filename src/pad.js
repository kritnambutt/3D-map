// ปุ่มบังคับบนจอ: จอยทิศทาง ปุ่มขึ้น/ลง ความเร็วโดรน วิ่งและกระโดด ใช้ได้ทั้งนิ้วและเมาส์
// แต่ละปุ่มจำ pointerId ของตัวเอง จึงกดพร้อมกันหลายนิ้วได้
const LEVELS = [['ช้า', 6], ['ปกติ', 18], ['เร็ว', 50]];

export function createPad(root, { onJump }) {
  const q = s => root.querySelector(s), stick = q('#stick'), knob = q('#knob'), spd = q('#spd'), run = q('#run');
  const pad = { x: 0, y: 0, u: 0, run: false, speed: LEVELS[1][1] }, R = 44;
  const moved = () => document.body.classList.add('moved');
  let id = null;
  const put = (x, y) => { knob.style.transform = `translate(${x}px,${y}px)`; };
  const aim = e => {
    const b = stick.getBoundingClientRect(); let x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } put(x, y);
    const n = Math.min(1, l / R), k = n < .14 ? 0 : (n - .14) / .86 / Math.min(l, R); // ช่วงกลางไม่ขยับ กันนิ้วสั่น
    pad.x = x * k; pad.y = -y * k;
  };
  const drop = () => { id = null; pad.x = pad.y = 0; put(0, 0); stick.classList.remove('on'); };
  stick.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; stick.setPointerCapture(id); stick.classList.add('on'); aim(e); moved(); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === id) aim(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(n, e => { if (e.pointerId === id) drop(); });

  const held = new Map(), lift = () => { pad.u = [...held.values()].reduce((a, b) => a + b, 0); };
  for (const b of root.querySelectorAll('[data-u]')) {
    let me = null; const off = e => { if (e.pointerId !== me) return; me = null; held.delete(e.pointerId); b.classList.remove('on'); lift(); };
    b.addEventListener('pointerdown', e => { if (me !== null) return; e.preventDefault(); me = e.pointerId; b.setPointerCapture(me); held.set(me, +b.dataset.u); b.classList.add('on'); lift(); moved(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
    b.reset = () => { me = null; b.classList.remove('on'); };
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  const label = () => { const l = LEVELS.find(v => v[1] === pad.speed); spd.textContent = l ? `เร็ว: ${l[0]}`.replace('เร็ว: เร็ว', 'เร็ว: มาก') : `${Math.round(pad.speed * 3.6)} กม./ชม.`; };
  pad.setSpeed = v => { pad.speed = Math.max(2, Math.min(90, v)); label(); };
  spd.addEventListener('click', () => { const n = LEVELS.find(v => v[1] > pad.speed + .01) || LEVELS[0]; pad.setSpeed(n[1]); spd.blur(); });
  q('#jump').addEventListener('pointerdown', e => { e.preventDefault(); onJump(); });
  run.addEventListener('click', () => { pad.run = !pad.run; run.setAttribute('aria-pressed', pad.run); run.blur(); });
  pad.reset = () => { drop(); held.clear(); pad.u = 0; pad.run = false; run.setAttribute('aria-pressed', false); root.querySelectorAll('[data-u]').forEach(b => b.reset()); };
  label(); return pad;
}
