/**
 * «Статистикалық функциялар» сабағының веб-ресурсы (1–8 кезең).
 * Оқушы тілді, сыныпты және аты-жөнін таңдайды. Мұғалім кезеңді ашады,
 * оқушының экраны соған ілеседі. Мұғалім әр оқушының жауабын көреді.
 * 6-кезең жұппен орындалады: жауапты оператор жазады, штурман тапсырманы тек оқиды.
 * Жауаптар Google Дискідегі «Сабақ нәтижелері» таблицасына да жазылады (әр сыныпқа бір парақ).
 * Сынып тізімдері CLASSES тұрақтысында (бөлек файлда немесе осы файлдың соңында).
 */

// Мұғалім бетінің құпия кілті (тек сілтеме арқылы ашқанда керек).
const TEACHER_KEY = 'mugalim2026';
// 1-кезеңнің дұрыс жауабы (жол нөмірі).
const CORRECT = 3;
const STAGES = 8;
const PAIR_STAGE = 6;
// Сервер нұсқасы: мұғалім беті ескі Code.gs-ті осы арқылы таниды.
const VERSION = 14;
// Әр кезеңнен кейінгі өзін-өзі бағалау (бағдаршам): 2 — түсіндім, 1 — жартылай, 0 — көмек керек.
const SELF_STAGES = [1, 2, 4, 5, 6, 7];

function doGet(e) {
  const p = (e && e.parameter) || {};
  const isTeacher = p.view === 'teacher' && p.key === TEACHER_KEY;
  if (p.view === 'off' && p.key === TEACHER_KEY) {
    const o = HtmlService.createTemplateFromFile('TeacherOff');
    o.key = p.key; o.classes = Object.keys(CLASSES).sort();
    return o.evaluate().setTitle('Оқушылардың нәтижесі').addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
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
  selfCheck: function (a) { return selfCheck(a[0], a[1], a[2], a[3]); },
  setFeedback: function (a) { return setFeedback(a[0], a[1], a[2]); },
  teacherState: function (a) { return teacherState(a[0], a[1]); },
  setStage: function (a) { return setStage(a[0], a[1], a[2]); },
  setOpen: function (a) { return setOpen(a[0], a[1], a[2]); },
  resetStage: function (a) { return resetStage(a[0], a[1]); },
  setPresent: function (a) { return setPresent(a[0], a[1], a[2], a[3]); },
  makePairs: function (a) { return makePairs(a[0], a[1]); },
  addLate: function (a) { return addLate(a[0], a[1]); },
  swapRoles: function (a) { return swapRoles(a[0], a[1]); },
  newLesson: function (a) { return newLesson(a[0], a[1]); },
  offSave: function (a) { return offSave(a[0], a[1], a[2]); },
  offState: function (a) { return offState(a[0], a[1]); },
  offReset: function (a) { return offReset(a[0], a[1]); },
  offAsk: function (a) { return offAsk(a[0], a[1], a[2]); },
  offQ: function (a) { return offQ(a[0]); }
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
  const st = { stage: s, open: isOpen_(all, cls, s), pv: pr ? pr.v : 0, fb: all['fb_' + cls] === 'true' };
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
  const out = { stage: s, open: isOpen_(all, cls, s), pv: pr ? pr.v : 0, mine: null, group: null,
    fb: all['fb_' + cls] === 'true', self: selfOf_(all, cls, s, i), sc: null };
  const r7 = all['a_' + cls + '_7_' + i]; if (r7) out.sc = JSON.parse(r7).d.score;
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
  const list = roster_(cls);
  const rows = stage === PAIR_STAGE ? pairsOf_(all, cls).g[groupIndex_(pairsOf_(all, cls), i)] : [i];
  const who = rows.map(function (x) { return list[x]; }).join(' + ');
  sheetWrite_(cls, rows, SHEET_COL_[stage], fmt_(stage, d, who));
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
    return { name: n, d: r ? r.d : null, time: r ? r.t : '', present: present_(all, cls, i), logged: !!all['in_' + cls + '_' + i], sc: r7 ? JSON.parse(r7).d.score : null, self: selfOf_(all, cls, s, i) };
  });
  const groups = pr ? pr.g.map(function (g, k) {
    const raw = all['a_' + cls + '_' + PAIR_STAGE + '_g' + gid_(g)], r = raw ? JSON.parse(raw) : null;
    return { names: g.map(function (x) { return list[x]; }), lead: pr.lead[k], d: r ? r.d : null, time: r ? r.t : '' };
  }) : [];
  const loose = list.filter(function (n, i) { return present_(all, cls, i) && groupIndex_(pr, i) < 0; });
  return { cls: cls, stage: s, open: isOpen_(all, cls, s), size: list.length, people: people, correct: CORRECT, groups: groups, loose: loose, pv: pr ? pr.v : 0, ver: VERSION, sheet: sheetUrl_(), fb: all['fb_' + cls] === 'true', selfOn: SELF_STAGES.indexOf(s) >= 0 };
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
  list.forEach(function (n, i) { p.deleteProperty(pre + i); p.deleteProperty('m_' + cls + '_' + s + '_' + i); });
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
  sheetWrite_(cls, [i], 3, present === false ? 'жоқ' : 'иә', true);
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
  p.deleteProperty('fb_' + cls);
  ['in_', 'pr_', 'a_', 'o_', 'm_'].forEach(function (pre) {
    Object.keys(all).forEach(function (k) { if (k.indexOf(pre + cls + '_') === 0) p.deleteProperty(k); });
  });
  p.deleteProperty('pairs_' + cls); p.deleteProperty('cur_' + cls);
  sheetArchive_(cls);
  quick_(cls);
  return teacherState(key, cls);
}

