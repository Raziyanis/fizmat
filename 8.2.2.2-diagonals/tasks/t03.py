n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
s = 0
for i in range(n):
    s += a[i][i]
print(s)
