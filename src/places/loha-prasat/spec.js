// โลหะปราสาท วัดราชนัดดาราม: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = กลางองค์ปราสาท
export const SPEC = {
  id: 'loha-prasat', center: { e: 510.5, n: 812 }, tiltDeg: -13,
  tiers: [{ half: 19, z: 0, h: 7, top: 24 }, { half: 12.6, z: 7, h: 6.4, top: 12 }, { half: 4.6, z: 13.4, h: 7.6, top: 1 }], // ครึ่งกว้าง ฐาน สูง จำนวนยอด
  height: 36, spire: { low: 9.6, mid: 10, r: 1.6 }, win: { w: 2.3, h: 2.3, sill: 1.5 }, base: { half: 22.5, z: 1.2 },
  ubosot: { u: 40.3, v: 1.1, a: 19, w: 10.4, h: 9.4, rise: 12.4 }, viharn: { u: 36, v: 40, a: 13, w: 8, h: 7, rise: 9 }, pavilion: { u: 22, v: 62, a: 9, w: 6 }, hall: { u: 40, v: -33, a: 11, w: 7 },
  yard: [[-32, -46], [92, -46], [93, 46], [62, 48], [62, 74], [-32, 74]], east: [[78, -24, 16, 6], [79, 20, 14, 6]], fort: { u: 115, v: 115, r: 11, h: 10 },
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', eye = 'สัดส่วนประมาณจากภาพกลางคืนใน Wikimedia Commons', src = 'ตัวเลขที่เผยแพร่ทั่วไป ค้นไว้ 29 ธ.ค. 2026';
const m = (from = sat) => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from }), s = from => ({ basis: 'source', from });
export const SOURCES = { center: m(), tiltDeg: m(), tiers: s(src + ': 37 ยอด แบ่ง 24 / 12 / 1 ความกว้างชั้นล่าง' + sat + ' ' + eye), height: s(src + ': สูง 36 ม.'), spire: g(eye), win: g('สัดส่วนจากภาพ 360 องศาด้านเหนือ ปี 2017'), base: g(eye), ubosot: m(sat + ' ความสูงประมาณ'), viharn: m(sat + ' ความสูงประมาณ'), pavilion: g('ลานพลับพลามหาเจษฎาบดินทร์ ตำแหน่ง' + sat + ' รูปทรงประมาณ'), hall: m(sat + ' ความสูงประมาณ'), yard: m(), east: m(sat + ' ความสูงประมาณ'), fort: g('ป้อมมหากาฬ ตำแหน่ง' + sat + ' รูปทรงประมาณจากภาพ 360 องศา') };
