n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
s = 0
for i in range(n):
    for j in range(n):
        if i < j and i + j < n - 1:
            s += a[i][j]
print(s)
