// Жұмыс парақтарын (PDF) құрастырады. Тапсырмалар student.html ішіндегі деректерден алынады,
// сондықтан PDF пен веб-бет әрқашан бірдей.
//
//   node tools/make_worksheet.js <student.html> <шығыс қалта>
//
// Шығады:
//   Zhumys-paragy_9B.pdf — бүкіл сыныпқа ортақ: сабақ тапсырмалары + сәйкестендіру + қатені тап + рефлексия
//   KB_9B_jeke.pdf       — қалыптастырушы бағалау: әр оқушыға өз нұсқасы (аты-жөнімен), әрқайсысы жаңа беттен
//   KB_9B_kilt.pdf       — мұғалімге: әр оқушының нұсқасы бойынша жауап кілті
// Оқушылар тізімі жоқ болса (STUDENTS бос), ҚБ бір «үлгі нұсқамен» шығады.
const path = require('path');
const { chromium } = require('playwright');

const [studentHtml, outDir] = process.argv.slice(2);
if (!studentHtml || !outDir) { console.error('usage: node make_worksheet.js student.html outdir'); process.exit(1); }
const WS = 'file://' + path.resolve(__dirname, 'worksheet.html');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LET = ['A', 'B', 'C', 'D'];

const EXTRA_CSS = `
  .opt { margin: .6mm 0 .6mm 2mm; } .opt b { display: inline-block; width: 6mm; height: 6mm; border: 1px solid #1c2230; border-radius: 50%; text-align: center; line-height: 5.6mm; font-size: 9pt; margin-right: 2mm; }
  .task { border: 1px solid #d5dce6; border-radius: 2mm; padding: 2mm 3mm; margin: 2.5mm 0; break-inside: avoid; }
  .task h3 { font-size: 11pt; margin: 0 0 1mm; } .task h3 .n { display: inline-block; min-width: 6mm; height: 6mm; border-radius: 1.5mm; background: #1c2230; color: #fff; text-align: center; font-size: 9pt; line-height: 6mm; margin-right: 2mm; }
  .tests { font: 9.5pt "JetBrains Mono", monospace; color: #2c5b8c; margin: 1mm 0; }
  .mbox { display: inline-block; width: 11mm; height: 8mm; border: 1.5px solid #1c2230; border-radius: 1.5mm; vertical-align: middle; }
  .pb { break-before: page; }
  .task .writebox .l { height: 8mm; line-height: 8mm; }
  .codegrid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 3mm; break-before: page; }
  .codegrid .task { margin: 0 0 2mm; font-size: 9pt; line-height: 1.3; } .codegrid .task h3 { font-size: 9.8pt; } .codegrid .writebox .l { height: 5.6mm; line-height: 5.6mm; } .codegrid .task p, .codegrid .tests { margin: .3mm 0; } .codegrid .tests { font-size: 8.5pt; } .codegrid .writebox .l { font-size: 9.5pt; }
  .task { margin: 2mm 0; padding: 1.5mm 3mm; }
  .crit td, .crit th { font-size: 8.5pt; padding: .6mm 1.5mm; }
  .keyline { font: 9.5pt "JetBrains Mono", monospace; }
  pre.key { background: #eef8f1; border-color: #b7dcc4; }
`;

function matchingSec(d, no) {
  return `<div class="sec keep"><h2>${no}. Сәйкестендіру <span class="min">5 мин</span></h2>
  <p>Әр терминнің жанындағы шаршыға сәйкес анықтаманың әрпін жаз. Әр әріп бір рет қолданылады. <b>6 балл.</b></p>
  <div class="grid2">
    <table>${d.TERMS.map(([id, kk], i) => `<tr><td class="num">${i + 1}</td><td style="vertical-align:middle">${esc(kk)}</td><td style="width:16mm;text-align:center"><span class="mbox"></span></td></tr>`).join('')}</table>
    <table>${d.DEFS.map(([l, kk]) => `<tr><td class="num"><b>${l}</b></td><td style="font-size:9.5pt">${esc(kk)}</td></tr>`).join('')}</table>
  </div></div>`;
}

