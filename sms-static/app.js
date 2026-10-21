"use strict";
const NAV = [
  ['ទូទៅ • General', [
    ['dashboard.html', 'ផ្ទាំងគ្រប់គ្រង • Dashboard', 'indigo'],
    ['school.html', 'ព័ត៌មានសាលា • School info', 'violet']]],
  ['សិស្ស & បុគ្គលិក • People', [
    ['students.html', 'សិស្ស • Students', 'sky'],
    ['classes.html', 'ថ្នាក់ & បន្ទប់ • Classes & Rooms', 'teal'],
    ['teachers.html', 'គ្រូបង្រៀន • Teachers', 'amber']]],
  ['ការសិក្សា • Academics', [
    ['attendance.html', 'វត្តមាន • Attendance', 'green'],
    ['grades.html', 'ពិន្ទុ • Scores', 'rose'],
    ['events.html', 'ព្រឹត្តិការណ៍ & ប្រតិទិន • Events & Calendar', 'amber'],
    ['years.html', 'ឆ្នាំសិក្សា & ឡើងថ្នាក់ • Academic year', 'violet']]],
  ['ហិរញ្ញវត្ថុ • Finance', [
    ['fees.html', 'បង់ថ្លៃសិក្សា • Tuition fees', 'green']]],
  ['ឯកសារ • Documents', [
    ['idcards.html', 'ប័ណ្ណសម្គាល់ខ្លួន • ID cards', 'sky'],
    ['certificates.html', 'ប័ណ្ណសរសើរ • Certificates', 'rose'],
    ['letters.html', 'លិខិតរដ្ឋបាល • Letters', 'teal']]],
  ['ប្រព័ន្ធ • System', [
    ['developer.html', 'អ្នកអភិវឌ្ឍន៍ • Developer', 'slate']]]
];
const DEMO = { email: 'admin@sms.test', password: 'Password123!', name: 'Super Admin' };

const SEED = {
  rooms: [
    { id: 'r101', name: 'Room 101', building: 'Building A', capacity: 40 },
    { id: 'r102', name: 'Room 102', building: 'Building A', capacity: 40 },
    { id: 'r201', name: 'Room 201', building: 'Building B', capacity: 35 }
  ],
  classes: [
    { id: 'c7a', name: 'Grade 7A', grade: '7', roomId: 'r101', teacherId: 't1' },
    { id: 'c7b', name: 'Grade 7B', grade: '7', roomId: 'r102', teacherId: 't2' },
    { id: 'c8a', name: 'Grade 8A', grade: '8', roomId: 'r201', teacherId: '' }
  ],
  teachers: [
    { id: 't1', name: 'Mr. Kim Sambath', subject: 'Math', phone: '012 111 222', email: '', classIds: ['c7a', 'c8a'] },
    { id: 't2', name: 'Ms. Lim Sokha', subject: 'Khmer', phone: '012 333 444', email: '', classIds: ['c7a', 'c7b'] }
  ],
  students: [
    { id: 's1', name: 'Sok Dara', gender: 'M', classId: 'c7a' },
    { id: 's2', name: 'Chan Sreyneang', gender: 'F', classId: 'c7a' },
    { id: 's3', name: 'Vann Pisey', gender: 'M', classId: 'c7b' },
    { id: 's4', name: 'Keo Malis', gender: 'F', classId: 'c8a' }
  ],
  grades: [],
  att: {},
  events: [],
  years: [{ id: 'y1', name: '2026-2027', start: '2026-11-01', end: '2027-08-31', current: 'yes' }],
  payments: [],
  letters: [],
  photos: {},
  assets: {},
  programs: [
    { id: 'p1', name: 'Core curriculum', level: 'Lower Secondary', description: 'Khmer, Math, Science and Social Studies.' },
    { id: 'p2', name: 'English program', level: 'Language', description: 'English classes for all levels.' }
  ],
  leaders: [
    { id: 'l1', name: '[Principal name]', position: 'នាយកសាលា • Principal', email: '', phone: '' },
    { id: 'l2', name: '[Deputy principal name]', position: 'នាយករង • Deputy Principal', email: '', phone: '' }
  ],
  school: { nameKm: 'សាលាគំរូ', nameEn: 'Demo School', motto: '', founded: '', type: 'public', address: '', email: '', phone: '', website: '', hours: '', vision: '', mission: '', history: '', facilities: '', logo: '' }
};

/* ---------- storage + small helpers ---------- */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function load(name) {
  try { const raw = localStorage.getItem('sms2_' + name); if (raw) return JSON.parse(raw); } catch (e) {}
  return JSON.parse(JSON.stringify(SEED[name]));
}
function save(name, value) {
  try { localStorage.setItem('sms2_' + name, JSON.stringify(value)); return true; }
  catch (e) { alert(t('រក្សាទុកមិនបាន • Could not save (storage is full or blocked)')); return false; }
}
function getLang() { try { return localStorage.getItem('sms_lang') || 'km'; } catch (e) { return 'km'; } }
function t(s) { const p = s.split(' • '); return (p[getLang() === 'en' ? 1 : 0] || p[0]).trim(); }
function byId(list, id) { return list.find(x => x.id === id); }
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach(k => { if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k))); });
  return e;
}
function cell(text) { return h('td', null, text); }
function chip(text) {
  let n = 0; for (const c of String(text)) n += c.charCodeAt(0);
  return h('span', { class: 'chip c' + (n % 6) }, text);
}
function letter(score) { return score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : score >= 50 ? 'E' : 'F'; }
function gradeChip(score) { const l = letter(score); return h('span', { class: 'chip ' + (l <= 'B' ? 'c2' : l === 'C' || l === 'D' ? 'c3' : 'c4') }, l); }
function actionsTd(onEdit, onDel) {
  return h('td', { class: 'acts' },
    h('button', { class: 'btn sm sky', type: 'button', onclick: onEdit }, 'កែប្រែ • Edit'),
    h('button', { class: 'btn sm rose', type: 'button', onclick: onDel }, 'លុប • Delete'));
}
function classOptions() {
  const rooms = load('rooms');
  return load('classes').map(c => { const r = byId(rooms, c.roomId); return [c.id, c.name + ' — Grade ' + c.grade + (r ? ' — ' + r.name : '')]; });
}
function studentInfo(s, classes, rooms) {
  const c = byId(classes, s.classId), r = c ? byId(rooms, c.roomId) : null;
  return { cls: c ? c.name : '-', grade: c ? c.grade : '-', room: r ? r.name : '-' };
}

