n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
s1 = 0
s2 = 0
for i in range(n):
    s1 += a[i][i]
    s2 += a[i][n - 1 - i]
if s1 > s2:
    print('MAIN')
elif s2 > s1:
    print('SECONDARY')
else:
    print('EQUAL')
