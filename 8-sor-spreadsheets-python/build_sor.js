// Генерирует SOR_8_klass.docx: СОР на 20 баллов (2 варианта + схема выставления баллов).
// Запуск: node build_sor.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, BorderStyle, PageBreak, HeadingLevel, VerticalAlign,
} = require("docx");

const FONT = "Times New Roman";
const MONO = "Courier New";
const W = 9906; // ширина текста: A4 (11906) минус поля по 1000

// ---------- помощники ----------
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 24, ...o });
const P = (parts, o = {}) => new Paragraph({
  spacing: { after: 80, ...(o.spacing || {}) },
  ...o,
  children: (Array.isArray(parts) ? parts : [parts]).map((x) => (typeof x === "string" ? run(x) : x)),
});
const B = (t) => run(t, { bold: true });
const I = (t) => run(t, { italics: true });
const C = (t) => new TextRun({ text: t, font: MONO, size: 22 });

function code(lines) {
  return lines.map((l, i) => new Paragraph({
    shading: { type: ShadingType.CLEAR, fill: "F2F2F2", color: "auto" },
    spacing: { after: 0, before: i === 0 ? 60 : 0 },
    indent: { left: 360 },
    keepNext: true,
    keepLines: true,
    children: [new TextRun({ text: l === "" ? " " : l, font: MONO, size: 22 })],
  })).concat([new Paragraph({ spacing: { after: 60 }, keepNext: true, children: [] })]);
}

function lines(n) {
  return Array.from({ length: n }, () => new Paragraph({
    spacing: { before: 200, after: 0 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "808080", space: 1 } },
    children: [],
  }));
}

const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(content, width, o = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map((x) => {
    if (x instanceof Paragraph) return x;
    const kids = (Array.isArray(x) ? x : [x]).map((y) => (typeof y === "string" ? run(y, { size: o.size || 22, bold: o.bold }) : y));
    return new Paragraph({ alignment: o.align, spacing: { after: 0 }, children: kids });
  });
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    verticalAlign: o.valign || VerticalAlign.CENTER,
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    columnSpan: o.span,
    rowSpan: o.rowSpan,
    children: paras,
  });
}

function table(widths, rows) {
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows,
  });
}

const H = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, font: FONT })] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT })] });
const task = (n, text) => P([B(`${n}. `), run(text), B(" [2 балла]")], { spacing: { before: 200, after: 80 }, keepNext: true });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

// ---------- общая информация ----------
const objectives = [
  ["8.2.2.1", "использовать математические функции (СУММ(); ABS(); КОРЕНЬ(); СТЕПЕНЬ(); СУММЕСЛИ()) в электронных таблицах"],
  ["8.2.2.2", "использовать функции обработки логических операций (ЕСЛИ(), И(), ИЛИ(), НЕ()) в электронных таблицах"],
  ["8.2.2.3", "использовать статистические функции (СРЗНАЧ(), МАКС(), МИН()) в электронных таблицах"],
  ["8.2.1.2", "создавать программы на языке программирования Python с использованием одномерных массивов; использовать различные методы работы со списками"],
  ["8.2.1.4", "знать особенности кортежей, их методы и практическое применение"],
  ["8.2.1.6", "преобразовывать списки и кортежи в словари"],
  ["—", "использовать методы, применяемые к множествам"],
  ["8.2.2.4", "создавать программы на языке программирования Python с использованием двумерных массивов"],
  ["8.2.2.2", "создавать программы на языке программирования Python с использованием двумерных массивов; изменять данные в разных диагоналях"],
];

const criteria = [
  ["Использует математические функции СУММ, ABS, КОРЕНЬ, СТЕПЕНЬ, СУММЕСЛИ", "1, 2"],
  ["Использует логические функции ЕСЛИ и И", "3"],
  ["Использует статистические функции СРЗНАЧ, МАКС, МИН", "4"],
  ["Применяет методы работы со списками", "5"],
  ["Определяет особенности и методы кортежа", "6"],
  ["Преобразует списки и кортежи в словарь", "7"],
  ["Применяет методы множеств", "8"],
  ["Обрабатывает элементы двумерного массива", "9"],
  ["Обрабатывает элементы главной и побочной диагоналей", "10"],
];

