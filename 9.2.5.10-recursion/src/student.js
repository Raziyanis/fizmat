/* ======================= Оқушы күйі ======================= */
const state = { student: '', answers: { matching: {}, errors: {}, formative: {}, reflection: {} }, results: {} };

// Жауаптар осы браузерде сақталады (бет жабылып қалса да жоғалмайды).
function draftKey() { return 'rec9b:draft:' + state.student; }
function saveDraft() { if (state.student) localStorage.setItem(draftKey(), JSON.stringify({ answers: state.answers, results: state.results })); }
function loadDraft() {
  const empty = { matching: {}, errors: {}, formative: {}, reflection: {} };
  let d = {};
  try { d = JSON.parse(localStorage.getItem(draftKey()) || '{}') || {}; } catch (e) { d = {}; }
  state.answers = Object.assign(empty, d.answers || {});
  state.results = d.results || {};
}

/* ======================= Оқушы беті: рендер ======================= */
function renderExamples() {
  $('#exList').innerHTML = EXAMPLES.map((e, i) => `
    <div class="card">
      <h3 style="margin-top:0"><span class="pill">${i + 1}</span> ${L(e.t[0], e.t[1])}</h3>
      <div class="grid2">
        <div>${codeBlock(e.code)}
          <details><summary class="muted" style="cursor:pointer">${L('Нәтижені көрсету', 'Показать результат')}</summary><div class="out">${esc(e.out)}</div></details>
        </div>
        <div>
          <p><span class="tag base">${L('базалық жағдай', 'базовый случай')}</span>${L(e.base[0], e.base[1])}</p>
          <p><span class="tag step">${L('рекурсивті қадам', 'рекурсивный шаг')}</span>${L(e.step[0], e.step[1])}</p>
          <p class="muted">${L(e.how[0], e.how[1])}</p>
        </div>
      </div>
    </div>`).join('');
}

function locked(section) { return !!state.results[section]; }
function detailOf(section) { return (state.results[section] || {}).detail || {}; }

function renderMatching() {
  const a = state.answers.matching, lk = locked('matching'), d = detailOf('matching');
  $('#mTerms').innerHTML = TERMS.map(([id, kk, ru]) => {
    const cls = lk ? (d[id] ? 'right' : 'wrong') : '';
    return `<div class="mrow ${cls}"><b>${L(kk, ru)}</b>
      <select class="txt" data-m="${id}" ${lk ? 'disabled' : ''}>
        <option value="">—</option>${DEFS.map(([l]) => `<option ${a[id] === l ? 'selected' : ''}>${l}</option>`).join('')}
      </select>${lk ? `<span class="mark ${d[id] ? 'ok' : 'no'}">${d[id] ? '✔' : '✘'}</span>` : ''}</div>`;
  }).join('');
  $('#mDefs').innerHTML = DEFS.map(([l, kk, ru]) => `<div class="def"><span class="L">${l}</span><span>${L(kk, ru)}</span></div>`).join('');
  $$('#mTerms select').forEach(s => s.addEventListener('change', () => { a[s.dataset.m] = s.value; saveDraft(); }));
}

