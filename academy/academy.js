/* =====================================================================
   Work Here For After Academy — online academy management system
   Roles: admin, coordinator, teacher, student
   Data is stored in the browser's localStorage (demo).
   ===================================================================== */
(() => {
  'use strict';

  const STORE_KEY = 'wfa_academy_db_v1';
  const SESSION_KEY = 'wfa_academy_user';
  const DEFAULT_CAPACITY = 60;
  const MAX_CAPACITY = 100;

  const COURSES = [
    { id: 'arab', name: 'Arabic Language', color: 'var(--c-arab)', hex: '#338ced' },
    { id: 'quran', name: "Islamic Stories & Quran", color: 'var(--c-quran)', hex: '#e76624' },
    { id: 'tajweed', name: 'Tajweed', color: 'var(--c-tajweed)', hex: '#00a888' },
  ];
  const ROLE_LABEL = { admin: 'Administrator', coordinator: 'Coordinator', teacher: 'Teacher', student: 'Student' };
  const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ASSESS_TYPES = ['Quiz', 'Homework', 'Recitation (oral)', 'Memorization', 'Exam'];
  const TOPICS = {
    arab: ['Alphabet and letters', 'Short vowels (harakat)', 'Tanween and sukoon', 'Word formation', 'Nouns and verbs', 'Pronouns', 'Numbers', 'Everyday phrases', 'Verb tenses', 'Reading practice', 'Conversation practice', 'Grammar review'],
    quran: ['The story of Prophet Adam', 'Prophet Nuh and the Ark', 'Prophet Ibrahim', 'The story of Prophet Yusuf', 'Prophet Musa', 'People of the Cave', 'Tafsir of Surah Al-Fatiha', 'Surah Al-Ikhlas', 'Prophet Yunus', 'Prophet Sulayman', 'The advice of Luqman', 'Review and Q&A'],
    tajweed: ['Makharij (articulation points)', 'Sifaat (characteristics)', 'Noon sakinah and tanween', 'Izhar', 'Idgham', 'Iqlab', 'Ikhfa', 'Meem sakinah', 'Types of Madd', 'Qalqalah', 'Rules of the letter Ra', 'Waqf and Ibtida'],
  };

  // ------------------------------------------------------------------
  // Yordamchilar
  // ------------------------------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 9);
  const pct = (v) => (v == null || isNaN(v) ? '—' : Math.round(v) + '%');
  const fmtScore = (v) => (v == null || isNaN(v) ? '—' : Math.round(v));
  const courseOf = (id) => COURSES.find((c) => c.id === id) || COURSES[0];
  const localISO = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayISO = () => localISO(new Date());
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (iso) => {
    const d = new Date(iso + 'T00:00:00');
    return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  };
  const fmtDay = (d, long) => (long ? DAY_LONG[d.getDay()] : DAY_SHORT[d.getDay()]) + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? u : '#');
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

  function rng(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  // ------------------------------------------------------------------
  // Demo data
  // ------------------------------------------------------------------
  const FIRST_M = ['Abdulloh', 'Muhammad', 'Ahmad', 'Umar', 'Ali', 'Yusuf', 'Ibrohim', 'Bilol', 'Hamza', 'Sardor', 'Jasur', 'Bekzod', 'Doniyor', 'Asadbek', 'Ismoil', 'Zayd', 'Anas', 'Usmon', 'Shohruh', 'Otabek', 'Sanjar', 'Abdurahmon', 'Mirzo', 'Islom', 'Azizbek'];
  const FIRST_F = ['Oisha', 'Fotima', 'Maryam', 'Xadicha', 'Zaynab', 'Sumayya', 'Asma', 'Madina', 'Dilnoza', 'Malika', 'Mohinur', 'Sevara', 'Nilufar', 'Shahzoda', 'Ruxsora', 'Gulnoza', 'Mubina', 'Hafsa', 'Ruqiya', 'Dildora', 'Robiya', 'Muslima', 'Sabina', 'Kamola', 'Zilola'];
  const LAST = ['Karimov', 'Rahimov', 'Yusupov', 'Abdullayev', 'Tursunov', 'Ismoilov', 'Qodirov', 'Nazarov', 'Saidov', 'Aliyev', 'Umarov', 'Hasanov', 'Ergashev', 'Xolmatov', 'Sobirov', 'Mirzayev', 'Usmonov', 'Rashidov', 'Jo\'rayev', 'Bakirov'];

  function seedDB() {
    const r = rng(20261208);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const users = [{ id: 'u_admin', role: 'admin', name: 'Head Administrator', login: 'admin', pass: 'admin123' }];

    const coordNames = ['Shahnoza Karimova', 'Akmal Yusupov', 'Nodira Saidova'];
    coordNames.forEach((n, i) => users.push({ id: 'u_coord' + (i + 1), role: 'coordinator', name: n, login: 'coordinator' + (i + 1), pass: 'coord123' }));
    const teacherNames = ['Abdulaziz Mansur', 'Maryam Hasanova', 'Ahmadjon Qori', 'Zaynab Olimova', 'Ibrohim Rashidov'];
    teacherNames.forEach((n, i) => users.push({ id: 'u_teach' + (i + 1), role: 'teacher', name: n, login: 'teacher' + (i + 1), pass: 'teacher123' }));

    const classDefs = [
      ['Arabic — A1 (Group 1)', 'arab', 'u_teach1', 'u_coord1', [1, 3, 5], '19:00'],
      ['Arabic — A1 (Group 2)', 'arab', 'u_teach1', 'u_coord1', [2, 4, 6], '20:30'],
      ['Arabic — A2', 'arab', 'u_teach4', 'u_coord1', [1, 3, 5], '21:00'],
      ['Stories & Quran — Group 1', 'quran', 'u_teach2', 'u_coord2', [1, 4], '18:30'],
      ['Stories & Quran — Group 2', 'quran', 'u_teach2', 'u_coord2', [2, 5], '19:30'],
      ['Stories & Quran — Kids', 'quran', 'u_teach4', 'u_coord2', [6, 0], '10:00'],
      ['Tajweed — Beginner', 'tajweed', 'u_teach3', 'u_coord3', [1, 3, 5], '05:30'],
      ['Tajweed — Advanced', 'tajweed', 'u_teach5', 'u_coord3', [2, 4, 6], '20:00'],
    ];

    const classrooms = [];
    const sessions = [];
    const assessments = [];
    let studentNo = 0;
    const today = new Date();

    classDefs.forEach(([name, courseId, teacherId, coordinatorId, days, time], ci) => {
      const cls = {
        id: 'c' + (ci + 1), name, courseId, teacherId, coordinatorId,
        capacity: DEFAULT_CAPACITY, days, time,
        link: 'https://meet.google.com/nur-' + courseId + '-' + (ci + 1),
        studentIds: [],
      };
      const n = 50 + Math.floor(r() * 11); // 50–60 students per group
      const profiles = {};
      for (let k = 0; k < n; k++) {
        studentNo++;
        const female = r() < 0.5;
        const name = (female ? pick(FIRST_F) : pick(FIRST_M)) + ' ' + pick(LAST) + (female ? 'a' : '');
        const sid = 'u_s' + studentNo;
        users.push({ id: sid, role: 'student', name, login: 's' + String(studentNo).padStart(3, '0'), pass: '1234' });
        cls.studentIds.push(sid);
        profiles[sid] = { ability: 0.5 + r() * 0.48, att: r() < 0.08 ? 0.4 + r() * 0.3 : 0.84 + r() * 0.16 };
      }
      // 12 past lessons
      const topics = TOPICS[courseId];
      for (let s = 0; s < 12; s++) {
        const d = new Date(today);
        d.setDate(d.getDate() - (12 - s) * 3);
        const attendance = {};
        cls.studentIds.forEach((sid) => {
          const p = profiles[sid];
          attendance[sid] = r() < p.att ? (r() < 0.08 ? 'l' : 'p') : 'a';
        });
        sessions.push({ id: 'ses_' + cls.id + '_' + s, classId: cls.id, date: localISO(d), topic: topics[s % topics.length], attendance });
      }
      // 6 assessments
      for (let a = 0; a < 6; a++) {
        const d = new Date(today);
        d.setDate(d.getDate() - (6 - a) * 6);
        const type = ASSESS_TYPES[a % ASSESS_TYPES.length];
        const scores = {};
        cls.studentIds.forEach((sid) => {
          const p = profiles[sid];
          if (r() < 0.06) return; // topshirmagan
          const v = Math.round(p.ability * 100 + (r() - 0.5) * 24 + (p.att < 0.6 ? -10 : 0));
          scores[sid] = Math.max(0, Math.min(100, v));
        });
        assessments.push({ id: 'as_' + cls.id + '_' + a, classId: cls.id, title: type + ' ' + (a + 1), type, max: 100, date: localISO(d), scores });
      }
      classrooms.push(cls);
    });

    return { version: 1, users, classrooms, sessions, assessments };
  }

  let DB = load();
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* fresh database */ }
    const db = seedDB();
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    return db;
  }
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }

  // ------------------------------------------------------------------
  // Hisob-kitob
  // ------------------------------------------------------------------
  const userById = (id) => DB.users.find((u) => u.id === id);
  const classById = (id) => DB.classrooms.find((c) => c.id === id);
  const sessionsOf = (cid) => DB.sessions.filter((s) => s.classId === cid).sort((a, b) => a.date.localeCompare(b.date));
  const assessOf = (cid) => DB.assessments.filter((a) => a.classId === cid).sort((a, b) => a.date.localeCompare(b.date));
  const classesOfStudent = (sid) => DB.classrooms.filter((c) => c.studentIds.includes(sid));

  function attendanceStats(sid, cid) {
    const cls = cid ? [cid] : classesOfStudent(sid).map((c) => c.id);
    let p = 0, l = 0, a = 0;
    DB.sessions.forEach((s) => {
      if (!cls.includes(s.classId)) return;
      const v = s.attendance[sid];
      if (v === 'p') p++; else if (v === 'l') l++; else if (v === 'a') a++;
    });
    const total = p + l + a;
    return { p, l, a, total, rate: total ? ((p + l) / total) * 100 : null };
  }
  function scoreAvg(sid, cid) {
    const cls = cid ? [cid] : classesOfStudent(sid).map((c) => c.id);
    const vals = [];
    DB.assessments.forEach((as) => {
      if (!cls.includes(as.classId)) return;
      const v = as.scores[sid];
      if (v != null && v !== '') vals.push((v / as.max) * 100);
    });
    return avg(vals);
  }
  function riskLevel(att, score) {
    if ((att != null && att < 50) || (score != null && score < 45)) return 'critical';
    if ((att != null && att < 70) || (score != null && score < 60)) return 'warning';
    return 'good';
  }
  function statusChip(level) {
    if (level === 'critical') return '<span class="chip critical">⛔ At risk</span>';
    if (level === 'warning') return '<span class="chip warning">⚠ Needs attention</span>';
    return '<span class="chip good">✓ On track</span>';
  }
  function classStats(c) {
    const sess = sessionsOf(c.id);
    const attRates = sess.map((s) => {
      const vals = c.studentIds.map((sid) => s.attendance[sid]).filter(Boolean);
      return vals.length ? (vals.filter((v) => v !== 'a').length / vals.length) * 100 : null;
    }).filter((v) => v != null);
    const per = c.studentIds.map((sid) => {
      const att = attendanceStats(sid, c.id).rate;
      const sc = scoreAvg(sid, c.id);
      return { sid, att, sc, level: riskLevel(att, sc) };
    });
    return {
      enrolled: c.studentIds.length,
      fill: (c.studentIds.length / c.capacity) * 100,
      att: avg(attRates),
      score: avg(per.map((x) => x.sc).filter((v) => v != null)),
      risk: per.filter((x) => x.level !== 'good').length,
      per,
      lessons: sess.length,
    };
  }
  function nextLesson(c) {
    const now = new Date();
    const [hh, mm] = c.time.split(':').map(Number);
    for (let i = 0; i < 8; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      d.setHours(hh, mm, 0, 0);
      if (c.days.includes(d.getDay()) && d > now) return d;
    }
    return null;
  }
  const scheduleText = (c) => c.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DAY_SHORT[d]).join(', ') + ' — ' + c.time;

  // ------------------------------------------------------------------
  // Sessiya / rollar
  // ------------------------------------------------------------------
  function currentUser() {
    const id = sessionStorage.getItem(SESSION_KEY);
    return id ? userById(id) : null;
  }
  function visibleClasses(u) {
    if (u.role === 'admin') return DB.classrooms;
    if (u.role === 'coordinator') return DB.classrooms.filter((c) => c.coordinatorId === u.id);
    if (u.role === 'teacher') return DB.classrooms.filter((c) => c.teacherId === u.id);
    return classesOfStudent(u.id);
  }
  const canManage = (u) => u.role === 'admin' || u.role === 'coordinator';

  // ------------------------------------------------------------------
  // UI yordamchilari
  // ------------------------------------------------------------------
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function modal(title, bodyHTML, onSubmit, submitLabel = 'Save') {
    const root = $('#modal-root');
    root.innerHTML = `
      <div class="modal-back">
        <form class="modal" novalidate>
          <h2>${esc(title)}</h2>
          ${bodyHTML}
          <div class="error hidden" data-err></div>
          <div class="actions">
            <button type="button" class="btn ghost" data-close>Cancel</button>
            <button type="submit" class="btn">${esc(submitLabel)}</button>
          </div>
        </form>
      </div>`;
    const form = $('form', root);
    const close = () => (root.innerHTML = '');
    $('[data-close]', root).onclick = close;
    $('.modal-back', root).addEventListener('mousedown', (e) => { if (e.target.classList.contains('modal-back')) close(); });
    form.onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const err = onSubmit(data, form);
      if (err) {
        const el = $('[data-err]', root);
        el.textContent = err;
        el.classList.remove('hidden');
      } else close();
    };
    const first = $('input, select', form);
    if (first) first.focus();
    return form;
  }
  function ask(msg, onYes, yesLabel = 'Yes, continue') {
    modal('Please confirm', `<p style="margin:0;line-height:1.5">${esc(msg)}</p>`, () => { setTimeout(onYes, 0); }, yesLabel);
  }
  const tip = $('#tooltip');
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x + 14, top = y + 14;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top + h > window.innerHeight - 8) top = y - h - 14;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  const hideTip = () => (tip.hidden = true);

  // ---- Islamic geometry (SVG) ----
  function starPts(n, R, r, cx = 50, cy = 50, rot = -90) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = ((rot + (i * 180) / n) * Math.PI) / 180;
      const rr = i % 2 ? r : R;
      pts.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  }
  function khatam(cls = '') {
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${starPts(8, 48, 36)}" /><polygon points="${starPts(8, 30, 22, 50, 50, -67.5)}" /><circle cx="50" cy="50" r="12" /></svg>`;
  }
  function rosette() {
    const layer = (inner) => `<div class="ro-layer"><svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg></div>`;
    const petals = Array.from({ length: 16 }, (_, i) => `<ellipse cx="50" cy="26" rx="5" ry="20" transform="rotate(${i * 22.5} 50 50)" />`).join('');
    const squares = Array.from({ length: 4 }, (_, i) => `<rect x="18" y="18" width="64" height="64" transform="rotate(${i * 22.5} 50 50)" />`).join('');
    return `<div class="rosette" aria-hidden="true"><div class="ro-spin">
      ${layer(`<circle cx="50" cy="50" r="49" /><circle cx="50" cy="50" r="45" />${petals}`)}
      ${layer(squares)}
      ${layer(`<polygon points="${starPts(16, 40, 30)}" /><polygon points="${starPts(8, 30, 21)}" />`)}
      ${layer(`<polygon class="fill" points="${starPts(8, 17, 12)}" /><circle cx="50" cy="50" r="5" />`)}
    </div></div>`;
  }

  function courseTag(courseId) {
    const c = courseOf(courseId);
    return `<span class="course-tag"><i class="dot" style="background:${c.color}"></i>${esc(c.name)}</span>`;
  }
  function courseLegend() {
    return `<div class="legend">${COURSES.map((c) => `<span><i class="dot" style="background:${c.color}"></i>${esc(c.name)}</span>`).join('')}</div>`;
  }

  // ------------------------------------------------------------------
  // Router
  // ------------------------------------------------------------------
  const app = $('#app');
  window.addEventListener('hashchange', render);

  function go(hash) { location.hash = hash; }

  function render() {
    hideTip();
    const u = currentUser();
    const hash = location.hash.replace(/^#\/?/, '');
    const parts = hash.split('/').filter(Boolean);
    if (!u) return renderLogin();
    if (!parts.length || parts[0] === 'login') return go(u.role === 'student' ? '#/me' : '#/dashboard');

    let content = '';
    const [page, id, tab] = parts;
    try {
      if (u.role === 'student') {
        if (page === 'me') content = pageStudentProfile(u.id, true);
        else if (page === 'lessons') content = pageStudentLessons(u);
        else return go('#/me');
      } else if (page === 'dashboard') content = pageDashboard(u);
      else if (page === 'classes') content = pageClasses(u);
      else if (page === 'class' && id) content = pageClass(u, id, tab || 'live');
      else if (page === 'students') content = pageStudents(u);
      else if (page === 'student' && id) content = pageStudentProfile(id, false, u);
      else if (page === 'staff' && u.role === 'admin') content = pageStaff();
      else if (page === 'settings' && u.role === 'admin') content = pageSettings();
      else return go('#/dashboard');
    } catch (e) {
      console.error(e);
      content = `<div class="card empty-state">Could not open this page: ${esc(e.message)}</div>`;
    }
    app.innerHTML = shell(u, page, content);
    $('[data-logout]').onclick = () => { sessionStorage.removeItem(SESSION_KEY); go('#/login'); render(); };
    afterRender(u, page, id, tab || 'live');
  }

  function shell(u, page, content) {
    const items = u.role === 'student'
      ? [['me', '📊', 'My Results'], ['lessons', '🎓', 'My Lessons']]
      : [
          ['dashboard', '📈', 'Control Dashboard'],
          ['classes', '🏫', u.role === 'admin' ? 'Classrooms' : 'My Classrooms'],
          ['students', '👥', 'Students'],
          ...(u.role === 'admin' ? [['staff', '🧑‍🏫', 'Staff'], ['settings', '⚙️', 'Settings']] : []),
        ];
    const activeKey = page === 'class' ? 'classes' : page === 'student' ? 'students' : page;
    return `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand"><div class="brand-logo">${khatam()}<b>W</b></div><div><b>Work Here For After Academy</b><small>Online academy</small></div></div>
          <nav class="nav">${items.map(([k, ico, label]) => `<a href="#/${k}" class="${activeKey === k ? 'active' : ''}"><span class="ico">${ico}</span>${label}</a>`).join('')}</nav>
          <div class="me"><div><span class="role">${ROLE_LABEL[u.role]}</span><b>${esc(u.name)}</b></div><button data-logout>Log out</button></div>
        </aside>
        <main class="main">${content}</main>
      </div>`;
  }

  // ------------------------------------------------------------------
  // Login
  // ------------------------------------------------------------------
  function renderLogin() {
    if (location.hash !== '#/login') history.replaceState(null, '', '#/login');
    app.innerHTML = `
      <div class="login-wrap">
        <section class="login-hero">
          ${rosette()}
          <div class="hero-copy">
            <div class="arabic">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
            <h1>Work Here For After Academy</h1>
            <p>An online Islamic academy: live classrooms for groups of 50–60 students, attendance, grades and a full control dashboard.</p>
            <div class="course-pills">${COURSES.map((c) => `<span>${esc(c.name)}</span>`).join('')}</div>
          </div>
          <p class="small hero-quote">“The best of you are those who learn the Quran and teach it.”</p>
        </section>
        <section class="login-panel">
          <form class="login-card tilt" id="login-form" novalidate>
            <div class="login-emblem">${khatam()}</div>
            <h2>Sign in to your panel</h2>
            <p class="muted" style="margin:0 0 22px">Enter your username and password.</p>
            <label class="field"><span>Username</span><input class="input" name="login" autocomplete="username" required /></label>
            <label class="field"><span>Password</span><input class="input" name="pass" type="password" autocomplete="current-password" required /></label>
            <div class="error hidden" id="login-err"></div>
            <button class="btn block" type="submit">Sign in</button>
            <div class="demo-box">
              <b>Demo accounts</b> — click to fill in the fields:
              <div class="demo-btns">
                <button type="button" data-demo="admin|admin123"><b>Administrator</b><span>admin / admin123</span></button>
                <button type="button" data-demo="coordinator1|coord123"><b>Coordinator</b><span>coordinator1 / coord123</span></button>
                <button type="button" data-demo="teacher1|teacher123"><b>Teacher</b><span>teacher1 / teacher123</span></button>
                <button type="button" data-demo="s001|1234"><b>Student</b><span>s001 / 1234</span></button>
              </div>
            </div>
          </form>
        </section>
      </div>`;
    const form = $('#login-form');
    $$('[data-demo]').forEach((b) => (b.onclick = () => {
      const [l, p] = b.dataset.demo.split('|');
      form.login.value = l; form.pass.value = p;
    }));
    form.onsubmit = (e) => {
      e.preventDefault();
      const login = form.login.value.trim().toLowerCase();
      const u = DB.users.find((x) => x.login.toLowerCase() === login && x.pass === form.pass.value);
      if (!u) {
        const el = $('#login-err');
        el.textContent = 'Incorrect username or password.';
        el.classList.remove('hidden');
        return;
      }
      sessionStorage.setItem(SESSION_KEY, u.id);
      go(u.role === 'student' ? '#/me' : '#/dashboard');
    };
  }

  // ------------------------------------------------------------------
  // Control dashboard
  // ------------------------------------------------------------------
  function pageDashboard(u) {
    const classes = visibleClasses(u);
    const stats = classes.map((c) => ({ c, s: classStats(c) }));
    const studentIds = new Set(classes.flatMap((c) => c.studentIds));
    const allPer = stats.flatMap((x) => x.s.per);
    const totalCap = classes.reduce((a, c) => a + c.capacity, 0);
    const attAll = avg(stats.map((x) => x.s.att).filter((v) => v != null));
    const scoreAll = avg(stats.map((x) => x.s.score).filter((v) => v != null));
    const riskStudents = new Map();
    allPer.forEach((p) => {
      if (p.level === 'good') return;
      const prev = riskStudents.get(p.sid);
      if (!prev || (p.level === 'critical' && prev.level !== 'critical')) riskStudents.set(p.sid, p);
    });
    const riskList = [...riskStudents.values()].sort((a, b) => (a.level === b.level ? (a.att ?? 100) - (b.att ?? 100) : a.level === 'critical' ? -1 : 1));
    const todayCount = classes.filter((c) => c.days.includes(new Date().getDay())).length;

    const scopeNote = u.role === 'admin' ? 'Across the whole academy' : `Across your ${classes.length} assigned classrooms`;

    return `
      <div class="page-head">
        <div><h1>Control Dashboard</h1><p>${scopeNote} · ${fmtDate(todayISO())}</p></div>
        ${canManage(u) ? '<a class="btn" href="#/classes">+ Open a classroom</a>' : ''}
      </div>

      <div class="grid tiles">
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Students</div><div class="value">${studentIds.size}</div><div class="hint">in ${classes.length} groups</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Classroom occupancy</div><div class="value">${pct(totalCap ? (allPer.length / totalCap) * 100 : null)}</div><div class="hint">${allPer.length} / ${totalCap} seats</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Average attendance</div><div class="value">${pct(attAll)}</div><div class="hint">Across all lessons</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Average score</div><div class="value">${fmtScore(scoreAll)}</div><div class="hint">Out of 100</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Need attention</div><div class="value">${riskList.length}</div><div class="hint">${todayCount} lessons scheduled today</div></div>
      </div>

      <div class="grid two">
        <div class="card">
          <h3>Attendance trend</h3>
          <div class="sub">Last 12 lessons, by course (%)</div>
          ${courseLegend()}
          <div class="line-chart" id="att-chart"></div>
        </div>
        <div class="card">
          <h3>Classroom capacity</h3>
          <div class="sub">Students enrolled / capacity</div>
          ${courseLegend()}
          <div class="hbars">
            ${stats.map(({ c, s }) => `
              <div class="hbar" data-tip-class="${c.id}">
                <div class="name"><a href="#/class/${c.id}">${esc(c.name)}</a></div>
                <div class="track"><div class="fill" style="width:${Math.min(100, s.fill)}%;background:${courseOf(c.courseId).color}"></div></div>
                <div class="val">${s.enrolled}/${c.capacity}</div>
              </div>`).join('') || '<div class="empty-state">No classrooms yet</div>'}
          </div>
        </div>
      </div>

      <div class="card mt">
        <h3>Overview by group</h3>
        <div class="sub">Click a row to open the classroom</div>
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Classroom</th><th>Course</th><th>Teacher</th><th>Coordinator</th><th class="r">Students</th><th class="r">Attendance</th><th class="r">Avg. score</th><th class="r">Lessons</th><th>Status</th></tr></thead>
            <tbody>
              ${stats.map(({ c, s }) => `
                <tr class="click" data-href="#/class/${c.id}">
                  <td><b>${esc(c.name)}</b><div class="small muted">${scheduleText(c)}</div></td>
                  <td>${courseTag(c.courseId)}</td>
                  <td>${esc(userById(c.teacherId)?.name || '—')}</td>
                  <td>${esc(userById(c.coordinatorId)?.name || '—')}</td>
                  <td class="r">${s.enrolled}/${c.capacity}</td>
                  <td class="r">${pct(s.att)}</td>
                  <td class="r">${fmtScore(s.score)}</td>
                  <td class="r">${s.lessons}</td>
                  <td>${s.risk ? `<span class="chip ${s.risk > 10 ? 'critical' : 'warning'}">${s.risk > 10 ? '⛔' : '⚠'} ${s.risk} students</span>` : statusChip('good')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card mt">
        <h3>Students who need attention</h3>
        <div class="sub">Attendance below 70% or average score below 60. At risk: attendance &lt; 50% or score &lt; 45.</div>
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Student</th><th>Group</th><th class="r">Attendance</th><th class="r">Avg. score</th><th>Status</th></tr></thead>
            <tbody>
              ${riskList.slice(0, 25).map((p) => {
                const s = userById(p.sid);
                const cl = classesOfStudent(p.sid).filter((c) => classes.includes(c)).map((c) => esc(c.name)).join(', ');
                return `<tr class="click" data-href="#/student/${p.sid}"><td><b>${esc(s?.name)}</b> <span class="small muted">${esc(s?.login)}</span></td><td class="small">${cl}</td><td class="r">${pct(p.att)}</td><td class="r">${fmtScore(p.sc)}</td><td>${statusChip(p.level)}</td></tr>`;
              }).join('') || '<tr><td colspan="5" class="empty-state">Everyone is on track 👍</td></tr>'}
            </tbody>
          </table>
        </div>
        ${riskList.length > 25 ? `<p class="small muted">${riskList.length - 25} more students — see the full list under <a href="#/students">Students</a>.</p>` : ''}
      </div>`;
  }

  function drawAttendanceChart(classes) {
    const host = $('#att-chart');
    if (!host) return;
    const N = 12;
    const series = COURSES.map((course) => {
      const cls = classes.filter((c) => c.courseId === course.id);
      const values = [];
      for (let i = 0; i < N; i++) {
        const rates = [];
        cls.forEach((c) => {
          const sess = sessionsOf(c.id);
          const s = sess[sess.length - N + i];
          if (!s) return;
          const vals = c.studentIds.map((sid) => s.attendance[sid]).filter(Boolean);
          if (vals.length) rates.push((vals.filter((v) => v !== 'a').length / vals.length) * 100);
        });
        values.push(avg(rates));
      }
      return { course, values };
    }).filter((s) => s.values.some((v) => v != null));

    if (!series.length) { host.innerHTML = '<div class="empty-state">No lessons held yet</div>'; return; }

    const W = 560, H = 240, padL = 36, padR = 12, padT = 10, padB = 26;
    const all = series.flatMap((s) => s.values).filter((v) => v != null);
    const yMin = Math.max(0, Math.floor((Math.min(...all) - 5) / 10) * 10);
    const yMax = 100;
    const x = (i) => padL + (i * (W - padL - padR)) / (N - 1);
    const y = (v) => padT + ((yMax - v) / (yMax - yMin)) * (H - padT - padB);
    const ticks = [];
    for (let t = yMin; t <= yMax; t += 10) ticks.push(t);

    const path = (vals) => vals.map((v, i) => (v == null ? null : `${x(i)},${y(v)}`)).filter(Boolean).map((p, i) => (i ? 'L' : 'M') + p).join(' ');
    host.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Attendance trend by course">
        ${ticks.map((t) => `<line class="grid-line" x1="${padL}" x2="${W - padR}" y1="${y(t)}" y2="${y(t)}"/><text class="axis-label" x="${padL - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
        ${Array.from({ length: N }, (_, i) => `<text class="axis-label" x="${x(i)}" y="${H - 6}" text-anchor="middle">${i + 1}</text>`).join('')}
        <line class="crosshair" id="xh" x1="0" x2="0" y1="${padT}" y2="${H - padB}" visibility="hidden"/>
        ${series.map((s) => `<path class="series" d="${path(s.values)}" stroke="${s.course.hex}"/>`).join('')}
        <g id="xh-dots"></g>
        <rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}" fill="transparent" id="hit"/>
      </svg>
      <div class="small muted" style="text-align:center;margin-top:4px">Lesson number</div>`;

    const svg = $('svg', host), hit = $('#hit', host), xh = $('#xh', host), dots = $('#xh-dots', host);
    hit.addEventListener('mousemove', (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(N - 1, Math.round(((loc.x - padL) / (W - padL - padR)) * (N - 1))));
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible');
      dots.innerHTML = series.filter((s) => s.values[i] != null).map((s) => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="5" fill="${s.course.hex}" stroke="#0b1d19" stroke-width="2"/>`).join('');
      showTip(`<b>Lesson ${i + 1}</b>${series.map((s) => `<div class="row"><i class="dot" style="background:${s.course.hex}"></i>${esc(s.course.name)}: <b>${pct(s.values[i])}</b></div>`).join('')}`, e.clientX, e.clientY);
    });
    hit.addEventListener('mouseleave', () => { xh.setAttribute('visibility', 'hidden'); dots.innerHTML = ''; hideTip(); });
  }

  // ------------------------------------------------------------------
  // Classroom list
  // ------------------------------------------------------------------
  function pageClasses(u) {
    const classes = visibleClasses(u);
    return `
      <div class="page-head">
        <div><h1>${u.role === 'admin' ? 'Classrooms' : 'My Classrooms'}</h1><p>Each classroom holds up to ${DEFAULT_CAPACITY} students — live lessons, attendance and grades all in one place.</p></div>
        ${canManage(u) ? '<button class="btn" data-new-class>+ New classroom</button>' : ''}
      </div>
      <div class="toolbar">
        <select class="input" id="course-filter"><option value="">All courses</option>${COURSES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      </div>
      <div class="class-grid" id="class-grid">
        ${classes.map((c) => classCard(c)).join('') || '<div class="card empty-state">No classrooms yet</div>'}
      </div>`;
  }
  function classCard(c) {
    const s = classStats(c);
    const course = courseOf(c.courseId);
    const nl = nextLesson(c);
    const fillColor = s.fill >= 100 ? 'var(--critical)' : course.color;
    return `
      <div class="card class-card tilt" data-course="${c.courseId}" data-href="#/class/${c.id}" style="--c:${course.color}">
        <div class="arch">${khatam('arch-star')}</div>
        ${courseTag(c.courseId)}
        <h3>${esc(c.name)}</h3>
        <div class="meta">
          <div>🧑‍🏫 ${esc(userById(c.teacherId)?.name || '—')}</div>
          <div>🗓 ${scheduleText(c)}</div>
          <div>⏭ Next lesson: ${nl ? fmtDay(nl) + ' ' + c.time : '—'}</div>
        </div>
        <div class="cap">
          <div class="lbl"><span>Occupancy</span><b class="num">${s.enrolled} / ${c.capacity}${s.fill >= 100 ? ' · full' : ''}</b></div>
          <div class="bar"><i style="width:${Math.min(100, s.fill)}%;background:${fillColor}"></i></div>
        </div>
        <div class="stats">
          <div><b>${pct(s.att)}</b><small>Attendance</small></div>
          <div><b>${fmtScore(s.score)}</b><small>Avg. score</small></div>
          <div><b>${s.risk}</b><small>At risk</small></div>
        </div>
      </div>`;
  }

  function classForm(c = {}) {
    const staff = (role) => DB.users.filter((x) => x.role === role);
    const days = c.days || [1, 3, 5];
    return `
      <label class="field"><span>Classroom name</span><input class="input" name="name" value="${esc(c.name || '')}" placeholder="e.g. Arabic — A1 (Group 3)" required /></label>
      <div class="form-row">
        <label class="field"><span>Course</span><select class="input" name="courseId">${COURSES.map((x) => `<option value="${x.id}" ${c.courseId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Capacity (seats)</span><input class="input" type="number" name="capacity" min="1" max="${MAX_CAPACITY}" value="${c.capacity || DEFAULT_CAPACITY}" /></label>
      </div>
      <div class="form-row">
        <label class="field"><span>Teacher</span><select class="input" name="teacherId">${staff('teacher').map((x) => `<option value="${x.id}" ${c.teacherId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Coordinator</span><select class="input" name="coordinatorId">${staff('coordinator').map((x) => `<option value="${x.id}" ${c.coordinatorId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      </div>
      <label class="field"><span>Lesson days</span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-weight:400">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label><input type="checkbox" name="day_${d}" ${days.includes(d) ? 'checked' : ''}/> ${DAY_SHORT[d]}</label>`).join('')}</div>
      </label>
      <div class="form-row">
        <label class="field"><span>Time</span><input class="input" type="time" name="time" value="${esc(c.time || '19:00')}" /></label>
        <label class="field"><span>Online lesson link</span><input class="input" name="link" value="${esc(c.link || '')}" placeholder="https://meet.google.com/..." /></label>
      </div>`;
  }
  function readClassForm(d, u) {
    const name = (d.name || '').trim();
    if (!name) return { err: 'Enter a classroom name.' };
    const capacity = parseInt(d.capacity, 10);
    if (!(capacity >= 1 && capacity <= MAX_CAPACITY)) return { err: `Capacity must be between 1 and ${MAX_CAPACITY}.` };
    const days = [0, 1, 2, 3, 4, 5, 6].filter((x) => d['day_' + x]);
    if (!days.length) return { err: 'Choose at least one lesson day.' };
    const link = (d.link || '').trim();
    if (link && !/^https?:\/\//i.test(link)) return { err: 'The link must start with http:// or https://.' };
    return { val: { name, courseId: d.courseId, capacity, teacherId: d.teacherId, coordinatorId: u.role === 'coordinator' ? u.id : d.coordinatorId, days, time: d.time || '19:00', link } };
  }

  // ------------------------------------------------------------------
  // Single classroom
  // ------------------------------------------------------------------
  let liveDraft = null; // { classId, sessionId|null, date, topic, attendance }

  function pageClass(u, id, tab) {
    const c = classById(id);
    if (!c || !visibleClasses(u).includes(c)) return '<div class="card empty-state">Classroom not found or not assigned to you.</div>';
    const s = classStats(c);
    const tabs = [['live', '🎥 Live lesson & attendance'], ['grades', '📝 Grades'], ['students', '👥 Students (' + s.enrolled + ')'], ['history', '🗂 Lesson history']];
    let body = '';
    if (tab === 'live') body = tabLive(u, c);
    else if (tab === 'grades') body = tabGrades(u, c);
    else if (tab === 'students') body = tabClassStudents(u, c, s);
    else body = tabHistory(c);

    return `
      <div class="crumb"><a href="#/classes">Classrooms</a> / ${esc(c.name)}</div>
      <div class="page-head">
        <div><h1>${esc(c.name)}</h1><p>${courseTag(c.courseId)}</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${c.link ? `<a class="btn gold" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Join online lesson</a>` : ''}
          ${canManage(u) ? '<button class="btn ghost" data-edit-class>✎ Edit</button>' : ''}
        </div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="info-strip">
          <div><span>Teacher</span>${esc(userById(c.teacherId)?.name || '—')}</div>
          <div><span>Coordinator</span>${esc(userById(c.coordinatorId)?.name || '—')}</div>
          <div><span>Schedule</span>${scheduleText(c)}</div>
          <div><span>Occupancy</span><b class="num">${s.enrolled} / ${c.capacity}</b> (${c.capacity - s.enrolled} free seats)</div>
          <div><span>Attendance</span><b>${pct(s.att)}</b></div>
          <div><span>Average score</span><b>${fmtScore(s.score)}</b></div>
        </div>
      </div>
      <div class="tabs">${tabs.map(([k, l]) => `<a href="#/class/${c.id}/${k}" class="${tab === k ? 'active' : ''}">${l}</a>`).join('')}</div>
      ${body}`;
  }

  function tabLive(u, c) {
    if (!liveDraft || liveDraft.classId !== c.id) {
      liveDraft = { classId: c.id, sessionId: null, date: todayISO(), topic: '', attendance: {} };
    }
    const d = liveDraft;
    const students = c.studentIds.map(userById).filter(Boolean);
    const counts = { p: 0, l: 0, a: 0, none: 0 };
    students.forEach((s) => counts[d.attendance[s.id] || 'none']++);
    const ST = { p: 'Present', l: 'Late', a: 'Absent' };
    const seats = [];
    for (let i = 0; i < c.capacity; i++) {
      const s = students[i];
      if (!s) { seats.push(`<div class="seat empty">${i + 1}<br/>empty</div>`); continue; }
      const st = d.attendance[s.id] || '';
      seats.push(`<div class="seat ${st}" data-seat="${s.id}" title="${esc(s.name)} — click: present → late → absent">
        <div class="av">${esc(initials(s.name))}</div><div class="nm">${i + 1}. ${esc(s.name.split(' ')[0])}</div><div class="st">${st ? ST[st] : '—'}</div></div>`);
    }
    return `
      <div class="card">
        <h3>${d.sessionId ? 'Edit lesson' : 'Live lesson — take attendance'}</h3>
        <div class="sub">Click a student's seat: <b>present → late → absent</b>. ${c.capacity}-seat classroom.</div>
        <div class="live-head">
          <label class="field"><span>Date</span><input class="input" type="date" id="live-date" value="${esc(d.date)}" /></label>
          <label class="field" style="flex:1;min-width:220px"><span>Topic</span><input class="input" id="live-topic" value="${esc(d.topic)}" placeholder="e.g. ${esc(TOPICS[c.courseId][0])}" list="topic-list" /></label>
          <datalist id="topic-list">${TOPICS[c.courseId].map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
          <button class="btn ghost" data-all="p">✓ All present</button>
          <button class="btn ghost" data-all="a">✗ All absent</button>
          <button class="btn" data-save-live>💾 Save attendance</button>
          ${d.sessionId ? '<button class="btn ghost" data-new-live>+ New lesson</button>' : ''}
        </div>
        <div class="live-counts">
          <span class="chip good">✓ Present: ${counts.p}</span>
          <span class="chip warning">⏱ Late: ${counts.l}</span>
          <span class="chip critical">✗ Absent: ${counts.a}</span>
          <span class="chip neutral">Not marked: ${counts.none}</span>
        </div>
        ${students.length ? `<div class="seats">${seats.join('')}</div>` : '<div class="empty-state">No students in this classroom yet. Add them from the “Students” tab.</div>'}
      </div>`;
  }

  function tabGrades(u, c) {
    const list = assessOf(c.id);
    const sel = tabGrades.selected && list.find((a) => a.id === tabGrades.selected) ? list.find((a) => a.id === tabGrades.selected) : list[list.length - 1];
    const students = c.studentIds.map(userById).filter(Boolean);
    const vals = sel ? students.map((s) => sel.scores[s.id]).filter((v) => v != null && v !== '') : [];
    return `
      <div class="card">
        <div class="toolbar" style="justify-content:space-between">
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <select class="input" id="assess-select">${list.map((a) => `<option value="${a.id}" ${sel && a.id === sel.id ? 'selected' : ''}>${esc(a.title)} · ${fmtDate(a.date)}</option>`).join('')}</select>
            ${sel ? `<span class="small muted">${vals.length}/${students.length} graded · average ${fmtScore(avg(vals.map((v) => (v / sel.max) * 100)))}</span>` : ''}
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn ghost" data-new-assess>+ New assessment</button>
            ${sel ? '<button class="btn" data-save-grades>💾 Save grades</button>' : ''}
          </div>
        </div>
        ${sel ? `
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>#</th><th>Student</th><th>Username</th><th class="r">Score (max ${sel.max})</th><th class="r">Overall average</th></tr></thead>
            <tbody>
              ${students.map((s, i) => `<tr><td class="num">${i + 1}</td><td>${esc(s.name)}</td><td class="muted">${esc(s.login)}</td>
                <td class="r"><input class="score" type="number" min="0" max="${sel.max}" data-score="${s.id}" value="${sel.scores[s.id] ?? ''}" /></td>
                <td class="r">${fmtScore(scoreAvg(s.id, c.id))}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<div class="empty-state">No assessments created yet.</div>'}
      </div>`;
  }

  function tabClassStudents(u, c, s) {
    const per = Object.fromEntries(s.per.map((p) => [p.sid, p]));
    return `
      <div class="card">
        <div class="toolbar" style="justify-content:space-between">
          <input class="input" id="cs-search" placeholder="Search by name or username..." />
          ${canManage(u) ? `<div style="display:flex;gap:8px"><button class="btn ghost" data-enroll-existing>+ Add existing student</button><button class="btn" data-enroll-new>+ New student</button></div>` : ''}
        </div>
        <div class="table-wrap">
          <table class="t" id="cs-table">
            <thead><tr><th>#</th><th>Student</th><th>Username</th><th class="r">Attendance</th><th class="r">Avg. score</th><th>Status</th><th></th></tr></thead>
            <tbody>
              ${c.studentIds.map((sid, i) => {
                const st = userById(sid); const p = per[sid];
                if (!st) return '';
                return `<tr data-search="${esc((st.name + ' ' + st.login).toLowerCase())}"><td class="num">${i + 1}</td><td><a href="#/student/${sid}">${esc(st.name)}</a></td><td class="muted">${esc(st.login)}</td>
                  <td class="r">${pct(p.att)}</td><td class="r">${fmtScore(p.sc)}</td><td>${statusChip(p.level)}</td>
                  <td class="r">${canManage(u) ? `<button class="btn danger sm" data-unenroll="${sid}">Remove</button>` : ''}</td></tr>`;
              }).join('') || '<tr><td colspan="7" class="empty-state">No students</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function tabHistory(c) {
    const sess = sessionsOf(c.id).slice().reverse();
    return `
      <div class="card">
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Date</th><th>Topic</th><th class="r">Present</th><th class="r">Late</th><th class="r">Absent</th><th class="r">Attendance</th><th></th></tr></thead>
            <tbody>
              ${sess.map((s) => {
                const v = Object.values(s.attendance);
                const p = v.filter((x) => x === 'p').length, l = v.filter((x) => x === 'l').length, a = v.filter((x) => x === 'a').length;
                return `<tr><td>${fmtDate(s.date)}</td><td>${esc(s.topic || '—')}</td><td class="r">${p}</td><td class="r">${l}</td><td class="r">${a}</td><td class="r"><b>${pct(v.length ? ((p + l) / v.length) * 100 : null)}</b></td>
                  <td class="r"><button class="btn ghost sm" data-edit-session="${s.id}">Edit</button></td></tr>`;
              }).join('') || '<tr><td colspan="7" class="empty-state">No lessons held yet</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function enrollCheck(c, n = 1) {
    if (c.studentIds.length + n > c.capacity) return `This classroom is full (${c.studentIds.length}/${c.capacity}). Increase the capacity or open a new group.`;
    return null;
  }
  function nextStudentLogin() {
    const nums = DB.users.filter((x) => x.role === 'student').map((x) => parseInt(String(x.login).replace(/\D/g, ''), 10)).filter((n) => !isNaN(n));
    return 's' + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
  }

  // ------------------------------------------------------------------
  // Students
  // ------------------------------------------------------------------
  function pageStudents(u) {
    const classes = visibleClasses(u);
    const ids = [...new Set(classes.flatMap((c) => c.studentIds))];
    const unassigned = u.role === 'admin' ? DB.users.filter((x) => x.role === 'student' && !classesOfStudent(x.id).length).map((x) => x.id) : [];
    const rows = [...ids, ...unassigned].map((sid) => {
      const s = userById(sid);
      const att = attendanceStats(sid).rate, sc = scoreAvg(sid);
      return { s, att, sc, level: riskLevel(att, sc), cls: classesOfStudent(sid) };
    }).filter((r) => r.s);
    return `
      <div class="page-head">
        <div><h1>Students</h1><p>${rows.length} students${u.role !== 'admin' ? ' — in your groups' : ''}</p></div>
        ${u.role === 'admin' ? '<button class="btn" data-add-student>+ New student</button>' : ''}
      </div>
      <div class="card">
        <div class="toolbar">
          <input class="input" id="st-search" placeholder="Name or username..." />
          <select class="input" id="st-class"><option value="">All groups</option>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
          <select class="input" id="st-level"><option value="">All statuses</option><option value="critical">⛔ At risk</option><option value="warning">⚠ Needs attention</option><option value="good">✓ On track</option></select>
          <span class="small muted" id="st-count"></span>
        </div>
        <div class="table-wrap">
          <table class="t" id="st-table">
            <thead><tr><th>Student</th><th>Username</th><th>Group(s)</th><th class="r">Attendance</th><th class="r">Avg. score</th><th>Status</th></tr></thead>
            <tbody>
              ${rows.map((r) => `<tr class="click" data-href="#/student/${r.s.id}" data-search="${esc((r.s.name + ' ' + r.s.login).toLowerCase())}" data-classes="${r.cls.map((c) => c.id).join(' ')}" data-level="${r.level}">
                <td><b>${esc(r.s.name)}</b></td><td class="muted">${esc(r.s.login)}</td>
                <td class="small">${r.cls.map((c) => esc(c.name)).join('<br/>') || '<span class="muted">Not assigned</span>'}</td>
                <td class="r">${pct(r.att)}</td><td class="r">${fmtScore(r.sc)}</td><td>${statusChip(r.level)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function pageStudentProfile(sid, self, viewer) {
    const s = userById(sid);
    if (!s || s.role !== 'student') return '<div class="card empty-state">Student not found.</div>';
    let classes = classesOfStudent(sid);
    if (viewer && viewer.role !== 'admin') {
      const vis = visibleClasses(viewer);
      classes = classes.filter((c) => vis.includes(c));
      if (!classes.length) return '<div class="card empty-state">This student is not in your groups.</div>';
    }
    const att = attendanceStats(sid);
    const sc = scoreAvg(sid);
    const level = riskLevel(att.rate, sc);

    const classBlocks = classes.map((c) => {
      const course = courseOf(c.courseId);
      const sess = sessionsOf(c.id).filter((x) => x.attendance[sid]);
      const assess = assessOf(c.id);
      const a = attendanceStats(sid, c.id);
      const myAvg = scoreAvg(sid, c.id);
      const ranking = c.studentIds.map((x) => ({ x, v: scoreAvg(x, c.id) })).filter((r) => r.v != null).sort((p, q) => q.v - p.v);
      const rank = ranking.findIndex((r) => r.x === sid) + 1;
      const nl = nextLesson(c);
      const SYM = { p: '✓', l: 'L', a: '✗' };
      const LBL = { p: 'Present', l: 'Late', a: 'Absent' };
      return `
        <div class="card mt" style="border-top:4px solid ${course.color}">
          ${courseTag(c.courseId)}
          <h3 style="font-size:18px;margin:6px 0 4px">${esc(c.name)}</h3>
          <div class="sub">🧑‍🏫 ${esc(userById(c.teacherId)?.name || '—')} · 🗓 ${scheduleText(c)}</div>
          <div class="grid tiles" style="margin-bottom:8px">
            <div class="tile" style="padding:0"><div class="label">Attendance</div><div class="value">${pct(a.rate)}</div><div class="hint">${a.p + a.l} / ${a.total} lessons</div></div>
            <div class="tile" style="padding:0"><div class="label">Average score</div><div class="value">${fmtScore(myAvg)}</div><div class="hint">group average ${fmtScore(classStats(c).score)}</div></div>
            <div class="tile" style="padding:0"><div class="label">Rank in group</div><div class="value">${rank ? rank : '—'}<span style="font-size:16px;color:var(--ink-2)"> / ${ranking.length}</span></div><div class="hint">by score</div></div>
          </div>
          <div class="grid half">
            <div>
              <h4 style="margin:8px 0 10px">Grades</h4>
              <div class="score-list">
                ${assess.map((as) => {
                  const v = as.scores[sid];
                  const p = v != null && v !== '' ? (v / as.max) * 100 : null;
                  return `<div class="score-row" data-tip="${esc(as.title)} · ${fmtDate(as.date)} · ${p == null ? 'not submitted' : v + ' / ' + as.max}">
                    <span>${esc(as.title)}</span>
                    <div class="track">${p != null ? `<div class="fill" style="width:${p}%;background:${course.color}"></div>` : ''}</div>
                    <span class="v">${p == null ? '<span class="muted">—</span>' : v}</span></div>`;
                }).join('') || '<div class="muted small">No grades yet</div>'}
              </div>
            </div>
            <div>
              <h4 style="margin:8px 0 10px">Attendance history</h4>
              <div class="att-strip">${sess.map((x) => `<i class="${x.attendance[sid]}" data-tip="${fmtDate(x.date)} · ${esc(x.topic)} · ${LBL[x.attendance[sid]]}">${SYM[x.attendance[sid]]}</i>`).join('') || '<span class="muted small">No lessons yet</span>'}</div>
              <div class="legend small" style="margin-top:10px"><span>✓ Present</span><span>L Late</span><span>✗ Absent</span></div>
            </div>
          </div>
          <div class="next-lesson">
            <div><b>Next lesson:</b> ${nl ? fmtDay(nl, true) + ', ' + c.time : '—'}</div>
            ${c.link ? `<a class="btn gold sm" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Join lesson</a>` : ''}
          </div>
        </div>`;
    }).join('');

    return `
      ${self ? '' : `<div class="crumb"><a href="#/students">Students</a> / ${esc(s.name)}</div>`}
      <div class="page-head">
        <div><h1>${self ? 'Assalamu alaikum, ' + esc(s.name.split(' ')[0]) + '!' : esc(s.name)}</h1><p>${self ? 'Your results and lessons' : 'Username: ' + esc(s.login)} · ${statusChip(level)}</p></div>
        ${!self && viewer && viewer.role === 'admin' ? `<button class="btn ghost" data-reset-pass="${s.id}">🔑 Reset password</button>` : ''}
      </div>
      <div class="grid tiles">
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Overall attendance</div><div class="value">${pct(att.rate)}</div><div class="hint">${att.p} present · ${att.l} late · ${att.a} absent</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Overall average score</div><div class="value">${fmtScore(sc)}</div><div class="hint">Out of 100</div></div>
        <div class="card tile tilt"><span class="tile-star">${khatam()}</span><div class="label">Courses</div><div class="value">${classes.length}</div><div class="hint">${classes.map((c) => esc(courseOf(c.courseId).name)).join(', ') || '—'}</div></div>
      </div>
      ${classBlocks || '<div class="card empty-state">You are not assigned to any group yet. Please contact your coordinator.</div>'}`;
  }

  function pageStudentLessons(u) {
    const classes = classesOfStudent(u.id);
    const upcoming = classes.map((c) => ({ c, d: nextLesson(c) })).filter((x) => x.d).sort((a, b) => a.d - b.d);
    return `
      <div class="page-head"><div><h1>My Lessons</h1><p>Lesson schedule and online classroom access</p></div></div>
      <div class="class-grid">
        ${upcoming.map(({ c, d }) => `
          <div class="card" style="border-top:4px solid ${courseOf(c.courseId).color}">
            ${courseTag(c.courseId)}
            <h3 style="margin:6px 0 10px">${esc(c.name)}</h3>
            <div class="meta small muted" style="display:grid;gap:4px">
              <div>🧑‍🏫 ${esc(userById(c.teacherId)?.name || '—')}</div>
              <div>🗓 ${scheduleText(c)}</div>
              <div>⏭ ${fmtDay(d, true)}, ${c.time}</div>
            </div>
            ${c.link ? `<a class="btn gold block mt" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Join online lesson</a>` : ''}
          </div>`).join('') || '<div class="card empty-state">No lessons found.</div>'}
      </div>`;
  }

  // ------------------------------------------------------------------
  // Staff & settings (admin only)
  // ------------------------------------------------------------------
  function pageStaff() {
    const staff = DB.users.filter((x) => x.role === 'coordinator' || x.role === 'teacher' || x.role === 'admin');
    return `
      <div class="page-head">
        <div><h1>Staff</h1><p>Administrators, coordinators and teachers</p></div>
        <button class="btn" data-add-staff>+ New staff member</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Name</th><th>Role</th><th>Username</th><th>Assigned classrooms</th><th class="r">Students</th></tr></thead>
            <tbody>
              ${staff.map((x) => {
                const cls = x.role === 'admin' ? [] : visibleClasses(x);
                return `<tr><td><b>${esc(x.name)}</b></td><td>${ROLE_LABEL[x.role]}</td><td class="muted">${esc(x.login)}</td>
                  <td class="small">${x.role === 'admin' ? 'All' : cls.map((c) => `<a href="#/class/${c.id}">${esc(c.name)}</a>`).join('<br/>') || '<span class="muted">—</span>'}</td>
                  <td class="r">${x.role === 'admin' ? '—' : cls.reduce((a, c) => a + c.studentIds.length, 0)}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function pageSettings() {
    return `
      <div class="page-head"><div><h1>Settings</h1><p>Database and export</p></div></div>
      <div class="grid half">
        <div class="card">
          <h3>Export data</h3>
          <div class="sub">Download all users, classrooms, attendance and grades as a JSON file (backup).</div>
          <button class="btn" data-export>⬇ Download JSON</button>
          <button class="btn ghost" data-export-csv>⬇ Student results (CSV)</button>
        </div>
        <div class="card">
          <h3>Import data</h3>
          <div class="sub">Upload a previously exported JSON file.</div>
          <input type="file" accept="application/json" id="import-file" class="input" />
        </div>
        <div class="card">
          <h3>Reset demo data</h3>
          <div class="sub">All changes will be deleted and the original demo data recreated.</div>
          <button class="btn danger" data-reset>↺ Restore demo data</button>
        </div>
      </div>`;
  }

  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ------------------------------------------------------------------
  // Hodisalar
  // ------------------------------------------------------------------
  function afterRender(u, page, id, tab) {
    // Click a row to navigate
    $$('[data-href]').forEach((el) => el.addEventListener('click', (e) => {
      if (e.target.closest('a, button, input, select')) return;
      go(el.dataset.href);
    }));
    // Oddiy tooltip
    $$('[data-tip]').forEach((el) => {
      el.addEventListener('mousemove', (e) => showTip(esc(el.dataset.tip), e.clientX, e.clientY));
      el.addEventListener('mouseleave', hideTip);
    });
    $$('[data-tip-class]').forEach((el) => {
      const c = classById(el.dataset.tipClass);
      const s = classStats(c);
      el.addEventListener('mousemove', (e) => showTip(`<b>${esc(c.name)}</b><div>${esc(courseOf(c.courseId).name)}</div><div>Students: <b>${s.enrolled}/${c.capacity}</b></div><div>Free seats: <b>${c.capacity - s.enrolled}</b></div><div>Attendance: <b>${pct(s.att)}</b></div>`, e.clientX, e.clientY));
      el.addEventListener('mouseleave', hideTip);
    });

    if (page === 'dashboard') drawAttendanceChart(visibleClasses(u));

    if (page === 'classes') {
      const f = $('#course-filter');
      f.onchange = () => $$('#class-grid .class-card').forEach((el) => el.classList.toggle('hidden', !!f.value && el.dataset.course !== f.value));
      const nb = $('[data-new-class]');
      if (nb) nb.onclick = () => modal('Open a new classroom', classForm(u.role === 'coordinator' ? { coordinatorId: u.id } : {}), (d) => {
        const r = readClassForm(d, u);
        if (r.err) return r.err;
        const c = { id: uid('c'), ...r.val, studentIds: [] };
        DB.classrooms.push(c);
        save();
        toast('Classroom opened');
        go('#/class/' + c.id + '/students');
      }, 'Open');
    }

    if (page === 'class') bindClass(u, classById(id), tab);

    if (page === 'students') {
      const q = $('#st-search'), cl = $('#st-class'), lv = $('#st-level'), cnt = $('#st-count');
      const apply = () => {
        let n = 0;
        $$('#st-table tbody tr').forEach((tr) => {
          const ok = (!q.value || tr.dataset.search.includes(q.value.toLowerCase())) && (!cl.value || tr.dataset.classes.split(' ').includes(cl.value)) && (!lv.value || tr.dataset.level === lv.value);
          tr.classList.toggle('hidden', !ok);
          if (ok) n++;
        });
        cnt.textContent = n + ' results';
      };
      q.oninput = cl.onchange = lv.onchange = apply;
      apply();
      const add = $('[data-add-student]');
      if (add) add.onclick = () => studentModal(null);
    }

    if (page === 'student') {
      const rb = $('[data-reset-pass]');
      if (rb) rb.onclick = () => modal('Reset password', `<label class="field"><span>New password</span><input class="input" name="pass" minlength="4" required /></label>`, (d) => {
        if (!d.pass || d.pass.length < 4) return 'Password must be at least 4 characters.';
        userById(rb.dataset.resetPass).pass = d.pass;
        save(); toast('Password updated');
      });
    }

    if (page === 'staff') {
      $('[data-add-staff]').onclick = () => modal('New staff member', `
        <label class="field"><span>Full name</span><input class="input" name="name" required /></label>
        <div class="form-row">
          <label class="field"><span>Role</span><select class="input" name="role"><option value="coordinator">Coordinator</option><option value="teacher">Teacher</option><option value="admin">Administrator</option></select></label>
          <label class="field"><span>Username</span><input class="input" name="login" required /></label>
        </div>
        <label class="field"><span>Password</span><input class="input" name="pass" required /></label>`, (d) => {
        if (!d.name.trim() || !d.login.trim() || !d.pass) return 'Please fill in all fields.';
        if (DB.users.some((x) => x.login.toLowerCase() === d.login.trim().toLowerCase())) return 'This username is already taken.';
        DB.users.push({ id: uid('u'), role: d.role, name: d.name.trim(), login: d.login.trim(), pass: d.pass });
        save(); toast('Staff member added'); render();
      });
    }

    if (page === 'settings') {
      $('[data-export]').onclick = () => download('wfa-academy-' + todayISO() + '.json', JSON.stringify(DB, null, 2), 'application/json');
      $('[data-export-csv]').onclick = () => {
        const rows = [['Name', 'Username', 'Group', 'Course', 'Attendance %', 'Average score']];
        DB.classrooms.forEach((c) => c.studentIds.forEach((sid) => {
          const s = userById(sid); if (!s) return;
          const a = attendanceStats(sid, c.id).rate, sc = scoreAvg(sid, c.id);
          rows.push([s.name, s.login, c.name, courseOf(c.courseId).name, a == null ? '' : Math.round(a), sc == null ? '' : Math.round(sc)]);
        }));
        const csv = '﻿' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
        download('results-' + todayISO() + '.csv', csv, 'text/csv');
      };
      $('#import-file').onchange = (e) => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then((t) => {
          try {
            const d = JSON.parse(t);
            if (!Array.isArray(d.users) || !Array.isArray(d.classrooms) || !Array.isArray(d.sessions) || !Array.isArray(d.assessments)) throw new Error('format');
            if (!d.users.some((x) => x.role === 'admin')) throw new Error('admin');
            DB = d; save(); toast('Data imported'); render();
          } catch (err) { toast('Invalid file format'); }
        });
      };
      $('[data-reset]').onclick = () => {
        ask('All changes will be deleted and the demo data recreated.', () => {
          DB = seedDB(); save(); liveDraft = null;
          sessionStorage.setItem(SESSION_KEY, 'u_admin');
          toast('Demo data restored'); render();
        });
      };
    }
  }

  function studentModal(classForEnroll) {
    const login = nextStudentLogin();
    modal(classForEnroll ? 'Add a new student' : 'New student', `
      <label class="field"><span>Full name</span><input class="input" name="name" required /></label>
      <div class="form-row">
        <label class="field"><span>Username</span><input class="input" name="login" value="${login}" required /></label>
        <label class="field"><span>Password</span><input class="input" name="pass" value="${String(Math.floor(1000 + Math.random() * 9000))}" required /></label>
      </div>
      ${classForEnroll ? '' : `<label class="field"><span>Assign to group</span><select class="input" name="classId"><option value="">— later —</option>${DB.classrooms.map((c) => `<option value="${c.id}">${esc(c.name)} (${c.studentIds.length}/${c.capacity})</option>`).join('')}</select></label>`}
      <p class="small muted">Share the username and password with the student — they use them to sign in to their panel.</p>`, (d) => {
      if (!d.name.trim() || !d.login.trim() || !d.pass) return 'Please fill in all fields.';
      if (DB.users.some((x) => x.login.toLowerCase() === d.login.trim().toLowerCase())) return 'This username is already taken.';
      const c = classForEnroll || (d.classId ? classById(d.classId) : null);
      if (c) { const e = enrollCheck(c); if (e) return e; }
      const s = { id: uid('u'), role: 'student', name: d.name.trim(), login: d.login.trim(), pass: d.pass };
      DB.users.push(s);
      if (c) c.studentIds.push(s.id);
      save(); toast(`Student added: ${s.login} / ${s.pass}`); render();
    }, 'Add');
  }

  function bindClass(u, c, tab) {
    if (!c || !visibleClasses(u).includes(c)) return;
    const eb = $('[data-edit-class]');
    if (eb) eb.onclick = () => {
      const form = modal('Edit classroom', classForm(c) + (u.role === 'admin' ? '<button type="button" class="btn danger sm" data-del-class>🗑 Delete classroom</button>' : ''), (d) => {
        const r = readClassForm(d, u);
        if (r.err) return r.err;
        if (r.val.capacity < c.studentIds.length) return `Capacity cannot be lower than the current number of students (${c.studentIds.length}).`;
        Object.assign(c, r.val);
        save(); toast('Saved'); render();
      });
      const del = $('[data-del-class]', form);
      if (del) del.onclick = () => {
        ask(`The classroom “${c.name}” and all its attendance and grades will be deleted.`, () => {
          DB.classrooms = DB.classrooms.filter((x) => x.id !== c.id);
          DB.sessions = DB.sessions.filter((x) => x.classId !== c.id);
          DB.assessments = DB.assessments.filter((x) => x.classId !== c.id);
          save(); toast('Deleted'); go('#/classes');
        }, 'Delete');
      };
    };

    if (tab === 'live') {
      const d = liveDraft;
      $('#live-date').onchange = (e) => (d.date = e.target.value);
      $('#live-topic').oninput = (e) => (d.topic = e.target.value);
      const cycle = { '': 'p', p: 'l', l: 'a', a: 'p' };
      $$('[data-seat]').forEach((el) => (el.onclick = () => {
        d.attendance[el.dataset.seat] = cycle[d.attendance[el.dataset.seat] || ''];
        render();
      }));
      $$('[data-all]').forEach((b) => (b.onclick = () => { c.studentIds.forEach((sid) => (d.attendance[sid] = b.dataset.all)); render(); }));
      const nl = $('[data-new-live]');
      if (nl) nl.onclick = () => { liveDraft = null; render(); };
      $('[data-save-live]').onclick = () => {
        const missing = c.studentIds.filter((sid) => !d.attendance[sid]).length;
        if (!d.date) return toast('Choose a date');
        const commit = () => {
        const attendance = {};
        c.studentIds.forEach((sid) => (attendance[sid] = d.attendance[sid] || 'a'));
        if (d.sessionId) {
          const s = DB.sessions.find((x) => x.id === d.sessionId);
          Object.assign(s, { date: d.date, topic: d.topic.trim(), attendance });
        } else {
          DB.sessions.push({ id: uid('ses'), classId: c.id, date: d.date, topic: d.topic.trim(), attendance });
        }
        save(); liveDraft = null; toast('Attendance saved'); go('#/class/' + c.id + '/history');
        };
        if (missing) ask(`${missing} students are not marked — they will be saved as “absent”.`, commit, 'Save');
        else commit();
      };
    }

    if (tab === 'history') {
      $$('[data-edit-session]').forEach((b) => (b.onclick = () => {
        const s = DB.sessions.find((x) => x.id === b.dataset.editSession);
        liveDraft = { classId: c.id, sessionId: s.id, date: s.date, topic: s.topic, attendance: { ...s.attendance } };
        go('#/class/' + c.id + '/live');
      }));
    }

    if (tab === 'grades') {
      const sel = $('#assess-select');
      if (sel) sel.onchange = () => { tabGrades.selected = sel.value; render(); };
      $('[data-new-assess]').onclick = () => modal('New assessment', `
        <label class="field"><span>Title</span><input class="input" name="title" placeholder="e.g. Quiz 7" required /></label>
        <div class="form-row">
          <label class="field"><span>Type</span><select class="input" name="type">${ASSESS_TYPES.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label>
          <label class="field"><span>Maximum score</span><input class="input" type="number" name="max" value="100" min="1" max="1000" /></label>
        </div>
        <label class="field"><span>Date</span><input class="input" type="date" name="date" value="${todayISO()}" /></label>`, (d) => {
        const max = parseInt(d.max, 10);
        if (!d.title.trim()) return 'Enter a title.';
        if (!(max >= 1)) return 'Invalid maximum score.';
        const a = { id: uid('as'), classId: c.id, title: d.title.trim(), type: d.type, max, date: d.date || todayISO(), scores: {} };
        DB.assessments.push(a);
        tabGrades.selected = a.id;
        save(); toast('Assessment created — enter the scores'); render();
      }, 'Yaratish');
      const sv = $('[data-save-grades]');
      if (sv) sv.onclick = () => {
        const a = DB.assessments.find((x) => x.id === sel.value);
        let bad = 0;
        $$('[data-score]').forEach((inp) => {
          const v = inp.value.trim();
          if (v === '') { delete a.scores[inp.dataset.score]; return; }
          const n = Number(v);
          if (isNaN(n) || n < 0 || n > a.max) { bad++; inp.style.borderColor = 'var(--critical)'; return; }
          a.scores[inp.dataset.score] = n;
        });
        if (bad) return toast(`${bad} scores are invalid (must be between 0 and ${a.max})`);
        save(); toast('Grades saved'); render();
      };
    }

    if (tab === 'students') {
      const q = $('#cs-search');
      q.oninput = () => $$('#cs-table tbody tr[data-search]').forEach((tr) => tr.classList.toggle('hidden', !tr.dataset.search.includes(q.value.toLowerCase())));
      $$('[data-unenroll]').forEach((b) => (b.onclick = () => {
        const s = userById(b.dataset.unenroll);
        ask(`Remove ${s.name} from this group? Past attendance and grades will be kept.`, () => {
          c.studentIds = c.studentIds.filter((x) => x !== s.id);
          save(); toast('Removed from group'); render();
        }, 'Remove');
      }));
      const ne = $('[data-enroll-new]');
      if (ne) ne.onclick = () => { const e = enrollCheck(c); if (e) return toast(e); studentModal(c); };
      const ex = $('[data-enroll-existing]');
      if (ex) ex.onclick = () => {
        const e = enrollCheck(c); if (e) return toast(e);
        const avail = DB.users.filter((x) => x.role === 'student' && !c.studentIds.includes(x.id)).sort((a, b) => a.name.localeCompare(b.name));
        modal('Add existing students', `
          <p class="small muted">Free seats: ${c.capacity - c.studentIds.length}. Hold Ctrl/Cmd to select several.</p>
          <input class="input" id="enroll-q" placeholder="Search..." style="margin-bottom:8px" />
          <select class="input" name="ids" multiple size="12" id="enroll-list">${avail.map((x) => `<option value="${x.id}">${esc(x.name)} — ${esc(x.login)}${classesOfStudent(x.id).length ? '' : ' (no group)'}</option>`).join('')}</select>`, (d, form) => {
          const ids = Array.from(form.querySelector('#enroll-list').selectedOptions).map((o) => o.value);
          if (!ids.length) return 'Select at least one student.';
          const err = enrollCheck(c, ids.length); if (err) return err;
          c.studentIds.push(...ids);
          save(); toast(ids.length + ' students added'); render();
        }, 'Add');
        const q2 = $('#enroll-q');
        q2.oninput = () => $$('#enroll-list option').forEach((o) => (o.hidden = !o.textContent.toLowerCase().includes(q2.value.toLowerCase())));
      };
    }
  }

  // ---- 3D tilt + liquid shine ----
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    let cur = null;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.tilt');
      if (cur && cur !== el) { cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); cur.classList.remove('tilting'); }
      cur = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      const k = el.classList.contains('login-card') ? 5 : 8;
      el.style.setProperty('--rx', ((0.5 - py) * k).toFixed(2) + 'deg');
      el.style.setProperty('--ry', ((px - 0.5) * k).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      el.classList.add('tilting');
    }, { passive: true });
  }

  render();
})();
