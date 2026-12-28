// ประกอบย่านหนึ่งย่าน: ใช้ทั้งในเว็บ (main.js) และตอนคำนวณแสง (tools/bake.mjs)
import * as THREE from 'three';
import { buildContext } from './context.js';
import { AREAS } from './areas.js';
import { real } from '3d-engine/look/surface.js';
import { mirrorPatch } from '3d-engine/look/mirror.js';
import { nightMat } from './night.js';
// เส้นไฟ: เรืองแสงตามสีที่ย้อม
const GLOW = { key: 'glow', patch: s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif'); } };
const dress = root => root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { if (m.isMeshStandardMaterial && !m.userData.surface) real(m, null, m.userData.glow ? GLOW : m.userData.mirror ? mirrorPatch(m.userData.mirror) : undefined); nightMat(m, o.name); } }); // วัสดุที่ไม่ได้เลือกผิวก็ยังรับแสงฟ้าและแสงสะท้อน
export function buildArea(id = 'hua-mak') {
  const A = AREAS.find(a => a.id === id), root = new THREE.Group(), ctx = buildContext(A.osm, A.ctx), lamps = []; root.add(ctx);
  for (const p of A.places) { const g = p.group = p.build(); g.position.set(p.center.e, 0, -p.center.n); g.rotation.y = p.tiltDeg * Math.PI / 180; root.add(g); g.updateMatrixWorld(true); p.inv = g.matrixWorld.clone().invert(); p.toWorld = (deg, r, z) => new THREE.Vector3(r * Math.cos(deg * Math.PI / 180), z, -r * Math.sin(deg * Math.PI / 180)).applyMatrix4(g.matrixWorld);
    // ผังงานสลับได้: ของที่เพิ่งสร้างต้องแต่งผิวและไม่เข้าร่วมการคำนวณแสงล่วงหน้า
    g.userData.dress = e => { dress(e); e.traverse(o => { o.userData.noBake = true; }); };
    for (const l of g.userData.lamps || []) lamps.push({ c: new THREE.Vector3(...l.c).applyMatrix4(g.matrixWorld).toArray(), r: l.r, power: l.power, fill: l.fill || 0, at: l.at.map(q => new THREE.Vector3(...q).applyMatrix4(g.matrixWorld).toArray()) }); }
  dress(root); root.updateMatrixWorld(true); return { area: A, root, ctx, lamps };
}
