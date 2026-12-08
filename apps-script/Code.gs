/**
 * HealthRecord backend — ผูกกับ Google Sheet (Extensions > Apps Script)
 * ตั้งรหัสที่ Project Settings > Script properties: APP_KEY (ยาวอย่างน้อย 12 ตัว)
 * คอลัมน์สุดท้ายของทุกแท็บคือ ID · แท็บที่ยังไม่มีจะถูกสร้างให้เอง
 */
var KINDS = {
  body:     { tab: 'ร่างกาย', cols: ['date', 'weight', 'waist', 'sys', 'dia', 'pulse', 'place', 'note'] },
  lab:      { tab: 'ผลแล็บ', cols: ['date', 'test', 'value', 'unit', 'low', 'high', 'place', 'note'] },
  exercise: { tab: 'ออกกำลังกาย', cols: ['date', 'type', 'minutes', 'distance', 'note'] },
  med:      { tab: 'ยา', cols: ['name', 'dose', 'how', 'date', 'stop', 'note'] },
  medical:  { tab: 'การแพทย์', cols: ['date', 'type', 'title', 'place', 'treatment', 'cost', 'next', 'note'] },
  donation: { tab: 'บริจาคเลือด', cols: ['date', 'no', 'plt', 'hb', 'place', 'next', 'note'] },
  vaccine:  { tab: 'วัคซีน', cols: ['date', 'vaccine', 'place', 'brand', 'next', 'note'] },
  followup: { tab: 'ติดตามกับแพทย์', cols: ['date', 'priority', 'title', 'detail', 'status'] }
};
var DATE_COLS = { date: true, next: true, stop: true };
var NUM_COLS = { weight: true, waist: true, sys: true, dia: true, pulse: true, value: true, low: true, high: true, minutes: true, distance: true, plt: true, hb: true, cost: true };
var PROFILE_TAB = 'ข้อมูลส่วนตัว', TRASH_TAB = 'ถังขยะ';

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var key = PropertiesService.getScriptProperties().getProperty('APP_KEY');
    if (!key || key.length < 12) throw new Error('ยังไม่ได้ตั้ง APP_KEY (อย่างน้อย 12 ตัว) ใน Script properties');
    if (req.key !== key) { Utilities.sleep(1500); throw new Error('รหัสไม่ถูกต้อง'); }
    var actions = { load: null, save: save_, saveMany: saveMany_, remove: remove_, saveProfile: saveProfile_ };
    if (!actions.hasOwnProperty(req.action)) throw new Error('ไม่รู้จักคำสั่ง');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (actions[req.action]) { actions[req.action](req); SpreadsheetApp.flush(); }
      out = { ok: true, app: 'healthrecord', data: load_() };
    } finally { lock.releaseLock(); }
  } catch (err) {
    out = { ok: false, error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name, header) {
  var s = ss_().getSheetByName(name);
  if (!s) { s = ss_().insertSheet(name); s.appendRow(header); s.setFrozenRows(1); }
  return s;
}
function kind_(name) {
  if (!KINDS.hasOwnProperty(name)) throw new Error('ไม่รู้จักประเภท');
  return KINDS[name];
}
function tab_(k) { return sheet_(k.tab, k.cols.concat('id')); }
function tz_() { return ss_().getSpreadsheetTimeZone(); }
function iso_(v) { return v instanceof Date ? Utilities.formatDate(v, tz_(), 'yyyy-MM-dd') : String(v == null ? '' : v); }
/** กันข้อความถูกตีความเป็นสูตร */
function text_(v) { var s = String(v == null ? '' : v).slice(0, 1000); return /^[=+\-@]/.test(s) ? "'" + s : s; }

function cell_(col, v) {
  if (v === '' || v == null) return '';
  if (DATE_COLS[col]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v.slice(0, 4) > '2100') throw new Error('วันที่ไม่ถูกต้อง (ใช้ปี ค.ศ.)');
    return Utilities.parseDate(v, tz_(), 'yyyy-MM-dd');
  }
  if (NUM_COLS[col]) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) throw new Error('ตัวเลขไม่ถูกต้อง');
    return n;
  }
  return text_(v);
}

