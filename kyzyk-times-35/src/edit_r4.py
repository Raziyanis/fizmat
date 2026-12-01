"""Round 4 «AI СЕНЕСІҢ БЕ?»: 10 statements (1 point each) on the 35th anniversary of independence, framed as claims made by an AI."""
import sys
from pptx import Presentation
from pptx.enum.dml import MSO_THEME_COLOR

src, dst = sys.argv[1], sys.argv[2]
prs = Presentation(src)
slides = list(prs.slides)
DIV = slides[34]          # slide 35
FIRST = 35                # slide 36 (0-based index)

# (kz statement, ru statement, true?, kz explanation, ru explanation)
ST = [
    ("Қазақстан — теңізге шығатын жолы жоқ елдердің ішіндегі ең үлкені.",
     "Казахстан — крупнейшая в мире страна без выхода к морю.", True,
     "Иә, Қазақстан — әлемдегі ең үлкен құрлықішілік мемлекет.",
     "Да, это крупнейшее государство мира без выхода к Мировому океану."),
    ("Аумағы бойынша Қазақстан әлемде 5-орында.",
     "По площади Казахстан занимает 5-е место в мире.", False,
     "Қазақстан аумағы бойынша әлемде 9-орында.",
     "Казахстан — девятая страна мира по площади."),
    ("1991 жылғы 29 тамызда Семей ядролық сынақ полигоны жабылды.",
     "29 августа 1991 года закрыт Семипалатинский ядерный полигон.", True,
     "Иә, полигон тәуелсіздік жарияланғанға дейін жабылды.",
     "Да, полигон закрыт ещё до провозглашения независимости."),
    ("1991 жылғы 16 желтоқсаннан кейін ғарышқа ұшқан қазақстандық ғарышкерлер — екеу: Талғат Мұсабаев (1994) және Айдын Айымбетов (2015).",
     "После 16 декабря 1991 года в космос летали два казахстанских космонавта: Талгат Мусабаев (1994) и Айдын Аимбетов (2015).", True,
     "Иә. Тұңғыш қазақ ғарышкері Тоқтар Әубәкіров 1991 жылғы қазанда, тәуелсіздік жарияланғанға дейін ұшқан.",
     "Да. Первый казахский космонавт Токтар Аубакиров летал в октябре 1991 года, до провозглашения независимости."),
    ("Қазақстан тәуелсіздігін бірінші болып мойындаған мемлекет — АҚШ.",
     "Первым государством, признавшим независимость Казахстана, стали США.", False,
     "Бірінші болып Түркия таныды — 1991 жылғы 16 желтоқсанда, тәуелсіздік жарияланған күні.",
     "Первой независимость Казахстана признала Турция — 16 декабря 1991 года, в день её провозглашения."),
    ("Мемлекеттік Тудағы күн мен қыран — күміс түсті.",
     "Солнце и орёл на Государственном флаге — серебристого цвета.", False,
     "Күн, қыран және ою-өрнек — алтын түсті, Тудың фоны — көгілдір.",
     "Солнце, орёл и орнамент — золотистого цвета, полотнище — голубое."),
    ("2011 жылы Астана мен Алматыда VII қысқы Азия ойындары өтті.",
     "В 2011 году в Астане и Алматы прошли VII зимние Азиатские игры.", True,
     "Иә, ойындар 2011 жылдың қаңтар–ақпанында өтті.",
     "Да, игры прошли в январе–феврале 2011 года."),
    ("Қазақстан ешқашан БҰҰ Қауіпсіздік Кеңесінің мүшесі болған жоқ.",
     "Казахстан никогда не входил в Совет Безопасности ООН.", False,
     "2017–2018 жылдары Қазақстан БҰҰ Қауіпсіздік Кеңесінің тұрақты емес мүшесі болды — Орталық Азиядан тұңғыш.",
     "В 2017–2018 годах Казахстан был непостоянным членом Совета Безопасности ООН — первым из Центральной Азии."),
    ("Тәуелсіз Қазақстанның тұңғыш олимпиада чемпионы — Ольга Рыпакова.",
     "Первой олимпийской чемпионкой независимого Казахстана стала Ольга Рыпакова.", False,
     "Тұңғыш чемпион — шаңғышы Владимир Смирнов (1994, Лиллехаммер). О. Рыпакова 2012 жылы чемпион атанды.",
     "Первый чемпион — лыжник Владимир Смирнов (1994, Лиллехаммер). О. Рыпакова стала чемпионкой в 2012 году."),
    ("2010 жылы Қазақстан ЕҚЫҰ-ға төрағалық етті.",
     "В 2010 году Казахстан председательствовал в ОБСЕ.", True,
     "Иә, ТМД елдерінің ішінде бірінші. Сол жылы желтоқсанда Астанада ЕҚЫҰ саммиті өтті.",
     "Да, первым из стран СНГ; в декабре 2010 года в Астане прошёл саммит ОБСЕ."),
]
assert len(ST) == 10 and sum(1 for s in ST if s[2]) == 5


