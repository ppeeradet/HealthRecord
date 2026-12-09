(() => {
const VERSION = '18';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ลิงก์ที่พิมพ์ไว้ในข้อความให้กดได้ (รับข้อความที่ escape แล้วเท่านั้น)
const URL_RE = /(https?:\/\/(?:&amp;|[^\s<>&])+[^\s<>&.,)·])/;
function linkName(u) {
  if (/maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.google|maps\.apple\.com/.test(u)) return 'เปิดแผนที่';
  if (/^https?:\/\/(lin\.ee|line\.me)\//.test(u)) return 'เปิด LINE';
  if (/^https?:\/\/([a-z]+\.)?(facebook\.com|fb\.me)\//.test(u)) return 'เปิดเพจ';
  return u.split('/')[2];
}
const anchor = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
const linkify = (html, other = x => x) => String(html).split(URL_RE).map((part, i) => i % 2 ? anchor(part, linkName(part)) : other(part)).join('');
const text = v => linkify(esc(v)).replace(/\n/g, '<br>');
const nf = (n, d = 0) => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
const num = v => v === '' || v == null ? NaN : Number(v);
const short = n => Number.isFinite(num(n)) ? String(+num(n).toFixed(3)) : '–';
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const th = iso => { if (!iso) return '–'; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${y + 543}`; };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('healthrecord.' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('healthrecord.' + k, JSON.stringify(v)); } catch {} }
};
const newId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const uniq = a => [...new Set(a.filter(Boolean))];
const OTHER = 'อื่นๆ';
const SOON_DAYS = 45;

const MED_TYPES = ['นัดหมอ', 'ตรวจสุขภาพ', 'เจ็บป่วย', 'หัตถการ / ส่องกล้อง', 'ตรวจภาพ (US/X-ray)', 'ทันตกรรม', 'สายตา', 'อุบัติเหตุ'];
const PLACES = ['บ้าน', 'โรงพยาบาล', 'หน่วยรับบริจาคเลือด'];
const EXERCISES = ['ว่ายน้ำ', 'เดิน', 'จักรยาน', 'เวทเทรนนิ่ง', 'ยืดเหยียด'];
const PRIORITY = ['สูง', 'กลาง', 'ธุรการ'];
const OPEN = 'รอติดตาม', DONE = 'เสร็จแล้ว';
// [ชื่อรายการ, หน่วย, กลุ่ม] — ช่วงอ้างอิงต่างกันตามแล็บ จึงเก็บคู่กับผลแต่ละครั้ง ไม่ฝังในโค้ด
const TESTS = [
  ['Cholesterol', 'mg/dL', 'ไขมัน'], ['LDL-c', 'mg/dL', 'ไขมัน'], ['HDL-c', 'mg/dL', 'ไขมัน'], ['Triglyceride', 'mg/dL', 'ไขมัน'], ['VLDL-c', 'mg/dL', 'ไขมัน'],
  ['Glucose', 'mg/dL', 'น้ำตาล'], ['HbA1c', '%', 'น้ำตาล'],
  ['Hb', 'g/dL', 'เม็ดเลือด'], ['Hct', '%', 'เม็ดเลือด'], ['RBC', '10^6/µL', 'เม็ดเลือด'], ['MCV', 'fL', 'เม็ดเลือด'], ['MCH', 'pg', 'เม็ดเลือด'], ['MCHC', 'g/dL', 'เม็ดเลือด'], ['RDW-CV', '%', 'เม็ดเลือด'], ['WBC', '/µL', 'เม็ดเลือด'], ['PLT', '10^3/µL', 'เม็ดเลือด'],
  ['Ferritin', 'ng/mL', 'ธาตุเหล็ก'], ['Serum iron', 'µg/dL', 'ธาตุเหล็ก'], ['TIBC', 'µg/dL', 'ธาตุเหล็ก'], ['Transferrin sat', '%', 'ธาตุเหล็ก'],
  ['AST', 'U/L', 'ตับ ไต'], ['ALT', 'U/L', 'ตับ ไต'], ['ALP', 'U/L', 'ตับ ไต'], ['Albumin', 'g/dL', 'ตับ ไต'], ['Total bilirubin', 'mg/dL', 'ตับ ไต'], ['BUN', 'mg/dL', 'ตับ ไต'], ['Creatinine', 'mg/dL', 'ตับ ไต'], ['eGFR', 'mL/min', 'ตับ ไต'], ['Uric acid', 'mg/dL', 'ตับ ไต']
];
const PROFILE = [['fullName', 'ชื่อ-นามสกุล'], ['birth', 'วันเกิด', 'date'], ['height', 'ส่วนสูง (ซม.)', 'number'], ['targetLow', 'น้ำหนักเป้าหมาย ต่ำสุด (กก.)', 'number'], ['targetHigh', 'น้ำหนักเป้าหมาย สูงสุด (กก.)', 'number'], ['bloodType', 'หมู่เลือด'], ['drugAllergy', 'แพ้ยา'], ['otherAllergy', 'แพ้อาหาร / อื่นๆ'], ['disease', 'โรคประจำตัว'], ['limitation', 'ข้อจำกัดทางกาย'], ['hospital', 'โรงพยาบาลประจำ'], ['doctor', 'แพทย์ประจำ'], ['hn', 'เลขประจำตัวผู้ป่วย (HN)'], ...[1, 2].flatMap(n => [[`contact${n}Name`, `ผู้ติดต่อฉุกเฉิน ${n} — ชื่อ`], [`contact${n}Rel`, 'ความสัมพันธ์'], [`contact${n}`, 'เบอร์โทร', 'tel']])];
const NUMERIC = ['weight', 'waist', 'sys', 'dia', 'pulse', 'value', 'low', 'high', 'minutes', 'distance', 'plt', 'hb', 'cost'];

const PAGE = 5; // จำนวนรายการประวัติต่อการกดหนึ่งครั้ง
const S = { cfg: store.get('cfg'), data: store.get('data'), tab: 'home', metric: 'weight', group: 'รวม', test: '', place: '', sub: 'visit', dirty: false, synced: null, editing: null, prefill: null, busy: false, shown: PAGE };
const theme = () => store.get('theme') === 'blue' ? 'blue' : 'teal';
function applyTheme() {
  document.documentElement.dataset.theme = theme();
  document.querySelector('meta[name=theme-color]').content = theme() === 'blue' ? '#2f8fff' : '#0b8f79';
}

async function api(action, body = {}) {
  const res = await fetch(S.cfg.url, { method: 'POST', body: JSON.stringify({ key: S.cfg.key, action, ...body }) });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error);
  // แอปอื่นของเจ้าของอยู่โดเมนเดียวกันและตอบรูปแบบคล้ายกัน ต้องไม่รับข้อมูลผิดแอป
  if (out.app !== 'healthrecord') throw new Error('ลิงก์นี้ไม่ใช่ Web app ของ Health Rec');
  S.data = out.data; store.set('data', out.data); S.synced = new Date();
  return out;
}
const rows = kind => [...(S.data[kind] || [])].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
const has = v => v !== '' && v != null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 4000);
}
const BACK = '<button type="button" class="back" data-back>‹ ย้อนกลับ</button>';
function goBack() {
  if (S.tab === 'settings') S.tab = S.from || 'home';
  S.editing = null; S.ins = null; S.dr = null; S.ot = null; S.prefill = null;
  render(); scrollTo(0, S.backY || 0);
}
function go(tab) { if (tab === 'settings' && S.tab !== 'settings') { S.from = S.tab; S.backY = scrollY; } S.ins = null; S.dr = null; S.ot = null; S.tab = tab; S.editing = null; S.prefill = null; S.shown = PAGE; render(); scrollTo(0, 0); }

/* ---------- ฟอร์มกลาง: เพิ่ม/แก้/ลบ ใช้ร่วมกันทุกประเภท ---------- */
function field(f, v) {
  const [name, label, type = 'text', list] = f, id = 'f_' + name;
  const lab = `<label for="${id}">${label}</label>`;
  if (type === 'select') {
    const opts = uniq([...list, v]);
    return `${lab}<select id="${id}">${v ? '' : '<option value="">— เลือก —</option>'}${opts.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}<option>${OTHER}</option></select><input id="${id}_o" hidden placeholder="พิมพ์เอง" maxlength="100" style="margin-top:6px">`;
  }
  if (type === 'textarea') return `${lab}<textarea id="${id}" rows="${Math.min(10, Math.max(2, String(v).split('\n').length))}">${esc(v)}</textarea>`;
  if (type === 'tel') return `${lab}<input type="tel" id="${id}" value="${esc(v)}">`;
  if (type === 'date') return `${lab}<input type="date" id="${id}" value="${esc(v)}">`;
  return `${lab}<input id="${id}" ${type === 'number' ? 'inputmode="decimal"' : ''} value="${esc(v)}">`;
}
const placeList = kind => uniq([...PLACES, ...rows(kind).map(r => r.place)]);
// รายละเอียดนัดเก็บเป็นบรรทัด "หัวข้อ: ค่า" ในช่องหมายเหตุ (ไม่ต้องเพิ่มคอลัมน์ใน Sheet)
const APPT_FIELDS = [['atime', 'เวลา', 'นัด: เวลา'], ['aroom', 'จุดนัด', 'นัด: จุดนัด / ห้อง'], ['adoctor', 'แพทย์', 'นัด: แพทย์'], ['aprep', 'เตรียมตัว', '⚠️ นัด: การเตรียมตัว (งดอาหาร ฯลฯ)'], ['atests', 'ตรวจ', 'นัด: รายการตรวจ (คั่นด้วย ,)', 'textarea'], ['atel', 'โทร', 'นัด: เบอร์ติดต่อ', 'tel']];
function parseAppt(note) {
  const info = {}, rest = [];
  for (const line of String(note || '').split('\n')) {
    const m = /^\s*([^:]+):\s*(.*)$/.exec(line), f = m && APPT_FIELDS.find(x => x[1] === m[1]);
    if (f) info[f[0]] = m[2].trim(); else rest.push(line);
  }
  return { info, rest: rest.join('\n').trim() };
}
const joinAppt = (info, rest) => [...APPT_FIELDS.filter(([k]) => info[k]).map(([k, n]) => `${n}: ${info[k].replace(/\s*\n\s*/g, ' ')}`), rest].filter(Boolean).join('\n');

const FORMS = {
  body: () => [['date', 'วันที่', 'date'], ['weight', 'น้ำหนัก (กก.)', 'number'], ['sys', 'ความดันตัวบน', 'number'], ['dia', 'ความดันตัวล่าง', 'number'], ['pulse', 'ชีพจร', 'number'], ['place', 'วัดที่ไหน / เครื่องไหน', 'select', placeList('body')], ['note', 'หมายเหตุ']],
  lab: () => [['date', 'วันที่ตรวจ', 'date'], ['test', 'รายการ', 'select', uniq([...TESTS.map(t => t[0]), ...rows('lab').map(r => r.test)])], ['value', 'ค่า', 'number'], ['unit', 'หน่วย'], ['low', 'ช่วงอ้างอิง ต่ำสุด', 'number'], ['high', 'ช่วงอ้างอิง สูงสุด', 'number'], ['place', 'แล็บ', 'select', placeList('lab')], ['note', 'หมายเหตุ']],
  exercise: () => [['date', 'วันที่', 'date'], ['type', 'กิจกรรม', 'select', uniq([...EXERCISES, ...rows('exercise').map(r => r.type)])], ['minutes', 'เวลา (นาที)', 'number'], ['distance', 'ระยะทาง (ม.) ถ้ามี', 'number'], ['note', 'หมายเหตุ / อาการ']],
  med: () => [['name', 'ชื่อยา / อาหารเสริม'], ['dose', 'ขนาด'], ['how', 'วิธีใช้'], ['date', 'วันที่เริ่ม', 'date'], ['stop', 'วันที่หยุด (ถ้าหยุดแล้ว)', 'date'], ['note', 'หมายเหตุ']],
  medical: () => [['type', 'ประเภท', 'select', uniq([...MED_TYPES, ...rows('medical').map(r => r.type)])], ['date', 'วันที่', 'date'], ['title', 'เรื่อง / ผลโดยย่อ'], ['place', 'โรงพยาบาล / แพทย์'], ['treatment', 'การรักษา / คำสั่งแพทย์', 'textarea'], ['cost', 'ค่าใช้จ่าย (บาท)', 'number'], ['next', 'นัดครั้งหน้า (ถ้ามี)', 'date'], ...APPT_FIELDS.map(([k, , label, type]) => [k, label, type]), ['note', 'หมายเหตุของครั้งนี้', 'textarea']],
  donation: () => [['date', 'วันที่บริจาค', 'date'], ['no', 'ครั้งที่'], ['plt', 'PLT (10^3/µL)', 'number'], ['hb', 'Hb (g/dL)', 'number'], ['place', 'สถานที่'], ['next', 'นัดครั้งถัดไป', 'date'], ['note', 'หมายเหตุ']],
  vaccine: () => [['vaccine', 'วัคซีน'], ['date', 'วันที่ฉีด', 'date'], ['place', 'สถานที่ฉีด'], ['brand', 'ยี่ห้อ / ล็อต'], ['next', 'นัดครั้งหน้า (ถ้ามี)', 'date'], ['note', 'หมายเหตุ']],
  followup: () => [['title', 'เรื่องที่ต้องถาม / ติดตาม'], ['detail', 'รายละเอียด', 'textarea'], ['priority', 'ความสำคัญ', 'select', PRIORITY], ['status', 'สถานะ', 'select', [OPEN, DONE]], ['date', 'วันที่จด', 'date']]
};
const need = (key, msg) => r => has(r[key]) ? '' : msg;
const REQUIRED = {
  body: r => ['weight', 'sys', 'dia', 'pulse'].some(k => has(r[k])) ? (has(r.sys) !== has(r.dia) ? 'ความดันต้องใส่ทั้งตัวบนและตัวล่าง' : '') : 'ใส่ค่าอย่างน้อย 1 อย่าง',
  lab: r => r.test && has(r.value) ? '' : 'เลือกรายการและใส่ค่า',
  exercise: r => r.type && has(r.minutes) ? '' : 'เลือกกิจกรรมและใส่เวลา',
  med: need('name', 'ใส่ชื่อยา'), medical: r => r.title || r.type ? '' : 'เลือกประเภทหรือใส่เรื่อง',
  donation: need('date', 'ใส่วันที่'), vaccine: need('vaccine', 'ใส่ชื่อวัคซีน'), followup: need('title', 'ใส่เรื่องที่ต้องติดตาม')
};
const TITLES = { body: 'ค่าร่างกาย', lab: 'ผลแล็บ', exercise: 'การออกกำลังกาย', med: 'ยา', medical: 'การพบแพทย์', donation: 'การบริจาคเลือด', vaccine: 'วัคซีน', followup: 'เรื่องติดตาม' };
const PAST_ONLY = ['body', 'lab', 'exercise', 'donation', 'vaccine'];

function formHtml(kind) {
  const old = S.editing?.kind === kind ? S.editing.row : null;
  // ยาไม่เติมวันเริ่มให้ และค่าร่างกาย/ออกกำลังต้องเห็นวันที่ชัดเจนก่อนกดบันทึก
  const base = old || { date: kind === 'med' ? '' : today(), status: OPEN, ...(S.prefill?.kind === kind ? S.prefill.row : {}) };
  const parsed = kind === 'medical' ? parseAppt(base.note) : null;
  const shown = parsed ? { ...base, ...parsed.info, note: parsed.rest } : base;
  const body = `<form class="${old ? 'card' : ''}" id="form" data-kind="${kind}" novalidate>${old ? `${BACK}<h2>✏️ แก้ไข${TITLES[kind]}</h2>` : ''}
    ${FORMS[kind]().map(f => field(f, shown[f[0]] ?? '')).join('')}
    <button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="cancel">ยกเลิก</button><button type="button" id="remove" class="danger">ลบรายการนี้</button></div>' : ''}</form>`;
  return old ? body : `<div class="card"><details${S.prefill?.kind === kind ? ' open' : ''}><summary>➕ เพิ่ม${TITLES[kind]}</summary>${body}</details></div>`;
}
const readNum = v => { const n = Number(v.replace(/,/g, '')); return v && n >= 0 ? n : NaN; };
function bindForm() {
  const form = $('#form');
  if (!form) return;
  const kind = form.dataset.kind, old = S.editing?.row;
  const rid = old?.id || newId();
  form.querySelectorAll('select').forEach(s => s.onchange = () => {
    $('#' + s.id + '_o').hidden = s.value !== OTHER;
    // เลือกรายการแล็บแล้วเติมหน่วยและช่วงอ้างอิงจากผลครั้งล่าสุด
    if (kind === 'lab' && s.id === 'f_test') {
      const last = rows('lab').filter(r => r.test === s.value).pop(), t = TESTS.find(x => x[0] === s.value);
      $('#f_unit').value = last?.unit || t?.[1] || '';
      $('#f_low').value = last?.low ?? ''; $('#f_high').value = last?.high ?? '';
    }
  });
  const done = msg => { S.editing = null; S.prefill = null; render(); toast(msg); };
  const send = async (action, body, msg) => {
    if (S.busy) return;
    S.busy = true; form.querySelector('.primary').disabled = true;
    try { await api(action, body); done(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); form.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  form.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(FORMS[kind]());
    if (long) return toast(long);
    const row = { id: rid };
    for (const [name, , type] of FORMS[kind]()) {
      let v = $('#f_' + name).value.trim();
      if (type === 'select' && v === OTHER) v = $('#f_' + name + '_o').value.trim();
      if (NUMERIC.includes(name) && v) { v = readNum(v); if (Number.isNaN(v)) return toast('ตัวเลขไม่ถูกต้อง'); }
      row[name] = v;
    }
    if (kind === 'medical') {
      row.note = joinAppt(row, row.note);
      APPT_FIELDS.forEach(([k]) => delete row[k]);
      if (row.note.length > 1000) return toast('รายละเอียดนัดกับหมายเหตุรวมกันยาวเกิน 1000 ตัวอักษร');
    }
    const miss = REQUIRED[kind](row);
    if (miss) return toast(miss);
    if (PAST_ONLY.includes(kind) && !row.date) return toast('ใส่วันที่');
    if (row.date > today()) return toast('วันที่อยู่ในอนาคต (ใช้ปี ค.ศ. ในช่องวันที่)');
    send('save', { kind, row }, 'บันทึกแล้ว');
  };
  if ($('#cancel')) $('#cancel').onclick = () => done('ยกเลิกการแก้ไข');
  if ($('#remove')) $('#remove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ'; return; }
    send('remove', { kind, id: old.id }, 'ลบแล้ว (กู้ได้จากแท็บถังขยะใน Sheet)');
  };
}
const moreBtn = total => total > S.shown ? `<button type="button" class="link" id="more">ดูเพิ่มอีก ${Math.min(PAGE, total - S.shown)} รายการ</button>` : '';
function history(kind, list, line, title = 'ประวัติ') {
  if (!list.length) return `<div class="card"><h2>${title}</h2><div class="hint">ยังไม่มีรายการ</div></div>`;
  const items = [...list].reverse().slice(0, S.shown);
  return `<div class="card"><h2>${title} (${list.length})</h2><div class="hint">แตะเพื่อแก้ไขหรือลบ</div><ul>${items.map(r => { const [a, b] = line(r); return `<li class="tap" tabindex="0" role="button" data-edit="${kind}" data-id="${esc(r.id)}"><span>${a}</span><span>${b}</span></li>`; }).join('')}</ul>${moreBtn(list.length)}</div>`;
}
const sub = parts => `<small>${linkify(esc(parts.filter(Boolean).join(' · ')))}</small>`;
const seg = (key, list) => `<div class="seg">${list.map(([v, n]) => `<button type="button" data-set="${key}" data-val="${esc(v)}" aria-pressed="${S[key] === v}">${n}</button>`).join('')}</div>`;

/* ---------- กราฟ: แยกเส้นตามสถานที่/เครื่องวัด เพราะค่าจากคนละเครื่องเทียบกันตรงๆ ไม่ได้ ---------- */
const COLORS = ['#087a68', '#d6246e', '#0b6fd0', '#b26a00', '#6a3fb5', '#546e7a'];
// series: [{name, pts:[{date, v}]}], band: [ต่ำ, สูง] (null ได้)
function chart(series, unit, band = []) {
  series = series.filter(s => s.pts.length);
  if (!series.length) return '<div class="hint">ยังไม่มีข้อมูล</div>';
  const all = series.flatMap(s => s.pts), t = d => Calc.days('2000-01-01', d);
  let x0 = Math.min(...all.map(p => t(p.date))), x1 = Math.max(...all.map(p => t(p.date)));
  if (x0 === x1) { x0 -= 15; x1 += 15; }
  const vals = [...all.map(p => p.v), ...band.filter(has)];
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1;
  lo -= pad; hi += pad;
  const W = 360, H = 230, L = 40, R = 10, T = 8, B = 22;
  const x = d => L + (t(d) - x0) / (x1 - x0) * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  // เส้นแกนตั้งใช้ช่วงลงตัว 1, 2, 5 และทศนิยมตามช่วง ตัวเลขจึงไม่ซ้ำกันและตรงกับตำแหน่งเส้น
  const rough = (hi - lo) / 6, unit10 = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map(m => m * unit10).find(v => v >= rough * 0.999);
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  let g = '';
  for (let k = Math.ceil(lo / step); k * step <= hi; k++) { const v = k * step; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 4}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(dec)}</text>`; }
  band.forEach(v => { if (has(v)) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#c2185b" stroke-dasharray="5 4"/>`; });
  const dates = all.map(p => p.date).sort();
  g += `<text x="${L}" y="${H - 6}">${th(dates[0])}</text>${dates.length > 1 && dates[0] !== dates.at(-1) ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${th(dates.at(-1))}</text>` : ''}`;
  // เส้นเดียวเรียงตามวันที่ วันที่มีหลายค่าใช้ค่าเฉลี่ย ส่วนจุดยังแสดงทุกค่าและใช้สีบอกที่วัด
  const trend = uniq(all.map(p => p.date)).sort().map(date => { const v = all.filter(p => p.date === date).map(p => p.v); return { date, v: v.reduce((a, b) => a + b, 0) / v.length }; });
  const lines = `<path d="${trend.map((p, j) => (j ? 'L' : 'M') + x(p.date).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('')}" fill="none" stroke="#6b7c85" stroke-width="2.2"/>` + series.map((s, i) => {
    const c = COLORS[i % COLORS.length];
    return s.pts.map(p => `<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4" fill="${c}"/><circle cx="${x(p.date).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="9" fill="transparent" data-tip="${esc(`${th(p.date)} · ${short(p.v)} ${unit} · ${s.name}`)}"/>`).join('');
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟ ${esc(unit)} ตามเวลา">${g}${lines}</svg>
    <div class="legend">${series.map((s, i) => `<span><i style="background:${COLORS[i % COLORS.length]};width:9px;height:9px;border-radius:50%"></i>${esc(s.name)}</span>`).join('')}</div>
    <div class="hint" id="tip">แตะจุดเพื่อดูค่า${band.some(has) ? ' · เส้นประคือเป้า/ช่วงอ้างอิง' : ''}</div>`;
}
const byPlace = (list, key) => uniq(list.map(r => r.place || 'ไม่ระบุ')).map(name => ({ name, pts: list.filter(r => (r.place || 'ไม่ระบุ') === name && has(r[key])).map(r => ({ date: r.date, v: Number(r[key]) })) }));