function renderErrors() {
  const a = state.answers.errors, lk = locked('errors'), d = detailOf('errors');
  $('#eList').innerHTML = ERRORS.map((e, i) => {
    const cur = a[e.id] || {};
    const cls = lk ? (d[e.id] ? 'right' : 'wrong') : '';
    return `<div class="task ${cls}">
      <h4><span class="n">${i + 1}</span><span>${L('Код', 'Код')} ${i + 1}</span>${lk ? `<span class="mark ${d[e.id] ? 'ok' : 'no'}">${d[e.id] ? '✔ 1' : '✘ 0'}</span>` : ''}</h4>
      ${codeBlock(e.code, true)}
      <p class="muted" style="margin:0 0 6px">${L('Күтілген нәтиже:', 'Ожидаемый результат:')} <code>${esc(e.expect)}</code></p>
      <b>${L('Қате неде?', 'В чём ошибка?')}</b>
      <div class="opts">${e.opts.map((o, j) => `<label><input type="radio" name="${e.id}" value="${j}" ${String(cur.choice) === String(j) ? 'checked' : ''} ${lk ? 'disabled' : ''}><span>${L(esc(o[0]), esc(o[1]))}</span></label>`).join('')}</div>
      <b>${L('Түзетілген код:', 'Исправленный код:')}</b>
      <textarea class="txt" data-fix="${e.id}" spellcheck="false" ${lk ? 'disabled' : ''}>${esc(cur.fix || '')}</textarea>
    </div>`;
  }).join('');
  $$('#eList input[type=radio]').forEach(r => r.addEventListener('change', () => { a[r.name] = Object.assign(a[r.name] || {}, { choice: Number(r.value) }); saveDraft(); }));
  $$('#eList textarea').forEach(t => t.addEventListener('input', () => { const id = t.dataset.fix; a[id] = Object.assign(a[id] || {}, { fix: t.value }); saveDraft(); }));
  // кодты көшіріп алуды жеңілдету: бос өріске бастапқы кодты қою
  $$('#eList textarea').forEach(t => { if (!t.value && !lk) { const e = ERRORS.find(x => x.id === t.dataset.fix); t.value = e.code; a[e.id] = Object.assign(a[e.id] || {}, { fix: e.code }); } });
}

function renderFormative() {
  const a = state.answers.formative, lk = locked('formative'), d = detailOf('formative');
  $('#fList').innerHTML = FORM.map((f, i) => {
    const cls = lk ? (d[f.id] ? 'right' : 'wrong') : '';
    let body = f.code ? codeBlock(f.code) : '';
    if (f.type === 'mcq') {
      body += `<div class="opts">${f.opts.map((o, j) => `<label><input type="radio" name="${f.id}" value="${j}" ${String(a[f.id]) === String(j) ? 'checked' : ''} ${lk ? 'disabled' : ''}><span>${L(o[0], o[1])}</span></label>`).join('')}</div>`;
    } else {
      body += `<input class="txt short" data-f="${f.id}" value="${esc(a[f.id] || '')}" ${lk ? 'disabled' : ''} data-ph-kk="Жауап" data-ph-ru="Ответ" placeholder="${T('Жауап', 'Ответ')}">`;
    }
    return `<div class="task ${cls}"><h4><span class="n">${i + 1}</span><span>${L(f.q[0], f.q[1])}</span>${lk ? `<span class="mark ${d[f.id] ? 'ok' : 'no'}">${d[f.id] ? '✔' : '✘'}</span>` : ''}</h4>${body}</div>`;
  }).join('');
  $$('#fList input[type=radio]').forEach(r => r.addEventListener('change', () => { a[r.name] = Number(r.value); saveDraft(); }));
  $$('#fList input[data-f]').forEach(t => t.addEventListener('input', () => { a[t.dataset.f] = t.value; saveDraft(); }));
}

function renderReflection() {
  const a = state.answers.reflection, lk = locked('reflection');
  $('#moods').innerHTML = MOODS.map(([v, e, kk, ru]) => `<label><input type="radio" name="mood" value="${v}" ${a.mood === v ? 'checked' : ''} ${lk ? 'disabled' : ''}><span><span class="e">${e}</span>${L(kk, ru)}</span></label>`).join('');
  $('#cans').innerHTML = CANS.map(([id, kk, ru]) => `<label><input type="checkbox" data-c="${id}" ${a[id] ? 'checked' : ''} ${lk ? 'disabled' : ''}><span>${L(kk, ru)}</span></label>`).join('');
  $('#rText').innerHTML = RTEXT.map(([id, kk, ru]) => `<p style="margin:12px 0 4px"><b>${L(kk, ru)}</b></p><textarea class="txt prose" data-r="${id}" ${lk ? 'disabled' : ''}>${esc(a[id] || '')}</textarea>`).join('');
  $$('#moods input').forEach(r => r.addEventListener('change', () => { a.mood = r.value; saveDraft(); }));
  $$('#cans input').forEach(c => c.addEventListener('change', () => { a[c.dataset.c] = c.checked; saveDraft(); }));
  $$('#rText textarea').forEach(t => t.addEventListener('input', () => { a[t.dataset.r] = t.value; saveDraft(); }));
}

