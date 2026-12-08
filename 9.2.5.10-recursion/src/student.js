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


/* ======================= Мысалдардың трассировкасы ======================= */
// Әр мысал үшін трассировка функцияның өзін JS-те орындау арқылы құрылады,
// сондықтан қадамдар мен нәтижелер нақты есептеледі.
function tracer() {
  const st = [];
  const push = (d, k, kk, ru, out) => st.push({ d, k, kk, ru, out });
  return { st, push };
}
const TRACES = [
  () => { const { st, push } = tracer();
    const r = (function f(n, d) {
      if (n === 1) { push(d, 'base', 'factorial(1): n == 1 — базалық жағдай → 1 қайтарады (2–3 жолдар)', 'factorial(1): n == 1 — базовый случай → возвращает 1 (строки 2–3)'); return 1; }
      push(d, 'call', `factorial(${n}): ${n} ≠ 1 → 4-жол: ${n} * factorial(${n - 1}); factorial(${n - 1}) нәтижесін күтеді`, `factorial(${n}): ${n} ≠ 1 → строка 4: ${n} * factorial(${n - 1}); ждёт результат factorial(${n - 1})`);
      const x = f(n - 1, d + 1);
      push(d, 'ret', `factorial(${n}) = ${n} * ${x} = ${n * x} қайтарады`, `factorial(${n}) = ${n} * ${x} = ${n * x} возвращает`);
      return n * x;
    })(4, 0);
    push(0, 'out', `print экранға ${r} шығарады (6-жол)`, `print выводит ${r} (строка 6)`, String(r));
    return st; },
  () => { const { st, push } = tracer();
    (function f(n, d) {
      if (n === 0) { push(d, 'base', 'countdown(0): n == 0 — базалық жағдай. «Старт!» шығарып, тоқтайды', 'countdown(0): n == 0 — базовый случай. Выводит «Старт!» и останавливается', 'Старт!'); return; }
      push(d, 'call', `countdown(${n}): ${n} ≠ 0 → экранға ${n} шығарады да, countdown(${n - 1}) шақырады`, `countdown(${n}): ${n} ≠ 0 → выводит ${n} и вызывает countdown(${n - 1})`, String(n));
      f(n - 1, d + 1);
      push(d, 'ret', `countdown(${n}) аяқталды (шақырудан кейін орындайтын команда жоқ)`, `countdown(${n}) завершена (после вызова команд нет)`);
    })(3, 0);
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(n, d) {
      if (n === 1) { push(d, 'base', 'summa(1): n == 1 — базалық жағдай → 1 қайтарады', 'summa(1): n == 1 — базовый случай → возвращает 1'); return 1; }
      push(d, 'call', `summa(${n}): ${n} ≠ 1 → ${n} + summa(${n - 1}) есептеу үшін summa(${n - 1}) нәтижесін күтеді`, `summa(${n}): ${n} ≠ 1 → чтобы вычислить ${n} + summa(${n - 1}), ждёт результат summa(${n - 1})`);
      const x = f(n - 1, d + 1);
      push(d, 'ret', `summa(${n}) = ${n} + ${x} = ${n + x} қайтарады`, `summa(${n}) = ${n} + ${x} = ${n + x} возвращает`);
      return n + x;
    })(5, 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, String(r));
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(n, d) {
      if (n < 10) { push(d, 'base', `digit_sum(${n}): ${n} < 10 — базалық жағдай → ${n} қайтарады`, `digit_sum(${n}): ${n} < 10 — базовый случай → возвращает ${n}`); return n; }
      const last = n % 10, rest = Math.floor(n / 10);
      push(d, 'call', `digit_sum(${n}): ${n} ≥ 10 → соңғы цифр ${n} % 10 = ${last}, қалғаны ${n} // 10 = ${rest}; digit_sum(${rest}) күтеді`, `digit_sum(${n}): ${n} ≥ 10 → последняя цифра ${n} % 10 = ${last}, остаток ${n} // 10 = ${rest}; ждёт digit_sum(${rest})`);
      const x = f(rest, d + 1);
      push(d, 'ret', `digit_sum(${n}) = ${last} + ${x} = ${last + x} қайтарады`, `digit_sum(${n}) = ${last} + ${x} = ${last + x} возвращает`);
      return last + x;
    })(2026, 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, String(r));
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(a, n, d) {
      if (n === 0) { push(d, 'base', `power(${a}, 0): n == 0 — базалық жағдай → 1 қайтарады`, `power(${a}, 0): n == 0 — базовый случай → возвращает 1`); return 1; }
      push(d, 'call', `power(${a}, ${n}): ${n} ≠ 0 → ${a} * power(${a}, ${n - 1}) үшін power(${a}, ${n - 1}) күтеді`, `power(${a}, ${n}): ${n} ≠ 0 → для ${a} * power(${a}, ${n - 1}) ждёт power(${a}, ${n - 1})`);
      const x = f(a, n - 1, d + 1);
      push(d, 'ret', `power(${a}, ${n}) = ${a} · ${x} = ${a * x} қайтарады`, `power(${a}, ${n}) = ${a} · ${x} = ${a * x} возвращает`);
      return a * x;
    })(2, 5, 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, String(r));
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(a, b, d) {
      if (b === 0) { push(d, 'base', `gcd(${a}, 0): b == 0 — базалық жағдай → ${a} қайтарады`, `gcd(${a}, 0): b == 0 — базовый случай → возвращает ${a}`); return a; }
      push(d, 'call', `gcd(${a}, ${b}): ${b} ≠ 0 → ${a} % ${b} = ${a % b}, сондықтан gcd(${b}, ${a % b}) шақырады`, `gcd(${a}, ${b}): ${b} ≠ 0 → ${a} % ${b} = ${a % b}, поэтому вызывает gcd(${b}, ${a % b})`);
      const x = f(b, a % b, d + 1);
      push(d, 'ret', `gcd(${a}, ${b}) алынған ${x} мәнін өзгертпей қайтарады`, `gcd(${a}, ${b}) возвращает полученное ${x} без изменений`);
      return x;
    })(48, 18, 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, String(r));
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(s, d) {
      if (s.length <= 1) { push(d, 'base', `reverse("${s}"): ұзындығы ${s.length} ≤ 1 — базалық жағдай → "${s}" қайтарады`, `reverse("${s}"): длина ${s.length} ≤ 1 — базовый случай → возвращает "${s}"`); return s; }
      push(d, 'call', `reverse("${s}"): ұзындығы ${s.length} > 1 → reverse("${s.slice(1)}") + "${s[0]}" үшін reverse("${s.slice(1)}") күтеді`, `reverse("${s}"): длина ${s.length} > 1 → для reverse("${s.slice(1)}") + "${s[0]}" ждёт reverse("${s.slice(1)}")`);
      const x = f(s.slice(1), d + 1);
      push(d, 'ret', `reverse("${s}") = "${x}" + "${s[0]}" = "${x + s[0]}" қайтарады`, `reverse("${s}") = "${x}" + "${s[0]}" = "${x + s[0]}" возвращает`);
      return x + s[0];
    })('сабақ', 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, r);
    return st; },
  () => { const { st, push } = tracer();
    const r = (function f(n, d) {
      if (n <= 2) { push(d, 'base', `fib(${n}): n ≤ 2 — базалық жағдай → 1 қайтарады`, `fib(${n}): n ≤ 2 — базовый случай → возвращает 1`); return 1; }
      push(d, 'call', `fib(${n}): ${n} > 2 → алдымен fib(${n - 1}), сосын fib(${n - 2}) шақырады`, `fib(${n}): ${n} > 2 → сначала вызывает fib(${n - 1}), затем fib(${n - 2})`);
      const x = f(n - 1, d + 1), y = f(n - 2, d + 1);
      push(d, 'ret', `fib(${n}) = ${x} + ${y} = ${x + y} қайтарады`, `fib(${n}) = ${x} + ${y} = ${x + y} возвращает`);
      return x + y;
    })(5, 0);
    push(0, 'out', `print экранға ${r} шығарады`, `print выводит ${r}`, String(r));
    return st; }
];
const KIND = { call: ['шақыру ↓', 'вызов ↓'], base: ['базалық', 'базовый'], ret: ['қайтару ↑', 'возврат ↑'], out: ['экран', 'экран'] };
const traceState = {};

