// รวมทุกอย่างเป็นไฟล์เดียว เปิดด้วยดับเบิลคลิกได้: dist/index.html (แผนที่) และ dist/assets.html (คลังแอสเซต)
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { b85 } from '../src/look/b85.js'; fs.mkdirSync('dist/map', { recursive: true });
for (const f of fs.readdirSync('data/map')) if (f.endsWith('.webp')) fs.copyFileSync('data/map/' + f, 'dist/map/' + f); // ภาพของหน้าเปิด อยู่ข้างไฟล์หลัก
const base = { bundle: true, minify: !process.env.DEV, format: 'iife', write: false, target: 'es2022', charset: 'utf8' };
const pack = { name: 'pack', setup(b) {
  // ไฟล์แสงบีบอัดมาแล้ว เก็บเป็นตัวอักษรฐาน 85 (พอง 25% แทน 33% ของ base64)
  b.onLoad({ filter: /\.bin$/ }, a => ({ contents: 'export default ' + JSON.stringify(b85(fs.readFileSync(a.path))), loader: 'js' }));
  // import code from 'worker:./x.js' = โค้ดของ worker ทั้งก้อนเป็นข้อความ
  b.onResolve({ filter: /^worker:/ }, a => ({ path: path.resolve(a.resolveDir, a.path.slice(7)), namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, async a => ({ contents: (await build({ ...base, entryPoints: [a.path] })).outputFiles[0].text, loader: 'text' })); } };
for (const [js, html, out] of [['src/main.js', 'src/index.html', 'dist/index.html'], ['src/gallery.js', 'src/gallery.html', 'dist/assets.html']]) { const r = await build({ ...base, entryPoints: [js], plugins: [pack], loader: { '.json': 'json', '.webp': 'dataurl' } }); const t = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'); fs.writeFileSync(out, fs.readFileSync(html, 'utf8').replace('/*APP*/', () => t)); const n = fs.statSync(out).size; console.log(out, (n / 1e6).toFixed(2), 'MB', n > 16777216 ? 'เกิน 16 MiB' : ''); }