function renderSubmitBars() {
  $$('.submitbar').forEach(bar => {
    const s = bar.dataset.section, r = state.results[s];
    if (r) {
      const scoreTxt = r.max ? `${r.score} / ${r.max}` : '';
      const live = !SERVER_URL ? `<span class="muted">${L('Барлық бөлімді орындаған соң «8. Мұғалімге жіберу» бөліміне өт.', 'Выполнив все разделы, перейди в раздел «8. Отправить учителю».')}</span>`
        : r.sent ? `<span class="result" style="color:var(--ok)">📨 ${L('Мұғалімге жетті', 'Учитель получил')}</span>`
        : `<span style="color:var(--bad)">⚠ ${L('Мұғалімге әлі жіберілмеді (интернетті тексер)', 'Учителю ещё не отправлено (проверь интернет)')}</span><button class="btn ghost" data-retry>${L('Қайта жіберу', 'Отправить снова')}</button>`;
      bar.innerHTML = `<span class="result" style="color:var(--ok)">✔ ${L('Тексерілді', 'Проверено')}</span>${scoreTxt ? `<span class="result">${L('Балл:', 'Балл:')} ${scoreTxt}</span>` : ''}${live}`;
    } else {
      bar.innerHTML = `<button class="btn warm" data-send="${s}">${s === 'reflection' ? L('Сақтау', 'Сохранить') : L('Тексеру', 'Проверить')}</button><span class="muted">${L('Тексергеннен кейін жауапты өзгертуге болмайды.', 'После проверки ответы изменить нельзя.')}</span>`;
    }
  });
  $$('[data-send]').forEach(b => b.addEventListener('click', () => send(b.dataset.send, b)));
  $$('[data-retry]').forEach(b => b.addEventListener('click', pushLive));
  $$('[data-done]').forEach(sp => { sp.textContent = state.results[sp.dataset.done] ? '✔' : ''; });
}

function renderTasks() { renderMatching(); renderErrors(); renderFormative(); renderReflection(); renderSubmitBars(); renderExport(); }

function countMissing(section) {
  const a = state.answers[section];
  if (section === 'matching') return TERMS.filter(([id]) => !a[id]).length;
  if (section === 'errors') return ERRORS.filter(e => !a[e.id] || a[e.id].choice == null).length;
  if (section === 'formative') return FORM.filter(f => a[f.id] == null || a[f.id] === '').length;
  if (section === 'reflection') return a.mood ? 0 : 1;
  return 0;
}

function send(section) {
  if (!state.student) { toast(T('Алдымен жоғарыдан аты-жөніңді таңда.', 'Сначала выбери своё имя вверху.')); $('#who').focus(); return; }
  const miss = countMissing(section);
  if (miss && !confirm(T(`${miss} сұраққа жауап берілмеген. Сонда да тексеру керек пе?`, `Нет ответа на ${miss} вопрос(ов). Всё равно проверить?`))) return;
  if (section === 'matching') {
    const used = Object.values(state.answers.matching).filter(Boolean);
    if (new Set(used).size !== used.length && !confirm(T('Бір әріп бірнеше рет таңдалған. Сонда да тексеру керек пе?', 'Одна буква выбрана несколько раз. Всё равно проверить?'))) return;
  }
  const r = grade(section, state.answers[section]);
  r.time = new Date().toISOString();
  r.sent = false;
  state.results[section] = r;
  saveDraft();
  renderTasks();
  toast(r.max ? `${T('Балл:', 'Балл:')} ${r.score} / ${r.max}` : T('Сақталды! Рахмет!', 'Сохранено! Спасибо!'));
  pushLive();
}

