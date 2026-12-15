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

/** Run once from the editor to create the tabs and approve access. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Asia/Riyadh');
  setup_(ss);
}

var BROWN = '#836541', SAND = '#d5c197', LIGHT = '#faf6ef', INK = '#1d1a17';

function styleTable_(sh, cols, widths) {
  sh.setRightToLeft(true); sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, cols).setBackground(BROWN).setFontColor('#ffffff').setFontWeight('bold')
    .setFontSize(12).setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 44);
  var body = sh.getRange(2, 1, sh.getMaxRows() - 1, cols);
  body.setHorizontalAlignment('center').setVerticalAlignment('middle').setFontSize(12).setFontColor(INK);
  sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy  hh:mm');
  sh.setRowHeights(2, sh.getMaxRows() - 1, 34);
  sh.getRange(1, 1, sh.getMaxRows(), cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
    .setHeaderRowColor(BROWN).setFirstRowColor('#ffffff').setSecondRowColor(LIGHT);
  for (var i = 0; i < widths.length; i++) sh.setColumnWidth(i + 1, widths[i]);
  sh.setTabColor(SAND);
}

function setup_(ss) {
  if (!ss.getSheetByName(SIGNUPS)) {
    var s = ss.insertSheet(SIGNUPS);
    s.appendRow(['الوقت', 'الاسم', 'الدولة', 'الرمز', 'الجوال', 'موافق على الرسائل', 'اللغة', 'رقم الزائر', 'واتساب']);
    styleTable_(s, 9, [150, 150, 100, 70, 150, 120, 80, 140, 230]);
    s.getRange(2, 2, s.getMaxRows() - 1, 1).setFontWeight('bold');
  }
  if (!ss.getSheetByName(VISITS)) {
    var v = ss.insertSheet(VISITS);
    v.appendRow(['الوقت', 'رقم الزائر', 'زائر', 'اللغة', 'الجهاز', 'جاء من', 'الصفحة']);
    styleTable_(v, 7, [150, 140, 70, 60, 90, 220, 150]);
  }
  if (!ss.getSheetByName(STATS)) {
    var t = ss.insertSheet(STATS, 0);
    var rows = [
      ['كشيد · إحصائيات الموقع', ''],
      ['تتحدث تلقائيًا مع كل زيارة وتسجيل', ''],
      ['الإحصائية', 'العدد'],
      ['كل الزيارات', '=COUNTA(Visits!A2:A)'],
      ['زوار مختلفون', '=COUNTUNIQUE(Visits!B2:B)'],
      ['زيارات اليوم', '=COUNTIF(Visits!A2:A,">="&TODAY())'],
      ['زيارات آخر 7 أيام', '=COUNTIF(Visits!A2:A,">="&TODAY()-6)'],
      ['من الجوال', '=COUNTIF(Visits!E2:E,"mobile")'],
      ['من الكمبيوتر', '=COUNTIF(Visits!E2:E,"desktop")'],
      ['المسجّلون', '=COUNTA(Signups!A2:A)'],
      ['تسجيلات اليوم', '=COUNTIF(Signups!A2:A,">="&TODAY())'],
      ['نسبة التسجيل من الزوار', '=IFERROR(B10/B4,0)'],
      ['', ''],
      ['المسجّلون حسب الدولة', ''],
      ['السعودية', '=COUNTIF(Signups!C2:C,"السعودية")'],
      ['الإمارات', '=COUNTIF(Signups!C2:C,"الإمارات")'],
      ['البحرين', '=COUNTIF(Signups!C2:C,"البحرين")'],
      ['الكويت', '=COUNTIF(Signups!C2:C,"الكويت")'],
      ['عُمان', '=COUNTIF(Signups!C2:C,"عُمان")'],
      ['قطر', '=COUNTIF(Signups!C2:C,"قطر")']
    ];
    t.setRightToLeft(true); t.setHiddenGridlines(true); t.setTabColor(BROWN);
    t.getRange(1, 1, rows.length, 2).setValues(rows);
    t.getRange('A1:B1').merge().setBackground(BROWN).setFontColor('#ffffff').setFontWeight('bold').setFontSize(18)
      .setHorizontalAlignment('center').setVerticalAlignment('middle');
    t.getRange('A2:B2').merge().setBackground(BROWN).setFontColor(SAND).setFontSize(10)
      .setHorizontalAlignment('center').setVerticalAlignment('top');
    t.getRange('A14:B14').merge();
    [t.getRange('A3:B3'), t.getRange('A14:B14')].forEach(function (r) {
      r.setBackground(SAND).setFontColor(INK).setFontWeight('bold').setFontSize(13)
        .setHorizontalAlignment('center').setVerticalAlignment('middle');
    });
    ['A4:A12', 'A15:A20'].forEach(function (a) { t.getRange(a).setFontSize(13).setFontColor(INK).setVerticalAlignment('middle'); });
    ['B4:B12', 'B15:B20'].forEach(function (a) {
      t.getRange(a).setFontSize(15).setFontWeight('bold').setFontColor(BROWN)
        .setHorizontalAlignment('center').setVerticalAlignment('middle');
    });
    ['A4:B12', 'A15:B20'].forEach(function (a) {
      t.getRange(a).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
        .setFirstRowColor('#ffffff').setSecondRowColor(LIGHT);
    });
    t.getRange('A3:B20').setBorder(true, true, true, true, true, true, SAND, SpreadsheetApp.BorderStyle.SOLID);
    t.getRange('B12').setNumberFormat('0.0%');
    t.setRowHeight(1, 60); t.setRowHeight(2, 30); t.setRowHeight(3, 38); t.setRowHeights(4, 9, 40);
    t.setRowHeight(13, 16); t.setRowHeight(14, 38); t.setRowHeights(15, 6, 40);
    t.setColumnWidth(1, 230); t.setColumnWidth(2, 120);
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
