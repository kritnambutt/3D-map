// ของใช้ร่วมกันของทุกสถานที่: วัสดุ ลายผ้าใบ ที่นั่ง
import * as THREE from 'three';
import { Mesher } from './mesher.js';
import { seatGeometry } from './stadium.js';
import { skin } from './assets/skins.js';
export const RAD = Math.PI / 180, TAU = Math.PI * 2;
export const adiff = (a, b) => { const d = (((a - b) % TAU) + TAU) % TAU; return d > Math.PI ? d - TAU : d; };
export const P = (r, th, y) => [r * Math.cos(th), y, -r * Math.sin(th)];

export function canvasTex(w, h, draw, repeat = false) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// ชุดวัสดุ: kit({ชื่อ: [สี, ตัวเลือกวัสดุ, ผิวจากคลัง, ตัวเลือกผิว]}) คืน { M, m, add(root) } โดย m[ชื่อ] คือ Mesher
export function kit(defs) {
  const M = {}, m = {};
  for (const [n, [color, o = {}, sk, so]] of Object.entries(defs)) { M[n] = sk ? skin(sk, { color, ...so }, { name: n, ...o }) : new THREE.MeshStandardMaterial({ name: n, color, roughness: .9, side: THREE.DoubleSide, ...o }); m[n] = new Mesher(); }
  const add = root => { for (const n in m) if (m[n].p.length) { const x = m[n].mesh(M[n], n); if (M[n].transparent) x.castShadow = false; root.add(x); } };
  return { M, m, add };
}
export const plane = (tex, w, h, x, y, z, name, o = {}) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, color: tex ? 0xffffff : 0x888888, roughness: .8, ...o })); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.receiveShadow = true; q.name = name; return q; };
// ที่นั่ง: list = [{u, v, z, face, c}] แยกกลุ่มตาม key เพื่อให้กล้องตัดส่วนที่มองไม่เห็นออกได้
export function seatGroup(list, colors) {
  const g = new THREE.Group(); g.name = 'seats'; const geo = seatGeometry(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .45, vertexColors: true, name: 'seat' });
  const by = new Map(); for (const s of list) (by.get(s.key) || by.set(s.key, []).get(s.key)).push(s);
  const o = new THREE.Object3D(), c = new THREE.Color(), cs = colors.map(x => new THREE.Color(x));
  for (const [k, L] of by) { const im = new THREE.InstancedMesh(geo, mat, L.length); im.name = k; L.forEach((q, i) => { o.position.set(q.u, q.z, -q.v); o.rotation.y = q.face; o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.copy(cs[q.c]).multiplyScalar(.9 + ((i * 7919) % 97) / 97 * .16)); }); im.receiveShadow = true; im.computeBoundingSphere(); g.add(im); }
  return g;
}
