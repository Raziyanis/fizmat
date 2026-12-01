"""Round 6: restore the scenario version (idea for Kazakhstan 2050, 7 directions, scenario host lines)."""
import sys
from pptx import Presentation

src, dst = sys.argv[1], sys.argv[2]
prs = Presentation(src)
slides = list(prs.slides)


def find(label):
    for s in slides:
        for sh in s.shapes:
            if sh.is_placeholder and sh.has_text_frame and sh.text_frame.text.strip() == label:
                return s
    raise SystemExit('slide not found: ' + label)


def div6():
    for s in slides:
        k = [sh for sh in s.shapes if sh.name == 'kicker']
        if k and k[0].text_frame.text.strip() == 'ROUND 6':
            return s
    raise SystemExit('round 6 divider not found')


def set_runs(par, text):
    rs = par.runs
    rs[0].text = text
    for r in rs[1:]:
        r.text = ''


def shapes(slide, name):
    return [sh for sh in slide.shapes if sh.name == name]


DIV = div6()
TASK = find('ROUND 6 · БОЛАШАҚ ҚАЗАҚСТАН · Тапсырма')

set_runs(shapes(DIV, 'subtitle')[0].text_frame.paragraphs[0], 'Идея, которая сделает Казахстан лучше к 2050 году')
DIV.notes_slide.notes_text_frame.text = ('Ведущий 2: «Мы вспомнили историю, проверили знания и заглянули в мир технологий. Теперь самое главное — будущее!» '
                                         'Ведущий 1: «Представьте, что вы — команда молодых новаторов. Вам нужно предложить идею, которая поможет Казахстану стать лучше к 2050 году.»')

set_runs(shapes(TASK, 'title')[0].text_frame.paragraphs[0], 'Қазақстан – 2050: сіздің идеяңыз')
set_runs(shapes(TASK, 'subtitle')[0].text_frame.paragraphs[0],
         'Казахстан – 2050: ваша идея. Приложение, робот, AI-сервис, экологическая инициатива или технология для умного города')
DIRS = ['Умный город будущего', 'Искусственный интеллект в образовании', 'Роботы для сельского хозяйства', 'Экологическая безопасность',
        'Цифровая медицина', 'Альтернативная энергетика', 'Технологии для решения проблем регионов Казахстана']
from pptx.util import Pt
for sh, txt in zip(shapes(TASK, 'dir-text'), DIRS):
    set_runs(sh.text_frame.paragraphs[0], txt)
    if len(txt) > 30:
        for r in sh.text_frame.paragraphs[0].runs:
            r.font.size = Pt(13)
TASK.notes_slide.notes_text_frame.text = ('Ведущий 2: «У вас 4 минуты на подготовку и до 1 минуты на презентацию. Можно придумать приложение, робота, AI-сервис, '
                                          'экологическую инициативу или технологию для умного города.» Команды по очереди представляют свои идеи.')
prs.save(dst)
print('saved', dst, len(prs.slides))