/* ---------- เตือนและนัด ---------- */
function appointments() {
  const t = today(), out = [];
  for (const [kind, label, tab] of [['medical', r => r.title || r.type || 'นัดแพทย์', 'med'], ['vaccine', r => `วัคซีน ${r.vaccine}`, 'med'], ['donation', () => 'นัดบริจาคเลือด', 'med']]) {
    for (const r of rows(kind)) {
      if (!r.next) continue;
      const left = Calc.days(t, r.next);
      // นัดที่เลยแล้วจะหายเมื่อมีรายการใหม่ตั้งแต่วันนัด
      const done = rows(kind).some(x => x.id !== r.id && x.date >= r.next);
      if (done || left < -30) continue;
      out.push({ date: r.next, left, text: label(r), kind, row: r, tab });
    }
  }
  for (const x of policies()) for (const [date, what] of [[x.due, 'จ่ายเบี้ยประกัน'], [x.end, 'ประกันหมดอายุ']]) {
    if (date && Calc.days(t, date) <= SOON_DAYS) out.push({ date, left: Calc.days(t, date), text: `${what} ${x.company}`, tab: 'ins' });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
const WEEKDAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const longDate = iso => `${WEEKDAYS[new Date(iso + 'T00:00:00Z').getUTCDay()]} ${th(iso)}`;
const leftTag = left => `<span class="tag ${left < 0 ? 'over' : left <= SOON_DAYS ? 'soon' : 'ok'}">${left < 0 ? `เลยมา ${-left} วัน` : left > 1 ? `อีก ${left} วัน` : left ? 'พรุ่งนี้' : 'วันนี้'}</span>`;

// การ์ดนัด: เห็นวัน เวลา สถานที่ และการเตรียมตัวครบโดยไม่ต้องแตะ
function apptCard(a) {
  const r = a.row, { info, rest } = parseAppt(r.note);
  const item = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  // ถ้าระบุจุดนัดแล้ว ใช้เฉพาะชื่อสถานพยาบาลจากช่องสถานที่ กันข้อความซ้ำ
  const place = info.aroom ? [String(r.place || '').split(' · ')[0], info.aroom].filter(Boolean).join(' · ') : r.place;
  const tests = (info.atests || '').split(/,\s*/).filter(Boolean);
  const other = Object.keys(info).length || a.kind !== 'medical' ? '' : rest;
  return `<div class="card appt">
    <div class="when"><b>📅 ${longDate(a.date)}</b>${leftTag(a.left)}</div>
    ${info.atime ? `<div class="atime">🕘 ${esc(info.atime)}</div>` : ''}
    <div class="atitle">${esc(a.text)}</div>
    <dl>${item('สถานที่', text(place))}${item('แพทย์', text(info.adoctor))}${item('โทร', info.atel && phone(info.atel))}</dl>
    ${info.aprep ? `<div class="prep"><b>⚠️ เตรียมตัว</b><br>${text(info.aprep)}</div>` : ''}
    ${tests.length ? `<div class="tests"><b>รายการตรวจ</b><div>${tests.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
    ${other ? `<div class="tests"><b>รายละเอียด</b><br>${text(other)}</div>` : ''}
    <button type="button" class="link" data-edit="${a.kind}" data-id="${esc(r.id)}">✏️ แก้ไขนัด</button></div>`;
}
const latest = (key) => rows('body').filter(r => has(r[key])).pop();

/* ---------- หน้าต่างๆ ---------- */
function tiles() {
  const p = S.data.profile, w = latest('weight'), bp = latest('sys'), b = w ? Calc.bmi(w.weight, num(p.height)) : null;
  return `<div class="tiles">
    <div class="tile tap" tabindex="0" role="button" data-add="weight" aria-label="เพิ่มน้ำหนัก"><span>น้ำหนัก (กก.) ＋</span><b>${w ? short(w.weight) : '–'}</b><span>${w ? th(w.date) : ''}</span></div>
    <div class="tile tap ${Calc.bmiLevel(b)}" tabindex="0" role="button" data-add="weight" aria-label="เพิ่มน้ำหนัก"><span>BMI</span><b>${b ? nf(b, 1) : '–'}</b><span>${Calc.bmiLabel(b)}</span></div>
    <div class="tile tap ${bp ? bpOf(bp) : ''}" tabindex="0" role="button" data-add="bp" aria-label="เพิ่มความดัน"><span>ความดัน ＋</span><b style="font-size:22px">${bp ? `${bp.sys}/${bp.dia}` : '–'}</b><span>${bp ? esc(bp.place || '') : ''}</span></div></div>`;
}
const latestLabs = () => { const m = new Map(); for (const r of rows('lab')) m.set(r.test, r); return [...m.values()]; };
function viewHome() {
  const p = S.data.profile, ap = appointments(), w = latest('weight');
  const out = latestLabs().filter(r => Calc.flag(r));
  const follow = rows('followup').filter(r => r.status !== DONE).sort((a, b) => PRIORITY.indexOf(a.priority) - PRIORITY.indexOf(b.priority));
  const week = rows('exercise').filter(r => { const d = Calc.days(r.date, today()); return d >= 0 && d < 7; });
  const gap = w && num(p.targetHigh) > 0 ? w.weight - num(p.targetHigh) : null;
  const alert = [p.drugAllergy && `⚠️ แพ้ยา: <b>${esc(p.drugAllergy)}</b>`, p.limitation && `🦴 ${esc(p.limitation)}`].filter(Boolean).join('<br>');
  const visits = ap.filter(a => a.row), due = ap.filter(a => !a.row);
  $('#view').innerHTML = `${alert ? `<div class="card sos">${alert}</div>` : ''}${visits.map(apptCard).join('')}${tiles()}
    ${gap !== null ? `<div class="hint" style="margin:-4px 4px 10px">เป้าน้ำหนัก ${short(p.targetLow)}–${short(p.targetHigh)} กก. · ${gap > 0 ? `เหลืออีก ${nf(gap, 1)} กก. ถึงขอบบน` : 'ถึงเป้าแล้ว'}</div>` : ''}
    ${due.length ? `<div class="card"><h2>🗓️ กำหนดอื่น</h2><ul>${due.map(a => `<li class="tap" tabindex="0" role="button" data-go="${a.tab}"><span>${esc(a.text)}${sub([th(a.date)])}</span><span>${leftTag(a.left)}</span></li>`).join('')}</ul></div>` : ''}
    ${follow.length ? `<div class="card"><h2>❗ ต้องติดตามกับแพทย์ (${follow.length})</h2><ul>${follow.map(r => `<li class="tap" tabindex="0" role="button" data-edit="followup" data-id="${esc(r.id)}"><span>${esc(r.title)}${sub([r.detail])}</span><span><span class="tag ${r.priority === 'สูง' ? 'over' : r.priority === 'กลาง' ? 'soon' : 'none'}">${esc(r.priority || '–')}</span></span></li>`).join('')}</ul></div>` : ''}
    ${formHtml('followup')}
    ${out.length ? `<div class="card"><h2>🧪 ค่าล่าสุดที่นอกช่วง</h2><ul>${out.map(r => `<li class="tap" tabindex="0" role="button" data-test="${esc(r.test)}"><span>${esc(r.test)}${sub([th(r.date), `เกณฑ์ ${refText(r)}`])}</span><span><span class="tag over">${short(r.value)} ${Calc.flag(r) < 0 ? '↓' : '↑'}</span></span></li>`).join('')}</ul></div>` : ''}
    <div class="card"><h2>🏊 ออกกำลังกาย 7 วันล่าสุด</h2><div>${week.length} ครั้ง · ${nf(week.reduce((a, r) => a + num(r.minutes), 0))} นาที</div><button type="button" class="link" data-go="exercise">＋ บันทึก</button></div>`;
}

const isHome = r => /บ้าน/.test(r.place || '');
const bpOf = r => Calc.bpLevel(num(r.sys), num(r.dia), isHome(r));
const val = (level, text) => `<span class="val ${level || 'none'}">${text}</span>`;

// ตารางหลักของหน้าร่างกาย: ใหม่สุดอยู่บน เทียบการเปลี่ยนแปลงกับครั้งก่อนจากที่วัดเดียวกันเท่านั้น
function bodyTable(list) {
  const m = S.metric, p = S.data.profile;
  const data = list.filter(r => m === 'bp' ? has(r.sys) || has(r.pulse) : has(r[m]));
  if (!data.length) return '<div class="hint">ยังไม่มีข้อมูล</div>';
  const places = uniq(list.map(r => r.place || 'ไม่ระบุ'));
  const change = (r, i) => {
    const prev = data.slice(0, i).filter(x => (x.place || 'ไม่ระบุ') === (r.place || 'ไม่ระบุ')).pop();
    if (!prev || !r.place) return '<span class="flat">–</span>';
    const d = +(num(r[m]) - num(prev[m])).toFixed(2);
    return d ? `<span class="${d < 0 ? 'down' : 'up'}">${d < 0 ? '▼' : '▲'} ${short(Math.abs(d))}</span>` : '<span class="flat">เท่าเดิม</span>';
  };
  const cells = {
    weight: (r, i) => { const b = Calc.bmi(num(r.weight), num(p.height)); return [`<b>${short(r.weight)}</b>`, change(r, i), val(Calc.bmiLevel(b), b ? nf(b, 1) : '–')]; },
    bp: r => [has(r.sys) ? val(bpOf(r), `${short(r.sys)}/${short(r.dia)}`) : '–', has(r.pulse) ? short(r.pulse) : '–']
  };
  const head = { weight: ['กก.', 'เปลี่ยน', 'BMI'], bp: ['ความดัน', 'ชีพจร'] }[m];
  const body = data.map((r, i) => ({ r, i })).reverse().slice(0, S.shown).map(({ r, i }) =>
    `<tr class="tap" tabindex="0" data-edit="body" data-id="${esc(r.id)}"><td><i class="dot" style="background:${COLORS[places.indexOf(r.place || 'ไม่ระบุ') % COLORS.length]}"></i>${th(r.date)}${sub([r.place || 'ไม่ระบุ', r.note])}</td>${cells[m](r, i).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
  const legend = {
    weight: `${val('ok', 'BMI 18.5–22.9')} ${val('soon', '23–24.9 / ต่ำกว่า 18.5')} ${val('over', '25 ขึ้นไป')}`,
    bp: `${val('ok', 'ปกติ')} ${val('soon', 'เฝ้าระวัง')} ${val('over', 'สูง')}<small>ที่บ้าน: เฝ้าระวังตั้งแต่ 125/75 สูงตั้งแต่ 135/85 · ที่อื่น: 130/80 และ 140/90 · ค่าครั้งเดียวไม่ใช่การวินิจฉัย</small>`
  }[m];
  const goal = m === 'weight' && num(p.targetHigh) > 0 ? ` · เป้า ${short(p.targetLow)}–${short(p.targetHigh)} กก.` : '';
  return `<table class="btable"><tr><th>วันที่ / ที่วัด</th>${head.map(h => `<th>${h}</th>`).join('')}</tr>${body}</table>
    ${moreBtn(data.length)}<div class="legend2">${legend}</div><div class="hint">แตะแถวเพื่อแก้ไขหรือลบ${m === 'bp' ? '' : ' · "เปลี่ยน" เทียบกับครั้งก่อนจากที่วัดเดียวกัน'}${goal}</div>`;
}

function viewBody() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  const p = S.data.profile, list = rows('body');
  let graph;
  if (S.metric === 'bp') {
    graph = '<div class="hint">ตัวบน</div>' + chart(byPlace(list, 'sys'), 'mmHg') + '<div class="hint">ตัวล่าง</div>' + chart(byPlace(list, 'dia'), 'mmHg').replace('id="tip"', '');
  } else {
    graph = chart(byPlace(list, S.metric), S.metric === 'weight' ? 'กก.' : 'ซม.', S.metric === 'weight' ? [num(p.targetLow) || null, num(p.targetHigh) || null] : []);
  }
  $('#view').innerHTML = `${tiles()}${formHtml('body')}<div class="card"><h2>📋 บันทึกร่างกาย</h2>${seg('metric', [['weight', 'น้ำหนัก'], ['bp', 'ความดัน']])}${bodyTable(list)}</div>
    <div class="card"><details><summary>📈 ดูกราฟ</summary>${graph}<div class="hint">สีจุดบอกที่วัด · เส้นลากตามวันที่ (วันที่มีหลายค่าใช้ค่าเฉลี่ย) · ต่างที่ต่างเครื่อง ส่วนต่างเล็กน้อยอย่าเพิ่งตีความ</div></details></div>`;
}

const groupOf = test => TESTS.find(t => t[0] === test)?.[2] || OTHER;
const ALL = 'รวม';
// เกณฑ์ของผลหนึ่งรายการ: ใช้ของใบผลนั้น ถ้าไม่มีใช้ของครั้งล่าสุดจากแล็บเดียวกัน
const hasRef = r => has(r.low) || has(r.high);
const refOf = r => hasRef(r) ? r : rows('lab').filter(x => x.test === r.test && x.place === r.place && hasRef(x)).pop();
const refText = r => !r || !hasRef(r) ? '' : has(r.low) && has(r.high) ? `${short(r.low)}–${short(r.high)}` : has(r.high) ? `≤${short(r.high)}` : `≥${short(r.low)}`;
function labValue(r) {
  const ref = refOf(r), fl = ref ? Calc.flag({ value: r.value, low: ref.low, high: ref.high }) : 0;
  return val(ref ? (fl ? 'over' : 'ok') : '', short(r.value) + (fl < 0 ? '↓' : fl > 0 ? '↑' : ''));
}
const dm = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${String(y + 543).slice(2)}`; };

// ตารางเทียบตามครั้งที่วัด: ล่าสุดอยู่ซ้าย แสดง 3 ครั้ง กดขยายแล้วเลื่อนดูย้อนหลังได้ (คอลัมน์รายการอยู่กับที่)
const SHOWN_COLS = 3;
const wide = new Set();
// หนึ่งคอลัมน์ต่อหนึ่งวัน ถ้าวันเดียวกันวัดหลายครั้งให้แสดงซ้อนกันในช่อง
function matrix(title, lines) {
  const all = lines.flatMap(l => l.list);
  const cols = uniq(all.map(r => r.date)).sort().reverse();
  if (!cols.length) return `<div class="card"><h2>${esc(title)}</h2><div class="hint">ยังไม่มีผลบันทึก</div></div>`;
  const open = wide.has(title), shown = open ? cols : cols.slice(0, SHOWN_COLS);
  const head = shown.map(d => `<th>${dm(d)}${uniq(all.filter(r => r.date === d && r.place).map(r => r.place)).map(p => `<small>${esc(p)}</small>`).join('')}</th>`).join('');
  const cells = l => {
    // รายการที่ไม่ได้ตรวจในช่วงที่แสดง ยังต้องเห็นค่าล่าสุด
    const last = l.list.at(-1);
    if (!shown.some(d => l.list.some(r => r.date === d))) return `<td class="older" colspan="${shown.length}">${l.show(last)}<small>ตรวจล่าสุด ${dm(last.date)}</small></td>`;
    return shown.map(d => `<td>${l.list.filter(r => r.date === d).map(l.show).join('<br>') || '–'}</td>`).join('');
  };
  const body = lines.filter(l => l.list.length).map(l => `<tr class="tap" tabindex="0" ${l.attr}><td>${esc(l.name)}<small>${l.range}</small>${l.unit ? `<small>${esc(l.unit)}</small>` : ''}</td>${cells(l)}</tr>`).join('');
  const more = cols.length > SHOWN_COLS ? `<button type="button" class="link" data-wide="${esc(title)}" aria-expanded="${open}">${open ? `ย่อ เหลือ ${SHOWN_COLS} ครั้งล่าสุด` : `ดูทั้งหมด ${cols.length} ครั้ง`}</button>${open ? '<div class="hint">ปัดตารางไปทางซ้ายเพื่อดูค่าเก่า</div>' : ''}` : '';
  return `<div class="card"><h2>${esc(title)}</h2><div class="mx"><table style="--n:${shown.length}"><tr><th>รายการ</th>${head}</tr>${body}</table></div>${more}</div>`;
}
function labLines(list) {
  const names = uniq([...TESTS.map(t => t[0]), ...list.map(r => r.test)]).filter(n => list.some(r => r.test === n));
  return names.map(n => {
    const one = list.filter(r => r.test === n), ref = refText(refOf(one.at(-1)));
    return { name: n, unit: one.at(-1).unit, list: one, show: labValue, range: ref ? esc(ref) : '–', attr: `data-test="${esc(n)}"` };
  });
}

// หน้ารวมทุกค่า: ตารางเทียบแยกตามหมวด พร้อมช่วงเกณฑ์ใต้ชื่อรายการ
function overview() {
  const p = S.data.profile, body = rows('body'), lab = rows('lab');
  const of = key => body.filter(r => has(r[key]));
  const bmi = r => Calc.bmi(num(r.weight), num(p.height));
  const line = (name, unit, list, show, range, m) => ({ name, unit, list, show, range, attr: `data-body="${m}"` });
  const bodyLines = [
    line('น้ำหนัก', 'กก.', of('weight'), r => `<b>${short(r.weight)}</b>`, num(p.targetHigh) > 0 ? `เป้า ${short(p.targetLow)}–${short(p.targetHigh)}` : 'ไม่ได้ตั้งเป้า', 'weight'),
    line('BMI', '', of('weight').filter(r => bmi(r)), r => val(Calc.bmiLevel(bmi(r)), nf(bmi(r), 1)), '18.5–22.9', 'weight'),
    line('ความดัน', 'mmHg', of('sys'), r => val(bpOf(r), `${short(r.sys)}/${short(r.dia)}`), 'บ้าน &lt;125/75<br>ที่อื่น &lt;130/80', 'bp'),
    line('ชีพจร', 'ครั้ง/นาที', of('pulse'), r => `<b>${short(r.pulse)}</b>`, '60–100', 'bp')
  ];
  const groups = uniq([...TESTS.map(t => t[2]), ...lab.map(r => groupOf(r.test))]);
  return `${matrix('ร่างกาย', bodyLines)}${groups.map(g => matrix(g, labLines(lab.filter(r => groupOf(r.test) === g)))).join('')}
    ${labLegend()}`;
}
// คำอธิบายสี ใช้ทุกหมวดในแท็บแล็บ
function labLegend() {
  return `<div class="card"><div class="legend2">${val('ok', 'อยู่ในเกณฑ์')} ${val('soon', 'เฝ้าระวัง')} ${val('over', 'นอกเกณฑ์')} ${val('none', 'ไม่มีเกณฑ์')}</div>
    <div class="hint">ล่าสุดอยู่ซ้าย · แตะแถวเพื่อดูกราฟและประวัติ · เกณฑ์แล็บตามใบผลล่าสุดที่ระบุช่วงไว้ (ไม่ใช่เป้าที่แพทย์ตั้งให้เฉพาะคุณ)</div></div>`;
}
function labPanel() {
  const names = TESTS.filter(t => t[2] === S.group).map(t => t[0]);
  if (!names.length) return '';
  return `<div class="card"><details><summary>📋 กรอกใบผลแล็บ (กลุ่ม${S.group})</summary><form id="panel" novalidate>
    ${field(['pdate', 'วันที่ตรวจ', 'date'], today())}${field(['pplace', 'แล็บ', 'select', placeList('lab')], '')}
    <div class="hint">กรอกเฉพาะที่มีผล · หน่วยและช่วงอ้างอิงใช้ของครั้งล่าสุด ถ้าใบผลต่างให้แตะแก้รายการนั้นภายหลัง</div>
    <div class="grid2">${names.map((n, i) => `<div><label for="p_${i}">${n} (${TESTS.find(t => t[0] === n)[1]})</label><input id="p_${i}" inputmode="decimal" data-name="${esc(n)}"></div>`).join('')}</div>
    <button class="primary">บันทึกทั้งใบ</button></form></details></div>`;
}
function bindPanel() {
  const f = $('#panel');
  if (!f) return;
  $('#f_pplace').onchange = () => { $('#f_pplace_o').hidden = $('#f_pplace').value !== OTHER; };
  const ids = new Map();
  f.onsubmit = async e => {
    e.preventDefault();
    const date = $('#f_pdate').value;
    let place = $('#f_pplace').value;
    if (place === OTHER) place = $('#f_pplace_o').value.trim();
    if (!date || date > today()) return toast('ตรวจสอบวันที่ (ใช้ปี ค.ศ.)');
    if (!place) return toast('เลือกแล็บ เพราะช่วงอ้างอิงต่างกันตามแล็บ');
    const list = [];
    for (const el of f.querySelectorAll('[data-name]')) {
      const raw = el.value.trim();
      if (!raw) continue;
      const value = readNum(raw), test = el.dataset.name;
      if (Number.isNaN(value)) return toast(`ค่า ${test} ไม่ใช่ตัวเลข`);
      const same = rows('lab').filter(r => r.test === test && r.place === place).pop();
      if (!ids.has(test)) ids.set(test, newId());
      list.push({ id: ids.get(test), date, test, value, unit: TESTS.find(t => t[0] === test)[1], low: same?.low ?? '', high: same?.high ?? '', place, note: '' });
    }
    if (!list.length) return toast('ยังไม่ได้กรอกค่า');
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await api('saveMany', { kind: 'lab', rows: list }); render(); toast(`บันทึก ${list.length} รายการ`); }
    catch (err) { toast('บันทึกไม่สำเร็จ: ' + err.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
}
function viewLab() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  const all = rows('lab');
  const groups = uniq([ALL, ...TESTS.map(t => t[2]), ...all.map(r => groupOf(r.test))]);
  const chips = `<div class="chips">${groups.map(g => `<button type="button" data-set="group" data-val="${esc(g)}" aria-pressed="${S.group === g}">${esc(g === ALL ? '📋 รวมทุกค่า' : g)}</button>`).join('')}</div>`;
  if (S.group === ALL) { $('#view').innerHTML = `${chips}${overview()}${formHtml('lab')}`; return; }
  const list = all.filter(r => groupOf(r.test) === S.group);
  const table = matrix(`🧪 ${S.group}`, labLines(list));
  const one = list.filter(r => r.test === S.test);
  const last = one.at(-1);
  const detail = last ? `<div class="card" id="detail"><h2>📈 ${esc(S.test)} (${esc(last.unit)})</h2>${chart(byPlace(one, 'value'), last.unit, [has(last.low) ? last.low : null, has(last.high) ? last.high : null])}</div>
    ${history('lab', one, r => [`${th(r.date)}${sub([r.place, r.note])}`, `${short(r.value)} ${esc(r.unit)}<small>${has(r.low) || has(r.high) ? `เกณฑ์ ${refText(r)}` : ''}</small>`], esc(S.test))}` : '';
  $('#view').innerHTML = `${chips}
    ${table}${labLegend()}${detail}${labPanel()}${formHtml('lab')}`;
}

function viewExercise() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  const list = rows('exercise'), t = today();
  const weeks = [0, 1, 2, 3].map(i => {
    const w = list.filter(r => { const d = Calc.days(r.date, t); return d >= i * 7 && d < (i + 1) * 7; });
    return [i ? `${i * 7}–${i * 7 + 6} วันก่อน` : '7 วันล่าสุด', w.length, w.reduce((a, r) => a + num(r.minutes), 0)];
  });
  $('#view').innerHTML = `${formHtml('exercise')}<div class="card"><h2>📊 สรุป 4 สัปดาห์</h2><table><tr><th>ช่วง</th><th>ครั้ง</th><th>นาที</th></tr>${weeks.map(([n, c, m]) => `<tr><td>${n}</td><td>${c}</td><td>${nf(m)}</td></tr>`).join('')}</table></div>
    ${history('exercise', list, r => [`${esc(r.type)}${sub([r.note])}`, `${th(r.date)}<small>${short(r.minutes)} นาที${has(r.distance) ? ` · ${nf(num(r.distance))} ม.` : ''}</small>`])}`;
}

/* ---------- บันทึกแพทย์ ---------- */
// เก็บในแท็บ ข้อมูลส่วนตัว เป็น key dr{n}_{ช่อง} จึงไม่ต้องแก้ Apps Script / Deploy ใหม่
const WEEK = [['mon', 'จันทร์'], ['tue', 'อังคาร'], ['wed', 'พุธ'], ['thu', 'พฤหัสบดี'], ['fri', 'ศุกร์'], ['sat', 'เสาร์'], ['sun', 'อาทิตย์']];
const DR_FIELDS = () => [['name', 'ชื่อแพทย์'], ['dept', 'แผนก / ความเชี่ยวชาญ'], ['hospital', 'โรงพยาบาล'], ['room', 'สถานที่ / ห้องตรวจ'],
  ...WEEK.map(([k, n]) => [k, `เวลาตรวจ วัน${n}`]), ['off', 'หยุด / งดตรวจ'], ['tel', 'โทร', 'tel'], ['map', 'ลิงก์แผนที่ (Google Maps)'], ['fb', 'ลิงก์ Facebook (https://…)'], ['line', 'LINE (@ไอดี หรือลิงก์ https://…)'], ['note', 'อื่นๆ', 'textarea']];

function doctors() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^dr(\d+)_name$/.exec(k)?.[1]).filter(n => n && p[`dr${n}_name`]).sort((a, b) => a - b)
    .map(n => ({ n, ...Object.fromEntries(DR_FIELDS().map(([k]) => [k, p[`dr${n}_${k}`] || ''])) }));
}

// รับได้ทั้งลิงก์ https, @ไอดีบัญชีทางการ และไอดีส่วนตัว
function lineHref(v) {
  if (/^https:\/\//.test(v)) return v;
  if (/^@[\w.-]+$/.test(v)) return `https://line.me/R/ti/p/${encodeURIComponent(v)}`;
  return /^[\w.-]+$/.test(v) ? `https://line.me/R/ti/p/~${v}` : '';
}

function doctorCard(x) {
  const item = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const days = WEEK.map(([k, n]) => item(n, text(x[k]))).join('');
  const web = (v, name) => v && (/^https?:\/\//.test(v) ? anchor(esc(v), name) : text(v));
  const line = x.line && (lineHref(x.line) ? anchor(esc(lineHref(x.line)), /^https?:/.test(x.line) ? 'เปิด LINE' : esc(x.line)) : esc(x.line));
  const other = item('สถานที่', text(x.room)) + item('แผนที่', web(x.map, 'เปิดแผนที่')) + item('หยุด', text(x.off)) + item('โทร', x.tel && phone(x.tel)) + item('Facebook', web(x.fb, 'เปิดเพจ')) + item('LINE', line) + item('อื่นๆ', text(x.note));
  return `<div class="card ins"><h2>👨‍⚕️ ${esc(x.name)}</h2><div class="hint">${[x.dept, x.hospital].filter(Boolean).map(esc).join(' · ')}</div>
    ${days ? `<h3>ตารางออกตรวจ</h3><dl>${days}</dl>` : ''}${other ? `<h3>ข้อมูลอื่น</h3><dl>${other}</dl>` : ''}
    <div class="row" style="margin-top:10px"><button type="button" data-dr="${x.n}">✏️ แก้ไข</button></div></div>`;
}

function viewDoctors(tabs) {
  const list = doctors(), old = list.find(x => x.n === S.dr);
  const form = `<form class="${old ? 'card' : ''}" id="drf" novalidate>${old ? BACK + '<h2>✏️ แก้ไขข้อมูลแพทย์</h2>' : ''}
    ${DR_FIELDS().map(f => field(f, old?.[f[0]] ?? '')).join('')}<button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="drCancel">ยกเลิก</button><button type="button" id="drRemove" class="danger">ลบแพทย์คนนี้</button></div>' : ''}</form>`;
  $('#view').innerHTML = old ? form : tabs + list.map(doctorCard).join('') + `<div class="card"><details${list.length ? '' : ' open'}><summary>➕ เพิ่มแพทย์</summary>${form}</details></div>`;
  const f = $('#drf');
  const send = async (work, msg) => {
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await work(); S.dr = null; render(); scrollTo(0, 0); toast(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  let slot = old?.n;
  f.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(DR_FIELDS());
    if (long) return toast(long);
    const row = Object.fromEntries(DR_FIELDS().map(([k]) => [k, $('#f_' + k).value.trim()]));
    if (!row.name) return toast('ใส่ชื่อแพทย์');
    send(async () => {
      if (!slot) {
        // โหลดใหม่ก่อนเลือกช่อง กันทับแพทย์ที่เพิ่มจากเครื่องอื่น
        await api('load');
        for (slot = 1; S.data.profile[`dr${slot}_name`]; slot++);
      }
      await saveKeys(Object.fromEntries(Object.entries(row).map(([k, v]) => [`dr${slot}_${k}`, v])));
    }, 'บันทึกแล้ว');
  };
  if ($('#drCancel')) $('#drCancel').onclick = () => { S.dr = null; render(); scrollTo(0, 0); };
  if ($('#drRemove')) $('#drRemove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ (กู้ไม่ได้)'; return; }
    send(() => saveKeys(Object.fromEntries(DR_FIELDS().map(([k]) => [`dr${old.n}_${k}`, '']))), 'ลบแล้ว');
  };
}

/* ---------- บันทึกอื่นๆ (เช่น ราคายา) ---------- */
// เก็บในแท็บ ข้อมูลส่วนตัว เป็น key ot{n}_{ช่อง} จึงไม่ต้องแก้ Apps Script / Deploy ใหม่
const OT_FIELDS = () => [['title', 'หัวข้อ'], ['text', 'รายละเอียด', 'textarea']];
function others() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^ot(\d+)_title$/.exec(k)?.[1]).filter(n => n && p[`ot${n}_title`]).sort((a, b) => a - b)
    .map(n => ({ n, ...Object.fromEntries(OT_FIELDS().map(([k]) => [k, p[`ot${n}_${k}`] || ''])) }));
}
function viewOthers(tabs) {
  const list = others(), old = list.find(x => x.n === S.ot);
  const form = `<form class="${old ? 'card' : ''}" id="otf" novalidate>${old ? BACK + '<h2>✏️ แก้ไขบันทึก</h2>' : ''}
    ${OT_FIELDS().map(f => field(f, old?.[f[0]] ?? '')).join('')}<button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="otCancel">ยกเลิก</button><button type="button" id="otRemove" class="danger">ลบบันทึกนี้</button></div>' : ''}</form>`;
  const card = x => `<div class="card ins"><h2>📝 ${esc(x.title)}</h2><div style="line-height:1.7;margin-top:6px">${text(x.text)}</div>
    <div class="row" style="margin-top:10px"><button type="button" data-ot="${x.n}">✏️ แก้ไข</button></div></div>`;
  $('#view').innerHTML = old ? form : tabs + (list.length ? list.map(card).join('') : '<div class="card"><div class="hint">ยังไม่มีบันทึก เช่น ราคายา ข้อมูลที่ไม่เข้าหมวดอื่น</div></div>') + `<div class="card"><details${list.length ? '' : ' open'}><summary>➕ เพิ่มบันทึก</summary>${form}</details></div>`;
  const f = $('#otf');
  const send = async (work, msg) => {
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await work(); S.ot = null; render(); scrollTo(0, 0); toast(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  let slot = old?.n;
  f.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(OT_FIELDS());
    if (long) return toast(long);
    const row = Object.fromEntries(OT_FIELDS().map(([k]) => [k, $('#f_' + k).value.trim()]));
    if (!row.title) return toast('ใส่หัวข้อ');
    send(async () => {
      if (!slot) {
        // โหลดใหม่ก่อนเลือกช่อง กันทับบันทึกที่เพิ่มจากเครื่องอื่น
        await api('load');
        for (slot = 1; S.data.profile[`ot${slot}_title`]; slot++);
      }
      await saveKeys(Object.fromEntries(Object.entries(row).map(([k, v]) => [`ot${slot}_${k}`, v])));
    }, 'บันทึกแล้ว');
  };
  if ($('#otCancel')) $('#otCancel').onclick = () => { S.ot = null; render(); scrollTo(0, 0); };
  if ($('#otRemove')) $('#otRemove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ (กู้ไม่ได้)'; return; }
    send(() => saveKeys(Object.fromEntries(OT_FIELDS().map(([k]) => [`ot${old.n}_${k}`, '']))), 'ลบแล้ว');
  };
}

function viewMed() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  const tabs = seg('sub', [['visit', '🏥 พบแพทย์'], ['doctor', '👨‍⚕️ บันทึกแพทย์'], ['med', '💊 ยา'], ['donation', '🩸 Blood Donate'], ['vaccine', '💉 วัคซีน'], ['other', '📝 อื่นๆ']]);
  if (S.sub === 'doctor') return viewDoctors(tabs);
  if (S.sub === 'other') return viewOthers(tabs);
  let body;
  if (S.sub === 'med') {
    const line = r => [`<b>${esc(r.name)}</b> ${esc(r.dose)}${sub([r.how, r.note])}`, `<small>${r.date ? 'เริ่ม ' + th(r.date) : ''}${r.stop ? '<br>หยุด ' + th(r.stop) : ''}</small>`];
    const all = rows('med');
    body = history('med', all.filter(r => !r.stop), line, 'ยาที่ใช้อยู่') + formHtml('med') + (all.some(r => r.stop) ? history('med', all.filter(r => r.stop), line, 'หยุดแล้ว') : '');
  } else if (S.sub === 'donation') {
    const list = rows('donation');
    body = formHtml('donation') + `<div class="card"><h2>📈 Hb ก่อนบริจาค</h2>${chart([{ name: 'Hb', pts: list.filter(r => has(r.hb)).map(r => ({ date: r.date, v: Number(r.hb) })) }], 'g/dL')}</div>` +
      history('donation', list, r => [`ครั้งที่ ${esc(r.no || '–')}${sub([r.place, r.note])}`, `${th(r.date)}<small>${has(r.plt) ? 'PLT ' + short(r.plt) : ''}${has(r.hb) ? ' · Hb ' + short(r.hb) : ''}</small>`]);
  } else if (S.sub === 'vaccine') {
    body = formHtml('vaccine') + history('vaccine', rows('vaccine'), r => [`${esc(r.vaccine)}${sub([r.place, r.brand, r.note])}`, `${th(r.date)}<small>${r.next ? 'นัด ' + th(r.next) : ''}</small>`]);
  } else {
    body = appointments().filter(a => a.kind === 'medical').map(apptCard).join('') + sos() + formHtml('medical') + history('medical', rows('medical'), r => [`${esc(r.title || r.type)}${sub([r.title ? r.type : '', r.place, r.treatment, parseAppt(r.note).rest])}`, `${th(r.date)}<small>${has(r.cost) ? nf(num(r.cost)) + ' บาท' : ''}${r.next ? '<br>นัด ' + th(r.next) : ''}</small>`]);
  }
  $('#view').innerHTML = tabs + body + docsCard('med', '📄 เอกสาร');
}

