"""Қалыптастырушы бағалаудың тапсырмалар қоры.

Әр оқушыға аты-жөні бойынша (тұрақты түрде) жеке нұсқа құрылады:
1 таңдау тапсырмасы (mcq) + 2 «қатені анықта» (err) + 7 «код жаз» (code).
build.py ашық бөлігін common.js-ке, ал кілттерді (key, fix, sol) KEYS-ке қосады.
tools/check_pool.py барлық кодты Python-да іске қосып тексереді.
"""

MCQ = [
    {'id': 'm1', 'q': ['Рекурсивті функция дегеніміз —', 'Рекурсивная функция — это'],
     'opts': [['цикл ішінде шақырылатын функция', 'функция, вызываемая внутри цикла'],
              ['өзін-өзі тікелей немесе жанама шақыратын функция', 'функция, которая прямо или косвенно вызывает саму себя'],
              ['мән қайтармайтын функция', 'функция, которая не возвращает значение'],
              ['параметрі жоқ функция', 'функция без параметров']],
     'key': 1},
    {'id': 'm2', 'q': ['Рекурсивті функцияда базалық жағдай не үшін қажет?', 'Зачем в рекурсивной функции нужен базовый случай?'],
     'opts': [['функцияның жылдамдығын арттыру үшін', 'чтобы ускорить функцию'],
              ['айнымалылардың мәнін сақтау үшін', 'чтобы сохранить значения переменных'],
              ['рекурсияны тоқтату үшін: онда функция өзін шақырмай жауап береді', 'чтобы остановить рекурсию: в нём функция отвечает, не вызывая себя'],
              ['функцияны екі рет шақыру үшін', 'чтобы вызвать функцию дважды']],
     'key': 2},
    {'id': 'm3', 'q': ['Рекурсивті қадамда функцияның аргументі қалай өзгеруі керек?', 'Как должен меняться аргумент функции в рекурсивном шаге?'],
     'opts': [['өзгермеуі керек', 'не должен меняться'],
              ['кез келген жаққа өзгере береді', 'может меняться в любую сторону'],
              ['әр шақыруда өсіп отыруы керек', 'должен увеличиваться с каждым вызовом'],
              ['базалық жағдайға жақындауы керек', 'должен приближаться к базовому случаю']],
     'key': 3},
    {'id': 'm4', 'q': ['Базалық жағдайы жоқ рекурсивті функцияны шақырсақ, не болады?', 'Что произойдёт, если вызвать рекурсивную функцию без базового случая?'],
     'opts': [['функция 0 қайтарады', 'функция вернёт 0'],
              ['функция бір рет қана орындалады', 'функция выполнится только один раз'],
              ['шақырулар тоқтамайды, Python RecursionError шығарады', 'вызовы не прекращаются, Python выдаёт RecursionError'],
              ['функция None қайтарады', 'функция вернёт None']],
     'key': 2},
]

