"""Собирает два файла Excel к уроку 8.3.2.1 «Прогноз погоды в Астане».

Данные: среднесуточная температура (TAVG) метеостанции ASTANA (GHCN-Daily ID
KZ000035188, WMO 35188) из архива NOAA GHCN-Daily, файл
astana_KZ000035188_TAVG_2024-05_2025-05.csv рядом со скриптом.

Запуск:  python build_templates.py <папка_для_xlsx>
"""
import csv
import datetime as dt
import os
import sys

from openpyxl import Workbook
from openpyxl.chart import Reference, ScatterChart, Series
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(HERE, "astana_KZ000035188_TAVG_2024-05_2025-05.csv")

D = dt.date
START_DATA, END_DATA = D(2024, 5, 1), D(2025, 5, 31)
DAY1 = D(2025, 3, 1)                     # день № 1
TRAIN = (D(2025, 3, 1), D(2025, 4, 30))  # обучающий ряд основной модели
CHECK = (D(2025, 5, 1), D(2025, 5, 14))  # период проверки прогноза
DATA_FIRST_ROW = 7

FONT = "Arial"
F_BASE = Font(name=FONT, size=10)
F_BOLD = Font(name=FONT, size=10, bold=True)
F_TITLE = Font(name=FONT, size=14, bold=True)
F_SUB = Font(name=FONT, size=10, italic=True, color="555555")
F_LINK = Font(name=FONT, size=10, color="008000")      # ссылка на другой лист
F_INPUT = Font(name=FONT, size=10, color="0000FF")     # введённые значения
YELLOW = PatternFill("solid", fgColor="FFFF00")
HEAD = PatternFill("solid", fgColor="DDEBF7")
GREY = PatternFill("solid", fgColor="F2F2F2")
THIN = Side(style="thin", color="BFBFBF")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
DATE_FMT, T_FMT, A_FMT = "dd.mm.yyyy", "0.0", "0.000"


def load_data():
    vals = {}
    with open(CSV, newline="") as f:
        for r in csv.reader(f):
            if r[2] == "TAVG":
                vals[dt.datetime.strptime(r[1], "%Y%m%d").date()] = int(r[3]) / 10
    return vals


def days(a, b):
    out, d = [], a
    while d <= b:
        out.append(d)
        d += dt.timedelta(1)
    return out


def data_row(d):
    return DATA_FIRST_ROW + (d - START_DATA).days


def style(cell, font=F_BASE, fill=None, fmt=None, align=None, border=True):
    cell.font = font
    if fill:
        cell.fill = fill
    if fmt:
        cell.number_format = fmt
    if align:
        cell.alignment = align
    if border:
        cell.border = BOX


def header(ws, row, col, text, width=None):
    c = ws.cell(row=row, column=col, value=text)
    style(c, F_BOLD, HEAD, align=CENTER)
    if width:
        ws.column_dimensions[get_column_letter(col)].width = width


def answer_block(ws, row, questions, first_col=6, last_col=12, answer_rows=2):
    """Вопросы и жёлтые поля для ответов в столбцах F:L."""
    ws.cell(row=row, column=first_col, value="Вопросы").font = F_BOLD
    row += 1
    for i, q in enumerate(questions, 1):
        ws.merge_cells(start_row=row, start_column=first_col, end_row=row, end_column=last_col)
        c = ws.cell(row=row, column=first_col, value=f"{i}. {q}")
        c.font = F_BOLD
        c.alignment = WRAP
        row += 1
        ws.merge_cells(start_row=row, start_column=first_col,
                       end_row=row + answer_rows - 1, end_column=last_col)
        a = ws.cell(row=row, column=first_col)
        a.fill = YELLOW
        a.alignment = WRAP
        a.font = F_INPUT
        for rr in range(row, row + answer_rows):
            for cc in range(first_col, last_col + 1):
                ws.cell(row=rr, column=cc).border = BOX
                ws.cell(row=rr, column=cc).fill = YELLOW
        row += answer_rows + 1
    return row


