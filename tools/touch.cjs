// ทดสอบบังคับด้วยนิ้วบนจอมือถือจำลอง: จอย + ปุ่มขึ้น/ลง + ลากหันมองพร้อมกัน   node tools/touch.cjs <โฟลเดอร์ภาพ> port|land fly|look|walk [id สถานที่]
const { chromium, devices } = require('playwright'); (async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), out = process.argv[2], land = process.argv[3] === 'land', part = process.argv[4], id = process.argv[5] || 'rajamangala', tag = out + '/t-' + part + '-' + id;
  const c = await b.newContext({ ...devices[land ? 'iPhone 14 landscape' : 'iPhone 14'], deviceScaleFactor: 1, reducedMotion: 'reduce' }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto('file://' + process.cwd() + '/dist/index.html'); await p.waitForFunction(() => window.__map3d); await p.evaluate(i => window.__map3d.load(window.__map3d.AREAS.find(a => a.places.some(q => q.id === i)).id), id); await p.waitForFunction(() => document.body.classList.contains('ready'));
  const cdp = await c.newCDPSession(p), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const st = () => p.evaluate(() => { const m = window.__map3d; const d = m.camera.getWorldDirection(new m.THREE.Vector3()); return { mode: m.state().mode, pos: m.state().pos.map(v => +v.toFixed(1)), dir: d.toArray().map(v => +v.toFixed(2)) }; });
  const idle = async () => { await p.waitForFunction(() => !window.__map3d.state().fly, null, { timeout: 40000 }); await p.waitForTimeout(300); };
  const mid = async s => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  await p.evaluate(() => { window.__map3d.renderer.shadowMap.enabled = false; window.__map3d.renderer.setPixelRatio(.35); }); await idle(); await p.screenshot({ path: tag + '-map.png' }); await p.tap(`[data-p="${id}"]`); await idle(); await p.screenshot({ path: tag + '-orbit.png' });
  await p.tap('[data-m=drone]'); await idle(); const s0 = await st(); console.log('เริ่ม', s0); await p.screenshot({ path: tag + '-drone.png' });
  const [jx, jy] = await mid('#stick'), [ux, uy] = await mid('[data-u="1"]'), [dx, dy] = await mid('[data-u="-1"]');
  const hold = async (n, pts, ms = 3000) => { await T('touchStart', pts); await p.waitForTimeout(ms); console.log(n, await st()); };
  const up = async () => { await T('touchEnd', []); await p.waitForTimeout(900); };
  if (part === 'fly') { await hold('ขึ้น', [[ux, uy, 1]]); await up(); await hold('ลง', [[dx, dy, 1]]); await up();
  await hold('หน้า', [[jx, jy - 50, 1]]); await p.screenshot({ path: tag + '.png' }); await up(); await hold('หลัง', [[jx, jy + 50, 1]]); await up(); await hold('ขวา', [[jx + 50, jy, 1]]); await up(); }
  if (part === 'look') { const v = p.viewportSize(), mx = v.width / 2 + 10, my = v.height * .4; await hold('หน้า+ขึ้น', [[jx, jy - 50, 1], [ux, uy, 2]], 1500);
  await T('touchStart', [[jx, jy - 50, 1], [ux, uy, 2], [mx, my, 3]]); for (let i = 1; i < 9; i++) { await T('touchMove', [[jx, jy - 50, 1], [ux, uy, 2], [mx - i * 12, my, 3]]); await p.waitForTimeout(80); } console.log('+หันมอง', await st()); await up(); const e = await st(); await p.waitForTimeout(900); console.log('ปล่อยแล้วหยุด', e.pos, (await st()).pos); }
  if (part === 'walk') { await p.tap('[data-m=walk]'); await idle(); const w = await st(); await hold('เดิน', [[jx, jy - 50, 1]]); console.log('จาก', w.pos); await up(); await p.screenshot({ path: tag + '.png' }); }
  console.log('errors', err); await b.close(); })();
