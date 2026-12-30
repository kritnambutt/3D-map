// รายชื่อย่าน: เปิดทีละย่าน แต่ละย่านมีจุดอ้างอิง ผังถนน แสง และรายชื่อสถานที่ของตัวเอง
import huaMakOsm from '../data/hua-mak.osm.json';
import muangThongOsm from '../data/muang-thong.osm.json';
import { HUA_MAK, MUANG_THONG, CHAO_PHRAYA, ASIATIQUE } from './places.js';
import { HUA_MAK_CTX } from './places/hua-mak-ctx.js';
import { MUANG_THONG_CTX } from './places/muang-thong-ctx.js';
import { CTX as CHAO_PHRAYA_CTX, OSM as chaoPhrayaOsm } from './places/chao-phraya-ctx.js';
import { CTX as ASIATIQUE_CTX, OSM as asiatiqueOsm } from './places/asiatique-ctx.js';
// home = [จุดมอง x, z, ระยะกล้องจอตั้ง, จอนอน], sun = [ศูนย์กลางเงา x, z, ครึ่งความกว้าง], reach = โดรนไปได้ไกลจากศูนย์กลางเท่าไร
// ย่านใหญ่เพิ่มได้: shot = [ทิศกล้อง, ระยะ, จุดที่มอง, ความใสของอากาศ] ของภาพหน้าเปิด, pan = ลากแผนที่ออกจากศูนย์กลางได้กี่ส่วนของ reach, wide = เงาและระยะมองปรับตามความสูงกล้อง, zones = ไฟล์แสงแยกรายสถานที่ (โหลดเมื่อเข้าใกล้ ดู main.js), light = ไฟล์แสงของทั้งย่านแยกไว้ใน map/ โหลดตอนเปิดย่าน
export const AREAS = [
  { id: 'hua-mak', name: 'ราชมังคลากีฬาสถาน', sub: 'หัวหมาก บางกะปิ กรุงเทพฯ', osm: huaMakOsm, places: HUA_MAK, ctx: HUA_MAK_CTX, home: [75, -85, 1080, 640], sun: [45, -95, 330], center: [0, 0], reach: 1100 },
  { id: 'muang-thong', name: 'อิมแพ็ค เมืองทองธานี', sub: 'ปากเกร็ด นนทบุรี', osm: muangThongOsm, places: MUANG_THONG, ctx: MUANG_THONG_CTX, home: [85, -90, 1500, 900], sun: [85, -110, 520], center: [80, -100], reach: 1200, light: true },
  { id: 'chao-phraya', name: 'ริมแม่น้ำเจ้าพระยา', sub: 'พระราม 8 สนามหลวง ราชดำเนิน ถึงคลองสาน กรุงเทพฯ', osm: chaoPhrayaOsm, places: CHAO_PHRAYA, ctx: CHAO_PHRAYA_CTX, home: [-100, 600, 6500, 6000], shot: [[.42, .42, .81], 4750, [100, 900], 1.9], sun: [-1145, 420, 420], center: [50, 0], reach: 3300, pan: .9, wide: true, zones: ['wat-arun', 'rama8-bridge', 'iconsiam', 'sanam-luang', 'grand-palace', 'golden-mount', 'loha-prasat', 'wat-suthat', 'wat-pho', 'wat-mahathat', 'wat-rakhang', 'wat-kalayanamit', 'yaowarat', 'democracy-monument'] },
  { id: 'asiatique', name: 'เอเชียทีค เดอะ ริเวอร์ฟรอนท์', pin: 'เอเชียทีค', sub: 'เจริญกรุง บางคอแหลม กรุงเทพฯ', osm: asiatiqueOsm, places: ASIATIQUE, ctx: ASIATIQUE_CTX, home: [-60, 0, 1500, 900], shot: [[-.62, .55, -.56], 760, [-70, 10], 1.6], sun: [-80, 0, 420], center: [-80, 0], reach: 1500, wide: true, zones: ['asiatique'] },
];
