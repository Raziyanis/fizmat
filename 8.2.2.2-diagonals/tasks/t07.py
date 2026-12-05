n = int(input())
a = [list(map(int, input().split())) for i in range(n)]
k = 0
for i in range(n):
    for j in range(n):
        if (i == j or i + j == n - 1) and a[i][j] % 2 == 0:
            k += 1
print(k)
