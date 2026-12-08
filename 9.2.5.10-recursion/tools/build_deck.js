// Рекурсия (9B) — сабақ презентациясы
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const gi = require('react-icons/gi');
const fa = require('react-icons/fa6');
const { applyTheme } = require('/root/.claude/skills/synced/bf03cd45-a687-47ee-abce-350e4893bd44_2f681d91-bf6f-4e12-b204-b58ae7b23a14/pptx/scripts/apply_theme.js');

const OUT = process.argv[2] || 'Rekursiya_9B.pptx';

const THEME = {
  name: 'Rekursiya',
  headFontFace: 'Cambria',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1C2230', lt1: 'FFFFFF', dk2: '2C5B8C', lt2: 'EEF3F8',
    accent1: '2C5B8C', accent2: 'C8702A', accent3: '2D7A4C', accent4: 'B13E2D', accent5: 'E4F3EA', accent6: 'FBEFE3',
    hlink: '2C5B8C', folHlink: '6D4C8C'
  }
};
const HEX = THEME.colors;
const CODE_BG = 'F4F6F9';
const CODE_LINE = 'D5DCE6';
const TOK = { kw: '7B2FBF', fn: '1F5FAD', num: 'B4500F', str: '2F7D32', com: '7A8394', bi: '9A6400', txt: '1C2230', ln: '9AA1AD' };

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';            // 13.333 × 7.5
pres.title = 'Рекурсия — 9-сынып';
pres.subject = '9.2.5.10, 9.2.5.11';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: 'DARK_TITLE',
  background: { color: 'FFFFFF' },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.2, w: 7.6, h: 1.6, fontSize: 54, bold: true, color: C.text1, valign: 'bottom', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 4.0, w: 7.8, h: 2.0, fontSize: 22, color: C.text2, valign: 'top', align: 'left', margin: 0 }, text: '' } }
  ]
});
pres.defineSlideMaster({
  title: 'SECTION',
  background: { color: 'FFFFFF' },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 3.0, w: 11.7, h: 1.4, fontSize: 44, bold: true, color: C.text1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 1.6, w: 4, h: 1.3, fontSize: 72, bold: true, color: C.accent2, valign: 'bottom', align: 'left', margin: 0 }, text: '' } }
  ]
});
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: 'FFFFFF' },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 34, bold: true, color: C.text1, valign: 'middle', align: 'left', margin: 0 }, text: '' } }
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: '8A8F9A', align: 'right' }
});

// ---------- Helpers ----------
async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

async function sierpinski(depth, color = HEX.accent1) {
  const S = 400, H = S * Math.sqrt(3) / 2;
  const tris = [];
  (function t(x, y, s, d) {
    if (d === 0) { tris.push(`<polygon points="${x},${y} ${x + s},${y} ${x + s / 2},${y - s * Math.sqrt(3) / 2}" fill="#${color}"/>`); return; }
    const h = s / 2;
    t(x, y, h, d - 1); t(x + h, y, h, d - 1); t(x + h / 2, y - h * Math.sqrt(3) / 2, h, d - 1);
  })(0, H, S, depth);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${Math.ceil(H)}" viewBox="0 0 ${S} ${Math.ceil(H)}">${tris.join('')}</svg>`;
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

const KW = new Set('def return if elif else for while in and or not None True False import from pass'.split(' '));
const BI = new Set('print range len int str input sum'.split(' '));
function codeRuns(code, size, numbered) {
  const lines = code.split('\n');
  const runs = [];
  lines.forEach((line, li) => {
    const lineRuns = [];
    if (numbered) lineRuns.push({ text: String(li + 1).padStart(2, ' ') + '  ', options: { color: TOK.ln } });
    const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+\b)|([A-Za-z_]\w*)/g;
    let last = 0, m;
    while ((m = re.exec(line))) {
      if (m.index > last) lineRuns.push({ text: line.slice(last, m.index), options: { color: TOK.txt } });
      let col = TOK.txt;
      if (m[1]) col = TOK.com; else if (m[2]) col = TOK.str; else if (m[3]) col = TOK.num;
      else if (KW.has(m[4])) col = TOK.kw; else if (BI.has(m[4])) col = TOK.bi;
      else if (/^\s*\(/.test(line.slice(re.lastIndex))) col = TOK.fn;
      lineRuns.push({ text: m[0], options: { color: col } });
      last = re.lastIndex;
    }
    if (last < line.length) lineRuns.push({ text: line.slice(last), options: { color: TOK.txt } });
    if (!lineRuns.length) lineRuns.push({ text: ' ', options: { color: TOK.txt } });
    if (li < lines.length - 1) lineRuns[lineRuns.length - 1].options.breakLine = true;
    runs.push(...lineRuns);
  });
  runs.forEach(r => { r.options.fontFace = 'Courier New'; r.options.fontSize = size; });
  return runs;
}
function addCode(slide, code, x, y, w, h, opts = {}) {
  slide.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: CODE_BG }, rectRadius: 0.12, line: { color: CODE_LINE, width: 1 }, objectName: (opts.name || 'Код') + ' фоны' });
  slide.addText(codeRuns(code, opts.size || 16, opts.numbered), { x: x + 0.2, y: y + 0.15, w: w - 0.4, h: h - 0.3, valign: 'top', margin: 0, lineSpacingMultiple: 1.05, isTextBox: true, objectName: opts.name || 'Код' });
}
function addOut(slide, text, x, y, w, h, opts = {}) {
  slide.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: C.background2 }, rectRadius: 0.1, line: { color: C.background2 }, objectName: 'Нәтиже фоны' });
  slide.addText([{ text: '» ', options: { color: C.accent2, fontFace: 'Courier New', fontSize: opts.size || 16 } }, { text, options: { color: C.text1, fontFace: 'Courier New', fontSize: opts.size || 16 } }],
    { x: x + 0.15, y, w: w - 0.3, h, valign: 'middle', margin: 0, isTextBox: true, objectName: 'Нәтиже' });
}
function card(slide, x, y, w, h, fill, name) {
  slide.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: fill }, rectRadius: 0.15, line: { color: fill }, objectName: name });
}
function circleNum(slide, n, x, y, d, fill, name) {
  slide.addText(String(n), { shape: pres.ShapeType.ellipse, x, y, w: d, h: d, fill: { color: fill }, color: C.background1, bold: true, fontSize: Math.round(d * 30), align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: name || 'Нөмір ' + n });
}
function tag(slide, text, x, y, w, fill, color, name) {
  slide.addText(text, { shape: pres.ShapeType.roundRect, rectRadius: 0.08, x, y, w, h: 0.38, fill: { color: fill }, color, bold: true, fontSize: 14, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: name || text });
}
function body(slide, text, x, y, w, h, o = {}) {
  slide.addText(text, Object.assign({ x, y, w, h, fontSize: 18, color: C.text1, valign: 'top', margin: 0, isTextBox: true, paraSpaceAfter: 6 }, o));
}

let SEC = '';
function S(master) { return pres.addSlide({ masterName: master, sectionTitle: SEC }); }
function section(t) { SEC = t; pres.addSection({ title: t }); }

