// รวมทุกอย่างเป็นไฟล์เดียว เปิดด้วยดับเบิลคลิกได้: dist/index.html (หน้าคลังแอสเซตอยู่ใน 3D-engine)
import fs from 'node:fs'; import { bundle, page } from '3d-engine/bundle';
fs.mkdirSync('dist/map', { recursive: true }); for (const f of fs.readdirSync('data/map')) if (f.endsWith('.webp')) fs.copyFileSync('data/map/' + f, 'dist/map/' + f); // ภาพของหน้าเปิด อยู่ข้างไฟล์หลัก
const n = page(await bundle('src/main.js'), 'src/index.html', 'dist/index.html'); console.log('dist/index.html', (n / 1e6).toFixed(2), 'MB', n > 16777216 ? 'เกิน 16 MiB' : '');