/* ---------- login / session / sidebar ---------- */
function requireLogin() { if (!sessionStorage.getItem('sms_user')) location.href = 'index.html'; }
function buildSidebar(active) {
  requireLogin();
  const side = document.getElementById('side');
  side.append(h('div', { class: 'brand' }, 'SMS'));
  NAV.forEach(([heading, items]) => {
    side.append(h('div', { class: 'group' }, heading));
    items.forEach(([href, label, color]) => side.append(h('a', { href, class: href === active ? 'active' : null }, h('span', { class: 'dot ' + color }), label)));
  });
  document.getElementById('signout').addEventListener('click', () => { sessionStorage.removeItem('sms_user'); location.href = 'index.html'; });
  const who = document.getElementById('who');
  who.textContent = sessionStorage.getItem('sms_user') || '';
  const menu = h('button', { class: 'btn ghost sm menu', type: 'button', 'aria-label': 'Menu', 'aria-expanded': 'false' }, '☰');
  const wrap = h('div', { class: 'topl' }, menu);
  who.replaceWith(wrap); wrap.append(who);
  const scrim = h('div', { class: 'scrim' });
  document.body.append(scrim);
  const setNav = (open) => { document.body.classList.toggle('nav-open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1100) setNav(false); });
}
function labelTables() {
  document.querySelectorAll('table').forEach(tb => {
    const heads = [...tb.querySelectorAll('thead th')].map(x => x.textContent.trim());
    tb.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (td.tagName === 'TD') td.setAttribute('data-label', heads[i] || ''); }));
  });
}
function initLogin() {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (document.getElementById('email').value.trim() === DEMO.email && document.getElementById('password').value === DEMO.password) {
      sessionStorage.setItem('sms_user', DEMO.name);
      location.href = 'dashboard.html';
    } else document.getElementById('err').hidden = false;
  });
}

/* ---------- reusable edit form (pop-up) ---------- */
function openForm(title, fields, values, onSave) {
  const opener = document.activeElement;
  const err = h('div', { class: 'err', hidden: true });
  const getters = {};
  const form = h('form', { class: 'mform', novalidate: true }, h('h2', { style: 'margin-top:0' }, title), err);
  fields.forEach(f => {
    const id = 'f_' + f.key, v = values[f.key];
    const opts = typeof f.options === 'function' ? f.options() : (f.options || []);
    let input;
    if (f.type === 'select') {
      input = h('select', { id }, h('option', { value: '' }, '— ជ្រើសរើស • Choose —'), opts.map(([val, l]) => h('option', { value: val }, l)));
      input.value = v || ''; getters[f.key] = () => input.value;
    } else if (f.type === 'textarea') {
      input = h('textarea', { id, rows: f.rows || 3 }); input.value = v || ''; getters[f.key] = () => input.value.trim();
    } else if (f.type === 'checks') {
      const boxes = opts.map(([val, l]) => { const cb = h('input', { type: 'checkbox', value: val }); cb.checked = (v || []).includes(val); return [cb, l]; });
      input = h('div', { class: 'checks', id }, boxes.map(([cb, l]) => h('label', { class: 'check' }, cb, l)), opts.length ? null : h('span', { class: 'muted' }, 'មិនទាន់មានទិន្នន័យ • Nothing to choose yet'));
      getters[f.key] = () => boxes.filter(([cb]) => cb.checked).map(([cb]) => cb.value);
    } else {
      input = h('input', { id, type: f.type || 'text', min: f.min, max: f.max, step: f.step, list: f.suggest ? id + '_l' : null });
      input.value = v === undefined || v === null ? '' : v; getters[f.key] = () => input.value.trim();
    }
    form.append(h('label', { for: id }, f.label + (f.required ? ' *' : '')), input);
    if (f.suggest) form.append(h('datalist', { id: id + '_l' }, f.suggest.map(x => h('option', { value: x }))));
  });
  const overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' }, form);
  function close() { overlay.remove(); document.removeEventListener('keydown', onKey); if (opener && opener.focus) opener.focus(); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function fail(msg) { err.textContent = msg; err.hidden = false; }
  form.append(h('div', { class: 'btns' },
    h('button', { class: 'btn ghost', type: 'button', onclick: close }, 'បោះបង់ • Cancel'),
    h('button', { class: 'btn', type: 'submit' }, 'រក្សាទុក • Save')));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {};
    for (const f of fields) {
      let val = getters[f.key]();
      if (f.required && (val === '' || (Array.isArray(val) && !val.length))) return fail(t('សូមបំពេញព័ត៌មានដែលចាំបាច់ • Please fill in the required fields'));
      if (f.type === 'number' && val !== '') {
        val = Number(val);
        if (isNaN(val) || (f.min !== undefined && val < f.min) || (f.max !== undefined && val > f.max)) return fail(t('លេខមិនត្រឹមត្រូវ • That number is not valid'));
      }
      data[f.key] = val;
    }
    const msg = onSave(data);
    if (typeof msg === 'string') return fail(msg);
    close();
  });
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
  const first = form.querySelector('input,select,textarea'); if (first) first.focus();
}
function addEdit(name, fields, item, done, defaults, prep) {
  openForm(item ? 'កែប្រែ • Edit' : 'បន្ថែម • Add', fields, item || defaults || {}, (data) => {
    if (prep) prep(data, !item);
    const list = load(name);
    if (item) Object.assign(byId(list, item.id), data); else list.push({ id: uid(), ...data });
    save(name, list); done();
  });
}
function cleanup(kind, id) {
  if (kind === 'student') save('grades', load('grades').filter(g => g.studentId !== id));
  if (kind === 'class') {
    save('students', load('students').map(s => s.classId === id ? { ...s, classId: '' } : s));
    save('teachers', load('teachers').map(x => ({ ...x, classIds: (x.classIds || []).filter(c => c !== id) })));
  }
  if (kind === 'room') save('classes', load('classes').map(c => c.roomId === id ? { ...c, roomId: '' } : c));
  if (kind === 'teacher') save('classes', load('classes').map(c => c.teacherId === id ? { ...c, teacherId: '' } : c));
}
function removeItem(name, kind, id, done) {
  if (!confirm(t('លុបមែនទេ? • Delete this item?'))) return;
  save(name, load(name).filter(x => x.id !== id)); cleanup(kind, id); done();
}