function selfOf_(all, cls, s, i) {
  const v = all['m_' + cls + '_' + s + '_' + i];
  return v === '0' || v === '1' || v === '2' ? Number(v) : null;
}

/**
 * Өзін-өзі бағалау (бағдаршам). Кезеңнің қабылдауы тоқтаса да жіберуге болады:
 * бұл жауап емес, оқушының өз түсінігі туралы белгісі.
 */
function selfCheck(cls, name, stage, v) {
  const list = roster_(cls), i = list.indexOf(name);
  if (i < 0) throw new Error('name');
  stage = Number(stage); v = Number(v);
  if (SELF_STAGES.indexOf(stage) < 0 || !(v === 0 || v === 1 || v === 2)) throw new Error('self');
  const p = props_(), all = p.getProperties();
  if (stageOf_(all, cls) !== stage) return { moved: true, stage: stageOf_(all, cls) };
  p.setProperty('m_' + cls + '_' + stage + '_' + i, String(v));
  all['m_' + cls + '_' + stage + '_' + i] = String(v);
  const txt = SELF_STAGES.map(function (st) { const x = selfOf_(all, cls, st, i); return x == null ? '' : st + ': ' + SELF_TXT_[x]; })
    .filter(String).join(', ');
  sheetWrite_(cls, [i], SHEET_SELF_COL_, txt, true);
  return { ok: true, v: v };
}

/** 8-кезең: мұғалім оқушыларға «Келесі қадам» кері байланысын ашады / жабады. */
function setFeedback(key, cls, on) {
  teacher_(key); roster_(cls);
  if (on) props_().setProperty('fb_' + cls, 'true'); else props_().deleteProperty('fb_' + cls);
  quick_(cls);
  return teacherState(key, cls);
}

/**
 * Бір рет іске қосыңыз (тізімнен «setup» → «Выполнить»): Google рұқсат сұрайды
 * (таблицаға жазу рұқсаты да осында беріледі), сынып тізімдерін тексереді және
 * Дискіде «Сабақ нәтижелері» таблицасын жасап, сілтемесін журналға жазады.
 */
function setup() {
  const names = Object.keys(CLASSES).sort();
  names.forEach(function (c) { Logger.log(c + ': ' + CLASSES[c].length + ' оқушы'); });
  props_().getProperties();
  const c = cache_(); if (c) c.put('setup', '1', 10);
  const ss = book_();
  names.forEach(function (n) { tab_(ss, n); });
  Logger.log('Нәтижелер таблицасы: ' + ss.getUrl());
  Logger.log('Дайын. Енді «Развертывание» арқылы жариялаңыз.');
  return names;
}

// ===== Google Таблица: «Сабақ нәтижелері» =====
// Әр сыныпқа бір парақ: бір жол — бір оқушы, бір баған — бір кезең.
// Таблицаға жазу сәтсіз болса да, жауап сайтта сақталып қалады.
const SHEET_NAME_ = 'Сабақ нәтижелері';
const SHEET_HEAD_ = ['№', 'Оқушы', 'Қатысу', '1. Өткенді қайталау', '2. Кері жобалау', '4. Жаңа тақырып',
  '5. Зерттеу', '6. Жұптық жұмыс', '7. Балл (0–10)', '8. Рефлексия', 'Соңғы жауап', 'Өзін-өзі бағалау (кезеңдер)'];
