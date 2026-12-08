/* =====================================================================
   Nur Academy — onlayn Islomiy akademiya boshqaruv tizimi
   Rollar: admin, koordinator, ustoz, o'quvchi
   Ma'lumotlar brauzerning localStorage xotirasida saqlanadi (demo).
   ===================================================================== */
(() => {
  'use strict';

  const STORE_KEY = 'nur_academy_db_v2';
  const SESSION_KEY = 'nur_academy_user';
  const DEFAULT_CAPACITY = 60;
  const MAX_CAPACITY = 100;

  const COURSES = [
    { id: 'arab', name: 'Arab tili', color: 'var(--c-arab)', hex: '#257de0' },
    { id: 'quran', name: "Islomiy qissalar va Qur'on", color: 'var(--c-quran)', hex: '#f47230' },
    { id: 'tajweed', name: 'Tajvid', color: 'var(--c-tajweed)', hex: '#00b894' },
  ];
  const ROLE_LABEL = { admin: 'Administrator', coordinator: 'Koordinator', teacher: 'Ustoz', student: "O'quvchi" };
  const DAY_SHORT = ['Ya', 'Du', 'Se', 'Chor', 'Pa', 'Ju', 'Sha'];
  const ASSESS_TYPES = ['Test', 'Uy vazifasi', "Qiroat (og'zaki)", 'Yodlash', 'Imtihon'];
  const TOPICS = {
    arab: ['Alifbo va harflar', 'Harakatlar', 'Tanvin va sukun', "So'z yasalishi", 'Ism va fe\'l', 'Olmoshlar', 'Sonlar', 'Kundalik iboralar', "Fe'l zamonlari", 'Matn o\'qish', 'Suhbat amaliyoti', 'Grammatika takrori'],
    quran: ['Odam alayhissalom qissasi', 'Nuh alayhissalom va kema', 'Ibrohim alayhissalom', 'Yusuf alayhissalom qissasi', 'Muso alayhissalom', 'Ashobul kahf', 'Fotiha surasi tafsiri', 'Ixlos surasi', 'Yunus alayhissalom', 'Sulaymon alayhissalom', 'Luqmon nasihatlari', 'Takror va savol-javob'],
    tajweed: ['Maxrajlar', 'Sifatlar', 'Nun sokin va tanvin', 'Izhor', 'Idg\'om', 'Iqlob', 'Ixfo', 'Mim sokin', 'Madd turlari', 'Qalqala', 'Ro harfi hukmlari', 'Vaqf va ibtido'],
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
  const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const DAY_LONG = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (iso) => {
    const d = new Date(iso + 'T00:00:00');
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  };
  const fmtDay = (d, long) => (long ? DAY_LONG[d.getDay()] : DAY_SHORT[d.getDay()]) + ', ' + d.getDate() + '-' + MONTHS[d.getMonth()];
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
  // Demo ma'lumotlar
  // ------------------------------------------------------------------
  const FIRST_M = ['Abdulloh', 'Muhammad', 'Ahmad', 'Umar', 'Ali', 'Yusuf', 'Ibrohim', 'Bilol', 'Hamza', 'Sardor', 'Jasur', 'Bekzod', 'Doniyor', 'Asadbek', 'Ismoil', 'Zayd', 'Anas', 'Usmon', 'Shohruh', 'Otabek', 'Sanjar', 'Abdurahmon', 'Mirzo', 'Islom', 'Azizbek'];
  const FIRST_F = ['Oisha', 'Fotima', 'Maryam', 'Xadicha', 'Zaynab', 'Sumayya', 'Asma', 'Madina', 'Dilnoza', 'Malika', 'Mohinur', 'Sevara', 'Nilufar', 'Shahzoda', 'Ruxsora', 'Gulnoza', 'Mubina', 'Hafsa', 'Ruqiya', 'Dildora', 'Robiya', 'Muslima', 'Sabina', 'Kamola', 'Zilola'];
  const LAST = ['Karimov', 'Rahimov', 'Yusupov', 'Abdullayev', 'Tursunov', 'Ismoilov', 'Qodirov', 'Nazarov', 'Saidov', 'Aliyev', 'Umarov', 'Hasanov', 'Ergashev', 'Xolmatov', 'Sobirov', 'Mirzayev', 'Usmonov', 'Rashidov', 'Jo\'rayev', 'Bakirov'];

  function seedDB() {
    const r = rng(20261208);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const users = [{ id: 'u_admin', role: 'admin', name: 'Bosh administrator', login: 'admin', pass: 'admin123' }];

    const coordNames = ['Shahnoza Karimova', 'Akmal Yusupov', 'Nodira Saidova'];
    coordNames.forEach((n, i) => users.push({ id: 'u_coord' + (i + 1), role: 'coordinator', name: n, login: 'koordinator' + (i + 1), pass: 'koord123' }));
    const teacherNames = ['Ustoz Abdulaziz Mansur', 'Ustoza Maryam Hasanova', 'Ustoz Ahmadjon Qori', 'Ustoza Zaynab Olimova', 'Ustoz Ibrohim Rashidov'];
    teacherNames.forEach((n, i) => users.push({ id: 'u_teach' + (i + 1), role: 'teacher', name: n, login: 'ustoz' + (i + 1), pass: 'ustoz123' }));

    const classDefs = [
      ['Arab tili — A1 (1-guruh)', 'arab', 'u_teach1', 'u_coord1', [1, 3, 5], '19:00'],
      ['Arab tili — A1 (2-guruh)', 'arab', 'u_teach1', 'u_coord1', [2, 4, 6], '20:30'],
      ['Arab tili — A2', 'arab', 'u_teach4', 'u_coord1', [1, 3, 5], '21:00'],
      ["Qissalar va Qur'on — 1-guruh", 'quran', 'u_teach2', 'u_coord2', [1, 4], '18:30'],
      ["Qissalar va Qur'on — 2-guruh", 'quran', 'u_teach2', 'u_coord2', [2, 5], '19:30'],
      ["Qissalar va Qur'on — Bolalar", 'quran', 'u_teach4', 'u_coord2', [6, 0], '10:00'],
      ["Tajvid — Boshlang'ich", 'tajweed', 'u_teach3', 'u_coord3', [1, 3, 5], '05:30'],
      ["Tajvid — Ilg'or", 'tajweed', 'u_teach5', 'u_coord3', [2, 4, 6], '20:00'],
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
      const n = 50 + Math.floor(r() * 11); // har guruhda 50–60 o'quvchi
      const profiles = {};
      for (let k = 0; k < n; k++) {
        studentNo++;
        const female = r() < 0.5;
        const name = (female ? pick(FIRST_F) : pick(FIRST_M)) + ' ' + pick(LAST) + (female ? 'a' : '');
        const sid = 'u_s' + studentNo;
        users.push({ id: sid, role: 'student', name, login: 't' + String(studentNo).padStart(3, '0'), pass: '1234' });
        cls.studentIds.push(sid);
        profiles[sid] = { ability: 0.5 + r() * 0.48, att: r() < 0.08 ? 0.4 + r() * 0.3 : 0.84 + r() * 0.16 };
      }
      // 12 ta o'tgan dars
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
      // 6 ta baholash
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
        assessments.push({ id: 'as_' + cls.id + '_' + a, classId: cls.id, title: (a + 1) + '-' + type.toLowerCase(), type, max: 100, date: localISO(d), scores });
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
    } catch (e) { /* yangi baza */ }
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
    if (level === 'critical') return '<span class="chip critical">⛔ Jiddiy xavf</span>';
    if (level === 'warning') return '<span class="chip warning">⚠ E\'tibor kerak</span>';
    return '<span class="chip good">✓ Yaxshi</span>';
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
  function modal(title, bodyHTML, onSubmit, submitLabel = 'Saqlash') {
    const root = $('#modal-root');
    root.innerHTML = `
      <div class="modal-back">
        <form class="modal" novalidate>
          <h2>${esc(title)}</h2>
          ${bodyHTML}
          <div class="error hidden" data-err></div>
          <div class="actions">
            <button type="button" class="btn ghost" data-close>Bekor qilish</button>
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
  function ask(msg, onYes, yesLabel = 'Ha, davom etish') {
    modal('Tasdiqlang', `<p style="margin:0;line-height:1.5">${esc(msg)}</p>`, () => { setTimeout(onYes, 0); }, yesLabel);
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
      content = `<div class="card empty-state">Sahifani ochib bo'lmadi: ${esc(e.message)}</div>`;
    }
    app.innerHTML = shell(u, page, content);
    $('[data-logout]').onclick = () => { sessionStorage.removeItem(SESSION_KEY); go('#/login'); render(); };
    afterRender(u, page, id, tab || 'live');
  }

  function shell(u, page, content) {
    const items = u.role === 'student'
      ? [['me', '📊', 'Mening natijalarim'], ['lessons', '🎓', 'Darslarim']]
      : [
          ['dashboard', '📈', 'Nazorat paneli'],
          ['classes', '🏫', u.role === 'admin' ? 'Sinf xonalar' : 'Sinf xonalarim'],
          ['students', '👥', "O'quvchilar"],
          ...(u.role === 'admin' ? [['staff', '🧑‍🏫', 'Xodimlar'], ['settings', '⚙️', 'Sozlamalar']] : []),
        ];
    const activeKey = page === 'class' ? 'classes' : page === 'student' ? 'students' : page;
    return `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand"><div class="brand-logo">ن</div><div><b>Nur Academy</b><small>Onlayn akademiya</small></div></div>
          <nav class="nav">${items.map(([k, ico, label]) => `<a href="#/${k}" class="${activeKey === k ? 'active' : ''}"><span class="ico">${ico}</span>${label}</a>`).join('')}</nav>
          <div class="me"><div><span class="role">${ROLE_LABEL[u.role]}</span><b>${esc(u.name)}</b></div><button data-logout>Chiqish</button></div>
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
          <div style="position:relative;z-index:1">
            <div class="arabic">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
            <h1>Nur Academy</h1>
            <p>Onlayn Islomiy akademiya: har bir guruhda 50–60 o'quvchi uchun jonli sinf xonalar, davomat, baholar va to'liq nazorat paneli.</p>
            <div class="course-pills">${COURSES.map((c) => `<span>${esc(c.name)}</span>`).join('')}</div>
          </div>
          <p class="small" style="position:relative;z-index:1">« Sizlarning eng yaxshilaringiz Qur'onni o'rgangan va o'rgatganlaringizdir »</p>
        </section>
        <section class="login-panel">
          <form class="login-card" id="login-form" novalidate>
            <h2>Panelga kirish</h2>
            <p class="muted" style="margin:0 0 22px">Login va parolingizni kiriting.</p>
            <label class="field"><span>Login</span><input class="input" name="login" autocomplete="username" required /></label>
            <label class="field"><span>Parol</span><input class="input" name="pass" type="password" autocomplete="current-password" required /></label>
            <div class="error hidden" id="login-err"></div>
            <button class="btn block" type="submit">Kirish</button>
            <div class="demo-box">
              <b>Demo hisoblar</b> — bosing, maydonlar to'ldiriladi:
              <div class="demo-btns">
                <button type="button" data-demo="admin|admin123"><b>Administrator</b><span>admin / admin123</span></button>
                <button type="button" data-demo="koordinator1|koord123"><b>Koordinator</b><span>koordinator1 / koord123</span></button>
                <button type="button" data-demo="ustoz1|ustoz123"><b>Ustoz</b><span>ustoz1 / ustoz123</span></button>
                <button type="button" data-demo="t001|1234"><b>O'quvchi</b><span>t001 / 1234</span></button>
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
        el.textContent = "Login yoki parol noto'g'ri.";
        el.classList.remove('hidden');
        return;
      }
      sessionStorage.setItem(SESSION_KEY, u.id);
      go(u.role === 'student' ? '#/me' : '#/dashboard');
    };
  }

  // ------------------------------------------------------------------
  // Nazorat paneli (dashboard)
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

    const scopeNote = u.role === 'admin' ? 'Butun akademiya bo\'yicha' : `Sizga biriktirilgan ${classes.length} ta sinf bo'yicha`;

    return `
      <div class="page-head">
        <div><h1>Nazorat paneli</h1><p>${scopeNote} · ${fmtDate(todayISO())}</p></div>
        ${canManage(u) ? '<a class="btn" href="#/classes">+ Sinf xona ochish</a>' : ''}
      </div>

      <div class="grid tiles">
        <div class="card tile"><div class="label">O'quvchilar</div><div class="value">${studentIds.size}</div><div class="hint">${classes.length} ta guruhda</div></div>
        <div class="card tile"><div class="label">Sinf xonalar bandligi</div><div class="value">${pct(totalCap ? (allPer.length / totalCap) * 100 : null)}</div><div class="hint">${allPer.length} / ${totalCap} o'rin</div></div>
        <div class="card tile"><div class="label">O'rtacha davomat</div><div class="value">${pct(attAll)}</div><div class="hint">Barcha darslar bo'yicha</div></div>
        <div class="card tile"><div class="label">O'rtacha ball</div><div class="value">${fmtScore(scoreAll)}</div><div class="hint">100 ballik tizimda</div></div>
        <div class="card tile"><div class="label">E'tibor talab qiladi</div><div class="value">${riskList.length}</div><div class="hint">Bugun ${todayCount} ta dars rejada</div></div>
      </div>

      <div class="grid two">
        <div class="card">
          <h3>Davomat dinamikasi</h3>
          <div class="sub">Oxirgi 12 dars, kurslar kesimida (%)</div>
          ${courseLegend()}
          <div class="line-chart" id="att-chart"></div>
        </div>
        <div class="card">
          <h3>Sinf xonalar to'lganligi</h3>
          <div class="sub">O'quvchilar soni / sig'im</div>
          ${courseLegend()}
          <div class="hbars">
            ${stats.map(({ c, s }) => `
              <div class="hbar" data-tip-class="${c.id}">
                <div class="name"><a href="#/class/${c.id}">${esc(c.name)}</a></div>
                <div class="track"><div class="fill" style="width:${Math.min(100, s.fill)}%;background:${courseOf(c.courseId).color}"></div></div>
                <div class="val">${s.enrolled}/${c.capacity}</div>
              </div>`).join('') || '<div class="empty-state">Sinf xonalar yo\'q</div>'}
          </div>
        </div>
      </div>

      <div class="card mt">
        <h3>Guruhlar kesimida nazorat</h3>
        <div class="sub">Qatorni bosib sinf xonaga o'ting</div>
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Sinf xona</th><th>Kurs</th><th>Ustoz</th><th>Koordinator</th><th class="r">O'quvchi</th><th class="r">Davomat</th><th class="r">O'rt. ball</th><th class="r">Darslar</th><th>Holat</th></tr></thead>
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
                  <td>${s.risk ? `<span class="chip ${s.risk > 10 ? 'critical' : 'warning'}">${s.risk > 10 ? '⛔' : '⚠'} ${s.risk} o'quvchi</span>` : statusChip('good')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card mt">
        <h3>E'tibor talab qiladigan o'quvchilar</h3>
        <div class="sub">Davomati 70% dan yoki o'rtacha bali 60 dan past. Jiddiy xavf: davomat &lt; 50% yoki ball &lt; 45.</div>
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>O'quvchi</th><th>Guruh</th><th class="r">Davomat</th><th class="r">O'rt. ball</th><th>Holat</th></tr></thead>
            <tbody>
              ${riskList.slice(0, 25).map((p) => {
                const s = userById(p.sid);
                const cl = classesOfStudent(p.sid).filter((c) => classes.includes(c)).map((c) => esc(c.name)).join(', ');
                return `<tr class="click" data-href="#/student/${p.sid}"><td><b>${esc(s?.name)}</b> <span class="small muted">${esc(s?.login)}</span></td><td class="small">${cl}</td><td class="r">${pct(p.att)}</td><td class="r">${fmtScore(p.sc)}</td><td>${statusChip(p.level)}</td></tr>`;
              }).join('') || '<tr><td colspan="5" class="empty-state">Hammasi yaxshi 👍</td></tr>'}
            </tbody>
          </table>
        </div>
        ${riskList.length > 25 ? `<p class="small muted">Yana ${riskList.length - 25} ta o'quvchi — to'liq ro'yxat <a href="#/students">O'quvchilar</a> bo'limida.</p>` : ''}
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

    if (!series.length) { host.innerHTML = '<div class="empty-state">Hali darslar o\'tilmagan</div>'; return; }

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
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kurslar bo'yicha davomat dinamikasi">
        ${ticks.map((t) => `<line class="grid-line" x1="${padL}" x2="${W - padR}" y1="${y(t)}" y2="${y(t)}"/><text class="axis-label" x="${padL - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
        ${Array.from({ length: N }, (_, i) => `<text class="axis-label" x="${x(i)}" y="${H - 6}" text-anchor="middle">${i + 1}</text>`).join('')}
        <line class="crosshair" id="xh" x1="0" x2="0" y1="${padT}" y2="${H - padB}" visibility="hidden"/>
        ${series.map((s) => `<path class="series" d="${path(s.values)}" stroke="${s.course.hex}"/>`).join('')}
        <g id="xh-dots"></g>
        <rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}" fill="transparent" id="hit"/>
      </svg>
      <div class="small muted" style="text-align:center;margin-top:4px">Dars tartib raqami</div>`;

    const svg = $('svg', host), hit = $('#hit', host), xh = $('#xh', host), dots = $('#xh-dots', host);
    hit.addEventListener('mousemove', (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(N - 1, Math.round(((loc.x - padL) / (W - padL - padR)) * (N - 1))));
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible');
      dots.innerHTML = series.filter((s) => s.values[i] != null).map((s) => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="5" fill="${s.course.hex}" stroke="#fff" stroke-width="2"/>`).join('');
      showTip(`<b>${i + 1}-dars</b>${series.map((s) => `<div class="row"><i class="dot" style="background:${s.course.hex}"></i>${esc(s.course.name)}: <b>${pct(s.values[i])}</b></div>`).join('')}`, e.clientX, e.clientY);
    });
    hit.addEventListener('mouseleave', () => { xh.setAttribute('visibility', 'hidden'); dots.innerHTML = ''; hideTip(); });
  }

  // ------------------------------------------------------------------
  // Sinf xonalar ro'yxati
  // ------------------------------------------------------------------
  function pageClasses(u) {
    const classes = visibleClasses(u);
    return `
      <div class="page-head">
        <div><h1>${u.role === 'admin' ? 'Sinf xonalar' : 'Sinf xonalarim'}</h1><p>Har bir sinf xona ${DEFAULT_CAPACITY} o'ringacha — jonli dars, davomat va baholar shu yerda.</p></div>
        ${canManage(u) ? '<button class="btn" data-new-class>+ Yangi sinf xona</button>' : ''}
      </div>
      <div class="toolbar">
        <select class="input" id="course-filter"><option value="">Barcha kurslar</option>${COURSES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      </div>
      <div class="class-grid" id="class-grid">
        ${classes.map((c) => classCard(c)).join('') || '<div class="card empty-state">Hozircha sinf xona yo\'q</div>'}
      </div>`;
  }
  function classCard(c) {
    const s = classStats(c);
    const course = courseOf(c.courseId);
    const nl = nextLesson(c);
    const fillColor = s.fill >= 100 ? 'var(--critical)' : course.color;
    return `
      <div class="card class-card" data-course="${c.courseId}" data-href="#/class/${c.id}" style="border-top-color:${course.color}">
        ${courseTag(c.courseId)}
        <h3>${esc(c.name)}</h3>
        <div class="meta">
          <div>🧑‍🏫 ${esc(userById(c.teacherId)?.name || '—')}</div>
          <div>🗓 ${scheduleText(c)}</div>
          <div>⏭ Keyingi dars: ${nl ? fmtDay(nl) + ' ' + c.time : '—'}</div>
        </div>
        <div class="cap">
          <div class="lbl"><span>Bandlik</span><b class="num">${s.enrolled} / ${c.capacity}${s.fill >= 100 ? ' · to\'lgan' : ''}</b></div>
          <div class="bar"><i style="width:${Math.min(100, s.fill)}%;background:${fillColor}"></i></div>
        </div>
        <div class="stats">
          <div><b>${pct(s.att)}</b><small>Davomat</small></div>
          <div><b>${fmtScore(s.score)}</b><small>O'rt. ball</small></div>
          <div><b>${s.risk}</b><small>Xavf ostida</small></div>
        </div>
      </div>`;
  }

  function classForm(c = {}) {
    const staff = (role) => DB.users.filter((x) => x.role === role);
    const days = c.days || [1, 3, 5];
    return `
      <label class="field"><span>Sinf xona nomi</span><input class="input" name="name" value="${esc(c.name || '')}" placeholder="Masalan: Arab tili — A1 (3-guruh)" required /></label>
      <div class="form-row">
        <label class="field"><span>Kurs</span><select class="input" name="courseId">${COURSES.map((x) => `<option value="${x.id}" ${c.courseId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Sig'imi (o'rin)</span><input class="input" type="number" name="capacity" min="1" max="${MAX_CAPACITY}" value="${c.capacity || DEFAULT_CAPACITY}" /></label>
      </div>
      <div class="form-row">
        <label class="field"><span>Ustoz</span><select class="input" name="teacherId">${staff('teacher').map((x) => `<option value="${x.id}" ${c.teacherId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Koordinator</span><select class="input" name="coordinatorId">${staff('coordinator').map((x) => `<option value="${x.id}" ${c.coordinatorId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      </div>
      <label class="field"><span>Dars kunlari</span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-weight:400">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label><input type="checkbox" name="day_${d}" ${days.includes(d) ? 'checked' : ''}/> ${DAY_SHORT[d]}</label>`).join('')}</div>
      </label>
      <div class="form-row">
        <label class="field"><span>Vaqti</span><input class="input" type="time" name="time" value="${esc(c.time || '19:00')}" /></label>
        <label class="field"><span>Onlayn dars havolasi</span><input class="input" name="link" value="${esc(c.link || '')}" placeholder="https://meet.google.com/..." /></label>
      </div>`;
  }
  function readClassForm(d, u) {
    const name = (d.name || '').trim();
    if (!name) return { err: 'Sinf xona nomini kiriting.' };
    const capacity = parseInt(d.capacity, 10);
    if (!(capacity >= 1 && capacity <= MAX_CAPACITY)) return { err: `Sig'im 1 dan ${MAX_CAPACITY} gacha bo'lishi kerak.` };
    const days = [0, 1, 2, 3, 4, 5, 6].filter((x) => d['day_' + x]);
    if (!days.length) return { err: 'Kamida bitta dars kunini tanlang.' };
    const link = (d.link || '').trim();
    if (link && !/^https?:\/\//i.test(link)) return { err: 'Havola http:// yoki https:// bilan boshlanishi kerak.' };
    return { val: { name, courseId: d.courseId, capacity, teacherId: d.teacherId, coordinatorId: u.role === 'coordinator' ? u.id : d.coordinatorId, days, time: d.time || '19:00', link } };
  }

  // ------------------------------------------------------------------
  // Bitta sinf xona
  // ------------------------------------------------------------------
  let liveDraft = null; // { classId, sessionId|null, date, topic, attendance }

  function pageClass(u, id, tab) {
    const c = classById(id);
    if (!c || !visibleClasses(u).includes(c)) return '<div class="card empty-state">Sinf xona topilmadi yoki sizga biriktirilmagan.</div>';
    const s = classStats(c);
    const tabs = [['live', '🎥 Jonli dars va davomat'], ['grades', '📝 Baholar'], ['students', "👥 O'quvchilar (" + s.enrolled + ')'], ['history', '🗂 Darslar tarixi']];
    let body = '';
    if (tab === 'live') body = tabLive(u, c);
    else if (tab === 'grades') body = tabGrades(u, c);
    else if (tab === 'students') body = tabClassStudents(u, c, s);
    else body = tabHistory(c);

    return `
      <div class="crumb"><a href="#/classes">Sinf xonalar</a> / ${esc(c.name)}</div>
      <div class="page-head">
        <div><h1>${esc(c.name)}</h1><p>${courseTag(c.courseId)}</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${c.link ? `<a class="btn gold" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Onlayn darsga kirish</a>` : ''}
          ${canManage(u) ? '<button class="btn ghost" data-edit-class>✎ Tahrirlash</button>' : ''}
        </div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="info-strip">
          <div><span>Ustoz</span>${esc(userById(c.teacherId)?.name || '—')}</div>
          <div><span>Koordinator</span>${esc(userById(c.coordinatorId)?.name || '—')}</div>
          <div><span>Jadval</span>${scheduleText(c)}</div>
          <div><span>Bandlik</span><b class="num">${s.enrolled} / ${c.capacity}</b> (${c.capacity - s.enrolled} bo'sh o'rin)</div>
          <div><span>Davomat</span><b>${pct(s.att)}</b></div>
          <div><span>O'rtacha ball</span><b>${fmtScore(s.score)}</b></div>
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
    const ST = { p: 'Keldi', l: 'Kechikdi', a: 'Kelmadi' };
    const seats = [];
    for (let i = 0; i < c.capacity; i++) {
      const s = students[i];
      if (!s) { seats.push(`<div class="seat empty">${i + 1}<br/>bo'sh</div>`); continue; }
      const st = d.attendance[s.id] || '';
      seats.push(`<div class="seat ${st}" data-seat="${s.id}" title="${esc(s.name)} — bosing: keldi → kechikdi → kelmadi">
        <div class="av">${esc(initials(s.name))}</div><div class="nm">${i + 1}. ${esc(s.name.split(' ')[0])}</div><div class="st">${st ? ST[st] : '—'}</div></div>`);
    }
    return `
      <div class="card">
        <h3>${d.sessionId ? 'Darsni tahrirlash' : 'Jonli dars — davomat olish'}</h3>
        <div class="sub">O'quvchi o'rnini bosing: <b>keldi → kechikdi → kelmadi</b>. ${c.capacity} o'rinli sinf xona.</div>
        <div class="live-head">
          <label class="field"><span>Sana</span><input class="input" type="date" id="live-date" value="${esc(d.date)}" /></label>
          <label class="field" style="flex:1;min-width:220px"><span>Mavzu</span><input class="input" id="live-topic" value="${esc(d.topic)}" placeholder="Masalan: ${esc(TOPICS[c.courseId][0])}" list="topic-list" /></label>
          <datalist id="topic-list">${TOPICS[c.courseId].map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
          <button class="btn ghost" data-all="p">✓ Hammasi keldi</button>
          <button class="btn ghost" data-all="a">✗ Hammasi kelmadi</button>
          <button class="btn" data-save-live>💾 Davomatni saqlash</button>
          ${d.sessionId ? '<button class="btn ghost" data-new-live>+ Yangi dars</button>' : ''}
        </div>
        <div class="live-counts">
          <span class="chip good">✓ Keldi: ${counts.p}</span>
          <span class="chip warning">⏱ Kechikdi: ${counts.l}</span>
          <span class="chip critical">✗ Kelmadi: ${counts.a}</span>
          <span class="chip neutral">Belgilanmagan: ${counts.none}</span>
        </div>
        ${students.length ? `<div class="seats">${seats.join('')}</div>` : '<div class="empty-state">Bu sinf xonada hali o\'quvchi yo\'q. «O\'quvchilar» bo\'limidan qo\'shing.</div>'}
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
            ${sel ? `<span class="small muted">${vals.length}/${students.length} baholangan · o'rtacha ${fmtScore(avg(vals.map((v) => (v / sel.max) * 100)))}</span>` : ''}
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn ghost" data-new-assess>+ Yangi baholash</button>
            ${sel ? '<button class="btn" data-save-grades>💾 Baholarni saqlash</button>' : ''}
          </div>
        </div>
        ${sel ? `
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>#</th><th>O'quvchi</th><th>Login</th><th class="r">Ball (max ${sel.max})</th><th class="r">Umumiy o'rtacha</th></tr></thead>
            <tbody>
              ${students.map((s, i) => `<tr><td class="num">${i + 1}</td><td>${esc(s.name)}</td><td class="muted">${esc(s.login)}</td>
                <td class="r"><input class="score" type="number" min="0" max="${sel.max}" data-score="${s.id}" value="${sel.scores[s.id] ?? ''}" /></td>
                <td class="r">${fmtScore(scoreAvg(s.id, c.id))}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<div class="empty-state">Hali baholash yaratilmagan.</div>'}
      </div>`;
  }

  function tabClassStudents(u, c, s) {
    const per = Object.fromEntries(s.per.map((p) => [p.sid, p]));
    return `
      <div class="card">
        <div class="toolbar" style="justify-content:space-between">
          <input class="input" id="cs-search" placeholder="Ism yoki login bo'yicha qidirish..." />
          ${canManage(u) ? `<div style="display:flex;gap:8px"><button class="btn ghost" data-enroll-existing>+ Mavjud o'quvchini qo'shish</button><button class="btn" data-enroll-new>+ Yangi o'quvchi</button></div>` : ''}
        </div>
        <div class="table-wrap">
          <table class="t" id="cs-table">
            <thead><tr><th>#</th><th>O'quvchi</th><th>Login</th><th class="r">Davomat</th><th class="r">O'rt. ball</th><th>Holat</th><th></th></tr></thead>
            <tbody>
              ${c.studentIds.map((sid, i) => {
                const st = userById(sid); const p = per[sid];
                if (!st) return '';
                return `<tr data-search="${esc((st.name + ' ' + st.login).toLowerCase())}"><td class="num">${i + 1}</td><td><a href="#/student/${sid}">${esc(st.name)}</a></td><td class="muted">${esc(st.login)}</td>
                  <td class="r">${pct(p.att)}</td><td class="r">${fmtScore(p.sc)}</td><td>${statusChip(p.level)}</td>
                  <td class="r">${canManage(u) ? `<button class="btn danger sm" data-unenroll="${sid}">Chiqarish</button>` : ''}</td></tr>`;
              }).join('') || '<tr><td colspan="7" class="empty-state">O\'quvchilar yo\'q</td></tr>'}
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
            <thead><tr><th>Sana</th><th>Mavzu</th><th class="r">Keldi</th><th class="r">Kechikdi</th><th class="r">Kelmadi</th><th class="r">Davomat</th><th></th></tr></thead>
            <tbody>
              ${sess.map((s) => {
                const v = Object.values(s.attendance);
                const p = v.filter((x) => x === 'p').length, l = v.filter((x) => x === 'l').length, a = v.filter((x) => x === 'a').length;
                return `<tr><td>${fmtDate(s.date)}</td><td>${esc(s.topic || '—')}</td><td class="r">${p}</td><td class="r">${l}</td><td class="r">${a}</td><td class="r"><b>${pct(v.length ? ((p + l) / v.length) * 100 : null)}</b></td>
                  <td class="r"><button class="btn ghost sm" data-edit-session="${s.id}">Tahrirlash</button></td></tr>`;
              }).join('') || '<tr><td colspan="7" class="empty-state">Hali dars o\'tilmagan</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function enrollCheck(c, n = 1) {
    if (c.studentIds.length + n > c.capacity) return `Sinf xona to'lgan (${c.studentIds.length}/${c.capacity}). Sig'imni oshiring yoki yangi guruh oching.`;
    return null;
  }
  function nextStudentLogin() {
    const nums = DB.users.filter((x) => x.role === 'student').map((x) => parseInt(String(x.login).replace(/\D/g, ''), 10)).filter((n) => !isNaN(n));
    return 't' + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
  }

  // ------------------------------------------------------------------
  // O'quvchilar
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
        <div><h1>O'quvchilar</h1><p>${rows.length} ta o'quvchi${u.role !== 'admin' ? ' — sizning guruhlaringizda' : ''}</p></div>
        ${u.role === 'admin' ? '<button class="btn" data-add-student>+ Yangi o\'quvchi</button>' : ''}
      </div>
      <div class="card">
        <div class="toolbar">
          <input class="input" id="st-search" placeholder="Ism yoki login..." />
          <select class="input" id="st-class"><option value="">Barcha guruhlar</option>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
          <select class="input" id="st-level"><option value="">Barcha holatlar</option><option value="critical">⛔ Jiddiy xavf</option><option value="warning">⚠ E'tibor kerak</option><option value="good">✓ Yaxshi</option></select>
          <span class="small muted" id="st-count"></span>
        </div>
        <div class="table-wrap">
          <table class="t" id="st-table">
            <thead><tr><th>O'quvchi</th><th>Login</th><th>Guruh(lar)</th><th class="r">Davomat</th><th class="r">O'rt. ball</th><th>Holat</th></tr></thead>
            <tbody>
              ${rows.map((r) => `<tr class="click" data-href="#/student/${r.s.id}" data-search="${esc((r.s.name + ' ' + r.s.login).toLowerCase())}" data-classes="${r.cls.map((c) => c.id).join(' ')}" data-level="${r.level}">
                <td><b>${esc(r.s.name)}</b></td><td class="muted">${esc(r.s.login)}</td>
                <td class="small">${r.cls.map((c) => esc(c.name)).join('<br/>') || '<span class="muted">Biriktirilmagan</span>'}</td>
                <td class="r">${pct(r.att)}</td><td class="r">${fmtScore(r.sc)}</td><td>${statusChip(r.level)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function pageStudentProfile(sid, self, viewer) {
    const s = userById(sid);
    if (!s || s.role !== 'student') return '<div class="card empty-state">O\'quvchi topilmadi.</div>';
    let classes = classesOfStudent(sid);
    if (viewer && viewer.role !== 'admin') {
      const vis = visibleClasses(viewer);
      classes = classes.filter((c) => vis.includes(c));
      if (!classes.length) return '<div class="card empty-state">Bu o\'quvchi sizning guruhlaringizda emas.</div>';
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
      const SYM = { p: '✓', l: 'K', a: '✗' };
      const LBL = { p: 'Keldi', l: 'Kechikdi', a: 'Kelmadi' };
      return `
        <div class="card mt" style="border-top:4px solid ${course.color}">
          ${courseTag(c.courseId)}
          <h3 style="font-size:18px;margin:6px 0 4px">${esc(c.name)}</h3>
          <div class="sub">🧑‍🏫 ${esc(userById(c.teacherId)?.name || '—')} · 🗓 ${scheduleText(c)}</div>
          <div class="grid tiles" style="margin-bottom:8px">
            <div class="tile" style="padding:0"><div class="label">Davomat</div><div class="value">${pct(a.rate)}</div><div class="hint">${a.p + a.l} / ${a.total} dars</div></div>
            <div class="tile" style="padding:0"><div class="label">O'rtacha ball</div><div class="value">${fmtScore(myAvg)}</div><div class="hint">guruh o'rtachasi ${fmtScore(classStats(c).score)}</div></div>
            <div class="tile" style="padding:0"><div class="label">Guruhdagi o'rni</div><div class="value">${rank ? rank : '—'}<span style="font-size:16px;color:var(--ink-2)"> / ${ranking.length}</span></div><div class="hint">ball bo'yicha</div></div>
          </div>
          <div class="grid half">
            <div>
              <h4 style="margin:8px 0 10px">Baholar</h4>
              <div class="score-list">
                ${assess.map((as) => {
                  const v = as.scores[sid];
                  const p = v != null && v !== '' ? (v / as.max) * 100 : null;
                  return `<div class="score-row" data-tip="${esc(as.title)} · ${fmtDate(as.date)} · ${p == null ? 'topshirilmagan' : v + ' / ' + as.max}">
                    <span>${esc(as.title)}</span>
                    <div class="track">${p != null ? `<div class="fill" style="width:${p}%;background:${course.color}"></div>` : ''}</div>
                    <span class="v">${p == null ? '<span class="muted">—</span>' : v}</span></div>`;
                }).join('') || '<div class="muted small">Hali baholar yo\'q</div>'}
              </div>
            </div>
            <div>
              <h4 style="margin:8px 0 10px">Davomat tarixi</h4>
              <div class="att-strip">${sess.map((x) => `<i class="${x.attendance[sid]}" data-tip="${fmtDate(x.date)} · ${esc(x.topic)} · ${LBL[x.attendance[sid]]}">${SYM[x.attendance[sid]]}</i>`).join('') || '<span class="muted small">Hali dars yo\'q</span>'}</div>
              <div class="legend small" style="margin-top:10px"><span>✓ Keldi</span><span>K Kechikdi</span><span>✗ Kelmadi</span></div>
            </div>
          </div>
          <div class="next-lesson">
            <div><b>Keyingi dars:</b> ${nl ? fmtDay(nl, true) + ', ' + c.time : '—'}</div>
            ${c.link ? `<a class="btn gold sm" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Darsga kirish</a>` : ''}
          </div>
        </div>`;
    }).join('');

    return `
      ${self ? '' : `<div class="crumb"><a href="#/students">O'quvchilar</a> / ${esc(s.name)}</div>`}
      <div class="page-head">
        <div><h1>${self ? 'Assalomu alaykum, ' + esc(s.name.split(' ')[0]) + '!' : esc(s.name)}</h1><p>${self ? 'Sizning natijalaringiz va darslaringiz' : 'Login: ' + esc(s.login)} · ${statusChip(level)}</p></div>
        ${!self && viewer && viewer.role === 'admin' ? `<button class="btn ghost" data-reset-pass="${s.id}">🔑 Parolni yangilash</button>` : ''}
      </div>
      <div class="grid tiles">
        <div class="card tile"><div class="label">Umumiy davomat</div><div class="value">${pct(att.rate)}</div><div class="hint">${att.p} keldi · ${att.l} kechikdi · ${att.a} kelmadi</div></div>
        <div class="card tile"><div class="label">Umumiy o'rtacha ball</div><div class="value">${fmtScore(sc)}</div><div class="hint">100 ballik tizimda</div></div>
        <div class="card tile"><div class="label">Kurslar</div><div class="value">${classes.length}</div><div class="hint">${classes.map((c) => esc(courseOf(c.courseId).name)).join(', ') || '—'}</div></div>
      </div>
      ${classBlocks || '<div class="card empty-state">Siz hali hech qaysi guruhga biriktirilmagansiz. Koordinatoringizga murojaat qiling.</div>'}`;
  }

  function pageStudentLessons(u) {
    const classes = classesOfStudent(u.id);
    const upcoming = classes.map((c) => ({ c, d: nextLesson(c) })).filter((x) => x.d).sort((a, b) => a.d - b.d);
    return `
      <div class="page-head"><div><h1>Darslarim</h1><p>Dars jadvali va onlayn sinf xonaga kirish</p></div></div>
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
            ${c.link ? `<a class="btn gold block mt" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">▶ Onlayn darsga kirish</a>` : ''}
          </div>`).join('') || '<div class="card empty-state">Darslar topilmadi.</div>'}
      </div>`;
  }

  // ------------------------------------------------------------------
  // Xodimlar & sozlamalar (faqat admin)
  // ------------------------------------------------------------------
  function pageStaff() {
    const staff = DB.users.filter((x) => x.role === 'coordinator' || x.role === 'teacher' || x.role === 'admin');
    return `
      <div class="page-head">
        <div><h1>Xodimlar</h1><p>Administratorlar, koordinatorlar va ustozlar</p></div>
        <button class="btn" data-add-staff>+ Yangi xodim</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="t">
            <thead><tr><th>Ism</th><th>Rol</th><th>Login</th><th>Biriktirilgan sinf xonalar</th><th class="r">O'quvchilar</th></tr></thead>
            <tbody>
              ${staff.map((x) => {
                const cls = x.role === 'admin' ? [] : visibleClasses(x);
                return `<tr><td><b>${esc(x.name)}</b></td><td>${ROLE_LABEL[x.role]}</td><td class="muted">${esc(x.login)}</td>
                  <td class="small">${x.role === 'admin' ? 'Barchasi' : cls.map((c) => `<a href="#/class/${c.id}">${esc(c.name)}</a>`).join('<br/>') || '<span class="muted">—</span>'}</td>
                  <td class="r">${x.role === 'admin' ? '—' : cls.reduce((a, c) => a + c.studentIds.length, 0)}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function pageSettings() {
    return `
      <div class="page-head"><div><h1>Sozlamalar</h1><p>Ma'lumotlar bazasi va eksport</p></div></div>
      <div class="grid half">
        <div class="card">
          <h3>Ma'lumotlarni eksport qilish</h3>
          <div class="sub">Barcha foydalanuvchilar, sinf xonalar, davomat va baholarni JSON fayl sifatida yuklab oling (zaxira nusxa).</div>
          <button class="btn" data-export>⬇ JSON yuklab olish</button>
          <button class="btn ghost" data-export-csv>⬇ O'quvchilar natijalari (CSV)</button>
        </div>
        <div class="card">
          <h3>Ma'lumotlarni import qilish</h3>
          <div class="sub">Avval eksport qilingan JSON faylni qayta yuklang.</div>
          <input type="file" accept="application/json" id="import-file" class="input" />
        </div>
        <div class="card">
          <h3>Demo ma'lumotlarni tiklash</h3>
          <div class="sub">Barcha o'zgarishlar o'chiriladi va boshlang'ich demo ma'lumotlar qayta yaratiladi.</div>
          <button class="btn danger" data-reset>↺ Demo holatga qaytarish</button>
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
    // Qatorni bosib o'tish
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
      el.addEventListener('mousemove', (e) => showTip(`<b>${esc(c.name)}</b><div>${esc(courseOf(c.courseId).name)}</div><div>O'quvchilar: <b>${s.enrolled}/${c.capacity}</b></div><div>Bo'sh o'rin: <b>${c.capacity - s.enrolled}</b></div><div>Davomat: <b>${pct(s.att)}</b></div>`, e.clientX, e.clientY));
      el.addEventListener('mouseleave', hideTip);
    });

    if (page === 'dashboard') drawAttendanceChart(visibleClasses(u));

    if (page === 'classes') {
      const f = $('#course-filter');
      f.onchange = () => $$('#class-grid .class-card').forEach((el) => el.classList.toggle('hidden', !!f.value && el.dataset.course !== f.value));
      const nb = $('[data-new-class]');
      if (nb) nb.onclick = () => modal('Yangi sinf xona ochish', classForm(u.role === 'coordinator' ? { coordinatorId: u.id } : {}), (d) => {
        const r = readClassForm(d, u);
        if (r.err) return r.err;
        const c = { id: uid('c'), ...r.val, studentIds: [] };
        DB.classrooms.push(c);
        save();
        toast('Sinf xona ochildi');
        go('#/class/' + c.id + '/students');
      }, 'Ochish');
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
        cnt.textContent = n + ' ta natija';
      };
      q.oninput = cl.onchange = lv.onchange = apply;
      apply();
      const add = $('[data-add-student]');
      if (add) add.onclick = () => studentModal(null);
    }

    if (page === 'student') {
      const rb = $('[data-reset-pass]');
      if (rb) rb.onclick = () => modal('Parolni yangilash', `<label class="field"><span>Yangi parol</span><input class="input" name="pass" minlength="4" required /></label>`, (d) => {
        if (!d.pass || d.pass.length < 4) return 'Parol kamida 4 belgidan iborat bo\'lsin.';
        userById(rb.dataset.resetPass).pass = d.pass;
        save(); toast('Parol yangilandi');
      });
    }

    if (page === 'staff') {
      $('[data-add-staff]').onclick = () => modal('Yangi xodim', `
        <label class="field"><span>F.I.Sh.</span><input class="input" name="name" required /></label>
        <div class="form-row">
          <label class="field"><span>Rol</span><select class="input" name="role"><option value="coordinator">Koordinator</option><option value="teacher">Ustoz</option><option value="admin">Administrator</option></select></label>
          <label class="field"><span>Login</span><input class="input" name="login" required /></label>
        </div>
        <label class="field"><span>Parol</span><input class="input" name="pass" required /></label>`, (d) => {
        if (!d.name.trim() || !d.login.trim() || !d.pass) return 'Barcha maydonlarni to\'ldiring.';
        if (DB.users.some((x) => x.login.toLowerCase() === d.login.trim().toLowerCase())) return 'Bu login band.';
        DB.users.push({ id: uid('u'), role: d.role, name: d.name.trim(), login: d.login.trim(), pass: d.pass });
        save(); toast('Xodim qo\'shildi'); render();
      });
    }

    if (page === 'settings') {
      $('[data-export]').onclick = () => download('nur-academy-' + todayISO() + '.json', JSON.stringify(DB, null, 2), 'application/json');
      $('[data-export-csv]').onclick = () => {
        const rows = [['Ism', 'Login', 'Guruh', 'Kurs', 'Davomat %', "O'rtacha ball"]];
        DB.classrooms.forEach((c) => c.studentIds.forEach((sid) => {
          const s = userById(sid); if (!s) return;
          const a = attendanceStats(sid, c.id).rate, sc = scoreAvg(sid, c.id);
          rows.push([s.name, s.login, c.name, courseOf(c.courseId).name, a == null ? '' : Math.round(a), sc == null ? '' : Math.round(sc)]);
        }));
        const csv = '﻿' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
        download('natijalar-' + todayISO() + '.csv', csv, 'text/csv');
      };
      $('#import-file').onchange = (e) => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then((t) => {
          try {
            const d = JSON.parse(t);
            if (!Array.isArray(d.users) || !Array.isArray(d.classrooms) || !Array.isArray(d.sessions) || !Array.isArray(d.assessments)) throw new Error('format');
            if (!d.users.some((x) => x.role === 'admin')) throw new Error('admin');
            DB = d; save(); toast('Ma\'lumotlar import qilindi'); render();
          } catch (err) { toast('Fayl formati noto\'g\'ri'); }
        });
      };
      $('[data-reset]').onclick = () => {
        ask('Barcha o\'zgarishlar o\'chiriladi va demo ma\'lumotlar qayta yaratiladi.', () => {
          DB = seedDB(); save(); liveDraft = null;
          sessionStorage.setItem(SESSION_KEY, 'u_admin');
          toast('Demo ma\'lumotlar tiklandi'); render();
        });
      };
    }
  }

  function studentModal(classForEnroll) {
    const login = nextStudentLogin();
    modal(classForEnroll ? 'Yangi o\'quvchi qo\'shish' : 'Yangi o\'quvchi', `
      <label class="field"><span>F.I.Sh.</span><input class="input" name="name" required /></label>
      <div class="form-row">
        <label class="field"><span>Login</span><input class="input" name="login" value="${login}" required /></label>
        <label class="field"><span>Parol</span><input class="input" name="pass" value="${String(Math.floor(1000 + Math.random() * 9000))}" required /></label>
      </div>
      ${classForEnroll ? '' : `<label class="field"><span>Guruhga biriktirish</span><select class="input" name="classId"><option value="">— keyinroq —</option>${DB.classrooms.map((c) => `<option value="${c.id}">${esc(c.name)} (${c.studentIds.length}/${c.capacity})</option>`).join('')}</select></label>`}
      <p class="small muted">Login va parolni o'quvchiga yetkazing — u o'z paneliga shu bilan kiradi.</p>`, (d) => {
      if (!d.name.trim() || !d.login.trim() || !d.pass) return 'Barcha maydonlarni to\'ldiring.';
      if (DB.users.some((x) => x.login.toLowerCase() === d.login.trim().toLowerCase())) return 'Bu login band.';
      const c = classForEnroll || (d.classId ? classById(d.classId) : null);
      if (c) { const e = enrollCheck(c); if (e) return e; }
      const s = { id: uid('u'), role: 'student', name: d.name.trim(), login: d.login.trim(), pass: d.pass };
      DB.users.push(s);
      if (c) c.studentIds.push(s.id);
      save(); toast(`O'quvchi qo'shildi: ${s.login} / ${s.pass}`); render();
    }, 'Qo\'shish');
  }

  function bindClass(u, c, tab) {
    if (!c || !visibleClasses(u).includes(c)) return;
    const eb = $('[data-edit-class]');
    if (eb) eb.onclick = () => {
      const form = modal('Sinf xonani tahrirlash', classForm(c) + (u.role === 'admin' ? '<button type="button" class="btn danger sm" data-del-class>🗑 Sinf xonani o\'chirish</button>' : ''), (d) => {
        const r = readClassForm(d, u);
        if (r.err) return r.err;
        if (r.val.capacity < c.studentIds.length) return `Sig'im hozirgi o'quvchilar sonidan (${c.studentIds.length}) kam bo'lmasin.`;
        Object.assign(c, r.val);
        save(); toast('Saqlandi'); render();
      });
      const del = $('[data-del-class]', form);
      if (del) del.onclick = () => {
        ask(`«${c.name}» sinf xonasi, uning davomati va baholari o'chiriladi.`, () => {
          DB.classrooms = DB.classrooms.filter((x) => x.id !== c.id);
          DB.sessions = DB.sessions.filter((x) => x.classId !== c.id);
          DB.assessments = DB.assessments.filter((x) => x.classId !== c.id);
          save(); toast('O\'chirildi'); go('#/classes');
        }, 'O\'chirish');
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
        if (!d.date) return toast('Sanani tanlang');
        const commit = () => {
        const attendance = {};
        c.studentIds.forEach((sid) => (attendance[sid] = d.attendance[sid] || 'a'));
        if (d.sessionId) {
          const s = DB.sessions.find((x) => x.id === d.sessionId);
          Object.assign(s, { date: d.date, topic: d.topic.trim(), attendance });
        } else {
          DB.sessions.push({ id: uid('ses'), classId: c.id, date: d.date, topic: d.topic.trim(), attendance });
        }
        save(); liveDraft = null; toast('Davomat saqlandi'); go('#/class/' + c.id + '/history');
        };
        if (missing) ask(`${missing} ta o'quvchi belgilanmagan — ular «kelmadi» deb saqlanadi.`, commit, 'Saqlash');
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
      $('[data-new-assess]').onclick = () => modal('Yangi baholash', `
        <label class="field"><span>Nomi</span><input class="input" name="title" placeholder="Masalan: 7-test" required /></label>
        <div class="form-row">
          <label class="field"><span>Turi</span><select class="input" name="type">${ASSESS_TYPES.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label>
          <label class="field"><span>Maksimal ball</span><input class="input" type="number" name="max" value="100" min="1" max="1000" /></label>
        </div>
        <label class="field"><span>Sana</span><input class="input" type="date" name="date" value="${todayISO()}" /></label>`, (d) => {
        const max = parseInt(d.max, 10);
        if (!d.title.trim()) return 'Nomini kiriting.';
        if (!(max >= 1)) return 'Maksimal ball noto\'g\'ri.';
        const a = { id: uid('as'), classId: c.id, title: d.title.trim(), type: d.type, max, date: d.date || todayISO(), scores: {} };
        DB.assessments.push(a);
        tabGrades.selected = a.id;
        save(); toast('Baholash yaratildi — ballarni kiriting'); render();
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
        if (bad) return toast(`${bad} ta ball noto'g'ri (0–${a.max} oralig'ida bo'lsin)`);
        save(); toast('Baholar saqlandi'); render();
      };
    }

    if (tab === 'students') {
      const q = $('#cs-search');
      q.oninput = () => $$('#cs-table tbody tr[data-search]').forEach((tr) => tr.classList.toggle('hidden', !tr.dataset.search.includes(q.value.toLowerCase())));
      $$('[data-unenroll]').forEach((b) => (b.onclick = () => {
        const s = userById(b.dataset.unenroll);
        ask(`${s.name} ushbu guruhdan chiqarilsinmi? Tarixiy davomat va baholar saqlanib qoladi.`, () => {
          c.studentIds = c.studentIds.filter((x) => x !== s.id);
          save(); toast('Guruhdan chiqarildi'); render();
        }, 'Chiqarish');
      }));
      const ne = $('[data-enroll-new]');
      if (ne) ne.onclick = () => { const e = enrollCheck(c); if (e) return toast(e); studentModal(c); };
      const ex = $('[data-enroll-existing]');
      if (ex) ex.onclick = () => {
        const e = enrollCheck(c); if (e) return toast(e);
        const avail = DB.users.filter((x) => x.role === 'student' && !c.studentIds.includes(x.id)).sort((a, b) => a.name.localeCompare(b.name));
        modal('Mavjud o\'quvchini qo\'shish', `
          <p class="small muted">Bo'sh o'rinlar: ${c.capacity - c.studentIds.length}. Bir nechtasini tanlash uchun Ctrl/Cmd tugmasini bosib turing.</p>
          <input class="input" id="enroll-q" placeholder="Qidirish..." style="margin-bottom:8px" />
          <select class="input" name="ids" multiple size="12" id="enroll-list">${avail.map((x) => `<option value="${x.id}">${esc(x.name)} — ${esc(x.login)}${classesOfStudent(x.id).length ? '' : ' (guruhsiz)'}</option>`).join('')}</select>`, (d, form) => {
          const ids = Array.from(form.querySelector('#enroll-list').selectedOptions).map((o) => o.value);
          if (!ids.length) return 'Kamida bitta o\'quvchini tanlang.';
          const err = enrollCheck(c, ids.length); if (err) return err;
          c.studentIds.push(...ids);
          save(); toast(ids.length + ' ta o\'quvchi qo\'shildi'); render();
        }, 'Qo\'shish');
        const q2 = $('#enroll-q');
        q2.oninput = () => $$('#enroll-list option').forEach((o) => (o.hidden = !o.textContent.toLowerCase().includes(q2.value.toLowerCase())));
      };
    }
  }

  render();
})();