/* ---------- students ---------- */
function studentForm(item, done) {
  addEdit('students', [
    { key: 'name', label: 'ឈ្មោះ • Name', required: true },
    { key: 'gender', label: 'ភេទ • Gender', type: 'select', required: true, options: [['M', 'ប្រុស • Male'], ['F', 'ស្រី • Female']] },
    { key: 'classId', label: 'ថ្នាក់ • Class (grade and room come from the class)', type: 'select', options: classOptions },
    { key: 'code', label: 'លេខសម្គាល់ • Student ID' },
    { key: 'dob', label: 'ថ្ងៃខែឆ្នាំកំណើត • Date of birth', type: 'date' },
    { key: 'phone', label: 'ទូរស័ព្ទ • Phone', type: 'tel' },
    { key: 'address', label: 'អាសយដ្ឋាន • Address' }
  ], item, done);
}
function initStudents() {
  buildSidebar('students.html');
  wireImport(['importBtn', 'importFile', 'templateBtn'], STUDENT_COLS, processStudents, 'នាំចូលសិស្ស • Import students', () => render(), { name: 'students-template.xlsx', headers: ['Name', 'Gender', 'Class'], sample: ['Sok Dara', 'M', 'Grade 7A'] });
  const tbody = document.getElementById('rows'), q = document.getElementById('q'), fc = document.getElementById('fClass');
  const rowsData = () => { const cl = load('classes'), rm = load('rooms'); return load('students').map(s => ({ s, ...studentInfo(s, cl, rm) })); };
  wireTools('students.csv', () => [['Name', 'Gender', 'Class', 'Grade', 'Room'], ...rowsData().map(r => [r.s.name, r.s.gender, r.cls, r.grade, r.room])]);
  function render() {
    const cur = fc.value;
    fc.replaceChildren(h('option', { value: '' }, 'គ្រប់ថ្នាក់ • All classes'), ...load('classes').map(c => h('option', { value: c.id }, c.name)));
    fc.value = cur;
    const text = q.value.trim().toLowerCase();
    tbody.replaceChildren();
    rowsData().forEach(({ s, cls, grade, room }) => {
      if (fc.value && s.classId !== fc.value) return;
      if (text && !s.name.toLowerCase().includes(text)) return;
      tbody.append(h('tr', null,
        h('td', null, h('a', { href: 'student.html?id=' + encodeURIComponent(s.id) }, s.name)),
        cell(s.gender === 'F' ? 'ស្រី • F' : 'ប្រុស • M'), h('td', null, cls === '-' ? '-' : chip(cls)), cell(grade), cell(room),
        actionsTd(() => studentForm(s, render), () => removeItem('students', 'student', s.id, render))));
    });
  }
  document.getElementById('addBtn').addEventListener('click', () => studentForm(null, render));
  q.addEventListener('input', render); fc.addEventListener('change', render);
  render();
}
function initStudent() {
  buildSidebar('students.html');
  const id = new URLSearchParams(location.search).get('id');
  function render() {
    const s = byId(load('students'), id);
    const box = document.getElementById('detail');
    if (!s) { box.replaceChildren(h('div', { class: 'card' }, 'រកមិនឃើញសិស្ស • Student not found')); return; }
    const info = studentInfo(s, load('classes'), load('rooms'));
    let p = 0, l = 0, a = 0;
    Object.values(load('att')).forEach(day => { const v = day[s.id]; if (v === 'present') p++; else if (v === 'late') l++; else if (v === 'absent') a++; });
    const grades = load('grades').filter(g => g.studentId === s.id);
    const avg = grades.length ? (grades.reduce((x, g) => x + g.score, 0) / grades.length).toFixed(1) : '-';
    box.replaceChildren(
      h('div', { class: 'card head' }, h('div', null, h('h1', { style: 'margin:0' }, s.name),
        h('div', { class: 'muted' }, h('span', null, s.gender === 'F' ? 'ស្រី • Female' : 'ប្រុស • Male'), ' — ' + info.cls + ' — Grade ' + info.grade + ' — ' + info.room)),
        h('button', { class: 'btn sky', type: 'button', onclick: () => studentForm(s, render) }, 'កែប្រែ • Edit')),
      h('div', { class: 'stats' },
        statCard(p, 'មានវត្តមាន • Present', 'green'), statCard(l, 'យឺត • Late', 'amber'), statCard(a, 'អវត្តមាន • Absent', 'rose'), statCard(avg, 'មធ្យមភាគ • Average', 'indigo')),
      h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'ពិន្ទុ • Grades'),
        h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'មុខវិជ្ជា • Subject'), h('th', null, 'ពិន្ទុ • Score'), h('th', null, 'និទ្ទេស • Grade'))),
          h('tbody', null, grades.map(g => h('tr', null, cell(g.subject), cell(String(g.score)), h('td', null, gradeChip(g.score)))))))));
  }
  render();
}
function statCard(value, label, color) { return h('div', { class: 'card stat ' + color }, h('b', null, String(value)), h('span', null, label)); }

