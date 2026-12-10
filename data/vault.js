/**
 * ============================================================================
 * EWU COURSE VAULT — OWNER DATA FILE
 * ============================================================================
 * ONLY edit this file (and drop your lecture files into the `uploads/` folder),
 * then commit and push to GitHub.
 *
 * Visitors on the live website CANNOT add, edit, or delete anything.
 *
 * HOW TO ADD A SEMESTER:
 *   Add an object to `semesters` below, e.g.:
 *   { id: 'spring-2027', name: 'Spring 2027', status: 'Current', label: 'Semester 2' }
 *
 * HOW TO ADD A COURSE:
 *   Add an object to `courses` with `semesterId` matching a semester's `id`.
 *
 * HOW TO UPLOAD A MATERIAL:
 *   1. Put your file (PDF, PPTX, DOCX, MD, MP4, ZIP, etc.) inside `uploads/`
 *      (for example: `uploads/Fall-2026/CSE103/Lecture_02.pdf`).
 *   2. Add an object to `materials` with `filePath` pointing to that file
 *      (or `url` for a YouTube/Drive link).
 *   Tip: On Windows, you can also run `.\manage-vault.ps1` to add semesters,
 *   courses, or upload files into `uploads/` automatically!
 * ============================================================================
 */
(function (global) {
  'use strict';

  global.VAULT_DATA = {
    site: {
      title: 'EWU Course Vault',
      subtitle: 'East West University • Lectures & Study Materials',
      ownerName: 'Arafat Anowar',
      department: 'CSE',
      notice: 'Read-only public archive. All lectures & materials are curated and uploaded by the repository owner.',
    },

    semesters: [
      {
        id: 'summer-2026',
        name: 'Summer 2026',
        label: 'Semester 1 (Admission)',
        status: 'Completed',
        description: 'Admission semester at EWU — Summer 2026 courses and study materials.',
      },
      {
        id: 'fall-2026',
        name: 'Fall 2026',
        label: 'Semester 2',
        status: 'Current',
        description: 'Current active semester — Fall 2026 lectures, slides, labs, and exam prep.',
      },
      {
        id: 'spring-2027',
        name: 'Spring 2027',
        label: 'Semester 3',
        status: 'Upcoming',
        description: 'Upcoming Spring 2027 semester courses and materials.',
      },
    ],

    courses: [
      {
        id: 'cse103',
        semesterId: 'fall-2026',
        code: 'CSE103',
        title: 'Structured Programming',
        credits: 4.5,
        instructor: 'Dr. Taskeed Jabid',
        color: '#6366f1',
        description: 'Fundamentals of C programming, control flow, arrays, pointers, structures, and file I/O.',
      },
      {
        id: 'cse207',
        semesterId: 'fall-2026',
        code: 'CSE207',
        title: 'Data Structures',
        credits: 4.0,
        instructor: 'Md. Shamim H Ripon',
        color: '#10b981',
        description: 'Linked lists, stacks, queues, trees, BSTs, heaps, graphs, and complexity analysis.',
      },
      {
        id: 'mat101',
        semesterId: 'summer-2026',
        code: 'MAT101',
        title: 'Differential & Integral Calculus',
        credits: 3.0,
        instructor: 'Dr. M. A. Hakim',
        color: '#f59e0b',
        description: 'Limits, continuity, differentiation, applications of derivatives, and definite integrals.',
      },
    ],

    materials: [
      {
        id: 'cse103-lec-01',
        courseId: 'cse103',
        title: 'Lecture 01: Pointers & Memory Addresses in C',
        category: 'Lecture',
        lectureNo: '01',
        filePath: 'uploads/Fall-2026/CSE103/Lecture_01_Pointers.md',
        fileName: 'Lecture_01_Pointers.md',
        fileSize: '512 B',
        date: '2026-12-10',
        tags: ['pointers', 'memory', 'c-lang'],
        description: 'Core pointer syntax, dereferencing, and pass-by-reference swap example.',
        // Optional inline fallback text when opened locally via file://
        inlineMarkdown: `# Lecture 01: Pointers & Memory Addresses in C\n\n## Key Concepts\n- Every variable lives at a memory address (\`&x\`).\n- A **pointer** stores the memory address of another variable.\n- Use \`*\` to dereference a pointer and read/modify the target value.\n\n## Code Example\n\`\`\`c\n#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 10, y = 25;\n    swap(&x, &y);\n    printf("x = %d, y = %d\\n", x, y);\n    return 0;\n}\n\`\`\``,
      },
      {
        id: 'cse207-lec-04-yt',
        courseId: 'cse207',
        title: 'Visualizing Binary Search Trees (Video Lecture)',
        category: 'Lecture',
        lectureNo: '04',
        url: 'https://www.youtube.com/watch?v=pYT9F8_LFTM',
        date: '2026-12-09',
        tags: ['bst', 'trees', 'video'],
        description: 'Animated walkthrough of BST insertion, search, and traversals.',
      },
      {
        id: 'mat101-formulas',
        courseId: 'mat101',
        title: 'Midterm Formula Sheet: Derivatives & Limits',
        category: 'Note',
        lectureNo: '06',
        date: '2026-08-18',
        tags: ['calculus', 'formulas', 'midterm'],
        description: 'All essential differentiation rules, trig derivatives, and L-Hospital cases.',
        inlineMarkdown: `# MAT101 Formula Sheet\n\n## Standard Derivatives\n1. d/dx (x^n) = n * x^(n-1)\n2. d/dx (sin x) = cos x\n3. d/dx (cos x) = -sin x\n4. d/dx (e^x) = e^x\n5. d/dx (ln x) = 1/x\n\n## Product & Quotient Rules\n- **(fg)'** = f'g + fg'\n- **(f/g)'** = (f'g - fg') / g^2`,
      },
    ],
  };
})(window);
