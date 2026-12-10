// EWU Course Vault Data (Owner-managed via manage-vault.ps1 or direct JSON edit)
window.VAULT_DATA = {
    "site":  {
                 "title":  "EWU Course Vault",
                 "subtitle":  "East West University • Lectures \u0026 Study Materials",
                 "ownerName":  "Arafat Anowar",
                 "department":  "CSE"
             },
    "semesters":  [
                      {
                          "id":  "semester-1",
                          "number":  1,
                          "name":  "Summer 2026"
                      },
                      {
                          "id":  "semester-2",
                          "number":  2,
                          "name":  "Fall 2026"
                      },
                      {
                          "id":  "semester-3",
                          "number":  3,
                          "name":  "Spring 2027"
                      }
                  ],
    "courses":  [
                    {
                        "id":  "eng101",
                        "semesterId":  "semester-1",
                        "code":  "ENG101",
                        "title":  "Basic English",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#ec4899",
                        "description":  ""
                    },
                    {
                        "id":  "mat101",
                        "semesterId":  "semester-1",
                        "code":  "MAT101",
                        "title":  "Differential and Integral Calculus",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#f59e0b",
                        "description":  ""
                    },
                    {
                        "id":  "cse103",
                        "semesterId":  "semester-1",
                        "code":  "CSE103",
                        "title":  "Structured Programming",
                        "credits":  4.5,
                        "instructor":  "",
                        "color":  "#6366f1",
                        "description":  ""
                    },
                    {
                        "id":  "eng102",
                        "semesterId":  "semester-2",
                        "code":  "ENG102",
                        "title":  "Composition And Communication Skills",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#ec4899",
                        "description":  ""
                    },
                    {
                        "id":  "mat102",
                        "semesterId":  "semester-2",
                        "code":  "MAT102",
                        "title":  "Differential Equations and Special Functions",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#f59e0b",
                        "description":  ""
                    },
                    {
                        "id":  "cse106",
                        "semesterId":  "semester-2",
                        "code":  "CSE106",
                        "title":  "Discrete Mathematics",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#10b981",
                        "description":  ""
                    },
                    {
                        "id":  "sta102",
                        "semesterId":  "semester-2",
                        "code":  "STA102",
                        "title":  "Statistics and Probability",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#06b6d4",
                        "description":  ""
                    },
                    {
                        "id":  "phy109",
                        "semesterId":  "semester-3",
                        "code":  "PHY109",
                        "title":  "Engineering Physics-I",
                        "credits":  4,
                        "instructor":  "",
                        "color":  "#8b5cf6",
                        "description":  ""
                    },
                    {
                        "id":  "cse110",
                        "semesterId":  "semester-3",
                        "code":  "CSE110",
                        "title":  "Object Oriented Programming",
                        "credits":  4.5,
                        "instructor":  "",
                        "color":  "#6366f1",
                        "description":  ""
                    },
                    {
                        "id":  "mat104",
                        "semesterId":  "semester-3",
                        "code":  "MAT104",
                        "title":  "Coordinate Geometry and Vector Analysis",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#14b8a6",
                        "description":  ""
                    },
                    {
                        "id":  "gen226",
                        "semesterId":  "semester-3",
                        "code":  "GEN226",
                        "title":  "Emergence of Bangladesh",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#ef4444",
                        "description":  ""
                    }
                ],
    "materials":  [
                      {
                          "id":  "cse103-lec-01",
                          "courseId":  "cse103",
                          "title":  "Lecture 01: Pointers \u0026 Memory Addresses in C",
                          "category":  "Lecture",
                          "lectureNo":  "01",
                          "filePath":  "uploads/Semester-1/CSE103/Lecture_01_Pointers.md",
                          "fileName":  "Lecture_01_Pointers.md",
                          "fileSize":  "512 B",
                          "date":  "2026-12-10",
                          "tags":  [
                                       "pointers",
                                       "memory",
                                       "c-lang"
                                   ],
                          "description":  "Core pointer syntax, dereferencing, and pass-by-reference swap example.",
                          "inlineMarkdown":  "# Lecture 01: Pointers \u0026 Memory Addresses in C\n\n## Key Concepts\n- Every variable lives at a memory address (`\u0026x`).\n- A **pointer** stores the memory address of another variable.\n- Use `*` to dereference a pointer and read/modify the target value.\n\n## Code Example\n```c\n#include \u003cstdio.h\u003e\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 10, y = 25;\n    swap(\u0026x, \u0026y);\n    printf(\"x = %d, y = %d\\n\", x, y);\n    return 0;\n}\n```"
                      },
                      {
                          "id":  "mat101-formulas",
                          "courseId":  "mat101",
                          "title":  "Midterm Formula Sheet: Derivatives \u0026 Limits",
                          "category":  "Note",
                          "lectureNo":  "06",
                          "date":  "2026-08-18",
                          "tags":  [
                                       "calculus",
                                       "formulas",
                                       "midterm"
                                   ],
                          "description":  "All essential differentiation rules, trig derivatives, and L-Hospital cases.",
                          "inlineMarkdown":  "# MAT101 Formula Sheet\n\n## Standard Derivatives\n1. d/dx (x^n) = n * x^(n-1)\n2. d/dx (sin x) = cos x\n3. d/dx (cos x) = -sin x\n4. d/dx (e^x) = e^x\n5. d/dx (ln x) = 1/x\n\n## Product \u0026 Quotient Rules\n- **(fg)\u0027** = f\u0027g + fg\u0027\n- **(f/g)\u0027** = (f\u0027g - fg\u0027) / g^2"
                      },
                      {
                          "id":  "mat101-20261211010529305",
                          "courseId":  "mat101",
                          "title":  "Calculus-10th-Edition-Howard-Anton",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Calculus-10th-Edition-Howard-Anton.pdf",
                          "fileName":  "Calculus-10th-Edition-Howard-Anton.pdf",
                          "fileSize":  "22.8 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529318",
                          "courseId":  "mat101",
                          "title":  "IMG_20260627_110323",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/IMG_20260627_110323.jpg",
                          "fileName":  "IMG_20260627_110323.jpg",
                          "fileSize":  "2.4 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529321",
                          "courseId":  "mat101",
                          "title":  "MAT 101-summer26",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/MAT 101-summer26.pdf",
                          "fileName":  "MAT 101-summer26.pdf",
                          "fileSize":  "186.2 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529325",
                          "courseId":  "mat101",
                          "title":  "Topics01-FUNCTION",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics01-FUNCTION.pdf",
                          "fileName":  "Topics01-FUNCTION.pdf",
                          "fileSize":  "925.5 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529328",
                          "courseId":  "mat101",
                          "title":  "Topics02-limit",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics02-limit.pdf",
                          "fileName":  "Topics02-limit.pdf",
                          "fileSize":  "881.9 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529330",
                          "courseId":  "mat101",
                          "title":  "Topics03-continuity",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics03-continuity.pdf",
                          "fileName":  "Topics03-continuity.pdf",
                          "fileSize":  "267.5 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529333",
                          "courseId":  "mat101",
                          "title":  "Topics04-THE DERIVATIVE",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics04-THE DERIVATIVE.pdf",
                          "fileName":  "Topics04-THE DERIVATIVE.pdf",
                          "fileSize":  "553.2 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529336",
                          "courseId":  "mat101",
                          "title":  "Topics05-Leibnitz_s Theorem",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics05-Leibnitz_s Theorem.pdf",
                          "fileName":  "Topics05-Leibnitz_s Theorem.pdf",
                          "fileSize":  "211.5 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529339",
                          "courseId":  "mat101",
                          "title":  "Topics06- ROLLE’S Theorem_MEAN-VALUE Theorem_Partial Differentiation",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics06- ROLLE’S Theorem_MEAN-VALUE Theorem_Partial Differentiation.pdf",
                          "fileName":  "Topics06- ROLLE’S Theorem_MEAN-VALUE Theorem_Partial Differentiation.pdf",
                          "fileSize":  "743.8 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529341",
                          "courseId":  "mat101",
                          "title":  "Topics07_Taylor and Maclaurin_Series",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics07_Taylor and Maclaurin_Series.pptx",
                          "fileName":  "Topics07_Taylor and Maclaurin_Series.pptx",
                          "fileSize":  "610.7 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529345",
                          "courseId":  "mat101",
                          "title":  "Topics08-increasing",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics08-increasing.pdf",
                          "fileName":  "Topics08-increasing.pdf",
                          "fileSize":  "1,019.4 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529348",
                          "courseId":  "mat101",
                          "title":  "Topics09-max-min (1)",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics09-max-min (1).pdf",
                          "fileName":  "Topics09-max-min (1).pdf",
                          "fileSize":  "914.6 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529350",
                          "courseId":  "mat101",
                          "title":  "Topics09-Partial Differentiation",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics09-Partial Differentiation.pdf",
                          "fileName":  "Topics09-Partial Differentiation.pdf",
                          "fileSize":  "578.7 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529354",
                          "courseId":  "mat101",
                          "title":  "Topics10-Euler_s",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics10-Euler_s.pdf",
                          "fileName":  "Topics10-Euler_s.pdf",
                          "fileSize":  "437.3 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529356",
                          "courseId":  "mat101",
                          "title":  "Topics11-INDEFINITE INTEGRAL",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics11-INDEFINITE INTEGRAL.pdf",
                          "fileName":  "Topics11-INDEFINITE INTEGRAL.pdf",
                          "fileSize":  "564.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529359",
                          "courseId":  "mat101",
                          "title":  "Topics12-INTEGRATION -02",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics12-INTEGRATION -02.pdf",
                          "fileName":  "Topics12-INTEGRATION -02.pdf",
                          "fileSize":  "368.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529363",
                          "courseId":  "mat101",
                          "title":  "Topics13-INTEGRATION-03",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics13-INTEGRATION-03.pdf",
                          "fileName":  "Topics13-INTEGRATION-03.pdf",
                          "fileSize":  "536.7 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "mat101-20261211010529366",
                          "courseId":  "mat101",
                          "title":  "Topics14-Gamma-beta functions",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/MAT101/Topics14-Gamma-beta functions.pdf",
                          "fileName":  "Topics14-Gamma-beta functions.pdf",
                          "fileSize":  "158.4 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      }
                  ]
};