/* ---------- classes + rooms ---------- */
function initClasses() {
  buildSidebar('classes.html');
  wireImport(['impC', 'fileC', 'tplC'], CLASS_COLS, processClasses, 'នាំចូលថ្នាក់ • Import classes', () => render(), { name: 'classes-template.xlsx', headers: ['Class name', 'Grade', 'Room', 'Homeroom teacher'], sample: ['Grade 7A', '7', 'Room 101', 'Mr. Kim Sambath'] });
  wireImport(['impR', 'fileR', 'tplR'], ROOM_COLS, processRooms, 'នាំចូលបន្ទប់ • Import rooms', () => render(), { name: 'rooms-template.xlsx', headers: ['Room name', 'Building', 'Capacity'], sample: ['Room 101', 'Building A', '40'] });
  document.getElementById('expC').addEventListener('click', () => { const rm = load('rooms'), tc = load('teachers'); downloadXLSX('classes.xlsx', 'Classes', [['Class name', 'Grade', 'Room', 'Homeroom teacher'], ...load('classes').map(c => { const r = byId(rm, c.roomId), x = byId(tc, c.teacherId); return [c.name, c.grade, r ? r.name : '', x ? x.name : '']; })]); });
  document.getElementById('expR').addEventListener('click', () => downloadXLSX('rooms.xlsx', 'Rooms', [['Room name', 'Building', 'Capacity'], ...load('rooms').map(r => [r.name, r.building || '', r.capacity === undefined ? '' : r.capacity])]));
  const GRADES = Array.from({ length: 12 }, (_, i) => [String(i + 1), String(i + 1)]);
  const classFields = [
    { key: 'name', label: 'ឈ្មោះថ្នាក់ • Class name', required: true },
    { key: 'grade', label: 'កម្រិត • Grade level', type: 'select', required: true, options: GRADES },
    { key: 'roomId', label: 'បន្ទប់ • Room', type: 'select', options: () => load('rooms').map(r => [r.id, r.name]) },
    { key: 'teacherId', label: 'គ្រូទទួលបន្ទុក • Homeroom teacher', type: 'select', options: () => load('teachers').map(x => [x.id, x.name]) }
  ];
  const roomFields = [
    { key: 'name', label: 'ឈ្មោះបន្ទប់ • Room name', required: true },
    { key: 'building', label: 'អគារ • Building' },
    { key: 'capacity', label: 'ចំណុះ • Capacity', type: 'number', min: 1, max: 500 }
  ];
  function render() {
    const rooms = load('rooms'), classes = load('classes'), teachers = load('teachers'), students = load('students');
    const cb = document.getElementById('rowsC'), rb = document.getElementById('rowsR');
    cb.replaceChildren(); rb.replaceChildren();
    classes.forEach(c => {
      const r = byId(rooms, c.roomId), tc = byId(teachers, c.teacherId);
      cb.append(h('tr', null, h('td', null, chip(c.name)), cell(c.grade), cell(r ? r.name : '-'), cell(tc ? tc.name : '-'),
        cell(String(students.filter(s => s.classId === c.id).length)),
        actionsTd(() => addEdit('classes', classFields, c, render), () => removeItem('classes', 'class', c.id, render))));
    });
    rooms.forEach(r => {
      const used = classes.filter(c => c.roomId === r.id);
      rb.append(h('tr', null, cell(r.name), cell(r.building || '-'), cell(r.capacity === undefined || r.capacity === '' ? '-' : String(r.capacity)),
        h('td', null, used.length ? used.map(c => chip(c.name)) : '-'),
        actionsTd(() => addEdit('rooms', roomFields, r, render), () => removeItem('rooms', 'room', r.id, render))));
    });
  }
  document.getElementById('addClass').addEventListener('click', () => addEdit('classes', classFields, null, render));
  document.getElementById('addRoom').addEventListener('click', () => addEdit('rooms', roomFields, null, render));
  render();
}

/* ---------- teachers ---------- */
function initTeachers() {
  buildSidebar('teachers.html');
  wireImport(['importBtn', 'importFile', 'templateBtn'], TEACHER_COLS, processTeachers, 'នាំចូលគ្រូ • Import teachers', () => render(), { name: 'teachers-template.xlsx', headers: ['Name', 'Subject', 'Phone', 'Email', 'Classes'], sample: ['Mr. Kim Sambath', 'Math', '012 111 222', '', 'Grade 7A; Grade 8A'] });
  wireTools('teachers.xlsx', () => { const cl = load('classes'); return [['Name', 'Subject', 'Phone', 'Email', 'Classes'], ...load('teachers').map(x => [x.name, x.subject, x.phone || '', x.email || '', (x.classIds || []).map(id => byId(cl, id)).filter(Boolean).map(c => c.name).join('; ')])]; });
  const fields = [
    { key: 'name', label: 'ឈ្មោះ • Name', required: true },
    { key: 'subject', label: 'មុខវិជ្ជា • Subject', required: true },
    { key: 'classIds', label: 'ថ្នាក់ដែលបង្រៀន • Classes they teach', type: 'checks', options: () => load('classes').map(c => [c.id, c.name]) },
    { key: 'phone', label: 'ទូរស័ព្ទ • Phone', type: 'tel' },
    { key: 'email', label: 'អ៊ីមែល • Email', type: 'email' }
  ];
  const tbody = document.getElementById('rows');
  function render() {
    const classes = load('classes');
    tbody.replaceChildren();
    load('teachers').forEach(x => {
      const names = (x.classIds || []).map(id => byId(classes, id)).filter(Boolean).map(c => c.name);
      tbody.append(h('tr', null, cell(x.name), cell(x.subject), h('td', null, names.length ? names.map(chip) : '-'), cell(x.phone || '-'), cell(x.email || '-'),
        actionsTd(() => addEdit('teachers', fields, x, render), () => removeItem('teachers', 'teacher', x.id, render))));
    });
  }
  document.getElementById('addBtn').addEventListener('click', () => addEdit('teachers', fields, null, render));
  render();
}

/* ---------- attendance (change statuses, then Save) ---------- */
function initAttendance() {
  buildSidebar('attendance.html');
  const dateInput = document.getElementById('date'), fc = document.getElementById('fClass'), tbody = document.getElementById('rows'), saved = document.getElementById('saved');
  dateInput.value = new Date().toISOString().slice(0, 10);
  const STATUS = [['present', 'មានវត្តមាន • Present'], ['late', 'យឺត • Late'], ['absent', 'អវត្តមាន • Absent']];
  const state = [];
  wireTools('attendance.csv', () => [['Date', 'Name', 'Class', 'Status'], ...state.map(r => [dateInput.value, r.name, r.cls, r.sel.value])]);
  function summary() {
    const n = { present: 0, late: 0, absent: 0 };
    state.forEach(r => n[r.sel.value]++);
    document.getElementById('cPresent').textContent = n.present;
    document.getElementById('cLate').textContent = n.late;
    document.getElementById('cAbsent').textContent = n.absent;
  }
  function render() {
    const classes = load('classes'), cur = fc.value;
    fc.replaceChildren(h('option', { value: '' }, 'គ្រប់ថ្នាក់ • All classes'), ...classes.map(c => h('option', { value: c.id }, c.name)));
    fc.value = cur;
    const day = load('att')[dateInput.value] || {};
    tbody.replaceChildren(); state.length = 0;
    load('students').filter(s => !fc.value || s.classId === fc.value).forEach(s => {
      const sel = h('select', null, STATUS.map(([v, l]) => h('option', { value: v }, l)));
      sel.value = day[s.id] || 'present';
      sel.addEventListener('change', () => { summary(); saved.hidden = true; });
      const c = byId(classes, s.classId);
      tbody.append(h('tr', null, cell(s.name), cell(c ? c.name : '-'), h('td', null, sel)));
      state.push({ id: s.id, name: s.name, cls: c ? c.name : '-', sel });
    });
    summary(); saved.hidden = true;
  }
  document.getElementById('saveBtn').addEventListener('click', () => {
    const all = load('att'); all[dateInput.value] = all[dateInput.value] || {};
    state.forEach(r => { all[dateInput.value][r.id] = r.sel.value; });
    if (save('att', all)) saved.hidden = false;
  });
  document.getElementById('allPresent').addEventListener('click', () => { state.forEach(r => { r.sel.value = 'present'; }); summary(); saved.hidden = true; });
  dateInput.addEventListener('change', render); fc.addEventListener('change', render);
  render();
}

