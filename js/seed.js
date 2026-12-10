/**
 * Starter EWU Courses & Sample Materials
 * Seeded only on very first launch so the vault is immediately ready to explore.
 */
(function (global) {
  'use strict';

  async function seedStarterData(storage) {
    const settings = storage.getSettings();
    if (settings.seeded) return false;

    const existingCourses = await storage.getCourses();
    if (existingCourses.length > 0) {
      storage.saveSettings({ seeded: true });
      return false;
    }

    const now = Date.now();
    const day = 86400000;

    const courses = [
      {
        id: 'course_cse103',
        code: 'CSE103',
        title: 'Structured Programming',
        department: 'CSE',
        semester: 'Fall 2026',
        credits: 4.5,
        instructor: 'Dr. Taskeed Jabid',
        color: '#6366f1',
        description: 'Fundamentals of C programming, control flow, arrays, pointers, structures, and file I/O.',
        createdAt: now - 10 * day,
      },
      {
        id: 'course_cse207',
        code: 'CSE207',
        title: 'Data Structures',
        department: 'CSE',
        semester: 'Fall 2026',
        credits: 4.0,
        instructor: 'Md. Shamim H Ripon',
        color: '#10b981',
        description: 'Linked lists, stacks, queues, trees, BSTs, heaps, graphs, and complexity analysis.',
        createdAt: now - 9 * day,
      },
      {
        id: 'course_mat101',
        code: 'MAT101',
        title: 'Differential & Integral Calculus',
        department: 'MAT',
        semester: 'Fall 2026',
        credits: 3.0,
        instructor: 'Dr. M. A. Hakim',
        color: '#f59e0b',
        description: 'Limits, continuity, differentiation, applications of derivatives, and definite integrals.',
        createdAt: now - 8 * day,
      },
      {
        id: 'course_eng101',
        code: 'ENG101',
        title: 'Basic English',
        department: 'ENG',
        semester: 'Fall 2026',
        credits: 3.0,
        instructor: 'Farhana Islam',
        color: '#ec4899',
        description: 'Academic reading, structured paragraph writing, grammar, and presentation skills.',
        createdAt: now - 7 * day,
      },
    ];

    for (const c of courses) {
      await storage.saveCourse(c);
    }

    // Create real Markdown blobs so preview & download work immediately
    const sampleNotes = [
      {
        id: 'mat_cse103_l1',
        courseId: 'course_cse103',
        title: 'Lecture 01: Pointers & Memory Addresses in C',
        category: 'Lecture',
        lectureNo: '01',
        kind: 'file',
        fileName: 'CSE103_Lecture_01_Pointers.md',
        mimeType: 'text/markdown',
        tags: ['pointers', 'memory', 'c-lang'],
        description: 'Core pointer syntax, dereferencing, and pass-by-reference examples.',
        starred: true,
        completed: true,
        createdAt: now - 5 * day,
        content: `# Lecture 01: Pointers & Memory Addresses in C

## Key Concepts
- Every variable lives at a memory address (\`&x\`).
- A **pointer** stores the memory address of another variable.
- Use \`*\` to dereference a pointer and read/modify the target value.

## Code Example
\`\`\`c
#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    int x = 10, y = 25;
    swap(&x, &y);
    printf("x = %d, y = %d\\n", x, y);
    return 0;
}
\`\`\`

## Quick Revision Checklist
- [x] Understand \`&\` (address-of) vs \`*\` (dereference)
- [x] Trace pointer arithmetic on arrays
- [ ] Practice dynamic allocation with \`malloc\` and \`free\`
`,
      },
      {
        id: 'mat_cse207_l4',
        courseId: 'course_cse207',
        title: 'Lecture 04: Singly & Doubly Linked Lists',
        category: 'Lecture',
        lectureNo: '04',
        kind: 'file',
        fileName: 'CSE207_Lecture_04_LinkedList.md',
        mimeType: 'text/markdown',
        tags: ['linked-list', 'data-structures', 'midterm'],
        description: 'Node structure, insertion at head/tail, deletion, and time complexity comparison.',
        starred: true,
        completed: false,
        createdAt: now - 3 * day,
        content: `# Lecture 04: Linked Lists

## Complexity Comparison
- **Access by index**: O(n) vs Array O(1)
- **Insert at Head**: O(1)
- **Delete known node (Doubly Linked)**: O(1)

> Remember to always update \`head\` and \`tail\` pointers on edge cases (empty list or single node).

## Node Definition
\`\`\`cpp
struct Node {
    int data;
    Node* next;
};
\`\`\`
`,
      },
      {
        id: 'mat_mat101_formulas',
        courseId: 'course_mat101',
        title: 'Midterm Formula Sheet: Derivatives & Limits',
        category: 'Note',
        lectureNo: '06',
        kind: 'file',
        fileName: 'MAT101_Derivative_Formula_Sheet.md',
        mimeType: 'text/markdown',
        tags: ['calculus', 'formulas', 'midterm'],
        description: 'All essential differentiation rules, trig derivatives, and L-Hospital cases.',
        starred: false,
        completed: false,
        createdAt: now - 2 * day,
        content: `# MAT101 Formula Sheet

## Standard Derivatives
1. d/dx (x^n) = n * x^(n-1)
2. d/dx (sin x) = cos x
3. d/dx (cos x) = -sin x
4. d/dx (e^x) = e^x
5. d/dx (ln x) = 1/x

## Product & Quotient Rules
- **(fg)'** = f'g + fg'
- **(f/g)'** = (f'g - fg') / g^2
`,
      },
      {
        id: 'mat_cse207_yt',
        courseId: 'course_cse207',
        title: 'Visualizing Binary Search Trees (Video Lecture)',
        category: 'Reference',
        lectureNo: '07',
        kind: 'link',
        externalUrl: 'https://www.youtube.com/watch?v=pYT9F8_LFTM',
        fileName: 'YouTube Video Link',
        mimeType: 'text/uri-list',
        size: 0,
        tags: ['bst', 'trees', 'video'],
        description: 'Helpful animated walkthrough of BST insertion, search, and traversals.',
        starred: false,
        completed: false,
        createdAt: now - 1 * day,
      },
    ];

    for (const item of sampleNotes) {
      if (item.kind === 'file') {
        const blob = new Blob([item.content], { type: item.mimeType });
        const fileId = storage.uid('file');
        await storage.saveFileBlob(fileId, blob, item.fileName, item.mimeType);
        await storage.saveMaterial({
          id: item.id,
          courseId: item.courseId,
          title: item.title,
          category: item.category,
          lectureNo: item.lectureNo,
          kind: 'file',
          fileId,
          fileName: item.fileName,
          mimeType: item.mimeType,
          size: blob.size,
          tags: item.tags,
          description: item.description,
          starred: item.starred,
          completed: item.completed,
          createdAt: item.createdAt,
        });
      } else {
        await storage.saveMaterial(item);
      }
    }

    const tasks = [
      {
        id: 'task_1',
        courseId: 'course_cse103',
        title: 'CSE103 Lab Assignment 03: Array & Pointer Problems',
        dueDate: new Date(now + 3 * day).toISOString().slice(0, 10),
        priority: 'high',
        done: false,
        createdAt: now - day,
      },
      {
        id: 'task_2',
        courseId: 'course_cse207',
        title: 'Implement Stack & Queue using Linked List',
        dueDate: new Date(now + 5 * day).toISOString().slice(0, 10),
        priority: 'medium',
        done: false,
        createdAt: now - day,
      },
      {
        id: 'task_3',
        courseId: 'course_mat101',
        title: 'Review Limits & Continuity Quiz 02',
        dueDate: new Date(now + 2 * day).toISOString().slice(0, 10),
        priority: 'high',
        done: true,
        createdAt: now - 2 * day,
      },
    ];

    for (const t of tasks) {
      await storage.saveTask(t);
    }

    storage.saveSettings({ seeded: true });
    return true;
  }

  global.VaultSeed = { seedStarterData };
})(window);
