"""Round 5: one common format for all cards («Тікелей эфир») + rubric on the criteria slide."""
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

src, dst = sys.argv[1], sys.argv[2]
prs = Presentation(src)
S = {i: s for i, s in enumerate(prs.slides, 1)}
NAVY, TEAL, GOLD = RGBColor(0x0B, 0x1F, 0x3A), RGBColor(0x0A, 0x7F, 0x95), RGBColor(0xB0, 0x78, 0x00)

EVENTS = [
    ("1991", "29 тамыз 1991 жыл: Семей ядролық сынақ полигоны жабылды.", "29 августа 1991 года: закрыт Семипалатинский ядерный полигон.",
     "Указ о закрытии Семипалатинского испытательного ядерного полигона подписан 29 августа 1991 года – до провозглашения независимости; это один из шагов, открывших путь к суверенитету."),
    ("1991", "2 қазан 1991 жыл: Тоқтар Әубәкіров ғарышқа ұшты — тұңғыш қазақ ғарышкері.", "2 октября 1991 года: Токтар Аубакиров – первый казахский космонавт – отправился в космос.",
     "Полёт на корабле «Союз ТМ-13» стартовал с Байконура 2 октября 1991 года, ещё до провозглашения независимости."),
    ("1991", "16 желтоқсан 1991 жыл: Қазақстан Тәуелсіздігі жарияланды.", "16 декабря 1991 года: провозглашена независимость Казахстана.",
     "16 декабря 1991 года принят Конституционный закон «О государственной независимости Республики Казахстан»."),
    ("1992", "4 маусым 1992 жыл: Мемлекеттік Ту мен Елтаңба бекітілді.", "4 июня 1992 года: утверждены Государственный флаг и герб.",
     "Автор флага – Шакен Ниязбеков, авторы герба – Жандарбек Малибеков и Шот-Аман Уалиханов. 4 июня – День государственных символов."),
    ("1998", "10 маусым 1998 жыл: жаңа елорда Астананың халықаралық таныстырылымы өтті.", "10 июня 1998 года: международная презентация новой столицы – Астаны.",
     "Столица перенесена в Акмолу 10 декабря 1997 года, в мае 1998 года город переименован в Астану, 10 июня 1998 года прошла её международная презентация."),
    ("2006", "18 маусым 2006 жыл: тұңғыш ұлттық байланыс спутнигі KazSat-1 ұшырылды.", "18 июня 2006 года: запущен первый национальный спутник связи KazSat-1.",
     "KazSat-1 выведен на орбиту ракетой «Протон-М» с Байконура 18 июня 2006 года."),
]
COND_KZ = "Осы күннен 30 секундтық эфир: әркімнің рөлі бар, соңында 35 жылдыққа тілек."
COND_RU = "Эфир 30 секунд: роль у каждого, в конце — пожелание к 35-летию."


def set_runs(par, text):
    runs = par.runs
    runs[0].text = text
    for r in runs[1:]:
        r.text = ''


def shapes(slide, name):
    return [sh for sh in slide.shapes if sh.name == name]


def set_text(sh, lines):
    tf = sh.text_frame
    assert len(tf.paragraphs) == len(lines), (sh.name, len(tf.paragraphs))
    for par, line in zip(tf.paragraphs, lines):
        set_runs(par, line)


def set_notes(slide, text):
    tf = slide.notes_slide.notes_text_frame
    if not tf.paragraphs[0].runs:
        tf.text = text
        return
    set_runs(tf.paragraphs[0], text)
    for p in tf.paragraphs[1:]:
        for r in p.runs:
            r.text = ''


# ---- divider + cards + perform slide
set_text(shapes(S[46], 'subtitle')[0], ['Тәуелсіздікке 35 жыл · «Тікелей эфир» тарихтан'])
set_text(shapes(S[46], 'rule')[0], ['Барлық карточкада бір формат: оқиға күнінен «тікелей эфир» · подготовка 20 с · эфир до 30 с'])
set_notes(S[46], 'Ведущий 1: «Енді көңіл көтеретін кез келді! Әр команда тарихтағы бір күнге барып, сол жерден тікелей эфир жүргізеді!» '
          'Ведущий 2: «Каждая команда выбирает карточку с событием из истории независимости. Задание у всех одинаковое: '
          '30-секундный «прямой эфир» из этого дня, роль у каждого участника, в конце – пожелание Казахстану к 35-летию. Подготовка – 20 секунд.»')
for k, (year, kz, ru, fact) in enumerate(EVENTS):
    sl = S[49 + k]
    set_text(shapes(sl, 'task')[0], ['«Тікелей эфир · ' + year + '». ' + kz + ' ' + COND_KZ, ru + ' ' + COND_RU])
    set_notes(sl, 'Справка для ведущих: ' + fact + ' Клик – таймер подготовки 20 с. Затем кнопка «Орындау 30 сек».')
set_text(shapes(S[55], 'subtitle')[0], ['Эфир – 30 секунд · рөлдер · оқиға мен жыл · соңында тілек'])

# ---- criteria slide with rubric
sl = S[47]
RUB = [
    ['2 — барлық шарт орындалды: оқиға мен жыл айтылды, 30 секунд, соңында тілек', '1 — бір шарт бұзылды', '0 — тапсырма орындалмады'],
    ['2 — тың идея, әзіл, рөлдер ойластырылған', '1 — қарапайым, бірақ өз идеясы бар', '0 — жаттанды не көшірме'],
    ['1 — барлығы (не көпшілігі) рөл алды', '0 — 1–2 адам ғана қатысты'],
]
cards, nums, texts = shapes(sl, 'crit-card'), shapes(sl, 'num'), shapes(sl, 'crit-text')
for k in range(3):
    c, n, t = cards[k], nums[k], texts[k]
    x = c.left
    c.top, c.height = Inches(1.95), Inches(4.15)
    n.left, n.top, n.width, n.height = x + Inches(0.2), Inches(2.15), Inches(0.85), Inches(0.85)
    for par in n.text_frame.paragraphs:
        for r in par.runs:
            r.font.size = Pt(28)
    t.left, t.top, t.width, t.height = x + Inches(1.2), Inches(2.1), c.width - Inches(1.35), Inches(0.95)
    for par in t.text_frame.paragraphs:
        par.alignment = 1  # left
    tb = sl.shapes.add_textbox(x + Inches(0.2), Inches(3.25), c.width - Inches(0.4), Inches(2.75))
    tb.name = 'rubric'
    tf = tb.text_frame
    tf.word_wrap = True
    for i, line in enumerate(RUB[k]):
        par = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        par.space_after = Pt(8)
        pts, rest = line.split(' — ', 1)
        r1 = par.add_run(); r1.text = pts + ' — '; r1.font.bold = True; r1.font.size = Pt(16); r1.font.color.rgb = GOLD; r1.font.name = 'Arial'
        r2 = par.add_run(); r2.text = rest; r2.font.size = Pt(16); r2.font.color.rgb = NAVY; r2.font.name = 'Arial'
tot = shapes(sl, 'total')[0]
tot.top = Inches(6.25)
set_text(tot, ['Максимум · 5 ұпай · 30 секундтан асса — сәйкестік ең көбі 1 ұпай'])
set_notes(sl, 'Шкала одинакова для всех карточек: формат задания у всех команд один («Тікелей эфир»), отличается только событие. '
          'Каждый член жюри оценивает независимо, итог – среднее трёх оценок. Превышение 30 секунд – «сәйкестік» не выше 1.')

prs.save(dst)
print('saved', dst)
