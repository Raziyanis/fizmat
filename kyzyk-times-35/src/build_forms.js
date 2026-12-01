// Printable forms for «Қызық Times – Special Edition 35»: team answer sheets, jury sheets, secretary sheets (A4, .docx)
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType, WidthType,
  BorderStyle, ShadingType, VerticalAlign, PageBreak, Header, Footer, TableLayoutType, HeightRule
} = require('docx');

const DIR = __dirname;
const LOGO = fs.readFileSync(path.join(DIR, '..', 'logo.png'));   // 1400 x 860
const NAVY = '0B1F3A', TEAL = '0A7F95', GOLD = 'B07800', SKY = 'E3F6FA', GREY = '5B6B80', LINE = '8FA9C7';
const PAGE_W = 11906, MARGIN = 1000, CONTENT = PAGE_W - 2 * MARGIN;   // A4, ~1.75 cm margins

const border = { style: BorderStyle.SINGLE, size: 6, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

const t = (text, o = {}) => new TextRun({ text, font: 'Arial', size: o.size || 22, bold: o.bold, italics: o.italics, color: o.color || NAVY });
const p = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [runs], alignment: o.align, spacing: { before: o.before || 0, after: o.after === undefined ? 80 : o.after }, keepNext: o.keepNext });

function cell(content, width, o = {}) {
  const kids = (Array.isArray(content) ? content : [content]).map(c => typeof c === 'string' ? p(t(c, { bold: o.bold, size: o.size, color: o.color }), { align: o.align, after: 0 }) : c);
  return new TableCell({
    children: kids, width: { size: width, type: WidthType.DXA }, borders: o.noBorder ? noBorders : borders,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: o.valign || VerticalAlign.CENTER,
    columnSpan: o.span
  });
}
function table(widths, rows, o = {}) {
  const sum = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: sum, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
    rows: rows.map((r, i) => new TableRow({
      children: r, tableHeader: o.header && i === 0, cantSplit: true,
      height: o.rowH && i > 0 ? { value: o.rowH, rule: HeightRule.ATLEAST } : undefined
    }))
  });
}
function headRow(labels, widths) { return labels.map((l, i) => cell(l, widths[i], { bold: true, size: 18, fill: SKY, color: NAVY, align: AlignmentType.CENTER })); }

function banner(kicker, title, sub) {
  // logo left, titles right (borderless table)
  const lw = 2300, rw = CONTENT - lw;
  return [table([lw, rw], [[
    cell(p(new ImageRun({ type: 'png', data: LOGO, transformation: { width: 140, height: 86 } }), { after: 0 }), lw, { noBorder: true }),
    cell([
      p(t(kicker, { size: 17, bold: true, color: GOLD }), { after: 40 }),
      p(t(title, { size: 34, bold: true }), { after: 40 }),
      sub ? p(t(sub, { size: 20, color: TEAL }), { after: 0 }) : p(t(''), { after: 0 })
    ], rw, { noBorder: true })
  ]])];
}
function line(label, width) {
  return p([t(label + ' ', { bold: true }), t('_'.repeat(width), { color: LINE })], { after: 120 });
}
function rule() { return new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: 'FEC50C', space: 4 } }, spacing: { after: 160 } }); }
function footer(text) {
  return { default: new Footer({ children: [p(t(text, { size: 15, color: GREY }), { align: AlignmentType.CENTER, after: 0 })] }) };
}
const pb = () => new Paragraph({ children: [new PageBreak()] });
const section = (children, foot) => ({ properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 800, bottom: 800, left: MARGIN, right: MARGIN } } }, footers: footer(foot), children });