const SHEET_COL_ = { 1: 4, 2: 5, 4: 6, 5: 7, 6: 8, 7: 9, 8: 10 };
// Уақыт бағаны (11) өзгермейді; өзін-өзі бағалау 12-бағанға жазылады.
const SHEET_TIME_COL_ = 11, SHEET_SELF_COL_ = 12;
const SELF_TXT_ = ['🔴 көмек керек', '🟡 жартылай', '🟢 түсіндім'];
// 6-кезеңдегі жүгірушілер (Student.html-дегі RUN кестесімен бірдей реттілікте).
const RUNNERS_ = ['Айбек', 'Мадина', 'Тимур', 'Аружан', 'Данияр', 'Жансая', 'Ерасыл', 'Камила'];

function book_() {
  const p = props_(), id = p.getProperty('sheet_id');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) { } }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const again = p.getProperty('sheet_id');
    if (again && again !== id) return SpreadsheetApp.openById(again);
    const ss = SpreadsheetApp.create(SHEET_NAME_);
    p.setProperty('sheet_id', ss.getId());
    return ss;
  } finally { lock.releaseLock(); }
}

function tab_(ss, cls) {
  let sh = ss.getSheetByName(cls);
  if (sh) {
    const h = sh.getRange(1, SHEET_SELF_COL_);
    if (!h.getValue()) h.setValue(SHEET_HEAD_[SHEET_SELF_COL_ - 1]).setFontWeight('bold').setBackground('#F6E3D3').setWrap(true);
    return sh;
  }
  sh = ss.insertSheet(cls);
  const list = roster_(cls), w = SHEET_HEAD_.length;
  const rows = list.map(function (n, i) { const r = [i + 1, n, 'иә']; while (r.length < w) r.push(''); return r; });
  sh.getRange(1, 1, 1, w).setValues([SHEET_HEAD_]).setFontWeight('bold').setBackground('#F6E3D3').setWrap(true);
  if (rows.length) sh.getRange(2, 1, rows.length, w).setValues(rows).setVerticalAlignment('top');
  sh.setFrozenRows(1); sh.setFrozenColumns(2);
  sh.setColumnWidth(1, 36); sh.setColumnWidth(2, 200); sh.setColumnWidth(3, 70);
  [4, 5, 6, 7, 8, 10].forEach(function (c) { sh.setColumnWidth(c, 240); });
  sh.setColumnWidth(9, 90); sh.setColumnWidth(11, 140); sh.setColumnWidth(12, 260);
  if (rows.length) sh.getRange(2, 4, rows.length, 9).setWrap(true);
  ss.getSheets().forEach(function (x) { if (/^(Sheet|Лист|Парақ)\s?1$/.test(x.getName()) && ss.getSheets().length > 1) ss.deleteSheet(x); });
  return sh;
}

// rows — оқушылардың тізімдегі индекстері; noTime — уақыт бағанын жаңартпау.
function sheetWrite_(cls, rows, col, val, noTime) {
  if (!col) return;
  try {
    const sh = tab_(book_(), cls);
    if (typeof val === 'string' && /^[=+\-@]/.test(val)) val = "'" + val;
    rows.forEach(function (i) {
      sh.getRange(i + 2, col).setValue(val);
      if (!noTime) sh.getRange(i + 2, SHEET_TIME_COL_).setValue(new Date());
    });
  } catch (e) { Logger.log('sheet: ' + e); }
}

// Жаңа сабақ басталғанда ескі парақ күнімен сақталады, жаңасы бос басталады.
function sheetArchive_(cls) {
  try {
    const ss = book_(), sh = ss.getSheetByName(cls);
    if (sh) sh.setName(cls + ' · ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy HH:mm'));
    tab_(ss, cls);
  } catch (e) { Logger.log('sheet: ' + e); }
}

function sheetUrl_() {
  const id = props_().getProperty('sheet_id');
  return id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : '';
}