function sos() {
  const p = S.data.profile;
  const tel = s => linkify(esc(s), t => t.replace(/0\d{1,2}[- ]?\d{3}[- ]?\d{3,4}/g, m => `<a href="tel:${m.replace(/[- ]/g, '')}">${m}</a>`));
  const items = PROFILE.filter(([k]) => !/^(contact|target|height)/.test(k) && p[k]).map(([k, n]) => `<dt>${n}</dt><dd>${k === 'birth' ? th(p[k]) : tel(p[k])}</dd>`);
  const contacts = [1, 2].filter(n => p[`contact${n}`] || p[`contact${n}Name`]).map(n => `<dt>ติดต่อฉุกเฉิน ${n}</dt><dd>${esc([p[`contact${n}Name`], p[`contact${n}Rel`] && `(${p[`contact${n}Rel`]})`].filter(Boolean).join(' '))}<br>${tel(p[`contact${n}`] || '')}</dd>`);
  return `<div class="card sos"><details><summary>🆘 ข้อมูลฉุกเฉิน</summary><dl>${[...items, ...contacts].join('')}</dl><button type="button" class="link" data-go="settings">แก้ไขข้อมูล</button></details></div>`;
}

function csv() {
  const q = v => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const blocks = Object.keys(FORMS).map(kind => {
    const cols = uniq(['date', ...FORMS[kind]().map(f => f[0])]);
    return [q(TITLES[kind]), cols.map(q).join(','), ...rows(kind).map(r => cols.map(c => q(r[c])).join(','))].join('\n');
  });
  const p = S.data.profile;
  blocks.unshift([q('ข้อมูลส่วนตัว'), ...PROFILE.map(([k, n]) => `${q(n)},${q(p[k])}`)].join('\n'));
  for (const x of policies()) blocks.push([q(`ประกัน ${x.company}`), ...INS_FIELDS().map(([k, n]) => `${q(n)},${q(x[k])}`)].join('\n'));
  for (const x of doctors()) blocks.push([q(`แพทย์ ${x.name}`), ...DR_FIELDS().map(([k, n]) => `${q(n)},${q(x[k])}`)].join('\n'));
  for (const x of others()) blocks.push([q(`บันทึก ${x.title}`), `${q('รายละเอียด')},${q(x.text)}`].join('\n'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + blocks.join('\n\n')], { type: 'text/csv' }));
  a.download = `HealthRecord_${today()}.csv`;
  a.click();
}
function viewSettings() {
  const p = S.data.profile;
  $('#view').innerHTML = `${birth() ? BACK : ''}<form class="card" id="pf"><h2>ข้อมูลส่วนตัว</h2>${PROFILE.map(([k, n, type]) => field([k, n, type], p[k] ?? '')).join('')}<button class="primary">บันทึก</button></form>
    <div class="card"><h2>ข้อมูล</h2><div class="row"><button type="button" id="reload">โหลดใหม่</button><button type="button" id="export">สำรองเป็น CSV</button></div>
    <div class="hint">CSV มีข้อมูลสุขภาพทั้งหมด เก็บในที่ส่วนตัว</div>
    <button type="button" class="link" id="logout">ตัดการเชื่อมต่อและลบข้อมูลในเครื่องนี้</button><div class="hint">${S.synced ? `ซิงก์ล่าสุด ${S.synced.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น. · ` : ''}เวอร์ชัน ${VERSION}</div></div>`;
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    const long = tooLong(PROFILE);
    if (long) return toast(long);
    const profile = {};
    for (const [k] of PROFILE) profile[k] = $('#f_' + k).value.trim();
    if (!profile.birth) return toast('ใส่วันเกิด');
    try { await api('saveProfile', { profile }); render(); toast('บันทึกแล้ว'); } catch (err) { toast(err.message); }
  };
  $('#reload').onclick = () => refresh(true);
  $('#export').onclick = csv;
  $('#logout').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return; }
    store.set('cfg', null); store.set('data', null); S.cfg = S.data = null; go('home');
  };
}
const MAX_TEXT = 1000;
function tooLong(fields) {
  for (const [name, label] of fields) {
    const n = $('#f_' + name)?.value.trim().length || 0;
    if (n > MAX_TEXT) return `ยังไม่บันทึก: "${label}" ยาว ${nf(n)} ตัวอักษร เกิน ${nf(MAX_TEXT)}`;
  }
  return '';
}
document.addEventListener('input', e => {
  const el = e.target;
  if (!el.matches('input[id^=f_]:not([type=date]),textarea[id^=f_]')) return;
  const n = el.value.trim().length;
  let c = el.nextElementSibling?.classList.contains('count') ? el.nextElementSibling : null;
  if (n <= MAX_TEXT - 100) return c?.remove();
  if (!c) { c = document.createElement('div'); el.after(c); }
  c.className = `count${n > MAX_TEXT ? ' over' : ''}`;
  c.textContent = `${nf(n)} / ${nf(MAX_TEXT)} ตัวอักษร`;
});

