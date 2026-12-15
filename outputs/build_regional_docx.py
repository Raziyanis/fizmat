import sys
sys.path.insert(0, '/home/user/fizmat/outputs')
from regional_a_kz import TITLE, NOTE, INTRO, PART_A
from regional_b_kz import PART_B
from regional_c_kz import PART_C
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH

items = PART_A + PART_B + PART_C
assert [n for n, _, _ in items] == list(range(1, 26))
doc = Document()
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2.5)
    s.top_margin = s.bottom_margin = Cm(2.0)
st = doc.styles['Normal']
st.font.name = 'Times New Roman'
st.font.size = Pt(12)
st.paragraph_format.space_after = Pt(6)
st.paragraph_format.line_spacing = 1.15
t = doc.add_heading(TITLE, level=0)
t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = doc.add_paragraph().add_run(NOTE); r.italic = True; r.font.size = Pt(10)
doc.add_heading("Кіріспе", level=1)
for p in INTRO:
    doc.add_paragraph(p).alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
total = sum(len(p.split()) for p in INTRO)
for n, title, paras in items:
    doc.add_heading(f"{n}. {title}", level=1)
    for p in paras:
        doc.add_paragraph(p).alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    w = sum(len(p.split()) for p in paras); total += w
    print(n, len(paras), w)
out = '/home/user/fizmat/outputs/аймақтық_стратегия_25_сұрақ.docx'
doc.save(out)
print(out, 'total words', total)
