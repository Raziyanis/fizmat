/* ======================= Мұғалім беті ======================= */
const STAGES = [
  { min: 2, t: ['Ұйымдастыру кезеңі', 'Организационный момент'],
    d: ['Сәлемдесу, оқушылардың қатысуын тексеру. Оқушылар student.html файлын ашып, жоғарыдан өз аты-жөнін таңдайды. Тақтада мақал: «Жеті атасын білмеген — жетесіз». Сұрақ: «Жеті атаңды қалай санайсың? Қай жерде тоқтайсың?»', 'Приветствие, проверка присутствующих. Ученики открывают файл student.html и выбирают вверху своё имя. На доске поговорка: «Жеті атасын білмеген — жетесіз». Вопрос: «Как перечислить семь предков? Где остановиться?»'] },
  { min: 10, t: ['Өткен тақырыпты қайталау: функциялар', 'Повторение: функции'],
    d: ['Ауызша: функция дегеніміз не? Параметр мен аргументтің айырмашылығы? <code>return</code> не істейді? Жергілікті айнымалы деген не? Содан кейін экранға 6 кодты екі топпен (3 + 3) шығарып, нәтижесін болжатамыз (төменде). Соңғы код көпірге айналады: «Функция басқа функцияны шақыра алады. Ал өзін-өзі шақыра ала ма?»', 'Устно: что такое функция? Чем параметр отличается от аргумента? Что делает <code>return</code>? Что такое локальная переменная? Затем на экране 6 кодов двумя группами (3 + 3), ученики предсказывают результат (ниже). Последний код — мостик: «Функция может вызвать другую функцию. А может ли она вызвать саму себя?»'],
    code: [["def add(a, b):\n    return a + b\n\nr = add(2, 3) * add(4, 2)\nprint(r)", "30"], ["def double(x):\n    x = x * 2\n    return x\n\nn = 5\nprint(double(n), n)", "10 5"], ["def sign(x):\n    if x > 0:\n        return \"оң\"\n    return \"оң емес\"\n    print(\"Сау бол\")\n\nprint(sign(7))\nprint(sign(-3))", "оң\nоң емес"], ["def check(x):\n    if x > 10:\n        return \"үлкен\"\n\nprint(check(15))\nprint(check(3))", "үлкен\nNone"], ["def sq(x):\n    return x * x\n\ndef sum_sq(a, b):\n    return sq(a) + sq(b)\n\nprint(sum_sq(2, 3))", "13"], ["def line():\n    print(\"-----\")\n\ndef box(word):\n    line()\n    print(word)\n    line()\n\nbox(\"Рекурсия\")", "-----\nРекурсия\n-----"]] },
  { min: 3, t: ['Тақырып, оқу мақсаттары, күтілетін нәтижелер', 'Тема, цели обучения, ожидаемые результаты'],
    d: ['Оқушы бетінің 1-бөлімі. Тақырыпты оқушылардың өздері болжайды (жеті ата, «функция өзін шақыра ала ма?»). Мақсаттар мен бағалау критерийлерін бірге оқимыз.', 'Раздел 1 страницы ученика. Ученики сами предполагают тему (семь предков, «может ли функция вызвать себя?»). Вместе читаем цели и критерии оценивания.'] },
  { min: 22, t: ['Жаңа сабақты түсіндіру', 'Объяснение нового материала'],
    d: ['Презентация бойынша; оқушылар жұмыс парағына (PDF) жазып отырады. ① Анықтама: рекурсия — функцияның өзін-өзі шақыруы; базалық жағдай мен рекурсивті қадам (2 мин). ② Рекурсивті функция қалай жазылады: үлгі және 3 сұрақ (1 мин). ③ Факториалды бірге жолма-жол жазу: def → базалық жағдай → рекурсивті қадам → шақыру (5 мин). ④ Әр жол не істейді (1 мин). ⑤ factorial(4) трассировкасы, код қатар тұрады (4 мин). ⑥ 2-мысал: summa(n) функциясын оқушылар өздері жазады және трассировкалайды (4 мин). ⑦ print шақырудан бұрын/кейін: down(3), up(3) трассировкасымен (3 мин). ⑧ Базалық жағдай болмаса — RecursionError (1 мин). Рекурсивті объектілер, фрактал, стек — қосымша слайдтарда, уақыт қалса.', 'По презентации; ученики записывают в рабочий лист (PDF). ① Определение: рекурсия — вызов функцией самой себя; базовый случай и рекурсивный шаг (2 мин). ② Как пишется рекурсивная функция: шаблон и 3 вопроса (1 мин). ③ Вместе построчно пишем факториал: def → базовый случай → рекурсивный шаг → вызов (5 мин). ④ Что делает каждая строка (1 мин). ⑤ Трассировка factorial(4), код рядом (4 мин). ⑥ Пример 2: ученики сами пишут summa(n) и трассируют (4 мин). ⑦ print до/после вызова: down(3), up(3) с трассировкой (3 мин). ⑧ Без базового случая — RecursionError (1 мин). Рекурсивные объекты, фрактал, стек — в дополнительных слайдах, если останется время.'] },
  { min: 10, t: ['Түсінуді тексеру: кодты сыныппен бірге талдау', 'Проверка понимания: разбор кода всем классом'],
    d: ['Экранға кодты шығарамыз. Алдымен әр оқушы 1 минут ішінде нәтижені жұмыс парағына жазады, сосын жұпта салыстырады, содан кейін сыныппен талқылаймыз. Сұрақтар: (1) Базалық жағдай қай жолда? (2) Рекурсивті қадам қайсы? (3) mystery(5) не шығарады? (4) Неге сандар екі рет және кері ретпен шығады? (5) Функция неше рет шақырылады? (6) mystery(4) не шығарады? (7) n - 2 орнына n + 2 жазса не болады?', 'Выводим код на экран. Сначала каждый ученик за 1 минуту записывает результат в тетрадь, затем сравнивает в паре, затем обсуждаем всем классом. Вопросы: (1) В какой строке базовый случай? (2) Где рекурсивный шаг? (3) Что выведет mystery(5)? (4) Почему числа выводятся дважды и в обратном порядке? (5) Сколько раз вызывается функция? (6) Что выведет mystery(4)? (7) Что будет, если вместо n - 2 написать n + 2?'],
    code: [['def mystery(n):\n    if n <= 0:\n        return\n    print(n)\n    mystery(n - 2)\n    print(n)\n\nmystery(5)', '5\n3\n1\n1\n3\n5']],
    ans: ['Жауаптар: (1) 2–3 жолдар, n <= 0; (2) mystery(n - 2); (3) 5 3 1 1 3 5; (4) бірінші print — тереңдікке түсу кезінде, екінші print — кері қайту кезінде; (5) 4 рет: mystery(5), (3), (1), (−1); (6) 4 2 2 4; (7) аргумент өсе береді → RecursionError.', 'Ответы: (1) строки 2–3, n <= 0; (2) mystery(n - 2); (3) 5 3 1 1 3 5; (4) первый print — при спуске, второй — при возврате; (5) 4 раза: mystery(5), (3), (1), (−1); (6) 4 2 2 4; (7) аргумент растёт → RecursionError.'] },
  { min: 5, t: ['Сәйкестендіру (веб-ресурс, 4-бөлім)', 'Сопоставление (веб-ресурс, раздел 4)'],
    d: ['Оқушылар жеке орындап, жібереді. Оқушылар «Тексеру» батырмасын басып, нәтижесін бірден көреді. Мұғалім сыныпты аралап, ең көп шатастырылған терминді бірден талқылайды.', 'Ученики выполняют индивидуально и отправляют. Ученики нажимают «Проверить» и сразу видят результат. Учитель обходит класс; термин, который путают чаще всего, сразу обсуждается.'] },
  { min: 10, t: ['Қатені тап: 5 код (жеке жұмыс, 5-бөлім)', 'Найди ошибку: 5 кодов (индивидуально, раздел 5)'],
    d: ['Әр кодта бір қате. Себебін таңдау автоматты тексеріледі, түзетілген кодты мұғалім кейін teacher.html-ден оқиды. Тез аяқтағандарға: түзетілген кодты Python-да іске қосып, күтілген нәтижемен салыстыру.', 'В каждом коде одна ошибка. Выбор причины проверяется автоматически, исправленный код учитель потом читает в teacher.html. Для тех, кто закончил быстро: запустить исправленный код в Python и сравнить с ожидаемым результатом.'] },
  { min: 13, t: ['Қалыптастырушы бағалау: 10 тапсырма (6-бөлім)', 'Формативное оценивание: 10 заданий (раздел 6)'],
    d: ['Әр оқушыда жеке нұсқа: 1 таңдау, 2 «қатені анықта», 7 «код жаз». Оқушылар кодты алдымен Thonny-де жазып, тексеру шақыруымен іске қосады, содан кейін бетке көшіреді. Таңдау тапсырмалары бірден тексеріледі, код тапсырмаларына алдын ала балл қойылады; мұғалім «Нәтижелер» кестесінде кодты қарап ✔/✘ арқылы растайды. Соңғы 2–3 минутта ең көп қате кеткен тапсырма талданады.', 'У каждого ученика свой вариант: 1 выбор, 2 «найди ошибку», 7 «напиши код». Код ученики сначала пишут в Thonny, запускают с проверочным вызовом, затем копируют на страницу. Задания с выбором проверяются сразу, за код ставится предварительный балл; учитель просматривает код в таблице «Результаты» и подтверждает ✔/✘. В последние 2–3 минуты разбирается самое трудное задание.'] },
  { min: 5, t: ['Рефлексия және үй тапсырмасы', 'Рефлексия и домашнее задание'],
    d: ['Оқушылар 7-бөлімді толтырып, 8-бөлімде нәтиже файлын жүктеп, мұғалімге жібереді. Мұғалім файлдарды teacher.html-ге салып, барлық жауапты көреді. Үй тапсырмасы: (1) санның цифрларының санын табатын рекурсивті функция жазу; (2) 1-ден n-ге дейінгі жұп сандардың қосындысын рекурсия арқылы есептеу; (3)* екілік жүйеге ауыстыруды рекурсивті функция арқылы жазу.', 'Ученики заполняют раздел 7, а в разделе 8 скачивают файл с результатом и отправляют учителю. Учитель загружает файлы в teacher.html и видит все ответы. Домашнее задание: (1) написать рекурсивную функцию, считающую количество цифр числа; (2) рекурсивно вычислить сумму чётных чисел от 1 до n; (3)* написать рекурсивный перевод числа в двоичную систему.'] }
];