// รูปเอกสารเก็บใน Sheet ส่วนตัว: img{n}_name และชิ้นส่วน img{n}_00, _01, ... (ขึ้นต้นด้วย ':')
function docImages() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^img(\d+)_name$/.exec(k)?.[1]).filter(Boolean).sort((a, b) => a - b).map(n => {
    const parts = Object.keys(p).filter(k => new RegExp(`^img${n}_\\d+$`).test(k)).sort();
    const src = parts.map(k => String(p[k]).replace(/^:/, '')).join('');
    return { n, name: String(p[`img${n}_name`]).replace(/^:/, ''), tab: String(p[`img${n}_tab`] || 'med').replace(/^:/, ''), src };
  }).filter(d => /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(d.src));
}

function docsCard(tab, title) {
  const docs = docImages().filter(d => d.tab === tab);
  if (!docs.length) return '';
  const open = docs.find(d => d.n === S.doc);
  return `<div class="card"><h2>${title}</h2><div class="chips">${docs.map(d => `<button type="button" data-doc="${d.n}" aria-pressed="${S.doc === d.n}">${esc(d.name)}</button>`).join('')}</div>
    ${open ? `<div class="docbox"><img src="${open.src}" alt="${esc(open.name)}" data-zoom="1" class="${S.zoom ? 'zoom' : ''}"></div><div class="hint">แตะรูปเพื่อ${S.zoom ? 'ย่อ' : 'ขยาย'} · แตะชื่อปุ่มอีกครั้งเพื่อปิด</div>` : ''}</div>`;
}

