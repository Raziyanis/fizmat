"""Round 5 for paper cards: rules+timing slide, criteria, all six situations on one slide, prep timer (1 min), broadcast timer (30 s).
Removes the card-selection slide and the six individual card slides."""
import sys
from lxml import etree
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

src, dst = sys.argv[1], sys.argv[2]
prs = Presentation(src)
P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NAVY, TEAL, GOLD, SKYL, WHITE = (RGBColor(0x0B, 0x1F, 0x3A), RGBColor(0x0A, 0x7F, 0x95), RGBColor(0xB0, 0x78, 0x00),
                                 RGBColor(0xE3, 0xF6, 0xFA), RGBColor(0xFF, 0xFF, 0xFF))
slides = list(prs.slides)
DIV, CRIT, GRID, CARD1, EXEC = slides[45], slides[46], slides[47], slides[48], slides[54]
RULES = slides[49]                 # card 2 is reused as the rules slide
DELETE = slides[50:54]             # cards 3..6

EVENTS = [
    ("25 қазан 1990", "25 октября 1990", "Мемлекеттік егемендік туралы декларация қабылданды", "Принята Декларация о государственном суверенитете"),
    ("16 желтоқсан 1991", "16 декабря 1991", "Қазақстан Республикасының Тәуелсіздігі жарияланды", "Провозглашена независимость Республики Казахстан"),
    ("2 наурыз 1992", "2 марта 1992", "Қазақстан Біріккен Ұлттар Ұйымына мүше болды", "Казахстан стал членом Организации Объединённых Наций"),
    ("4 маусым 1992", "4 июня 1992", "Мемлекеттік Ту мен Елтаңба бекітілді", "Утверждены Государственный флаг и Государственный герб"),
    ("15 қараша 1993", "15 ноября 1993", "Ұлттық валюта — теңге айналымға енгізілді", "Введена в обращение национальная валюта — тенге"),
    ("10 желтоқсан 1997", "10 декабря 1997", "Елорда Алматыдан Ақмолаға көшірілді", "Столица перенесена из Алматы в Акмолу"),
]
RULES_KZ = [
    "Әр команда жеребе бойынша бір карточка алады.",
    "Карточкада тәуелсіздік тарихындағы бір оқиға жазылған.",
    "Команда сол күннен «тікелей эфир» жүргізеді: жүргізуші, тілші, куәгерлер.",
    "Эфирде оқиға мен жыл аталады.",
    "Соңында Қазақстанға 35 жылдыққа тілек айтылады.",
    "Эфирге команданың барлық мүшесі қатысады.",
]
RULES_RU = [
    "Каждая команда по жребию получает одну карточку.",
    "На карточке — событие из истории независимости.",
    "Команда ведёт «прямой эфир» из этого дня: ведущий, корреспондент, очевидцы.",
    "В эфире называются событие и год.",
    "В конце звучит пожелание Казахстану к 35-летию.",
    "В эфире участвует вся команда.",
]
TIMES = [("1 минут", "Дайындық · подготовка", "барлық команда бір мезгілде · все одновременно"),
         ("30 сек", "Эфир · эфир", "әр командаға · на каждую команду"),
         ("7 минут", "Раунд · весь раунд", "жеребе, дайындық, 6 эфир · жребий, подготовка, 6 эфиров")]


# ------------------------------------------------------------------ helpers
def runs_text(par, text):
    rs = par.runs
    rs[0].text = text
    for r in rs[1:]:
        r.text = ''


def named(slide, name):
    return [sh for sh in slide.shapes if sh.name == name]


def remove(shape):
    shape._element.getparent().remove(shape._element)


def drop_timing(slide):
    for t in slide._element.findall('{%s}timing' % P):
        slide._element.remove(t)


def set_notes(slide, text):
    tf = slide.notes_slide.notes_text_frame
    tf.text = text


