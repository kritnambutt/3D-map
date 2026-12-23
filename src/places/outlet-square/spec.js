// Outlet Square และ Cosmo Walk (เมตร, องศา)
export const SPEC = { id: 'outlet-square', center: { e: 346.17, n: 43.53 }, tiltDeg: -20.5, shed: { u: [-15.6, 15.2], v: [-128.6, 128.6], eave: 5.4, ridge: 7.2, hall: 2.4, bay: 15.1 }, walk: { u: [-125.3, 4.6], v: [155.8, 183], z2: 5.2, top: 10.4, bay: 16.2 } };
const photo = 'ประมาณจาก Street View (±15%)';
export const SOURCES = { center: { basis: 'measured', from: 'OSM way 125776542' }, tiltDeg: { basis: 'measured', from: 'OSM way 125776542' }, shed: { basis: 'measured', from: 'กรอบจาก OSM way 125776542 ความสูงและการแบ่งร้าน' + photo }, walk: { basis: 'measured', from: 'กรอบจาก OSM way 850776160 ความสูงและการแบ่งร้าน' + photo } };