function fmt_(stage, d, who) {
  const L = ['әлі жоқ', 'ішінара', 'сенімді'];
  const F = function (k) { return { min: 'МИН', max: 'МАКС', avg: 'СРЗНАЧ' }[k] || k || '—'; };
  const t = function (o) { return 'МАКС ' + (o.max || '—') + ', МИН ' + (o.min || '—') + ', СРЗНАЧ ' + (o.avg || '—'); };
  if (stage === 1) return d.c.join(', ') + (d.c.length === 1 && d.c[0] === CORRECT ? ' ✓' : ' ✗');
  if (stage === 4) return d.c.join(', ');
  if (stage === 2) return t(d.g) + (d.how ? ' | ' + d.how : '');
  if (stage === 5) return t(d.pp) + ' | ' + d.ex.map(function (x, j) { return (j + 1) + ') ' + [x.max, x.min, x.avg].join(' / '); }).join('; ') + (d.why ? ' | ' + d.why : '');
  if (stage === 6) return 'Жұп: ' + who + ' | A: ' + [F(d.a.fn), d.a.t, d.a.z, d.a.e].join(' / ') + ' | B: ' + [d.b.k, d.b.d].join(' / ') + (d.b.why0 ? ' — ' + d.b.why0 : '') + ' | C: ' + d.c.pick.map(function (x) { return RUNNERS_[x]; }).join(' + ') + ' (' + F(d.c.by) + ')' + (d.c.why ? ' — ' + d.c.why : '');
  if (stage === 7) return d.score;
  if (stage === 8) return ['К1', 'К2', 'К3'].map(function (k, j) { return k + ': ' + (d.k[j] == null ? '—' : L[d.k[j]]); }).join(', ') + (d.why ? ' | ' + d.why : '');
  return '';
}

// ===== Интернетсіз бет (offline/sabaq.html, 1–7 кезең) =====
// Бет нәтижені компьютерде сақтайды, интернет болғанда offSave арқылы жібереді.
// Әр оқушының соңғы күйі off_<сынып>_<индекс> кілтінде, таблицада «<сынып> · интернетсіз» парағында.
const OFF_HEAD_ = ['№', 'Оқушы', 'Кезең', '1. Қайталау (/8)', '2. Жаңа тақырып', '3. Түсіндіру', '4. Жеке жұмыс',
  '5. Жұптық жұмыс', '6. Қалыптастырушы бағалау: К1 / К2 / К3', '6. Барлығы (/10)', '7. Рефлексия', 'Қайталау керек', '7. Ауызша сұрақтар', 'Соңғы жаңарту'];
