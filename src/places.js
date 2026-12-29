// รายชื่อสถานที่ของแต่ละย่าน เพิ่มสถานที่ใหม่ที่นี่ (ย่านเองอยู่ใน src/areas.js)
// แต่ละที่มี: จุดศูนย์กลาง+มุมเอียง, build() สร้างโมเดล, solids(u,v) สำหรับเดิน, spots จุดชม, view มุมมองรอบอาคาร
import { SPEC as RAJ } from './spec.js';
import { solids as rajSolids, buildSeats } from './bowl.js';
import { buildStadium } from './stadium.js';
import * as indoor from './places/indoor-huamark/model.js';
import { SPEC as INDOOR } from './places/indoor-huamark/spec.js';
import * as pool from './places/pool-huamark/model.js';
import { SPEC as POOL } from './places/pool-huamark/spec.js';
import * as arena from './places/impact-arena/model.js';
import { SPEC as ARENA } from './places/impact-arena/spec.js';
import * as p3 from './places/parking-p3/model.js';
import { SPEC as P3 } from './places/parking-p3/spec.js';
import * as outlet from './places/outlet-square/model.js';
import { SPEC as OUTLET } from './places/outlet-square/spec.js';
import * as cosmo from './places/cosmo-bazaar/model.js';
import { SPEC as COSMO } from './places/cosmo-bazaar/spec.js';
import * as forum from './places/impact-forum/model.js';
import { SPEC as FORUM } from './places/impact-forum/spec.js';
import * as portal from './places/the-portal/model.js';
import { SPEC as PORTAL } from './places/the-portal/spec.js';
import * as exhib from './places/impact-exhibition/model.js';
import { SPEC as EXHIB } from './places/impact-exhibition/spec.js';
import * as chal from './places/impact-challenger/model.js';
import { SPEC as CHAL } from './places/impact-challenger/spec.js';
import * as sanam from './places/sanam-luang/model.js';
import { SPEC as SANAM } from './places/sanam-luang/spec.js';
import * as palace from './places/grand-palace/model.js';
import { SPEC as PALACE } from './places/grand-palace/spec.js';
import * as mount from './places/golden-mount/model.js';
import { SPEC as MOUNT } from './places/golden-mount/spec.js';
import * as loha from './places/loha-prasat/model.js';
import { SPEC as LOHA } from './places/loha-prasat/spec.js';
import * as suthat from './places/wat-suthat/model.js';
import { SPEC as SUTHAT } from './places/wat-suthat/spec.js';
import * as pho from './places/wat-pho/model.js';
import { SPEC as PHO } from './places/wat-pho/spec.js';
import * as mahathat from './places/wat-mahathat/model.js';
import { SPEC as MAHATHAT } from './places/wat-mahathat/spec.js';
import * as rakhang from './places/wat-rakhang/model.js';
import { SPEC as RAKHANG } from './places/wat-rakhang/spec.js';
import * as kalaya from './places/wat-kalayanamit/model.js';
import { SPEC as KALAYA } from './places/wat-kalayanamit/spec.js';
import * as demo from './places/democracy-monument/model.js';
import * as yaowarat from './places/yaowarat/model.js';
import { SPEC as YAOWARAT } from './places/yaowarat/spec.js';
import { SPEC as DEMO } from './places/democracy-monument/spec.js';
import * as wat from './places/wat-arun/model.js';
import { SPEC as WAT } from './places/wat-arun/spec.js';
import * as rama8 from './places/rama8-bridge/model.js';
import { SPEC as RAMA8 } from './places/rama8-bridge/spec.js';
import * as icon from './places/iconsiam/model.js';
import { SPEC as ICON } from './places/iconsiam/spec.js';
import * as asia from './places/asiatique/model.js';
import { SPEC as ASIA } from './places/asiatique/spec.js';
import * as rooms from './places/hua-mak-rooms.js';
// ห้องในโถงเติมเข้าไปในโมเดลเดิม: รวมรูปทรงและพื้นที่ชน
const withRooms = (build, solids, R) => ({ build: () => { const g = build(), r = R.build(); r.name = 'rooms'; g.add(r); return g; }, solids: (u, v) => { const a = solids(u, v), b = R.solids(u, v); return b.length ? [...a, ...b] : a; } });
// จุดชม: ตำแหน่งในแกนสนาม [มุมรอบสนาม°, รัศมี, สูง] และมุมที่หันไปมอง
const RAJ_SPOTS = [
  { id: 'pitch', name: 'กลางสนามหญ้า', mode: 'walk', at: [0, 8, 0], look: [180, 60, 20] },
  { id: 'east', name: 'อัฒจันทร์ตะวันออก ชั้นบน', mode: 'walk', at: [2.8, 124, 34], look: [180, 40, 4] },
  { id: 'west', name: 'อัฒจันทร์ตะวันตก ใต้หลังคา', mode: 'walk', at: [160.5, 91, 20], look: [350, 60, 8] },
  { id: 'track', name: 'ลู่วิ่งหน้าอัฒจันทร์เหนือ', mode: 'walk', at: [80, 84, 0], look: [235, 90, 14] },
  { id: 'arch', name: 'โถงใต้ซุ้มโค้ง', mode: 'walk', at: [14, 113.5, 4.5], look: [40, 112, 9] },
  { id: 'plaza', name: 'ลานหน้าสนาม', mode: 'walk', at: [33, 178, 0], look: [24, 110, 22] },
  { id: 'roof', name: 'บินเหนือหลังคา', mode: 'drone', at: [214, 175, 78], look: [20, 40, 8] },
];
// reach = รัศมีที่ต้องคำนวณพื้นและกำแพง, pin = ความสูงหมุด, seatsWithin = ระยะที่เริ่มวาดที่นั่ง, view = [มุมมองกล้อง, จุดที่มอง] แบบ [มุม°, รัศมี, สูง]
export const HUA_MAK = [
  { id: 'rajamangala', name: 'ราชมังคลากีฬาสถาน', sub: 'หัวหมาก บางกะปิ กรุงเทพฯ', center: RAJ.center, tiltDeg: RAJ.tiltDeg, reach: 170, pin: 62, spots: RAJ_SPOTS, view: [[38, 330, 165], [0, 0, 8]],
    ...withRooms(() => buildStadium({ seatsData: buildSeats() }), rajSolids, rooms.rajRooms), plan: rooms.RAJ_PLAN, facts: g => [['ที่นั่งในโมเดล', g.userData.seats.seats.length], ['เปิดใช้งาน', 'พ.ศ. 2541'], ['ขอบอัฒจันทร์สูงสุด', '≈ 38 ม.'], ['หอไฟ', '≈ 58 ม.']] },
  { id: 'indoor-huamark', name: 'อินดอร์สเตเดียม หัวหมาก', sub: 'ศูนย์กีฬาหัวหมาก บางกะปิ กรุงเทพฯ', center: INDOOR.center, tiltDeg: INDOOR.tiltDeg, reach: 84, pin: 40, seatsWithin: 62, spots: indoor.SPOTS, view: [[118, 165, 78], [0, 0, 10]],
    ...withRooms(indoor.build, indoor.solids, rooms.indoorRooms), plan: rooms.INDOOR_PLAN, facts: g => [['ที่นั่งในโมเดล', g.userData.seats], ['เปิดใช้งาน', 'พ.ศ. 2509'], ['ความจุตามข้อมูล', '6,000–8,000'], ['ยอดหลังคา', '≈ 32 ม.']] },
  { id: 'pool-huamark', name: 'สระว่ายน้ำ กกท.', sub: 'ศูนย์กีฬาหัวหมาก บางกะปิ กรุงเทพฯ', center: POOL.center, tiltDeg: POOL.tiltDeg, reach: 82, pin: 32, seatsWithin: 260, spots: pool.SPOTS, view: [[62, 135, 62], [0, 0, 6]],
    ...withRooms(pool.build, pool.solids, rooms.poolRooms), plan: rooms.POOL_PLAN, facts: g => [['ที่นั่งในโมเดล', g.userData.seats], ['ความจุตามข่าว', '3,000'], ['สระแข่งขัน', '50 × 25 ม. 10 ลู่'], ['ยอดหลังคา', '≈ 22 ม.']] },
];
// ---------- อิมแพ็ค เมืองทองธานี ----------
// จุดชมของตึกอิมแพ็คบอกเป็นแกนอาคาร uv: [ตะวันออก, เหนือ, สูง] แล้วแปลงเป็น [มุม, รัศมี, สูง]
const pol = ([u, v, z]) => [Math.atan2(v, u) * 180 / Math.PI, Math.hypot(u, v), z], uv = L => L.map(s => ({ ...s, at: pol(s.uv), look: pol(s.to) }));
// events = ผังงานที่สลับได้, plan = แปลนแต่ละชั้น, event = งานที่เปิดไว้ตอนแรก
const imp = (m, S, o) => ({ id: S.id, center: S.center, tiltDeg: S.tiltDeg, spots: uv(m.SPOTS), build: m.build, solids: m.solids, plan: m.PLAN, events: m.EVENTS, setSolids: m.setEvent, event: m.EVENTS?.[0]?.id, sub: 'อิมแพ็ค เมืองทองธานี', ...o, view: (o.view || []).map(pol) });
export const MUANG_THONG = [
  imp(arena, ARENA, { name: 'อิมแพ็ค อารีน่า', reach: 112, pin: 40, seatsWithin: 130, view: [[-110, -190, 92], [0, 0, 8]], facts: () => [['อัฒจันทร์ถาวร', arena.seatCount().toLocaleString('en') + ' ที่นั่ง'], ['ห้อง VIP', '24 ห้อง 522 ที่นั่ง'], ['คอนเสิร์ตจุได้', '11,695 ถึง 12,112 ที่นั่ง'], ['พื้นราบ', '71 × 45 ม. สูง 21 ม.'], ['เปิดใช้งาน', 'ธ.ค. 2541']] }),
  imp(chal, CHAL, { name: 'อิมแพ็ค ชาเลนเจอร์ 1-3', reach: 290, pin: 34, eventWithin: 300, view: [[330, -330, 190], [0, 0, 8]], facts: () => [['พื้นที่ 3 ฮอลล์', '60,000 ตร.ม.'], ['ขนาดต่อฮอลล์', '131 × 153 ม.'], ['สูงโล่ง', '10-25.75 ม.'], ['ที่จอดใต้ฮอลล์', '2,000 คัน'], ['เปิดใช้งาน', '2549']] }),
  imp(exhib, EXHIB, { name: 'อิมแพ็ค ฮอลล์ 5-12', reach: 280, pin: 30, seatsWithin: 200, eventWithin: 300, view: [[-330, -300, 180], [0, 0, 8]], facts: () => [['ฮอลล์ 5-8', '4 × 5,000 ตร.ม. ไร้เสา'], ['สูงโล่งฮอลล์ 5-8', '21 ม.'], ['ฮอลล์ 9-12', '27,000 ตร.ม.'], ['สูงโล่งฮอลล์ 9-12', '10-16 ม.']] }),
  imp(forum, FORUM, { name: 'อิมแพ็ค ฟอรั่ม (ฮอลล์ 4)', reach: 190, pin: 28, seatsWithin: 160, eventWithin: 160, view: [[-260, -190, 110], [0, 0, 6]], facts: () => [['ฮอลล์ 4', '105.6 × 115.6 ม.'], ['พื้นที่ฮอลล์ 4', '11,165 ตร.ม.'], ['ที่จอด P2', '2,200 คัน'], ['โนโวเทล', '380 ห้อง']] }),
  imp(portal, PORTAL, { name: 'เดอะ พอร์ทัล', reach: 62, pin: 30, view: [[-80, 80, 52], [0, 0, 8]], facts: () => [['จำนวนชั้น', '4'], ['พื้นที่', 'กว่า 8,000 ตร.ม.'], ['เชื่อมกับ', 'อารีน่า ฮอลล์ 5-12 ชาเลนเจอร์']] }),
  imp(cosmo, COSMO, { name: 'คอสโม บาซาร์', reach: 100, pin: 36, view: [[-150, -110, 74], [0, 0, 10]], facts: () => [['ที่จอดรถ', '2,200 คัน'], ['ชั้นในโมเดล', '7 (ประมาณ)']] }),
  imp(outlet, OUTLET, { name: 'เอาต์เล็ต สแควร์ และ คอสโม วอล์ก', reach: 200, pin: 18, view: [[120, -150, 74], [-10, 30, 3]], facts: () => [['ความยาวเอาต์เล็ต', '257 ม.'], ['ร้านในโมเดล', '45 (ประมาณ)']] }),
  imp(p3, P3, { name: 'อาคารจอดรถ P3 และลาน P5', reach: 60, pin: 30, view: [[-90, -80, 56], [0, 0, 8]], facts: () => [['P3', '1,330 คัน'], ['P5', '510 คัน']] }),
];
// ---------- ริมแม่น้ำเจ้าพระยา ----------
export const CHAO_PHRAYA = [
  imp(wat, WAT, { name: 'วัดอรุณราชวราราม', sub: 'ริมแม่น้ำเจ้าพระยา บางกอกใหญ่ กรุงเทพฯ', reach: 165, pin: 64, view: [[165, 70, 58], [0, 0, 20]], facts: () => [['ยอดพระปรางค์ในโมเดล', '≈ 57 ม.'], ['ข้อมูลทางการ', '81.85 ม.'], ['เส้นรอบฐาน', '234 ม.'], ['ปรางค์ทิศ', '4 องค์ ≈ 24 ม.']] }),
  imp(rama8, RAMA8, { name: 'สะพานพระราม 8', sub: 'บางยี่ขัน ถึง วัดสามพระยา กรุงเทพฯ', reach: 490, pin: 172, view: [[60, -330, 120], [40, 0, 62]], facts: () => [['ความยาวรวม', '475 ม.'], ['ช่วงกลาง', '300 ม.'], ['เสาสะพาน', '160 ม.'], ['สายเคเบิล', '84 เส้น'], ['เปิดใช้งาน', '7 พ.ค. 2545']] }),
  imp(icon, ICON, { gloss: icon.GLOSS, name: 'ไอคอนสยาม', sub: 'เจริญนคร คลองสาน กรุงเทพฯ', reach: 255, pin: 330, view: [[400, -190, 190], [10, 30, 90]], facts: () => [['ตึกสูงสุด', '317.95 ม. 70 ชั้น'], ['ตึกที่สอง', '272.2 ม. 52 ชั้น'], ['ผนังกระจกริมน้ำ', '≈ 300 ม.'], ['เปิดใช้งาน', '9 พ.ย. 2561']] }),
  imp(sanam, SANAM, { name: 'สนามหลวง', sub: 'ท้องสนามหลวง พระนคร กรุงเทพฯ', reach: 420, pin: 58, view: [[-120, 210, 130], [0, -110, 6]], facts: () => [['พระเมรุมาศสูง', '41.14 ม.'], ['ขนาดฐาน', '47.30 × 50.07 ม.'], ['พระที่นั่งทรงธรรม', '125.50 × 51 ม.'], ['แสดงตามภาพ', 'กลาง ธ.ค. 2569']] }),
  imp(palace, PALACE, { name: 'พระบรมมหาราชวังและวัดพระแก้ว', sub: 'ถนนหน้าพระลาน พระนคร กรุงเทพฯ', reach: 560, pin: 52, view: [[-150, 150, 96], [-10, -40, 6]], facts: () => [['พระศรีรัตนเจดีย์', '≈ 53 ม. (วัดจากภาพ)'], ['ปรางค์แปดองค์', 'หน้าวัด เรียงเหนือใต้'], ['พระแก้วมรกตสูง', '66 ซม.'], ['เข้าได้', 'พระอุโบสถ พระมณฑป จักรี ดุสิต อมรินทร์'], ['แนวกำแพงรอบ', '≈ 1.9 กม.']] }),
  imp(mount, MOUNT, { name: 'ภูเขาทอง วัดสระเกศ', sub: 'ป้อมปราบศัตรูพ่าย กรุงเทพฯ', reach: 230, pin: 84, view: [[-120, -110, 72], [0, 0, 34]], facts: () => [['สูงรวมเจดีย์', '77 ม. (ตามบทความ Kapook)'], ['ทางขึ้น', '344 ขั้น'], ['ทางเดินวน', '2 รอบ (ประมาณ)'], ['เข้าได้', 'ลานเจดีย์ วิหาร พระอุโบสถ']] }),
  imp(loha, LOHA, { name: 'โลหะปราสาท วัดราชนัดดาราม', sub: 'ถนนมหาไชย พระนคร กรุงเทพฯ', reach: 170, pin: 46, view: [[-62, 66, 46], [0, 0, 14]], facts: () => [['ยอดปราสาท', '37 ยอด (24 / 12 / 1)'], ['สูง', '36 ม.'], ['เดินได้', 'ใต้ซุ้ม ระเบียงชั้น 2 และ 3']] }),
  imp(suthat, SUTHAT, { name: 'วัดสุทัศน์และเสาชิงช้า', sub: 'ถนนบำรุงเมือง พระนคร กรุงเทพฯ', reach: 190, pin: 42, view: [[-110, 130, 78], [4, 0, 6]], facts: () => [['พระศรีศากยมุนี', 'สูงราว 8 ม.'], ['ถะหินจีน', '28 องค์'], ['เสาชิงช้าสูง', '≈ 21 ม.'], ['เข้าได้', 'พระวิหารหลวง พระอุโบสถ']] }),
  imp(pho, PHO, { name: 'วัดโพธิ์', sub: 'วัดพระเชตุพนวิมลมังคลาราม พระนคร กรุงเทพฯ', reach: 250, pin: 54, view: [[-150, -150, 90], [-40, 0, 6]], facts: () => [['พระพุทธไสยาส', 'ยาว 46 ม.'], ['พระมหาเจดีย์สี่รัชกาล', '≈ 42 ม.'], ['เข้าได้', 'วิหารพระนอน พระอุโบสถ วิหารทิศ']] }),
  imp(mahathat, MAHATHAT, { name: 'วัดมหาธาตุ', sub: 'ข้างสนามหลวง พระนคร กรุงเทพฯ', reach: 150, pin: 36, view: [[110, -84, 60], [0, 0, 6]], facts: () => [['พระวิหารและพระอุโบสถ', 'ขนานกันในพระระเบียงเดียว'], ['เข้าได้', 'พระวิหาร พระอุโบสถ พระมณฑป']] }),
  imp(rakhang, RAKHANG, { name: 'วัดระฆังโฆสิตาราม', sub: 'ริมแม่น้ำเจ้าพระยา บางกอกน้อย กรุงเทพฯ', reach: 170, pin: 44, view: [[140, 60, 54], [20, 0, 6]], facts: () => [['พระปรางค์', '≈ 31 ม. (ประมาณ)'], ['ลานระฆัง', '14 ใบ (ประมาณ)'], ['เข้าได้', 'พระอุโบสถ วิหารริมน้ำ ศาลาการเปรียญ']] }),
  imp(kalaya, KALAYA, { name: 'วัดกัลยาณมิตร', sub: 'ริมแม่น้ำเจ้าพระยา ธนบุรี กรุงเทพฯ', reach: 190, pin: 58, view: [[70, 160, 74], [0, 0, 12]], facts: () => [['หลวงพ่อโต หน้าตัก', '11.75 ม.'], ['สูง', '15.44 ม.'], ['เข้าได้', 'พระวิหารหลวง วิหารน้อย พระอุโบสถ']] }),
  imp(yaowarat, YAOWARAT, { name: 'ถนนเยาวราช', sub: 'ไชน่าทาวน์ สัมพันธวงศ์ กรุงเทพฯ', reach: 480, pin: 40, view: [[-190, -90, 74], [20, 0, 6]], facts: () => [['ถนนกว้าง', '20 ม. (Wikipedia)'], ['ช่วงที่เดินได้', '≈ 800 ม. จากแยกราชวงศ์'], ['ป้ายไฟ', `${yaowarat.SIGNS.length} ป้าย (ชื่อร้านแต่งขึ้น)`], ['แผงอาหาร', `${yaowarat.STALLS.length} แผง`]] }),
  imp(demo, DEMO, { name: 'อนุสาวรีย์ประชาธิปไตย', sub: 'ถนนราชดำเนินกลาง พระนคร กรุงเทพฯ', reach: 265, pin: 44, view: [[-92, -84, 52], [0, 0, 7]], facts: () => [['ปีกสูง', '24 ม. สี่ด้าน'], ['ปืนใหญ่เล็กรอบวง', '75 กระบอก'], ['ลานวงกลม', '≈ 60 ม.'], ['เปิด', '24 มิ.ย. พ.ศ. 2483']] }),
];
// ---------- เอเชียทีค ----------
export const ASIATIQUE = [
  imp(asia, ASIA, { name: 'เอเชียทีค เดอะ ริเวอร์ฟรอนท์', sub: 'ริมแม่น้ำเจ้าพระยา บางคอแหลม กรุงเทพฯ', reach: 235, pin: 66, view: [[-150, 260, 105], [10, 10, 14]], facts: () => [['ชิงช้าสวรรค์', '≈ 60 ม. 42 กระเช้า'], ['หอชิงช้าแดง', '135 ม.'], ['โดมหกเหลี่ยม', '≈ 50 ม.'], ['โกดังริมน้ำ', '3 หลัง เดินเข้าได้'], ['เปิดใช้งาน', '27 เม.ย. 2555']] }),
];