def model_sheet(wb, name, title, subtitle, train_dates, values, student,
                questions, teacher_notes=None, linked=False):
    """Лист модели: обучающий ряд, тренд, прогноз на 1–14 мая и проверка.

    values: dict дата -> число | None (пусто); linked=True — ссылки на лист «Данные».
    student=True — ключевые формулы оставлены ученику (жёлтые ячейки).
    """
    ws = wb.create_sheet(name)
    ws.sheet_view.showGridLines = False
    ws["A1"] = title
    ws["A1"].font = F_TITLE
    ws["A2"] = subtitle
    ws["A2"].font = F_SUB
    ws["A3"] = ("Жёлтые ячейки заполняете вы. Остальные ячейки менять не нужно: "
                "в них формулы или исходные данные.")
    ws["A3"].font = F_SUB

    first = 6
    last = first + len(train_dates) - 1
    rng = lambda col: f"{col}{first}:{col}{last}"
    for col, text, w in ((1, "Дата", 12), (2, "День №", 8),
                         (3, "Температура, °C", 13), (4, "Тренд, °C", 11)):
        header(ws, 5, col, text, w)
    ws.row_dimensions[5].height = 30
    ws.column_dimensions["E"].width = 3

    for i, d in enumerate(train_dates):
        r = first + i
        c = ws.cell(row=r, column=1, value=d)
        style(c, fmt=DATE_FMT)
        c = ws.cell(row=r, column=2, value=f"=A{r}-DATE(2025,3,1)+1")
        style(c, fmt="0")
        c = ws.cell(row=r, column=3)
        if linked:
            c.value = f"=Данные!B{data_row(d)}"
            style(c, F_LINK, fmt=T_FMT)
        else:
            v = values.get(d)
            c.value = v
            style(c, F_INPUT, fmt=T_FMT)
            if teacher_notes and d in teacher_notes:
                c.comment = Comment(teacher_notes[d], "Учитель")
        c = ws.cell(row=r, column=4)
        if student:
            style(c, fill=YELLOW, fmt=T_FMT)
        else:
            c.value = f"=$G$6*B{r}+$G$7"
            style(c, fmt=T_FMT)

    # --- параметры модели ---
    ws.column_dimensions["F"].width = 30
    for col in "GHIJKL":
        ws.column_dimensions[col].width = 12
    ws["F5"] = "Параметры модели"
    ws["F5"].font = F_BOLD
    params = [
        (6, "Наклон a, °C в день", f"=SLOPE({rng('C')},{rng('B')})", A_FMT,
         "НАКЛОН(известные_y; известные_x)"),
        (7, "Сдвиг b, °C", f"=INTERCEPT({rng('C')},{rng('B')})", "0.00",
         "ОТРЕЗОК(известные_y; известные_x)"),
        (8, "Среднее за последние 7 дней, °C",
         f"=AVERAGE(C{last - 6}:C{last})", "0.00", None),
        (9, "Дней с данными в ряду", f"=COUNT({rng('C')})", "0", None),
    ]
    for r, label, formula, fmt, hint in params:
        style(ws.cell(row=r, column=6, value=label), F_BASE, GREY)
        c = ws.cell(row=r, column=7)
        if student and hint:
            style(c, fill=YELLOW, fmt=fmt)
            h = ws.cell(row=r, column=8, value=f"Подсказка: {hint}")
            h.font = F_SUB
        else:
            c.value = formula
            style(c, fmt=fmt)
    if student:
        ws["H4"] = "Тренд: температура = a × день № + b"
        ws["H4"].font = F_SUB

    # --- прогноз и проверка ---
    ws["F11"] = "Прогноз на 1–14 мая 2025 и проверка по фактической погоде"
    ws["F11"].font = F_BOLD
    heads = ["Дата", "День №", "Прогноз: тренд", "Прогноз: среднее 7 дней",
             "Факт, °C", "Ошибка тренда, |°C|", "Ошибка среднего, |°C|"]
    hr = 12
    for j, h in enumerate(heads):
        header(ws, hr, 6 + j, h)
    ws.row_dimensions[hr].height = 42
    fr0, fr1 = hr + 1, hr + 14
    for i, d in enumerate(days(*CHECK)):
        r = fr0 + i
        style(ws.cell(row=r, column=6, value=d), fmt=DATE_FMT)
        style(ws.cell(row=r, column=7, value=f"=F{r}-DATE(2025,3,1)+1"), fmt="0")
        c = ws.cell(row=r, column=8)
        if student:
            style(c, fill=YELLOW, fmt=T_FMT)
        else:
            c.value = f"=$G$6*G{r}+$G$7"
            style(c, fmt=T_FMT)
        style(ws.cell(row=r, column=9, value="=$G$8"), fmt=T_FMT)
        style(ws.cell(row=r, column=10, value=f"=Данные!B{data_row(d)}"), F_LINK, fmt=T_FMT)
        style(ws.cell(row=r, column=11, value=f'=IF(H{r}="","",ABS(H{r}-J{r}))'), fmt=T_FMT)
        style(ws.cell(row=r, column=12, value=f"=ABS(I{r}-J{r})"), fmt=T_FMT)
    mr = fr1 + 1
    ws.merge_cells(start_row=mr, start_column=6, end_row=mr, end_column=10)
    style(ws.cell(row=mr, column=6, value="Средняя абсолютная ошибка прогноза, °C"),
          F_BOLD, GREY, align=Alignment(horizontal="right"))
    for col in (7, 8, 9, 10):
        ws.cell(row=mr, column=col).border = BOX
    for col, letter in ((11, "K"), (12, "L")):
        c = ws.cell(row=mr, column=col)
        if student:
            style(c, F_BOLD, YELLOW, fmt="0.0")
        else:
            c.value = f"=AVERAGE({letter}{fr0}:{letter}{fr1})"
            style(c, F_BOLD, fmt="0.0")
    if student:
        h = ws.cell(row=mr + 1, column=6,
                    value="Подсказка: средняя ошибка = СРЗНАЧ(столбца ошибок)")
        h.font = F_SUB

    answer_block(ws, mr + 3, questions)

    # --- диаграмма ---
    ch = ScatterChart()
    ch.title = "Температура в Астане: данные, тренд и прогноз"
    ch.style = 13
    ch.x_axis.title = "День № (1 = 1 марта 2025)"
    ch.y_axis.title = "°C"
    ch.height, ch.width = 9.5, 18
    ch.roundedCorners = False
    ch.legend.position = "b"
    ch.legend.overlay = False
    ch.title.overlay = False
    ch.x_axis.title.overlay = False
    ch.y_axis.title.overlay = False
    ch.x_axis.delete = False
    ch.y_axis.delete = False
    ch.x_axis.crosses = "min"
    ch.y_axis.crosses = "min"

    def add(xs, ys, title, color, line, marker):
        s = Series(ys, xs, title=title)
        if marker:
            s.marker.symbol = marker
            s.marker.size = 5
            s.marker.graphicalProperties.solidFill = color
            s.marker.graphicalProperties.line.solidFill = color
        else:
            s.marker.symbol = "none"
        if line:
            s.graphicalProperties.line.solidFill = color
            s.graphicalProperties.line.width = 22000
            if line == "dash":
                s.graphicalProperties.line.dashStyle = "dash"
        else:
            s.graphicalProperties.line.noFill = True
        s.smooth = False
        ch.series.append(s)

    bx = Reference(ws, min_col=2, min_row=first, max_row=last)
    add(bx, Reference(ws, min_col=3, min_row=first, max_row=last),
        "Данные (обучающий ряд)", "4472C4", None, "circle")
    add(bx, Reference(ws, min_col=4, min_row=first, max_row=last),
        "Тренд", "C00000", "solid", None)
    fx = Reference(ws, min_col=7, min_row=fr0, max_row=fr1)
    add(fx, Reference(ws, min_col=8, min_row=fr0, max_row=fr1),
        "Прогноз по тренду", "C00000", "dash", None)
    add(fx, Reference(ws, min_col=10, min_row=fr0, max_row=fr1),
        "Факт 1–14 мая", "ED7D31", None, "diamond")
    ws.add_chart(ch, "N5")
    ws.freeze_panes = "A6"
    return ws


