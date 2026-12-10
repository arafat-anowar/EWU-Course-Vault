# Lecture 01: Pointers & Memory Addresses in C

## Key Concepts
- Every variable lives at a memory address (`&x`).
- A **pointer** stores the memory address of another variable.
- Use `*` to dereference a pointer and read/modify the target value.

## Code Example
```c
#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    int x = 10, y = 25;
    swap(&x, &y);
    printf("x = %d, y = %d\n", x, y);
    return 0;
}
```