ERR = [
    {'id': 'b1', 'expect': '3',
     'code': 'def count(n):\n    if n == 0:\n        return 0\n    return 1 + count(n + 1)\n\nprint(count(3))',
     'fix': 'def count(n):\n    if n == 0:\n        return 0\n    return 1 + count(n - 1)\n\nprint(count(3))',
     'opts': [['Базалық жағдай n == 1 болуы керек', 'Базовый случай должен быть n == 1'],
              ['Аргумент кішіреймей, өсіп барады: count(n - 1) болуы керек, әйтпесе RecursionError шығады', 'Аргумент не уменьшается, а растёт: нужно count(n - 1), иначе возникает RecursionError'],
              ['1 + орнына 2 + болуы керек', 'Вместо 1 + должно быть 2 +'],
              ['print функцияның ішінде тұруы керек', 'print должен находиться внутри функции']],
     'key': 1},
    {'id': 'b2', 'expect': '6',
     'code': 'def total(n):\n    if n == 1:\n        print(1)\n    return n + total(n - 1)\n\nprint(total(3))',
     'fix': 'def total(n):\n    if n == 1:\n        return 1\n    return n + total(n - 1)\n\nprint(total(3))',
     'opts': [['Базалық жағдайда print(1) емес, return 1 болуы керек: әйтпесе рекурсия тоқтамайды', 'В базовом случае нужно return 1, а не print(1): иначе рекурсия не останавливается'],
              ['n + орнына n * болуы керек', 'Вместо n + должно быть n *'],
              ['total(n - 1) орнына total(n - 2) болуы керек', 'Вместо total(n - 1) должно быть total(n - 2)'],
              ['Шарт n == 0 болуы керек', 'Условие должно быть n == 0']],
     'key': 0},
    {'id': 'b3', 'expect': '12',
     'code': 'def digits(n):\n    if n < 10:\n        return n\n    return n % 10 + digits(n % 10)\n\nprint(digits(345))',
     'fix': 'def digits(n):\n    if n < 10:\n        return n\n    return n % 10 + digits(n // 10)\n\nprint(digits(345))',
     'opts': [['Базалық жағдай n < 100 болуы керек', 'Базовый случай должен быть n < 100'],
              ['Бірінші қосылғыш n % 10 емес, n // 10 болуы керек', 'Первое слагаемое должно быть n // 10, а не n % 10'],
              ['Функцияда екі return болмауы керек', 'В функции не должно быть двух return'],
              ['Рекурсивті шақыруда n % 10 емес, n // 10 болуы керек: соңғы цифрды алып тастау керек', 'В рекурсивном вызове нужно n // 10, а не n % 10: последнюю цифру надо отбросить']],
     'key': 3},
    {'id': 'b4', 'expect': '8',
     'code': 'def power(a, n):\n    if n == 0:\n        return 0\n    return a * power(a, n - 1)\n\nprint(power(2, 3))',
     'fix': 'def power(a, n):\n    if n == 0:\n        return 1\n    return a * power(a, n - 1)\n\nprint(power(2, 3))',
     'opts': [['Базалық жағдай 1 қайтаруы керек: a⁰ = 1, ал 0-ге көбейткенде нәтиже әрқашан 0 болады', 'Базовый случай должен возвращать 1: a⁰ = 1, а при умножении на 0 результат всегда 0'],
              ['a * орнына a + болуы керек', 'Вместо a * должно быть a +'],
              ['power(a, n - 1) орнына power(a - 1, n) болуы керек', 'Вместо power(a, n - 1) должно быть power(a - 1, n)'],
              ['Функцияның параметрі біреу ғана болуы керек', 'У функции должен быть только один параметр']],
     'key': 0},
    {'id': 'b5', 'expect': '24',
     'code': 'def fact(n):\n    if n == 1:\n        return 1\n    return fact(n - 1)\n\nprint(fact(4))',
     'fix': 'def fact(n):\n    if n == 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(4))',
     'opts': [['Базалық жағдай n == 0 болуы керек', 'Базовый случай должен быть n == 0'],
              ['fact(n - 1) орнына fact(n + 1) болуы керек', 'Вместо fact(n - 1) должно быть fact(n + 1)'],
              ['Рекурсивті қадамда n-ге көбейту жоқ: return n * fact(n - 1) болуы керек', 'В рекурсивном шаге нет умножения на n: нужно return n * fact(n - 1)'],
              ['print(fact(4)) орнына print(fact(5)) болуы керек', 'Вместо print(fact(4)) должно быть print(fact(5))']],
     'key': 2},
    {'id': 'b6', 'expect': '3 2 1',
     'code': 'def show(n):\n    if n == 0:\n        return\n    show(n - 1)\n    print(n, end=" ")\n\nshow(3)',
     'fix': 'def show(n):\n    if n == 0:\n        return\n    print(n, end=" ")\n    show(n - 1)\n\nshow(3)',
     'opts': [['Базалық жағдай n == 1 болуы керек', 'Базовый случай должен быть n == 1'],
              ['print жолы show(n - 1) шақыруынан бұрын тұруы керек: әйтпесе сандар кері ретпен (1 2 3) шығады', 'Строка print должна стоять до вызова show(n - 1): иначе числа выводятся в обратном порядке (1 2 3)'],
              ['return жолы артық', 'Строка return лишняя'],
              ['show(n - 1) орнына show(n - 2) болуы керек', 'Вместо show(n - 1) должно быть show(n - 2)']],
     'key': 1},
]