function errorsSec(d, no) {
  return `<div class="sec"><h2>${no}. Кодтағы қатені тап <span class="min">10 мин</span></h2>
  <p>Әр кодта бір қате бар. Қатенің себебін <b>дөңгелекте</b> (1 балл) және түзетілген жолды жаз.</p>
  ${d.ERRORS.map((e, i) => `<div class="task"><h3><span class="n">${i + 1}</span>Код ${i + 1} <span class="hint" style="font-weight:400">· күтілген нәтиже: <code>${esc(e.expect)}</code></span></h3>
    <div class="grid2" style="grid-template-columns:44% 1fr"><pre>${esc(e.code)}</pre>
    <div>${e.opts.map((o, j) => `<div class="opt"><b>${LET[j]}</b>${esc(o[0])}</div>`).join('')}</div></div>
    <p class="hint" style="margin-top:1.5mm">Түзетілген жол:</p><div class="line"></div></div>`).join('')}
  </div>`;
}

function formHead(name, title) {
  return `<div class="head"><div><h1>${title}</h1><div class="hint">Рекурсия · Информатика және ЖИ · 9-сынып</div></div>
    <div class="fields">Аты-жөні: ${name ? `<b style="display:inline-block;min-width:62mm;border-bottom:1px solid #1c2230">${esc(name)}</b>` : '<span></span>'}<br>Күні: <span class="s"></span> Балл: <span class="s"></span> / 10</div></div>`;
}

const CRIT = `<table class="crit" style="margin:1mm 0 1.5mm"><tr><th>Бағалау критерийі</th><th>Дескриптор</th><th style="width:11mm">Балл</th></tr>
  <tr><td>Рекурсивті функция ұғымын біледі</td><td>анықтама мен қасиетті таңдайды (1)</td><td>1</td></tr>
  <tr><td>Рекурсивті кодтағы қатені анықтайды</td><td>қатенің себебін таңдайды (2–3)</td><td>2</td></tr>
  <tr><td>Рекурсивті функция жазады</td><td>базалық жағдай; өзін базалық жағдайға жақын аргументпен шақырады; нәтижені қайтарады/шығарады; цикл жоқ (4–10, әрқайсысы 1)</td><td>7</td></tr></table>`;

function formTask(t, i) {
  const n = `<span class="n">${i + 1}</span>`;
  if (t.type === 'mcq') return `<div class="task"><h3>${n}${esc(t.q[0])}</h3><p class="hint">Дұрыс жауапты дөңгелекте.</p>${t.opts.map((o, j) => `<div class="opt"><b>${LET[j]}</b>${esc(o[0])}</div>`).join('')}</div>`;
  if (t.type === 'err') return `<div class="task"><h3>${n}Кодтағы қатені анықта <span class="hint" style="font-weight:400">· күтілген нәтиже: <code>${esc(t.expect)}</code></span></h3>
    <div class="grid2" style="grid-template-columns:44% 1fr"><pre>${esc(t.code)}</pre><div><p class="hint" style="margin:0">Қатенің себебін дөңгелекте:</p>${t.opts.map((o, j) => `<div class="opt"><b>${LET[j]}</b>${esc(o[0])}</div>`).join('')}</div></div></div>`;
  return `<div class="task"><h3>${n}Рекурсивті функция жаз: <code>${esc(t.fn)}</code></h3>
    <p style="margin:0">${esc(t.task[0])}</p>
    ${t.hint ? `<p class="hint" style="margin:.5mm 0">Кеңес: ${esc(t.hint[0])}</p>` : ''}
    <div class="tests">Тексеру: ${t.tests.map(([c, o]) => `${esc(c)} → ${esc(o).replace(/\n/g, ' ↵ ')}`).join('   ·   ')}</div>
    <div class="writebox"><div class="l" style="color:#1c2230">${esc(t.sig)}</div><div class="l"></div><div class="l"></div><div class="l"></div><div class="l"></div></div></div>`;
}

