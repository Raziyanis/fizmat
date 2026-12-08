#!/usr/bin/env python3
"""src/ қалтасындағы бөліктерден екі дербес файл құрастырады:
    student.html — оқушыға арналған (интернетсіз де ашылады);
    teacher.html — мұғалімге арналған (оқушылардың нәтиже файлдарын жинайды).

Қолдану:
    python3 build.py                                  # оқушылар тізімінсіз (оқушы атын өзі жазады)
    python3 build.py --students тізім.txt --out папка  # тізімнен таңдайтын нұсқа
тізім.txt — бір жолға бір оқушы.
"""
import argparse
import base64
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / 'src'
sys.path.insert(0, str(HERE / 'tools'))
import formative_pool  # noqa: E402  (қалыптастырушы бағалау қоры)

# Жауап кілттері: src/common.js-тегі тапсырмалармен сәйкес келуі керек.
KEYS = {
    'matching': {'t1': 'D', 't2': 'B', 't3': 'F', 't4': 'A', 't5': 'C', 't6': 'E'},
    'errors': {'e1': 1, 'e2': 2, 'e3': 0, 'e4': 1, 'e5': 3},
    # формативті тапсырмалардың кілттері tools/formative_pool.py-ден алынады
}


KEYS['formative'], KEYS['formFix'] = formative_pool.keys()
KEYS['errorsFix'] = formative_pool.ERRORS_FIX


def read(name):
    return (SRC / name).read_text(encoding='utf-8')


def page(title, header, body, js, init):
    return f"""<!DOCTYPE html>
<html lang="kk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>
{read('style.css')}</style>
</head>
<body data-lang="kk">

{header}
{body}
<footer class="foot">9.2.5.10 · 9.2.5.11 · Рекурсия · 9B</footer>

<script>
{js}
{init}
</script>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--students', help='оқушылар тізімі бар .txt файл (бір жолға бір оқушы)')
    ap.add_argument('--out', default=str(HERE), help='дайын файлдар сақталатын қалта')
    ap.add_argument('--server', default='', help='Apps Script веб-қосымшасының сілтемесі (.../exec): тікелей байланыс үшін')
    args = ap.parse_args()

    students = []
    if args.students:
        students = [s.strip() for s in Path(args.students).read_text(encoding='utf-8').splitlines() if s.strip()]

    common = read('common.js')
    common = common.replace('/*STUDENTS*/[]', json.dumps(students, ensure_ascii=False))
    common = common.replace("/*SERVER*/''", json.dumps(args.server.strip()))
    common = common.replace('/*POOL*/null', json.dumps(formative_pool.public(), ensure_ascii=False))
    keys_b64 = base64.b64encode(json.dumps(KEYS, ensure_ascii=False).encode('utf-8')).decode('ascii')
    common = common.replace('/*KEYS*/', keys_b64)

    header = read('header.html')
    teacher_header = header.split('<div class="who" id="whoBox">')[0] + header[header.index('<div class="langs"'):]
    teacher_header = teacher_header.replace('<div class="spacer"></div>',
                                            '<span class="pill" style="background:#fff3c4;color:#7a5600"><span class="kk">Мұғалім</span><span class="ru">Учитель</span></span>\n    <div class="spacer"></div>')

    init = "setLang(localStorage.getItem('rec9b:lang') || 'kk');\n"
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / 'student.html').write_text(
        page('Рекурсия — 9B', header, read('student.body.html'), common + read('student.js'), init + 'initStudent();'),
        encoding='utf-8')
    (out / 'teacher.html').write_text(
        page('Рекурсия — 9B · Мұғалім', teacher_header, read('teacher.body.html'), common + read('teacher.js'), init + 'initTeacher();'),
        encoding='utf-8')
    print('Дайын:', out / 'student.html', ',', out / 'teacher.html', f'(оқушылар: {len(students)})')


if __name__ == '__main__':
    main()