function renderTrace(i) {
  const steps = TRACES[i](), k = traceState[i] || 0;
  const box = $(`#trace-${i}`);
  const maxD = Math.max(...steps.map(s => s.d)) + 1;
  const rows = steps.slice(0, k).map((s, j) => `<tr class="tr-${s.k}${j === k - 1 ? ' now' : ''}">
      <td class="num">${j + 1}</td>
      <td><span class="kind k-${s.k}">${L(KIND[s.k][0], KIND[s.k][1])}</span></td>
      <td><div style="padding-left:${s.d * 18}px">${L(esc(s.kk), esc(s.ru))}</div></td>
      <td class="num">${s.k === 'out' ? '' : s.d + 1}</td></tr>`).join('');
  const screen = steps.slice(0, k).filter(s => s.out != null).map(s => s.out).join('\n');
  box.querySelector('tbody').innerHTML = rows || `<tr><td colspan="4" class="muted">${L('«Келесі қадам» батырмасын бас.', 'Нажми «Следующий шаг».')}</td></tr>`;
  box.querySelector('.screen').textContent = screen;
  box.querySelector('.cnt').textContent = `${k} / ${steps.length}`;
  box.querySelector('[data-tn]').disabled = k >= steps.length;
  box.querySelector('[data-tb]').disabled = k <= 0;
  box.querySelector('.depthinfo').innerHTML = L(`Шақырулар саны: ${steps.filter(s => s.k === 'call' || s.k === 'base').length} · ең үлкен тереңдік: ${maxD}`, `Число вызовов: ${steps.filter(s => s.k === 'call' || s.k === 'base').length} · наибольшая глубина: ${maxD}`);
}
function traceHtml(i) {
  return `<div class="trace" id="trace-${i}">
    <div>
      <div class="row trbtns">
        <button class="btn ghost" data-tr="${i}">${L('Басынан', 'Сначала')}</button>
        <button class="btn ghost" data-tb="${i}">◀</button>
        <button class="btn" data-tn="${i}">${L('Келесі қадам ▶', 'Следующий шаг ▶')}</button>
        <button class="btn ghost" data-ta="${i}">${L('Барлығы', 'Все шаги')}</button>
        <span class="muted cnt"></span>
      </div>
    </div>
    <div class="tw"><table class="trt"><thead><tr><th>№</th><th>${L('Не болды', 'Что произошло')}</th><th>${L('Түсіндірме (шегініс — рекурсия тереңдігі)', 'Пояснение (отступ — глубина рекурсии)')}</th><th>${L('Тереңдік', 'Глубина')}</th></tr></thead><tbody></tbody></table></div>
    <div class="row" style="align-items:flex-start;margin-top:8px"><span class="muted" style="min-width:60px">${L('Экран:', 'Экран:')}</span><pre class="screen"></pre></div>
    <div class="muted depthinfo" style="font-size:.88rem"></div>
  </div>`;
}
function bindTraces() {
  EXAMPLES.forEach((_, i) => {
    const n = TRACES[i]().length;
    $(`[data-tn="${i}"]`).addEventListener('click', () => { traceState[i] = Math.min(n, (traceState[i] || 0) + 1); renderTrace(i); });
    $(`[data-tb="${i}"]`).addEventListener('click', () => { traceState[i] = Math.max(0, (traceState[i] || 0) - 1); renderTrace(i); });
    $(`[data-tr="${i}"]`).addEventListener('click', () => { traceState[i] = 0; renderTrace(i); });
    $(`[data-ta="${i}"]`).addEventListener('click', () => { traceState[i] = n; renderTrace(i); });
    renderTrace(i);
  });
}

