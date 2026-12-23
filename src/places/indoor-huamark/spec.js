// อินดอร์สเตเดียม หัวหมาก: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)
export const SPEC = {
  id: 'indoor-huamark', center: { e: 144.7, n: 251.5 }, tiltDeg: 8,
  floorR: 24.4,
  lower: { r: 24.6, rows: 11, depth: .85, z: 1.4, rise: .42 },
  cross: { r0: 33.95, r1: 36, z: 5.6 },
  upper: { r: 36, rows: 10, depth: .85, z: 7.2, rise: .5 },
  back: { r0: 44.5, r1: 48.6, z: 11.7 },
  drum: { r: 49.5, band: [9.6, 10.8], louver: 14.5, folds: 48 },
  roof: { eaveR: 51, ridge: 17.7, valley: 14.2, ringR: 38, ringZ: 22, domeZ: 28.5, peakR: 16, topZ: 31.5 },
  ceiling: { ringR: 13, ringZ: [13.4, 16.4], beams: 24 },
  petals: { n: 12, missing: [240, 300], r: 57.5, tipZ: 23, midZ: 18, dropZ: 9.5 },
  plinth: { z: 1, r: 56 },
  canopies: [{ id: 'N', from: 72, to: 112, folds: 11 }, { id: 'SW', from: 193, to: 217.5, folds: 8 }, { id: 'SE', from: -44, to: -16, folds: 8 }],
  canopy: { r0: 50, r1: 76, ridge: 6.3, valley: 4.2 },
  solar: { from: -74, to: -46, r0: 50, r1: 66, z: 5 },
  pavilion: { u: -6.5, v: -66.7, r: 14.5, folds: 14, eave: 3.8, top: 7.4 },
  tunnels: [45, 135, 225, 315], tunnelHalf: 3.75,
  voms: [0, 1, 2, 3, 4, 5, 6, 7].map(k => 23.4375 + 45 * k), vomHalf: 2.8125,
};
const plan = 'วัดจากภาพมุมบน Google Maps เทียบสเกลกับ OSM way 191924853 (±2 ม.)', photo = 'ประมาณจากภาพถ่ายด้านหน้า Commons "Outside view of Hua Mak Indoor Stadium (2026) 02" (±15%)', inside = 'รูปแบบดูจากภาพถ่ายภายใน ขนาดประมาณให้ได้ความจุราว 8,000 ที่นั่ง';
export const SOURCES = {
  center: { basis: 'measured', from: plan }, tiltDeg: { basis: 'measured', from: plan }, floorR: { basis: 'estimate', from: inside }, lower: { basis: 'estimate', from: inside }, cross: { basis: 'estimate', from: inside }, upper: { basis: 'estimate', from: inside }, back: { basis: 'estimate', from: inside },
  drum: { basis: 'estimate', from: 'รัศมีวัดจากภาพมุมบน ความสูง' + photo }, roof: { basis: 'estimate', from: 'รัศมีวัดจากภาพมุมบน ความสูง' + photo }, ceiling: { basis: 'estimate', from: inside }, petals: { basis: 'measured', from: plan + ' ความสูง' + photo }, plinth: { basis: 'estimate', from: photo },
  canopies: { basis: 'measured', from: plan }, canopy: { basis: 'estimate', from: photo }, solar: { basis: 'measured', from: plan }, pavilion: { basis: 'measured', from: plan }, tunnels: { basis: 'estimate', from: 'ตำแหน่งสมมติ' }, tunnelHalf: { basis: 'estimate', from: 'สมมติ' }, voms: { basis: 'estimate', from: 'ตำแหน่งสมมติ' }, vomHalf: { basis: 'estimate', from: 'สมมติ' },
};