const tstate = { data: null, open: '', timer: null, left: 0 };
const STORE = 'rec9b:teacher:imports';

/* Оқушылардан келген нәтижелерді сақтау және қайта тексеру */
function getImports() { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } }
function setImports(o) { localStorage.setItem(STORE, JSON.stringify(o)); }
function getOvr() { try { return JSON.parse(localStorage.getItem('rec9b:ovr') || '{}') || {}; } catch (e) { return {}; } }
function setOvr(name, id, val) { const o = getOvr(); o[name] = o[name] || {}; if (val == null) delete o[name][id]; else o[name][id] = val; localStorage.setItem('rec9b:ovr', JSON.stringify(o)); }
function poolLabel(id) { const t = POOL_ALL[id]; if (!t) return id; return t.type === 'code' ? t.fn : t.type === 'err' ? T('қате ', 'ошибка ') + id : T('таңдау ', 'выбор ') + id; }

function hasAnswers(sec, a) {
  if (!a) return false;
  if (sec === 'reflection') return !!a.mood || RTEXT.some(([id]) => a[id]);
  return Object.keys(a).some(k => { const v = a[k]; if (k === '_set') return false; if (sec === 'formative' && POOL_ALL[k] && POOL_ALL[k].type === 'code') return String(v || '').trim() !== POOL_ALL[k].sig; return v !== '' && v != null && !(typeof v === 'object' && v.choice == null); });
}
function buildData() {
  const imp = getImports(), live = tstate.live || {}, results = {};
  const names = new Set(Object.keys(imp).concat(Object.keys(live)));
  names.forEach(name => {
    results[name] = {};
    SECTIONS.forEach(sec => {
      // файлмен және тікелей келген жауаптардың ішінен ең соңғысы алынады
      const cand = [];
      [[imp[name], false], [live[name], true]].forEach(([p, isLive]) => {
        if (!p) return;
        const a = (p.answers || {})[sec], time = (p.times || {})[sec];
        if (!time && !hasAnswers(sec, a)) return;
        cand.push({ a, time: time || p.exported || '', unchecked: !time, isLive });
      });
      if (!cand.length) return;
      cand.sort((x, y) => String(x.time).localeCompare(String(y.time)));
      const c = cand[cand.length - 1];
      const g = grade(sec, c.a, name);
      const auto = Object.assign({}, g.detail);
      if (sec === 'formative') {
        // мұғалімнің ✔/✘ шешімі автоматты бағадан басым
        const ov = getOvr()[name] || {};
        Object.keys(g.detail).forEach(id => { if (typeof ov[id] === 'boolean') g.detail[id] = ov[id]; });
        g.score = Object.values(g.detail).filter(Boolean).length;
      }
      results[name][sec] = { score: g.score, max: g.max, detail: g.detail, auto, set: sec === 'formative' ? Object.keys(g.detail) : null, answers: c.a || {}, time: c.time, unchecked: c.unchecked, live: c.isLive };
    });
  });
  tstate.data = { students: STUDENTS.slice(), results, max: MAX };
}