def build(student, vals, out_path):
    wb = Workbook()
    wb.remove(wb.active)

    # ---------------- Инструкция ----------------
    ins = wb.create_sheet("Инструкция")
    ins.sheet_view.showGridLines = False
    ins.column_dimensions["A"].width = 110
    who = "ученика" if student else "учителя"
    lines = [
        (f"Урок 8.3.2.1. Моделирование процессов в электронных таблицах: прогноз погоды в Астане (файл {who})", F_TITLE),
        ("Цель обучения 8.3.2.1: применять электронные таблицы для моделирования и анализа реальных процессов на основе данных "
         "и объяснять зависимость результата модели от их качества и полноты.", F_BASE),
        ("", None),
        ("Процесс", F_BOLD),
        ("Весеннее потепление в Астане. По среднесуточной температуре за 1 марта – 30 апреля 2025 года строим линейный тренд "
         "и прогнозируем температуру на 1–14 мая. Затем сравниваем прогноз с фактической погодой этих дней.", F_BASE),
        ("", None),
        ("Листы", F_BOLD),
        ("Данные — реальные измерения метеостанции Астана за май 2024 – май 2025 (источник указан на листе).", F_BASE),
        ("Модель — основная работа: тренд, прогноз, проверка, сравнение с простой моделью «среднее за последние 7 дней».", F_BASE),
        ("Группа 1–4 — та же модель, но на «испорченных» данных. Задача группы: найти проблему и объяснить, как она изменила прогноз.", F_BASE),
        ("Сравнение — сводная таблица результатов всех листов для обсуждения в конце урока.", F_BASE),
        ("Декабрь 2026 — свои данные за декабрь: вписываете температуру прошедших дней, модель прогнозирует остальные дни; рядом прогноз Gismeteo. "
         "На следующих уроках оба прогноза сверяются с фактической погодой.", F_BASE),
        ("", None),
        ("Обозначения", F_BOLD),
        ("Жёлтая заливка — ячейки, которые заполняет ученик (формулы и ответы на вопросы).", F_BASE),
        ("Синий шрифт — введённые числа (измерения). Зелёный шрифт — ссылка на лист «Данные». Чёрный шрифт — формулы.", F_BASE),
        ("", None),
    ]
    if student:
        lines += [
            ("Что сделать на листе «Модель»", F_BOLD),
            ("1. В G6 найдите наклон тренда: =НАКЛОН(C6:C66;B6:B66). В G7 — сдвиг: =ОТРЕЗОК(C6:C66;B6:B66).", F_BASE),
            ("2. В D6 запишите формулу тренда =$G$6*B6+$G$7 и протяните её до D66. На диаграмме появится красная линия.", F_BASE),
            ("3. В H13 запишите прогноз по тренду для 1 мая (по номеру дня из G13) и протяните до H26.", F_BASE),
            ("4. В K27 и L27 найдите среднюю ошибку двух моделей функцией СРЗНАЧ.", F_BASE),
            ("5. Ответьте на вопросы под таблицей. Затем перейдите на лист своей группы.", F_BASE),
            ("В английской версии Excel функции называются SLOPE, INTERCEPT, AVERAGE, ABS; разделитель аргументов — запятая.", F_SUB),
        ]
    else:
        lines += [
            ("Для учителя", F_BOLD),
            ("В файле ученика пустыми оставлены: G6 (НАКЛОН), G7 (ОТРЕЗОК), столбец D (тренд), столбец H (прогноз), K27 и L27 (средняя ошибка). "
             "В этом файле они заполнены — его можно использовать как эталон и для показа на экране.", F_BASE),
            ("Листы групп в обоих файлах заполнены формулами полностью, чтобы групповая работа шла про анализ данных, а не про ввод формул.", F_BASE),
            ("Искажения в группах (в этом файле отмечены примечаниями к ячейкам, в файле ученика примечаний нет):", F_BASE),
            ("  Группа 1 «Опечатка» — у 28.04.2025 потерян знак: −17,9 вместо 17,9.", F_BASE),
            ("  Группа 2 «Короткий ряд» — только последние 7 дней апреля (24–30.04), в конце которых было резкое похолодание.", F_BASE),
            ("  Группа 3 «Нули вместо пропусков» — значения 9–12.04 и 25–28.04 заменены нулями (как будто так «заполнили» пропуски).", F_BASE),
            ("  Группа 4 «Весь год» — тренд построен по ряду 01.05.2024–30.04.2025: в нём смешаны все сезоны. "
             "7 дней в ряду пусты по-настоящему: в архиве за эти дни нет данных.", F_BASE),
            ("Модель тренда — учебное упрощение. Реальный прогноз погоды строят на физических моделях атмосферы; это стоит обсудить с классом.", F_BASE),
        ]
    for i, (text, font) in enumerate(lines, 1):
        c = ins.cell(row=i, column=1, value=text)
        if font:
            c.font = font
        c.alignment = Alignment(wrap_text=True, vertical="top")

    # ---------------- Данные ----------------
    ds = wb.create_sheet("Данные")
    ds.sheet_view.showGridLines = False
    ds["A1"] = "Среднесуточная температура воздуха, Астана"
    ds["A1"].font = F_TITLE
    src = [
        "Источник: NOAA NCEI, Global Historical Climatology Network – Daily (GHCN-Daily), станция ASTANA, "
        "ID KZ000035188 (WMO 35188), показатель TAVG — средняя суточная температура, рассчитанная по срочным наблюдениям.",
        "Получено из открытого архива noaa-ghcn-pds (AWS Open Data), файл csv.gz/by_station/KZ000035188.csv.gz; значения в архиве даны в десятых долях °C "
        "и переведены в °C. Все значения прошли контроль качества (флаг QFLAG пуст).",
        "Пустая строка = в архиве нет данных за этот день (01.05.2024, 12.08.2024, 18–21.11.2024, 01.12.2024).",
        "Ссылка на базу: Menne M.J. et al. (2012). An overview of the Global Historical Climatology Network-Daily Database. "
        "J. Atmos. Oceanic Technol., 29, 897–910. doi:10.1175/JTECH-D-11-00103.1",
    ]
    for i, s in enumerate(src, 2):
        ds.merge_cells(start_row=i, start_column=1, end_row=i, end_column=8)
        c = ds.cell(row=i, column=1, value=s)
        c.font = F_SUB
        c.alignment = Alignment(wrap_text=True, vertical="top")
        ds.row_dimensions[i].height = 27
    header(ds, 6, 1, "Дата", 12)
    header(ds, 6, 2, "Температура, °C", 14)
    header(ds, 6, 3, "Месяц", 10)
    ds.row_dimensions[6].height = 30
    for d in days(START_DATA, END_DATA):
        r = data_row(d)
        style(ds.cell(row=r, column=1, value=d), fmt=DATE_FMT)
        style(ds.cell(row=r, column=2, value=vals.get(d)), F_INPUT, fmt=T_FMT)
        style(ds.cell(row=r, column=3, value=f'=TEXT(A{r},"mm.yyyy")'))
        if D(2025, 3, 1) <= d <= D(2025, 4, 30):
            ds.cell(row=r, column=1).fill = GREY
        if D(2025, 5, 1) <= d <= D(2025, 5, 14):
            ds.cell(row=r, column=1).fill = PatternFill("solid", fgColor="FCE4D6")
    ds["E6"] = "Серым выделен обучающий ряд основной модели (март–апрель 2025), оранжевым — дни проверки прогноза (1–14 мая 2025)."
    ds["E6"].font = F_SUB
    ds.freeze_panes = "A7"

    train = days(*TRAIN)
    model_sheet(
        wb, "Модель", "Модель: тренд весеннего потепления и прогноз на май",
        "Обучающий ряд: 1 марта – 30 апреля 2025. Прогноз: 1–14 мая 2025. Модель: температура = a × день № + b.",
        train, vals, student, linked=True,
        questions=[
            "Что означает наклон a? На сколько градусов в среднем теплело за сутки в марте–апреле 2025 года?",
            "Какая модель точнее спрогнозировала 1–14 мая: тренд или среднее за последние 7 дней? Почему, на ваш взгляд?",
            "В какие дни мая прогноз ошибся сильнее всего? Что модель не учитывает?",
            "Можно ли этим трендом прогнозировать погоду на июль? Обоснуйте.",
        ])

    common = [
        "Сравните ваш ряд с листом «Данные» (или «Модель»). Что не так с данными?",
        "Как изменились наклон a и средняя ошибка прогноза по сравнению с листом «Модель»? Объясните причину.",
    ]

    v1 = dict(vals)
    v1[D(2025, 4, 28)] = -vals[D(2025, 4, 28)]
    model_sheet(
        wb, "Группа 1", "Группа 1: тот же процесс, другие данные",
        "Обучающий ряд: 1 марта – 30 апреля 2025 (копия данных метеостанции).",
        train, v1, False,
        teacher_notes=None if student else {D(2025, 4, 28): "Искажение: потерян знак (в архиве +17,9)."},
        questions=common + ["Как можно было заметить такую ошибку до построения модели?",
                            "Какое правило проверки данных вы предложили бы ввести?"])

    model_sheet(
        wb, "Группа 2", "Группа 2: тот же процесс, другие данные",
        "Обучающий ряд: 24–30 апреля 2025 (копия данных метеостанции).",
        days(D(2025, 4, 24), D(2025, 4, 30)), vals, False,
        questions=common + ["Сколько дней наблюдений, по-вашему, нужно, чтобы тренду можно было доверять? Почему?",
                            "Почему короткий ряд особенно опасен, если в его конце было необычное событие?"])

    v3 = dict(vals)
    zero_days = days(D(2025, 4, 9), D(2025, 4, 12)) + days(D(2025, 4, 25), D(2025, 4, 28))
    for d in zero_days:
        v3[d] = 0.0
    model_sheet(
        wb, "Группа 3", "Группа 3: тот же процесс, другие данные",
        "Обучающий ряд: 1 марта – 30 апреля 2025 (копия данных метеостанции).",
        train, v3, False,
        teacher_notes=None if student else {
            d: f"Искажение: 0 вместо {vals[d]:.1f}".replace(".", ",") for d in zero_days},
        questions=common + ["Чем пустая ячейка отличается от нуля для функций НАКЛОН и СРЗНАЧ? Проверьте: удалите нули и посмотрите на результат.",
                            "Как правильно поступать с пропусками в данных?"])

    model_sheet(
        wb, "Группа 4", "Группа 4: тот же процесс, другие данные",
        "Обучающий ряд: 1 мая 2024 – 30 апреля 2025 (копия данных метеостанции). День № 1 = 1 марта 2025, поэтому более ранние дни имеют номера ≤ 0.",
        days(D(2024, 5, 1), D(2025, 4, 30)), vals, False,
        questions=common + ["Почему линейный тренд по данным за целый год не подходит для прогноза на май? Посмотрите на диаграмму.",
                            "В ряду есть пустые дни (нет данных в архиве). Помешали ли они расчёту? Почему?"])

    # ---------------- Сравнение ----------------
    cs = wb.create_sheet("Сравнение")
    cs.sheet_view.showGridLines = False
    cs["A1"] = "Сравнение моделей: как качество и полнота данных меняют прогноз"
    cs["A1"].font = F_TITLE
    cs["A2"] = "Таблица заполняется автоматически по листам «Модель» и «Группа 1–4». Прогноз и ошибка — для периода 1–14 мая 2025."
    cs["A2"].font = F_SUB
    heads = [("Лист", 12), ("Что с данными (заполняет группа)", 38), ("Дней с данными", 10),
             ("Наклон a, °C/день", 11), ("Прогноз на 7 мая, °C", 11), ("Факт 7 мая, °C", 10),
             ("Средняя ошибка тренда, °C", 12), ("Средняя ошибка «среднего 7 дней», °C", 14),
             ("Ошибка тренда: разница с «Моделью», °C", 14)]
    for j, (h, w) in enumerate(heads, 1):
        header(cs, 4, j, h, w)
    cs.row_dimensions[4].height = 58
    sheets = ["Модель", "Группа 1", "Группа 2", "Группа 3", "Группа 4"]
    for i, sh in enumerate(sheets):
        r = 5 + i
        q = f"'{sh}'"
        style(cs.cell(row=r, column=1, value=sh), F_BOLD)
        c = cs.cell(row=r, column=2,
                    value="Исходные данные метеостанции (эталон)" if sh == "Модель" else None)
        style(c, F_BASE if sh == "Модель" else F_INPUT, None if sh == "Модель" else YELLOW, align=WRAP)
        style(cs.cell(row=r, column=3, value=f"={q}!G9"), F_LINK, fmt="0")
        style(cs.cell(row=r, column=4, value=f'=IF({q}!G6="","",{q}!G6)'), F_LINK, fmt=A_FMT)
        style(cs.cell(row=r, column=5, value=f'=IF({q}!H19="","",{q}!H19)'), F_LINK, fmt=T_FMT)
        style(cs.cell(row=r, column=6, value=f"={q}!J19"), F_LINK, fmt=T_FMT)
        style(cs.cell(row=r, column=7, value=f'=IF({q}!K27="","",{q}!K27)'), F_LINK, fmt="0.0")
        style(cs.cell(row=r, column=8, value=f"={q}!L27"), F_LINK, fmt="0.0")
        style(cs.cell(row=r, column=9,
                      value="" if sh == "Модель" else f'=IF(OR(G{r}="",$G$5=""),"",G{r}-$G$5)'),
              fmt='+0.0;-0.0;0.0')
    cs["A11"] = "Вывод класса: как дефекты данных повлияли на прогноз?"
    cs["A11"].font = F_BOLD
    cs.merge_cells("A12:I15")
    cs["A12"].fill = YELLOW
    cs["A12"].alignment = WRAP
    for rr in range(12, 16):
        for cc in range(1, 10):
            cs.cell(row=rr, column=cc).border = BOX
            cs.cell(row=rr, column=cc).fill = YELLOW

    december_sheet(wb)
    wb.save(out_path)


