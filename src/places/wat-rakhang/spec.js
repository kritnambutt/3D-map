// วัดระฆังโฆสิตาราม: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = กลางพระอุโบสถ
export const SPEC = {
  id: 'wat-rakhang', center: { e: -1521, n: 577 }, tiltDeg: -12,
  ubosot: { a: 23, w: 11, h: 9.4, rise: 12 }, prang: { u: 16.4, v: 19.6, h: 31, r: 5.4 }, chedis: [[-17.9, 19], [-1.2, 20.2]], chedi: { h: 17, r: 3.4 },
  library: { u: -16.7, v: -41.9, a: 9, w: 7.6 }, hall: { u: 9.5, v: -74.7, a: 34, w: 8.4 }, river: { u: 88.4, v: 55, a: 8, w: 17 }, bell: { u: 58.7, v: 40, h: 17 }, bells: { u: 61.5, v: -33.8 }, pier: { u: 104, v: 6 },
  yard: [[-34, -90], [96, -90], [102, 74], [-30, 74]], garden: [[34, -22], [54, -22], [56, 34], [36, 34]],
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', eye = 'ความสูงประมาณจากสัดส่วนในภาพ 360 องศา';
const m = (from = sat) => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from });
export const SOURCES = { center: m(), tiltDeg: m(), ubosot: m(sat + ' ' + eye), prang: m(sat + ' ' + eye), chedis: m(), chedi: g(eye), library: m(sat + ' ความสูงประมาณ'), hall: m(sat + ' ความสูงประมาณ'), river: m(sat + ' ความสูงประมาณ'), bell: g('ตำแหน่งและความสูงประมาณ'), bells: g('ลานระฆัง ตำแหน่ง' + sat + ' จำนวนและขนาดประมาณ'), pier: g('ตำแหน่งประมาณจากภาพมุมบน'), yard: m(), garden: m() };