function infoBlock() {
  const w1 = 2600, w2 = W - w1;
  return [
    H("Суммативное оценивание за раздел"),
    P([B("Предмет: "), run("Информатика, 8 класс")], { alignment: AlignmentType.CENTER }),
    P([B("Тема: "), run("Функции электронных таблиц. Python: списки, кортежи, словари, множества, двумерные массивы")], { alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
    table([w1, w2], [
      new TableRow({ children: [cell("Цели обучения", w1, { bold: true, valign: VerticalAlign.TOP }),
        cell(objectives.map(([c, t]) => [B(`${c} `), run(t, { size: 22 })]), w2)] }),
      new TableRow({ children: [cell("Критерии оценивания", w1, { bold: true, valign: VerticalAlign.TOP }),
        cell(["Обучающийся:"].concat(criteria.map(([t]) => `• ${t}`)), w2)] }),
      new TableRow({ children: [cell("Уровни мыслительных навыков", w1, { bold: true, valign: VerticalAlign.TOP }),
        cell(["Знание и понимание — задания 1, 5, 6, 8", "Применение — задания 2, 3, 4, 7, 9", "Навыки высокого порядка — задание 10"], w2)] }),
      new TableRow({ children: [cell("Время выполнения", w1, { bold: true }), cell("40 минут", w2)] }),
      new TableRow({ children: [cell("Максимальный балл", w1, { bold: true }), cell("20 баллов (10 заданий по 2 балла)", w2)] }),
    ]),
  ];
}

// ---------- фрагмент электронной таблицы ----------
function sheet(rows) {
  const ws = [500, 2000, 1100, 2000, 2000, 2306];
  const hdr = ["", "A", "B", "C", "D", "E"];
  const head = new TableRow({ children: hdr.map((h, i) => cell(h, ws[i], { bold: true, align: AlignmentType.CENTER, fill: "D9D9D9" })) });
  const r1 = new TableRow({ children: [
    cell("1", ws[0], { bold: true, align: AlignmentType.CENTER, fill: "D9D9D9" }),
    ...["Ученик", "Класс", "Балл за I четверть", "Балл за II четверть", "Изменение балла"].map((t, i) => cell(t, ws[i + 1], { bold: true, align: AlignmentType.CENTER })),
  ] });
  const data = rows.map((r, k) => new TableRow({ children: [
    cell(String(k + 2), ws[0], { bold: true, align: AlignmentType.CENTER, fill: "D9D9D9" }),
    cell(r[0], ws[1]),
    cell(r[1], ws[2], { align: AlignmentType.CENTER }),
    cell(String(r[2]), ws[3], { align: AlignmentType.CENTER }),
    cell(String(r[3]), ws[4], { align: AlignmentType.CENTER }),
    cell(String(r[3] - r[2]), ws[5], { align: AlignmentType.CENTER }),
  ] }));
  const empty = [8, 9, 10, 11].map((n) => new TableRow({ children: [
    cell(String(n), ws[0], { bold: true, align: AlignmentType.CENTER, fill: "D9D9D9" }),
    ...ws.slice(1).map((w) => cell("", w)),
  ] }));
  return table(ws, [head, r1, ...data, ...empty]);
}

// ---------- варианты ----------
const V = {
  1: {
    rows: [["Ахметов", "8А", 72, 80], ["Белова", "8Б", 85, 79], ["Ким", "8А", 64, 70], ["Нурланов", "8Б", 90, 95], ["Омарова", "8А", 78, 71], ["Сериков", "8Б", 55, 61]],
    t1a: "Запишите формулу для ячейки D8, которая вычисляет сумму баллов всех учеников за II четверть.",
    t1b: "В столбце F требуется получить изменение балла без учёта знака. Запишите формулу для ячейки F6 и укажите её результат.",
    t2a: "Запишите формулу, которая вычисляет сумму баллов за II четверть только учеников 8А класса, и укажите её результат.",
    t2b: "=КОРЕНЬ(СТЕПЕНЬ(6;2)+СТЕПЕНЬ(8;2))",
    t3: "В столбце G должно выводиться слово «Прогресс», если балл за II четверть не меньше 70 и изменение балла больше 0; в остальных случаях выводится «–».",
    list: ["a = [5, 3, 8, 1]", "a.append(7)", "a.insert(1, 10)", "a.remove(8)", "a.sort()", "print(a)", "print(len(a), a.index(7))"],
    t5b: "Запишите одну команду, которая расположит элементы списка a в обратном порядке.",
    tup: ["t = (4, 7, 2, 7, 9)", "print(t[1] + t[-1])", "print(t.count(7), t.index(2))", "t[0] = 5"],
    dictIntro: "Даны два списка:",
    dictData: ['names = ["Алма", "Бота", "Ерлан"]', "scores = [87, 92, 78]"],
    dictTask: "Напишите программу, которая создаёт словарь d (ключи — имена, значения — баллы) и выводит на экран балл ученицы по имени Бота.",
    set: ["s = set([3, 1, 3, 5, 1, 7])", "print(len(s))", "a = {1, 2, 3, 4, 5}", "b = {4, 5, 6, 7}", "a.add(6)", "a.discard(1)", "print(a.intersection(b))", "print(a.difference(b))"],
    mat: ["m = [[2, 5, 1],", "     [7, 3, 8],", "     [4, 6, 9]]"],
    t9a: "print(m[1][2] + m[2][0])",
    t9b: "Напишите программу, которая находит и выводит сумму всех чётных элементов матрицы m.",
    t10: ["сначала находит и выводит сумму элементов побочной диагонали;", "затем заменяет все элементы главной диагонали нулями и выводит полученную матрицу построчно."],
  },
  2: {
    rows: [["Абенова", "8Б", 68, 75], ["Байжанов", "8А", 82, 77], ["Ли", "8Б", 71, 79], ["Мусина", "8А", 93, 90], ["Рахимов", "8Б", 59, 66], ["Тлеуова", "8А", 76, 84]],
    t1a: "Запишите формулу для ячейки C8, которая вычисляет сумму баллов всех учеников за I четверть.",
    t1b: "В столбце F требуется получить изменение балла без учёта знака. Запишите формулу для ячейки F3 и укажите её результат.",
    t2a: "Запишите формулу, которая вычисляет сумму баллов за II четверть только учеников 8Б класса, и укажите её результат.",
    t2b: "=КОРЕНЬ(СТЕПЕНЬ(5;2)+СТЕПЕНЬ(12;2))",
    t3: "В столбце G должно выводиться слово «Прогресс», если балл за II четверть не меньше 75 и изменение балла больше 0; в остальных случаях выводится «–».",
    list: ["a = [6, 2, 9, 4]", "a.append(3)", "a.insert(2, 11)", "a.remove(9)", "a.sort()", "print(a)", "print(len(a), a.index(4))"],
    t5b: "Запишите одну команду, которая удалит из списка a последний элемент.",
    tup: ["t = (3, 8, 5, 8, 1)", "print(t[2] + t[-2])", "print(t.count(8), t.index(1))", "t.append(6)"],
    dictIntro: "Даны два кортежа:",
    dictData: ['goods = ("хлеб", "молоко", "сыр")', "prices = (250, 480, 1900)"],
    dictTask: "Напишите программу, которая создаёт словарь d (ключи — названия товаров, значения — цены) и выводит на экран цену молока.",
    set: ["s = set([2, 4, 2, 6, 4, 4])", "print(len(s))", "a = {2, 4, 6, 8, 10}", "b = {6, 8, 12}", "a.add(12)", "a.discard(2)", "print(a.intersection(b))", "print(a.difference(b))"],
    mat: ["m = [[4, 1, 7],", "     [3, 8, 2],", "     [5, 9, 6]]"],
    t9a: "print(m[2][1] - m[0][2])",
    t9b: "Напишите программу, которая находит и выводит сумму всех нечётных элементов матрицы m.",
    t10: ["сначала находит и выводит сумму элементов главной диагонали;", "затем заменяет все элементы побочной диагонали нулями и выводит полученную матрицу построчно."],
  },
};

function variant(n) {
  const v = V[n];
  return [
    H(`Вариант ${n}`),
    P([run("Фамилия, имя ______________________________   Класс ________   Дата ____________")], { spacing: { after: 200 } }),
    H2("Часть 1. Электронные таблицы"),
    P([run("Задания 1–4 выполняются по фрагменту электронной таблицы. В ячейках E2:E7 записаны формулы вида "), C("=D2-C2"), run(" (изменение балла).")]),
    sheet(v.rows),
    P([I("Формулы записывайте с русскими названиями функций, аргументы разделяйте точкой с запятой.")], { spacing: { before: 80 } }),

    task(1, "Математические функции."),
    P([B("а) "), run(v.t1a)]), ...lines(1),
    P([B("б) "), run(v.t1b)], { spacing: { before: 120 } }), ...lines(1),

    task(2, "Математические функции."),
    P([B("а) "), run(v.t2a)]), ...lines(1),
    P([B("б) "), run("Вычислите значение формулы "), C(v.t2b), run(".")], { spacing: { before: 120 } }), ...lines(1),

    task(3, "Логические функции."),
    P(v.t3),
    P([B("а) "), run("Запишите формулу для ячейки G2.")]), ...lines(1),
    P([B("б) "), run("Перечислите учеников, у которых в столбце G будет выведено «Прогресс».")], { spacing: { before: 120 } }), ...lines(1),

    task(4, "Статистические функции."),
    P([B("а) "), run("Запишите формулы для ячеек D9, D10 и D11, которые находят соответственно средний, наибольший и наименьший балл за II четверть.")]), ...lines(2),
    P([B("б) "), run("Укажите результаты этих трёх формул.")], { spacing: { before: 120 } }), ...lines(1),

    H2("Часть 2. Программирование на Python"),
    task(5, "Список. Дан фрагмент программы:"),
    ...code(v.list),
    P([B("а) "), run("Что будет выведено на экран?")]), ...lines(2),
    P([B("б) "), run(v.t5b)], { spacing: { before: 120 } }), ...lines(1),

    task(6, "Кортеж. Дан фрагмент программы:"),
    ...code(v.tup),
    P([B("а) "), run("Что выведут первые две команды print?")]), ...lines(2),
    P([B("б) "), run("Последняя строка программы вызовет ошибку. Объясните почему.")], { spacing: { before: 120 } }), ...lines(2),

    task(7, `Словарь. ${v.dictIntro}`),
    ...code(v.dictData),
    P(v.dictTask, { keepNext: true }), ...lines(4),

    task(8, "Множество. Дан фрагмент программы:"),
    ...code(v.set),
    P([run("Что будет выведено на экран? "), I("(Порядок элементов внутри множества значения не имеет.)")]), ...lines(3),

    task(9, "Двумерный массив. Дана матрица:"),
    ...code(v.mat),
    P([B("а) "), run("Что выведет команда "), C(v.t9a), run("?")]), ...lines(1),
    P([B("б) "), run(v.t9b)], { spacing: { before: 120 } }), ...lines(6),

    task(10, "Диагонали матрицы. Для квадратной матрицы m из задания 9 напишите программу, которая:"),
    P([run("1) "), run(v.t10[0])], { indent: { left: 360 }, keepNext: true }),
    P([run("2) "), run(v.t10[1])], { indent: { left: 360 }, keepNext: true }),
    P([I("Программа должна работать для квадратной матрицы любого размера n×n.")], { keepNext: true }),
    ...lines(9),
  ];
}

// ---------- схема выставления баллов ----------
const key = [
  ["1", "Записывает формулу суммы диапазона", "=СУММ(D2:D7)  (результат 456)", "=СУММ(C2:C7)  (результат 449)"],
  ["", "Использует функцию ABS и находит результат", "=ABS(E6) → 7", "=ABS(E3) → 5"],
  ["2", "Записывает формулу с СУММЕСЛИ и находит результат", '=СУММЕСЛИ(B2:B7;"8А";D2:D7) → 221', '=СУММЕСЛИ(B2:B7;"8Б";D2:D7) → 220'],
  ["", "Вычисляет значение формулы с КОРЕНЬ и СТЕПЕНЬ", "10", "13"],
  ["3", "Записывает формулу с функциями ЕСЛИ и И", '=ЕСЛИ(И(D2>=70;E2>0);"Прогресс";"–")', '=ЕСЛИ(И(D2>=75;E2>0);"Прогресс";"–")'],
  ["", "Определяет результат логической формулы для всех строк", "Ахметов, Ким, Нурланов", "Абенова, Ли, Тлеуова"],
  ["4", "Записывает формулы СРЗНАЧ, МАКС, МИН (все три)", "=СРЗНАЧ(D2:D7); =МАКС(D2:D7); =МИН(D2:D7)", "=СРЗНАЧ(D2:D7); =МАКС(D2:D7); =МИН(D2:D7)"],
  ["", "Находит результаты статистических функций (все три)", "76; 95; 61", "78,5; 90; 66"],
  ["5", "Определяет результат методов append, insert, remove, sort (обе строки)", "[1, 3, 5, 7, 10]\n5 3", "[2, 3, 4, 6, 11]\n5 2"],
  ["", "Записывает команду обработки списка", "a.reverse()  (допускается a = a[::-1])", "a.pop()  (допускается del a[-1])"],
  ["6", "Определяет результат индексации и методов кортежа (обе строки)", "16\n2 2", "13\n2 4"],
  ["", "Объясняет неизменяемость кортежа", "Кортеж нельзя изменить после создания: присвоение элементу невозможно (TypeError)", "Кортеж неизменяем, у него нет метода append (AttributeError)"],
  ["7", "Создаёт словарь из двух последовательностей", "d = dict(zip(names, scores))  или цикл", "d = dict(zip(goods, prices))  или цикл"],
  ["", "Обращается к значению по ключу и выводит его", 'print(d["Бота"]) → 92', 'print(d["молоко"]) → 480'],
  ["8", "Определяет, что множество не содержит повторов", "4", "3"],
  ["", "Определяет результат add, discard, intersection, difference (обе строки)", "{4, 5, 6}\n{2, 3}", "{6, 8, 12}\n{4, 10}"],
  ["9", "Обращается к элементу матрицы по индексам", "12", "2"],
  ["", "Использует вложенные циклы с условием и находит сумму", "Сумма чётных: 20", "Сумма нечётных: 25"],
  ["10", "Находит сумму элементов диагонали (верная формула индексов)", "Побочная: m[i][n-1-i]; сумма 8", "Главная: m[i][i]; сумма 18"],
  ["", "Заменяет элементы другой диагонали нулями", "m[i][i] = 0 →\n[0, 5, 1]\n[7, 0, 8]\n[4, 6, 0]", "m[i][n-1-i] = 0 →\n[4, 1, 0]\n[3, 0, 2]\n[0, 9, 6]"],
];

function keyTable() {
  const ws = [600, 3206, 2700, 2600, 800];
  const head = new TableRow({ tableHeader: true, children: ["№", "Дескриптор\nОбучающийся", "Ответ: вариант 1", "Ответ: вариант 2", "Балл"].map((t, i) =>
    cell(t.split("\n"), ws[i], { bold: true, align: AlignmentType.CENTER, fill: "D9D9D9" })) });
  const body = key.map((r) => new TableRow({ cantSplit: true, children: [
    cell(r[0], ws[0], { bold: true, align: AlignmentType.CENTER }),
    cell(r[1], ws[1]),
    cell(r[2].split("\n").map((x) => [C(x)]), ws[2]),
    cell(r[3].split("\n").map((x) => [C(x)]), ws[3]),
    cell("1", ws[4], { align: AlignmentType.CENTER }),
  ] }));
  const total = new TableRow({ children: [
    cell("Итого", ws[0] + ws[1] + ws[2] + ws[3], { bold: true, align: AlignmentType.RIGHT, span: 4 }),
    cell("20", ws[4], { bold: true, align: AlignmentType.CENTER }),
  ] });
  return table(ws, [head, ...body, total]);
}

const samples = [
  ["Задание 7", [
    ["d = dict(zip(names, scores))", 'print(d["Бота"])'],
    ["d = dict(zip(goods, prices))", 'print(d["молоко"])'],
  ]],
  ["Задание 9 б", [
    ["s = 0", "for row in m:", "    for x in row:", "        if x % 2 == 0:", "            s += x", "print(s)"],
    ["s = 0", "for row in m:", "    for x in row:", "        if x % 2 != 0:", "            s += x", "print(s)"],
  ]],
  ["Задание 10", [
    ["n = len(m)", "s = 0", "for i in range(n):", "    s += m[i][n - 1 - i]", "print(s)", "for i in range(n):", "    m[i][i] = 0", "for row in m:", "    print(row)"],
    ["n = len(m)", "s = 0", "for i in range(n):", "    s += m[i][i]", "print(s)", "for i in range(n):", "    m[i][n - 1 - i] = 0", "for row in m:", "    print(row)"],
  ]],
];

function sampleBlock() {
  const ws = [W / 2, W / 2];
  const out = [H2("Образцы решений (для учителя)")];
  for (const [title, [a, b]] of samples) {
    out.push(P([B(title)], { spacing: { before: 160 }, keepNext: true }));
    out.push(table(ws, [
      new TableRow({ children: [cell("Вариант 1", ws[0], { bold: true, fill: "D9D9D9" }), cell("Вариант 2", ws[1], { bold: true, fill: "D9D9D9" })] }),
      new TableRow({ cantSplit: true, children: [cell(a.map((x) => [C(x)]), ws[0], { valign: VerticalAlign.TOP }), cell(b.map((x) => [C(x)]), ws[1], { valign: VerticalAlign.TOP })] }),
    ]));
  }
  return out;
}

function keyBlock() {
  return [
    H("Схема выставления баллов"),
    P("Каждый дескриптор оценивается в 1 балл. Засчитываются любые верные решения, в том числе отличные от образцов: другая запись формулы с тем же результатом (например, ссылки на ячейки вместо чисел), цикл вместо dict(zip(...)), другие имена переменных. В задании 8 порядок элементов множества не учитывается. В заданиях 9 б и 10 программа засчитывается, если она даёт верный результат для приведённой матрицы и не зависит от её конкретных чисел."),
    keyTable(),
    P([I("Задания 9 б и 10 засчитываются и при решении через индексы (for i in range(n): for j in range(n)).")], { spacing: { before: 80 } }),
    ...sampleBlock(),
  ];
}

const doc = new Document({
  creator: "Учитель информатики",
  title: "СОР. Информатика, 8 класс",
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 30, bold: true }, paragraph: { spacing: { before: 120, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } },
    children: [
      ...infoBlock(), pageBreak(),
      ...variant(1), pageBreak(),
      ...variant(2), pageBreak(),
      ...keyBlock(),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  const out = path.join(__dirname, "SOR_8_klass.docx");
  fs.writeFileSync(out, buf);
  console.log("written", out);
});