/* ======================= Оқушы беті: рендер ======================= */
function renderExamples() {
  $('#exList').innerHTML = EXAMPLES.map((e, i) => `
    <div class="card">
      <h3 style="margin-top:0"><span class="pill">${i + 1}</span> ${L(e.t[0], e.t[1])}</h3>
      <p class="muted" style="margin-top:0">${L(e.how[0], e.how[1])}</p>
      <div class="ex2">
        <div class="exL">
          <div class="exsticky"><div class="exstage"><span class="snum">1</span>${L('Код', 'Код')}</div>${codeBlock(e.code)}
            <details><summary class="muted" style="cursor:pointer">${L('Нәтижені көрсету', 'Показать результат')}</summary><div class="out">${esc(e.out)}</div></details>
          </div>
        </div>
        <div class="exR">
          <div class="exstage"><span class="snum">2</span>${L('Әр жол не істейді?', 'Что делает каждая строка?')}</div>
          <table class="lines">${e.lines.map(([n, kk, ru]) => `<tr><td class="ln">${n}</td><td><code>${esc(e.code.split('\n')[n - 1].trim())}</code><div>${L(kk, ru)}</div></td></tr>`).join('')}</table>
          <p style="margin:10px 0 4px"><span class="tag base">${L('базалық жағдай', 'базовый случай')}</span>${L(e.base[0], e.base[1])}</p>
          <p style="margin:4px 0 14px"><span class="tag step">${L('рекурсивті қадам', 'рекурсивный шаг')}</span>${L(e.step[0], e.step[1])}</p>
          <div class="exstage"><span class="snum">3</span>${L('Трассировка', 'Трассировка')}</div>
          ${traceHtml(i)}
        </div>
      </div>
    </div>`).join('');
  bindTraces();
}

