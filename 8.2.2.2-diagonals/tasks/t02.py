n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
for i in range(n):
    print(a[i][n - 1 - i], end=' ')
