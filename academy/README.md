# Work Here For After Academy

Online Islamic academy management system. Courses: **Arabic Language**, **Islamic Stories & Quran**, **Tajweed**.

Open `/academy` (Vercel) or `academy/index.html` in a browser.

## Roles and panels

| Role | Demo login | What they see |
|---|---|---|
| Administrator | `admin` / `admin123` | The whole academy: control dashboard, all classrooms, students, staff, export/import |
| Coordinator | `coordinator1` / `coord123` | Only their assigned classrooms: attendance, grades, enrolling students |
| Teacher | `teacher1` / `teacher123` | The classrooms they teach: live-lesson attendance, grades |
| Student | `s001` / `1234` | Their own results: attendance, grades, rank in group, next lesson and join link |

## Features

- **Classrooms** — up to 60 seats each (capacity adjustable). Course, teacher, coordinator, lesson days/time, online lesson link.
- **Live lesson** — 60-seat grid: click a seat to mark present / late / absent, plus "All present".
- **Grades** — quiz, homework, recitation, memorization, exam; entered for the whole group in one table.
- **Control dashboard** — student count, occupancy, average attendance and score, attendance trend by course, per-group table, students who need attention.
- **Export** — JSON backup and CSV results.

## Note

This version stores data in the browser's **localStorage** (demo/prototype). For real use across devices with secure
passwords, connect a backend and database (e.g. Supabase/Firebase) — the UI and data model are ready for it.
