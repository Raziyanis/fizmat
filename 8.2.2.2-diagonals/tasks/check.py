# Проверка решения на тестах: python3 check.py 7 my_solution.py
import subprocess, sys, pathlib
k, prog = int(sys.argv[1]), sys.argv[2]
d = pathlib.Path(__file__).parent / "tests"
ok = True
for name in (f"{k:02d}", f"{k:02d}b"):
    inp = (d / f"{name}.in").read_text()
    exp = (d / f"{name}.out").read_text().split()
    got = subprocess.run([sys.executable, prog], input=inp, capture_output=True, text=True).stdout.split()
    print(name, "OK" if got == exp else f"ОШИБКА: ожидалось {' '.join(exp)}, получено {' '.join(got)}")
    ok &= got == exp
print("Балл:", 1 if ok else 0)
