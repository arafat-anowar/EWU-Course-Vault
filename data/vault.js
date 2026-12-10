// EWU Course Vault Data (Owner-managed via `manage-vault.ps1` or direct JSON edit)
window.VAULT_DATA = {
  "site": {
    "title": "EWU Course Vault",
    "subtitle": "East West University • Lectures & Study Materials",
    "ownerName": "Arafat Anowar",
    "department": "CSE"
  },
  "semesters": [
    {
      "id": "semester-1",
      "number": 1,
      "name": "Summer 2026"
    },
    {
      "id": "semester-2",
      "number": 2,
      "name": "Fall 2026"
    },
    {
      "id": "semester-3",
      "number": 3,
      "name": "Spring 2027"
    }
  ],
  "courses": [
    {
      "id": "cse103",
      "semesterId": "semester-2",
      "code": "CSE103",
      "title": "Structured Programming",
      "credits": 4.5,
      "instructor": "Dr. Taskeed Jabid",
      "color": "#6366f1",
      "description": "Fundamentals of C programming, control flow, arrays, pointers, structures, and file I/O."
    },
    {
      "id": "cse207",
      "semesterId": "semester-2",
      "code": "CSE207",
      "title": "Data Structures",
      "credits": 4.0,
      "instructor": "Md. Shamim H Ripon",
      "color": "#10b981",
      "description": "Linked lists, stacks, queues, trees, BSTs, heaps, graphs, and complexity analysis."
    },
    {
      "id": "mat101",
      "semesterId": "semester-1",
      "code": "MAT101",
      "title": "Differential & Integral Calculus",
      "credits": 3.0,
      "instructor": "Dr. M. A. Hakim",
      "color": "#f59e0b",
      "description": "Limits, continuity, differentiation, applications of derivatives, and definite integrals."
    }
  ],
  "materials": [
    {
      "id": "cse103-lec-01",
      "courseId": "cse103",
      "title": "Lecture 01: Pointers & Memory Addresses in C",
      "category": "Lecture",
      "lectureNo": "01",
      "filePath": "uploads/Fall-2026/CSE103/Lecture_01_Pointers.md",
      "fileName": "Lecture_01_Pointers.md",
      "fileSize": "512 B",
      "date": "2026-12-10",
      "tags": [
        "pointers",
        "memory",
        "c-lang"
      ],
      "description": "Core pointer syntax, dereferencing, and pass-by-reference swap example.",
      "inlineMarkdown": "# Lecture 01: Pointers & Memory Addresses in C\n\n## Key Concepts\n- Every variable lives at a memory address (`&x`).\n- A **pointer** stores the memory address of another variable.\n- Use `*` to dereference a pointer and read/modify the target value.\n\n## Code Example\n```c\n#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 10, y = 25;\n    swap(&x, &y);\n    printf(\"x = %d, y = %d\\n\", x, y);\n    return 0;\n}\n```"
    },
    {
      "id": "cse207-lec-04-yt",
      "courseId": "cse207",
      "title": "Visualizing Binary Search Trees (Video Lecture)",
      "category": "Lecture",
      "lectureNo": "04",
      "url": "https://www.youtube.com/watch?v=pYT9F8_LFTM",
      "date": "2026-12-09",
      "tags": [
        "bst",
        "trees",
        "video"
      ],
      "description": "Animated walkthrough of BST insertion, search, and traversals."
    },
    {
      "id": "mat101-formulas",
      "courseId": "mat101",
      "title": "Midterm Formula Sheet: Derivatives & Limits",
      "category": "Note",
      "lectureNo": "06",
      "date": "2026-08-18",
      "tags": [
        "calculus",
        "formulas",
        "midterm"
      ],
      "description": "All essential differentiation rules, trig derivatives, and L-Hospital cases.",
      "inlineMarkdown": "# MAT101 Formula Sheet\n\n## Standard Derivatives\n1. d/dx (x^n) = n * x^(n-1)\n2. d/dx (sin x) = cos x\n3. d/dx (cos x) = -sin x\n4. d/dx (e^x) = e^x\n5. d/dx (ln x) = 1/x\n\n## Product & Quotient Rules\n- **(fg)'** = f'g + fg'\n- **(f/g)'** = (f'g - fg') / g^2"
    }
  ]
};
