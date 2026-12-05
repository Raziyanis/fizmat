n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
m = a[0][n - 1]
for i in range(n):
    if a[i][n - 1 - i] > m:
        m = a[i][n - 1 - i]
print(m)
