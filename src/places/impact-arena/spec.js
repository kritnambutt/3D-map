// อิมแพ็ค อารีน่า: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  แกน u = ตะวันออก, v = เหนือ ของอาคาร
export const SPEC = {
  id: 'impact-arena', center: { e: 40.6, n: -49.9 }, tiltDeg: -20.5,
  floor: { half: 22.7, north: 56.3, south: -15.1, facetB: 21.06, facetC: 18.28 }, // ขอบพื้นราบ 71.4 × 45.4 ม. ปลายใต้เป็นเหลี่ยม
  lower: { d: 0, rows: 8, depth: .86, z: 4, rise: .38, north: 41, southAisle: 5.6 }, // อัฒจันทร์ชั้น 3 เริ่มห่างผนังเหนือ 15.3 ม.
  level3: { z: 7, wall: 18, vip: 8.6, slabHalf: 59, slabNorth: 60, arcV: -2 },
  upper: { walk: 8.3, d: 9.5, rows: 17, depth: .848, z: 11.6, rise: .42, southAisle: 4.35 }, // ทางเดินหน้า แล้วแถว A-Q
  portable: { rows: 9, depth: .94, width: 6.1, north: 30.5, z: .35, rise: .31 },
  level4: { z: 11.3, wall: 20.5 },
  back: { d: 23.92, d1: 27.6, z: 18.7 },
  gates: { side: [53.6, 41.3, 29.4, 17.5, 5.7], south: [-6.3, 6.3], half: 1.5 },
  columns: { u: 49.9, v: [59.4, 47.5, 35.6, 23.7, 11.8, 0, -11.9, -23.8, -35.7, -47.6, -59.4], south: [[-6.8, -42.8], [6.8, -42.8]], r: .68 },
  roof: { u: 61.5, v: 66.5, edge: 17.6, crown: 27, thick: 1.1, truss: 2.6 },
  stairsE: { u: [59, 66.6], v: [22, 38] }, stairsSW: { u: [-48, -27], v: [-71, -53] }, arcStairs: [[-13, -35], [-50, -80]],
  sign: { v: -71.2, u: [-52, 3], h: 7.6 },
  annex: { u: [77.6, 98.8], v: [-48.1, 49], h: 7.8 },
  backHouse: { v: [57, 71], u: [-42, 46], h: 17.5 },
};
const guide = 'แปลนใน Facility Guide ของอิมแพ็ค (ฉบับ 27 ส.ค. 2025) เทียบสเกลจากความยาวพื้นราบ 71.45 ม.', photo = 'ประมาณจากภาพในคู่มือและ Street View (±15%)', osm = 'OSM way 151982343';
export const SOURCES = {
  center: { basis: 'measured', from: osm }, tiltDeg: { basis: 'measured', from: osm }, floor: { basis: 'source', from: guide }, lower: { basis: 'source', from: 'ผังที่นั่งหน้า 6 ในคู่มือ: แถว A-H แนวบันได จำนวนต่อโซน และจุดเริ่มทางเหนือ ความสูง' + photo }, level3: { basis: 'source', from: guide + ' ความสูง' + photo },
upper: { basis: 'source', from: 'ผังที่นั่งหน้า 6 ในคู่มือ: แถว A-Q แนวบันได ช่องทางออก และจำนวนต่อโซน ความสูงและระยะยกต่อแถว' + photo }, portable: { basis: 'source', from: 'ผังที่นั่งหน้า 6 ในคู่มือ: 13 บล็อก แถว A-I บล็อกละ 91 ที่ ความสูงเป็นการประมาณ' }, level4: { basis: 'source', from: guide + ' ความสูง' + photo },  back: { basis: 'estimate', from: photo }, gates: { basis: 'source', from: guide },
  columns: { basis: 'source', from: guide }, annex: { basis: 'measured', from: 'OSM way 175314201 ความสูงและแผ่นลอนจาก Street View (±15%) ข้างในเป็นการประมาณ' }, roof: { basis: 'measured', from: osm + ' ความสูง' + photo }, stairsE: { basis: 'source', from: guide }, stairsSW: { basis: 'source', from: guide }, arcStairs: { basis: 'source', from: guide }, sign: { basis: 'source', from: guide + ' ความสูง' + photo }, backHouse: { basis: 'source', from: guide + ' ความสูง' + photo },
};
