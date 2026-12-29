// วัดกัลยาณมิตร: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = กลางพระวิหารหลวง แกน v ชี้ไปทางแม่น้ำ
export const SPEC = {
  id: 'wat-kalayanamit', center: { e: -888, n: -834 }, tiltDeg: -41,
  viharn: { a: 24, w: 18.6, h: 20, rise: 21 }, buddha: { w: 11.75, h: 15.44 }, // พระไตรรัตนนายก (หลวงพ่อโต)
  ubosot: { u: -46.2, v: 23.4, a: 17, w: 11, h: 10, rise: 12.4 }, small: { u: 42.7, v: 22.5, a: 17, w: 11, h: 10, rise: 12.4 },
  chedis: [[24.2, 75.9, 17], [44.1, -18.7, 17]], library: { u: -43, v: -19.1, half: 6 }, bell: { u: -10, v: 38, h: 19 },
  yard: [[-88, -36], [65, -36], [67, 54], [-84, 54]], gates: [[-20, 54], [14, 54], [40, 54]], front: [[-60, 54], [66, 54], [62, 118], [-40, 118]],
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', eye = 'ความสูงประมาณจากสัดส่วนในภาพ 360 องศา', kap = 'travel.kapook.com/view/152161';
const m = (from = sat) => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from });
export const SOURCES = { center: m(), tiltDeg: m(), viharn: m(sat + ' ' + eye), buddha: { basis: 'source', from: kap + ' หน้าตัก 11.75 ม. สูง 15.44 ม.' }, ubosot: m(sat + ' ความสูงประมาณ'), small: m(sat + ' ความสูงประมาณ'), chedis: m(sat + ' ความสูงประมาณ'), library: m(sat + ' ความสูงประมาณ'), bell: g('ตำแหน่ง' + sat + ' ความสูงประมาณ'), yard: m(), gates: g('จำนวนและตำแหน่งประมาณจากภาพ 360 องศา'), front: g('ลานหน้าวัดริมน้ำ ขอบเขตประมาณ') };
