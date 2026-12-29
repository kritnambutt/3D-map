// วัดมหาธาตุยุวราชรังสฤษฎิ์: ตัวเลขทั้งหมดที่ใช้สร้างโมเดล (เมตร, องศา)  จุดศูนย์กลาง = กลางลานในพระระเบียง
export const SPEC = {
  id: 'wat-mahathat', center: { e: -917.5, n: 821.6 }, tiltDeg: -14.8,
  gallery: { pts: [[-51, -40], [50, -41], [49, 40], [-48, 40]], w: 7, h: 4.4, rise: 4.6 },
  viharn: { u: -13.5, v: 14, a: 29, w: 9.6, h: 9.2, rise: 11.4 }, ubosot: { u: -11.7, v: -12.5, a: 29, w: 10.4, h: 9.8, rise: 12.4 },
  mondop: { u: 28, v: .8, half: 7.4, h: 9, rise: 13 }, chedis: [[-41, -31.5], [-41, 31.5], [42.5, -31.5], [42.5, 31.5]], court: [[-70, -58], [70, -60], [69, 60], [-68, 58]], gate: { u: 66, v: 0 },
};
const sat = 'วัดจากภาพมุมบนใน Google Maps 29 ธ.ค. 2026 (±1.5 ม.)', eye = 'ความสูงประมาณจากความกว้างหลังคา และภาพ 360 องศาในลาน';
const m = (from = sat) => ({ basis: 'measured', from }), g = from => ({ basis: 'estimate', from });
export const SOURCES = { center: m(), tiltDeg: m(), gallery: m(sat + ' ' + eye), viharn: m(sat + ' ' + eye), ubosot: m(sat + ' ' + eye), mondop: g('ตำแหน่ง' + sat + ' รูปทรงยอดและความสูงประมาณ'), chedis: g('ตำแหน่งและขนาดประมาณ'), court: m(), gate: g('ตำแหน่งประมาณ') };
