// พระบรมมหาราชวังและวัดพระแก้ว: เดินเข้าทางประตูวิเศษไชยศรี ผ่านสนามหญ้า เข้าพระระเบียง ออกไปหน้าพระที่นั่งจักรีและดุสิตมหาปราสาท
// เขตพระราชฐานชั้นในและสวนศิวาลัยไม่เปิดให้เข้าชมจริง จึงทำทรงย่อให้เห็นจากข้างบนเท่านั้น
import { place, CITY } from '../krung-parts.js';
import { SPEC as S } from './spec.js';
import { CHAKRI } from './chakri.js';
import wat from './wat.js'; import palace from './palace.js';
export const MATS = () => ({ ...CITY(), ...CHAKRI() });
export const { build, solids } = place(MATS, b => { palace(b); wat(b); }, [-330, 175, -300, 160]);
const R = (a, c, d, e) => [[a, d], [c, d], [c, e], [a, e]], at = (o, a, w) => R(o.u - a, o.u + a, o.v - w, o.v + w), T = S.terrace;
const K = S.chakri, ck = (x, y) => { const a = K.deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [K.u + c * x - s * y, K.v + s * x + c * y]; }, CR = (a, c, d, e) => [ck(a, d), ck(c, d), ck(c, e), ck(a, e)], HL = K.hall, GL = K.gallery, CO = K.core;
export const PLAN = { floors: [{ id: 'G', name: 'ลานวัดและลานวัง', z: .45, shapes: [
  { n: 'ลานวัดพระแก้ว', k: 'out', p: S.gallery.pts, go: [31, -24] }, { n: 'ฐานไพที', k: 'hall', p: R(T.u[0], T.u[1], T.v[0], T.v[1]), go: [31, -9], dz: 2 }, { n: 'พระศรีรัตนเจดีย์', k: 'void', p: R(-8, 8, -8, 8) },
  { n: 'พระมณฑป', k: 'room', p: at(S.mondop, 4.1, 4.1), go: [S.mondop.u + 2.8, S.mondop.v + 2.8], dz: 3.8 }, { n: 'ปราสาทพระเทพบิดร', k: 'room', p: at(S.pantheon, 11, 4), go: [S.pantheon.u + 4, S.pantheon.v], dz: 3.4 }, { n: 'พระอุโบสถ พระแก้วมรกต', k: 'main', p: at(S.ubosot, S.ubosot.li, S.ubosot.wi), go: [S.ubosot.u + 12, S.ubosot.v], dz: 2 },
  { n: 'หอพระมณเฑียรธรรม', k: 'room', p: at(S.monthien, 14.6, 6.4), go: [S.monthien.u, S.monthien.v], dz: .8 }, { n: 'พระวิหารยอด', k: 'room', p: at(S.yod, 3.4, 7.6), go: [S.yod.u, S.yod.v], dz: .6 }, { n: 'หอพระนาก', k: 'room', p: at(S.nak, 10.4, 4.4), go: [S.nak.u, S.nak.v], dz: .5 },
  { n: 'สนามหญ้าหน้าพระระเบียง', k: 'out', p: R(...S.lawn.u, ...S.lawn.v), go: [-80, 20] }, { n: 'สนามหน้าพระที่นั่งจักรี', k: 'out', p: R(...S.court.u, ...S.court.v), go: [-122, -104] }, { n: 'พระที่นั่งจักรีมหาปราสาท (ขึ้นบันไดหน้าไปชั้นกลาง)', k: 'void', p: CR(-43.6, 43.6, K.wing.v0, K.wing.v1) },
  { n: 'พระที่นั่งดุสิตมหาปราสาท', k: 'room', p: at(S.dusit, 15, 5), go: [S.dusit.u, S.dusit.v + 4], dz: 1.6 }, { n: 'พระที่นั่งอมรินทรวินิจฉัย', k: 'room', p: at(S.amarin, 8.5, 14.6), go: [S.amarin.u, S.amarin.v + 6], dz: 1 }, { n: 'ศาลาสหทัยสมาคม', k: 'void', p: at({ u: -68.2, v: -33 }, 33, 9) }, { n: 'พระที่นั่งบรมพิมาน (ไม่เปิดให้เข้า)', k: 'void', p: R(14, 98, -168, -108) },
] }, { id: 'C', name: 'พระที่นั่งจักรี ชั้นกลาง', z: K.z.mid, shapes: [
  { n: 'โถงหน้า', k: 'main', p: CR(-CO.fw + .5, CO.fw - .5, CO.v0, CO.fv - .5), go: ck(0, 9) }, { n: 'มุขกระสันตะวันตก', k: 'room', p: CR(-GL.u1, -GL.u0, GL.v0, GL.v1), go: ck(-9.4, GL.dv) }, { n: 'มุขกระสันตะวันออก', k: 'room', p: CR(GL.u0, GL.u1, GL.v0, GL.v1), go: ck(9.4, GL.dv) }, { n: 'ท้องพระโรงกลาง', k: 'main', p: CR(-HL.a, HL.a, HL.v0, HL.v1), go: ck(0, -12) }, { n: 'มุขตะวันตก (ไม่เปิดให้เข้า)', k: 'void', p: CR(-43.6, -31.6, K.wing.v0, K.wing.v1) }, { n: 'มุขตะวันออก (ไม่เปิดให้เข้า)', k: 'void', p: CR(31.6, 43.6, K.wing.v0, K.wing.v1) },
] }] };
export const SPOTS = [
  { id: 'lawn', name: 'สนามหญ้าหน้าพระระเบียง', mode: 'walk', uv: [-92, 14, .2], to: [-4, 0, 17] },
  { id: 'gate', name: 'ประตูวิเศษไชยศรี', mode: 'walk', uv: [-114, 74, .1], to: [-30, -4, 15] },
  { id: 'chedi', name: 'หน้าพระศรีรัตนเจดีย์', mode: 'walk', uv: [-19.4, -22, .45], to: [12, 4, 17] },
  { id: 'court', name: 'ลานหน้าพระอุโบสถ', mode: 'walk', uv: [60, -25, .45], to: [20, -8, 13] },
  { id: 'yak', name: 'ยักษ์ทวารบาล', mode: 'walk', uv: [-10.6, -24.6, .45], to: [-15.6, -31.4, 4.2] },
  { id: 'emerald', name: 'ในพระอุโบสถ', mode: 'walk', inside: true, uv: [44, -52.1, 2.5], to: [4.7, -52.1, 7] },
  { id: 'north', name: 'ข้างนครวัดจำลอง', mode: 'walk', uv: [38, 34, .45], to: [14, 6, 13] },
  { id: 'chakri', name: 'หน้าพระที่นั่งจักรีมหาปราสาท', mode: 'walk', uv: [...ck(17, 40), .26], to: [...ck(-3, 8), 15] },
  { id: 'chakri-hall', name: 'ท้องพระโรงกลาง พระที่นั่งจักรี', mode: 'walk', inside: true, uv: [...ck(0, -9.4), K.z.mid], to: [...ck(0, -30), K.z.mid + 5.6] },
  { id: 'chakri-west', name: 'มุขกระสันตะวันตก พระที่นั่งจักรี', mode: 'walk', inside: true, uv: [...ck(-10, -4.6), K.z.mid], to: [...ck(-28, 2), K.z.mid + 3.6] },
  { id: 'dusit', name: 'หน้าพระที่นั่งดุสิตมหาปราสาท', mode: 'walk', uv: [-190, -112, .1], to: [-206, -148, 16] },
  { id: 'air', name: 'บินเหนือวัดพระแก้ว', mode: 'drone', uv: [-86, 78, 46], to: [26, -14, 10] },
  { id: 'eave', name: 'ระดับยอดหลังคาพระอุโบสถ', mode: 'drone', uv: [88, -98, 33], to: [16, -6, 16] },
  { id: 'throne', name: 'บินเหนือหมู่พระที่นั่ง', mode: 'drone', uv: [-236, -86, 42], to: [-120, -160, 12] },
  { id: 'sky', name: 'บินเหนือพระบรมมหาราชวัง', mode: 'drone', uv: [-250, 170, 130], to: [-40, -60, 0] },
];
