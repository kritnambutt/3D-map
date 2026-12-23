// อิมแพ็ค ฟอรั่ม (ฮอลล์ 4) + อาคารจอดรถ P2 + โรงแรมโนโวเทล: เมตร, องศา  u = ตะวันออก, v = เหนือ ของแนวตึก
export const SPEC = {
  id: 'impact-forum', center: { e: -79.55, n: 439.7 }, tiltDeg: -20.5, half: [110.5, 59.4],
  floor: .3, z2: 7, ceil: 12, roof: [13.6, 15], hall4: { u: [-86, 19.6], v: [-57.8, 57.8] }, banquet: { u: [-54, 20], v: [-46, 46], split: -17 }, grand: { u: [60, 108], v: [-8, 28] },
  wedge: { tip: [-129, 36, .7], top: [-127, -9, 18.5], back: [-108, -9, 16], end: [-110, 24, .7] }, pool: [[-137.4, -46], [-131, -52], [-129.6, -9], [-130.8, 39], [-134, 46], [-137.4, 34]],
  p2: { u: [-118.4, 2.6], v: [-92.8, -60.8], levels: 8, h: 2.9 }, novotel: { u: [122.6, 140], v: [-56, 50], floors: 10, h: 41 },
};
const guide = 'แปลนชั้น 1-2 ของ IMPACT Forum บน impact.co.th (ภาพเฉียง อ่านสัดส่วนเทียบกรอบอาคาร)', photo = 'ประมาณจาก Street View (±15%)';
export const SOURCES = {
  center: { basis: 'measured', from: 'OSM way 156639198' }, tiltDeg: { basis: 'measured', from: 'OSM way 156639198' }, half: { basis: 'measured', from: 'OSM way 156639198' }, floor: { basis: 'estimate', from: photo }, z2: { basis: 'estimate', from: photo }, ceil: { basis: 'source', from: 'คู่มือ: ฮอลล์ 4 สูง 5 ม.' }, roof: { basis: 'estimate', from: photo },
  hall4: { basis: 'source', from: 'คู่มือ: ฮอลล์ 4 ขนาด 105.6 × 115.6 ม.' }, banquet: { basis: 'estimate', from: guide }, grand: { basis: 'estimate', from: guide }, wedge: { basis: 'estimate', from: photo + ' และภาพดาวเทียม' }, pool: { basis: 'estimate', from: photo + ' และภาพดาวเทียม' },
  p2: { basis: 'estimate', from: 'กรอบจาก OSM way 151982342 จำนวนชั้นคำนวณจาก 2,200 คันร่วมกับพื้นที่ใต้อาคาร' }, novotel: { basis: 'measured', from: 'กรอบจาก OSM way 151982337 จำนวนชั้นและความสูง' + photo },
};