/* ======================= Тікелей байланыс (Apps Script) ======================= */
// Тексерілген, бірақ әлі жіберілмеген бөлімдерді мұғалімнің Google Кестесіне жібереді.
let pushing = false;
async function pushLive() {
  if (!SERVER_URL || !state.student || pushing) return;
  pushing = true;
  const who = state.student;
  try {
    for (const s of SECTIONS) {
      const r = state.results[s];
      if (!r || r.sent) continue;
      try {
        await fetch(SERVER_URL, {
          method: 'POST', mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ app: 'rec9b', student: who, section: s, time: r.time, answers: state.answers[s] })
        });
        if (state.student !== who) return;
        r.sent = true;
        saveDraft();
      } catch (e) {
        break;   // интернет жоқ: кейін қайта жіберіледі
      }
    }
  } finally {
    pushing = false;
    renderSubmitBars();
  }
}
window.addEventListener('online', pushLive);
setInterval(pushLive, 30000);

/* ======================= Мұғалімге жіберу ======================= */
function exportPayload() {
  return { app: 'rec9b', v: 1, student: state.student, exported: new Date().toISOString(),
    answers: state.answers, times: Object.fromEntries(SECTIONS.map(s => [s, state.results[s] ? state.results[s].time : null])) };
}
function exportCode(p) { return 'REC9B:' + btoa(unescape(encodeURIComponent(JSON.stringify(p)))); }
const TR = { а:'a',ә:'a',б:'b',в:'v',г:'g',ғ:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'i',і:'i',к:'k',қ:'q',л:'l',м:'m',н:'n',ң:'n',о:'o',ө:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ұ:'u',ү:'u',ф:'f',х:'h',һ:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
function latin(s) { return Array.from(s).map(ch => { const l = ch.toLowerCase(), t = TR[l]; if (t == null) return ch; return ch !== l && t ? t[0].toUpperCase() + t.slice(1) : t; }).join(''); }
function fileName() { return '9B_Recursion_' + (latin(state.student).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'student') + '.json'; }

function renderExport() {
  const box = $('#exportBox');
  if (!box) return;
  const done = SECTIONS.filter(s => state.results[s]);
  const rows = SECTIONS.map(s => {
    const r = state.results[s];
    const name = { matching: L('Сәйкестендіру', 'Сопоставление'), errors: L('Қатені тап', 'Найди ошибку'), formative: L('Қалыптастырушы бағалау', 'Формативное оценивание'), reflection: L('Рефлексия', 'Рефлексия') }[s];
    return `<tr><td>${name}</td><td>${r ? (r.max ? `<b>${r.score} / ${r.max}</b>` : '✔') : `<span style="color:var(--bad)">${L('орындалмаған', 'не выполнено')}</span>`}</td></tr>`;
  }).join('');
  box.innerHTML = !state.student
    ? `<p class="muted">${L('Алдымен жоғарыдан аты-жөніңді таңда.', 'Сначала выбери своё имя вверху.')}</p>`
    : `<p>${L('Оқушы:', 'Ученик:')} <b>${esc(state.student)}</b></p>
      <table class="t" style="max-width:520px">${rows}</table>
      ${done.length < SECTIONS.length ? `<div class="note">${L('Барлық бөлім әлі орындалған жоқ. Солай да жіберуге болады, бірақ алдымен аяқтаған дұрыс.', 'Ещё не все разделы выполнены. Отправить можно и так, но лучше сначала закончить.')}</div>` : ''}
      <h3>${L('1-тәсіл: файлды жүктеп алып, мұғалімге жіберу', 'Способ 1: скачать файл и отправить учителю')}</h3>
      <p class="muted">${L('Файл телефонның немесе компьютердің «Жүктеулер» қалтасына сақталады. Оны мұғалімге WhatsApp, Telegram немесе Google Classroom арқылы жібер.', 'Файл сохранится в папку «Загрузки» телефона или компьютера. Отправь его учителю через WhatsApp, Telegram или Google Classroom.')}</p>
      <button class="btn warm" id="dlBtn">⬇ ${L('Нәтиже файлын жүктеу', 'Скачать файл с результатом')}</button>
      <h3>${L('2-тәсіл: кодты көшіріп, хабарламаға қою', 'Способ 2: скопировать код и вставить в сообщение')}</h3>
      <p class="muted">${L('Файл жүктелмесе, осы кодты толығымен көшіріп, мұғалімге хабарлама етіп жібер.', 'Если файл не скачивается, скопируй этот код целиком и отправь учителю сообщением.')}</p>
      <textarea class="txt" id="codeOut" readonly style="min-height:110px;font-size:.75rem"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn ghost" id="copyBtn">${L('Кодты көшіру', 'Скопировать код')}</button></div>`;
  if (!state.student) return;
  const p = exportPayload(), code = exportCode(p);
  $('#codeOut').value = code;
  $('#dlBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName();
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code); } catch (e) { $('#codeOut').select(); document.execCommand('copy'); }
    toast(T('Код көшірілді', 'Код скопирован'));
  });
}

