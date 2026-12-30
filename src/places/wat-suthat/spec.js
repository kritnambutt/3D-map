// วัดสุทัศนเทพวราราม และเสาชิงช้า: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = กลางพระวิหารหลวง
export const SPEC = {
  id: 'wat-suthat', center: { e: 168, n: 404 }, tiltDeg: -7.4,
  viharn: { a: 13.1, w: 11.9, h: 13.4, rise: 16 }, terrace: { u: [24, 21], v: [27.5, 24], z: 1.1 }, // ฐานไพทีสองชั้น
  gallery: { pts: [[-43, -57.9], [46, -57.9], [45.2, 39.9], [-43, 39.9]], w: 7.4, h: 4.8, rise: 5 },
  ubosot: { u: 2.6, v: -92, a: 36.5, w: 13.5, h: 14, rise: 15 }, buddha: 8, pagodas: 28,
  wall: { pts: [[-52, -112], [55, -112], [54, 49], [-51, 49]], h: 2.2 },
  swing: { u: 15.4, v: 75.6, h: 21.15, w: 4.6, base: 6 }, plaza: Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [15.4 + 32 * Math.cos(a), 75.6 + 13.5 * Math.sin(a)]; }),
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', eye = 'ความสูงประมาณจากสัดส่วนในภาพ 360 องศา', src = 'ตัวเลขที่เผยแพร่ทั่วไป ค้นไว้ 29 ธ.ค. 2026';
const m = (from = sat) => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from }), s = from => ({ basis: 'source', from });
export const SOURCES = { center: m(), tiltDeg: m(), viharn: s(src + ': ผนัง 23.84 × 26.25 ม. ' + eye), terrace: m(sat + ' ' + eye), gallery: m(sat + ' ' + eye), ubosot: m(sat + ' ' + eye), buddha: s(src + ': พระศรีศากยมุนี สูงราว 8 ม.'), pagodas: s(src + ': ถะหินจีน 28 องค์'), wall: m(sat + ' ความสูงประมาณ'), swing: g('ตำแหน่ง' + sat + ' ความสูง 21.15 ม. เป็นค่าที่ใช้กันทั่วไป ไม่ได้เปิดหน้าอ้างอิงตรวจ'), plaza: m() };
