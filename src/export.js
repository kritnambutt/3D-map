// ใช้โดย tools/export.mjs: แปลงสถานที่เป็น GLB พร้อมภาพผิวและ UV ตามขนาดจริง
import * as THREE from 'three'; import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'; import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { PHOTOS } from './look/photos.js'; import { images, ready } from './look/surface.js'; import { HUA_MAK, MUANG_THONG } from './places.js'; import { plainCopy } from './assets/export.js';
import { MODELS } from './vehicles/models.js'; import { buildRig } from './vehicles/rig.js'; import { carGLB } from './vehicles/glb.js';
images(PHOTOS); const b64 = r => { const b = new Uint8Array(r); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
window.exportCar = async (id, q) => { const g = buildRig(MODELS[id], q), r = await carGLB(g, q); g.dispose(); return b64(r); };
 const PLACES = [...HUA_MAK, ...MUANG_THONG];
window.exportGLB = async (id, withSeats) => { const P = PLACES.find(p => p.id === id), st = P.build(), seats = st.getObjectByName('seats'); if (P.events) st.userData.setEvent?.(P.event); if (seats) st.remove(seats); await ready(); const out = plainCopy(st, true); out.name = id;
  out.traverse(o => { if (o.isMesh && !o.isInstancedMesh) o.geometry = mergeVertices(o.geometry, 1e-3); });
  if (withSeats && seats) { seats.traverse(o => { o.userData = {}; if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ name: 'seat', roughness: .45, vertexColors: true }); }); out.add(seats); }
  const b = new Uint8Array(await new GLTFExporter().parseAsync(out, { binary: true })); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
