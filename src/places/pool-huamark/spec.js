// สระว่ายน้ำ การกีฬาแห่งประเทศไทย หัวหมาก (เมตร, องศา)  u = ตะวันออก, v = เหนือ ของอาคาร
export const SPEC = {
  id: 'pool-huamark', center: { e: 216, n: 12.7 }, tiltDeg: 7,
  roof: { half: 30.9, len: 41.9, bow: 6.5, edge: 11.5, crown: 21.5, truss: 2.1, skyHalf: 15.2, strips: 17 },
  columns: { u: 30, n: 10, r: .45 },
  deck: 1.2,
  pool: { w: 25, v0: -11, v1: 39, lanes: 10 },
  diving: { w: 25, v0: -36, v1: -16 },
  stands: { u: 18.8, rows: 10, depth: .85, z: 2.6, rise: .42, len: 37 },
  aisles: [-37, -22.2, -7.4, 7.4, 22.2, 37],
  back: { u0: 27.3, u1: 29.4 },
  tower: { v: -38.6, h: [3, 5, 7.5, 10] },
  annex: { u: -51.3, v: 1.2, w: 28, l: 64, z: 6.8, pool: [16, 50] },
};
const plan = 'วัดจากภาพมุมบน Google Maps เทียบสเกลกับ OSM way 28503954 (±2 ม.)', photo = 'ประมาณจากภาพถ่ายภายในที่ผู้เยี่ยมชมลงใน Google Maps (±15%)', news = 'ขนาดสระตามแผนใน Matichon 12 ม.ค. 2566 (10 ลู่ 50×25 ม.)';
export const SOURCES = {
  center: { basis: 'measured', from: plan }, tiltDeg: { basis: 'measured', from: plan }, roof: { basis: 'estimate', from: 'ผัง' + plan + ' ความสูง' + photo }, columns: { basis: 'estimate', from: photo }, deck: { basis: 'estimate', from: photo },
  pool: { basis: 'source', from: news + ' ตำแหน่งในอาคารประมาณจากภาพ' }, diving: { basis: 'estimate', from: 'แผนระบุ 25×25 ม. โมเดลย่อเหลือ 25×20 ม. ให้พอดีหลังคา' }, stands: { basis: 'estimate', from: photo + ' จำนวนแถวตั้งให้ใกล้ 3,000 ที่นั่งตามข่าว' }, aisles: { basis: 'estimate', from: 'สมมติ' }, back: { basis: 'estimate', from: photo }, tower: { basis: 'estimate', from: photo + ' ความสูงแท่นใช้ค่ามาตรฐาน 3/5/7.5/10 ม.' },
  annex: { basis: 'measured', from: plan + ' ความสูงและสระข้างใน' + photo },
};