def set_runs(par, text):
    rs = par.runs
    rs[0].text = text
    for r in rs[1:]:
        r.text = ''


def shape(slide, name):
    return [sh for sh in slide.shapes if sh.name == name][0]


def set_lines(sh, lines):
    tf = sh.text_frame
    assert len(tf.paragraphs) == len(lines), (sh.name, len(tf.paragraphs))
    for par, line in zip(tf.paragraphs, lines):
        set_runs(par, line)


def round_label(slide, text):
    for sh in slide.shapes:
        if sh.is_placeholder and sh.has_text_frame and sh.text_frame.text.startswith('ROUND'):
            set_runs(sh.text_frame.paragraphs[0], text)


import copy
BODY = copy.deepcopy(slides[FIRST].notes_slide.notes_placeholder._element)


def notes(slide, text):
    ns = slide.notes_slide
    if ns.notes_text_frame is None:          # duplicated slides may come without a notes body placeholder
        el = copy.deepcopy(BODY)
        ns.shapes._spTree.append(el)
    ns.notes_text_frame.text = text


# divider
set_lines(shape(DIV, 'rule'), ['10 тұжырым · на обсуждение 15 секунд · 1 балл за верный ответ'])
notes(DIV, 'Ведущий 2: «Искусственный интеллект уже меняет наш мир. Но можно ли верить всему, что он говорит о нашей истории?» '
           'Ведущий 1: «Қазір ЖИ тәуелсіз Қазақстан туралы 10 тұжырым айтады. Ақиқат па, жалған ба — сендер шешесіңдер!» '
           'Ведущий 2: «На каждое утверждение 15 секунд. За каждый правильный ответ — 1 балл.»')

for i, (kz, ru, truth, ekz, eru) in enumerate(ST):
    q, a = slides[FIRST + 2 * i], slides[FIRST + 2 * i + 1]
    n = i + 1
    round_label(q, f'ROUND 4 · AI СЕНЕСІҢ БЕ? · {n}/10')
    set_lines(shape(q, 'num'), [str(n)])
    set_lines(shape(q, 'statement'), ['ЖИ айтты: ' + kz, 'ИИ утверждает: ' + ru])
    if len(kz) > 90:                      # long statement: smaller type so it clears the answer buttons
        from pptx.util import Pt
        for par, size in zip(shape(q, 'statement').text_frame.paragraphs, (26, 19)):
            for r in par.runs:
                r.font.size = Pt(size)
    notes(q, f'Ответ: {"ПРАВДА (Ақиқат)" if truth else "ЛОЖЬ (Жалған)"}. Клик – таймер 15 с.')
    round_label(a, f'ROUND 4 · AI СЕНЕСІҢ БЕ? · {n}/10 · Жауап')
    v = shape(a, 'verdict')
    set_lines(v, ['АҚИҚАТ', 'ПРАВДА'] if truth else ['ЖАЛҒАН', 'ЛОЖЬ'])
    v.fill.solid()
    v.fill.fore_color.theme_color = MSO_THEME_COLOR.ACCENT_5 if truth else MSO_THEME_COLOR.ACCENT_4
    set_lines(shape(a, 'statement'), [kz])
    set_lines(shape(a, 'explanation'), [ekz + ' ' + eru])
    tail = (' Ведущий 1: «Міне, маңызды сабақ! ЖИ — күшті құрал, бірақ деректі тексеру әрқашан қажет!» '
            'Ведущий 2: «Именно поэтому нужно не просто пользоваться искусственным интеллектом, но и уметь проверять информацию!»') if n == 10 else ''
    notes(a, 'Ведущий кратко объясняет: ' + eru + tail)

prs.save(dst)
print('saved', dst, len(prs.slides))