/* Тікелей байланыс: Apps Script-тен жауаптарды оқу */
function liveStatus(on, kk, ru) {
  const dot = $('#liveDot');
  dot.style.background = on === true ? 'var(--ok-soft)' : on === false ? 'var(--bad-soft)' : '#eee';
  dot.style.color = on === true ? 'var(--ok)' : on === false ? 'var(--bad)' : '#777';
  dot.innerHTML = on === true ? L('қосулы', 'подключено') : on === false ? L('қате', 'ошибка') : L('өшірулі', 'выключено');
  $('#liveMsg').innerHTML = kk ? L(kk, ru) : '';
}
// Мұғалім растаған қорытынды баллдарды Google Кестенің «Қорытынды» парағына жазу
async function saveFinalToSheet() {
  const url = localStorage.getItem('rec9b:liveUrl'), pin = sessionStorage.getItem('rec9b:livePin');
  if (!url || !pin) { toast(T('Алдымен «Тікелей байланыс» жолына сілтеме мен PIN енгізіп, «Қосу» басыңыз.', 'Сначала введите ссылку и PIN в строке «Прямая связь» и нажмите «Подключить».')); return; }
  try {
    await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ app: 'rec9b', action: 'final', pin, rows: resultTable() }) });
    toast(T('Жіберілді. Google Кестенің «Қорытынды» парағын ашып тексеріңіз.', 'Отправлено. Откройте лист «Итог» (Қорытынды) в Google Таблице.'));
  } catch (e) {
    toast(T('Жіберу мүмкін болмады: интернетті тексеріңіз.', 'Не удалось отправить: проверьте интернет.'));
  }
}
async function pollLive() {
  const url = localStorage.getItem('rec9b:liveUrl'), pin = sessionStorage.getItem('rec9b:livePin');
  if (!url || !pin || tstate.liveBusy) return;
  tstate.liveBusy = true;
  try {
    const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'action=results&pin=' + encodeURIComponent(pin), { cache: 'no-store' });
    const d = await res.json();
    if (!d.ok) { liveStatus(false, d.error === 'pin' ? 'PIN қате.' : 'Сервер қатесі: ' + esc(d.error), d.error === 'pin' ? 'Неверный PIN.' : 'Ошибка сервера: ' + esc(d.error)); return; }
    tstate.live = d.students || {};
    const t = new Date().toLocaleTimeString();
    liveStatus(true, `Соңғы жаңарту: ${t}. Тікелей жауап берген оқушылар: ${Object.keys(tstate.live).length}. <a href="${esc(d.sheetUrl || '#')}" target="_blank" rel="noopener">Google Кесте</a>`,
      `Последнее обновление: ${t}. Ответили напрямую: ${Object.keys(tstate.live).length}. <a href="${esc(d.sheetUrl || '#')}" target="_blank" rel="noopener">Google Таблица</a>`);
    buildData(); renderTeacher();
  } catch (e) {
    liveStatus(false, 'Серверге қосылу мүмкін болмады: сілтемені және интернетті тексеріңіз.', 'Не удалось подключиться к серверу: проверьте ссылку и интернет.');
  } finally { tstate.liveBusy = false; }
}
function addPayloads(list) {
  const imp = getImports(); let ok = 0, bad = 0;
  list.forEach(p => {
    if (!p || p.app !== 'rec9b' || !p.student) { bad++; return; }
    const old = imp[p.student];
    if (!old || String(old.exported) <= String(p.exported)) imp[p.student] = p;
    ok++;
  });
  setImports(imp); buildData(); renderTeacher();
  toast(T(`Қосылды: ${ok}`, `Добавлено: ${ok}`) + (bad ? T(` · танылмады: ${bad}`, ` · не распознано: ${bad}`) : ''));
}
function decodeCode(c) { return JSON.parse(decodeURIComponent(escape(atob(c.replace(/^REC9B:/, '').replace(/\s+/g, ''))))); }
async function readFiles(files) {
  const list = [];
  for (const f of files) {
    try {
      const txt = (await f.text()).trim();
      list.push(txt.startsWith('REC9B:') ? decodeCode(txt) : JSON.parse(txt));
    } catch (e) { list.push(null); }
  }
  addPayloads(list);
}
function saveFile(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
}
function resultTable() {
  const { students, results } = tstate.data;
  const names = students.slice(); Object.keys(results).forEach(n => { if (!names.includes(n)) names.push(n); });
  const head = ['№', T('Аты-жөні', 'Фамилия, имя'), T('Сәйкестендіру', 'Сопоставление') + ' /6', T('Қатені тап', 'Найди ошибку') + ' /5', T('ҚБ', 'ФО') + ' /10', T('Барлығы', 'Итого') + ' /21']
    .concat(Array.from({ length: 10 }, (_, i) => T('ҚБ №', 'ФО №') + (i + 1)), [T('ҚБ нұсқасы', 'Вариант ФО')], [T('Рефлексия', 'Рефлексия')], RTEXT.map(r => T(r[1], r[2])));
  const moodTxt = v => { const m = MOODS.find(x => x[0] === v); return m ? T(m[2], m[3]) : ''; };
  const rows = names.map((n, i) => {
    const r = results[n] || {}, sc = s => r[s] ? r[s].score : '';
    const tot = ['matching', 'errors', 'formative'].some(s => r[s]) ? ['matching', 'errors', 'formative'].reduce((a, s) => a + (r[s] ? r[s].score : 0), 0) : '';
    const ra = r.reflection ? r.reflection.answers : {};
    return [i + 1, n, sc('matching'), sc('errors'), sc('formative'), tot]
      .concat(Array.from({ length: 10 }, (_, i) => r.formative && r.formative.set[i] ? (r.formative.detail[r.formative.set[i]] ? 1 : 0) : ''), [r.formative ? r.formative.set.map(poolLabel).join(', ') : ''], [moodTxt(ra.mood)], RTEXT.map(([id]) => ra[id] || ''));
  });
  return [head].concat(rows);
}
function downloadCsv() {
  const csv = '\ufeff' + resultTable().map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  saveFile(new Blob([csv], { type: 'text/csv;charset=utf-8' }), '9B_Recursion_results.csv');
}