/* ---------- ประกันสุขภาพ ---------- */
// เก็บในแท็บ ข้อมูลส่วนตัว เป็น key ins{n}_{ช่อง} จึงไม่ต้องแก้ Apps Script / Deploy ใหม่
const INS_LIMITS = [['total', 'วงเงินคุ้มครองรวม'], ['room', 'ค่าห้อง + อาหาร ต่อวัน'], ['ipd', 'ผู้ป่วยใน (IPD)'], ['opd', 'ผู้ป่วยนอก (OPD)'], ['surgery', 'ค่าผ่าตัด'], ['accident', 'อุบัติเหตุ'], ['critical', 'โรคร้ายแรง'], ['dental', 'ทันตกรรม']];
const INS_OTHER = 'ชดเชยรายวัน / อื่นๆ';
const FREQ = { 'รายปี': 12, 'ราย 6 เดือน': 6, 'ราย 3 เดือน': 3, 'รายเดือน': 1 };
const INS_FIELDS = () => [['company', 'บริษัทประกัน'], ['plan', 'แผน / ชื่อกรมธรรม์'], ['policy', 'เลขกรมธรรม์'],
  ...INS_LIMITS.map(([k, n]) => [k, `${n} (บาท)`, 'textarea']), ['limitOther', INS_OTHER, 'textarea'],
  ['premium', 'เบี้ยประกันต่องวด (บาท)'], ['freq', 'งวดการจ่าย', 'select', Object.keys(FREQ)], ['due', 'กำหนดจ่ายครั้งถัดไป', 'date'], ['end', 'วันสิ้นสุดความคุ้มครอง', 'date'],
  ['agent', 'ตัวแทน (ชื่อ)'], ['agentTel', 'เบอร์ตัวแทน', 'tel'], ['hotline', 'เบอร์บริษัท / สายด่วน', 'tel'], ['note', 'อื่นๆ (ข้อยกเว้น, ระยะรอคอย, วิธีเคลม)', 'textarea']];

