// คำนวณแสงฟ้าและแสงสะท้อนล่วงหน้า → data/<ย่าน>.light.bin (ต้องมี Python ที่ลง embreex numpy)
//   node tools/bake.mjs hua-mak [python]
//   ย่านที่มี lightZones ใน extra.json ได้ไฟล์แยกรายสถานที่ data/<ย่าน>.<สถานที่>.light.bin   ทำทีละที่: node tools/bake.mjs chao-phraya python3 wat-arun
import { oneThree } from '3d-engine/bundle';
import { build } from 'esbuild'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const area = process.argv[2] || 'hua-mak', py = process.argv[3] || 'python3', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-'));
await build({ stdin: { contents: `export { buildArea } from './src/area.js'; export { sunDir, SUN } from '3d-engine/look/light.js'; export { LIGHT } from '3d-engine/look/surface.js'; export * as THREE from 'three';`, resolveDir: process.cwd() }, bundle: true, plugins: [oneThree], format: 'esm', outfile: tmp + '/s.mjs', loader: { '.json': 'json', '.webp': 'empty', '.bin': 'empty' }, define: { 'globalThis.__BAKE__': 'true' } });
const { buildArea, sunDir, SUN, THREE } = await import(pathToFileURL(tmp + '/s.mjs')); const { root, lamps } = buildArea(area); root.updateMatrixWorld(true);
const X = JSON.parse(fs.readFileSync(`data/${area}.extra.json`)); let n = 0; const tri = [], col = []; const v = new THREE.Vector3(), im = new THREE.Matrix4(), c = new THREE.Color(), chunks = [];
root.traverse(o => { if (!o.isMesh || o.userData.noBake) return; const g = o.geometry, p = g.attributes.position, ix = g.index, N = ix ? ix.count : p.count, mats = Array.isArray(o.material) ? o.material : [o.material], groups = Array.isArray(o.material) ? g.groups : [{ start: 0, count: N, materialIndex: 0 }];
  for (const gr of groups) { const m = mats[gr.materialIndex]; if (!m) continue; const alb = m.userData.albedo ? new THREE.Color(...m.userData.albedo) : m.color, kind = m.userData.bake ?? (m.transparent && m.opacity < .9 ? 2 : 0); if (kind === 2) continue; // 2 = แสงผ่าน, 1 = เปล่งแสงฟ้า
    const inst = o.isInstancedMesh ? o.count : 1, T = Math.floor(gr.count / 3), P = new Float32Array(inst * T * 9), K = new Float32Array(inst * T * 4);
    for (let i = 0; i < inst; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); if (o.instanceColor) o.getColorAt(i, c); else c.set(1, 1, 1); } else { im.copy(o.matrixWorld); c.set(1, 1, 1); }
      for (let t = 0; t < T; t++) { for (let k = 0; k < 3; k++) { const q = gr.start + t * 3 + k, id = ix ? ix.getX(q) : q; v.fromBufferAttribute(p, id).applyMatrix4(im); P.set([v.x, v.y, v.z], (i * T + t) * 9 + k * 3); } K.set([Math.min(.92, alb.r * c.r), Math.min(.92, alb.g * c.g), Math.min(.92, alb.b * c.b), kind], (i * T + t) * 4); } }
    tri.push(Buffer.from(P.buffer)); col.push(Buffer.from(K.buffer)); n += inst * T; } });
fs.writeFileSync(tmp + '/tri.f32', Buffer.concat(tri)); fs.writeFileSync(tmp + '/col.f32', Buffer.concat(col));
console.log('สามเหลี่ยม', n); const only = process.argv[4], jobs = X.lightZones ? Object.entries(X.lightZones).filter(([k]) => !only || k === only).map(([k, q]) => ({ step: q.step, box: q.box, fill: true, voids: q.voids || [], out: `data/${area}.${k}.light.bin` })) : [{ ...(X.lightStep ? { step: X.lightStep } : {}), box: X.lightBox || [[-175, .8, -365], [265, 62.8, 170]], out: `data/${area}.light.bin` }]; let status = 0;
for (const j of jobs) { fs.writeFileSync(tmp + '/job.json', JSON.stringify({ sun: sunDir().toArray(), sunE: SUN.E, lamps, ...j })); status ||= spawnSync(py, ['tools/bake.py', tmp], { stdio: 'inherit' }).status; }
fs.rmSync(tmp, { recursive: true }); process.exit(status);
