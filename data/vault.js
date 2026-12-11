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
    "courseCategories":  [
                             {
                                 "id":  "compulsory-gen-ed",
                                 "sl":  1,
                                 "name":  "COMPULSORY LANGUAGE AND GENERAL EDUCATION COURSES",
                                 "shortName":  "Compulsory Language \u0026 GenEd",
                                 "requiredCredits":  9
                             },
                             {
                                 "id":  "elective-gen-ed",
                                 "sl":  2,
                                 "name":  "ELECTIVE GENERAL EDUCATION COURSES",
                                 "shortName":  "Elective GenEd",
                                 "requiredCredits":  9
                             },
                             {
                                 "id":  "basic-science",
                                 "sl":  3,
                                 "name":  "BASIC SCIENCE COURSES",
                                 "shortName":  "Basic Science",
                                 "requiredCredits":  11
                             },
                             {
                                 "id":  "math-stats",
                                 "sl":  4,
                                 "name":  "MATHEMATICS AND STATISTICS COURSES",
                                 "shortName":  "Math \u0026 Statistics",
                                 "requiredCredits":  15
                             },
                             {
                                 "id":  "core-cse",
                                 "sl":  5,
                                 "name":  "CORE COMPUTER SCIENCE AND ENGINEERING COURSES",
                                 "shortName":  "Core CSE",
                                 "requiredCredits":  62
                             },
                             {
                                 "id":  "capstone",
                                 "sl":  6,
                                 "name":  "CAPSTONE PROJECT",
                                 "shortName":  "Capstone Project",
                                 "requiredCredits":  6
                             },
                             {
                                 "id":  "non-major-cse",
                                 "sl":  7,
                                 "name":  "NON-MAJOR ELECTIVE COMPUTER SCIENCE AND ENGINEERING COURSES",
                                 "shortName":  "Non-Major Elective CSE",
                                 "requiredCredits":  8
                             },
                             {
                                 "id":  "major",
                                 "sl":  8,
                                 "name":  "MAJOR",
                                 "shortName":  "Major",
                                 "requiredCredits":  20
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
                        "description":  "",
                        "categoryId":  "compulsory-gen-ed"
                    },
                    {
                        "id":  "mat101",
                        "semesterId":  "semester-1",
                        "code":  "MAT101",
                        "title":  "Differential and Integral Calculus",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#f59e0b",
                        "description":  "",
                        "categoryId":  "math-stats"
                    },
                    {
                        "id":  "cse103",
                        "semesterId":  "semester-1",
                        "code":  "CSE103",
                        "title":  "Structured Programming",
                        "credits":  4.5,
                        "instructor":  "",
                        "color":  "#6366f1",
                        "description":  "",
                        "categoryId":  "core-cse"
                    },
                    {
                        "id":  "eng102",
                        "semesterId":  "semester-2",
                        "code":  "ENG102",
                        "title":  "Composition And Communication Skills",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#ec4899",
                        "description":  "",
                        "categoryId":  "compulsory-gen-ed"
                    },
                    {
                        "id":  "mat102",
                        "semesterId":  "semester-2",
                        "code":  "MAT102",
                        "title":  "Differential Equations and Special Functions",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#f59e0b",
                        "description":  "",
                        "categoryId":  "math-stats"
                    },
                    {
                        "id":  "cse106",
                        "semesterId":  "semester-2",
                        "code":  "CSE106",
                        "title":  "Discrete Mathematics",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#10b981",
                        "description":  "",
                        "categoryId":  "core-cse"
                    },
                    {
                        "id":  "sta102",
                        "semesterId":  "semester-2",
                        "code":  "STA102",
                        "title":  "Statistics and Probability",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#06b6d4",
                        "description":  "",
                        "categoryId":  "math-stats"
                    },
                    {
                        "id":  "phy109",
                        "semesterId":  "semester-3",
                        "code":  "PHY109",
                        "title":  "Engineering Physics-I",
                        "credits":  4,
                        "instructor":  "",
                        "color":  "#8b5cf6",
                        "description":  "",
                        "categoryId":  "basic-science"
                    },
                    {
                        "id":  "cse110",
                        "semesterId":  "semester-3",
                        "code":  "CSE110",
                        "title":  "Object Oriented Programming",
                        "credits":  4.5,
                        "instructor":  "",
                        "color":  "#6366f1",
                        "description":  "",
                        "categoryId":  "core-cse"
                    },
                    {
                        "id":  "mat104",
                        "semesterId":  "semester-3",
                        "code":  "MAT104",
                        "title":  "Coordinate Geometry and Vector Analysis",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#14b8a6",
                        "description":  "",
                        "categoryId":  "math-stats"
                    },
                    {
                        "id":  "gen226",
                        "semesterId":  "semester-3",
                        "code":  "GEN226",
                        "title":  "Emergence of Bangladesh",
                        "credits":  3,
                        "instructor":  "",
                        "color":  "#ef4444",
                        "description":  "",
                        "categoryId":  "compulsory-gen-ed"
                    }
                ],
    "materials":  [
                      {
                          "id":  "mat101-20261211010529305",
                          "courseId":  "mat101",
                          "title":  "Calculus-10th-Edition-Howard-Anton",
                          "category":  "Book",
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
                          "category":  "Assignment",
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
                          "category":  "Outline",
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
                      },
                      {
                          "id":  "eng101-20261211011551567",
                          "courseId":  "eng101",
                          "title":  "ENG 7101 Course Outline_Summer 2026  (1).docx",
                          "category":  "Outline",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/ENG101/ENG 7101 Course Outline_Summer 2026  (1).docx.pdf",
                          "fileName":  "ENG 7101 Course Outline_Summer 2026  (1).docx.pdf",
                          "fileSize":  "329.3 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "eng101-20261211011551579",
                          "courseId":  "eng101",
                          "title":  "Formal Application Wrting (2)",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/ENG101/Formal Application Wrting (2).docx",
                          "fileName":  "Formal Application Wrting (2).docx",
                          "fileSize":  "12.0 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "eng101-20261211011551584",
                          "courseId":  "eng101",
                          "title":  "Updated ENG 7101 Course Compilation Summer 2026 (2) (1)",
                          "category":  "Book",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-1/ENG101/Updated ENG 7101 Course Compilation Summer 2026 (2) (1).docx",
                          "fileName":  "Updated ENG 7101 Course Compilation Summer 2026 (2) (1).docx",
                          "fileSize":  "1.1 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602604",
                          "courseId":  "sta102",
                          "title":  "STA102_01",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_01.pdf",
                          "fileName":  "STA102_01.pdf",
                          "fileSize":  "210.8 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602612",
                          "courseId":  "sta102",
                          "title":  "STA102_02",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_02.pdf",
                          "fileName":  "STA102_02.pdf",
                          "fileSize":  "1.6 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602615",
                          "courseId":  "sta102",
                          "title":  "STA102_03",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_03.pdf",
                          "fileName":  "STA102_03.pdf",
                          "fileSize":  "3.4 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602619",
                          "courseId":  "sta102",
                          "title":  "STA102_04",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_04.pdf",
                          "fileName":  "STA102_04.pdf",
                          "fileSize":  "2.6 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602622",
                          "courseId":  "sta102",
                          "title":  "STA102_05",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_05.pdf",
                          "fileName":  "STA102_05.pdf",
                          "fileSize":  "375.6 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602624",
                          "courseId":  "sta102",
                          "title":  "STA102_06",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_06.pdf",
                          "fileName":  "STA102_06.pdf",
                          "fileSize":  "315.7 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602627",
                          "courseId":  "sta102",
                          "title":  "STA102_07",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_07.pdf",
                          "fileName":  "STA102_07.pdf",
                          "fileSize":  "300.3 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602629",
                          "courseId":  "sta102",
                          "title":  "STA102_08",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_08.pdf",
                          "fileName":  "STA102_08.pdf",
                          "fileSize":  "403.3 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602637",
                          "courseId":  "sta102",
                          "title":  "STA102_09",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_09.pdf",
                          "fileName":  "STA102_09.pdf",
                          "fileSize":  "3.1 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602645",
                          "courseId":  "sta102",
                          "title":  "STA102_10",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_10.pdf",
                          "fileName":  "STA102_10.pdf",
                          "fileSize":  "463.5 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190602652",
                          "courseId":  "sta102",
                          "title":  "STA102_11",
                          "category":  "Lecture",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/STA102_11.pdf",
                          "fileName":  "STA102_11.pdf",
                          "fileSize":  "355.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190618116",
                          "courseId":  "sta102",
                          "title":  "Assignment_2_STA102",
                          "category":  "Assignment",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Assignment_2_STA102.pdf",
                          "fileName":  "Assignment_2_STA102.pdf",
                          "fileSize":  "120.4 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190618119",
                          "courseId":  "sta102",
                          "title":  "Assignment_3_STA102",
                          "category":  "Assignment",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Assignment_3_STA102.pdf",
                          "fileName":  "Assignment_3_STA102.pdf",
                          "fileSize":  "97.4 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190618129",
                          "courseId":  "sta102",
                          "title":  "Assignment_4_STA102",
                          "category":  "Assignment",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Assignment_4_STA102.pdf",
                          "fileName":  "Assignment_4_STA102.pdf",
                          "fileSize":  "132.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190618136",
                          "courseId":  "sta102",
                          "title":  "Assignment_5_STA102",
                          "category":  "Assignment",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Assignment_5_STA102.pdf",
                          "fileName":  "Assignment_5_STA102.pdf",
                          "fileSize":  "85.3 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190618139",
                          "courseId":  "sta102",
                          "title":  "Assignment-1-STA102",
                          "category":  "Assignment",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Assignment-1-STA102.pdf",
                          "fileName":  "Assignment-1-STA102.pdf",
                          "fileSize":  "426.7 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190646281",
                          "courseId":  "sta102",
                          "title":  "STA102-Course Outline Fall 26 S 15",
                          "category":  "Outline",
                          "lectureNo":  "Outline",
                          "filePath":  "uploads/Semester-2/STA102/STA102-Course Outline Fall 26 S 15.pdf",
                          "fileName":  "STA102-Course Outline Fall 26 S 15.pdf",
                          "fileSize":  "182.4 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190710517",
                          "courseId":  "sta102",
                          "title":  "Inverse normal Table",
                          "category":  "Note",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Inverse normal Table.pdf",
                          "fileName":  "Inverse normal Table.pdf",
                          "fileSize":  "5.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190710522",
                          "courseId":  "sta102",
                          "title":  "Michael Baron - Probability and Statistics for Computer Scientists (2019, Chapman and Hall_CRC) - libgen.li",
                          "category":  "Book",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Michael Baron - Probability and Statistics for Computer Scientists (2019, Chapman and Hall_CRC) - libgen.li.pdf",
                          "fileName":  "Michael Baron - Probability and Statistics for Computer Scientists (2019, Chapman and Hall_CRC) - libgen.li.pdf",
                          "fileSize":  "8.0 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190710527",
                          "courseId":  "sta102",
                          "title":  "Ronald E. Walpole, Raymond H. Myers, Sharon L. Myers, Keying Ye - Probability \u0026 Statistics for Engineers \u0026 Scientists, 9th Edition (2010, Pearson Education) - libgen.li",
                          "category":  "Book",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Ronald E. Walpole, Raymond H. Myers, Sharon L. Myers, Keying Ye - Probability \u0026 Statistics for Engineers \u0026 Scientists, 9th Edition (2010, Pearson Education) - libgen.li.pdf",
                          "fileName":  "Ronald E. Walpole, Raymond H. Myers, Sharon L. Myers, Keying Ye - Probability \u0026 Statistics for Engineers \u0026 Scientists, 9th Edition (2010, Pearson Education) - libgen.li.pdf",
                          "fileSize":  "6.0 MB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190734579",
                          "courseId":  "sta102",
                          "title":  "t (Student\u0027s) table",
                          "category":  "Note",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/t (Student\u0027s) table.pdf",
                          "fileName":  "t (Student\u0027s) table.pdf",
                          "fileSize":  "33.0 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190734586",
                          "courseId":  "sta102",
                          "title":  "z_table",
                          "category":  "Note",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/z_table.pdf",
                          "fileName":  "z_table.pdf",
                          "fileSize":  "60.8 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      },
                      {
                          "id":  "sta102-20261211190748322",
                          "courseId":  "sta102",
                          "title":  "Inverse normal Table",
                          "category":  "Note",
                          "lectureNo":  "",
                          "filePath":  "uploads/Semester-2/STA102/Inverse normal Table.pdf",
                          "fileName":  "Inverse normal Table.pdf",
                          "fileSize":  "5.1 KB",
                          "date":  "2026-12-11",
                          "tags":  [

                                   ],
                          "description":  ""
                      }
                  ]
};