(async () => {
  const IC = {
    doll: await icon(gi.GiFamilyTree, HEX.accent2),
    dollW: await icon(gi.GiFamilyTree, HEX.accent6),
    mirror: await icon(gi.GiMirrorMirror, HEX.accent1),
    folder: await icon(fa.FaFolderTree, HEX.accent1),
    tree: await icon(gi.GiTreeBranch, HEX.accent3),
    nums: await icon(fa.FaListOl, HEX.accent1),
    q: await icon(fa.FaCircleQuestion, HEX.accent1),
    bug: await icon(fa.FaTriangleExclamation, HEX.accent4),
    laptop: await icon(fa.FaLaptopCode, HEX.accent1),
    bulb: await icon(fa.FaLightbulb, HEX.accent2),
    flag: await icon(fa.FaFlagCheckered, HEX.accent3),
    house: await icon(fa.FaHouse, HEX.accent1),
    comments: await icon(fa.FaComments, HEX.accent1),
    stack: await icon(fa.FaLayerGroup, HEX.accent1)
  };
  const SIER = [];
  for (let d = 0; d <= 4; d++) SIER.push(await sierpinski(d));

  // ===================== Кіріспе =====================
  section('Кіріспе');
  let s = S('DARK_TITLE');
  s.addText('Рекурсия', { placeholder: 'title' });
  s.addText('Рекурсивті объектілер мен рекурсивті функциялар\nИнформатика және ЖИ · 9-сынып', { placeholder: 'body' });
  s.addImage({ data: IC.doll, x: 9.0, y: 1.6, w: 3.6, h: 3.6, objectName: 'Шежіре' });
  s.addNotes('Сәлемдесу, қатысуды тексеру. Оқушылар student.html файлын ашып, жоғарыдан өз аты-жөнін таңдайды. Тақырыпты әзірге айтпаймыз: оны оқушылар келесі слайдтардан кейін өздері болжайды.');

  s = S('DARK_TITLE');
  s.addText('Жеті атаңды білесің бе?', { placeholder: 'title' });
  s.addText('«Жеті атасын білмеген — жетесіз».\nЖеті атаңды қалай санайсың?\nҚай жерде тоқтайсың?', { placeholder: 'body' });
  s.addImage({ data: IC.doll, x: 9.0, y: 1.6, w: 3.6, h: 3.6, objectName: 'Шежіре' });
  s.addNotes('Ойландыратын сұрақ (1–2 мин). 2–3 оқушыдан жеті атасын қалай санайтынын сұраймыз. Күтілетін жауап: алдымен әкесін атайды, сосын «Әкемнің әкесі кім?» деп атасын, сосын «Атамның әкесі кім?»... Әр кезде бір ғана сұрақ қойылады, тек ол бір буын жоғары көтеріледі. Жетінші атаға жеткенде тоқтаймыз. Бұл екі идеяға сабақтың ортасында қайта ораламыз: «бір сұрақтың қайталануы» және «тоқтайтын жер».');

  // ===================== 01 Қайталау =====================
  section('Қайталау: функциялар');
  s = S('SECTION');
  s.addText('01', { placeholder: 'body' });
  s.addText('Өткен тақырыпты қайталау: функциялар', { placeholder: 'title' });
  s.addNotes('Қайталау кезеңі: 10 минут. Алдымен ауызша сұрақтар (2 мин), сосын 6 кодтың нәтижесін болжау (8 мин).');

  s = S('CONTENT');
  s.addText('Ауызша сұрақтар', { placeholder: 'title' });
  const oq = ['Функция дегеніміз не және ол не үшін қажет?', 'Параметр мен аргументтің айырмашылығы неде?', 'return операторы не істейді? return жоқ функция не қайтарады?', 'Жергілікті айнымалы деген не?'];
  oq.forEach((q, i) => {
    const x = 0.6 + (i % 2) * 6.15, y = 1.6 + Math.floor(i / 2) * 2.55;
    card(s, x, y, 5.95, 2.3, C.background2, 'Сұрақ карточкасы ' + (i + 1));
    circleNum(s, i + 1, x + 0.35, y + 0.35, 0.7, C.accent1);
    body(s, q, x + 1.3, y + 0.35, 4.4, 1.7, { fontSize: 22, valign: 'middle' });
  });
  s.addNotes('Күтілетін жауаптар.\n1) Функция — атауы бар, бірнеше рет шақыруға болатын командалар блогы; кодты қайталамау және есепті бөліктерге бөлу үшін қажет.\n2) Параметр — функцияны сипаттағандағы айнымалы (def square(x) ішіндегі x); аргумент — шақырған кездегі нақты мән (square(3) ішіндегі 3).\n3) return нәтижені шақырған жерге қайтарады және функцияны тоқтатады; return жоқ функция None қайтарады.\n4) Функцияның ішінде жасалған айнымалы; ол тек сол функцияның ішінде және тек сол шақыру кезінде өмір сүреді. Бұл рекурсияда маңызды: әр шақырудың өз n мәні болады.');

  const REV = [["def add(a, b):\n    return a + b\n\nr = add(2, 3) * add(4, 2)\nprint(r)", "30"], ["def double(x):\n    x = x * 2\n    return x\n\nn = 5\nprint(double(n), n)", "10 5"], ["def sign(x):\n    if x > 0:\n        return \"оң\"\n    return \"оң емес\"\n    print(\"Сау бол\")\n\nprint(sign(7))\nprint(sign(-3))", "оң\nоң емес"], ["def check(x):\n    if x > 10:\n        return \"үлкен\"\n\nprint(check(15))\nprint(check(3))", "үлкен\nNone"], ["def sq(x):\n    return x * x\n\ndef sum_sq(a, b):\n    return sq(a) + sq(b)\n\nprint(sum_sq(2, 3))", "13"], ["def line():\n    print(\"-----\")\n\ndef box(word):\n    line()\n    print(word)\n    line()\n\nbox(\"Рекурсия\")", "-----\nРекурсия\n-----"]];
  const REV_NQ = ["Әр оқушы нәтижені өз бетінше жұмыс парағына жазады (2 мин), сосын көршісімен салыстырады. Жауаптар келесі слайдта.", "Әр оқушы нәтижені өз бетінше жұмыс парағына жазады (2 мин), сосын көршісімен салыстырады. Жауаптар келесі слайдта."], REV_NA = ["Талқылау. 1) add(2, 3) = 5, add(4, 2) = 6, 5 · 6 = 30: return мәні өрнекте қолданылады. 2) double ішіндегі x — жергілікті айнымалы: функция ішінде 10 болады, бірақ сыртқы n = 5 өзгермейді. Рекурсияда да әр шақырудың өз n мәні болады. 3) return функцияны бірден тоқтатады, сондықтан «Сау бол» ешқашан шықпайды. Бүгін базалық жағдайдағы return дәл осылай рекурсияны тоқтатады.", "Талқылау. 4) x = 3 болғанда if орындалмайды, return-ге жетпейді, сондықтан функция None қайтарады. Бұл бүгінгі «Қатені тап» тапсырмасында қажет болады. 5) Функция басқа функцияны шақырып, оның нәтижесін пайдаланады: 4 + 9 = 13. 6) box() функциясы line() шақырылғанда тоқтап КҮТЕДІ, line() аяқталған соң сол жерден жалғасады. Компьютер қай жерде тоқтағанын есте сақтайды. Бүгін мұны шақырулар стегі деп атаймыз."];
  for (let round = 0; round < 2; round++) {
    for (const reveal of [false, true]) {
      s = S('CONTENT');
      s.addText(reveal ? 'Тексерейік (' + (round + 1) + '/2)' : 'Программа не шығарады? (' + (round + 1) + '/2)', { placeholder: 'title' });
      REV.slice(round * 3, round * 3 + 3).forEach(([code, out], i) => {
        const x = 0.6 + i * 4.1, n = round * 3 + i + 1;
        circleNum(s, n, x, 1.45, 0.5, C.accent2);
        addCode(s, code, x, 2.1, 3.9, reveal ? 3.1 : 4.0, { size: 16, name: 'Код ' + n });
        if (reveal) addOut(s, out, x, 5.35, 3.9, 1.3, { size: 18 });
      });
      if (!reveal) body(s, 'Нәтижені жұмыс парағына жаз, көршіңмен салыстыр', 0.6, 6.35, 12, 0.5, { fontSize: 18, color: C.text2, italic: true });
      s.addNotes(reveal ? REV_NA[round] : REV_NQ[round]);
    }
  }

  const HK_KNOWN = 'def line():\n    print("-----")\n\ndef box(word):\n    line()\n    print(word)\n    line()';
  const HK_NEW = 'def hello():\n    print("Сәлем")\n    hello()\n\nhello()';
  for (const reveal of [false, true]) {
    s = S('CONTENT');
    s.addText(reveal ? 'Функция өзін-өзі шақырса не болды?' : 'Функция өзін-өзі шақыра ала ма?', { placeholder: 'title' });
    tag(s, 'Білеміз', 0.6, 1.45, 2.2, C.accent1, C.background1);
    body(s, 'box() функциясы басқа функцияны — line() шақырады', 0.6, 1.95, 5.6, 0.8, { fontSize: 18, color: C.text2 });
    addCode(s, HK_KNOWN, 0.6, 2.75, 5.6, 2.6, { size: 17, name: 'Таныс код' });
    tag(s, 'Жаңа сұрақ', 6.9, 1.45, 2.2, C.accent2, C.background1);
    body(s, 'hello() функциясы ӨЗІН-ӨЗІ шақырады', 6.9, 1.95, 5.8, 0.8, { fontSize: 18, color: C.text2, bold: true });
    addCode(s, HK_NEW, 6.9, 2.75, 5.8, 2.6, { size: 20, name: 'Жаңа код' });
    if (!reveal) {
      body(s, 'Бұл код не шығарады? Ол қашан тоқтайды?', 0.6, 5.75, 12.1, 0.7, { fontSize: 24, bold: true, color: C.accent2 });
    } else {
      addOut(s, 'Сәлем\nСәлем\n… (шамамен 1000 рет)\nRecursionError: maximum recursion depth exceeded', 0.6, 5.55, 7.2, 1.55, { size: 15 });
      body(s, 'Иә, шақыра алады — бұл РЕКУРСИЯ.\nБірақ тоқтау шарты болмаса, ол тоқтамайды.', 8.1, 5.55, 4.6, 1.55, { fontSize: 18, bold: true, color: C.text1, valign: 'middle' });
    }
    s.addNotes(reveal
      ? 'Қорытынды (1 мин). Python hello() шақыруын қайта-қайта орындайды, «Сәлем» шамамен 1000 рет шығады, сосын Python тоқтатып, RecursionError қатесін береді. Демек: (1) функция өзін-өзі шақыра алады — мұны РЕКУРСИЯ дейміз (бүгінгі тақырып); (2) рекурсия дұрыс жұмыс істеуі үшін оған тоқтау шарты керек — оны бүгін базалық жағдай деп атаймыз. Жеті ата мысалында тоқтау шарты — 7-ата.'
      : 'Көпір сұрақ (1–2 мин). Сол жақта — қайталаудағы 6-код: функция басқа функцияны шақырады, мұны білеміз. Оң жақта — жаңа жағдай: функция өзін-өзі шақырады. Оқушылардың болжамын тыңдаймыз: «Сәлем шексіз шығады», «қате шығады», «тоқтамайды». Жауапты әзірге айтпаймыз, келесі слайдта тексереміз.');
  }

  // ===================== Тақырып пен мақсат =====================
  section('Тақырып пен мақсат');
  s = S('CONTENT');
  s.addText('Тақырып және оқу мақсаттары', { placeholder: 'title' });
  card(s, 0.6, 1.5, 4.6, 5.3, C.background2, 'Тақырып карточкасы');
  body(s, 'Сабақтың тақырыбы', 0.95, 1.85, 4.0, 0.5, { fontSize: 16, color: C.text2 });
  body(s, 'Рекурсия. Рекурсивті объектілер мен рекурсивті функциялар', 0.95, 2.4, 4.0, 2.4, { fontSize: 28, bold: true, color: C.text1, fontFace: THEME.headFontFace });
  s.addImage({ data: IC.doll, x: 0.95, y: 5.0, w: 1.4, h: 1.4, objectName: 'Шежіре' });
  [['9.2.5.10', 'Рекурсивті объект тұжырымдамасын түсіндіру; рекурсивті алгоритмдерге мысалдар келтіру'],
   ['9.2.5.11', 'Бағдарламалау тілінде есептерді шешу кезінде рекурсивті функцияларды қолдану тәсілдерін меңгеру']].forEach(([c, t], i) => {
    const y = 1.5 + i * 2.75;
    card(s, 5.5, y, 7.2, 2.55, C.background2, 'Мақсат ' + c);
    tag(s, c, 5.85, y + 0.35, 1.6, C.accent1, C.background1, 'Код ' + c);
    body(s, t, 5.85, y + 0.95, 6.5, 1.4, { fontSize: 20 });
  });
  s.addNotes('Тақырып пен оқу мақсаттарын бірге оқимыз. Бүгін екі нәрсе: (1) рекурсивті объект деген не екенін түсіну және мысал келтіру; (2) Python-да рекурсивті функцияны оқу, нәтижесін болжау, қатесін табу және өзі жазу.');

  s = S('CONTENT');
  s.addText('Сабақ соңында мен…', { placeholder: 'title' });
  ['рекурсивті объектінің анықтамасын айтып, кемінде үш мысал келтіремін',
   'рекурсивті алгоритмнің екі бөлігін (базалық жағдай мен рекурсивті қадам) кодтан көрсетемін',
   'рекурсивті функция шақыруларын стек арқылы қадамдап сипаттап, нәтижесін болжаймын',
   'рекурсивті кодтағы типтік қателерді тауып, түзетемін',
   'Python тілінде қарапайым рекурсивті функция жазамын'].forEach((t, i) => {
    const y = 1.5 + i * 1.07;
    circleNum(s, i + 1, 0.6, y + 0.12, 0.62, C.accent2);
    body(s, t, 1.5, y, 11.2, 0.86, { fontSize: 22, valign: 'middle' });
  });
  s.addNotes('Күтілетін нәтижелер. Бұл тізімге сабақтың соңында рефлексия кезінде қайта ораламыз: оқушылар қайсысын істей алатынын белгілейді.');

  // ===================== 02 Жаңа тақырып =====================
  section('Жаңа тақырып');
  s = S('SECTION');
  s.addText('02', { placeholder: 'body' });
  s.addText('Жаңа тақырып: рекурсия', { placeholder: 'title' });
  s.addNotes('Жаңа сабақты түсіндіру: 22 минут. Реті: анықтама → қалай жазылады → факториалды бірге жазу → әр жолдың мағынасы → трассировка → 2-мысал (summa) → print-тің орны → базалық жағдай болмаса. Рекурсивті объектілер, фрактал, стек, рекурсия мен цикл — презентация соңындағы «Қосымша слайдтарда».');

  // ---------- Трассировка: down(3) және up(3) ----------
  const trTable = (rows, x, y, w, colW, fs = 14) => {
    const hd = { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: fs };
    const kindFill = { call: C.background2, base: C.accent5, ret: C.accent6, out: C.background1 };
    const data = [[{ text: '№', options: hd }, { text: 'Не болады', options: hd }, { text: 'Экран', options: hd }]].concat(
      rows.map(([k, t, o], i) => [
        { text: String(i + 1), options: { fontSize: fs, color: C.text1, fill: { color: kindFill[k] }, align: 'center' } },
        { text: t, options: { fontSize: fs, color: k === 'base' ? C.accent3 : C.text1, bold: k === 'base', fill: { color: kindFill[k] } } },
        { text: o || '', options: { fontSize: fs + 2, bold: true, color: C.accent2, fill: { color: kindFill[k] }, fontFace: 'Courier New', align: 'center' } }
      ]));
    s.addTable(data, { x, y, w, colW, rowH: 0.42, border: { type: 'solid', pt: 1, color: 'D5DCE6' }, objectName: 'Трассировка кестесі' });
  };
  const trSlide = (title, code, rows, outTxt, note, colW = [0.5, 6.0, 1.2], fs = 14, cw = 4.0, csz = 16) => {
    const tx = 0.6 + cw + 0.35, tw = 12.7 - tx;
    s = S('CONTENT');
    s.addText(title, { placeholder: 'title' });
    body(s, 'Код', 0.6, 1.3, cw, 0.4, { fontSize: 16, bold: true, color: C.text2 });
    addCode(s, code, 0.6, 1.75, cw, 3.3, { size: csz, numbered: true, name: 'Код' });
    if (outTxt) { body(s, 'Экранға шығады:', 0.6, 5.25, cw, 0.4, { fontSize: 15, bold: true, color: C.text2 }); addOut(s, outTxt, 0.6, 5.7, cw, 0.75, { size: 20 }); }
    body(s, 'Трассировка', tx, 1.3, tw, 0.4, { fontSize: 16, bold: true, color: C.text2 });
    trTable(rows, tx, 1.75, tw, colW, fs);
    body(s, 'Көк — шақыру (тереңдікке түсу), жасыл — базалық жағдай, қызғылт — кері қайту. Шегініс — рекурсия тереңдігі.', 0.6, 6.7, 12.1, 0.4, { fontSize: 13, italic: true, color: C.text2 });
    s.addNotes(note);
  };

  // ---------- 1. Анықтама ----------
  s = S('CONTENT');
  s.addText('Рекурсия дегеніміз не?', { placeholder: 'title' });
  card(s, 0.6, 1.45, 12.1, 1.55, C.background2, 'Анықтама карточкасы');
  body(s, [{ text: 'Рекурсия', options: { bold: true, color: C.accent1 } }, { text: ' — функцияның өзін-өзі шақыруы. Өзін-өзі шақыратын функцияны ' }, { text: 'рекурсивті функция', options: { bold: true, color: C.accent1 } }, { text: ' дейміз.' }], 0.95, 1.65, 11.4, 1.2, { fontSize: 24, valign: 'middle' });
  body(s, 'Рекурсивті функцияның әрқашан екі бөлігі болады:', 0.6, 3.3, 12.1, 0.5, { fontSize: 20, bold: true });
  card(s, 0.6, 3.95, 5.9, 2.4, C.accent5, 'Базалық жағдай карточкасы');
  tag(s, '1. базалық жағдай', 0.9, 4.2, 2.8, C.accent3, C.background1);
  body(s, 'Жауап бірден белгілі. Функция өзін шақырмайды — тоқтайды.', 0.9, 4.8, 5.3, 1.4, { fontSize: 20 });
  card(s, 6.8, 3.95, 5.9, 2.4, C.accent6, 'Рекурсивті қадам карточкасы');
  tag(s, '2. рекурсивті қадам', 7.1, 4.2, 2.8, C.accent2, C.background1);
  body(s, 'Функция өзін кішірек мәнмен шақырады (n → n − 1).', 7.1, 4.8, 5.3, 1.4, { fontSize: 20 });
  body(s, 'Жеті ата: «7 ата» = әкем + әкемнің 6 атасы (рекурсивті қадам) … 1 ата = әкем (базалық жағдай)', 0.6, 6.6, 12.1, 0.45, { fontSize: 15, italic: true, color: C.text2 });
  s.addNotes('2 минут. Тек анықтама: рекурсия — функцияның өзін-өзі шақыруы; екі бөлігі — базалық жағдай және рекурсивті қадам. Тақтаға екі терминді жазып қоямыз. Жеті ата мысалын бір сөйлеммен еске саламыз. Ұзақ тоқталмаймыз, бірден код жазуға көшеміз.');

  // ---------- 2. Қалай жазылады: үлгі ----------
  s = S('CONTENT');
  s.addText('Рекурсивті функция қалай жазылады?', { placeholder: 'title' });
  addCode(s, 'def f(n):\n    if n == ...:     # базалық жағдай\n        return ...   # дайын жауап\n    return ... f(n - 1) ...\n                     # рекурсивті қадам', 0.6, 1.5, 6.6, 3.2, { size: 19, name: 'Үлгі коды' });
  [['Ең қарапайым жағдай қандай? Оның жауабы қандай?', 'if … return …'], ['Есепті қалай кішірейтеміз?', 'f(n - 1)'], ['Кішірек есептің жауабынан үлкенін қалай құраймыз?', 'return … f(n - 1) …']].forEach(([q, a], i) => {
    const y = 1.5 + i * 1.12;
    circleNum(s, i + 1, 7.6, y + 0.12, 0.6, i === 0 ? C.accent3 : C.accent2);
    body(s, [{ text: q, options: { bold: true, breakLine: true } }, { text: a, options: { color: C.text2, fontFace: 'Courier New' } }], 8.4, y, 4.3, 1.0, { fontSize: 16 });
  });
  body(s, 'Осы 3 сұраққа жауап берсең — функция дайын.', 0.6, 5.1, 12.1, 0.6, { fontSize: 22, bold: true, color: C.accent2 });
  s.addNotes('1 минут. Кез келген рекурсивті функцияның құрылымы осындай: алдымен базалық жағдай (if … return), сосын рекурсивті қадам (функция өзін кішірек мәнмен шақырады). Осы үлгі бойынша келесі слайдтарда факториалды бірге жазамыз.');

  // ---------- 3. Факториалды қадамдап жазамыз ----------
  const FACT_LINES = ['def factorial(n):', '    if n == 1:', '        return 1', '    return n * factorial(n - 1)', '', 'print(factorial(4))'];
  const FACT_STEPS = [
    { upto: 1, tag: 'функцияны жариялау', col: C.accent1, head: '1-жол: функцияға ат береміз', text: 'factorial — функцияның аты.\nn — қай санның факториалын табамыз (параметр).', math: 'n! = 1 · 2 · 3 · … · n     (4! = 24)' },
    { upto: 3, tag: 'базалық жағдай', col: C.accent3, head: '2–3-жолдар: қай жерде тоқтаймыз?', text: '1! = 1 — жауап бірден белгілі.\nn == 1 болса, функция өзін шақырмай, 1 қайтарады.', math: '1! = 1' },
    { upto: 4, tag: 'рекурсивті қадам', col: C.accent2, head: '4-жол: есепті кішірейтеміз', text: 'n! = n · (n − 1)!\nФункция өзін кішірек санмен шақырады: factorial(n - 1), нәтижесін n-ге көбейтеді.', math: 'n! = n · (n − 1)!' },
    { upto: 6, tag: 'функцияны шақыру', col: C.accent1, head: '6-жол: функцияны іске қосамыз', text: 'factorial(4) шақырамыз, нәтижесін print шығарады.\nЭкранда: 24', math: '4! = 4 · 3 · 2 · 1 = 24' }
  ];
  FACT_STEPS.forEach((st, k) => {
    s = S('CONTENT');
    s.addText('Факториалды бірге жазамыз · ' + (k + 1) + '/4', { placeholder: 'title' });
    const shown = FACT_LINES.slice(0, st.upto).join('\n');
    addCode(s, shown, 0.6, 1.5, 6.3, 3.4, { size: 20, numbered: true, name: 'factorial коды' });
    tag(s, st.tag, 7.3, 1.5, 3.0, st.col, C.background1);
    body(s, st.head, 7.3, 2.05, 5.4, 0.6, { fontSize: 22, bold: true });
    body(s, st.text, 7.3, 2.7, 5.4, 2.2, { fontSize: 19 });
    card(s, 0.6, 5.3, 12.1, 1.0, C.background2, 'Математика карточкасы');
    body(s, [{ text: 'Математикада:  ', options: { bold: true, color: C.text2 } }, { text: st.math, options: { fontFace: 'Cambria Math' } }], 0.9, 5.3, 11.6, 1.0, { fontSize: 22, valign: 'middle' });
    s.addNotes([
      'Есепті айтамыз: n! = 1 · 2 · … · n, мысалы 4! = 24. Функцияны бірге жазамыз, әр қадамда тек бір-екі жол қосамыз. 1-жол: def, функцияның аты және параметр n. Оқушылар жұмыс парағына бірге жазады.',
      'Сұрақ: «Қай факториалды есептемей-ақ білеміз?» → 1! = 1. Бұл — базалық жағдай. if n == 1: return 1. Функция осы жерде өзін шақырмайды, рекурсия тоқтайды.',
      'Сұрақ: «4!-ті 3! арқылы қалай жазамыз?» → 4! = 4 · 3!. Жалпы: n! = n · (n − 1)!. Python-ға сол күйі аударамыз: return n * factorial(n - 1). Функция өзін КІШІРЕК санмен шақырады — бұл рекурсивті қадам.',
      'Функцияны шақырамыз: print(factorial(4)). Нәтиже 24. Келесі слайдта әр жолдың мағынасын қайталап, сосын трассировка жасаймыз.'][k]);
  });

  // ---------- 4. Әр жол не істейді ----------
  s = S('CONTENT');
  s.addText('factorial: әр жол не істейді?', { placeholder: 'title' });
  {
    const th = { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 16 };
    const rowsM = [
      ['1', 'def factorial(n):', 'factorial функциясын жариялаймыз; n — параметр', C.background1],
      ['2', '    if n == 1:', 'базалық жағдайды тексереміз: n = 1 ме?', C.accent5],
      ['3', '        return 1', '1! = 1 — бірден 1 қайтарады, рекурсия тоқтайды', C.accent5],
      ['4', '    return n * factorial(n - 1)', 'өзін кішірек санмен шақырып, нәтижені n-ге көбейтеді', C.accent6],
      ['6', 'print(factorial(4))', 'функцияны 4-пен шақырып, 24 шығарады', C.background1]
    ];
    const data = [[{ text: 'Жол', options: th }, { text: 'Код', options: th }, { text: 'Мағынасы', options: th }]].concat(rowsM.map(([n, c, m, fill]) => [
      { text: n, options: { fontSize: 18, align: 'center', color: C.text2, fill: { color: fill } } },
      { text: c, options: { fontSize: 17, fontFace: 'Courier New', color: C.text1, fill: { color: fill } } },
      { text: m, options: { fontSize: 17, color: C.text1, fill: { color: fill } } }]));
    s.addTable(data, { x: 0.6, y: 1.5, w: 12.1, colW: [0.9, 5.0, 6.2], rowH: 0.75, border: { type: 'solid', pt: 1, color: 'D5DCE6' }, valign: 'middle', objectName: 'Жолдардың мағынасы' });
  }
  s.addNotes('1 минут. Кестені жауып, оқушылардан әр жолдың мағынасын сұраймыз, сосын ашамыз. Жасыл — базалық жағдай, қызғылт — рекурсивті қадам.');

  // ---------- 5. Трассировка factorial(4) ----------
  trSlide('Трассировка: factorial(4)', FACT_LINES.join('\n'), [
    ['call', 'factorial(4): 4 ≠ 1 → 4 * factorial(3) күтеді', ''],
    ['call', '   factorial(3): 3 ≠ 1 → 3 * factorial(2) күтеді', ''],
    ['call', '      factorial(2): 2 ≠ 1 → 2 * factorial(1) күтеді', ''],
    ['base', '         factorial(1): n == 1 → 1 қайтарады', ''],
    ['ret', '      factorial(2) = 2 * 1 = 2', ''],
    ['ret', '   factorial(3) = 3 * 2 = 6', ''],
    ['ret', 'factorial(4) = 4 * 6 = 24', ''],
    ['out', 'print нәтижені шығарады', '24']
  ], '24', 'Трассировканы кодпен қатар, жолма-жол толтырамыз. 1–3 жолдар: тереңдікке түсу — әр шақыру 4-жолда тоқтап, кішірек шақырудың нәтижесін күтеді. 4-жол: базалық жағдай (2–3-жолдар). 5–7 жолдар: кері қайту — нәтижелер жоғары қайтарылады: 1 → 2 → 6 → 24. Оқушылар жұмыс парағындағы бос кестені қатар толтырады.', [0.5, 5.1, 1.15], 15, 5.0, 15);

  // ---------- 6. 2-мысал: summa(n) — өзің жаз ----------
  s = S('CONTENT');
  s.addText('2-мысал: өзің жаз', { placeholder: 'title' });
  body(s, '1-ден n-ге дейінгі сандардың қосындысын табатын summa(n) функциясын жаз.   summa(5) = 1 + 2 + 3 + 4 + 5 = 15', 0.6, 1.4, 12.1, 0.9, { fontSize: 20 });
  [['Ең қарапайым жағдай қандай?', 'n == 1 болса, қосынды = 1'], ['Есепті қалай кішірейтеміз?', 'summa(n - 1)'], ['Жауапты қалай құраймыз?', 'summa(n) = n + summa(n - 1)']].forEach(([q, a], i) => {
    const y = 2.5 + i * 1.15;
    circleNum(s, i + 1, 0.6, y + 0.1, 0.6, i === 0 ? C.accent3 : C.accent2);
    body(s, [{ text: q, options: { bold: true, breakLine: true } }, { text: a, options: { color: C.text2 } }], 1.4, y, 5.0, 1.05, { fontSize: 18 });
  });
  addCode(s, 'def summa(n):\n    if n == ___:\n        return ___\n    return ___ + summa(___)\n\nprint(summa(5))', 6.9, 2.5, 5.8, 3.2, { size: 20, name: 'summa бос коды' });
  body(s, 'Бос орындарды жұмыс парағында толтыр (2 мин)', 0.6, 6.15, 12.1, 0.5, { fontSize: 18, italic: true, color: C.text2 });
  s.addNotes('Оқушылар үлгі бойынша өздері жазады (2 мин). Жауабы: if n == 1: return 1; return n + summa(n - 1). Келесі слайдта толық код пен трассировка.');

  trSlide('2-мысал: summa(5) — код және трассировка', 'def summa(n):\n    if n == 1:\n        return 1\n    return n + summa(n - 1)\n\nprint(summa(5))', [
    ['call', 'summa(5): 5 ≠ 1 → 5 + summa(4) күтеді', ''],
    ['call', '   summa(4): 4 + summa(3) күтеді', ''],
    ['call', '      summa(3): 3 + summa(2) күтеді', ''],
    ['call', '         summa(2): 2 + summa(1) күтеді', ''],
    ['base', '            summa(1): n == 1 → 1 қайтарады', ''],
    ['ret', '         summa(2) = 2 + 1 = 3', ''],
    ['ret', '      summa(3) = 3 + 3 = 6', ''],
    ['ret', '   summa(4) = 4 + 6 = 10', ''],
    ['ret', 'summa(5) = 5 + 10 = 15', ''],
    ['out', 'print нәтижені шығарады', '15']
  ], '15', 'Факториалмен салыстырамыз: құрылымы бірдей, тек * орнына + тұр. Трассировканы оқушылар өздері айтады.', [0.5, 5.1, 1.15], 13, 5.0, 16);

  s = S('CONTENT');
  s.addText('print шақырудан бұрын ба, кейін бе?', { placeholder: 'title' });
  [['A: алдымен шығару, сосын шақыру', 'def down(n):\n    if n == 0:\n        return\n    print(n)\n    down(n - 1)\n\ndown(3)', '3 2 1', 'сандар тереңдікке түсу кезінде шығады'],
   ['B: алдымен шақыру, сосын шығару', 'def up(n):\n    if n == 0:\n        return\n    up(n - 1)\n    print(n)\n\nup(3)', '1 2 3', 'сандар кері қайту кезінде шығады']].forEach(([t, code, out, why], i) => {
    const x = 0.6 + i * 6.15;
    body(s, t, x, 1.45, 5.95, 0.5, { fontSize: 20, bold: true });
    addCode(s, code, x, 2.05, 5.95, 2.95, { size: 17, name: 'Код ' + t });
    addOut(s, out, x, 5.2, 5.95, 0.75, { size: 20 });
    body(s, why, x, 6.1, 5.95, 0.5, { fontSize: 17, italic: true, color: C.text2 });
  });
  s.addNotes('2 минут. Алдымен нәтижені жасырып, оқушыларға болжатамыз. Екі код бір ғана жолдың орнымен ерекшеленеді. B нұсқасында print(n) up(n - 1) аяқталғаннан кейін ғана орындалады, сондықтан ең бірінші ең терең шақыру (n = 1) шығарады.');

  trSlide('Трассировка A: down(3)', 'def down(n):\n    if n == 0:\n        return\n    print(n)\n    down(n - 1)\n\ndown(3)', [
    ['call', 'down(3): 3 ≠ 0 → print(3), down(2) шақырады', '3'],
    ['call', '   down(2): 2 ≠ 0 → print(2), down(1) шақырады', '2'],
    ['call', '      down(1): 1 ≠ 0 → print(1), down(0) шақырады', '1'],
    ['base', '         down(0): n == 0 → return', ''],
    ['ret', '      down(1) аяқталады (4–5 жолдан кейін ештеңе жоқ)', ''],
    ['ret', '   down(2) аяқталады', ''],
    ['ret', 'down(3) аяқталады', '']
  ], '3  2  1', 'Трассировканы кодпен қатар оқимыз: әр жолда кодтың қай жолы орындалып жатқанын көрсетеміз. down функциясында print (4-жол) шақырудан (5-жол) бұрын тұр, сондықтан сандар тереңдікке түсу кезінде шығады: 3 2 1. Кері қайту кезінде функцияларда орындалатын ештеңе қалмаған.');
  trSlide('Трассировка B: up(3)', 'def up(n):\n    if n == 0:\n        return\n    up(n - 1)\n    print(n)\n\nup(3)', [
    ['call', 'up(3): 3 ≠ 0 → up(2) шақырады, print(3) күтеді', ''],
    ['call', '   up(2): 2 ≠ 0 → up(1) шақырады, print(2) күтеді', ''],
    ['call', '      up(1): 1 ≠ 0 → up(0) шақырады, print(1) күтеді', ''],
    ['base', '         up(0): n == 0 → return', ''],
    ['ret', '      up(1) жалғасады: print(1)', '1'],
    ['ret', '   up(2) жалғасады: print(2)', '2'],
    ['ret', 'up(3) жалғасады: print(3)', '3']
  ], '1  2  3', 'up функциясында print (5-жол) шақырудан (4-жол) кейін тұр. Сондықтан up(3), up(2), up(1) әзірге ештеңе шығармай күтіп тұрады, ал кері қайту кезінде әрқайсысы өз print-ін орындайды: 1 2 3. Алдыңғы слайдпен салыстырамыз: код бір ғана жолдың орнымен ерекшеленеді.');

  s = S('CONTENT');
  s.addText('Базалық жағдай болмаса не болады?', { placeholder: 'title' });
  addCode(s, 'def forever(n):\n    print(n)\n    forever(n + 1)\n\nforever(1)', 0.6, 1.5, 5.6, 2.4, { size: 18, name: 'Шексіз рекурсия коды' });
  card(s, 0.6, 4.1, 5.6, 2.7, C.accent6, 'Қате карточкасы');
  s.addImage({ data: IC.bug, x: 0.9, y: 4.4, w: 0.7, h: 0.7, objectName: 'Ескерту' });
  body(s, 'RecursionError: maximum recursion depth exceeded', 1.8, 4.4, 4.2, 0.9, { fontSize: 16, bold: true, color: C.accent4, fontFace: 'Courier New' });
  body(s, 'Python рекурсия тереңдігін шектейді: әдепкі бойынша шамамен 1000 шақыру (sys.getrecursionlimit()).', 0.9, 5.4, 5.1, 1.3, { fontSize: 17 });
  body(s, 'Типтік қателер', 6.7, 1.5, 6.0, 0.6, { fontSize: 24, bold: true, fontFace: THEME.headFontFace });
  ['Базалық жағдай мүлде жоқ', 'Аргумент кішіреймейді: f(n - 1) орнына f(n)', 'Аргумент базалық жағдайдан «өтіп кетеді»: n - 2 тақ саннан 0-ге жетпейді', 'Рекурсивті шақырудың алдында return ұмытылған'].forEach((t, i) => {
    const y = 2.25 + i * 1.12;
    circleNum(s, i + 1, 6.7, y + 0.1, 0.55, C.accent4);
    body(s, t, 7.5, y, 5.2, 0.95, { fontSize: 19, valign: 'middle' });
  });
  s.addNotes('1–2 минут. Функция тоқтамайды, стекке шақырулар жинала береді; Python стектің шексіз өсуіне жол бермей, RecursionError шығарады. Төрт типтік қате — «Қатені тап» тапсырмасының кілті, бірақ оқушыларға оны айтпаймыз.');

  // ===================== 03 Түсінуді тексеру =====================
  section('Түсінуді тексеру');
  s = S('SECTION');
  s.addText('03', { placeholder: 'body' });
  s.addText('Түсінуді тексерейік: кодты бірге талдаймыз', { placeholder: 'title' });
  s.addNotes('10 минут. «Ойлан – жұптас – бөліс»: 1 мин өз бетінше, 2 мин жұппен, 7 мин сыныппен.');

  const MYS = 'def mystery(n):\n    if n <= 0:\n        return\n    print(n)\n    mystery(n - 2)\n    print(n)\n\nmystery(5)';
  s = S('CONTENT');
  s.addText('Программа не шығарады?', { placeholder: 'title' });
  addCode(s, MYS, 0.6, 1.5, 5.4, 4.0, { size: 19, numbered: true, name: 'mystery коды' });
  body(s, '1 мин — өзің · 2 мин — жұппен · сосын сыныппен', 0.6, 5.75, 5.4, 0.5, { fontSize: 16, italic: true, color: C.text2 });
  ['Базалық жағдай қай жолда?', 'Рекурсивті қадам қайсы?', 'mystery(5) не шығарады?', 'Неге сандар екі рет және кері ретпен шығады?', 'Функция барлығы неше рет шақырылады?', 'mystery(4) не шығарады?', 'n - 2 орнына n + 2 жазса не болады?'].forEach((q, i) => {
    const y = 1.5 + i * 0.75;
    circleNum(s, i + 1, 6.5, y + 0.08, 0.48, C.accent2);
    body(s, q, 7.2, y, 5.5, 0.65, { fontSize: 19, valign: 'middle' });
  });
  s.addNotes('Жауаптарды бірден айтпаймыз, әр түрлі жауап берген оқушылардан дәлел сұраймыз.\nЖауаптар: (1) 2–3 жолдар: n <= 0; (2) 5-жол: mystery(n - 2); (3) 5 3 1 1 3 5 (әрқайсысы жаңа жолдан); (4) бірінші print тереңдікке түсу кезінде, екінші print кері қайту кезінде орындалады; (5) 4 рет: mystery(5), mystery(3), mystery(1), mystery(-1); (6) 4 2 2 4; (7) аргумент өсе береді → RecursionError.\nҚосымша сұрақ: шарт n == 0 болса не болар еді? (5 → 3 → 1 → −1: 0-ге тең болмайды → RecursionError).');

  s = S('CONTENT');
  s.addText('Тексерейік: mystery(5)', { placeholder: 'title' });
  const steps = [['mystery(5)', 'print(5)', 'print(5)'], ['mystery(3)', 'print(3)', 'print(3)'], ['mystery(1)', 'print(1)', 'print(1)'], ['mystery(-1)', 'return', '']];
  tag(s, '① тереңдікке түсу', 0.6, 1.45, 3.4, C.accent2, C.background1);
  tag(s, '② кері қайту', 9.3, 1.45, 3.4, C.accent3, C.background1);
  s.addShape(pres.ShapeType.line, { x: 12.95, y: 2.1, w: 0, h: 2.6, line: { color: HEX.accent3, width: 3, beginArrowType: 'triangle' }, objectName: 'Жоғары стрелка' });
  steps.forEach(([c, a, b], i) => {
    const y = 2.05 + i * 0.95, x = 0.6 + i * 0.55;
    card(s, x, y, 4.2, 0.75, i === 3 ? C.accent5 : C.background2, 'Шақыру ' + c);
    body(s, [{ text: c, options: { bold: true } }, { text: '  →  ' + a, options: { color: i === 3 ? C.accent3 : C.accent2 } }], x + 0.2, y, 3.9, 0.75, { fontSize: 17, valign: 'middle', fontFace: 'Courier New' });
    if (b) {
      card(s, 8.6, y, 4.1, 0.75, C.accent6, 'Кері қайту ' + c);
      body(s, [{ text: c + ' соңы', options: { bold: true } }, { text: '  →  ' + b, options: { color: C.accent3 } }], 8.8, y, 3.8, 0.75, { fontSize: 16, valign: 'middle', fontFace: 'Courier New' });
    }
  });
  body(s, 'Экранға шыққан нәтиже:', 0.6, 6.0, 3.6, 0.7, { fontSize: 20, bold: true, valign: 'middle' });
  addOut(s, '5   3   1   1   3   5', 4.3, 6.0, 8.4, 0.75, { size: 22 });
  s.addNotes('Жауапты стек арқылы түсіндіреміз. Тереңдікке түсу кезінде әр шақыру бірінші print-ті орындайды: 5, 3, 1. mystery(-1) — базалық жағдай, ештеңе шығармайды. Кері қайту кезінде әр шақыру өзінің екінші print-ін орындайды, бірақ кері ретпен: 1, 3, 5.');

  s = S('CONTENT');
  s.addText('Бірге жазайық: жолды кері жазу', { placeholder: 'title' });
  [['Ең қарапайым жағдай?', 'бос жол немесе бір таңба: өзгермейді'], ['Қалай кішірейтеміз?', 's[1:] — бірінші таңбасыз жол'], ['Жауапты қалай құрамыз?', 'кері жазылған қалдық + бірінші таңба'], ['Базалық жағдайға жете ме?', 'иә: жол әр қадамда 1 таңбаға қысқарады']].forEach(([q, a], i) => {
    const y = 1.5 + i * 1.3;
    circleNum(s, i + 1, 0.6, y + 0.1, 0.6, C.accent1);
    body(s, [{ text: q, options: { bold: true, breakLine: true } }, { text: a, options: { color: C.text2 } }], 1.4, y, 4.9, 1.15, { fontSize: 18 });
  });
  addCode(s, 'def reverse(s):\n    if len(s) <= 1:\n        return s\n    return reverse(s[1:]) + s[0]\n\nprint(reverse("сабақ"))', 6.6, 1.5, 6.1, 3.2, { size: 18, name: 'reverse коды' });
  addOut(s, 'қабас', 6.6, 4.95, 6.1, 0.8, { size: 22 });
  s.addNotes('Уақыт қалса (3–4 мин). Кодты бірден көрсетпей, 4 сұрақ бойынша оқушылармен бірге тақтада құрастырамыз. Тексеру: reverse("сабақ") = reverse("абақ") + "с" = ... = "қабас".');

  trSlide('Трассировка: reverse("сабақ")', 'def reverse(s):\n    if len(s) <= 1:\n        return s\n    return reverse(s[1:]) + s[0]\n\nprint(reverse("сабақ"))', [
    ['call', 'reverse("сабақ"): 5 > 1 → reverse("абақ") + "с" күтеді', ''],
    ['call', '  reverse("абақ") → reverse("бақ") + "а" күтеді', ''],
    ['call', '    reverse("бақ") → reverse("ақ") + "б" күтеді', ''],
    ['call', '      reverse("ақ") → reverse("қ") + "а" күтеді', ''],
    ['base', '        reverse("қ"): ұзындығы 1 → "қ"', ''],
    ['ret', '      reverse("ақ") = "қ" + "а" = "қа"', ''],
    ['ret', '    reverse("бақ") = "қа" + "б" = "қаб"', ''],
    ['ret', '  reverse("абақ") = "қаб" + "а" = "қаба"', ''],
    ['ret', 'reverse("сабақ") = "қаба" + "с" = "қабас"', ''],
    ['out', 'print нәтижені шығарады', 'қабас']
  ], 'қабас', 'Трассировканы кодпен қатар оқимыз. Тереңдікке түсу кезінде жол әр шақыруда бір таңбаға қысқарады (4-жол, s[1:]); базалық жағдай — 2–3 жолдар. Кері қайту кезінде бірінші таңбалар (s[0]) соңынан қосылады. Оқушыларға 6–9 жолдарды өздері толтыруды ұсынуға болады.', [0.5, 5.15, 1.15], 13, 5.0, 14);

  // ===================== 04 Өз бетіңше =====================
  section('Өз бетіңше');
  s = S('CONTENT');
  s.addText('Енді өз бетіңше: student.html', { placeholder: 'title' });
  [['4', 'Сәйкестендіру', '6 термин — 6 анықтама', '5 мин'], ['5', 'Қатені тап', '5 код: себебін таңда және түзет', '10 мин'], ['6', 'ҚБ', 'әр оқушыға жеке 10 тапсырма: таңдау, қате, код', '13 мин'], ['7', 'Рефлексия', 'не үйрендім, не қиын болды', '5 мин']].forEach(([n, t, d, m], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.6, 2.9, 3.8, C.background2, 'Тапсырма ' + n);
    tag(s, 'бөлім ' + n, x + 0.3, 1.9, 1.4, C.accent1, C.background1);
    body(s, t, x + 0.3, 2.55, 2.45, 1.0, { fontSize: 18, bold: true, fontFace: THEME.headFontFace });
    body(s, d, x + 0.3, 3.6, 2.4, 1.0, { fontSize: 16 });
    body(s, m, x + 0.3, 4.65, 2.4, 0.5, { fontSize: 20, bold: true, color: C.accent2 });
  });
  s.addImage({ data: IC.laptop, x: 0.6, y: 5.75, w: 0.7, h: 0.7, objectName: 'Ноутбук' });
  body(s, 'Әр бөлімнің соңында «Тексеру» батырмасын бас: баллың бірден шығады, жауабың мұғалімге жетеді', 1.5, 5.7, 11.2, 0.8, { fontSize: 18, valign: 'middle' });
  s.addNotes('Оқушылар жеке жұмыс істейді. Мұғалім teacher.html-ді ашып, «Тікелей байланыс» арқылы жауаптарды бақылайды (немесе соңында файлдарды жинайды). ҚБ-ның соңғы 2–3 минутында статистикадағы ең төмен пайызды тапсырманы талдаймыз.');

  s = S('CONTENT');
  s.addText('Рефлексия және үй тапсырмасы', { placeholder: 'title' });
  card(s, 0.6, 1.5, 5.9, 5.2, C.background2, 'Рефлексия карточкасы');
  s.addImage({ data: IC.comments, x: 0.95, y: 1.85, w: 0.7, h: 0.7, objectName: 'Рефлексия иконкасы' });
  body(s, 'Сөйлемді аяқта', 1.85, 1.85, 4.4, 0.7, { fontSize: 22, bold: true, valign: 'middle', fontFace: THEME.headFontFace });
  body(s, [{ text: 'Бүгін мен ... білдім.', options: { bullet: true, breakLine: true } }, { text: 'Маған ең қиыны ... болды.', options: { bullet: true, breakLine: true } }, { text: 'Келесі сабақта ... туралы көбірек білгім келеді.', options: { bullet: true } }], 0.95, 2.85, 5.3, 3.5, { fontSize: 20, paraSpaceAfter: 14 });
  card(s, 6.8, 1.5, 5.9, 5.2, C.accent6, 'Үй тапсырмасы карточкасы');
  s.addImage({ data: IC.house, x: 7.15, y: 1.85, w: 0.7, h: 0.7, objectName: 'Үй иконкасы' });
  body(s, 'Үй тапсырмасы', 8.05, 1.85, 4.4, 0.7, { fontSize: 22, bold: true, valign: 'middle', fontFace: THEME.headFontFace });
  body(s, [
    { text: 'Санның цифрларының санын табатын рекурсивті функция: count_digits(2026) → 4', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: '1-ден n-ге дейінгі жұп сандардың қосындысы (рекурсия арқылы)', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: '* Ондық санды екілік жүйеге ауыстыру: to_bin(13) → 1101', options: { bullet: { type: 'number' } } }
  ], 7.15, 2.85, 5.3, 3.6, { fontSize: 18, paraSpaceAfter: 12 });
  s.addNotes('Оқушылар student.html-дегі 7-бөлімді толтырады, сосын 8-бөлімде жіберуді тексереді. Үш сөйлемді 2–3 оқушыдан ауызша сұраймыз. Үй тапсырмасының 3-есебі қабілетті оқушыларға арналған.');

  s = S('DARK_TITLE');
  s.addText('Рахмет!', { placeholder: 'title' });
  s.addText('«Рекурсияны түсіну үшін алдымен рекурсияны түсіну керек»\nЕнді сен базалық жағдайды білесің', { placeholder: 'body' });
  s.addImage({ data: IC.doll, x: 9.0, y: 1.6, w: 3.6, h: 3.6, objectName: 'Шежіре' });
  s.addNotes('Әзіл-қорытынды: бұл сөйлемде базалық жағдай жоқ, сондықтан ол шексіз рекурсия. Ал біз бүгін рекурсияның тоқтау шартын — базалық жағдайды — білдік.');


  // ===================== Қосымша слайдтар (уақыт қалса) =====================
  section('Қосымша слайдтар');
  s = S('SECTION');
  s.addText('+', { placeholder: 'body' });
  s.addText('Қосымша слайдтар (уақыт қалса)', { placeholder: 'title' });
  s.addNotes('Бұл слайдтар негізгі сабаққа кірмейді: рекурсивті объектілер, фрактал, стек, рекурсия мен цикл. Уақыт қалса немесе оқушылар сұраса пайдаланамыз.');

  s = S('CONTENT');
  s.addText('Жеті атадағы екі идея', { placeholder: 'title' });
  ['Мен', '1-ата (әке)', '2-ата', '3-ата', '4-ата', '5-ата', '6-ата', '7-ата: тоқта'].forEach((t, i) => {
    const fill = i === 0 ? C.text2 : i === 7 ? C.accent3 : C.background2;
    s.addText(t, { shape: pres.ShapeType.roundRect, rectRadius: 0.2, x: 0.8, y: 1.5 + i * 0.66, w: 3.0, h: 0.5, fill: { color: fill }, color: (i === 0 || i === 7) ? C.background1 : C.text2, bold: true, fontSize: 16, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Буын ' + t });
  });
  s.addShape(pres.ShapeType.line, { x: 4.1, y: 1.75, w: 0, h: 4.6, line: { color: HEX.accent2, width: 2.5, endArrowType: 'triangle' }, objectName: 'Буын стрелкасы' });
  card(s, 4.6, 1.5, 8.1, 2.45, C.accent6, 'Рекурсивті қадам карточкасы');
  tag(s, 'рекурсивті қадам', 4.95, 1.8, 2.6, C.accent2, C.background1);
  body(s, '«Менің жеті атам» = менің әкем + әкемнің алты атасы. Сұрақ сол күйі қалады, тек бір буын жоғары көтеріледі: 7 → 6 → 5 → …', 4.95, 2.35, 7.4, 1.45, { fontSize: 20 });
  card(s, 4.6, 4.2, 8.1, 2.45, C.accent5, 'Базалық жағдай карточкасы');
  tag(s, 'базалық жағдай', 4.95, 4.5, 2.6, C.accent3, C.background1);
  body(s, 'Бір ғана ата сұралса, жауап бірден белгілі: ол — әкесі. Әрі қарай сұрамаймыз, процесс тоқтайды.', 4.95, 5.05, 7.4, 1.45, { fontSize: 20 });
  s.addNotes('2 минут. Бүгінгі ең маңызды екі термин. Тақтаға жазып қоямыз: РЕКУРСИВТІ ҚАДАМ және БАЗАЛЫҚ ЖАҒДАЙ. Кез келген рекурсия осы екеуінен тұрады. «Жеті ата» есебі «алты ата» есебіне келтірілді: дәл сондай, бірақ кішірек есеп. Сұрақ: «Егер тоқтайтын жер болмаса не болар еді?» Жауап: «Оның әкесі кім?» деген сұрақ шексіз қайталанар еді.');

  s = S('CONTENT');
  s.addText('Рекурсивті объект дегеніміз не?', { placeholder: 'title' });
  card(s, 0.6, 1.5, 12.1, 2.6, C.background2, 'Анықтама карточкасы');
  body(s, [
    { text: 'Рекурсивті объект', options: { bold: true, color: C.text2 } },
    { text: ' — құрылымы немесе анықтамасы өзінің кішірек (қарапайым) нұсқасы арқылы берілетін объект.' }
  ], 1.0, 1.85, 11.3, 1.9, { fontSize: 28, valign: 'middle', fontFace: THEME.headFontFace });
  card(s, 0.6, 4.4, 5.9, 2.3, C.accent6, 'Рекурсия карточкасы');
  body(s, [{ text: 'Рекурсия', options: { bold: true, breakLine: true } }, { text: 'объектіні немесе процесті өзі арқылы анықтау тәсілі' }], 0.95, 4.7, 5.2, 1.8, { fontSize: 20 });
  card(s, 6.8, 4.4, 5.9, 2.3, C.accent6, 'Шығу тегі карточкасы');
  body(s, [{ text: 'Сөздің шығу тегі', options: { bold: true, breakLine: true } }, { text: 'латынша recursio — «қайта оралу»' }], 7.15, 4.7, 5.2, 1.8, { fontSize: 20 });
  s.addNotes('Анықтаманы оқушылар жұмыс парағына жазады. Сөздің мағынасына назар аудартамыз: «қайта оралу» — объект өзіне, бірақ кішірек түрде қайта оралады.');

  s = S('CONTENT');
  s.addText('Рекурсивті объектілерге мысалдар', { placeholder: 'title' });
  const ex = [
    [IC.doll, 'Шежіре', 'Адамның аталары = әкесі + әкесінің аталары. 7-ата — базалық жағдай'],
    [IC.mirror, 'Қарама-қарсы екі айна', 'Бейненің ішінде тағы бейне (Дросте эффектісі)'],
    [IC.folder, 'Компьютердегі қалталар', 'Қалтаның ішінде қалта. Бос қалта — базалық жағдай'],
    [IC.tree, 'Ағаш', 'Ағаш = дің + кішірек «ағаштар» (бұтақтар)'],
    [IC.nums, 'Натурал сандар', '1 — натурал сан; n натурал болса, n + 1 де натурал'],
    [SIER[3], 'Фрактал', 'Серпинский үшбұрышы үш кішірек өзінен тұрады']
  ];
  ex.forEach(([img, t, d], i) => {
    const x = 0.6 + (i % 3) * 4.1, y = 1.5 + Math.floor(i / 3) * 2.7;
    card(s, x, y, 3.9, 2.5, C.background2, 'Мысал: ' + t);
    s.addImage({ data: img, x: x + 0.3, y: y + 0.3, w: i === 5 ? 0.9 : 0.8, h: i === 5 ? 0.78 : 0.8, objectName: 'Иконка: ' + t });
    body(s, t, x + 1.35, y + 0.3, 2.4, 0.8, { fontSize: 19, bold: true, valign: 'middle' });
    body(s, d, x + 0.3, y + 1.25, 3.3, 1.1, { fontSize: 16 });
  });
  s.addNotes('4 минут. Әр мысалда «Мұнда кішірек көшірме қайда? Базалық жағдай қайсы?» деп сұраймыз. Содан кейін оқушылардан өз мысалдарын сұраймыз (мысалы: қырыққабат жапырағы, брокколи-романеско, ертегінің ішіндегі ертегі, отбасылық шежіре).');

  s = S('CONTENT');
  s.addText('Фрактал: рекурсияны көзбен көреміз', { placeholder: 'title' });
  [0, 1, 2, 3].forEach(d => {
    const x = 0.6 + d * 3.1;
    s.addImage({ data: SIER[d], x: x + 0.1, y: 1.6, w: 2.7, h: 2.34, objectName: 'Серпинский тереңдігі ' + d });
    body(s, [{ text: 'тереңдік ' + d, options: { bold: true, breakLine: true } }, { text: Math.pow(3, d) + ' үшбұрыш', options: { color: C.accent2 } }], x, 4.1, 2.9, 0.8, { fontSize: 18, align: 'center' });
  });
  card(s, 0.6, 5.2, 12.1, 1.6, C.background2, 'Ереже карточкасы');
  tag(s, 'базалық жағдай', 0.9, 5.45, 2.4, C.accent3, C.background1);
  body(s, 'тереңдік 0 болса — жай үшбұрыш саламыз', 3.5, 5.45, 9.0, 0.4, { fontSize: 18 });
  tag(s, 'рекурсивті қадам', 0.9, 6.05, 2.4, C.accent2, C.background1);
  body(s, 'әйтпесе үшбұрышты 3 кішірек үшбұрышқа бөліп, әрқайсысын сол ережемен саламыз', 3.5, 6.05, 9.0, 0.6, { fontSize: 18 });
  s.addNotes('3 минут. Оқушылар student.html-дегі жүгірткіні жылжытады. Әр қадам алдында «Келесі тереңдікте неше үшбұрыш болады?» деп сұраймыз: 1, 3, 9, 27, 81 (3-тің дәрежелері). Қорытынды: бүкіл сурет бір ғана ережемен салынады, бірақ ереже өзін кішірек өлшеммен қайта қолданады.');

  s = S('CONTENT');
  s.addText('Математикадағы рекурсивті анықтама', { placeholder: 'title' });
  body(s, '4! = 1 · 2 · 3 · 4 = 24. Енді осы анықтаманы рекурсивті түрде жазайық:', 0.6, 1.45, 12, 0.5, { fontSize: 20 });
  card(s, 0.6, 2.2, 12.1, 2.4, C.background2, 'Формула карточкасы');
  body(s, 'n! =', 1.0, 2.6, 1.6, 1.6, { fontSize: 40, valign: 'middle', fontFace: 'Cambria Math', bold: true });
  body(s, '1,   егер n = 1', 2.8, 2.55, 5.2, 0.7, { fontSize: 28, valign: 'middle', fontFace: 'Cambria Math' });
  body(s, 'n · (n − 1)!,   егер n > 1', 2.8, 3.5, 5.6, 0.7, { fontSize: 28, valign: 'middle', fontFace: 'Cambria Math' });
  tag(s, 'базалық жағдай', 9.3, 2.7, 2.8, C.accent3, C.background1);
  tag(s, 'рекурсивті қадам', 9.3, 3.65, 2.8, C.accent2, C.background1);
  body(s, 'Есеп әр қадамда кішірейіп, базалық жағдайға жетеді:', 0.6, 4.9, 12, 0.5, { fontSize: 20 });
  addOut(s, '4! = 4 · 3! = 4 · 3 · 2! = 4 · 3 · 2 · 1! = 4 · 3 · 2 · 1 = 24', 0.6, 5.5, 12.1, 1.0, { size: 19 });
  s.addNotes('3 минут. Ең маңызды ой: 4!-ді есептеу үшін 3!-ді білу жеткілікті, 3! үшін — 2!, ал 1! = 1 екені бірден белгілі. Анықтама өзіне сілтейді, бірақ әрдайым кішірек санға. Математикада 0! = 1 деп те анықталады; бүгін қарапайымдылық үшін n ≥ 1 аламыз.');

  s = S('CONTENT');
  s.addText('Рекурсивті алгоритм мен функция', { placeholder: 'title' });
  body(s, [
    { text: 'Рекурсивті алгоритм', options: { bold: true, color: C.text2 } },
    { text: ' — есепті өзімен бірдей, бірақ кішірек есепке келтіріп шешетін алгоритм.', options: { breakLine: true } },
    { text: ' ', options: { breakLine: true, fontSize: 10 } },
    { text: 'Рекурсивті функция', options: { bold: true, color: C.text2 } },
    { text: ' — өз денесінде өзін-өзі шақыратын функция.' }
  ], 0.6, 1.6, 5.4, 4.0, { fontSize: 22 });
  addCode(s, 'def factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))', 6.4, 1.6, 6.3, 3.0, { size: 18, name: 'Факториал коды' });
  tag(s, 'базалық жағдай: 2–3 жолдар', 6.4, 4.85, 3.6, C.accent3, C.background1);
  tag(s, 'рекурсивті қадам: 4-жол', 6.4, 5.35, 3.6, C.accent2, C.background1);
  addOut(s, '24', 10.3, 4.85, 2.4, 0.88, { size: 20 });
  body(s, 'Математикалық анықтама Python-ға жолма-жол аударылды', 0.6, 6.25, 12, 0.5, { fontSize: 18, italic: true, color: C.text2 });
  s.addNotes('3 минут. Алдыңғы слайдтағы формуланы кодпен жолма-жол салыстырамыз: «егер n = 1 болса, 1» → if n == 1: return 1; «n · (n − 1)!» → return n * factorial(n - 1). Оқушылардан кодтан базалық жағдай мен рекурсивті қадамды көрсетуді сұраймыз.');

  s = S('CONTENT');
  s.addText('Дұрыс рекурсияның үш ережесі', { placeholder: 'title' });
  [['Базалық жағдай бар', 'Кемінде бір шарт функцияны өзін шақырмай тоқтатады', C.accent3],
   ['Аргумент кішірейеді', 'Әр шақыруда аргумент базалық жағдайға жақындайды және оған міндетті түрде жетеді', C.accent2],
   ['Нәтиже қолданылады', 'Рекурсивті шақырудың нәтижесі пайдаланылады: көбіне return арқылы', C.accent1]].forEach(([t, d, col], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.9, 4.8, C.background2, 'Ереже ' + (i + 1));
    circleNum(s, i + 1, x + 0.35, 1.95, 0.9, col);
    body(s, t, x + 0.35, 3.1, 3.2, 0.9, { fontSize: 24, bold: true, fontFace: THEME.headFontFace });
    body(s, d, x + 0.35, 4.05, 3.2, 2.1, { fontSize: 18 });
  });
  s.addNotes('2 минут. Әр ереженің бұзылуы — бүгінгі «Қатені тап» тапсырмасындағы бір қате: 1-ереже бұзылса — базалық жағдай жоқ; 2-ереже — f(n) орнына f(n - 1) жазылмаған немесе аргумент базалық жағдайдың «жанынан өтіп кетеді»; 3-ереже — return ұмытылған.');

  s = S('CONTENT');
  s.addText('Шақырулар стегі: factorial(4)', { placeholder: 'title' });
  const calls = [['factorial(4)', '4 * factorial(3)', '4 · 6 = 24'], ['factorial(3)', '3 * factorial(2)', '3 · 2 = 6'], ['factorial(2)', '2 * factorial(1)', '2 · 1 = 2'], ['factorial(1)', 'базалық жағдай', '1']];
  tag(s, '① тереңдікке түсу', 0.6, 1.45, 3.0, C.accent2, C.background1);
  tag(s, '② кері қайту', 8.8, 1.45, 3.0, C.accent3, C.background1);
  calls.forEach(([c, w, r], i) => {
    const y = 2.05 + i * 1.12, base = i === 3;
    card(s, 0.6, y, 6.3, 0.9, base ? C.accent5 : C.background2, 'Шақыру ' + c);
    body(s, [{ text: c, options: { bold: true, fontFace: 'Courier New' } }, { text: '   ' + (base ? '→ ' : 'күтеді: ') + w, options: { color: base ? C.accent3 : C.text2, fontFace: 'Courier New' } }], 0.85, y, 6.0, 0.9, { fontSize: 18, valign: 'middle' });
    card(s, 8.8, y, 3.9, 0.9, base ? C.accent5 : C.accent6, 'Нәтиже ' + c);
    body(s, 'қайтарады ' + r, 9.0, y, 3.6, 0.9, { fontSize: 18, valign: 'middle', bold: true, fontFace: 'Courier New' });
    s.addShape(pres.ShapeType.line, { x: 7.05, y: y + 0.45, w: 1.6, h: 0, line: { color: '9AA3B2', width: 1.5, dashType: 'dash', beginArrowType: 'triangle' }, objectName: 'Нәтиже стрелкасы ' + (i + 1) });
  });
  s.addShape(pres.ShapeType.line, { x: 0.35, y: 2.15, w: 0, h: 4.1, line: { color: HEX.accent2, width: 3, endArrowType: 'triangle' }, objectName: 'Төмен стрелка' });
  s.addShape(pres.ShapeType.line, { x: 12.95, y: 2.15, w: 0, h: 4.1, line: { color: HEX.accent3, width: 3, beginArrowType: 'triangle' }, objectName: 'Жоғары стрелка' });
  body(s, 'Стек — табақтар үйіндісі: соңғы қойылған шақыру бірінші аяқталады', 0.6, 6.55, 12, 0.45, { fontSize: 17, italic: true, color: C.text2 });
  s.addNotes('4 минут — ең маңызды слайд. student.html-дегі «Келесі қадам» батырмасымен де көрсетуге болады. Сол жақ: тереңдікке түсу. factorial(4) өзін-өзі аяқтай алмайды, factorial(3) нәтижесін КҮТЕДІ (қайталаудағы a() мен b() сияқты). Python әр күтіп тұрған шақыруды өз n мәнімен бірге стекке жазады. factorial(1) — базалық жағдай, ол бірден 1 қайтарады. Оң жақ: кері қайту. Нәтиже төменнен жоғары көтеріледі: 1 → 2 → 6 → 24. Сұрақ: «Неше шақыру болды?» (4) «Бір мезгілде стекте ең көбі неше шақыру тұрды?» (4 — бұл рекурсия тереңдігі).');

  s = S('CONTENT');
  s.addText('Рекурсия мен цикл', { placeholder: 'title' });
  addCode(s, 'def factorial_rec(n):\n    if n == 1:\n        return 1\n    return n * factorial_rec(n - 1)', 0.6, 1.45, 6.0, 1.9, { size: 15, name: 'Рекурсивті шешім' });
  addCode(s, 'def factorial_loop(n):\n    result = 1\n    for i in range(2, n + 1):\n        result = result * i\n    return result', 6.75, 1.45, 5.95, 1.9, { size: 15, name: 'Циклдық шешім' });
  const th = { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 16 };
  const td = { fontSize: 15, color: C.text1 };
  s.addTable([
    [{ text: '', options: th }, { text: 'Рекурсия', options: th }, { text: 'Цикл', options: th }],
    [{ text: 'Идея', options: Object.assign({ bold: true }, td) }, { text: 'есепті өзінің кішірек нұсқасына келтіру', options: td }, { text: 'әрекетті шарт орындалғанша қайталау', options: td }],
    [{ text: 'Тоқтау', options: Object.assign({ bold: true }, td) }, { text: 'базалық жағдай', options: td }, { text: 'цикл шарты', options: td }],
    [{ text: 'Жад', options: Object.assign({ bold: true }, td) }, { text: 'әр шақыру стекте орын алады', options: td }, { text: 'қосымша жад аз', options: td }],
    [{ text: 'Қашан ыңғайлы', options: Object.assign({ bold: true }, td) }, { text: 'ағаштар, қалталар, фракталдар', options: td }, { text: 'қарапайым қайталаулар', options: td }]
  ], { x: 0.6, y: 3.6, w: 12.1, colW: [2.4, 4.85, 4.85], rowH: 0.55, border: { type: 'solid', pt: 1, color: 'D5DCE6' }, fill: { color: C.background1 }, objectName: 'Салыстыру кестесі' });
  s.addNotes('1 минут, қысқаша. Екі шешім де дұрыс. Рекурсия есептің өзі рекурсивті болғанда табиғи (фрактал, қалталар); цикл үлкен мәндерде тиімдірек, себебі стек шектеулі.');

  s = S('CONTENT');
  s.addText('Рекурсивті функцияны жазудың 4 сұрағы', { placeholder: 'title' });
  [['Ең қарапайым жағдай қандай?', 'n = 1, бос жол, бір таңбалы сан → базалық жағдай'],
   ['Есепті қалай кішірейтемін?', 'n → n − 1, n → n // 10, жол → бір таңбасыз жол'],
   ['Үлкен есептің жауабын қалай құрамын?', 'кішірек есептің жауабы дайын деп есепте: n! = n · (n − 1)!'],
   ['Базалық жағдайға жете ме?', 'бірнеше мәнмен қолмен тексер']].forEach(([t, d], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.6, 2.9, 4.9, i % 2 ? C.accent6 : C.background2, 'Қадам ' + (i + 1));
    circleNum(s, i + 1, x + 0.3, 1.9, 0.8, i % 2 ? C.accent2 : C.accent1);
    body(s, t, x + 0.3, 2.95, 2.35, 1.5, { fontSize: 20, bold: true });
    body(s, d, x + 0.3, 4.5, 2.35, 1.8, { fontSize: 16 });
  });
  s.addNotes('Қорытынды алгоритм: кез келген рекурсивті функцияны жазарда осы 4 сұраққа жауап береміз. Келесі кезеңде оны mystery функциясы мен reverse функциясында қолданамыз.');

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('written', OUT);
})();
