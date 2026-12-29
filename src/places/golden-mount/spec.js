// ภูเขาทอง วัดสระเกศ: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = องค์เจดีย์บนยอด
export const SPEC = {
  id: 'golden-mount', center: { e: 785.5, n: 718 }, tiltDeg: 5,
  hill: { r: 50, z: 3 }, // เนินดินมีต้นไม้ แล้วเป็นผนังปูนวนขึ้น
  terrace: { half: 14, z: 44.6, h: 5.4 }, chedi: { r: 7, h: 27 }, corner: { d: 10.8, h: 7.6, r: 1.5 },
  ramp: { turns: 3, r0: 36, r1: 16.8, z0: 3, w: 3, fold: .075 }, // ทางเดินวนขึ้น รัศมีขอบในที่ตีนกับที่ยอด fold = ผนังหักเป็นพับกี่ส่วนของรัศมี
  hall: { u: 108, v: -26, a: 19, w: 8.5 }, ubosot: { u: 172, v: -26, a: 22, w: 10, gal: [33, 25] }, foot: [[-6, 62, 'u', 13, 5], [27, 60, 'v', 7, 4.6], [-76, -61, 'u', 9, 6]],
  bells: 24, steps: 344,
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', kap = 'travel.kapook.com/view/152161 ลงไว้ว่าสูง 77 ม.', eye = 'สัดส่วนประมาณจากภาพกลางคืนใน Wikimedia Commons';
const m = from => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from });
export const SOURCES = { center: m(sat), tiltDeg: m(sat), hill: { basis: 'source', from: kap + ' รวมเจดีย์ ' + eye }, terrace: m(sat + ' ความสูง' + eye), chedi: g(eye + ' มุมทั้งสามของลานในภาพบอกว่ามองเฉียง 30 องศา ได้มาตราส่วน 7.4 จุดต่อเมตร ยอดสูงเหนือราวลาน ≈ 25.5 ม.'), corner: g(eye), ramp: g('จำนวนรอบ ความชัน และรอยพับของผนัง' + eye + ' ขอบผนังขาวที่พ้นยอดไม้กว้าง ≈ 52 ม. ในภาพมุมบน'), hall: m(sat + ' ความสูงประมาณ'), ubosot: m(sat + ' ความสูงประมาณ'), foot: m(sat + ' ความสูงประมาณ'), bells: g('จำนวนระฆังประมาณ'), steps: { basis: 'source', from: 'ป้ายที่ทางขึ้นในภาพ Wikimedia Commons บอก 344 ขั้น' } };
