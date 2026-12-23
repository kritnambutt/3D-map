// เดอะ พอร์ทัล: อาคารทรงแคปซูลเปลือกโลหะ เชื่อมอารีน่า ฮอลล์ 5-12 และชาเลนเจอร์ (เมตร, องศา)
export const SPEC = {
  id: 'the-portal', center: { e: -38.59, n: -10.13 }, tiltDeg: -20.5,
  r: 14, straight: 37, z: [.3, 6, 11, 15.5], top: 20.8, shell: { z0: 4.2, bulge: 2.6, slot: .42 },
  esc: [[29, 'e'], [32, 'w'], [35, 'e']], bridges: { exhibition: [6.6, 52], arena: [14.1, 30.9], challenger: [-8.6, -48] },
};
const photo = 'ประมาณจาก Street View (±15%)', plan = 'แปลนชั้น 1-4 ของ The Portal บน impact.co.th (ภาพเฉียง)';
export const SOURCES = { center: { basis: 'measured', from: 'OSM way 780667748' }, tiltDeg: { basis: 'measured', from: 'OSM way 780667748' }, r: { basis: 'measured', from: 'OSM way 780667748' }, straight: { basis: 'measured', from: 'OSM way 780667748' }, z: { basis: 'estimate', from: 'มี 4 ชั้นตาม impact.co.th ความสูงแต่ละชั้น' + photo }, top: { basis: 'estimate', from: photo }, shell: { basis: 'estimate', from: photo }, esc: { basis: 'estimate', from: plan }, bridges: { basis: 'source', from: plan + ' และแนวสะพานใน OSM' } };
