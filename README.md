# EWU Course Vault

A modern, read-only public archive for **East West University (EWU)** lectures, slides, notes, labs, and study materials.

- **Public visitors** can browse by **Semester** and **Course**, search (`Ctrl + K`), preview files (PDF, Markdown, Code, Image, Video, Audio, YouTube), and download materials.
- **Only the repository owner** can add semesters, courses, or upload materials by updating the codebase and pushing to GitHub.

## How Owner Updates Content (Semesters & Materials)

### Option 1: Edit Code Directly (`data/vault.js` + `uploads/`)
1. Put your lecture PDFs, slides, code, or notes inside `uploads/` (e.g., `uploads/Fall-2026/CSE103/Lecture_02.pdf`).
2. Open `data/vault.js` and add entries to `semesters`, `courses`, or `materials`.
3. Commit and push to `main`:
   ```bash
   git add .
   git commit -m "Add CSE103 Lecture 02"
   git push origin main
   ```

### Option 2: Use the PowerShell Helper (`manage-vault.ps1`)
Run `.\manage-vault.ps1` in PowerShell to interactively:
1. Add a Semester
2. Add a Course
3. Copy a file into `uploads/` and automatically add it to `data/vault.js`
4. Add a YouTube / Drive / GitHub link

Then `git add .`, `git commit`, and `git push`.
