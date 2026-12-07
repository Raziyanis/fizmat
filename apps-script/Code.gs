/**
 * «Деректер детективі / Детектив данных» — сабақтағы жедел дауыс беру.
 * Оқушы тілді, сыныпты және аты-жөнін таңдап, жауап береді.
 * Мұғалім сынып бойынша статистиканы көреді.
 * Сынып тізімдері Students.gs файлында (CLASSES тұрақтысы).
 */

// Мұғалім бетінің құпия кілті: міндетті түрде өзгертіңіз.
const TEACHER_KEY = 'mugalim2026';
// Дұрыс жауап (жол нөмірі).
const CORRECT = 3;

function doGet(e) {
  const p = (e && e.parameter) || {};
  const isTeacher = p.view === 'teacher' && p.key === TEACHER_KEY;
  const t = HtmlService.createTemplateFromFile(isTeacher ? 'Teacher' : 'Student');
  t.key = isTeacher ? p.key : '';
  t.classes = Object.keys(CLASSES).sort();
  return t.evaluate()
    .setTitle(isTeacher ? 'Мұғалім / Учитель' : 'Деректер детективі / Детектив данных')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function roster_(cls) {
  if (!Object.prototype.hasOwnProperty.call(CLASSES, cls)) throw new Error('class');
  return CLASSES[cls];
}

/** Оқушының бастапқы беті сынып тізімін алады. */
function getRoster(cls) {
  return roster_(cls);
}

function load_(cls) {
  const props = PropertiesService.getScriptProperties();
  return {
    votes: JSON.parse(props.getProperty('v_' + cls) || '{}'),
    open: props.getProperty('o_' + cls) !== 'false'
  };
}

function save_(cls, s) {
  const o = {};
  o['v_' + cls] = JSON.stringify(s.votes);
  o['o_' + cls] = String(s.open);
  PropertiesService.getScriptProperties().setProperties(o);
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/** Мәнді сұрыпталған нөмірлер тізіміне келтіреді (ескі сан форматын да қабылдайды). */
function norm_(v) {
  const arr = Array.isArray(v) ? v : (v ? [v] : []);
  const out = [];
  arr.forEach(function (x) { x = Number(x); if (x >= 1 && x <= 5 && out.indexOf(x) < 0) out.push(x); });
  return out.sort();
}

/** Оқушы бір немесе бірнеше нөмірді жібереді; қайта жіберсе, жауабы ауысады. */
function vote(cls, name, choices) {
  const list = roster_(cls);
  const c = norm_(choices);
  if (list.indexOf(name) < 0 || !c.length) return { ok: false, error: 'bad' };
  return withLock_(function () {
    const s = load_(cls);
    if (!s.open) return { ok: false, closed: true };
    s.votes[name] = { c: c, t: new Date().toISOString() };
    save_(cls, s);
    return { ok: true, choices: c };
  });
}

function checkKey_(key) {
  if (key !== TEACHER_KEY) throw new Error('key');
}

/** Мұғалім беті: сынып бойынша статистика және әр оқушының жауабы. */
function stats(key, cls) {
  checkKey_(key);
  const list = roster_(cls);
  const s = load_(cls);
  const counts = [0, 0, 0, 0, 0];
  let exact = 0;
  const people = list.map(function (n) {
    const v = s.votes[n];
    const c = norm_(v && v.c !== undefined ? v.c : v);
    c.forEach(function (x) { counts[x - 1]++; });
    if (c.length === 1 && c[0] === CORRECT) exact++;
    return { name: n, choices: c, time: (v && v.t) || null };
  });
  const total = people.filter(function (x) { return x.choices.length; }).length;
  return { cls: cls, counts: counts, total: total, exact: exact, size: list.length,
           people: people, open: s.open, correct: CORRECT };
}

function setOpen(key, cls, open) {
  checkKey_(key);
  roster_(cls);
  withLock_(function () { const s = load_(cls); s.open = !!open; save_(cls, s); });
  return stats(key, cls);
}

function resetVotes(key, cls) {
  checkKey_(key);
  roster_(cls);
  withLock_(function () { save_(cls, { votes: {}, open: true }); });
  return stats(key, cls);
}