// ===================================================================== 1. Team answer sheets
function teamHeader(round, title, ru, rules) {
  return [
    ...banner('ROUND ' + round + ' · ЖАУАП ПАРАҒЫ · ЛИСТ ОТВЕТОВ', title, ru),
    rule(),
    table([CONTENT * 0.62, CONTENT * 0.38].map(Math.round), [[
      cell([p([t('Команда атауы · Название: ', { bold: true }), t('_'.repeat(22), { color: LINE })], { after: 0 })], Math.round(CONTENT * 0.62), { noBorder: true }),
      cell([p([t('Сынып · Класс: ', { bold: true }), t('_'.repeat(8), { color: LINE })], { after: 0 })], Math.round(CONTENT * 0.38), { noBorder: true })
    ]]),
    p(t(rules, { size: 19, color: GREY, italics: true }), { before: 120, after: 160 })
  ];
}
function scoreFoot(max) {
  return [p(t(''), { after: 120 }),
    table([CONTENT - 3400, 3400], [[
      cell(p(t('Төмендегі бағанды қазылар/хатшы толтырады · Заполняет секретарь', { size: 16, color: GREY, italics: true }), { after: 0 }), CONTENT - 3400, { noBorder: true }),
      cell([p([t('Ұпай · Баллы: ', { bold: true }), t('_____ / ' + max, { bold: true })], { align: AlignmentType.RIGHT, after: 0 })], 3400, { fill: SKY })
    ]])];
}
function answerTable(n, ph, pts) {
  const w = [700, CONTENT - 700 - 1300, 1300];
  const rows = [headRow(['№', 'Жауап · Ответ' + (ph ? ' (' + ph + ')' : ''), 'Белгі · Отметка'], w)];
  for (let i = 1; i <= n; i++) rows.push([cell(String(i), w[0], { bold: true, align: AlignmentType.CENTER, size: 24 }), cell('', w[1]), cell('✓ / ✗', w[2], { align: AlignmentType.CENTER, color: LINE, size: 18 })]);
  return table(w, rows, { header: true, rowH: n > 5 ? 900 : 1500 });
}
function tfTable() {
  const w = [700, 3200, 3200, CONTENT - 700 - 6400];
  const rows = [headRow(['№', 'Ақиқат · Правда', 'Жалған · Ложь', 'Белгі · Отметка'], w)];
  for (let i = 1; i <= 10; i++) rows.push([
    cell(String(i), w[0], { bold: true, align: AlignmentType.CENTER, size: 24 }),
    cell('☐', w[1], { align: AlignmentType.CENTER, size: 36 }), cell('☐', w[2], { align: AlignmentType.CENTER, size: 36 }),
    cell('✓ / ✗', w[3], { align: AlignmentType.CENTER, color: LINE, size: 18 })]);
  return table(w, rows, { header: true, rowH: 860 });
}
function bigBox(label, hint, h) {
  return [p([t(label, { bold: true }), hint ? t('  ' + hint, { size: 18, color: GREY }) : t('')], { before: 160, after: 60, keepNext: true }),
    new Table({ width: { size: CONTENT, type: WidthType.DXA }, columnWidths: [CONTENT], layout: TableLayoutType.FIXED,
      rows: [new TableRow({ height: { value: h, rule: HeightRule.EXACT }, cantSplit: true, children: [cell('', CONTENT)] })] })];
}

const team = [];
team.push(...teamHeader(1, 'БӘЙГЕ', 'Блиц-сұрақтар · Блиц-вопросы об истории независимого Казахстана',
  'Сұрақтар экранда. Әр сұраққа — 10 секунд. Жауапты сәйкес нөмірге жазыңыз. Әр дұрыс жауап — 1 ұпай. · Вопросы на экране, 10 секунд на каждый, 1 балл за верный ответ.'));
team.push(answerTable(10, '', 1), ...scoreFoot(10), pb());
team.push(...teamHeader(2, 'КӨР ДЕ ТАП!', 'Суретте не / кім бейнеленген? · Что или кто изображён?',
  'Әр суретке — 20 секунд. Әр дұрыс жауап — 2 ұпай. · На каждый слайд 20 секунд, 2 балла за верный ответ.'));