CODE = [
    {'id': 'c1', 'fn': 'summa', 'sig': 'def summa(n):', 'proc': False,
     'task': ['1 + 2 + … + n қосындысын есептейтін summa(n) функциясын жаз.', 'Напиши функцию summa(n), вычисляющую сумму 1 + 2 + … + n.'],
     'tests': [['print(summa(5))', '15'], ['print(summa(1))', '1']],
     'sol': 'def summa(n):\n    if n == 1:\n        return 1\n    return n + summa(n - 1)'},
    {'id': 'c2', 'fn': 'count_down', 'sig': 'def count_down(n):', 'proc': True,
     'task': ['n-нен 1-ге дейінгі сандарды әр жолға бір-бірден шығаратын count_down(n) функциясын жаз.', 'Напиши функцию count_down(n), которая выводит числа от n до 1, по одному в строке.'],
     'tests': [['count_down(3)', '3\n2\n1']],
     'sol': 'def count_down(n):\n    if n == 0:\n        return\n    print(n)\n    count_down(n - 1)'},
    {'id': 'c3', 'fn': 'count_up', 'sig': 'def count_up(n):', 'proc': True,
     'task': ['1-ден n-ге дейінгі сандарды әр жолға бір-бірден шығаратын count_up(n) функциясын жаз.', 'Напиши функцию count_up(n), которая выводит числа от 1 до n, по одному в строке.'],
     'tests': [['count_up(3)', '1\n2\n3']],
     'hint': ['Алдымен count_up(n - 1), содан кейін print(n).', 'Сначала count_up(n - 1), потом print(n).'],
     'sol': 'def count_up(n):\n    if n == 0:\n        return\n    count_up(n - 1)\n    print(n)'},
    {'id': 'c4', 'fn': 'pow2', 'sig': 'def pow2(n):', 'proc': False,
     'task': ['2ⁿ мәнін есептейтін pow2(n) функциясын жаз (n ≥ 0).', 'Напиши функцию pow2(n), вычисляющую 2ⁿ (n ≥ 0).'],
     'tests': [['print(pow2(5))', '32'], ['print(pow2(0))', '1']],
     'sol': 'def pow2(n):\n    if n == 0:\n        return 1\n    return 2 * pow2(n - 1)'},
    {'id': 'c5', 'fn': 'power', 'sig': 'def power(a, n):', 'proc': False,
     'task': ['aⁿ мәнін есептейтін power(a, n) функциясын жаз (n ≥ 0).', 'Напиши функцию power(a, n), вычисляющую aⁿ (n ≥ 0).'],
     'tests': [['print(power(3, 4))', '81'], ['print(power(5, 0))', '1']],
     'sol': 'def power(a, n):\n    if n == 0:\n        return 1\n    return a * power(a, n - 1)'},
    {'id': 'c6', 'fn': 'stars', 'sig': 'def stars(n):', 'proc': False,
     'task': ['n жұлдызшадан тұратын жолды қайтаратын stars(n) функциясын жаз.', 'Напиши функцию stars(n), возвращающую строку из n звёздочек.'],
     'tests': [['print(stars(3))', '***'], ['print(len(stars(0)))', '0']],
     'hint': ['Бос жол: "". Жолдарды + арқылы қосуға болады: "*" + "**" → "***".', 'Пустая строка: "". Строки складываются через +: "*" + "**" → "***".'],
     'sol': 'def stars(n):\n    if n == 0:\n        return ""\n    return "*" + stars(n - 1)'},
    {'id': 'c7', 'fn': 'multiply', 'sig': 'def multiply(a, b):', 'proc': False,
     'task': ['a · b көбейтіндісін тек қосу амалымен есептейтін multiply(a, b) функциясын жаз (b ≥ 0).', 'Напиши функцию multiply(a, b), вычисляющую произведение a · b только с помощью сложения (b ≥ 0).'],
     'tests': [['print(multiply(4, 3))', '12'], ['print(multiply(7, 0))', '0']],
     'hint': ['4 · 3 = 4 + 4 · 2', '4 · 3 = 4 + 4 · 2'],
     'sol': 'def multiply(a, b):\n    if b == 0:\n        return 0\n    return a + multiply(a, b - 1)'},
    {'id': 'c8', 'fn': 'sum_squares', 'sig': 'def sum_squares(n):', 'proc': False,
     'task': ['1² + 2² + … + n² қосындысын есептейтін sum_squares(n) функциясын жаз.', 'Напиши функцию sum_squares(n), вычисляющую сумму 1² + 2² + … + n².'],
     'tests': [['print(sum_squares(3))', '14'], ['print(sum_squares(1))', '1']],
     'sol': 'def sum_squares(n):\n    if n == 1:\n        return 1\n    return n * n + sum_squares(n - 1)'},
    {'id': 'c9', 'fn': 'digit_sum', 'sig': 'def digit_sum(n):', 'proc': False,
     'task': ['Натурал санның цифрларының қосындысын есептейтін digit_sum(n) функциясын жаз.', 'Напиши функцию digit_sum(n), вычисляющую сумму цифр натурального числа.'],
     'tests': [['print(digit_sum(1234))', '10'], ['print(digit_sum(7))', '7']],
     'hint': ['n % 10 — соңғы цифр, n // 10 — соңғы цифрсыз сан.', 'n % 10 — последняя цифра, n // 10 — число без последней цифры.'],
     'sol': 'def digit_sum(n):\n    if n < 10:\n        return n\n    return n % 10 + digit_sum(n // 10)'},
    {'id': 'c10', 'fn': 'count_digits', 'sig': 'def count_digits(n):', 'proc': False,
     'task': ['Натурал санның цифрлар санын анықтайтын count_digits(n) функциясын жаз.', 'Напиши функцию count_digits(n), определяющую количество цифр натурального числа.'],
     'tests': [['print(count_digits(5021))', '4'], ['print(count_digits(7))', '1']],
     'hint': ['n // 10 — соңғы цифрсыз сан.', 'n // 10 — число без последней цифры.'],
     'sol': 'def count_digits(n):\n    if n < 10:\n        return 1\n    return 1 + count_digits(n // 10)'},
    {'id': 'c11', 'fn': 'sum_list', 'sig': 'def sum_list(lst):', 'proc': False,
     'task': ['Тізім элементтерінің қосындысын есептейтін sum_list(lst) функциясын жаз.', 'Напиши функцию sum_list(lst), вычисляющую сумму элементов списка.'],
     'tests': [['print(sum_list([3, 5, 2]))', '10'], ['print(sum_list([]))', '0']],
     'hint': ['lst[0] — бірінші элемент, lst[1:] — онсыз қалған тізім, len(lst) — ұзындығы.', 'lst[0] — первый элемент, lst[1:] — список без него, len(lst) — длина.'],
     'sol': 'def sum_list(lst):\n    if len(lst) == 0:\n        return 0\n    return lst[0] + sum_list(lst[1:])'},
    {'id': 'c12', 'fn': 'reverse', 'sig': 'def reverse(s):', 'proc': False,
     'task': ['Жолды кері ретпен қайтаратын reverse(s) функциясын жаз.', 'Напиши функцию reverse(s), возвращающую строку в обратном порядке.'],
     'tests': [['print(reverse("сабақ"))', 'қабас'], ['print(reverse("а"))', 'а']],
     'hint': ['s[0] — бірінші әріп, s[1:] — онсыз қалған жол.', 's[0] — первая буква, s[1:] — строка без неё.'],
     'sol': 'def reverse(s):\n    if len(s) <= 1:\n        return s\n    return reverse(s[1:]) + s[0]'},
    {'id': 'c13', 'fn': 'fib', 'sig': 'def fib(n):', 'proc': False,
     'task': ['Фибоначчи тізбегінің n-ші мүшесін қайтаратын fib(n) функциясын жаз: fib(1) = fib(2) = 1, әрі қарай әр мүше алдыңғы екеуінің қосындысы.', 'Напиши функцию fib(n), возвращающую n-й член последовательности Фибоначчи: fib(1) = fib(2) = 1, далее каждый член равен сумме двух предыдущих.'],
     'tests': [['print(fib(7))', '13'], ['print(fib(1))', '1']],
     'sol': 'def fib(n):\n    if n <= 2:\n        return 1\n    return fib(n - 1) + fib(n - 2)'},
    {'id': 'c14', 'fn': 'is_palindrome', 'sig': 'def is_palindrome(s):', 'proc': False,
     'task': ['Сөз палиндром болса (екі жағынан бірдей оқылса) True, болмаса False қайтаратын is_palindrome(s) функциясын жаз.', 'Напиши функцию is_palindrome(s), которая возвращает True, если слово — палиндром (читается одинаково с обеих сторон), иначе False.'],
     'tests': [['print(is_palindrome("қазақ"))', 'True'], ['print(is_palindrome("сабақ"))', 'False']],
     'hint': ['s[0] — бірінші, s[-1] — соңғы әріп, s[1:-1] — екеуінсіз ортасы.', 's[0] — первая, s[-1] — последняя буква, s[1:-1] — середина без них.'],
     'sol': 'def is_palindrome(s):\n    if len(s) <= 1:\n        return True\n    if s[0] != s[-1]:\n        return False\n    return is_palindrome(s[1:-1])'},
]