# Прогноз Gismeteo для Астаны: gismeteo.kz/weather-astana-5164/month/,
# снимок страницы от 16.12.2026, присланный учителем. (днём, ночью), °C.
# 14 и 15 декабря на странице показаны как прошедшие дни.
GISMETEO_2026_12 = {
    14: (-13, -27), 15: (-20, -26), 16: (-19, -26), 17: (-17, -24), 18: (-16, -21),
    19: (-12, -20), 20: (-10, -12), 21: (-12, -24), 22: (-18, -23), 23: (-15, -22),
    24: (-14, -20), 25: (-14, -21), 26: (-13, -17), 27: (-14, -17), 28: (-10, -18),
    29: (-11, -15), 30: (-7, -13), 31: (-5, -7),
}


def december_sheet(wb):
    """Декабрь 2026: свой тренд против прогноза Gismeteo, проверка по факту."""
    ws = wb.create_sheet("Декабрь 2026")
    ws.sheet_view.showGridLines = False
    ws["A1"] = "Декабрь 2026: наш прогноз против прогноза Gismeteo"
    ws["A1"].font = F_TITLE
    notes = [
        "1. В столбец C вписывайте фактическую температуру Астаны за прошедшие дни декабря как (дневная + ночная) / 2, "
        "тем же способом, каким в столбце J усреднён прогноз Gismeteo. Будущие дни оставьте пустыми.",
        "2. Модель строит тренд по всем заполненным дням (нужно не меньше двух) и прогнозирует пустые дни (столбец E).",
        "3. В день урока скопируйте столбец E и вставьте в столбец F как значения (Специальная вставка → Значения): так наш прогноз «замораживается».",
        "4. По мере того как наступают новые дни, вписывайте факт в столбец C: ошибки нашего прогноза (G) и прогноза Gismeteo (K) считаются автоматически.",
        "Прогноз Gismeteo (столбцы H–I): gismeteo.kz, страница «Погода в Астане на месяц», снимок от 16.12.2026. "
        "Числа «днём» и «ночью» — как на странице; 14–15 декабря там уже прошедшие дни.",
    ]
    for i, t in enumerate(notes, 2):
        ws.merge_cells(start_row=i, start_column=1, end_row=i, end_column=15)
        c = ws.cell(row=i, column=1, value=t)
        c.font = F_SUB
        c.alignment = Alignment(wrap_text=True, vertical="top")
        ws.row_dimensions[i].height = 26
    ws["A8"] = "Источник фактических данных (впишите):"
    ws["A8"].font = F_BOLD
    ws.merge_cells("D8:K8")
    for cc in range(4, 12):
        ws.cell(row=8, column=cc).fill = YELLOW
        ws.cell(row=8, column=cc).border = BOX

    hr, first = 10, 11
    last = first + 30
    heads = [(1, "Дата", 11), (2, "День №", 7), (3, "Факт, °C", 9),
             (4, "Тренд, °C", 9), (5, "Наш прогноз на пустые дни, °C", 12),
             (6, "Наш замороженный прогноз, °C", 12), (7, "Ошибка нашего прогноза, |°C|", 11),
             (8, "Gismeteo днём, °C", 10), (9, "Gismeteo ночью, °C", 10),
             (10, "Gismeteo (днём + ночью) / 2, °C", 12), (11, "Ошибка Gismeteo, |°C|", 11)]
    for col, text, w in heads:
        header(ws, hr, col, text, w)
    ws.row_dimensions[hr].height = 56
    ws.column_dimensions["L"].width = 3
    ws.column_dimensions["M"].width = 34
    ws.column_dimensions["N"].width = 11
    cr, br = f"C{first}:C{last}", f"B{first}:B{last}"
    for i, d in enumerate(days(D(2026, 12, 1), D(2026, 12, 31))):
        r = first + i
        style(ws.cell(row=r, column=1, value=d), fmt=DATE_FMT)
        style(ws.cell(row=r, column=2, value=f"=A{r}-DATE(2026,12,1)+1"), fmt="0")
        style(ws.cell(row=r, column=3), F_INPUT, YELLOW, fmt=T_FMT)
        style(ws.cell(row=r, column=4, value=f'=IF($N$13<2,"",$N$11*B{r}+$N$12)'), fmt=T_FMT)
        style(ws.cell(row=r, column=5, value=f'=IF(OR(C{r}<>"",D{r}=""),"",D{r})'), fmt=T_FMT)
        style(ws.cell(row=r, column=6), F_INPUT, YELLOW, fmt=T_FMT)
        style(ws.cell(row=r, column=7, value=f'=IF(OR(C{r}="",F{r}=""),"",ABS(C{r}-F{r}))'), fmt=T_FMT)
        g = GISMETEO_2026_12.get(d.day)
        style(ws.cell(row=r, column=8, value=g[0] if g else None), F_INPUT, fmt="0")
        style(ws.cell(row=r, column=9, value=g[1] if g else None), F_INPUT, fmt="0")
        style(ws.cell(row=r, column=10, value=f'=IF(OR(H{r}="",I{r}=""),"",(H{r}+I{r})/2)'), fmt=T_FMT)
        style(ws.cell(row=r, column=11, value=f'=IF(OR(C{r}="",J{r}=""),"",ABS(C{r}-J{r}))'), fmt=T_FMT)

    ws["M10"] = "Параметры и итоги"
    ws["M10"].font = F_BOLD
    gr, kr = f"G{first}:G{last}", f"K{first}:K{last}"
    rows = [
        (11, "Наклон a, °C в день", f'=IF(N13<2,"",SLOPE({cr},{br}))', A_FMT),
        (12, "Сдвиг b, °C", f'=IF(N13<2,"",INTERCEPT({cr},{br}))', "0.00"),
        (13, "Дней с фактом", f"=COUNT({cr})", "0"),
        (14, "Средняя ошибка нашего прогноза, °C", f'=IF(COUNT({gr})=0,"",AVERAGE({gr}))', "0.0"),
        (15, "Дней, по которым она посчитана", f"=COUNT({gr})", "0"),
        (16, "Средняя ошибка Gismeteo, °C", f'=IF(COUNT({kr})=0,"",AVERAGE({kr}))', "0.0"),
        (17, "Дней, по которым она посчитана", f"=COUNT({kr})", "0"),
    ]
    for r, label, formula, fmt in rows:
        style(ws.cell(row=r, column=13, value=label), F_BASE, GREY, align=WRAP)
        style(ws.cell(row=r, column=14, value=formula),
              F_BOLD if r in (14, 16) else F_BASE, fmt=fmt)
    q = ws.cell(row=19, column=13,
                value="Для обсуждения: (1) Чей прогноз точнее и почему? Сравнивайте ошибки по одним и тем же дням. "
                      "(2) Gismeteo прогнозирует на месяц вперёд: как, по-вашему, меняется точность с удалением даты? "
                      "(3) Зимой нет устойчивого потепления, как весной. Подходит ли линейный тренд для декабря?")
    q.font = F_SUB
    q.alignment = WRAP
    ws.merge_cells("M19:Q24")

    ch = ScatterChart()
    ch.title = "Декабрь 2026: факт, наш тренд и прогноз Gismeteo"
    ch.style = 13
    ch.x_axis.title = "День декабря"
    ch.y_axis.title = "°C"
    ch.height, ch.width = 8.5, 17
    ch.roundedCorners = False
    ch.legend.position = "b"
    ch.legend.overlay = False
    ch.title.overlay = False
    ch.x_axis.title.overlay = False
    ch.y_axis.title.overlay = False
    ch.x_axis.delete = False
    ch.y_axis.delete = False
    ch.x_axis.crosses = "min"
    ch.y_axis.crosses = "min"
    xs = Reference(ws, min_col=2, min_row=first, max_row=last)
    for col, title, color, mode in ((3, "Факт", "4472C4", "circle"),
                                    (4, "Наш тренд", "C00000", "line"),
                                    (6, "Наш замороженный прогноз", "C00000", "triangle"),
                                    (10, "Gismeteo (днём + ночью) / 2", "70AD47", "dash")):
        s = Series(Reference(ws, min_col=col, min_row=first, max_row=last), xs, title=title)
        if mode in ("line", "dash"):
            s.marker.symbol = "none"
            s.graphicalProperties.line.solidFill = color
            if mode == "dash":
                s.graphicalProperties.line.dashStyle = "dash"
        else:
            s.marker.symbol = mode
            s.marker.size = 6
            s.marker.graphicalProperties.solidFill = color
            s.marker.graphicalProperties.line.solidFill = color
            s.graphicalProperties.line.noFill = True
        ch.series.append(s)
    ws.add_chart(ch, "M26")
    ws.freeze_panes = "A11"


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..")
    vals = load_data()
    build(True, vals, os.path.join(out, "weather_astana_student.xlsx"))
    build(False, vals, os.path.join(out, "weather_astana_teacher.xlsx"))
    print("ok")
