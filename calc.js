// คำนวณอายุ จำนวนวัน และ BMI
const Calc = (() => {
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const days = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  function age(birth, d) {
    const [y1, m1, d1] = birth.split('-').map(Number), [y2, m2, d2] = d.split('-').map(Number);
    let y = y2 - y1, m = m2 - m1;
    if (d2 < d1) m--;
    if (m < 0) { y--; m += 12; }
    return { y, m };
  }
  const bmi = (w, h) => w > 0 && h > 0 ? w / (h / 100) ** 2 : null;
  // เกณฑ์ BMI ผู้ใหญ่ชาวเอเชีย
  const bmiLabel = b => !b ? '' : b < 18.5 ? 'ผอม' : b < 23 ? 'ปกติ' : b < 25 ? 'น้ำหนักเกิน' : b < 30 ? 'อ้วนระดับ 1' : 'อ้วนระดับ 2';
  // ค่าแล็บเทียบช่วงอ้างอิง: -1 ต่ำ, 1 สูง, 0 อยู่ในช่วงหรือไม่มีช่วง
  const flag = r => r.low !== '' && r.low != null && r.value < r.low ? -1 : r.high !== '' && r.high != null && r.value > r.high ? 1 : 0;
  // ระดับสี: 'ok' เขียว, 'soon' เหลือง, 'over' แดง, '' ไม่มีค่า
  const bmiLevel = b => !b ? '' : b >= 25 ? 'over' : b >= 23 || b < 18.5 ? 'soon' : 'ok';
  // ความดัน: ที่บ้าน (สมาคมความดันโลหิตสูงแห่งประเทศไทย 2022) 125/75 และ 135/85; ที่อื่น (2024) 130/80 และ 140/90
  const bpLevel = (sys, dia, home) => {
    if (!(sys > 0 && dia > 0)) return '';
    const [ws, wd, hs, hd] = home ? [125, 75, 135, 85] : [130, 80, 140, 90];
    return sys >= hs || dia >= hd ? 'over' : sys >= ws || dia >= wd ? 'soon' : 'ok';
  };
  // รอบเอวชายเอเชีย
  const waistLevel = w => !(w > 0) ? '' : w >= 90 ? 'over' : 'ok';
  return { days, age, bmi, bmiLabel, flag, bmiLevel, bpLevel, waistLevel };
})();
if (typeof module !== 'undefined') module.exports = Calc;