function chooseStudent(name) {
  state.student = name;
  localStorage.setItem('rec9b:who', name);
  $('#pickBanner').classList.toggle('hidden', !!name);
  loadDraft();
  renderTasks();
  pushLive();
}

/* ======================= Фрактал ======================= */
function drawSierp(depth) {
  const c = $('#sierp'), g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#2c5b8c';
  let count = 0;
  function tri(x, y, size, d) {          // (x, y) — сол жақ төменгі бұрыш
    if (d === 0) {
      const h = size * Math.sqrt(3) / 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + size, y); g.lineTo(x + size / 2, y - h); g.closePath(); g.fill();
      count++;
      return;
    }
    const half = size / 2;
    tri(x, y, half, d - 1);
    tri(x + half, y, half, d - 1);
    tri(x + half / 2, y - half * Math.sqrt(3) / 2, half, d - 1);
  }
  tri(10, c.height - 10, c.width - 20, depth);
  $('#depthVal').textContent = depth;
  $('#triCount').textContent = '→ ' + count;
}

/* ======================= Стек визуализациясы ======================= */
let vizSteps = [], vizI = 0;
function buildViz(n) {
  const s = [], stack = [];
  (function go(k) {
    stack.push({ n: k, txt: k === 1 ? 'factorial(1)' : `factorial(${k}) = ${k} * factorial(${k - 1})` });
    s.push({ stack: stack.map(x => Object.assign({}, x)), kind: k === 1 ? 'base' : 'call', n: k,
      msg: k === 1
        ? ['factorial(1) шақырылды: <b>базалық жағдай</b>. Функция өзін шақырмай, бірден <b>1</b> қайтарады.', 'Вызвана factorial(1): <b>базовый случай</b>. Функция сразу возвращает <b>1</b>, не вызывая себя.']
        : [`factorial(${k}) шақырылды. n = ${k} ≠ 1, сондықтан ол factorial(${k - 1}) нәтижесін <b>күтеді</b> және стекте қалады. <i>Тереңдікке түсу.</i>`, `Вызвана factorial(${k}). n = ${k} ≠ 1, поэтому она <b>ждёт</b> результат factorial(${k - 1}) и остаётся в стеке. <i>Спуск.</i>`] });
    let val;
    if (k === 1) val = 1;
    else {
      const sub = go(k - 1);
      val = k * sub;
      stack[stack.length - 1].txt = `factorial(${k}) = ${k} * ${sub} = ${val}`;
      s.push({ stack: stack.map(x => Object.assign({}, x)), kind: 'ret', n: k,
        msg: [`factorial(${k - 1}) <b>${sub}</b> қайтарды. Енді factorial(${k}) өз есебін аяқтайды: ${k} · ${sub} = <b>${val}</b>. <i>Кері қайту.</i>`, `factorial(${k - 1}) вернула <b>${sub}</b>. Теперь factorial(${k}) завершает вычисление: ${k} · ${sub} = <b>${val}</b>. <i>Возврат.</i>`] });
    }
    stack.pop();
    return val;
  })(n);
  let f = 1; for (let i = 2; i <= n; i++) f *= i;
  s.push({ stack: [], kind: 'end', msg: [`Стек бос. Программа <b>${f}</b> санын шығарады. Шақырулар саны: ${n}, рекурсия тереңдігі: ${n}.`, `Стек пуст. Программа выводит <b>${f}</b>. Число вызовов: ${n}, глубина рекурсии: ${n}.`] });
  return s;
}
function renderViz() {
  const st = vizSteps[vizI];
  if (!st) return;
  $('#vizStack').innerHTML = st.stack.map((f, i) => {
    const top = i === st.stack.length - 1;
    const cls = top ? (f.n === 1 ? 'frame base' : 'frame top') : 'frame';
    return `<div class="${cls}">${esc(f.txt)}${top ? '' : `<span class="muted"> — ${T('күтуде', 'ждёт')}</span>`}</div>`;
  }).join('') || `<div class="muted" style="text-align:center;margin:auto">${T('стек бос', 'стек пуст')}</div>`;
  $('#vizMsg').innerHTML = `<b>${T('Қадам', 'Шаг')} ${vizI + 1}/${vizSteps.length}.</b> ` + T(st.msg[0], st.msg[1]);
  $('#vizBack').disabled = vizI === 0;
  $('#vizNext').disabled = vizI === vizSteps.length - 1;
}
function resetViz() {
  const n = Number($('#vizN').value);
  vizSteps = buildViz(n); vizI = 0;
  const code = `def factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(${n}))`;
  $('#factCode').innerHTML = highlight(code, true);
  renderViz();
}
window.renderViz = renderViz;

