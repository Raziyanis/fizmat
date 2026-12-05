n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
for i in range(n):
    a[i][i] = 0
for row in a:
    print(*row)
