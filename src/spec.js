// ตัวเลขทั้งหมดของราชมังคลากีฬาสถาน หน่วยเป็นเมตร แก้ที่นี่แล้วโมเดล เว็บ และที่นั่งเปลี่ยนตามทั้งหมด
// แกนของสนาม: u = ข้างสนามฝั่งตะวันออก, v = ปลายสนามฝั่งเหนือ, z = สูง  (วัดเชิงขั้วรอบจุด C)
export const SPEC = {
  id: 'rajamangala',
  // จุด C (ศูนย์กลางวงถนนรอบสนามจาก OSM) เทียบจุดอ้างอิงแผนที่ และมุมเอียงของสนามที่วัดจากภาพดาวเทียม
  center: { e: -10.6, n: 9.7 }, tiltDeg: 10.7,
  pitchOffsetU: 8,                       // กลางสนามหญ้าอยู่ถัดจาก C ไปทางตะวันออก 8 ม.
  pitch: { w: 68, l: 105, grassW: 72, grassL: 108 },
  track: { straight: 84.39, r: 36.5, lane: 1.22, lanes: 8 },
  inner: { a: 66, b: 92, n: 2.4 },       // กำแพงหน้าอัฒจันทร์ (superellipse รอบกลางสนามหญ้า)
  rim: { ns: 120, ew: 133.6 },           // รัศมีขอบบนอัฒจันทร์
  col: { ew: 117, ns: 114.5 },           // แนวเสาซุ้มโค้ง
  bays: 64,                              // นับจากซี่บนหลังคาในภาพดาวเทียม (ระยะ ~13.2 ม.)
  tiers: [
    { name: 1, d: 2.0, rows: 20, depth: 0.85, z: 2.70, rise: 0.44 },
    { name: 2, d: 20.5, rows: 24, depth: 0.85, z: 14.4, rise: 0.47 },
    { name: 3, d: 42.2, rows: 21, depth: 0.85, z: 26.2, rise: 0.55 },
  ],
  walkway: { d0: 19.0, d1: 24, z: 11.5 },
  depthMax: 60.1, slab: 0.4,
  floors: [4.5, 8, 11.5, 15, 18.5],
  podium: { z: 4.5, r: 133.5, thick: 0.6 },
  arch: { ew: 22, ns: 15.5 },
  blocks: [{ at: 88.2, half: 6.8, id: 'N' }, { at: 271.8, half: 6.8, id: 'S' }], blockTop: 29,
  roof: { half: 80.5, ro: 137, inCx: 47.5, inR: 119, zoMid: 42.5, zoEnd: 25.5, ziMid: 45, ziEnd: 27 },
  towers: [{ r: 141, at: 47 }, { r: 141, at: -47 }], towerH: 58,
  stairs: [{ at: 62, half: 13 }, { at: 34, half: 13 }, { at: -34, half: 13 }, { at: -62, half: 13 }, { at: 180, half: 9 }],
  stairRun: 13.5,
  seatPitch: 0.5, aisle: 1.2,
};