def textbox(slide, x, y, w, h, paras, anchor=MSO_ANCHOR.TOP, name='text'):
    """paras: list of (text, size, bold, color, align, space_after)."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tb.name = name
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, (txt, size, bold, color, align, after) in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(after)
        if isinstance(txt, list):           # list of (text, bold, color)
            for t, b, c in txt:
                r = p.add_run(); r.text = t; r.font.size = Pt(size); r.font.bold = b; r.font.color.rgb = c; r.font.name = 'Arial'
        else:
            r = p.add_run(); r.text = txt; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color; r.font.name = 'Arial'
    return tb


def card(slide, x, y, w, h, fill=SKYL, name='card'):
    sh = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.name = name
    sh.adjustments[0] = 0.08
    sh.fill.solid(); sh.fill.fore_color.rgb = fill
    sh.line.fill.background()
    sh.shadow.inherit = False
    return sh


def circle(slide, x, y, d, label, size=20):
    sh = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(y), Inches(d), Inches(d))
    sh.name = 'num'
    sh.fill.solid(); sh.fill.fore_color.rgb = RGBColor(0xFE, 0xC5, 0x0C)
    sh.line.fill.background()
    sh.shadow.inherit = False
    tf = sh.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = label; r.font.size = Pt(size); r.font.bold = True; r.font.color.rgb = NAVY; r.font.name = 'Arial'


def round_label(slide, text):
    for sh in slide.shapes:
        if sh.is_placeholder and sh.has_text_frame and sh.text_frame.text.startswith('ROUND'):
            runs_text(sh.text_frame.paragraphs[0], text)
            return


def strip(slide, keep=lambda sh: sh.is_placeholder):
    for sh in list(slide.shapes):
        if not keep(sh):
            remove(sh)


# ------------------------------------------------------------------ 1. divider
runs_text(named(DIV, 'rule')[0].text_frame.paragraphs[0], 'Карточка — қағазда · дайындық 1 минут · эфир 30 секунд · Карточка на бумаге · подготовка 1 мин · эфир 30 с')
set_notes(DIV, 'Ведущий 1: «Енді көңіл көтеретін кез келді! Әр команда тарихтағы бір күнге барып, сол жерден тікелей эфир жүргізеді!» '
               'Ведущий 2: «Каждая команда тянет бумажную карточку с событием из истории независимости. Задание у всех одинаковое – '
               '30-секундный «прямой эфир» из этого дня. Все команды готовятся одновременно одну минуту.» Далее – слайд с правилами.')

# ------------------------------------------------------------------ 2. rules + timing (reuse card-2 slide)
strip(RULES)
drop_timing(RULES)
round_label(RULES, 'ROUND 5 · ҚЫЗЫҚ ТАПСЫРМА · Ереже')
textbox(RULES, 1.15, 0.85, 11.7, 0.7, [('Ереже · Правила', 34, True, NAVY, PP_ALIGN.LEFT, 0)], name='title')
textbox(RULES, 1.15, 1.6, 11.7, 0.45, [('«Тікелей эфир»: тарихтағы бір күн · «Прямой эфир»: один день из истории независимости', 16, False, TEAL, PP_ALIGN.LEFT, 0)], name='subtitle')
for col, (lines, x) in enumerate([(RULES_KZ, 1.15), (RULES_RU, 7.1)]):
    paras = [([(str(i + 1) + '.  ', True, GOLD), (ln, False, NAVY)], 16, False, NAVY, PP_ALIGN.LEFT, 6) for i, ln in enumerate(lines)]
    textbox(RULES, x, 2.15, 5.75, 3.45, paras, name='rules-' + ('kz' if col == 0 else 'ru'))
for k, (big, lab, sub) in enumerate(TIMES):
    x = 1.15 + k * 3.95
    card(RULES, x, 5.75, 3.75, 1.2, fill=(RGBColor(0xFF, 0xF6, 0xD6) if k == 0 else SKYL), name='time-card')
    textbox(RULES, x + 0.2, 5.8, 3.35, 1.1, [
        (big, 24, True, NAVY, PP_ALIGN.LEFT, 0),
        (lab, 15, True, GOLD, PP_ALIGN.LEFT, 0),
        (sub, 12, False, TEAL, PP_ALIGN.LEFT, 0)], name='time-text')
set_notes(RULES, 'Ведущий зачитывает правила. Карточки бумажные: капитаны тянут их по жребию. '
                 'Подготовка – 1 минута для всех одновременно (следующий слайд «Бағалау», затем «Дайындық» с таймером), '
                 'затем команды по очереди выходят в эфир по 30 секунд (слайд «Орындау», таймер перезапускается для каждой команды).')

# ------------------------------------------------------------------ 3. six situations on one slide (reuse grid slide)
strip(GRID)
round_label(GRID, 'ROUND 5 · ҚЫЗЫҚ ТАПСЫРМА · 6 ситуация')
textbox(GRID, 1.15, 0.85, 11.7, 0.7, [('6 ситуация · 6 ситуаций', 34, True, NAVY, PP_ALIGN.LEFT, 0)], name='title')
for i, (dkz, dru, kz, ru) in enumerate(EVENTS):
    col, row = i % 3, i // 3
    x, y = 1.15 + col * 3.95, 1.75 + row * 2.6
    card(GRID, x, y, 3.75, 2.4)
    circle(GRID, x + 0.18, y + 0.18, 0.55, str(i + 1), 18)
    textbox(GRID, x + 0.9, y + 0.2, 2.7, 0.55, [(dkz, 15, True, GOLD, PP_ALIGN.LEFT, 0), (dru, 12, False, TEAL, PP_ALIGN.LEFT, 0)], name='date')
    textbox(GRID, x + 0.2, y + 0.9, 3.35, 1.4, [(kz, 17, True, NAVY, PP_ALIGN.LEFT, 4), (ru, 14, False, TEAL, PP_ALIGN.LEFT, 0)], name='event')
set_notes(GRID, 'Все шесть ситуаций (для ведущих и жюри; при желании слайд можно удалить). '
                '1) 25.10.1990 – Декларация о государственном суверенитете Казахской ССР. 2) 16.12.1991 – Конституционный закон о государственной независимости. '
                '3) 02.03.1992 – Казахстан принят в ООН. 4) 04.06.1992 – утверждены флаг (автор Ш. Ниязбеков) и герб (Ж. Малибеков, Ш. Уалиханов). '
                '5) 15.11.1993 – введён тенге (День национальной валюты). 6) 10.12.1997 – столица перенесена в Акмолу; в 1998 году город переименован в Астану.')

# ------------------------------------------------------------------ 4. preparation timer slide, 1 minute (reuse card-1 slide)
for sh in list(CARD1.shapes):
    if sh.is_placeholder or sh.name in ('TIMER_BAR', 'TIMER_START', 'TIMER_UP', 'timer-track', 'timer-dial'):
        continue
    remove(sh)
round_label(CARD1, 'ROUND 5 · ҚЫЗЫҚ ТАПСЫРМА · Дайындық')
runs_text(named(CARD1, 'TIMER_START')[0].text_frame.paragraphs[0], '1:00')
for r in named(CARD1, 'TIMER_START')[0].text_frame.paragraphs[0].runs:
    r.font.size = Pt(24)
textbox(CARD1, 1.15, 1.7, 11.7, 1.3, [('ДАЙЫНДЫҚ', 66, True, GOLD, PP_ALIGN.CENTER, 0)], anchor=MSO_ANCHOR.MIDDLE, name='title')
textbox(CARD1, 1.15, 3.2, 11.7, 1.6, [
    ('Барлық команда бір мезгілде 1 минут дайындалады', 24, True, NAVY, PP_ALIGN.CENTER, 4),
    ('Все команды готовятся одновременно — 1 минута', 20, False, TEAL, PP_ALIGN.CENTER, 10),
    ('Рөлдер · оқиға мен жыл · соңында 35 жылдыққа тілек', 16, False, NAVY, PP_ALIGN.CENTER, 0)], name='subtitle')
set_notes(CARD1, 'Клик – таймер 1 минута (полоса убывает, в конце – «Уақыт бітті!»). Затем – слайд «Орындау» (эфир 30 секунд).')


def build_timing(bar, start, up, secs):
    ms = secs * 1000
    xml = (f'<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
           f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
           f'<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
           f'<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
           f'<p:par><p:cTn id="5" presetID="22" presetClass="exit" presetSubtype="2" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
           f'<p:animEffect transition="out" filter="wipe(right)"><p:cBhvr><p:cTn id="6" dur="{ms}"/><p:tgtEl><p:spTgt spid="{bar}"/></p:tgtEl></p:cBhvr></p:animEffect>'
           f'<p:set><p:cBhvr><p:cTn id="7" dur="1" fill="hold"><p:stCondLst><p:cond delay="{ms - 1}"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{bar}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set>'
           f'</p:childTnLst></p:cTn></p:par>'
           f'<p:par><p:cTn id="8" presetID="1" presetClass="exit" presetSubtype="0" fill="hold" grpId="0" nodeType="withEffect"><p:stCondLst><p:cond delay="{ms}"/></p:stCondLst><p:childTnLst>'
           f'<p:set><p:cBhvr><p:cTn id="9" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{start}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set>'
           f'</p:childTnLst></p:cTn></p:par>'
           f'<p:par><p:cTn id="10" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="withEffect"><p:stCondLst><p:cond delay="{ms}"/></p:stCondLst><p:childTnLst>'
           f'<p:set><p:cBhvr><p:cTn id="11" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{up}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
           f'</p:childTnLst></p:cTn></p:par>'
           f'</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
           f'</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
           f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
           f'</p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>'
           f'<p:bldP spid="{bar}" grpId="0" animBg="1"/><p:bldP spid="{start}" grpId="0" animBg="1"/><p:bldP spid="{up}" grpId="0" animBg="1"/>'
           f'</p:bldLst></p:timing>')
    return etree.fromstring(xml)


ids = {sh.name: sh.shape_id for sh in CARD1.shapes}
drop_timing(CARD1)
timing = build_timing(ids['TIMER_BAR'], ids['TIMER_START'], ids['TIMER_UP'], 60)
ext = CARD1._element.find('{%s}extLst' % P)
(ext.addprevious(timing) if ext is not None else CARD1._element.append(timing))

# ------------------------------------------------------------------ 5. broadcast slide (30 s): remove link back to deleted card grid
for sh in named(EXEC, 'btn'):
    remove(sh)
round_label(EXEC, 'ROUND 5 · ҚЫЗЫҚ ТАПСЫРМА · Эфир')
runs_text(named(EXEC, 'title')[0].text_frame.paragraphs[0], 'ЭФИРДЕ!')
runs_text(named(EXEC, 'subtitle')[0].text_frame.paragraphs[0], 'Эфир – 30 секунд · В эфире – до 30 секунд')
set_notes(EXEC, 'Команды выходят по очереди. Перед каждой командой нажмите клик – таймер 30 секунд. '
                'Для следующей команды вернитесь на слайд (стрелка влево, затем вправо) – таймер перезапустится. '
                'Превышение 30 секунд – «сәйкестік» не выше 1 балла. После последней команды листайте вперёд – к раунду 6.')

# ------------------------------------------------------------------ 6. delete cards 3..6 and reorder round 5
# drop hyperlink relationships to slides from the reworked slides (their buttons/tiles were removed)
for sl in (GRID, CARD1, EXEC, RULES):
    for rId, rel in list(sl.part.rels.items()):
        if rel.reltype.endswith('/slide'):
            sl.part.drop_rel(rId)
lst = prs.slides._sldIdLst
id_of = {}
for sldId in list(lst):
    id_of[prs.part.related_part(sldId.rId)] = sldId
for s in DELETE:
    sid = id_of[s.part]
    prs.part.drop_rel(sid.rId)
    lst.remove(sid)
order = [DIV, RULES, CRIT, GRID, CARD1, EXEC]
anchor = id_of[DIV.part]
elems = [id_of[s.part] for s in order]
for e in elems:
    lst.remove(e)
# insert in order at the position where the divider was
pos = 45
for k, e in enumerate(elems):
    lst.insert(pos + k, e)
prs.save(dst)
print('saved', dst, 'slides:', len(prs.slides))
