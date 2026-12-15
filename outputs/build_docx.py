import sys
sys.path.insert(0, '/home/user/fizmat/outputs')
from content_kz import TITLE, NOTE, ITEMS
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH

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
p = doc.add_paragraph()
r = p.add_run(NOTE); r.italic = True; r.font.size = Pt(10)

for num, title, paras in ITEMS:
    doc.add_heading(f"{num}. {title}", level=1)
    for para in paras:
        doc.add_paragraph(para).alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

out = '/home/user/fizmat/outputs/инновация_жауаптары_25_сұрақ.docx'
doc.save(out)
print(out)
print('items:', len(ITEMS), 'min paras:', min(len(p) for _,_,p in ITEMS))
