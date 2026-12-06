/**
 * НАЗАР АУДАРЫҢЫЗ: кодты қоймас бұрын Code.gs файлындағы ескі кодтың БАРЛЫҒЫН өшіріңіз (Ctrl+A, Delete).
 * Код файлда тек бір рет болуы керек.
 *
 * Диагональдар 8.2.2.2 — нәтижелерді Google-кестеге жинау.
 * Жоба файлдары: Code.gs (осы файл), Student.html, Teacher.html.
 * 1) setup() функциясын бір рет іске қосыңыз.
 * 2) Веб-қосымша ретінде жариялаңыз (кімде қолжетімді: барлығы).
 * 3) links() функциясын іске қосыңыз: сілтемелер «Баптаулар» парағында шығады.
 */
const ROSTER = {};
const REFL = ['Әзірге қиын', 'Көмекпен жазамын', 'Досыма түсіндіре аламын', 'Пока трудно', 'Пишу с подсказкой', 'Могу объяснить другу'];
const TYPES = ['join', 'task', 'refl'];

function props_() { return PropertiesService.getScriptProperties(); }
function book_() {
  const id = props_().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function sheet_(name) {
  const sh = book_().getSheetByName(name);
  if (!sh) throw new Error('«' + name + '» парағы жоқ. setup() функциясын іске қосыңыз.');
  return sh;
}

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('Диагональдар 8.2.2.2 — нәтижелер');
  const p = props_();
  p.setProperty('SHEET_ID', ss.getId());
  if (!p.getProperty('TEACHER_KEY')) p.setProperty('TEACHER_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 10));

  const st = ss.getSheetByName('Оқушылар') || ss.insertSheet('Оқушылар');
  if (st.getLastRow() < 2) {
    st.getRange(1, 1, 1, 2).setValues([['Сынып', 'Тегі Аты']]);
    const rows = [];
    Object.keys(ROSTER).sort().forEach(c => ROSTER[c].forEach(n => rows.push([c, n])));
    if (rows.length) st.getRange(2, 1, rows.length, 2).setValues(rows);
    st.setFrozenRows(1);
  }
  const rs = ss.getSheetByName('Нәтижелер') || ss.insertSheet('Нәтижелер');
  if (rs.getLastRow() < 1) {
    rs.getRange(1, 1, 1, 6).setValues([['Уақыт', 'Сынып', 'Тегі Аты', 'Оқиға', 'Мәні', 'Тізімде']]);
    rs.setFrozenRows(1);
  }
  const cf = ss.getSheetByName('Баптаулар') || ss.insertSheet('Баптаулар');
  cf.getRange(1, 1, 2, 2).setValues([['Мұғалім кілті', p.getProperty('TEACHER_KEY')], ['Кеңес', 'Веб-қосымша ретінде жариялағаннан кейін links() функциясын іске қосыңыз']]);
  const def = ss.getSheetByName('Лист1') || ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 3 && def.getLastRow() === 0) ss.deleteSheet(def);
  Logger.log('Дайын. Мұғалім кілті: ' + p.getProperty('TEACHER_KEY'));
}

function links() {
  const url = ScriptApp.getService().getUrl();
  if (!url) throw new Error('Алдымен веб-қосымша ретінде жариялаңыз: Развернуть → Новое развертывание → Веб-приложение.');
  const key = props_().getProperty('TEACHER_KEY');
  const cf = sheet_('Баптаулар');
  cf.getRange(1, 1, 3, 2).setValues([['Мұғалім кілті', key], ['Оқушыларға арналған сілтеме', url], ['Мұғалімге арналған сілтеме', url + '?page=teacher&key=' + key]]);
  Logger.log('Оқушыларға: ' + url);
  Logger.log('Мұғалімге: ' + url + '?page=teacher&key=' + key);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const teacher = p.page === 'teacher' && !!p.key && p.key === props_().getProperty('TEACHER_KEY');
  return HtmlService.createHtmlOutputFromFile(teacher ? 'Teacher' : 'Student')
    .setTitle(teacher ? 'Диагональдар 8.2.2.2 — мұғалім' : 'Бас және қосалқы диагональдар')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* для страниц, открытых не из Apps Script (отдельный файл): POST {fn, arg} */
function doPost(e) {
  let out;
  try {
    const b = JSON.parse(e.postData.contents);
    const f = {apiRoster: apiRoster, apiSubmit: apiSubmit, apiResults: apiResults}[b.fn];
    if (!f) throw new Error('Белгісіз функция');
    out = {ok: true, data: f(b.arg)};
  } catch (x) { out = {ok: false, error: String(x && x.message || x)}; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function apiRoster() {
  const v = sheet_('Оқушылар').getDataRange().getValues().slice(1);
  const r = {};
  v.forEach(row => {
    const c = String(row[0]).trim(), n = String(row[1]).trim().replace(/\s+/g, ' ');
    if (c && n) (r[c] = r[c] || []).push(n);
  });
  return r;
}

const clean_ = (s, max) => {
  s = String(s == null ? '' : s).trim().replace(/\s+/g, ' ').slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   /* не даём строке стать формулой */
};

function apiSubmit(ev) {
  if (!ev || typeof ev !== 'object') throw new Error('Бос сұраныс');
  const cls = clean_(ev.cls, 10), name = clean_(ev.name, 80), type = String(ev.type);
  if (!cls || !name) throw new Error('Сынып немесе аты жоқ');
  if (TYPES.indexOf(type) < 0) throw new Error('Белгісіз оқиға');
  let value = '';
  if (type === 'task') { value = Number(ev.value); if (!(value >= 1 && value <= 10 && value % 1 === 0)) throw new Error('Есептің нөмірі қате'); }
  if (type === 'refl') { value = String(ev.value); if (REFL.indexOf(value) < 0) throw new Error('Рефлексия қате'); }
  const ros = apiRoster();
  const inList = (ros[cls] || []).indexOf(name) >= 0 ? 'иә' : 'жоқ';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { sheet_('Нәтижелер').appendRow([new Date(), cls, name, type, value, inList]); }
  finally { lock.releaseLock(); }
  return true;
}

function apiResults(key) {
  if (!key || key !== props_().getProperty('TEACHER_KEY')) throw new Error('Мұғалім кілті қате');
  const v = sheet_('Нәтижелер').getDataRange().getValues().slice(1);
  const tz = Session.getScriptTimeZone(), R = {};
  v.forEach(row => {
    const c = String(row[1]), n = String(row[2]).replace(/^'/, ''), type = String(row[3]), val = row[4];
    if (!c || !n) return;
    const e = ((R[c] = R[c] || {})[n] = R[c][n] || {tasks: [], refl: '', at: ''});
    if (type === 'task' && e.tasks.indexOf(Number(val)) < 0) e.tasks.push(Number(val));
    if (type === 'refl') e.refl = String(val);
    if (row[0] instanceof Date) e.at = Utilities.formatDate(row[0], tz, 'HH:mm');
  });
  Object.keys(R).forEach(c => Object.keys(R[c]).forEach(n => R[c][n].tasks.sort((a, b) => a - b)));
  return R;
}
