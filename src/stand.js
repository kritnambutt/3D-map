// หาจุดยืนใกล้ (u,v) ที่มีพื้นตรงระดับ z และไม่ติดกำแพง: ใช้ตอนกดห้องในแปลน (กลางช่องบันไดเป็นรู ต้องไปยืนข้างๆ) → [u, v, พื้น] หรือ null
export function standAt(p, u, v, z, R = 9) {
  const at = (x, y) => { const S = p.solids(x, y); let f = 0; for (const [, b] of S) if (b <= z + .8 && b > f) f = b; return Math.abs(f - z) > .9 || S.some(([a, b]) => b > f + .57 && a < f + 1.75) ? null : f; };
  const ok = (x, y) => { const f = at(x, y); return f !== null && [[.35, 0], [-.35, 0], [0, .35], [0, -.35]].every(([a, b]) => at(x + a, y + b) !== null) ? [x, y, f] : null; };
  const c = ok(u, v); if (c) return c; for (let r = .6; r <= R; r += .6) for (let i = 0, n = Math.max(8, Math.round(r * 6)); i < n; i++) { const a = i / n * 6.2832, q = ok(u + r * Math.cos(a), v + r * Math.sin(a)); if (q) return q; } return null;
}
// ทิศที่ควรหันเมื่อไปยืน: หันหาจุดที่กดถ้ายืนห่างจากจุดนั้น และเลือกทิศที่ข้างหน้าโล่ง ไม่หันชนผนัง → [u, v]
export function lookFrom(p, [x, y, f], to) {
  let best = -1, out = [x + 1, y]; const L = Math.hypot(to[0] - x, to[1] - y) || 1;
  for (let i = 0; i < 24; i++) { const c = Math.cos(i * .2618), s = Math.sin(i * .2618); let d = .5; while (d < 24 && !p.solids(x + c * d, y + s * d).some(([a, b]) => a < f + 1.7 && b > f + 1.4)) d += .5; const q = d + (c * (to[0] - x) + s * (to[1] - y)) / L * Math.min(4, L); if (q > best) { best = q; out = [x + c * 20, y + s * 20]; } }
  return out;
}
