/**
 * Рекурсия (9B): оқушы мен мұғалім арасындағы тікелей байланыс және Google Кестедегі нәтижелер.
 *
 * Кестеде үш парақ болады:
 *   «Нәтижелер»  — әр оқушыға бір жол: бөлімдер бойынша балл (оқушы «Тексеру» басқанда өздігінен жаңарады).
 *                  Код тапсырмаларының балы мұнда алдын ала (мұғалім растамаған).
 *   «Қорытынды»  — мұғалім teacher.html-де «Қорытындыны Google Кестеге жазу» батырмасын басқанда
 *                  толық жазылады: мұғалім растаған баллдар, ҚБ тапсырмалары бойынша 1/0, нұсқа, рефлексия.
 *   «Жауаптар»   — әр жіберудің толық жауабы (JSON). teacher.html баллдарды осыдан қайта есептейді.
 *
 * Орнату: README.md, «Тікелей байланыс» бөлімі.
 */

var TEACHER_PIN = '9B2026';           // мұғалім паролі: міндетті түрде өзгертіңіз
var SHEET_NAME = 'Жауаптар';
var RESULTS_NAME = 'Нәтижелер';
var FINAL_NAME = 'Қорытынды';
var SECTIONS = ['matching', 'errors', 'formative', 'reflection'];
var RESULTS_HEAD = ['Оқушы', 'Сәйкестендіру /6', 'Қатені тап /5', 'ҚБ /10 (алдын ала)', 'Барлығы /21', 'Рефлексия', 'Соңғы жіберу'];
var MOOD = { '3': '🤩 бәрін түсіндім', '2': '🙂 сұрақтарым бар', '1': '🤔 әлі қиын' };

/** Бір рет қолмен іске қосыңыз: Google Кестені жасап, сілтемесін журналға шығарады. */
function setup() {
  var ss = book_();
  sheet_(); resultsSheet_(); finalSheet_();
  Logger.log('Кесте: ' + ss.getUrl());
}

function book_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Рекурсия 9B — оқушылардың нәтижелері');
    props.setProperty('SHEET_ID', ss.getId());
  }
  return ss;
}

function sheet_() {
  var ss = book_();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    // жаңа кестедегі бос «Sheet1» парағын қайта қолдану
    var first = ss.getSheets()[0];
    sh = (ss.getSheets().length === 1 && first.getLastRow() === 0 && first.getName() !== RESULTS_NAME && first.getName() !== FINAL_NAME)
      ? first.setName(SHEET_NAME) : ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Уақыт (сервер)', 'Оқушы', 'Бөлім', 'Оқушы уақыты', 'Жауаптар (JSON)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function resultsSheet_() {
  var ss = book_();
  var sh = ss.getSheetByName(RESULTS_NAME);
  if (!sh) {
    sh = ss.insertSheet(RESULTS_NAME, 0);
    sh.appendRow(RESULTS_HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, RESULTS_HEAD.length).setFontWeight('bold');
    sh.setColumnWidth(1, 220);
  }
  return sh;
}

function finalSheet_() {
  var ss = book_();
  var sh = ss.getSheetByName(FINAL_NAME);
  if (!sh) sh = ss.insertSheet(FINAL_NAME, 0);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** «Нәтижелер» парағындағы оқушы жолын жаңарту (жоқ болса — қосу). */
function upsertResult_(name, section, data) {
  var sh = resultsSheet_();
  var n = sh.getLastRow();
  var names = n < 2 ? [] : sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); });
  var i = names.indexOf(name);
  var row = i < 0 ? n + 1 : i + 2;
  if (i < 0) sh.getRange(row, 1).setValue(name);
  var col = { matching: 2, errors: 3, formative: 4 }[section];
  var score = Number(data.score);
  if (col && isFinite(score) && score >= 0 && score <= 10) sh.getRange(row, col).setValue(score);
  if (section === 'reflection') sh.getRange(row, 6).setValue(MOOD[String((data.answers || {}).mood)] || '');
  var vals = sh.getRange(row, 2, 1, 3).getValues()[0];
  var any = vals.some(function (v) { return v !== ''; });
  sh.getRange(row, 5).setValue(any ? vals.reduce(function (a, v) { return a + (Number(v) || 0); }, 0) : '');
  sh.getRange(row, 7).setValue(new Date());
}

/** Оқушыдан жауап қабылдау немесе мұғалімнен қорытынды кестені қабылдау. */
function doPost(e) {
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  if (data.app !== 'rec9b') return json_({ ok: false, error: 'bad data' });

  if (data.action === 'final') {
    if (String(data.pin) !== String(TEACHER_PIN)) return json_({ ok: false, error: 'pin' });
    var rows = data.rows;
    if (!Array.isArray(rows) || !rows.length || rows.length > 200) return json_({ ok: false, error: 'bad rows' });
    var w = rows[0].length;
    rows = rows.map(function (r) { r = (r || []).slice(0, w); while (r.length < w) r.push(''); return r.map(function (v) { return String(v == null ? '' : v).slice(0, 2000); }); });
    var lockF = LockService.getScriptLock();
    lockF.waitLock(20000);
    try {
      var sh = finalSheet_();
      sh.clear();
      sh.getRange(1, 1, rows.length, w).setValues(rows);
      sh.getRange(1, 1, 1, w).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.getRange(rows.length + 2, 1).setValue('Жазылды: ' + new Date().toLocaleString());
    } finally {
      lockF.releaseLock();
    }
    return json_({ ok: true });
  }

  var name = String(data.student || '').trim().slice(0, 100);
  var section = String(data.section || '');
  if (!name || SECTIONS.indexOf(section) < 0) return json_({ ok: false, error: 'bad data' });
  var answers = JSON.stringify(data.answers || {});
  if (answers.length > 20000) return json_({ ok: false, error: 'too large' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow([new Date(), name, section, String(data.time || ''), answers]);
    upsertResult_(name, section, data);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/** Мұғалімге жауаптарды беру: ?action=results&pin=... */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'ping') return json_({ ok: true });
  if (String(p.pin) !== String(TEACHER_PIN)) return json_({ ok: false, error: 'pin' });
  var sh = sheet_();
  var n = sh.getLastRow();
  var rows = n < 2 ? [] : sh.getRange(2, 1, n - 1, 5).getValues();
  var out = {};   // оқушы -> { answers: {бөлім: ...}, times: {бөлім: ...} }
  rows.forEach(function (r) {
    var name = String(r[1]), sec = String(r[2]);
    var time = r[3] ? String(r[3]) : (r[0] instanceof Date ? r[0].toISOString() : String(r[0]));
    var ans;
    try { ans = JSON.parse(r[4]); } catch (err) { return; }
    out[name] = out[name] || { app: 'rec9b', student: name, answers: {}, times: {} };
    out[name].answers[sec] = ans;     // кейінгі жол ертерегін алмастырады
    out[name].times[sec] = time;
  });
  return json_({ ok: true, students: out, sheetUrl: sh.getParent().getUrl() });
}