/* ---------- school information ---------- */
const SCHOOL_TYPES = [['public', 'សាធារណៈ • Public'], ['private', 'ឯកជន • Private'], ['community', 'សហគមន៍ • Community']];
function logoEl(sc) { return sc.logo ? h('img', { class: 'logo', src: sc.logo, alt: 'School logo' }) : h('div', { class: 'logo' }, (sc.nameEn || sc.nameKm || 'S').charAt(0)); }
function readLogo(file, cb) {
  if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { alert(t('សូមជ្រើសរូបភាពតូចជាង 5MB • Please choose an image under 5 MB')); return; }
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 256 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/png'));
    };
    img.onerror = () => alert(t('ឯកសាររូបភាពមិនត្រឹមត្រូវ • Invalid image file'));
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function initDashboard() {
  buildSidebar('dashboard.html');
  const sc = load('school'), students = load('students'), classes = load('classes');
  const max = Math.max(1, ...classes.map(c => students.filter(s => s.classId === c.id).length));
  document.getElementById('content').append(
    h('div', { class: 'banner' }, logoEl(sc),
      h('div', { class: 'grow' }, h('h1', null, sc.nameKm || sc.nameEn), h('div', null, sc.nameKm ? sc.nameEn : ''), h('div', { class: 'motto' }, sc.motto || '')),
      h('a', { class: 'btn ghost', href: 'school.html' }, 'ព័ត៌មានសាលា • School info')),
    h('div', { class: 'stats' },
      statCard(students.length, 'សិស្ស • Students', 'sky'), statCard(load('teachers').length, 'គ្រូបង្រៀន • Teachers', 'amber'),
      statCard(classes.length, 'ថ្នាក់ • Classes', 'teal'), statCard(load('rooms').length, 'បន្ទប់ • Rooms', 'violet')),
    h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'សិស្សតាមថ្នាក់ • Students per class'),
      classes.length ? classes.map(c => { const n = students.filter(s => s.classId === c.id).length; return h('div', { class: 'bar' }, h('span', null, c.name), h('div', { class: 'track' }, h('i', { style: 'width:' + Math.round(n / max * 100) + '%' })), h('b', null, String(n))); }) : 'មិនទាន់មានថ្នាក់ • No classes yet'));
  if (typeof dashboardExtras === 'function') dashboardExtras(document.getElementById('content'));
}
function initSchool() {
  buildSidebar('school.html');
  const root = document.getElementById('content');
  const mainFields = [
    { key: 'nameKm', label: 'ឈ្មោះសាលា (ខ្មែរ) • School name (Khmer)' },
    { key: 'nameEn', label: 'ឈ្មោះសាលា (អង់គ្លេស) • School name (English)', required: true },
    { key: 'motto', label: 'ពាក្យស្លោក • Motto' },
    { key: 'founded', label: 'ឆ្នាំបង្កើត • Year founded', type: 'number', min: 1800, max: 2100 },
    { key: 'type', label: 'ប្រភេទ • School type', type: 'select', options: SCHOOL_TYPES },
    { key: 'address', label: 'ទីតាំង • Location / address', type: 'textarea', rows: 2 },
    { key: 'email', label: 'អ៊ីមែល • Email', type: 'email' },
    { key: 'phone', label: 'ទូរស័ព្ទ • Phone', type: 'tel' },
    { key: 'website', label: 'គេហទំព័រ • Website' },
    { key: 'hours', label: 'ម៉ោងសិក្សា • School hours' },
    { key: 'vision', label: 'ចក្ខុវិស័យ • Vision', type: 'textarea' },
    { key: 'mission', label: 'បេសកកម្ម • Mission', type: 'textarea' },
    { key: 'history', label: 'ប្រវត្តិសាលា • History', type: 'textarea', rows: 5 },
    { key: 'facilities', label: 'សម្ភារៈ និងសេវា • Facilities (one per line)', type: 'textarea', rows: 4 }
  ];
  const leaderFields = [
    { key: 'name', label: 'ឈ្មោះ • Name', required: true },
    { key: 'position', label: 'តួនាទី • Position', required: true, suggest: ['នាយកសាលា • Principal', 'នាយករង • Deputy Principal', 'នាយកសិក្សា • Academic Director', 'ប្រធានរដ្ឋបាល • Administration Head'] },
    { key: 'email', label: 'អ៊ីមែល • Email', type: 'email' },
    { key: 'phone', label: 'ទូរស័ព្ទ • Phone', type: 'tel' }
  ];
  const programFields = [
    { key: 'name', label: 'កម្មវិធីសិក្សា • Study program', required: true },
    { key: 'level', label: 'កម្រិត • Level', suggest: ['Primary', 'Lower Secondary', 'Upper Secondary', 'Language', 'Skills'] },
    { key: 'description', label: 'ការពិពណ៌នា • Description', type: 'textarea' }
  ];
  const kv = (label, value) => h('div', { class: 'kv' }, h('small', null, label), h('div', null, value || '-'));
  const text = (label, value) => h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, label), h('div', { class: 'pre' }, value || '-'));
  const fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true, id: 'logoFile' });
  fileInput.addEventListener('change', () => readLogo(fileInput.files[0], (url) => { const s = load('school'); s.logo = url; if (save('school', s)) render(); }));
  function listCard(title, name, fields, head, row) {
    const items = load(name);
    return h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', { style: 'margin:0' }, title),
      h('button', { class: 'btn', type: 'button', onclick: () => addEdit(name, fields, null, render) }, '+ បន្ថែម • Add')),
      h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, head.map(x => h('th', null, x)), h('th', null))),
        h('tbody', null, items.map(it => h('tr', null, row(it), actionsTd(() => addEdit(name, fields, it, render), () => removeItem(name, name, it.id, render))))))));
  }
  function render() {
    const sc = load('school'), type = SCHOOL_TYPES.find(x => x[0] === sc.type);
    const fac = (sc.facilities || '').split('\n').map(x => x.trim()).filter(Boolean);
    root.replaceChildren(fileInput,
      h('div', { class: 'banner' }, logoEl(sc),
        h('div', { class: 'grow' }, h('h1', null, sc.nameKm || sc.nameEn), h('div', null, sc.nameKm ? sc.nameEn : ''), h('div', { class: 'motto' }, sc.motto || ''),
          h('div', null, type ? chip(type[1]) : null, sc.founded ? chip('Est. ' + sc.founded) : null)),
        h('div', { class: 'acts' },
          h('button', { class: 'btn ghost', type: 'button', onclick: () => openForm('កែប្រែព័ត៌មានសាលា • Edit school information', mainFields, sc, (d) => { save('school', { ...load('school'), ...d }); render(); }) }, 'កែប្រែ • Edit'),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => fileInput.click() }, 'ផ្លាស់ប្តូរឡូហ្គោ • Change logo'),
          sc.logo ? h('button', { class: 'btn ghost', type: 'button', onclick: () => { const s = load('school'); s.logo = ''; save('school', s); render(); } }, 'លុបឡូហ្គោ • Remove logo') : null)),
      h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'ទំនាក់ទំនង • Contact'),
        h('div', { class: 'grid2' }, kv('ទីតាំង • Location', sc.address), kv('អ៊ីមែល • Email', sc.email), kv('ទូរស័ព្ទ • Phone', sc.phone), kv('គេហទំព័រ • Website', sc.website), kv('ម៉ោងសិក្សា • School hours', sc.hours))),
      h('div', { class: 'grid2 stackcards' }, text('ចក្ខុវិស័យ • Vision', sc.vision), text('បេសកកម្ម • Mission', sc.mission)),
      text('ប្រវត្តិសាលា • History', sc.history),
      listCard('ក្រុមការងារដឹកនាំ • Leadership team', 'leaders', leaderFields, ['ឈ្មោះ • Name', 'តួនាទី • Position', 'អ៊ីមែល • Email', 'ទូរស័ព្ទ • Phone'],
        it => [cell(it.name), cell(it.position), cell(it.email || '-'), cell(it.phone || '-')]),
      listCard('កម្មវិធីសិក្សា • Study programs', 'programs', programFields, ['កម្មវិធី • Program', 'កម្រិត • Level', 'ការពិពណ៌នា • Description'],
        it => [cell(it.name), h('td', null, it.level ? chip(it.level) : '-'), cell(it.description || '-')]),
      h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'សម្ភារៈ និងសេវា • Facilities'), fac.length ? fac.map(chip) : '-'));
  }
  render();
}

