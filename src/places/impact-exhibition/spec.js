// อิมแพ็ค เอ็กซิบิชั่น เซ็นเตอร์ ฮอลล์ 5-12: ตัวเลขที่ใช้สร้างโมเดล (เมตร, องศา)  u = ตะวันออก, v = เหนือ ของแนวตึก
export const SPEC = {
  id: 'impact-exhibition', center: { e: 140.33, n: 241.13 }, tiltDeg: -20.5, floor: .9,
  a: { u: [-36, 48], v: [-234, 6], split: [-174, -114, -54], edge: 17.6, crown: 24.6, roofU: [-46, 65] }, // ฮอลล์ 5-8
  b: { u: [-34, 86], v: [8, 232], split: [64, 120, 176], edge: 12.4, crown: 19.2, roofU: [-41, 99], colU: [6, 46], colStep: 18.67 }, // ฮอลล์ 9-12
  z2: 6,
  lobbyA: [[-73, -44, -234, -171], [-73, -44, -171, -111], [-55.5, -44, -111, -54], [-55.5, -44, -54, 6]], lobbyB: [-74, -40, 44, 200],
  canopyA: [-96.5, -234, -111], canopyB: [-94.5, 44, 200], canopyZ: [10.6, 14.4],
  phoenix: { u: [-69.6, -51.5], v: [111, 169] }, venus: { u: [-73, -50], v: [-233, -179] },
  amber: [['Amber 1', -76, -55.5, -111, -95], ['Amber 2', -76, -55.5, -19, -2], ['Amber 3', -76, -55.5, -2, 16]],
};
const guide = 'แปลนใน Facility Guide ของ IMPACT Exhibition Center เทียบสเกลจากขนาดฮอลล์', photo = 'ประมาณจาก Street View (±15%)', osm = 'OSM way 175314196 และ 175314197';
export const SOURCES = {
  center: { basis: 'measured', from: osm }, tiltDeg: { basis: 'measured', from: osm }, floor: { basis: 'estimate', from: photo + ' แท่นหินดำหน้าตึก' }, a: { basis: 'source', from: 'คู่มือ: ฮอลล์ 5-8 ขนาด 60 × 84 ม. สูงโล่ง 21 ม. ความสูงหลังคา ' + photo }, b: { basis: 'source', from: 'คู่มือ: ฮอลล์ 9-10 และ 11-12 ขนาด 120 × 112 ม. สูง 10-16 ม. มีเสาสองแถว ระยะเสา' + photo }, z2: { basis: 'estimate', from: photo },
  lobbyA: { basis: 'source', from: guide }, lobbyB: { basis: 'source', from: guide }, canopyA: { basis: 'measured', from: osm }, canopyB: { basis: 'measured', from: osm }, canopyZ: { basis: 'estimate', from: photo }, phoenix: { basis: 'source', from: guide }, venus: { basis: 'source', from: guide }, amber: { basis: 'source', from: guide },
};