function formStudent(name, set, POOL_ALL, first) {
  return `<div class="${first ? '' : 'pb'}">${formHead(name, 'Қалыптастырушы бағалау: 10 тапсырма')}
    <p class="hint">1 — таңдау; 2–3 — кодтағы қатені анықта; 4–10 — рекурсивті функция жаз (әр тапсырма — 1 балл). Нұсқа: ${set.join(', ')}</p>${CRIT}
    ${set.slice(0, 3).map((id, i) => formTask(POOL_ALL[id], i)).join('')}
    <p class="hint" style="margin:2mm 0 0"><b>4–10 тапсырмалар (келесі бетте).</b> Рекурсивті функция жаз. Цикл (for, while) қолданба — тек рекурсия. Әр тапсырма — 1 балл. Жазып болған соң кодты Thonny-де «Тексеру» жолымен іске қосып көр.</p>
    <div class="codegrid">${set.slice(3).map((id, i) => formTask(POOL_ALL[id], i + 3)).join('')}</div></div>`;
}

function keyStudent(name, set, POOL_ALL, KEYS) {
  const row = (id, i) => {
    const t = POOL_ALL[id];
    if (t.type === 'code') return `<tr><td class="num">${i + 1}</td><td><code>${esc(t.fn)}</code></td><td><pre class="key" style="margin:0">${esc(KEYS.formative[id])}</pre></td></tr>`;
    const k = KEYS.formative[id];
    return `<tr><td class="num">${i + 1}</td><td>${t.type === 'mcq' ? 'таңдау' : 'қате: ' + esc(t.code.split('\n')[0].slice(4, -1))}</td><td><b>${LET[k]}</b> — ${esc(t.opts[k][0])}</td></tr>`;
  };
  return `<div style="break-inside:avoid;margin-bottom:5mm"><h2>${esc(name || 'Үлгі нұсқа')}</h2><table>${set.map(row).join('')}</table></div>`;
}

(async () => {
  const b = await chromium.launch();
  const src = await b.newPage();
  await src.goto('file://' + path.resolve(studentHtml));
  const d = await src.evaluate(() => ({
    TERMS, DEFS, ERRORS, STUDENTS, POOL_ALL, KEYS,
    sets: (STUDENTS.length ? STUDENTS : ['']).map(n => [n, assignForm(n)])
  }));

  const page = await b.newPage({ viewport: { width: 688, height: 1000 } });  // A4 басылатын ені (182 мм)
  const pdf = async (file) => { await page.pdf({ path: path.join(outDir, file), format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log('PDF:', file); };

  // 1) Ортақ жұмыс парағы: рефлексияның алдына сәйкестендіру мен қатені тап қосылады
  await page.goto(WS);
  await page.evaluate(([css, m, e]) => {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const secs = document.querySelectorAll('.sec'), last = secs[secs.length - 1];
    last.insertAdjacentHTML('beforebegin', m + e);
    const h = last.querySelector('h2'); h.innerHTML = h.innerHTML.replace(/^\d+\./, (secs.length + 2) + '.');
  }, [EXTRA_CSS, matchingSec(d, 10), errorsSec(d, 11)]);
  await pdf('Zhumys-paragy_9B.pdf');

  // 2) ҚБ: әр оқушыға жеке нұсқа
  const shell = (title, body) => page.evaluate(([css, t, bd]) => {
    document.title = t;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.body.innerHTML = bd;
  }, [EXTRA_CSS, title, body]);
  await page.goto(WS);
  await shell('Қалыптастырушы бағалау — жеке нұсқалар', d.sets.map(([n, set], i) => formStudent(n, set, d.POOL_ALL, i === 0)).join(''));
  if (process.env.DEBUG) console.log(await page.evaluate(() => { const g = document.querySelector('.codegrid'); return [g.offsetWidth, g.offsetHeight, [...g.querySelectorAll('.task')].map(t => t.offsetHeight).join(',')]; }));
  await pdf('KB_9B_jeke.pdf');

  // 3) Мұғалімге: жауап кілті
  await page.goto(WS);
  await shell('ҚБ жауап кілті', `<div class="head"><div><h1>Қалыптастырушы бағалау: жауап кілті</h1><div class="hint">Мұғалімге · код тапсырмаларында басқа дұрыс шешім де болуы мүмкін: базалық жағдай, өзін кішірек аргументпен шақыру, нәтижені қайтару/шығару, цикл жоқ</div></div></div>` +
    d.sets.map(([n, set]) => keyStudent(n, set, d.POOL_ALL, d.KEYS)).join(''));
  await pdf('KB_9B_kilt.pdf');
  await b.close();
})();