/* ---------- Excel export + print ---------- */
async function downloadXLSX(filename, sheetName, rows) {
  if (typeof ExcelJS === 'undefined') { alert(t('រកមិនឃើញ exceljs.min.js • exceljs.min.js is missing from the folder')); return; }
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  rows.forEach(r => ws.addRow(r));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
  const widths = [];
  rows.forEach(r => r.forEach((v, i) => { widths[i] = Math.max(widths[i] || 10, String(v === null || v === undefined ? '' : v).length + 2); }));
  widths.forEach((w, i) => { ws.getColumn(i + 1).width = Math.min(w, 50); });
  const buf = await wb.xlsx.writeBuffer();
  const a = h('a', { href: URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function wireTools(filename, getRows) {
  const ex = document.getElementById('exportBtn'), pr = document.getElementById('printBtn');
  if (ex) ex.addEventListener('click', () => downloadXLSX(filename.replace(/\.csv$/, '.xlsx'), 'Sheet1', getRows()));
  if (pr) pr.addEventListener('click', () => window.print());
}

/* ---------- Excel / CSV import ---------- */
function cellText(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map(r => r.text).join('').trim();
    if ('result' in v) return cellText(v.result);
    if ('text' in v) return cellText(v.text);
    return '';
  }
  return String(v).trim();
}
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.map(r => r.map(x => x.trim()));
}
async function readSheet(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error(t('ឯកសារធំពេក (អតិបរមា 5MB) • File is too big (max 5 MB)'));
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) return parseCSV(await file.text()).slice(0, 5001);
  if (!name.endsWith('.xlsx')) throw new Error(t('សូមជ្រើសឯកសារ .xlsx ឬ .csv • Please choose an .xlsx or .csv file'));
  if (typeof ExcelJS === 'undefined') throw new Error(t('រកមិនឃើញ exceljs.min.js • exceljs.min.js is missing from the folder'));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (row) => {
    const vals = [];
    for (let c = 1; c <= row.cellCount; c++) vals.push(cellText(row.getCell(c).value));
    rows.push(vals);
  });
  return rows.slice(0, 5001);
}
function mapColumns(headerRow, spec) {
  const norm = s => String(s).toLowerCase().replace(/[\s_\-.]/g, '');
  const idx = {}, used = new Set();
  const heads = headerRow.map(norm);
  [true, false].forEach(exact => {
    spec.forEach(f => {
      if (idx[f.key] !== undefined) return;
      const i = heads.findIndex((hd, k) => !used.has(k) && hd && f.aliases.some(a => exact ? hd === norm(a) : hd.includes(norm(a))));
      if (i >= 0) { idx[f.key] = i; used.add(i); }
    });
  });
  return idx;
}
function openPreview(title, res, onConfirm) {
  const opener = document.activeElement;
  const overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' });
  const close = () => { overlay.remove(); if (opener && opener.focus) opener.focus(); };
  const ok = res.items.length;
  overlay.append(h('div', { class: 'mform' },
    h('h2', { style: 'margin-top:0' }, title),
    h('div', { class: 'stats' }, statCard(ok, 'ត្រៀមនាំចូល • Ready to import', 'green'), statCard(res.problems.length, 'មានបញ្ហា • Rows with problems', 'rose'), statCard(res.dups || 0, 'ជាន់គ្នា • Duplicates skipped', 'amber')),
    res.notes && res.notes.length ? h('p', { class: 'muted' }, res.notes.join(' ')) : null,
    res.problems.length ? h('ul', null, res.problems.slice(0, 8).map(p => h('li', null, p)), res.problems.length > 8 ? h('li', null, '… +' + (res.problems.length - 8)) : null) : null,
    h('div', { class: 'btns' },
      h('button', { class: 'btn ghost', type: 'button', onclick: close }, 'បោះបង់ • Cancel'),
      ok ? h('button', { class: 'btn', type: 'button', onclick: () => { onConfirm(); close(); } }, 'នាំចូល • Import ' + ok) : null)));
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
}
async function runImport(file, spec, process, title, done) {
  try {
    const rows = await readSheet(file);
    if (rows.length < 2) { alert(t('ឯកសារគ្មានទិន្នន័យ • The file has no data rows')); return; }
    const idx = mapColumns(rows[0], spec);
    const missing = spec.filter(f => f.required && idx[f.key] === undefined).map(f => f.label);
    if (missing.length) { alert(t('រកមិនឃើញជួរឈរ • Missing column: ') + missing.join(', ')); return; }
    const records = rows.slice(1).map((r, i) => {
      const o = { row: i + 2 };
      spec.forEach(f => { o[f.key] = idx[f.key] === undefined ? '' : String(r[idx[f.key]] || '').slice(0, 200); });
      return o;
    }).filter(o => spec.some(f => o[f.key] !== ''));
    const res = process(records);
    openPreview(title, res, () => { res.commit(); done(); });
  } catch (e) { alert(e.message || String(e)); }
}
function wireImport(ids, spec, process, title, done, tpl) {
  const btn = document.getElementById(ids[0]), file = document.getElementById(ids[1]), tb = document.getElementById(ids[2]);
  if (btn && file) {
    btn.addEventListener('click', () => file.click());
    file.addEventListener('change', () => { if (file.files[0]) runImport(file.files[0], spec, process, title, done); file.value = ''; });
  }
  if (tb) tb.addEventListener('click', () => downloadXLSX(tpl.name, 'Template', [tpl.headers, tpl.sample]));
}
const NAME_MAX = 100;
const STUDENT_COLS = [
  { key: 'name', label: 'Name', aliases: ['name', 'ឈ្មោះ', 'student'], required: true },
  { key: 'gender', label: 'Gender', aliases: ['gender', 'sex', 'ភេទ'], required: true },
  { key: 'cls', label: 'Class', aliases: ['class', 'ថ្នាក់'] }
];
const TEACHER_COLS = [
  { key: 'classes', label: 'Classes', aliases: ['classes', 'classestaught', 'ថ្នាក់'] },
  { key: 'name', label: 'Name', aliases: ['name', 'ឈ្មោះ'], required: true },
  { key: 'subject', label: 'Subject', aliases: ['subject', 'មុខវិជ្ជា'], required: true },
  { key: 'phone', label: 'Phone', aliases: ['phone', 'tel', 'ទូរស័ព្ទ'] },
  { key: 'email', label: 'Email', aliases: ['email', 'អ៊ីមែល'] }
];
const CLASS_COLS = [
  { key: 'teacher', label: 'Homeroom teacher', aliases: ['homeroomteacher', 'teacher', 'គ្រូ'] },
  { key: 'room', label: 'Room', aliases: ['room', 'បន្ទប់'] },
  { key: 'grade', label: 'Grade', aliases: ['grade', 'level', 'កម្រិត'] },
  { key: 'name', label: 'Class name', aliases: ['classname', 'name', 'class', 'ថ្នាក់'], required: true }
];
const ROOM_COLS = [
  { key: 'building', label: 'Building', aliases: ['building', 'អគារ'] },
  { key: 'capacity', label: 'Capacity', aliases: ['capacity', 'seats', 'ចំណុះ'] },
  { key: 'name', label: 'Room name', aliases: ['roomname', 'name', 'room', 'បន្ទប់'], required: true }
];
const GRADE_COLS = [
  { key: 'subject', label: 'Subject', aliases: ['subject', 'មុខវិជ្ជា'], required: true },
  { key: 'score', label: 'Score', aliases: ['score', 'mark', 'ពិន្ទុ'], required: true },
  { key: 'semester', label: 'Semester', aliases: ['semester', 'term', 'ឆមាស'] },
  { key: 'student', label: 'Student', aliases: ['student', 'name', 'ឈ្មោះ', 'សិស្ស'], required: true }
];
function parseGender(v) {
  const s = v.toLowerCase();
  if (['f', 'female', 'ស្រី', 'girl', 'woman'].includes(s)) return 'F';
  if (['m', 'male', 'ប្រុស', 'boy', 'man'].includes(s)) return 'M';
  return '';
}
function gradeFrom(text) { const m = String(text).match(/\d+/); return m && Number(m[0]) >= 1 && Number(m[0]) <= 12 ? m[0] : ''; }
function addMissingClasses(names) {
  const cl = load('classes'), have = new Map(cl.map(c => [c.name.toLowerCase(), c.id]));
  names.forEach(n => { if (!have.has(n.toLowerCase())) { const id = uid(); cl.push({ id, name: n, grade: gradeFrom(n), roomId: '', teacherId: '' }); have.set(n.toLowerCase(), id); } });
  save('classes', cl);
  return have;
}
function processStudents(records) {
  const classes = load('classes'), known = new Set(classes.map(c => c.name.toLowerCase()));
  const seen = new Set(load('students').map(s => { const c = byId(classes, s.classId); return s.name.toLowerCase() + '|' + (c ? c.name.toLowerCase() : ''); }));
  const items = [], problems = [], fresh = new Map(); let dups = 0;
  records.forEach(r => {
    const name = r.name.slice(0, NAME_MAX);
    if (!name) { problems.push('Row ' + r.row + ': name is empty'); return; }
    const g = parseGender(r.gender);
    if (!g) { problems.push('Row ' + r.row + ': gender must be M or F (' + name + ')'); return; }
    const key = name.toLowerCase() + '|' + r.cls.toLowerCase();
    if (seen.has(key)) { dups++; return; }
    seen.add(key);
    if (r.cls && !known.has(r.cls.toLowerCase())) fresh.set(r.cls.toLowerCase(), r.cls);
    items.push({ name, gender: g, cls: r.cls });
  });
  return {
    items, problems, dups,
    notes: fresh.size ? ['New classes will be created: ' + [...fresh.values()].join(', ') + '.'] : [],
    commit() {
      const map = addMissingClasses([...fresh.values()].concat(items.map(i => i.cls).filter(c => c && known.has(c.toLowerCase()))));
      const st = load('students');
      items.forEach(i => st.push({ id: uid(), name: i.name, gender: i.gender, classId: i.cls ? (map.get(i.cls.toLowerCase()) || '') : '' }));
      save('students', st);
    }
  };
}
function processTeachers(records) {
  const classes = load('classes'), known = new Set(classes.map(c => c.name.toLowerCase()));
  const seen = new Set(load('teachers').map(x => x.name.toLowerCase()));
  const items = [], problems = [], fresh = new Map(); let dups = 0;
  records.forEach(r => {
    const name = r.name.slice(0, NAME_MAX);
    if (!name || !r.subject) { problems.push('Row ' + r.row + ': name and subject are required'); return; }
    if (seen.has(name.toLowerCase())) { dups++; return; }
    seen.add(name.toLowerCase());
    const cls = r.classes.split(/[,;/、]+/).map(x => x.trim()).filter(Boolean);
    cls.forEach(c => { if (!known.has(c.toLowerCase())) fresh.set(c.toLowerCase(), c); });
    items.push({ name, subject: r.subject, phone: r.phone, email: r.email, cls });
  });
  return {
    items, problems, dups,
    notes: fresh.size ? ['New classes will be created: ' + [...fresh.values()].join(', ') + '.'] : [],
    commit() {
      const map = addMissingClasses(items.flatMap(i => i.cls));
      const tc = load('teachers');
      items.forEach(i => tc.push({ id: uid(), name: i.name, subject: i.subject, phone: i.phone, email: i.email, classIds: [...new Set(i.cls.map(c => map.get(c.toLowerCase())))] }));
      save('teachers', tc);
    }
  };
}
function processClasses(records) {
  const seen = new Set(load('classes').map(c => c.name.toLowerCase()));
  const rooms = load('rooms'), teachers = load('teachers');
  const items = [], problems = [], notes = []; let dups = 0;
  records.forEach(r => {
    const name = r.name.slice(0, NAME_MAX);
    if (!name) { problems.push('Row ' + r.row + ': class name is empty'); return; }
    if (seen.has(name.toLowerCase())) { dups++; return; }
    seen.add(name.toLowerCase());
    if (r.teacher && !teachers.find(x => x.name.toLowerCase() === r.teacher.toLowerCase())) notes.push('Teacher "' + r.teacher + '" not found; left blank.');
    items.push({ name, grade: gradeFrom(r.grade) || gradeFrom(name), room: r.room, teacher: r.teacher });
  });
  return {
    items, problems, dups, notes: [...new Set(notes)].slice(0, 3),
    commit() {
      const rm = load('rooms'), tc = load('teachers'), cl = load('classes');
      items.forEach(i => {
        let room = i.room ? rm.find(x => x.name.toLowerCase() === i.room.toLowerCase()) : null;
        if (i.room && !room) { room = { id: uid(), name: i.room, building: '', capacity: '' }; rm.push(room); }
        const tch = i.teacher ? tc.find(x => x.name.toLowerCase() === i.teacher.toLowerCase()) : null;
        cl.push({ id: uid(), name: i.name, grade: i.grade, roomId: room ? room.id : '', teacherId: tch ? tch.id : '' });
      });
      save('rooms', rm); save('classes', cl);
    }
  };
}
function processRooms(records) {
  const seen = new Set(load('rooms').map(r => r.name.toLowerCase()));
  const items = [], problems = []; let dups = 0;
  records.forEach(r => {
    const name = r.name.slice(0, NAME_MAX);
    if (!name) { problems.push('Row ' + r.row + ': room name is empty'); return; }
    if (seen.has(name.toLowerCase())) { dups++; return; }
    seen.add(name.toLowerCase());
    const cap = Number(r.capacity);
    items.push({ name, building: r.building, capacity: r.capacity !== '' && cap >= 1 && cap <= 500 ? cap : '' });
  });
  return { items, problems, dups, notes: [], commit() { const rm = load('rooms'); items.forEach(i => rm.push({ id: uid(), ...i })); save('rooms', rm); } };
}
function processGrades(records) {
  const students = load('students');
  const items = [], problems = [];
  records.forEach(r => {
    const s = students.find(x => x.name.toLowerCase() === r.student.toLowerCase());
    const score = Number(r.score);
    if (!s) { problems.push('Row ' + r.row + ': student "' + r.student + '" not found'); return; }
    if (!r.subject) { problems.push('Row ' + r.row + ': subject is empty'); return; }
    if (r.score === '' || isNaN(score) || score < 0 || score > 100) { problems.push('Row ' + r.row + ': score must be 0-100'); return; }
    items.push({ studentId: s.id, subject: r.subject, score, semester: /2/.test(r.semester) ? '2' : /1/.test(r.semester) ? '1' : '' });
  });
  return { items, problems, dups: 0, notes: [], commit() { const g = load('grades'); items.forEach(i => g.push({ id: uid(), ...i })); save('grades', g); } };
}
function initDeveloper() { buildSidebar('developer.html'); }