function locked(section) { return !!state.results[section]; }
function detailOf(section) { return (state.results[section] || {}).detail || {}; }

function renderMatching() {
  const a = state.answers.matching, lk = locked('matching'), d = detailOf('matching');
  $('#mTerms').innerHTML = TERMS.map(([id, kk, ru]) => {
    const cls = lk ? (d[id] ? 'right' : 'wrong') : '';
    const right = KEYS.matching[id], def = DEFS.find(x => x[0] === right);
    return `<div class="mrow ${cls}"><b>${L(kk, ru)}</b>
      <select class="txt" data-m="${id}" ${lk ? 'disabled' : ''}>
        <option value="">—</option>${DEFS.map(([l]) => `<option ${a[id] === l ? 'selected' : ''}>${l}</option>`).join('')}
      </select>${lk ? `<span class="mark ${d[id] ? 'ok' : 'no'}">${d[id] ? '✔' : '✘'}</span>` : ''}</div>
      ${lk && !d[id] ? `<div class="fixline">${L('Дұрыс жауап:', 'Правильный ответ:')} <b>${right}</b> — ${L(def[1], def[2])}</div>` : ''}`;
  }).join('');
  $('#mDefs').innerHTML = DEFS.map(([l, kk, ru]) => `<div class="def"><span class="L">${l}</span><span>${L(kk, ru)}</span></div>`).join('');
  $$('#mTerms select').forEach(s => s.addEventListener('change', () => { a[s.dataset.m] = s.value; saveDraft(); }));
}