# Бір оқушыға берілетін тапсырмалар саны
PICK = {'mcq': 1, 'err': 2, 'code': 7}


def public():
    """common.js-ке баратын ашық бөлік (жауапсыз)."""
    strip = lambda items, drop: [{k: v for k, v in it.items() if k not in drop} for it in items]
    return {'mcq': strip(MCQ, {'key'}), 'err': strip(ERR, {'key', 'fix'}),
            'code': strip(CODE, {'sol'}), 'pick': PICK}


def keys():
    """KEYS-ке баратын кілттер."""
    k = {it['id']: it['key'] for it in MCQ + ERR}
    k.update({it['id']: it['sol'] for it in CODE})
    return k, {it['id']: it['fix'] for it in ERR}


# «Қатені тап» бөлімінің (ERRORS, common.js) түзетілген эталон кодтары
ERRORS_FIX = {
    'e1': 'def factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(5))',
    'e2': 'def summa(n):\n    if n == 0:\n        return 0\n    return n + summa(n - 1)\n\nprint(summa(4))',
    'e3': 'def countdown(n):\n    if n <= 0:\n        print("Старт!")\n    else:\n        print(n)\n        countdown(n - 2)\n\ncountdown(5)',
    'e4': 'def power(a, n):\n    if n == 0:\n        return 1\n    return a * power(a, n - 1)\n\nprint(power(2, 3))',
    'e5': 'def fib(n):\n    if n <= 2:\n        return 1\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(5))',
}
ERRORS_EXPECT = {'e1': '120', 'e2': '10', 'e3': '5\n3\n1\nСтарт!', 'e4': '8', 'e5': '5'}