/* ---------- language switch (Khmer / English) ---------- */
let langObserver = null;
function applyLang() {
  const lang = getLang(), idx = lang === 'en' ? 1 : 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const tag = n.parentNode && n.parentNode.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') continue;
    if (n.__orig === undefined) { if (!n.nodeValue.includes(' • ')) continue; n.__orig = n.nodeValue; }
    const parts = n.__orig.split(' • ');
    n.nodeValue = (parts[idx] || parts[0]).trim();
  }
  document.querySelectorAll('[placeholder]').forEach(el => {
    if (el.dataset.orig === undefined) { if (!el.placeholder.includes(' • ')) return; el.dataset.orig = el.placeholder; }
    const parts = el.dataset.orig.split(' • ');
    el.placeholder = (parts[idx] || parts[0]).trim();
  });
  document.documentElement.lang = lang;
  const btn = document.getElementById('langBtn');
  if (btn) btn.textContent = lang === 'en' ? 'ខ្មែរ' : 'English';
  if (langObserver) langObserver.takeRecords();
}
function setupLang() {
  const btn = h('button', { id: 'langBtn', class: 'btn ghost sm', type: 'button' });
  btn.addEventListener('click', () => { try { localStorage.setItem('sms_lang', getLang() === 'en' ? 'km' : 'en'); } catch (e) {} applyLang(); labelTables(); });
  const out = document.getElementById('signout');
  if (out) out.parentNode.insertBefore(btn, out); else { btn.classList.add('float'); document.body.appendChild(btn); }
  langObserver = new MutationObserver(() => { applyLang(); labelTables(); });
  langObserver.observe(document.body, { childList: true, subtree: true });
  applyLang(); labelTables();
}
document.addEventListener('DOMContentLoaded', setupLang);