function offTxt_(o, n) { return String(o == null ? '' : o).slice(0, n || 300); }
function offClean_(d) {
  d = d || {}; const t = offTxt_, out = {};
  out.st = Math.max(1, Math.min(7, Number(d.st) || 1)); out.fin = !!d.fin; out.t = Date.now();
  ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].forEach(function (k) {
    const x = d[k] || {}, y = {};
    Object.keys(x).slice(0, 20).forEach(function (f) {
      const v = x[f];
      if (Array.isArray(v)) y[f] = v.slice(0, 10).map(function (z) { return typeof z === 'number' ? z : t(z, 120); });
      else if (typeof v === 'number' || typeof v === 'boolean' || v === null) y[f] = v;
      else y[f] = t(v, 600);
    });
    out[k] = y;
  });
  return out;
}
function offSave(cls, name, data) {
  const list = roster_(cls), i = list.indexOf(name);
  if (i < 0) throw new Error('name');
  const d = offClean_(data);
  props_().setProperty('off_' + cls + '_' + i, JSON.stringify(d));
  offSheet_(cls, i, name, d);
  return { ok: true, t: d.t };
}
function offState(key, cls) {
  teacher_(key); const list = roster_(cls), all = props_().getProperties();
  props_().setProperty('offT_' + cls, String(Date.now())); // мұғалім беті байланыста
  return { v: VERSION, cls: cls, sheet: sheetUrl_(), list: list.map(function (n, i) {
    const raw = all['off_' + cls + '_' + i]; return { name: n, d: raw ? JSON.parse(raw) : null };
  }), q: offQn_(all, cls) };
}
// Ортақ (ауызша) сұрақтар: мұғалім 1–5 сұрақты ашады, 6 – бәрі аяқталды, жауаптар ашық.
const OFF_QKEY_ = [0, 1, 2, 1, 0], OFF_QFN_ = ['МАКС', 'МИН', 'СРЗНАЧ'];
function offQn_(all, cls) { const n = Number(all['offq_' + cls]); return n >= 0 && n <= 6 ? n : 0; }
function offAsk(key, cls, n) {
  teacher_(key); roster_(cls);
  n = Math.max(0, Math.min(6, Number(n) || 0));
  props_().setProperty('offq_' + cls, String(n));
  return offState(key, cls);
}
// live: мұғалім беті соңғы 40 секундта байланысқа шықты ма. Шықпаса, оқушы беті сұрақтарды бірден ашады.
function offQ(cls) {
  roster_(cls); const all = props_().getProperties();
  return { n: offQn_(all, cls), live: Date.now() - Number(all['offT_' + cls] || 0) < 40000 };
}
function offQtxt_(q) {
  if (!Array.isArray(q)) return '';
  let ok = 0, any = false;
  const parts = OFF_QKEY_.map(function (k, i) {
    const v = q[i]; if (typeof v !== 'number' || !OFF_QFN_[v]) return '';
    any = true; if (v === k) ok++;
    return (i + 1) + ') ' + OFF_QFN_[v] + (v === k ? ' ✓' : ' ✗');
  }).filter(String);
  return any ? parts.join(', ') + ' | ' + ok + '/5' : '';
}
function offReset(key, cls) {
  teacher_(key); roster_(cls);
  const p = props_(), all = p.getProperties();
  Object.keys(all).forEach(function (k) { if (k.indexOf('off_' + cls + '_') === 0) p.deleteProperty(k); });
  p.deleteProperty('offq_' + cls);
  try {
    const ss = book_(), sh = ss.getSheetByName(cls + ' · интернетсіз');
    if (sh) sh.setName(cls + ' · интернетсіз · ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy HH:mm'));
  } catch (e) { Logger.log('sheet: ' + e); }
  return offState(key, cls);
}
function offTab_(ss, cls) {
  const nm = cls + ' · интернетсіз';
  let sh = ss.getSheetByName(nm);
  if (sh) return sh;
  sh = ss.insertSheet(nm);
  const list = roster_(cls), w = OFF_HEAD_.length;
  const rows = list.map(function (n, i) { const r = [i + 1, n]; while (r.length < w) r.push(''); return r; });
  sh.getRange(1, 1, 1, w).setValues([OFF_HEAD_]).setFontWeight('bold').setBackground('#F6E3D3').setWrap(true);
  if (rows.length) sh.getRange(2, 1, rows.length, w).setValues(rows).setVerticalAlignment('top');
  sh.setFrozenRows(1); sh.setFrozenColumns(2);
  sh.setColumnWidth(1, 36); sh.setColumnWidth(2, 200); sh.setColumnWidth(3, 60);
  for (let c = 4; c <= 13; c++) sh.setColumnWidth(c, 190);
  sh.setColumnWidth(10, 90); sh.setColumnWidth(14, 140);
  return sh;
}
function offRow_(d) {
  const e = function (x) { return x == null || x === '' ? '' : x; };
  const s1 = d.s1 || {}, s2 = d.s2 || {}, s3 = d.s3 || {}, s4 = d.s4 || {}, s5 = d.s5 || {}, s6 = d.s6 || {}, s7 = d.s7 || {};
  const j = function (a) { return (a || []).filter(function (x) { return x !== '' && x != null; }).join(' '); };
  return [
    d.fin ? '✓ 7' : d.st,
    j([s1.e, s1.sc != null ? s1.sc + '/8' : '']),
    j([s2.e, s2.g ? '«' + s2.g + '»' : '']),
    e(s3.e),
    j([s4.e, s4.g != null ? 'болжам ' + s4.g + '/9' : '', s4.why ? '| ' + s4.why : '']),
    j([s5.e, s5.f != null ? 'формула ' + s5.f + '/33' : '', s5.a != null ? 'A ' + s5.a + '/4' : '', s5.b != null ? 'B ' + s5.b + '/3' : '', s5.c ? 'C: ' + s5.c : '']),
    (s6.p || []).length ? ['К1', 'К2', 'К3'].map(function (k, i) { return k + ' ' + e((s6.p || [])[i]) + ' ' + e((s6.lv || [])[i]); }).join(' / ') + (s6.p[3] ? ' | қосымша ' + s6.p[3] + '/3' : '') : '',
    e(s6.sum),
    e(s7.e),
    j(s7.rp),
    offQtxt_(s7.q),
    new Date(d.t)
  ];
}
function offSheet_(cls, i, name, d) {
  try {
    const sh = offTab_(book_(), cls), row = offRow_(d);
    const v = row.map(function (x) { return typeof x === 'string' && /^[=+\-@]/.test(x) ? "'" + x : x; });
    sh.getRange(i + 2, 3, 1, v.length).setValues([v]);
  } catch (e) { Logger.log('sheet: ' + e); }
}