team.push(answerTable(5, 'не / кім? · что / кто?', 2), ...scoreFoot(10), pb());
team.push(...teamHeader(3, 'ӘУЕНДІ ТАП!', 'Музыкалық викторина · Музыкальная викторина',
  'Әуенді тыңдап, орындаушыны немесе ән атауын жазыңыз. Әр дұрыс жауап — 2 ұпай. · Назовите исполнителя или песню, 2 балла за верный ответ.'));
team.push(answerTable(5, 'орындаушы / ән атауы · исполнитель / песня', 2), ...scoreFoot(10), pb());
team.push(...teamHeader(4, 'AI СЕНЕСІҢ БЕ?', 'Ақиқат па, жалған ба? · Правда или ложь?',
  'ЖИ айтқан 10 тұжырымды оқып, әрқайсысына бір торкөзді белгілеңіз (✓). Талқылауға — 15 секунд. Әр дұрыс жауап — 1 ұпай. · Отметьте одну клетку, 1 балл за верный ответ.'));
team.push(tfTable(), ...scoreFoot(10), pb());
team.push(...teamHeader(5, 'ҚЫЗЫҚ ТАПСЫРМА', 'Шығармашылық тапсырма · Творческое задание',
  'Барлығына бір тапсырма: карточкадағы оқиға күнінен 30 секундтық «тікелей эфир». Әр қатысушының рөлі бар, оқиға мен жыл айтылады, соңында 35 жылдыққа тілек. Дайындық — 1 минут (бәрі бір мезгілде). Бағалау: сәйкестік — 2, түпнұсқалық — 2, қатысу — 1.'));
team.push(table([4200, CONTENT - 4200], [[
  cell([p([t('Карточка № ', { bold: true, size: 26 }), t('______', { size: 26, color: LINE })], { after: 0 })], 4200),
  cell(p(t('Таңдалған карточка нөмірін жазыңыз · Номер выбранной карточки', { size: 18, color: GREY }), { after: 0 }), CONTENT - 4200)
]]));
team.push(...bigBox('Оқиға және жыл · Событие и год', '', 700));
team.push(...bigBox('Рөлдер · Роли', '(жүргізуші, тілші, куәгерлер… · ведущий, корреспондент, очевидцы…)', 1500));
team.push(...bigBox('Эфир жоспары · План эфира', '(30 секунд)', 1700));
team.push(...bigBox('35 жылдыққа тілек · Пожелание к 35-летию', '', 800), ...scoreFoot(5), pb());
team.push(...teamHeader(6, 'БОЛАШАҚ ҚАЗАҚСТАН', 'Тәуелсіздікке 50 жыл · 2041: сіздің идеяңыз · ваша идея',
  'Мәселе карточкасын алып, оны 2041 жылға (тәуелсіздіктің 50 жылдығы) дейін шешетін идея ұсыныңдар: қосымша, робот, AI-сервис не жоба. Дайындық — 4 минут, таныстыру — 1 минутқа дейін. Бағалау: өзектілігі — 3, түпнұсқалығы — 4, шынайылығы мен пайдасы — 4, таныстыру — 4.'));
team.push(...bigBox('Идеяның атауы · Название идеи', '', 700));
team.push(...bigBox('Мәселе карточкасы № ____ · Қандай мәселе? · Какая проблема?', '', 1700));
team.push(...bigBox('Шешім қалай жұмыс істейді? · Как работает решение?', '', 2500));
team.push(...bigBox('Қазақстанға пайдасы · Польза для Казахстана', '', 1500));
team.push(...scoreFoot(15));