function rows_(kind) {
  var k = KINDS[kind], s = tab_(k), n = s.getLastRow() - 1, w = k.cols.length + 1;
  if (n < 1) return [];
  var values = s.getRange(2, 1, n, w).getValues(), out = [];
  values.forEach(function (r, i) {
    if (r.slice(0, w - 1).join('') === '') return;
    // แถวที่พิมพ์ใน Sheet เองยังไม่มี ID ให้เติม
    if (!r[w - 1]) { r[w - 1] = Utilities.getUuid(); s.getRange(i + 2, w).setValue(r[w - 1]); }
    var o = { id: String(r[w - 1]) };
    k.cols.forEach(function (c, j) { o[c] = DATE_COLS[c] ? iso_(r[j]) : NUM_COLS[c] ? (r[j] === '' ? '' : Number(r[j])) : String(r[j]); });
    out.push(o);
  });
  return out;
}

function profileSheet_() { return sheet_(PROFILE_TAB, ['key', 'value']); }

function load_() {
  var data = { profile: {} };
  Object.keys(KINDS).forEach(function (k) { data[k] = rows_(k); });
  var s = profileSheet_(), n = s.getLastRow() - 1;
  if (n > 0) s.getRange(2, 1, n, 2).getValues().forEach(function (r) { if (r[0]) data.profile[r[0]] = iso_(r[1]); });
  return data;
}

function find_(s, w, id) {
  var n = s.getLastRow() - 1;
  if (n < 1) return 0;
  var ids = s.getRange(2, w, n, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}

function values_(k, row) {
  var id = String((row || {}).id || '');
  if (!/^[\w-]{4,60}$/.test(id)) throw new Error('ID ไม่ถูกต้อง');
  return k.cols.map(function (c) { return cell_(c, row[c]); }).concat(id);
}

/** เพิ่มหรือแก้ตาม ID — กดซ้ำตอนเน็ตหลุดจะไม่บันทึกซ้อน */
function write_(k, values) {
  var s = tab_(k), at = find_(s, values.length, values[values.length - 1]) || s.getLastRow() + 1;
  if (at > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 20);
  s.getRange(at, 1, 1, values.length).setValues([values]);
  k.cols.forEach(function (c, j) { if (DATE_COLS[c]) s.getRange(at, j + 1).setNumberFormat('dd/mm/yyyy'); });
}

function save_(req) { var k = kind_(req.kind); write_(k, values_(k, req.row)); }

/** บันทึกหลายแถวพร้อมกัน (ใบผลแล็บ) — ตรวจครบทุกแถวก่อนเขียน */
function saveMany_(req) {
  var k = kind_(req.kind), list = req.rows || [];
  if (!list.length || list.length > 60) throw new Error('จำนวนรายการไม่ถูกต้อง');
  list.map(function (r) { return values_(k, r); }).forEach(function (v) { write_(k, v); });
}

/** ลบ = ย้ายไปแท็บถังขยะ กู้คืนได้จาก Sheet */
function remove_(req) {
  var k = kind_(req.kind), s = tab_(k), w = k.cols.length + 1, at = find_(s, w, String(req.id));
  if (!at) return;
  var trash = ss_().getSheetByName(TRASH_TAB) || ss_().insertSheet(TRASH_TAB);
  trash.appendRow([new Date(), k.tab].concat(s.getRange(at, 1, 1, w).getValues()[0]));
  s.deleteRow(at);
}

function saveProfile_(req) {
  var s = profileSheet_(), p = req.profile || {};
  var n = s.getLastRow() - 1;
  var keys = n > 0 ? s.getRange(2, 1, n, 1).getValues().map(function (r) { return r[0]; }) : [];
  Object.keys(p).forEach(function (key) {
    var i = keys.indexOf(key), v = text_(p[key]);
    if (i < 0) { keys.push(key); i = keys.length - 1; s.getRange(i + 2, 1).setValue(text_(key)); }
    s.getRange(i + 2, 2).setNumberFormat('@').setValue(v);
  });
}
