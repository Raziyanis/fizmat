#!/usr/bin/env python3
"""Қалыптастырушы бағалау қорындағы барлық кодты іске қосып тексереді."""
import contextlib, io, sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from formative_pool import MCQ, ERR, CODE, ERRORS_FIX, ERRORS_EXPECT

def run(src):
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(src, {})
        return buf.getvalue().strip()
    except RecursionError:
        return 'RecursionError'
    except Exception as e:
        return type(e).__name__

bad = 0
def check(label, got, want, eq=True):
    global bad
    ok = (got == want) if eq else (got != want)
    bad += not ok
    print(('OK  ' if ok else 'FAIL'), label, repr(got), '==' if eq else '!=', repr(want))

for m in MCQ:
    check(m['id'] + ' key in range', 0 <= m['key'] < len(m['opts']), True)
for e in ERR:
    check(e['id'] + ' buggy', run(e['code']), e['expect'], eq=False)
    check(e['id'] + ' fix', run(e['fix']), e['expect'])
for c in CODE:
    check(c['id'] + ' sig', c['sol'].startswith(c['sig']), True)
    for call, want in c['tests']:
        check(c['id'] + ' ' + call, run(c['sol'] + '\n' + call), want)
for k, src in ERRORS_FIX.items():
    check(k + ' fix', run(src), ERRORS_EXPECT[k])
print('FAILED' if bad else 'ALL OK', bad)
sys.exit(1 if bad else 0)