// ===================================================================== 2. Jury sheets (one page per juror)
const JURORS = ['Игілік Б.Т.', 'Кабланбекова Б.А.', 'Агадилова М.А.'];
const TEAMS = 6;
function juryTable(crit, max) {
  const first = 2600, totW = 1100;
  const cw = Math.floor((CONTENT - first - totW) / crit.length);
  const w = [first, ...crit.map(() => cw), CONTENT - first - totW - cw * crit.length + totW];
  const rows = [headRow(['Команда', ...crit.map(c => c[0] + ' (0–' + c[1] + ')'), 'Барлығы (' + max + ')'], w)];
  for (let i = 1; i <= TEAMS; i++) rows.push([cell(i + '.', w[0], { color: GREY }), ...crit.map((c, k) => cell('', w[k + 1])), cell('', w[w.length - 1], { fill: SKY })]);
  return table(w, rows, { header: true, rowH: 500 });
}
const jury = [];
JURORS.forEach((name, idx) => {
  jury.push(...banner('ҚАЗЫЛАРДЫҢ БАҒАЛАУ ПАРАҒЫ · ЛИСТ ОЦЕНИВАНИЯ ЖЮРИ', name, 'Раунд 5 және 6 · номинациялар'));
  jury.push(rule());
  jury.push(p(t('Әр команданы өз бетіңізше бағалаңыз. Раунд ұпайы — үш қазының орташа бағасы. Команда атауын бірінші бағанға жазыңыз. · Оценивайте независимо; итог раунда — среднее трёх членов жюри.', { size: 18, color: GREY, italics: true }), { after: 140 }));
  jury.push(p(t('Раунд 5 · ҚЫЗЫҚ ТАПСЫРМА (5 ұпай)', { bold: true, size: 24 }), { after: 80, keepNext: true }));
  jury.push(juryTable([['Тапсырмаға сәйкестік', 2], ['Түпнұсқалық', 2], ['Команданың қатысуы', 1]], 5));
  jury.push(p([t('Шкала: ', { bold: true, size: 15, color: GOLD }), t('Сәйкестік 2 — барлық шарт (оқиға мен жыл, 30 с, тілек), 1 — бір шарт бұзылды, 0 — орындалмады. Түпнұсқалық 2 — тың идея, әзіл, рөлдер ойластырылған, 1 — қарапайым, 0 — жаттанды. Қатысу 1 — барлығы рөл алды, 0 — 1–2 адам. 30 с асса — сәйкестік ≤ 1.', { size: 15, color: GREY })], { before: 60, after: 0 }));
  jury.push(p(t('Раунд 6 · БОЛАШАҚ ҚАЗАҚСТАН (15 ұпай)', { bold: true, size: 24 }), { before: 160, after: 80, keepNext: true }));
  jury.push(juryTable([['Мәселенің өзектілігі', 3], ['Шешімнің түпнұсқалығы', 4], ['Шынайылығы мен пайдасы', 4], ['Таныстыру және командалық жұмыс', 4]], 15));
  jury.push(p(t('Номинацияларға дауыс · Голос за номинации', { bold: true, size: 24 }), { before: 240, after: 80, keepNext: true }));
  const nw = [4600, CONTENT - 4600];
  jury.push(table(nw, [
    headRow(['Номинация', 'Команда'], nw),
    [cell('«Үздік тапқыр команда»', nw[0]), cell('', nw[1])],
    [cell('«Ең креативті команда»', nw[0]), cell('', nw[1])],
    [cell('«Үздік капитан» (команда / есімі)', nw[0]), cell('', nw[1])]
  ], { header: true, rowH: 460 }));
  jury.push(p([t('Қолы · Подпись: ', { bold: true }), t('____________________', { color: LINE })], { before: 180, after: 0, align: AlignmentType.RIGHT }));
  if (idx < JURORS.length - 1) jury.push(pb());
});