/* ======================= Оқушы бетін іске қосу ======================= */
function showTab(name) {
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  $$('#studentApp section.page').forEach(s => s.classList.toggle('on', s.id === 'p-' + name));
  window.scrollTo({ top: 0 });
}

async function initStudent() {
  $$('#tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
  renderExamples();
  paintStaticCode();
  drawSierp(0);
  $('#depth').addEventListener('input', e => drawSierp(Number(e.target.value)));
  $('#vizN').addEventListener('change', resetViz);
  $('#vizReset').addEventListener('click', resetViz);
  $('#vizNext').addEventListener('click', () => { if (vizI < vizSteps.length - 1) { vizI++; renderViz(); } });
  $('#vizBack').addEventListener('click', () => { if (vizI > 0) { vizI--; renderViz(); } });
  resetViz();

  const who = $('#whoBox');
  const saved = localStorage.getItem('rec9b:who') || '';
  if (STUDENTS.length) {
    who.querySelector('#who').outerHTML = `<select id="who"><option value="">— ${T('аты-жөнің', 'твоё имя')} —</option>${STUDENTS.map(n => `<option>${esc(n)}</option>`).join('')}</select>`;
    if (STUDENTS.includes(saved)) $('#who').value = saved;
    $('#who').addEventListener('change', () => chooseStudent($('#who').value));
  } else {
    who.querySelector('#who').outerHTML = `<input id="who" class="txt" style="width:220px;padding:4px 8px" data-ph-kk="Тегі мен аты" data-ph-ru="Фамилия и имя" placeholder="${T('Тегі мен аты', 'Фамилия и имя')}">`;
    $('#who').value = saved;
    $('#who').addEventListener('change', () => chooseStudent($('#who').value.trim()));
  }
  chooseStudent($('#who').value.trim());
}