function policies() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^ins(\d+)_company$/.exec(k)?.[1]).filter(n => n && p[`ins${n}_company`]).sort((a, b) => a - b)
    .map(n => ({ n, ...Object.fromEntries(INS_FIELDS().map(([k]) => [k, p[`ins${n}_${k}`] || ''])) }));
}
const money = v => /^\d[\d,]*(\.\d+)?$/.test(v) ? Number(v.replace(/,/g, '')).toLocaleString('en-US', { minimumFractionDigits: v.includes('.') ? 2 : 0 }) : esc(v);
const phone = v => /^[\d\- ]{4,}$/.test(v) ? `<a href="tel:${v.replace(/[- ]/g, '')}">${esc(v)}</a>` : esc(v);
// บวกเดือนแบบไม่ล้นไปเดือนถัดไป (31 ม.ค. + 1 เดือน = สิ้นเดือน ก.พ.)
function nextDue(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}
function dueTag(date) {
  const left = Calc.days(today(), date);
  return left < 0 ? ['over', `เลยกำหนด ${-left} วัน`] : left <= SOON_DAYS ? ['soon', left ? `อีก ${left} วัน` : 'วันนี้'] : ['ok', `อีก ${left} วัน`];
}

// ช่องวงเงิน: บรรทัดละรายการ "ชื่อ = จำนวน"; บรรทัดที่ไม่มี = เป็นหมายเหตุ
function limitBlock(label, v) {
  if (!v) return '';
  const lines = String(v).split('\n').map(l => l.trim()).filter(Boolean);
  const kv = (n, a) => `<div class="kv"><span>${n}</span><b>${a}</b></div>`;
  if (lines.length === 1 && !lines[0].includes(' = ')) return `<div class="lim">${kv(`<em>${label}</em>`, money(lines[0]))}</div>`;
  return `<div class="lim"><em>${label}</em>${lines.map(l => { const i = l.indexOf(' = '); return i < 0 ? `<small>${esc(l)}</small>` : kv(esc(l.slice(0, i)), money(l.slice(i + 3))); }).join('')}</div>`;
}