// ===================================================================== 3. Secretary sheets
function marksRow(label, n, pts, max) {
  // label | n boxes | total
  const lw = 2400, tw = 1300, bw = Math.floor((CONTENT - lw - tw) / 10);
  const w = [lw, ...Array(10).fill(bw), CONTENT - lw - tw - bw * 10 + tw];
  const head = [cell('', w[0], { noBorder: false, fill: SKY }), ...Array.from({ length: 10 }, (_, i) => cell(i < n ? String(i + 1) : '', w[i + 1], { bold: true, size: 16, fill: SKY, align: AlignmentType.CENTER })), cell('Ұпай', w[11], { bold: true, size: 16, fill: SKY, align: AlignmentType.CENTER })];
  const body = [cell([p(t(label, { bold: true, size: 19 }), { after: 0 }), p(t('дұрыс = ' + pts + ' ұпай', { size: 15, color: GREY }), { after: 0 })], w[0]),
    ...Array.from({ length: 10 }, (_, i) => cell(i < n ? '' : '', w[i + 1], { fill: i < n ? undefined : 'EEF2F5' })),
    cell('___ / ' + max, w[11], { align: AlignmentType.CENTER, bold: true })];
  return table(w, [head, body], { rowH: 560 });
}
function jurorRow(label, max) {
  const lw = 2400, tw = 1300, rest = CONTENT - lw - tw;
  const jw = Math.floor(rest / 5);
  const w = [lw, jw, jw, jw, jw, rest - 4 * jw, tw];
  const head = [cell('', w[0], { fill: SKY }), ...JURORS.map((j, k) => cell(j, w[k + 1], { bold: true, size: 15, fill: SKY, align: AlignmentType.CENTER })),
    cell('Орташа', w[4], { bold: true, size: 15, fill: SKY, align: AlignmentType.CENTER }), cell('± түзету', w[5], { bold: true, size: 15, fill: SKY, align: AlignmentType.CENTER }),
    cell('Ұпай', w[6], { bold: true, size: 16, fill: SKY, align: AlignmentType.CENTER })];
  const body = [cell([p(t(label, { bold: true, size: 19 }), { after: 0 }), p(t('қазылардың орташасы', { size: 15, color: GREY }), { after: 0 })], w[0]),
    cell('/ ' + max, w[1], { align: AlignmentType.RIGHT, color: LINE, size: 16 }), cell('/ ' + max, w[2], { align: AlignmentType.RIGHT, color: LINE, size: 16 }), cell('/ ' + max, w[3], { align: AlignmentType.RIGHT, color: LINE, size: 16 }),
    cell('', w[4]), cell('', w[5]), cell('___ / ' + max, w[6], { align: AlignmentType.CENTER, bold: true })];
  return table(w, [head, body], { rowH: 620 });
}
const sec = [];
for (let n = 1; n <= TEAMS; n++) {
  sec.push(...banner('ХАТШЫНЫҢ БАҒАЛАУ ПАРАҒЫ · ЛИСТ СЕКРЕТАРЯ', 'Команда № ' + n, 'Бұхарбаева А.Б. · ұпайларды санау және бекіту'));
  sec.push(rule());
  sec.push(table([Math.round(CONTENT * 0.6), CONTENT - Math.round(CONTENT * 0.6)], [[
    cell(p([t('Команда атауы: ', { bold: true }), t('_'.repeat(24), { color: LINE })], { after: 0 }), Math.round(CONTENT * 0.6), { noBorder: true }),
    cell(p([t('Сынып: ', { bold: true }), t('_'.repeat(5), { color: LINE }), t('  Капитан: ', { bold: true }), t('_'.repeat(9), { color: LINE })], { after: 0 }), CONTENT - Math.round(CONTENT * 0.6), { noBorder: true })
  ]]));
  sec.push(p(t('Сұрақ торкөзіне: ✓ — дұрыс, ✗ — қате. Раунд ұпайы = дұрыс жауаптар саны × ұпай. · В клетки: ✓ верно, ✗ неверно.', { size: 17, color: GREY, italics: true }), { before: 100, after: 120 }));
  sec.push(marksRow('1 · Бәйге', 10, 1, 10), p(t(''), { after: 60 }));
  sec.push(marksRow('2 · Көр де тап!', 5, 2, 10), p(t(''), { after: 60 }));
  sec.push(marksRow('3 · Әуенді тап!', 5, 2, 10), p(t(''), { after: 60 }));
  sec.push(marksRow('4 · AI сенесің бе?', 10, 1, 10), p(t(''), { after: 60 }));
  sec.push(jurorRow('5 · Қызық тапсырма', 5), p(t(''), { after: 60 }));
  sec.push(jurorRow('6 · Болашақ Қазақстан', 15), p(t(''), { after: 120 }));
  const sw = [Math.round(CONTENT / 3), Math.round(CONTENT / 3), CONTENT - 2 * Math.round(CONTENT / 3)];
  sec.push(table(sw, [[
    cell([p(t('БАРЛЫҒЫ · ИТОГО', { bold: true, size: 20 }), { after: 40 }), p(t('_____ / 60', { bold: true, size: 32 }), { after: 0 })], sw[0], { fill: 'FFF6D6' }),
    cell([p(t('ОРЫН · МЕСТО', { bold: true, size: 20 }), { after: 40 }), p(t('_____', { bold: true, size: 32 }), { after: 0 })], sw[1], { fill: 'FFF6D6' }),
    cell([p(t('Номинация', { bold: true, size: 20 }), { after: 40 }), p(t('__________________', { size: 22, color: LINE }), { after: 0 })], sw[2], { fill: 'FFF6D6' })
  ]], { rowH: 900 }));
  sec.push(p([t('Хатшы · Секретарь: ', { bold: true }), t('Бұхарбаева А.Б.   ', {}), t('Қолы: ', { bold: true }), t('________________', { color: LINE })], { before: 240, align: AlignmentType.RIGHT }));
  sec.push(pb());
}
// summary page
sec.push(...banner('ХАТШЫ · ЖИЫНТЫҚ КЕСТЕ · СВОДНАЯ ТАБЛИЦА', 'Қорытынды нәтиже', 'Тәуелсіздікке 35 жыл · 9 желтоқсан 2026'));
sec.push(rule());
{
  const w = [500, 2600, 760, 760, 760, 760, 760, 760, 1100];
  w.push(CONTENT - w.reduce((a, b) => a + b, 0));
  const rows = [headRow(['№', 'Команда', 'Бәйге /10', 'Көр де тап /10', 'Әуен /10', 'AI /10', 'Қызық /5', 'Болашақ /15', 'Барлығы /60', 'Орын'], w)];
  for (let i = 1; i <= 8; i++) rows.push(w.map((x, k) => cell(k === 0 ? String(i) : '', x, { align: AlignmentType.CENTER, color: GREY, fill: k === 8 ? 'FFF6D6' : undefined })));
  sec.push(table(w, rows, { header: true, rowH: 620 }));
}
sec.push(p(t('Номинациялар · шешім', { bold: true, size: 24 }), { before: 260, after: 80, keepNext: true }));
{
  const w = [3600, 3000, CONTENT - 6600];
  sec.push(table(w, [
    headRow(['Номинация', 'Команда', 'Қазылардың дауыстары (И / К / А)'], w),
    [cell('«Бас жүлде» (1 орын)', w[0]), cell('', w[1]), cell('— (ұпай бойынша)', w[2], { color: GREY, size: 18 })],
    [cell('«Үздік тапқыр команда»', w[0]), cell('', w[1]), cell('', w[2])],
    [cell('«Ең креативті команда»', w[0]), cell('', w[1]), cell('', w[2])],
    [cell('«Үздік капитан»', w[0]), cell('', w[1]), cell('', w[2])]
  ], { header: true, rowH: 560 }));
}
sec.push(p([t('Хатшы: ', { bold: true }), t('Бұхарбаева А.Б. ________   ', {}), t('Қазылар: ', { bold: true }), t('Игілік Б.Т. ______  Кабланбекова Б.А. ______  Агадилова М.А. ______', { size: 19 })], { before: 300 }));