function scClass(s, m) { if (s == null) return 'none'; const p = s / m; return p >= .8 ? 'hi' : p >= .5 ? 'mid' : 'lo'; }
function scCell(r, m) { return r ? `<span class="sc ${scClass(r.score, m)}">${r.score}/${m}</span>` : `<span class="sc none">—</span>`; }
function fmtTime(iso) { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function moodEmoji(v) { const m = MOODS.find(x => x[0] === v); return m ? m[1] : ''; }

function renderTeacher() {
  const { students, results, max } = tstate.data;
  $('#updated').textContent = T('Жүктелген оқушылар: ', 'Загружено учеников: ') + Object.keys(results).length;
  const names = students.slice();
  Object.keys(results).forEach(n => { if (!names.includes(n)) names.push(n); });
  const totMax = max.matching + max.errors + max.formative;

  // KPI
  const cnt = s => names.filter(n => results[n] && results[n][s]).length;
  const fScores = names.map(n => results[n] && results[n].formative).filter(Boolean).map(r => r.score);
  const avg = fScores.length ? (fScores.reduce((a, b) => a + b, 0) / fScores.length).toFixed(1) : '—';
  $('#kpis').innerHTML = [
    [cnt('matching') + '/' + names.length, L('Сәйкестендіру жіберді', 'Отправили сопоставление')],
    [cnt('errors') + '/' + names.length, L('Қатені тап жіберді', 'Отправили «Найди ошибку»')],
    [cnt('formative') + '/' + names.length, L('ҚБ жіберді', 'Отправили ФО')],
    [avg + (fScores.length ? ' / 10' : ''), L('ҚБ орташа балы', 'Средний балл ФО')],
    [cnt('reflection') + '/' + names.length, L('Рефлексия жіберді', 'Отправили рефлексию')]
  ].map(([v, l]) => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('');

  // Кесте
  let html = `<tr><th>#</th><th>${L('Аты-жөні', 'Фамилия, имя')}</th><th>${L('Сәйкестендіру', 'Сопоставление')}</th><th>${L('Қатені тап', 'Найди ошибку')}</th><th>${L('ҚБ', 'ФО')}</th><th>${L('Барлығы', 'Итого')}</th><th>${L('Рефлексия', 'Рефлексия')}</th><th>${L('Соңғы әрекет', 'Последнее действие')}</th></tr>`;
  names.forEach((n, i) => {
    const r = results[n] || {};
    const tot = ['matching', 'errors', 'formative'].reduce((a, s) => a + (r[s] ? r[s].score : 0), 0);
    const any = SECTIONS.some(s => r[s]);
    const last = SECTIONS.map(s => r[s] && r[s].time).filter(Boolean).sort().pop();
    const open = tstate.open === n;
    html += `<tr class="st ${open ? 'open' : ''}" data-name="${esc(n)}"><td>${i + 1}</td><td><b>${esc(n)}</b></td><td>${scCell(r.matching, max.matching)}</td><td>${scCell(r.errors, max.errors)}</td><td>${scCell(r.formative, max.formative)}</td><td>${any ? `<b>${tot}</b>/${totMax}` : '<span class="muted">—</span>'}</td><td style="font-size:1.3rem">${r.reflection ? moodEmoji(r.reflection.answers.mood) : ''}</td><td class="muted">${fmtTime(last)}</td></tr>`;
    if (open) html += `<tr><td colspan="8" class="detail">${detailHtml(n, r)}</td></tr>`;
  });
  $('#resTable').innerHTML = html;
  $$('#resTable tr.st').forEach(tr => tr.addEventListener('click', () => { tstate.open = tstate.open === tr.dataset.name ? '' : tr.dataset.name; renderTeacher(); }));
  $$('#resTable [data-key]').forEach(b => b.addEventListener('click', ev => {
    ev.stopPropagation();
    const box = b.closest('.ftask').querySelector('.fkey'); box.classList.toggle('hidden');
    b.classList.toggle('on', !box.classList.contains('hidden'));
  }));
  $$('#resTable [data-allkeys]').forEach(b => b.addEventListener('click', ev => {
    ev.stopPropagation();
    const boxes = $$('#resTable .fkey'), show = boxes.some(x => x.classList.contains('hidden'));
    boxes.forEach(x => x.classList.toggle('hidden', !show)); $$('#resTable [data-key]').forEach(x => x.classList.toggle('on', show));
  }));
  $$('#resTable [data-ovr]').forEach(b => b.addEventListener('click', ev => {
    ev.stopPropagation();
    const [name, id, v] = JSON.parse(b.dataset.ovr); setOvr(name, id, v); buildData(); renderTeacher();
  }));
  $$('#resTable [data-del]').forEach(b => b.addEventListener('click', ev => {
    ev.stopPropagation();
    const name = b.dataset.del;
    if (!confirm(T(`${name}: нәтижесін өшіру керек пе?`, `${name}: удалить результат?`))) return;
    const imp = getImports(); delete imp[name]; setImports(imp); buildData(); renderTeacher();
  }));

  // Статистика
  const sub = names.map(n => results[n] && results[n].formative).filter(Boolean);
  $('#fStats').innerHTML = sub.length ? Object.keys(POOL_ALL).filter(id => sub.some(r => id in r.detail)).map(id => {
    const got = sub.filter(r => id in r.detail), ok = got.filter(r => r.detail[id]).length, p = Math.round(ok / got.length * 100);
    return `<div class="bar" style="grid-template-columns:150px 1fr 90px"><b style="font-size:.82rem">${esc(poolLabel(id))}</b><div class="track"><div class="fill" style="width:${p}%;background:${p >= 80 ? 'var(--ok)' : p >= 50 ? '#d9a400' : 'var(--bad)'}"></div></div><span>${ok}/${got.length} · ${p}%</span></div>`;
  }).join('') : `<p class="muted">${L('Әзірге жауап жоқ.', 'Пока ответов нет.')}</p>`;
  const eSub = names.map(n => results[n] && results[n].errors).filter(Boolean);
  const mSub = names.map(n => results[n] && results[n].matching).filter(Boolean);
  const bar = (label, ok, all) => { const p = all ? Math.round(ok / all * 100) : 0; return `<div class="bar"><b>${label}</b><div class="track"><div class="fill" style="width:${p}%;background:${p >= 80 ? 'var(--ok)' : p >= 50 ? '#d9a400' : 'var(--bad)'}"></div></div><span>${ok}/${all} · ${p}%</span></div>`; };
  $('#eStats').innerHTML = (eSub.length ? ERRORS.map((e, i) => bar(T('Код ', 'Код ') + (i + 1), eSub.filter(r => r.detail[e.id]).length, eSub.length)).join('') : '') +
    (mSub.length ? '<hr style="border:0;border-top:1px solid var(--line)">' + TERMS.map(([id, kk, ru]) => `<div class="bar" style="grid-template-columns:150px 1fr 70px"><b style="font-size:.82rem">${L(kk, ru)}</b><div class="track"><div class="fill" style="width:${Math.round(mSub.filter(r => r.detail[id]).length / mSub.length * 100)}%"></div></div><span>${mSub.filter(r => r.detail[id]).length}/${mSub.length}</span></div>`).join('') : '') ||
    `<p class="muted">${L('Әзірге жауап жоқ.', 'Пока ответов нет.')}</p>`;

  // Рефлексия
  const refl = names.filter(n => results[n] && results[n].reflection);
  if (!refl.length) { $('#rStats').innerHTML = `<p class="muted">${L('Әзірге жауап жоқ.', 'Пока ответов нет.')}</p>`; }
  else {
    const moodCnt = MOODS.map(([v, e, kk, ru]) => `<span style="margin-right:18px;font-size:1.05rem">${e} <b>${refl.filter(n => results[n].reflection.answers.mood === v).length}</b> <span class="muted" style="font-size:.85rem">${L(kk, ru)}</span></span>`).join('');
    const canCnt = CANS.map(([id, kk, ru]) => bar('', refl.filter(n => results[n].reflection.answers[id]).length, refl.length).replace('<b></b>', `<b style="font-size:.8rem;font-weight:400">${L(kk, ru)}</b>`).replace('grid-template-columns', 'x')).join('');
    $('#rStats').innerHTML = `<div style="margin-bottom:12px">${moodCnt}</div>
      <div class="stats" style="margin-bottom:12px">${CANS.map(([id, kk, ru]) => { const ok = refl.filter(n => results[n].reflection.answers[id]).length, p = Math.round(ok / refl.length * 100); return `<div class="bar" style="grid-template-columns:minmax(200px,1.4fr) 1fr 60px"><span style="font-size:.85rem">${L(kk, ru)}</span><div class="track"><div class="fill" style="width:${p}%"></div></div><span>${ok}/${refl.length}</span></div>`; }).join('')}</div>
      <table class="t"><tr><th>${L('Оқушы', 'Ученик')}</th>${RTEXT.map(([id, kk, ru]) => `<th>${L(kk, ru)}</th>`).join('')}</tr>
      ${refl.map(n => { const a = results[n].reflection.answers; return `<tr><td>${moodEmoji(a.mood)} ${esc(n)}</td>${RTEXT.map(([id]) => `<td>${esc(a[id] || '')}</td>`).join('')}</tr>`; }).join('')}</table>`;
    void canCnt;
  }
}

function detailHtml(name, r) {
  const yn = ok => ok ? '<span class="y">✔</span>' : '<span class="x">✘</span>';
  const resetBtn = sec => (r[sec] && r[sec].unchecked) ? `<span class="muted" style="font-size:.82rem">${L('Оқушы бұл бөлімді «Тексеру» батырмасымен аяқтамаған.', 'Ученик не завершил этот раздел кнопкой «Проверить».')}</span>` : '';
  const none = `<p class="muted">${L('Жіберілмеген', 'Не отправлено')}</p>`;
  let m = none, e = none, f = none, rf = none;
  if (r.matching) {
    m = TERMS.map(([id, kk, ru]) => `<div class="ans">${yn(r.matching.detail[id])} ${L(kk, ru)} → <b>${esc(r.matching.answers[id] || '—')}</b></div>`).join('') + `<p>${resetBtn('matching')}</p>`;
  }
  if (r.errors) {
    e = ERRORS.map((er, i) => { const a = r.errors.answers[er.id] || {}; const ch = a.choice != null && a.choice !== '' ? er.opts[a.choice] : null;
      return `<div class="ans">${yn(r.errors.detail[er.id])} <b>${L('Код', 'Код')} ${i + 1}:</b> ${ch ? L(esc(ch[0]), esc(ch[1])) : '—'}<pre>${esc(a.fix || '')}</pre></div>`; }).join('') + `<p>${resetBtn('errors')}</p>`;
  }
  if (r.formative) {
    f = `<p class="muted" style="font-size:.85rem">${L('Төменде — толық тапсырмалар.', 'Полные задания — ниже.')}</p>` +
      r.formative.set.map((id, i) => `<div class="ans">${yn(r.formative.detail[id])} <b>№${i + 1}</b> ${esc(poolLabel(id))}</div>`).join('') + `<p>${resetBtn('formative')}</p>`;
  }
  if (r.reflection) {
    const a = r.reflection.answers;
    rf = `<div class="ans" style="font-size:1.4rem">${moodEmoji(a.mood)}</div>` +
      CANS.map(([id, kk, ru]) => `<div class="ans">${a[id] ? '☑' : '☐'} ${L(kk, ru)}</div>`).join('') +
      RTEXT.map(([id, kk, ru]) => `<div class="ans"><b>${L(kk, ru)}</b><br>${esc(a[id] || '—')}</div>`).join('') + `<p>${resetBtn('reflection')}</p>`;
  }
  return `<p><button class="btn ghost" style="padding:2px 10px;font-size:.8rem;border-color:var(--bad);color:var(--bad)" data-del="${esc(name)}">${L('Бұл оқушының нәтижесін өшіру', 'Удалить результат этого ученика')}</button></p><div class="dgrid">
    <div><h4>${L('Сәйкестендіру', 'Сопоставление')}</h4>${m}</div>
    <div><h4>${L('Қатені тап', 'Найди ошибку')}</h4>${e}</div>
    <div><h4>${L('ҚБ', 'ФО')}</h4>${f}</div>
    <div><h4>${L('Рефлексия', 'Рефлексия')}</h4>${rf}</div></div>${r.formative ? formDetailHtml(name, r.formative) : ''}`;
}

// Оқушының қалыптастырушы тапсырмалары: мәтін, оқушы жауабы, «Дұрыс жауап» батырмасы, ✔/✘ растау
function formDetailHtml(name, fr) {
  const ov = getOvr()[name] || {};
  const tasks = fr.set.map((id, i) => {
    const t = POOL_ALL[id], a = fr.answers[id], ok = fr.detail[id];
    let ans;
    if (t.type === 'code') ans = `<pre class="ans">${esc(a == null ? '—' : a)}</pre>${checksHtml(a, t)}`;
    else ans = `<div class="opts">${t.opts.map((o, j) => { const sel = a !== '' && a != null && Number(a) === j; return sel ? `<label class="${ok ? 'correct' : 'chosen-wrong'}"><input type="radio" checked disabled><span>${L(esc(o[0]), esc(o[1]))}</span></label>` : ''; }).join('') || `<p class="muted">${L('жауап жоқ', 'нет ответа')}</p>`}</div>`;
    const auto = fr.auto[id], hasOv = typeof ov[id] === 'boolean';
    const ovBtns = `<button class="btn ghost ${hasOv && ov[id] ? 'on' : ''}" data-ovr="${esc(JSON.stringify([name, id, true]))}">✔ 1</button><button class="btn ghost ${hasOv && !ov[id] ? 'on' : ''}" data-ovr="${esc(JSON.stringify([name, id, false]))}">✘ 0</button>${hasOv ? `<button class="btn ghost" data-ovr="${esc(JSON.stringify([name, id, null]))}">${L('автоматқа қайтару', 'вернуть авто')}</button>` : ''}`;
    const status = t.type === 'code' ? (hasOv ? `<span class="muted" style="font-size:.8rem">${L('мұғалім растады', 'подтвердил учитель')}</span>` : `<span style="font-size:.8rem;color:var(--warm)">${L('алдын ала (авто: ', 'предварительно (авто: ')}${auto ? '✔' : '✘'})</span>`) : '';
    return `<div class="ftask ${ok ? 'right' : 'wrong'}">
      <h5><span class="n" style="background:var(--ink);color:#fff;border-radius:6px;padding:0 7px">${i + 1}</span>${formTaskHead(t)}<span class="mark ${ok ? 'ok' : 'no'}" style="margin-left:auto">${ok ? '✔ 1' : '✘ 0'}</span></h5>
      ${formTaskBody(t)}
      <div><b style="font-size:.85rem">${L('Оқушы жауабы:', 'Ответ ученика:')}</b>${ans}</div>
      <div class="ctl"><button class="btn ghost" data-key>${L('Дұрыс жауап', 'Правильный ответ')}</button>${ovBtns}${status}</div>
      <div class="fkey hidden">${formKeyHtml(t)}</div>
    </div>`;
  }).join('');
  return `<div style="margin-top:14px"><h4 style="display:flex;gap:10px;align-items:center">${L('Қалыптастырушы бағалау: оқушының тапсырмалары', 'Формативное оценивание: задания ученика')} <button class="btn ghost" style="padding:2px 10px;font-size:.8rem" data-allkeys>${L('Барлық дұрыс жауапты ашу/жабу', 'Показать/скрыть все ответы')}</button></h4>
    <p class="muted" style="font-size:.85rem">${L('Код тапсырмаларының балы — алдын ала (құрылымы ғана тексерілген). Кодты оқып, ✔ 1 немесе ✘ 0 батырмасымен растаңыз; шешім осы браузерде сақталады және CSV-ге кіреді.', 'Балл за задания с кодом предварительный (проверена только структура). Прочитайте код и подтвердите кнопкой ✔ 1 или ✘ 0; решение сохраняется в этом браузере и попадает в CSV.')}</p>${tasks}</div>`;
}

function renderKeys(k) {
  $('#keysBox').classList.remove('muted');
  const pool = (type, title) => `<h4>${title}</h4>` + POOL[type].map(t => `<div class="ftask"><h5><code>${esc(poolLabel(t.id))}</code> ${formTaskHead(t)}</h5>${formTaskBody(t)}${type === 'code' ? '' : `<div class="opts">${t.opts.map((o, j) => j === k.formative[t.id] ? `<label class="correct"><span>${L(esc(o[0]), esc(o[1]))}</span></label>` : '').join('')}</div>`}${type === 'mcq' ? '' : formKeyHtml(t)}</div>`).join('');
  $('#keysBox').innerHTML = `
    <h3 style="margin-top:0">${L('Сәйкестендіру', 'Сопоставление')}</h3>
    <table class="t">${TERMS.map(([id, kk, ru]) => { const l = k.matching[id]; const d = DEFS.find(x => x[0] === l); return `<tr><td>${L(kk, ru)}</td><td><b>${l}</b></td><td>${L(d[1], d[2])}</td></tr>`; }).join('')}</table>
    <h3>${L('Қатені тап', 'Найди ошибку')}</h3>
    ${ERRORS.map((e, i) => { const o = e.opts[k.errors[e.id]]; return `<div class="ftask"><h5>${L('Код', 'Код')} ${i + 1}</h5><p style="margin:0">${L(esc(o[0]), esc(o[1]))}</p>${keyBox(L('Түзетілген код:', 'Исправленный код:'), codeBlock(k.errorsFix[e.id], true))}</div>`; }).join('')}
    <h3>${L('Қалыптастырушы бағалау: тапсырмалар қоры', 'Формативное оценивание: банк заданий')}</h3>
    <p class="muted">${L('Әр оқушы аты-жөніне қарай тұрақты жеке нұсқа алады: 1 таңдау (4 нұсқадан), 2 қатені анықтау (6 нұсқадан), 7 код жазу (14 нұсқадан). Нақты оқушының тапсырмаларын «Нәтижелер» кестесінде оның атын басып көруге болады.', 'Каждый ученик по своему имени получает постоянный индивидуальный вариант: 1 выбор (из 4), 2 на поиск ошибки (из 6), 7 на написание кода (из 14). Задания конкретного ученика видны в таблице «Результаты» по щелчку на имени.')}</p>
    ${pool('mcq', L('Таңдау', 'Выбор'))}${pool('err', L('Қатені анықта', 'Определи ошибку'))}${pool('code', L('Код жаз', 'Напиши код'))}`;
}

function renderStages() {
  let t = 0;
  $('#stages').innerHTML = STAGES.map((s, i) => {
    const from = t; t += s.min;
    return `<div class="stage"><div class="min"><a href="#" data-timer="${s.min}">${s.min} ${T('мин', 'мин')}</a><small>${from}–${t}</small></div>
      <div><h4>${i + 1}. ${L(s.t[0], s.t[1])}</h4><p>${L(s.d[0], s.d[1])}</p>
      ${(s.code || []).map(([c, o]) => `<div class="grid2">${codeBlock(c)}<div><span class="muted">${L('Нәтиже:', 'Результат:')}</span><div class="out">${esc(o)}</div></div></div>`).join('')}
      ${s.ans ? `<div class="key">${L(s.ans[0], s.ans[1])}</div>` : ''}</div></div>`;
  }).join('');
  $$('[data-timer]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); startTimer(Number(a.dataset.timer) * 60); }));
}
function startTimer(sec) {
  clearInterval(tstate.timer); tstate.left = sec;
  const tick = () => { const m = Math.floor(Math.abs(tstate.left) / 60), s = Math.abs(tstate.left) % 60;
    $('#timer').textContent = (tstate.left < 0 ? '−' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    $('#timer').style.color = tstate.left < 0 ? 'var(--bad)' : tstate.left < 60 ? 'var(--warm)' : ''; tstate.left--; };
  tick(); tstate.timer = setInterval(tick, 1000);
}

function initTeacher() {
  $$('#ttabs button').forEach(b => b.addEventListener('click', () => {
    $$('#ttabs button').forEach(x => x.classList.toggle('on', x === b));
    $$('#teacherApp section.page').forEach(s => s.classList.toggle('on', s.id === 't-' + b.dataset.ttab));
  }));
  renderStages();
  $('#timerBtn').addEventListener('click', () => startTimer(80 * 60));
  renderKeys(KEYS);
  buildData(); renderTeacher();
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => readFiles(Array.from(e.dataTransfer.files)));
  $('#files').addEventListener('change', e => { readFiles(Array.from(e.target.files)); e.target.value = ''; });
  $('#pasteBtn').addEventListener('click', () => {
    const codes = $('#paste').value.match(/REC9B:[A-Za-z0-9+/=\s]+/g) || [];
    const list = codes.map(c => { try { return decodeCode(c); } catch (e) { return null; } });
    if (!list.length) { toast(T('Код табылмады', 'Код не найден')); return; }
    addPayloads(list); $('#paste').value = '';
  });
  $('#csvBtn').addEventListener('click', downloadCsv);
  $('#liveUrl').value = localStorage.getItem('rec9b:liveUrl') || SERVER_URL || '';
  $('#livePin').value = sessionStorage.getItem('rec9b:livePin') || '';
  $('#liveBtn').addEventListener('click', () => {
    const url = $('#liveUrl').value.trim(), pin = $('#livePin').value.trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { liveStatus(false, 'Сілтеме https://script.google.com/... деп басталуы керек.', 'Ссылка должна начинаться с https://script.google.com/...'); return; }
    localStorage.setItem('rec9b:liveUrl', url); sessionStorage.setItem('rec9b:livePin', pin);
    pollLive();
  });
  $('#liveSave').addEventListener('click', saveFinalToSheet);
  $('#liveOff').addEventListener('click', () => { sessionStorage.removeItem('rec9b:livePin'); tstate.live = {}; liveStatus(null); buildData(); renderTeacher(); });
  $('#livePin').addEventListener('keydown', e => { if (e.key === 'Enter') $('#liveBtn').click(); });
  setInterval(() => { if (!document.hidden) pollLive(); }, 10000);
  pollLive();
  $('#clearBtn').addEventListener('click', () => {
    if (!confirm(T('Барлық жүктелген нәтижелерді өшіру керек пе?', 'Удалить все загруженные результаты?'))) return;
    setImports({}); buildData(); renderTeacher();
  });
  paintStaticCode();
}
