import { buildSeats, dRim, inner, zRim, archTop, soffit, colR, RAD, stretch, solids } from '../src/bowl.js';
const { seats, sections } = buildSeats(); const by = {}; for (const s of sections) by[s.stand + s.tier] = (by[s.stand + s.tier] || 0) + s.count;
console.log('ที่นั่ง', seats.length, by, 'โซนย่อย', sections.length);
for (const a of [0, 30, 45, 60, 75, 90, 120, 150, 180]) { const t = a * RAD; console.log(a, 'in', inner(t).toFixed(1), 'D', dRim(t).toFixed(1), 'x', stretch(t).toFixed(2), 'rim', zRim(t).toFixed(1), 'arch', archTop(t).toFixed(1), 'soffit@col', soffit(colR(t), t).toFixed(1)); }