function policyCard(x) {
  const item = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const tag = d => d ? ` <span class="tag ${dueTag(d)[0]}">${dueTag(d)[1]}</span>` : '';
  const limits = INS_LIMITS.filter(([k]) => k !== 'total').map(([k, n]) => limitBlock(n, x[k])).join('') + limitBlock(INS_OTHER, x.limitOther);
  const pay = item('เบี้ยต่องวด', x.premium && `${money(x.premium)}${x.freq ? ' · ' + esc(x.freq) : ''}`) + item('จ่ายครั้งถัดไป', x.due && th(x.due) + tag(x.due)) + item('คุ้มครองถึง', x.end && th(x.end) + tag(x.end));
  const other = item('เลขกรมธรรม์', esc(x.policy)) + item('ตัวแทน', [esc(x.agent), x.agentTel && phone(x.agentTel)].filter(Boolean).join('<br>')) + item('สายด่วน', x.hotline && phone(x.hotline)) + item('หมายเหตุ', text(x.note));
  const block = (title, body) => body ? `<h3>${title}</h3><dl>${body}</dl>` : '';
  return `<div class="card ins"><h2>🛡️ ${esc(x.company)}</h2>${x.plan ? `<div class="hint">${esc(x.plan)}</div>` : ''}
    ${limitBlock(INS_LIMITS[0][1], x.total)}${block('การจ่ายเบี้ย', pay)}
    <details><summary>รายละเอียด</summary>${limits ? `<h3>วงเงิน (บาท)</h3>${limits}` : ''}${block('ข้อมูลอื่น', other)}
    <div class="row" style="margin-top:10px"><button type="button" data-ins="${x.n}">✏️ แก้ไข</button>${x.due && FREQ[x.freq] ? `<button type="button" data-paid="${x.n}">✓ จ่ายงวดนี้แล้ว</button>` : ''}</div></details></div>`;
}

async function saveKeys(profile) {
  const fresh = Object.keys(profile).some(k => !(k in S.data.profile));
  await api('saveProfile', { profile });
  // key ใหม่ถูก Sheet แปลงชนิดได้ (เลข 0 นำหน้าหาย) บันทึกซ้ำจะเขียนเป็นข้อความตรงตัว
  if (fresh) await api('saveProfile', { profile });
}

