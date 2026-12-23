// อิมแพ็ค ชาเลนเจอร์ 1-3: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  แกน u = ตะวันออก, v = เหนือ ของแนวตึก จุดศูนย์กลาง = กลางฮอลล์
export const SPEC = {
  id: 'impact-challenger', center: { e: -168.68, n: 107.38 }, tiltDeg: -20.5,
  hall: { u: 65.6, v: 229.5, split: 76.5, floor: 6, edge: 15.8, crown: 29.2 },
  deck: { u: [-95.4, -74.2], v: [-188.7, 183], bump: [[-152.3, -79.7], [72.6, 154.3]], z: 6 },
  ramps: [[-210, -152.3, 'n'], [-79.7, -22, 's'], [15, 72.6, 'n'], [154.3, 212, 's']],
  west: { u: [-74.4, -65.6] }, row: { u: [65.6, 72.6] }, lobby: { u: [72.6, 108.4], roof: 12.4 },
  doors: { v: [[-170, -103], [-37.5, 30], [106, 178]], per: 8, w: 8.3, h: 5, tall: [5, 3, 3], tallH: 8 },
  entrances: [-190, -152.8, -114.8, -35.5, .5, 43, 115, 151, 185],
  canopy: [[74, -75.6], [108.4, -75.6], [113.6, -73.5], [117.7, -70.5], [120.9, -66.2], [124, -59], [126.7, -48.6], [129.4, -36.9], [131.3, -25.4], [133.2, -7.4], [134.4, 12.4], [134.6, 32.1], [133.7, 52.6], [132.4, 67.9], [130, 84.7], [127.6, 97.9], [124.5, 108.9], [121.1, 118.4], [117.1, 122.4], [111.6, 124.6], [74, 124.6]],
  canopyZ: [16.6, 17.8], dropoff: { v: [-58, 98], ramp: 54, u: [111.5, 121.5] },
  ballroom: { u: [90, 128.4], v: [-219, -129], h: 14 }, jupiter: { u: [89.2, 107], v: [-34.3, 87], foyer: 117 },
  atria: [[88, 104, -72, -55.6, 'n'], [88, 104, 97.6, 114, 's'], [84, 102, 175.6, 192, 's'], [73.6, 81.6, -219, -202.6, 'n']],
  sky: { v: [-240, -229.7], u: [-82, 86] },
};
const guide = 'แปลนใน Facility Guide ของ IMPACT Challenger (ฉบับ 30 ต.ค. 2026) เทียบสเกลจากความยาวฮอลล์ 459 ม.', photo = 'ประมาณจาก Street View (±15%)', osm = 'OSM way 124882311';
export const SOURCES = {
  center: { basis: 'measured', from: osm }, tiltDeg: { basis: 'measured', from: osm }, hall: { basis: 'source', from: 'คู่มือ: 131.2 × 153 ม. ต่อฮอลล์ สูงโล่ง 10-25.75 ม. พื้นฮอลล์อยู่ชั้น 2 ความสูงพื้นชั้น 2 ' + photo }, deck: { basis: 'measured', from: osm + ' และ' + guide }, ramps: { basis: 'source', from: guide + ' ความชัน' + photo },
  west: { basis: 'measured', from: osm }, row: { basis: 'source', from: guide }, lobby: { basis: 'source', from: guide + ' ความสูง' + photo }, ballroom: { basis: 'source', from: guide + ' ความสูง' + photo }, jupiter: { basis: 'source', from: guide }, atria: { basis: 'source', from: guide }, sky: { basis: 'source', from: guide + ' และแนวสะพานใน OSM' },
  doors: { basis: 'source', from: 'คู่มือ: 24 บาน กว้าง 8.3 สูง 5 ม. และบานสูง 8 ม. 3 บาน' }, entrances: { basis: 'source', from: guide }, canopy: { basis: 'measured', from: osm }, canopyZ: { basis: 'estimate', from: photo }, dropoff: { basis: 'measured', from: osm + ' ความสูงและความยาวทางลาด' + photo },
};
