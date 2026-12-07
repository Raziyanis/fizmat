/**
 * «Статистикалық функциялар» сабағының веб-ресурсы (1–5 кезең).
 * Оқушы тілді, сыныпты және аты-жөнін таңдайды. Мұғалім кезеңді ашады,
 * оқушының экраны соған ілеседі. Мұғалім әр оқушының жауабын көреді.
 * Сынып тізімдері CLASSES тұрақтысында (бөлек файлда немесе осы файлдың соңында).
 */

// Мұғалім бетінің құпия кілті: міндетті түрде өзгертіңіз.
const TEACHER_KEY = 'mugalim2026';
// 1-кезеңнің дұрыс жауабы (жол нөмірі).
const CORRECT = 3;
const STAGES = 5;

function doGet(e) {
  const p = (e && e.parameter) || {};
  const isTeacher = p.view === 'teacher' && p.key === TEACHER_KEY;
  const t = HtmlService.createTemplateFromFile(isTeacher ? 'Teacher' : 'Student');
  t.key = isTeacher ? p.key : '';
  t.classes = Object.keys(CLASSES).sort();
  return t.evaluate()
    .setTitle(isTeacher ? 'Мұғалім / Учитель' : 'Статистикалық функциялар')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * HTML файлдан (сілтемесіз) келетін сұраулар. Файл fetch арқылы
 * {fn, args} жібереді, жауап JSON түрінде қайтады.
 */
const API_ = {
  getRoster: function (a) { return getRoster(a[0]); },
  studentState: function (a) { return studentState(a[0], a[1]); },
  submit: function (a) { return submit(a[0], a[1], a[2], a[3]); },
  teacherState: function (a) { return teacherState(a[0], a[1]); },
  setStage: function (a) { return setStage(a[0], a[1], a[2]); },
  setOpen: function (a) { return setOpen(a[0], a[1], a[2]); },
  resetStage: function (a) { return resetStage(a[0], a[1]); }
};

function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!Object.prototype.hasOwnProperty.call(API_, req.fn)) throw new Error('fn');
    out = { result: API_[req.fn](Array.isArray(req.args) ? req.args : []) };
  } catch (err) {
    out = { error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function roster_(cls) {
  if (!Object.prototype.hasOwnProperty.call(CLASSES, cls)) throw new Error('class');
  return CLASSES[cls];
}
// Мұғалім файлы құпия сөзсіз жұмыс істейді: басқаруға рұқсат файлдың өзі арқылы беріледі.
function teacher_(key) { return true; }
function props_() { return PropertiesService.getScriptProperties(); }
function stageOf_(all, cls) { const s = Number(all['cur_' + cls]); return s >= 1 && s <= STAGES ? s : 1; }
function isOpen_(all, cls, s) { return all['o_' + cls + '_' + s] !== 'false'; }

/** Сынып тізімі (бастапқы бет үшін). */
function getRoster(cls) { return roster_(cls); }

/** Оқушы беті: қазіргі кезең, қабылдау ашық па, өз жауабы. */
function studentState(cls, name) {
  const list = roster_(cls), i = list.indexOf(name);
  const all = props_().getProperties(), s = stageOf_(all, cls);
  const raw = i >= 0 ? all['a_' + cls + '_' + s + '_' + i] : null;
  return { stage: s, open: isOpen_(all, cls, s), mine: raw ? JSON.parse(raw).d : null };
}

function str_(v, n) { return String(v == null ? '' : v).slice(0, n); }
function trio_(o, n) { o = o || {}; return { max: str_(o.max, n), min: str_(o.min, n), avg: str_(o.avg, n) }; }
function clean_(stage, d) {
  d = d || {};
  if (stage === 1 || stage === 4) {
    const out = [];
    (Array.isArray(d.c) ? d.c : []).forEach(function (x) { x = Number(x); if (x >= 1 && x <= 5 && out.indexOf(x) < 0) out.push(x); });
    return { c: out.sort() };
  }
  if (stage === 2) return { how: str_(d.how, 300), g: trio_(d.g, 30) };
  if (stage === 5) {
    const ex = (Array.isArray(d.ex) ? d.ex : []).slice(0, 3).map(function (x) {
      x = x || {}; const o = trio_(x, 12); o.done = !!x.done; return o;
    });
    return { pp: trio_(d.pp, 20), ex: ex, why: str_(d.why, 400) };
  }
  throw new Error('stage');
}

/** Оқушы жауабын сақтайды. Әр оқушының өз кілті бар, сондықтан құлып керек емес. */
function submit(cls, name, stage, data) {
  const i = roster_(cls).indexOf(name);
  if (i < 0) throw new Error('name');
  stage = Number(stage);
  const all = props_().getProperties();
  if (stageOf_(all, cls) !== stage) return { moved: true, stage: stageOf_(all, cls) };
  if (!isOpen_(all, cls, stage)) return { closed: true };
  const d = clean_(stage, data);
  props_().setProperty('a_' + cls + '_' + stage + '_' + i, JSON.stringify({ d: d, t: new Date().toISOString() }));
  return { ok: true, d: d };
}

/** Мұғалім беті: кезең, сынып көлемі, әр оқушының жауабы. */
function teacherState(key, cls) {
  teacher_(key);
  const list = roster_(cls), all = props_().getProperties(), s = stageOf_(all, cls);
  const people = list.map(function (n, i) {
    const raw = all['a_' + cls + '_' + s + '_' + i];
    const r = raw ? JSON.parse(raw) : null;
    return { name: n, d: r ? r.d : null, time: r ? r.t : '' };
  });
  return { cls: cls, stage: s, open: isOpen_(all, cls, s), size: list.length, people: people, correct: CORRECT };
}

function setStage(key, cls, stage) {
  teacher_(key); roster_(cls);
  stage = Number(stage); if (!(stage >= 1 && stage <= STAGES)) throw new Error('stage');
  props_().setProperty('cur_' + cls, String(stage));
  return teacherState(key, cls);
}

function setOpen(key, cls, open) {
  teacher_(key); roster_(cls);
  const s = stageOf_(props_().getProperties(), cls);
  props_().setProperty('o_' + cls + '_' + s, String(!!open));
  return teacherState(key, cls);
}

/** Қазіргі кезеңнің жауаптарын өшіреді. */
function resetStage(key, cls) {
  teacher_(key);
  const list = roster_(cls), p = props_(), s = stageOf_(p.getProperties(), cls);
  list.forEach(function (n, i) { p.deleteProperty('a_' + cls + '_' + s + '_' + i); });
  p.deleteProperty('o_' + cls + '_' + s);
  return teacherState(key, cls);
}

/**
 * Бір рет іске қосыңыз (тізімнен «setup» → «Выполнить»): Google рұқсат сұрайды,
 * сынып тізімдерін тексеріп, журналға жазады. Сайт жұмысы үшін міндетті емес.
 */
function setup() {
  const names = Object.keys(CLASSES).sort();
  names.forEach(function (c) { Logger.log(c + ': ' + CLASSES[c].length + ' оқушы'); });
  props_().getProperties();
  Logger.log('Дайын. Енді «Развертывание» арқылы жариялаңыз.');
  return names;
}
