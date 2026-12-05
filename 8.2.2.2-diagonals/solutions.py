# 8.2.2.2 Главная и побочная диагонали — решения примеров и практической работы.
# Запуск: python3 solutions.py  (вывод совпадает с «Ожидаемыми результатами» на слайдах)
import copy


def show(m):
    for row in m:
        print(*row)


# ---------- Примеры урока ----------
a = [[3, 1, 4, 1],
     [5, 9, 2, 6],
     [5, 3, 5, 8],
     [9, 7, 9, 3]]
n = len(a)

print("Пример 1. Главная диагональ:")
for i in range(n):
    print(a[i][i], end=' ')        # 3 9 5 3
print()

print("Пример 2.")
s = 0
for i in range(n):
    s += a[i][n - 1 - i]
print('Сумма:', s)                  # Сумма: 15

print("Пример 3. Главная -> 0, побочная -> 1:")
b = copy.deepcopy(a)
for i in range(n):
    b[i][i] = 0
    b[i][n - 1 - i] = 1
show(b)

print("Пример 4. Обмен диагоналей:")
b = copy.deepcopy(a)
for i in range(n):
    j = n - 1 - i
    b[i][i], b[i][j] = b[i][j], b[i][i]
show(b)

# ---------- Практическая работа ----------
M = [[2, 7, 1, 8], [3, 5, 9, 4], [6, 0, 4, 2], [1, 3, 7, 5]]
n = len(M)

print("A1:")
for i in range(n):
    print(M[i][i], end=' ')         # 2 5 4 5
print()
for i in range(n):
    print(M[i][n - 1 - i], end=' ') # 8 9 0 1
print()

s = 0
for i in range(n):
    s += M[i][i]
print("A2:", s)                     # 16

print("B1:")
b = copy.deepcopy(M)
for i in range(n):
    b[i][n - 1 - i] = 0
show(b)

mx = M[0][n - 1]
for i in range(1, n):
    if M[i][n - 1 - i] > mx:
        mx = M[i][n - 1 - i]
print("B2:", mx)                    # 9

print("C1:")
b = copy.deepcopy(M)
for i in range(n):
    j = n - 1 - i
    b[i][i], b[i][j] = b[i][j], b[i][i]
show(b)

print("C2:")
k = 5
z = [[0] * k for _ in range(k)]
for i in range(k):
    for j in range(k):
        if i == j and i + j == k - 1:
            z[i][j] = 3
        elif i == j:
            z[i][j] = 1
        elif i + j == k - 1:
            z[i][j] = 2
show(z)

# ---------- Области матрицы (слайды 11–16, матрица из примера 1) ----------
n = len(a)
regions = [
    ("на главной, i == j", lambda i, j: i == j),            # 20
    ("выше главной, i < j", lambda i, j: i < j),            # 22
    ("ниже главной, i > j", lambda i, j: i > j),            # 38
    ("на побочной, i + j == n - 1", lambda i, j: i + j == n - 1),  # 15
    ("выше побочной, i + j < n - 1", lambda i, j: i + j < n - 1),  # 27
    ("ниже побочной, i + j > n - 1", lambda i, j: i + j > n - 1),  # 38
]
for name, cond in regions:
    s = 0
    for i in range(n):
        for j in range(n):
            if cond(i, j):
                s += a[i][j]
    print("Сумма", name, "=", s)
