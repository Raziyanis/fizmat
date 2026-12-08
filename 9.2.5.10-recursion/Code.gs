/**
 * Рекурсия (9B): оқушы мен мұғалім арасындағы тікелей байланыс.
 *
 * student.html оқушы «Тексеру» батырмасын басқанда жауабын осы скриптке жібереді (POST),
 * скрипт оны Google Кестеге жазады. teacher.html 10 секунд сайын жауаптарды оқиды (GET + PIN).
 * Баллдарды teacher.html өзі есептейді, сондықтан мұнда жауап кілттері жоқ.
 *
 * Орнату: README.md, «Тікелей байланыс» бөлімі.
 */

var TEACHER_PIN = '9B2026';           // мұғалім паролі: міндетті түрде өзгертіңіз
var SHEET_NAME = 'Жауаптар';
var SECTIONS = ['matching', 'errors', 'formative', 'reflection'];

/** Бір рет қолмен іске қосыңыз: Google Кестені жасап, сілтемесін журналға шығарады. */
function setup() {
  Logger.log('Кесте: ' + sheet_().getParent().getUrl());
}

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Рекурсия 9B — оқушылардың жауаптары');
    props.setProperty('SHEET_ID', ss.getId());
  }
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
    sh.appendRow(['Уақыт (сервер)', 'Оқушы', 'Бөлім', 'Оқушы уақыты', 'Жауаптар (JSON)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Оқушыдан жауап қабылдау. */
function doPost(e) {
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  var name = String(data.student || '').trim().slice(0, 100);
  var section = String(data.section || '');
  if (data.app !== 'rec9b' || !name || SECTIONS.indexOf(section) < 0) return json_({ ok: false, error: 'bad data' });
  var answers = JSON.stringify(data.answers || {});
  if (answers.length > 20000) return json_({ ok: false, error: 'too large' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow([new Date(), name, section, String(data.time || ''), answers]);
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