// ตารางเปรียบเทียบ: key insCompare ใน Sheet บรรทัดละ 1 แถว คั่นช่องด้วย | แถวแรกเป็นหัวตาราง
function compareCard() {
  const lines = String(S.data.profile.insCompare || '').split('\n').filter(l => l.includes('|')).map(l => l.split('|'));
  if (lines.length < 2) return '';
  const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
  return `<div class="card"><details><summary>⚖️ สรุปผลประโยชน์ (บาท)</summary><div class="cmp"><table>${row(lines[0], 'th')}${lines.slice(1).map(l => row(l, 'td')).join('')}</table></div><div class="hint">++ = ยังมีวงเงินหมวดอื่นแยกต่างหาก · ค่ารักษาเบิกรวมกันได้ไม่เกินที่จ่ายจริง</div></details></div>`;
}

function viewIns() {
  const list = policies(), old = list.find(x => x.n === S.ins);
  const form = `<form class="${old ? 'card' : ''}" id="insf" novalidate>${old ? BACK : ''}${old ? '<h2>✏️ แก้ไขกรมธรรม์</h2>' : ''}<div class="hint">ช่องวงเงินใส่ตัวเลขอย่างเดียว หรือหลายบรรทัดแบบ "ชื่อ = จำนวน"</div>
    ${INS_FIELDS().map(f => field(f, old?.[f[0]] ?? '')).join('')}<button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="insCancel">ยกเลิก</button><button type="button" id="insRemove" class="danger">ลบกรมธรรม์นี้</button></div>' : ''}</form>`;
  $('#view').innerHTML = old ? form : docsCard('ins', '🪪 บัตรและเอกสารประกัน') + compareCard() + list.map(policyCard).join('') + `<div class="card"><details${list.length ? '' : ' open'}><summary>➕ เพิ่มกรมธรรม์</summary>${form}</details></div>`;
  const f = $('#insf');
  f.querySelectorAll('select').forEach(sel => sel.onchange = () => { $('#' + sel.id + '_o').hidden = sel.value !== OTHER; });
  const send = async (work, msg) => {
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await work(); S.ins = null; render(); scrollTo(0, 0); toast(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  let slot = old?.n;
  f.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(INS_FIELDS());
    if (long) return toast(long);
    const row = {};
    for (const [name, , type] of INS_FIELDS()) {
      let v = $('#f_' + name).value.trim();
      if (type === 'select' && v === OTHER) v = $('#f_' + name + '_o').value.trim();
      row[name] = v;
    }
    if (!row.company) return toast('ใส่ชื่อบริษัทประกัน');
    send(async () => {
      if (!slot) {
        // โหลดใหม่ก่อนเลือกช่อง กันทับกรมธรรม์ที่เพิ่มจากเครื่องอื่น
        await api('load');
        for (slot = 1; S.data.profile[`ins${slot}_company`]; slot++);
      }
      await saveKeys(Object.fromEntries(Object.entries(row).map(([k, v]) => [`ins${slot}_${k}`, v])));
    }, 'บันทึกแล้ว');
  };
  if ($('#insCancel')) $('#insCancel').onclick = () => { S.ins = null; render(); scrollTo(0, 0); };
  if ($('#insRemove')) $('#insRemove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ (กู้ไม่ได้)'; return; }
    send(() => saveKeys(Object.fromEntries(INS_FIELDS().map(([k]) => [`ins${old.n}_${k}`, '']))), 'ลบแล้ว');
  };
}

async function markPaid(btn) {
  const x = policies().find(p => p.n === btn.dataset.paid);
  if (!x || S.busy) return;
  const next = nextDue(x.due, FREQ[x.freq]);
  if (!btn.dataset.sure) { btn.dataset.sure = '1'; btn.textContent = `ยืนยัน: งวดหน้า ${th(next)}`; return; }
  S.busy = true; btn.disabled = true;
  try { await saveKeys({ [`ins${x.n}_due`]: next }); render(); toast('เลื่อนกำหนดจ่ายแล้ว'); }
  catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); btn.disabled = false; }
  S.busy = false;
}

function setup() {
  $('#view').innerHTML = `<form class="card" id="f"><h2>ตั้งค่าครั้งแรก</h2>
  <label for="url">ลิงก์ Web app จาก Apps Script</label><input id="url" name="username" type="text" inputmode="url" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required placeholder="https://script.google.com/macros/s/…/exec">
  <label for="key">รหัส (APP_KEY)</label><input id="key" name="password" type="password" autocomplete="current-password" required>
  <button class="primary">เชื่อมต่อ</button><div class="hint">เก็บไว้ในเครื่องนี้ ถ้ามือถือถามให้บันทึกรหัสผ่าน กดบันทึกได้ เครื่องใหม่จะเติมให้</div></form>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const url = $('#url').value.trim();
    if (!/^https:\/\/script\.google\.com\//.test(url)) return toast('ลิงก์ต้องขึ้นต้นด้วย https://script.google.com/');
    S.cfg = { url, key: $('#key').value };
    try { await api('load'); store.set('cfg', S.cfg); render(); }
    catch (err) { S.cfg = null; toast('เชื่อมต่อไม่ได้: ' + err.message); }
  };
}
const birth = () => S.data.profile.birth;
function header() {
  const p = S.data?.profile;
  if (p?.birth) {
    const a = Calc.age(p.birth, today());
    $('#age').textContent = `อายุ ${a.y} ปี ${a.m} เดือน`;
  } else $('#age').textContent = '';
}
const NAV = [['home', '🏠', 'หน้าแรก'], ['body', '⚖️', 'ร่างกาย'], ['lab', '🧪', 'แล็บ'], ['exercise', '🏊', 'ออกกำลัง'], ['med', '🏥', 'การแพทย์'], ['ins', '🛡️', 'ประกัน']];
function render() {
  S.dirty = false;
  const ready = S.cfg && S.data;
  header();
  $('#gear').hidden = !ready;
  $('#nav').innerHTML = !ready ? '' : NAV.map(([k, i, n]) => `<button type="button" data-go="${k}" aria-pressed="${S.tab === k}"><i>${i}</i>${n}</button>`).join('');
  if (!S.cfg) return setup();
  if (!S.data) { $('#view').innerHTML = '<div class="card">กำลังโหลดข้อมูล…</div>'; return; }
  if (!birth()) { viewSettings(); return; }
  // แก้เรื่องติดตามเปิดจากหน้าแรกได้
  if (S.editing && S.tab === 'home') $('#view').innerHTML = formHtml(S.editing.kind);
  else ({ home: viewHome, body: viewBody, lab: viewLab, exercise: viewExercise, med: viewMed, ins: viewIns, settings: viewSettings })[S.tab]();
  bindForm();
  bindPanel();
}

document.addEventListener('click', e => {
  if (e.target.closest('a')) return;
  const t = e.target.closest('[data-go],[data-add],[data-edit],[data-set],[data-test],[data-body],[data-tip],[data-doc],[data-zoom],[data-ins],[data-dr],[data-ot],[data-wide],[data-paid],[data-back],#more,#themeBtn,#gear');
  if (!t) return;
  const d = t.dataset;
  const redraw = () => { const y = scrollY; render(); scrollTo(0, y); };
  if (t.id === 'themeBtn') { store.set('theme', theme() === 'teal' ? 'blue' : 'teal'); applyTheme(); }
  else if (!S.cfg || !S.data) return;
  else if (t.id === 'gear') go('settings');
  else if (d.go) go(d.go);
  else if (d.add) {
    S.metric = d.add; go('body');
    const input = $(d.add === 'bp' ? '#f_sys' : '#f_weight');
    if (input) { input.closest('details').open = true; input.closest('.card').scrollIntoView(); input.focus({ preventScroll: true }); }
  }
  else if ('back' in d) goBack();
  else if (d.edit) { S.backY = scrollY; S.editing = { kind: d.edit, row: S.data[d.edit].find(r => r.id === d.id) }; render(); scrollTo(0, 0); }
  else if (d.set) { S[d.set] = d.val; if (d.set === 'group') S.test = ''; S.shown = PAGE; redraw(); }
  else if (d.body) { S.tab = 'body'; S.editing = null; S.metric = d.body; S.shown = PAGE; render(); }
  else if (d.test) { S.tab = 'lab'; S.editing = null; S.group = groupOf(d.test); S.test = d.test; S.shown = PAGE; render(); $('#detail')?.scrollIntoView(); }
  else if (d.tip) { const tip = $('#tip'); if (tip) tip.textContent = d.tip; }
  else if (d.doc) { S.doc = S.doc === d.doc ? null : d.doc; S.zoom = false; redraw(); }
  else if (d.zoom) { S.zoom = !S.zoom; redraw(); }
  else if (d.wide) { wide.has(d.wide) ? wide.delete(d.wide) : wide.add(d.wide); redraw(); }
  else if (d.ins) { S.backY = scrollY; S.ins = d.ins; render(); scrollTo(0, 0); }
  else if (d.dr) { S.backY = scrollY; S.dr = d.dr; render(); scrollTo(0, 0); }
  else if (d.ot) { S.backY = scrollY; S.ot = d.ot; render(); scrollTo(0, 0); }
  else if (d.paid) markPaid(t);
  else if (t.id === 'more') { S.shown += PAGE; redraw(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.tap')) e.target.click(); });

async function refresh(say) {
  if (!S.cfg) return;
  try {
    await api('load');
    // ไม่วาดทับฟอร์มที่พิมพ์ค้างอยู่
    if (say || !(S.dirty || document.activeElement?.matches('input,textarea,select'))) render();
    else header();
    if (say) toast('โหลดข้อมูลล่าสุดแล้ว');
  } catch (e) { toast('ออฟไลน์ — แสดงข้อมูลที่เก็บไว้ในเครื่อง'); }
}

document.addEventListener('input', () => { S.dirty = true; });
// ซิงก์ข้ามเครื่อง: ดึงข้อมูลใหม่เมื่อสลับกลับมาที่แอปหรือเน็ตกลับมา
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.busy && Date.now() - (S.synced || 0) > 10000) refresh(); });
addEventListener('online', () => refresh());

applyTheme();
render();
refresh();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
