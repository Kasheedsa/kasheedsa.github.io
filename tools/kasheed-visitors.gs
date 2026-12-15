/**
 * Kasheed — visitors and welcome-card sign-ups.
 * Paste into a Google Sheet's Extensions > Apps Script, then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Put the /exec URL in index.html
 * (KASHEED_ENDPOINT). Tabs "Signups", "Visits" and "Stats" are created automatically.
 */
var SIGNUPS = 'Signups', VISITS = 'Visits', STATS = 'Stats';
var RULES = {
  '+966': /^5\d{8}$/, '+971': /^5\d{8}$/, '+973': /^[36]\d{7}$/,
  '+965': /^[4569]\d{7}$/, '+968': /^[79]\d{7}$/, '+974': /^[3567]\d{7}$/
};
var COUNTRY = {'+966': 'السعودية', '+971': 'الإمارات', '+973': 'البحرين', '+965': 'الكويت', '+968': 'عُمان', '+974': 'قطر'};

function doGet() {
  return ContentService.createTextOutput('Kasheed endpoint is running');
}

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_('bad'); }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out_('busy');
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    setup_(ss);
    if (d.type === 'visit') {
      ss.getSheetByName(VISITS).appendRow([
        new Date(), txt_(d.vid, 40), d.first ? 'جديد' : 'عائد', txt_(d.lang, 5),
        txt_(d.device, 10), txt_(d.ref, 200), txt_(d.path, 120)
      ]);
    } else if (d.type === 'signup') {
      if (d.website) return out_('ok'); // spam trap
      var cc = String(d.cc || ''), phone = String(d.phone || '').replace(/\D/g, '');
      var name = String(d.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!RULES[cc] || !RULES[cc].test(phone) || name.length < 2 || d.consent !== true) return out_('invalid');
      var full = cc + phone, sh = ss.getSheetByName(SIGNUPS);
      var last = sh.getLastRow();
      if (last > 1) {
        var have = sh.getRange(2, 5, last - 1, 1).getValues();
        for (var i = 0; i < have.length; i++) if (String(have[i][0]) === full) return out_('ok');
      }
      sh.appendRow([
        new Date(), txt_(name, 60), COUNTRY[cc], "'" + cc, "'" + full, 'نعم',
        d.lang === 'en' ? 'English' : 'عربي', txt_(d.vid, 40), 'https://wa.me/' + full.slice(1)
      ]);
    }
    return out_('ok');
  } finally {
    lock.releaseLock();
  }
}

/** Run once from the editor (optional) to create the tabs and approve access. */
function setup() { setup_(SpreadsheetApp.getActiveSpreadsheet()); }

function setup_(ss) {
  if (!ss.getSheetByName(SIGNUPS)) {
    var s = ss.insertSheet(SIGNUPS);
    s.appendRow(['الوقت', 'الاسم', 'الدولة', 'الرمز', 'الجوال', 'موافق على الرسائل', 'اللغة', 'رقم الزائر', 'واتساب']);
    s.setFrozenRows(1); s.getRange('1:1').setFontWeight('bold');
    s.setRightToLeft(true);
  }
  if (!ss.getSheetByName(VISITS)) {
    var v = ss.insertSheet(VISITS);
    v.appendRow(['الوقت', 'رقم الزائر', 'زائر', 'اللغة', 'الجهاز', 'جاء من', 'الصفحة']);
    v.setFrozenRows(1); v.getRange('1:1').setFontWeight('bold');
    v.setRightToLeft(true);
  }
  if (!ss.getSheetByName(STATS)) {
    var t = ss.insertSheet(STATS, 0);
    var rows = [
      ['الإحصائية', 'العدد'],
      ['كل الزيارات', '=COUNTA(Visits!A2:A)'],
      ['زوار مختلفون', '=COUNTUNIQUE(Visits!B2:B)'],
      ['زيارات اليوم', '=COUNTIF(Visits!A2:A,">="&TODAY())'],
      ['زيارات آخر 7 أيام', '=COUNTIF(Visits!A2:A,">="&TODAY()-6)'],
      ['من الجوال', '=COUNTIF(Visits!E2:E,"mobile")'],
      ['من الكمبيوتر', '=COUNTIF(Visits!E2:E,"desktop")'],
      ['المسجّلون', '=COUNTA(Signups!A2:A)'],
      ['تسجيلات اليوم', '=COUNTIF(Signups!A2:A,">="&TODAY())'],
      ['نسبة التسجيل من الزوار', '=IFERROR(B8/B3,0)'],
      ['', ''],
      ['المسجّلون حسب الدولة', ''],
      ['السعودية', '=COUNTIF(Signups!C2:C,"السعودية")'],
      ['الإمارات', '=COUNTIF(Signups!C2:C,"الإمارات")'],
      ['البحرين', '=COUNTIF(Signups!C2:C,"البحرين")'],
      ['الكويت', '=COUNTIF(Signups!C2:C,"الكويت")'],
      ['عُمان', '=COUNTIF(Signups!C2:C,"عُمان")'],
      ['قطر', '=COUNTIF(Signups!C2:C,"قطر")']
    ];
    t.getRange(1, 1, rows.length, 2).setValues(rows);
    t.getRange('B10').setNumberFormat('0.0%');
    t.getRange('1:1').setFontWeight('bold'); t.getRange('A12').setFontWeight('bold');
    t.setColumnWidth(1, 220); t.setRightToLeft(true);
    var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('الورقة1') || ss.getSheetByName('ورقة1');
    if (first && first.getLastRow() === 0 && ss.getSheets().length > 3) ss.deleteSheet(first);
  }
}

function txt_(v, n) {
  var s = String(v == null ? '' : v).slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // stop formulas being injected
}

function out_(s) {
  return ContentService.createTextOutput(s);
}