// ===================================================================== 4. Paper cards for round 5 (2 x 3 on A4, cut along the dashed lines)
const EVENTS = [
  ['25 қазан 1990', '25 октября 1990', 'Мемлекеттік егемендік туралы декларация қабылданды', 'Принята Декларация о государственном суверенитете'],
  ['16 желтоқсан 1991', '16 декабря 1991', 'Қазақстан Республикасының Тәуелсіздігі жарияланды', 'Провозглашена независимость Республики Казахстан'],
  ['2 наурыз 1992', '2 марта 1992', 'Қазақстан Біріккен Ұлттар Ұйымына мүше болды', 'Казахстан стал членом Организации Объединённых Наций'],
  ['4 маусым 1992', '4 июня 1992', 'Мемлекеттік Ту мен Елтаңба бекітілді', 'Утверждены Государственный флаг и Государственный герб'],
  ['15 қараша 1993', '15 ноября 1993', 'Ұлттық валюта — теңге айналымға енгізілді', 'Введена в обращение национальная валюта — тенге'],
  ['10 желтоқсан 1997', '10 декабря 1997', 'Елорда Алматыдан Ақмолаға көшірілді', 'Столица перенесена из Алматы в Акмолу'],
];
const dash = { style: BorderStyle.DASHED, size: 6, color: '9AA9B8' };
const cardW = Math.floor(CONTENT / 2);
function cardCell(i) {
  const [dkz, dru, kz, ru] = EVENTS[i];
  return new TableCell({
    width: { size: cardW, type: WidthType.DXA }, borders: { top: dash, bottom: dash, left: dash, right: dash },
    margins: { top: 200, bottom: 160, left: 240, right: 240 }, verticalAlign: VerticalAlign.TOP,
    children: [
      p([new ImageRun({ type: 'png', data: LOGO, transformation: { width: 70, height: 43 } }), t('   ҚЫЗЫҚ ТАПСЫРМА · КАРТОЧКА ' + (i + 1), { size: 16, bold: true, color: GOLD })], { after: 120 }),
      p(t('«ТІКЕЛЕЙ ЭФИР»', { size: 26, bold: true }), { after: 40 }),
      p(t(dkz + ' · ' + dru, { size: 22, bold: true, color: GOLD }), { after: 80 }),
      p(t(kz, { size: 24, bold: true }), { after: 40 }),
      p(t(ru, { size: 20, color: TEAL }), { after: 160 }),
      p(t('Осы күннен 30 секундтық эфир жүргізіңдер: әр қатысушының рөлі бар (жүргізуші, тілші, куәгер), оқиға мен жыл аталады, соңында Қазақстанға 35 жылдыққа тілек.', { size: 16 }), { after: 40 }),
      p(t('Прямой эфир из этого дня, до 30 секунд: роль у каждого, назвать событие и год, в конце — пожелание к 35-летию.', { size: 15, color: GREY }), { after: 0 }),
    ]
  });
}
const cards = [table([cardW, cardW], [0, 1, 2].map(r => [cardCell(r * 2), cardCell(r * 2 + 1)]).map(cells => cells), { rowH: 4600 })];

// ===================================================================== write
const FOOT = 'ҚЫЗЫҚ TIMES · SPECIAL EDITION 35 · РФМШ, Астана филиалы · 9 желтоқсан 2026';
async function out(name, children, title) {
  const doc = new Document({ creator: 'Кафедра информатики и робототехники', title, styles: { default: { document: { run: { font: 'Arial', size: 22 } } } }, sections: [section(children.filter(Boolean), FOOT)] });
  fs.writeFileSync(path.join(DIR, name), await Packer.toBuffer(doc));
  console.log('wrote', name);
}
(async () => {
  await out('1_Komandalar_jauap_paraqtary.docx', team, 'Командалардың жауап парақтары');
  await out('2_Qazylar_bagalau_paragy.docx', jury, 'Қазылардың бағалау парағы');
  await out('3_Hatshy_bagalau_paragy.docx', sec, 'Хатшының бағалау парағы');
  await out('4_Kartochkalar_5_raund.docx', cards, 'Карточкалар · 5-раунд');
})();
