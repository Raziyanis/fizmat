/**
 * «Статистикалық функциялар» сабағының веб-ресурсы (1–8 кезең).
 * Оқушы тілді, сыныпты және аты-жөнін таңдайды. Мұғалім кезеңді ашады,
 * оқушының экраны соған ілеседі. Мұғалім әр оқушының жауабын көреді.
 * 6-кезең жұппен орындалады: жауапты оператор жазады, штурман тапсырманы тек оқиды.
 * Сынып тізімдері CLASSES тұрақтысында (бөлек файлда немесе осы файлдың соңында).
 */

// Мұғалім бетінің құпия кілті (тек сілтеме арқылы ашқанда керек).
const TEACHER_KEY = 'mugalim2026';
// 1-кезеңнің дұрыс жауабы (жол нөмірі).
const CORRECT = 3;
const STAGES = 8;
const PAIR_STAGE = 6;
// Сервер нұсқасы: мұғалім беті ескі Code.gs-ті осы арқылы таниды.
const VERSION = 9;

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
  hello: function (a) { return hello(a[0], a[1]); },
  studentPing: function (a) { return studentPing(a[0]); },
  studentState: function (a) { return studentState(a[0], a[1]); },
  submit: function (a) { return submit(a[0], a[1], a[2], a[3]); },
  teacherState: function (a) { return teacherState(a[0], a[1]); },
  setStage: function (a) { return setStage(a[0], a[1], a[2]); },
  setOpen: function (a) { return setOpen(a[0], a[1], a[2]); },
  resetStage: function (a) { return resetStage(a[0], a[1]); },
  setPresent: function (a) { return setPresent(a[0], a[1], a[2], a[3]); },
  makePairs: function (a) { return makePairs(a[0], a[1]); },
  addLate: function (a) { return addLate(a[0], a[1]); },
  swapRoles: function (a) { return swapRoles(a[0], a[1]); },
  newLesson: function (a) { return newLesson(a[0], a[1]); }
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
function pairsOf_(all, cls) { return JSON.parse(all['pairs_' + cls] || 'null'); }
function gid_(g) { return g.slice().sort(function (a, b) { return a - b; }).join('-'); }
function groupIndex_(pr, i) {
  if (!pr) return -1;
  for (let k = 0; k < pr.g.length; k++) if (pr.g[k].indexOf(i) >= 0) return k;
  return -1;
}
function present_(all, cls, i) {
  // Әдепкіде барлығы «келді»: мұғалім тек сабақта жоқ оқушыны белгілейді.
  return all['pr_' + cls + '_' + i] !== '0';
}
function shuffle_(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/* ---------- Жиі сұралатын күй: кэште сақталады (Properties квотасын үнемдейді) ---------- */
function cache_() { try { return CacheService.getScriptCache(); } catch (e) { return null; } }
function quick_(cls, all) {
  all = all || props_().getProperties();
  const s = stageOf_(all, cls), pr = pairsOf_(all, cls);
  const st = { stage: s, open: isOpen_(all, cls, s), pv: pr ? pr.v : 0 };
  const c = cache_(); if (c) c.put('c_' + cls, JSON.stringify(st), 600);
  return st;
}
/** Оқушы беті 4 секунд сайын сұрайды: кезең, қабылдау, жұп нұсқасы. */
function studentPing(cls) {
  roster_(cls);
  const c = cache_(), v = c ? c.get('c_' + cls) : null;
  return v ? JSON.parse(v) : quick_(cls);
}

/** Сынып тізімі (бастапқы бет үшін). */
function getRoster(cls) { return roster_(cls); }

/** Оқушы кірді: қатысуға өзі белгіленеді. */
function hello(cls, name) {
  const i = roster_(cls).indexOf(name);
  if (i < 0) throw new Error('name');
  props_().setProperty('in_' + cls + '_' + i, new Date().toISOString());
  return true;
}

/** Оқушы беті: қазіргі кезең, қабылдау, өз жауабы; 6-кезеңде жұбы. */
function studentState(cls, name) {
  const list = roster_(cls), i = list.indexOf(name);
  const all = props_().getProperties(), s = stageOf_(all, cls), pr = pairsOf_(all, cls);
  const out = { stage: s, open: isOpen_(all, cls, s), pv: pr ? pr.v : 0, mine: null, group: null };
  if (s === PAIR_STAGE) {
    const k = groupIndex_(pr, i);
    if (k >= 0) {
      const g = pr.g[k], raw = all['a_' + cls + '_' + s + '_g' + gid_(g)];
      out.group = { names: g.map(function (x) { return list[x]; }), lead: pr.lead[k], me: g.indexOf(i) };
      out.mine = raw ? JSON.parse(raw).d : null;
    }
  } else {
    const raw = i >= 0 ? all['a_' + cls + '_' + s + '_' + i] : null;
    out.mine = raw ? JSON.parse(raw).d : null;
  }
  return out;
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
  if (stage === 6) {
    const a = d.a || {}, b = d.b || {}, c = d.c || {}, pick = [];
    (Array.isArray(c.pick) ? c.pick : []).forEach(function (x) { x = Number(x); if (x >= 0 && x <= 7 && pick.indexOf(x) < 0 && pick.length < 2) pick.push(x); });
    return {
      a: { fn: str_(a.fn, 10), t: str_(a.t, 12), z: str_(a.z, 12), e: str_(a.e, 12) },
      b: { why0: str_(b.why0, 300), k: str_(b.k, 12), d: str_(b.d, 12) },
      c: { pick: pick, by: str_(c.by, 10), why: str_(c.why, 400) }
    };
  }
  if (stage === 7) {
    const n = Number(String(d.score).replace(',', '.'));
    if (!(n >= 0 && n <= 10) || Math.round(n) !== n) throw new Error('score');
    return { score: n };
  }
  if (stage === 8) {
    const k = (Array.isArray(d.k) ? d.k : []).slice(0, 3).map(function (x) { x = Number(x); return x === 0 || x === 1 || x === 2 ? x : null; });
    while (k.length < 3) k.push(null);
    return { k: k, why: str_(d.why, 300) };
  }
  throw new Error('stage');
}

/** Жауапты сақтайды. 6-кезеңде жауап жұптың атынан сақталады. */
function submit(cls, name, stage, data) {
  const i = roster_(cls).indexOf(name);
  if (i < 0) throw new Error('name');
  stage = Number(stage);
  const all = props_().getProperties();
  if (stageOf_(all, cls) !== stage) return { moved: true, stage: stageOf_(all, cls) };
  if (!isOpen_(all, cls, stage)) return { closed: true };
  const d = clean_(stage, data);
  let key = 'a_' + cls + '_' + stage + '_' + i;
  if (stage === PAIR_STAGE) {
    const pr = pairsOf_(all, cls), k = groupIndex_(pr, i);
    if (k < 0) return { nogroup: true };
    key = 'a_' + cls + '_' + stage + '_g' + gid_(pr.g[k]);
  }
  props_().setProperty(key, JSON.stringify({ d: d, t: new Date().toISOString(), by: name }));
  return { ok: true, d: d };
}

/** Мұғалім беті: кезең, қатысу, әр оқушының (6-кезеңде әр жұптың) жауабы. */
function teacherState(key, cls) {
  teacher_(key);
  const list = roster_(cls), all = props_().getProperties(), s = stageOf_(all, cls), pr = pairsOf_(all, cls);
  const people = list.map(function (n, i) {
    const raw = all['a_' + cls + '_' + s + '_' + i];
    const r = raw ? JSON.parse(raw) : null;
    const r7 = all['a_' + cls + '_7_' + i];
    return { name: n, d: r ? r.d : null, time: r ? r.t : '', present: present_(all, cls, i), logged: !!all['in_' + cls + '_' + i], sc: r7 ? JSON.parse(r7).d.score : null };
  });
  const groups = pr ? pr.g.map(function (g, k) {
    const raw = all['a_' + cls + '_' + PAIR_STAGE + '_g' + gid_(g)], r = raw ? JSON.parse(raw) : null;
    return { names: g.map(function (x) { return list[x]; }), lead: pr.lead[k], d: r ? r.d : null, time: r ? r.t : '' };
  }) : [];
  const loose = list.filter(function (n, i) { return present_(all, cls, i) && groupIndex_(pr, i) < 0; });
  return { cls: cls, stage: s, open: isOpen_(all, cls, s), size: list.length, people: people, correct: CORRECT, groups: groups, loose: loose, pv: pr ? pr.v : 0, ver: VERSION };
}

function setStage(key, cls, stage) {
  teacher_(key); roster_(cls);
  stage = Number(stage); if (!(stage >= 1 && stage <= STAGES)) throw new Error('stage');
  props_().setProperty('cur_' + cls, String(stage));
  quick_(cls);
  return teacherState(key, cls);
}

function setOpen(key, cls, open) {
  teacher_(key); roster_(cls);
  const s = stageOf_(props_().getProperties(), cls);
  props_().setProperty('o_' + cls + '_' + s, String(!!open));
  quick_(cls);
  return teacherState(key, cls);
}

/** Қазіргі кезеңнің жауаптарын өшіреді. */
function resetStage(key, cls) {
  teacher_(key);
  const list = roster_(cls), p = props_(), all = p.getProperties(), s = stageOf_(all, cls);
  const pre = 'a_' + cls + '_' + s + '_';
  Object.keys(all).forEach(function (k) { if (k.indexOf(pre) === 0) p.deleteProperty(k); });
  list.forEach(function (n, i) { p.deleteProperty(pre + i); });
  p.deleteProperty('o_' + cls + '_' + s);
  quick_(cls);
  return teacherState(key, cls);
}

/** Қатысу: present = false — сабақта жоқ; true — қайтадан «келді». */
function setPresent(key, cls, name, present) {
  teacher_(key);
  const i = roster_(cls).indexOf(name);
  if (i < 0) throw new Error('name');
  if (present === false) props_().setProperty('pr_' + cls + '_' + i, '0');
  else props_().deleteProperty('pr_' + cls + '_' + i);
  return teacherState(key, cls);
}

function savePairs_(cls, g, lead, all) {
  const old = pairsOf_(all, cls);
  props_().setProperty('pairs_' + cls, JSON.stringify({ g: g, lead: lead, v: (old ? old.v : 0) + 1 }));
  quick_(cls);
}
function group_(ids) {
  const g = [];
  for (let k = 0; k + 1 < ids.length; k += 2) g.push([ids[k], ids[k + 1]]);
  return { g: g, rest: ids.length % 2 ? ids[ids.length - 1] : -1 };
}

/** Келген оқушыларды кездейсоқ жұпқа бөледі; тақ болса, біреуі бір жұпқа қосылады (үштік). */
function makePairs(key, cls) {
  teacher_(key);
  const list = roster_(cls), all = props_().getProperties();
  const ids = shuffle_(list.map(function (n, i) { return i; }).filter(function (i) { return present_(all, cls, i); }));
  const r = group_(ids);
  if (r.rest >= 0) { if (r.g.length) r.g[Math.floor(Math.random() * r.g.length)].push(r.rest); else r.g.push([r.rest]); }
  savePairs_(cls, r.g, r.g.map(function () { return 0; }), all);
  return teacherState(key, cls);
}

/** Кейін келгендерді қосады: өзара жұптайды, тақ қалса — екі адамдық жұпқа қосады. */
function addLate(key, cls) {
  teacher_(key);
  const list = roster_(cls), all = props_().getProperties(), pr = pairsOf_(all, cls);
  if (!pr) return makePairs(key, cls);
  const ids = shuffle_(list.map(function (n, i) { return i; }).filter(function (i) { return present_(all, cls, i) && groupIndex_(pr, i) < 0; }));
  const r = group_(ids), g = pr.g.concat(r.g), lead = pr.lead.concat(r.g.map(function () { return 0; }));
  if (r.rest >= 0) {
    let k = -1;
    for (let j = 0; j < g.length; j++) if (g[j].length === 2) { k = j; break; }
    if (k >= 0) g[k].push(r.rest); else { g.push([r.rest]); lead.push(0); }
  }
  savePairs_(cls, g, lead, all);
  return teacherState(key, cls);
}

/** Рөлдерді ауыстырады: тапсырма келесі оқушының экранына өтеді. */
function swapRoles(key, cls) {
  teacher_(key);
  const all = props_().getProperties(), pr = pairsOf_(all, cls);
  if (!pr) return teacherState(key, cls);
  savePairs_(cls, pr.g, pr.g.map(function (g, k) { return (pr.lead[k] + 1) % g.length; }), all);
  return teacherState(key, cls);
}

/** Жаңа сабақ: осы сыныптың қатысуын, жұптарын, жауаптарын және кезеңін өшіреді. */
function newLesson(key, cls) {
  teacher_(key); roster_(cls);
  const p = props_(), all = p.getProperties();
  ['in_', 'pr_', 'a_', 'o_'].forEach(function (pre) {
    Object.keys(all).forEach(function (k) { if (k.indexOf(pre + cls + '_') === 0) p.deleteProperty(k); });
  });
  p.deleteProperty('pairs_' + cls); p.deleteProperty('cur_' + cls);
  quick_(cls);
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
  const c = cache_(); if (c) c.put('setup', '1', 10);
  Logger.log('Дайын. Енді «Развертывание» арқылы жариялаңыз.');
  return names;
}
