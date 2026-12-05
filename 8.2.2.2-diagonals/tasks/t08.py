n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
for i in range(n):
    j = n - 1 - i
    a[i][i], a[i][j] = a[i][j], a[i][i]
for row in a:
    print(*row)