// Таңдау нұсқалары: тексерілген соң дұрыс жауап жасылмен, қате таңдау қызылмен белгіленеді
function optsHtml(name, opts, chosen, lk, key) {
  return `<div class="opts">${opts.map((o, j) => {
    const sel = chosen !== '' && chosen != null && Number(chosen) === j;
    const cls = lk ? (j === key ? 'correct' : sel ? 'chosen-wrong' : '') : '';
    return `<label class="${cls}"><input type="radio" name="${name}" value="${j}" ${sel ? 'checked' : ''} ${lk ? 'disabled' : ''}><span>${L(esc(o[0]), esc(o[1]))}</span>${lk && j === key ? `<span class="tag ok">${L('дұрыс жауап', 'правильный ответ')}</span>` : ''}</label>`;
  }).join('')}</div>`;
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
      ${optsHtml(e.id, e.opts, cur.choice, lk, KEYS.errors[e.id])}
      <b>${L('Түзетілген код:', 'Исправленный код:')}</b>
      <textarea class="txt" data-fix="${e.id}" spellcheck="false" ${lk ? 'disabled' : ''}>${esc(cur.fix || '')}</textarea>
      ${lk ? keyBox(L('Дұрыс түзетілген код (эталон):', 'Правильно исправленный код (эталон):'), codeBlock(KEYS.errorsFix[e.id], true)) : ''}
    </div>`;
  }).join('');
  $$('#eList input[type=radio]').forEach(r => r.addEventListener('change', () => { a[r.name] = Object.assign(a[r.name] || {}, { choice: Number(r.value) }); saveDraft(); }));
  $$('#eList textarea').forEach(t => t.addEventListener('input', () => { const id = t.dataset.fix; a[id] = Object.assign(a[id] || {}, { fix: t.value }); saveDraft(); }));
  // кодты көшіріп алуды жеңілдету: бос өріске бастапқы кодты қою
  $$('#eList textarea').forEach(t => { if (!t.value && !lk) { const e = ERRORS.find(x => x.id === t.dataset.fix); t.value = e.code; a[e.id] = Object.assign(a[e.id] || {}, { fix: e.code }); } });
}

function formSet() {
  const a = state.answers.formative;
  if (!locked('formative') && state.student) a._set = assignForm(state.student);
  return a._set || [];
}

function renderFormative() {
  const a = state.answers.formative, lk = locked('formative'), d = detailOf('formative');
  if (!state.student) { $('#fList').innerHTML = `<div class="card"><p>${L('Тапсырмалар әр оқушыға жеке беріледі. Алдымен жоғарыдан аты-жөніңді таңда.', 'Задания у каждого ученика свои. Сначала выбери своё имя вверху.')}</p></div>`; return; }
  const set = formSet();
  $('#fList').innerHTML = set.map((id, i) => {
    const t = POOL_ALL[id];
    const cls = lk ? (d[id] ? 'right' : 'wrong') : '';
    const mark = lk ? `<span class="mark ${d[id] ? 'ok' : 'no'}">${d[id] ? '✔ 1' : '✘ 0'}${t.type === 'code' ? ` <small>(${L('алдын ала', 'предварительно')})</small>` : ''}</span>` : '';
    let body = formTaskBody(t);
    if (t.type === 'code') {
      body += `<textarea class="txt code" data-fc="${id}" spellcheck="false" rows="7" ${lk ? 'disabled' : ''}>${esc(a[id] != null ? a[id] : t.sig + '\n    ')}</textarea>`;
      if (lk) body += checksHtml(a[id], t) + formKeyHtml(t);
    } else {
      body += optsHtml(id, t.opts, a[id], lk, KEYS.formative[id]);
      if (lk && t.type === 'err') body += formKeyHtml(t);
    }
    return `<div class="task ${cls}"><h4><span class="n">${i + 1}</span>${formTaskHead(t)}${mark}</h4>${body}</div>`;
  }).join('');
  $$('#fList input[type=radio]').forEach(r => r.addEventListener('change', () => { a[r.name] = Number(r.value); saveDraft(); }));
  $$('#fList textarea[data-fc]').forEach(t => {
    t.addEventListener('input', () => { a[t.dataset.fc] = t.value; saveDraft(); });
    t.addEventListener('keydown', ev => { if (ev.key === 'Tab') { ev.preventDefault(); const p = t.selectionStart; t.setRangeText('    ', p, t.selectionEnd, 'end'); a[t.dataset.fc] = t.value; saveDraft(); } });
  });
  if (!lk) saveDraft();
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
  if (section === 'formative') return formSet().filter(id => { const t = POOL_ALL[id], v = a[id]; return v == null || v === '' || (t.type === 'code' && String(v).trim() === t.sig); }).length;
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
  if (section === 'formative') formSet();
  const r = grade(section, state.answers[section], state.student);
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
          body: JSON.stringify({ app: 'rec9b', student: who, section: s, time: r.time, score: r.score, max: r.max, answers: state.answers[s] })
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
/* ---------- Теорияны қадамдарға бөлу ---------- */
const TH_TITLES = [
  ['Жеті ата', 'Семь предков'],
  ['Рекурсивті объект', 'Рекурсивный объект'],
  ['Фрактал', 'Фрактал'],
  ['Факториал', 'Факториал'],
  ['Алгоритм мен функция', 'Алгоритм и функция'],
  ['Шақырулар стегі', 'Стек вызовов'],
  ['print реті', 'Порядок print'],
  ['Базалық жағдайсыз', 'Без базового случая'],
  ['Рекурсия мен цикл', 'Рекурсия и цикл'],
  ['4 сұрақ', '4 вопроса']
];
let thI = 0, thAll = false;
function initTheory() {
  const sec = $('#p-theory');
  const cards = [...sec.querySelectorAll(':scope > .card')];
  cards.forEach((c, i) => { c.classList.add('tstep'); c.dataset.step = i; });
  const nav = document.createElement('div');
  nav.className = 'steps';
  nav.innerHTML = `<div class="steps-chips">${cards.map((c, i) => {
    const t = TH_TITLES[i] || [String(i + 1), String(i + 1)];
    return `<button type="button" class="chip-step" data-step="${i}" title="${esc(t[0])}"><b>${i + 1}</b>${L(esc(t[0]), esc(t[1]))}</button>`;
  }).join('')}</div>
  <div class="steps-meta"><div class="prog"><i id="thProg"></i></div>
  <label class="all"><input type="checkbox" id="thAll"> ${L('Барлығын бір бетте көрсету', 'Показать всё на одной странице')}</label></div>`;
  sec.insertBefore(nav, sec.firstChild);
  const bar = document.createElement('div');
  bar.className = 'stepbar';
  bar.innerHTML = `<button type="button" class="btn ghost" id="thPrev">◀ ${L('Алдыңғы', 'Назад')}</button>
    <span class="cnt" id="thCnt"></span>
    <button type="button" class="btn" id="thNext"></button>`;
  sec.appendChild(bar);
  nav.addEventListener('click', e => { const b = e.target.closest('.chip-step'); if (b) gotoStep(Number(b.dataset.step)); });
  $('#thPrev').addEventListener('click', () => gotoStep(thI - 1));
  $('#thNext').addEventListener('click', () => {
    if (thI < cards.length - 1) gotoStep(thI + 1); else showTab('examples');
  });
  $('#thAll').addEventListener('change', e => { thAll = e.target.checked; renderSteps(); });
  document.addEventListener('keydown', e => {
    if (!sec.classList.contains('on') || thAll) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (thI < cards.length - 1) gotoStep(thI + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); gotoStep(thI - 1); }
  });
  thI = Math.min(Number(localStorage.getItem('rec9b:thStep')) || 0, cards.length - 1);
  renderSteps();
}
function gotoStep(i) {
  const n = $$('#p-theory .tstep').length;
  thI = Math.max(0, Math.min(n - 1, i));
  localStorage.setItem('rec9b:thStep', thI);
  renderSteps();
  window.scrollTo({ top: 0 });
}
function renderSteps() {
  const cards = $$('#p-theory .tstep'), n = cards.length;
  cards.forEach((c, i) => c.classList.toggle('hide', !thAll && i !== thI));
  $$('#p-theory .chip-step').forEach((b, i) => {
    b.classList.toggle('on', !thAll && i === thI);
    b.classList.toggle('seen', i < thI);
  });
  $('#thProg').style.width = (thAll ? 100 : ((thI + 1) / n) * 100) + '%';
  $('#p-theory .stepbar').style.display = thAll ? 'none' : '';
  $('#thPrev').disabled = thI === 0;
  $('#thCnt').innerHTML = `${L('Бөлім', 'Раздел')} <b>${thI + 1}</b> / ${n}`;
  $('#thNext').innerHTML = thI === n - 1 ? `${L('Мысалдарға өту', 'К примерам')} ▶` : `${L('Келесі бөлім', 'Следующий раздел')} ▶`;
}

function showTab(name) {
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  $$('#studentApp section.page').forEach(s => s.classList.toggle('on', s.id === 'p-' + name));
  window.scrollTo({ top: 0 });
}

async function initStudent() {
  $$('#tabs button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
  renderExamples();
  paintStaticCode();
  initTheory();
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

