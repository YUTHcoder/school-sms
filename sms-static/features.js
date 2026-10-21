"use strict";
/* ===== shared helpers for the newer modules ===== */
const MONTHS = ['មករា • January', 'កុម្ភៈ • February', 'មីនា • March', 'មេសា • April', 'ឧសភា • May', 'មិថុនា • June', 'កក្កដា • July', 'សីហា • August', 'កញ្ញា • September', 'តុលា • October', 'វិច្ឆិកា • November', 'ធ្នូ • December'];
const DAYS = ['អា • Sun', 'ច • Mon', 'អ • Tue', 'ពុ • Wed', 'ព្រ • Thu', 'សុ • Fri', 'ស • Sat'];
const EVENT_TYPES = [['event', 'ព្រឹត្តិការណ៍ • Event'], ['holiday', 'ថ្ងៃឈប់សម្រាក • Holiday'], ['exam', 'ប្រឡង • Exam']];
const pad = n => String(n).padStart(2, '0');
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function monthTitle(m, y) { const [k, e] = MONTHS[m].split(' • '); return k + ' ' + y + ' • ' + e + ' ' + y; }
function fmtDate(ds) { return ds ? ds.split('-').reverse().join('/') : '-'; }
function khDate(ds) { const [y, m, d] = ds.split('-'); return 'ថ្ងៃទី ' + Number(d) + ' ខែ ' + MONTHS[Number(m) - 1].split(' • ')[0] + ' ឆ្នាំ ' + y; }
function currentYearName() { const y = load('years').find(x => x.current === 'yes' || x.current === true); return y ? y.name : ''; }
function studentLabel(s, classes) { const c = byId(classes, s.classId); return s.name + (c ? ' — ' + c.name : ''); }
function ctl(label, input) { return h('label', { class: 'ctl' }, h('span', null, label), input); }
function selectEl(opts, value, onchange) { const s = h('select', null, opts.map(([v, l]) => h('option', { value: v }, l))); s.value = value; s.addEventListener('change', () => onchange(s.value)); return s; }
function inputEl(type, value, oninput, extra) { const i = h('input', { type, ...(extra || {}) }); i.value = value || ''; i.addEventListener('input', () => oninput(i.value)); return i; }
function fileBtn(label, onFile) {
  const f = h('input', { type: 'file', accept: 'image/*', hidden: true });
  f.addEventListener('change', () => { if (f.files[0]) onFile(f.files[0]); f.value = ''; });
  return h('span', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => f.click() }, label), f);
}
function readImage(file, max, type, cb) {
  if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { alert(t('សូមជ្រើសរូបភាពតូចជាង 5MB • Please choose an image under 5 MB')); return; }
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d');
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL(type, 0.85));
    };
    img.onerror = () => alert(t('ឯកសាររូបភាពមិនត្រឹមត្រូវ • Invalid image file'));
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function printNode(node, size) {
  document.querySelectorAll('.printlayer,.printstyle').forEach(x => x.remove());
  const style = h('style', { class: 'printstyle' }, '@page{size:' + (size || 'A4') + ';margin:8mm}');
  const layer = h('div', { class: 'printlayer' }, node.cloneNode(true));
  document.body.append(style, layer);
  applyLang();
  window.print();
}
function principalName() {
  const l = load('leaders').find(x => /principal|នាយកសាលា/i.test(x.position) && !/deputy|រង/i.test(x.position));
  return l ? l.name : '';
}

/* ===== calendar ===== */
function calendarEl(y, m, events, onDay) {
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), today = todayStr();
  const grid = h('div', { class: 'cal' }, DAYS.map(d => h('div', { class: 'dow' }, d)));
  for (let i = 0; i < first; i++) grid.append(h('div'));
  for (let d = 1; d <= days; d++) {
    const ds = y + '-' + pad(m + 1) + '-' + pad(d), evs = events.filter(e => e.date === ds);
    grid.append(h('button', {
      type: 'button', class: 'day' + (ds === today ? ' today' : '') + (evs.some(e => e.type === 'holiday') ? ' hol' : ''),
      title: evs.map(e => e.title).join(', ') || null, onclick: onDay ? () => onDay(ds) : null
    }, String(d), evs.length ? h('span', { class: 'dots' }, evs.slice(0, 3).map(e => h('i', { class: 'ev-' + e.type }))) : null));
  }
  return grid;
}
function initEvents() {
  buildSidebar('events.html');
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth();
  const fields = [
    { key: 'title', label: 'ចំណងជើង • Title', required: true },
    { key: 'date', label: 'កាលបរិច្ឆេទ • Date', type: 'date', required: true },
    { key: 'type', label: 'ប្រភេទ • Type', type: 'select', required: true, options: EVENT_TYPES },
    { key: 'note', label: 'កំណត់សម្គាល់ • Note', type: 'textarea', rows: 2 }
  ];
  const cal = document.getElementById('cal'), list = document.getElementById('rows'), title = document.getElementById('monthTitle');
  function render() {
    const ev = load('events');
    title.textContent = monthTitle(m, y);
    cal.replaceChildren(calendarEl(y, m, ev, (d) => addEdit('events', fields, null, render, { date: d, type: 'event' })));
    list.replaceChildren();
    const prefix = y + '-' + pad(m + 1);
    ev.filter(e => e.date.startsWith(prefix)).sort((a, b) => a.date.localeCompare(b.date)).forEach(e => {
      const type = EVENT_TYPES.find(x => x[0] === e.type);
      list.append(h('tr', null, cell(fmtDate(e.date)), cell(e.title), h('td', null, h('span', { class: 'chip ' + (e.type === 'holiday' ? 'c4' : e.type === 'exam' ? 'c5' : 'c3') }, type ? type[1] : e.type)), cell(e.note || '-'),
        actionsTd(() => addEdit('events', fields, e, render), () => removeItem('events', 'event', e.id, render))));
    });
  }
  document.getElementById('prev').addEventListener('click', () => { m--; if (m < 0) { m = 11; y--; } render(); });
  document.getElementById('next').addEventListener('click', () => { m++; if (m > 11) { m = 0; y++; } render(); });
  document.getElementById('todayBtn').addEventListener('click', () => { const d = new Date(); y = d.getFullYear(); m = d.getMonth(); render(); });
  document.getElementById('addBtn').addEventListener('click', () => addEdit('events', fields, null, render, { date: todayStr(), type: 'event' }));
  render();
}

/* ===== dashboard extras: gender chart, attendance today, calendar ===== */
function dashboardExtras(root) {
  const students = load('students'), classes = load('classes'), events = load('events');
  const cnt = (c, g) => students.filter(s => s.classId === c.id && s.gender === g).length;
  const max = Math.max(1, ...classes.flatMap(c => [cnt(c, 'M'), cnt(c, 'F')]));
  const bar = (n, cls) => h('div', { class: 'gb' }, h('b', null, String(n)), h('i', { class: cls, style: 'height:' + Math.round(n / max * 100) + 'px' }));
  const day = load('att')[todayStr()];
  let p = 0, l = 0, a = 0;
  if (day) Object.values(day).forEach(v => { if (v === 'present') p++; else if (v === 'late') l++; else a++; });
  const total = p + l + a, rate = total ? Math.round((p + l) / total * 100) : null;
  const now = new Date();
  const upcoming = events.filter(e => e.date >= todayStr()).sort((x, y) => x.date.localeCompare(y.date)).slice(0, 4);
  root.append(h('div', { class: 'split' },
    h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', null, 'សិស្សប្រុស-ស្រី តាមថ្នាក់ • Boys and girls per class'),
      h('div', null, h('span', { class: 'chip c1' }, 'ប្រុស • Boys'), h('span', { class: 'chip c4' }, 'ស្រី • Girls'))),
      classes.length ? h('div', { class: 'gchart' }, classes.map(c => h('div', { class: 'gcol' }, h('div', { class: 'gbars' }, bar(cnt(c, 'M'), 'bm'), bar(cnt(c, 'F'), 'bf')), h('small', null, c.name)))) : 'មិនទាន់មានថ្នាក់ • No classes yet'),
    h('div', null,
      h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'វត្តមានថ្ងៃនេះ • Attendance today'),
        h('div', { style: 'font-size:34px;font-weight:700;color:var(--green)' }, rate === null ? '-' : rate + '%'),
        h('div', { class: 'muted' }, rate === null ? 'មិនទាន់កត់ត្រា • Not recorded yet' : [h('span', null, 'មានវត្តមាន • Present'), ' ' + p + ' — ', h('span', null, 'យឺត • Late'), ' ' + l + ' — ', h('span', null, 'អវត្តមាន • Absent'), ' ' + a])),
      h('div', { class: 'card' }, h('div', { class: 'head' }, h('h2', null, monthTitle(now.getMonth(), now.getFullYear())), h('a', { class: 'btn sm ghost', href: 'events.html' }, 'ប្រតិទិន • Calendar')),
        calendarEl(now.getFullYear(), now.getMonth(), events, null),
        h('div', { style: 'margin-top:10px' }, upcoming.length ? upcoming.map(e => h('div', null, chip(fmtDate(e.date)), ' ' + e.title)) : h('span', { class: 'muted' }, 'គ្មានព្រឹត្តិការណ៍ • No upcoming events'))))));
}

/* ===== tuition fees ===== */
const METHODS = [['cash', 'សាច់ប្រាក់ • Cash'], ['bank', 'ធនាគារ • Bank transfer'], ['wallet', 'Wing / ABA / Pi Pay'], ['other', 'ផ្សេងៗ • Other']];
const CURRENCIES = [['USD', 'USD ($)'], ['KHR', 'KHR (៛)']];
const FEE_COLS = [
  { key: 'student', label: 'Student', aliases: ['student', 'name', 'ឈ្មោះ', 'សិស្ស'], required: true },
  { key: 'amount', label: 'Amount', aliases: ['amount', 'paid', 'ចំនួន'], required: true },
  { key: 'currency', label: 'Currency', aliases: ['currency', 'រូបិយប័ណ្ណ'] },
  { key: 'month', label: 'Month', aliases: ['month', 'ខែ'], required: true },
  { key: 'method', label: 'Method', aliases: ['method', 'វិធី'] },
  { key: 'date', label: 'Date', aliases: ['date', 'កាលបរិច្ឆេទ'] },
  { key: 'note', label: 'Note', aliases: ['note', 'កំណត់'] }
];
function fmtMoney(a, c) { return c === 'KHR' ? Number(a).toLocaleString('en-US') + '៛' : '$' + Number(a).toFixed(2); }
function receiptNumbers(n) { const max = Math.max(0, ...load('payments').map(p => parseInt(String(p.receipt || '').replace(/\D/g, ''), 10) || 0)); return Array.from({ length: n }, (_, i) => 'R' + String(max + i + 1).padStart(4, '0')); }
function rrow(l, v) { return h('div', { class: 'rrow' }, h('span', null, l), h('b', null, v || '-')); }
function receiptNode(p) {
  const sc = load('school'), s = byId(load('students'), p.studentId) || { name: '-' }, info = studentInfo(s, load('classes'), load('rooms')), m = METHODS.find(x => x[0] === p.method);
  return h('div', { class: 'sheet receipt' },
    h('div', { class: 'rh' }, logoEl(sc), h('div', null, h('b', null, sc.nameKm || sc.nameEn), h('div', null, sc.nameKm ? sc.nameEn : ''))),
    h('h2', { style: 'text-align:center' }, 'បង្កាន់ដៃបង់ប្រាក់ • Payment receipt'),
    rrow('លេខ • No.', p.receipt), rrow('កាលបរិច្ឆេទ • Date', fmtDate(p.date)), rrow('សិស្ស • Student', s.name), rrow('ថ្នាក់ • Class', info.cls),
    rrow('សម្រាប់ខែ • For month', p.month), rrow('វិធីបង់ • Method', m ? m[1] : p.method), rrow('ចំនួនទឹកប្រាក់ • Amount', fmtMoney(p.amount, p.currency)), rrow('កំណត់សម្គាល់ • Note', p.note),
    h('div', { class: 'lsign' }, h('div', null, 'អ្នកបង់ • Payer'), h('div', null, 'អ្នកទទួល • Cashier')));
}
function processFees(records) {
  const students = load('students'), items = [], problems = [];
  records.forEach(r => {
    const s = students.find(x => x.name.toLowerCase() === r.student.toLowerCase());
    const amount = Number(String(r.amount).replace(/[,$៛\s]/g, ''));
    const mm = String(r.month).match(/^(\d{4})-(\d{1,2})$/);
    if (!s) { problems.push('Row ' + r.row + ': student "' + r.student + '" not found'); return; }
    if (!(amount > 0)) { problems.push('Row ' + r.row + ': amount must be more than 0'); return; }
    if (!mm || Number(mm[2]) < 1 || Number(mm[2]) > 12) { problems.push('Row ' + r.row + ': month must look like 2026-11'); return; }
    items.push({ studentId: s.id, amount, currency: /khr|riel|៛|រៀល/i.test(r.currency) ? 'KHR' : 'USD', month: mm[1] + '-' + pad(Number(mm[2])), method: r.method, date: /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : todayStr(), note: r.note });
  });
  return { items, problems, dups: 0, notes: [], commit() { const l = load('payments'), nums = receiptNumbers(items.length); items.forEach((i, k) => l.push({ id: uid(), receipt: nums[k], ...i })); save('payments', l); } };
}
function initFees() {
  buildSidebar('fees.html');
  const fm = document.getElementById('fMonth'), fc = document.getElementById('fClass');
  fm.value = todayStr().slice(0, 7);
  const fields = [
    { key: 'studentId', label: 'សិស្ស • Student', type: 'select', required: true, options: () => { const cl = load('classes'); return load('students').map(s => [s.id, studentLabel(s, cl)]); } },
    { key: 'amount', label: 'ចំនួនទឹកប្រាក់ • Amount', type: 'number', min: 0.01, step: 'any', required: true },
    { key: 'currency', label: 'រូបិយប័ណ្ណ • Currency', type: 'select', required: true, options: CURRENCIES },
    { key: 'month', label: 'សម្រាប់ខែ • For month', type: 'month', required: true },
    { key: 'method', label: 'វិធីបង់ • Method', type: 'select', options: METHODS },
    { key: 'date', label: 'កាលបរិច្ឆេទបង់ • Payment date', type: 'date', required: true },
    { key: 'note', label: 'កំណត់សម្គាល់ • Note' }
  ];
  const prep = (d, isNew) => { if (isNew) d.receipt = receiptNumbers(1)[0]; };
  const defaults = () => ({ date: todayStr(), month: fm.value, currency: 'USD', method: 'cash' });
  wireTools('fees.xlsx', () => { const st = load('students'); return [['Student', 'Amount', 'Currency', 'Month', 'Method', 'Date', 'Note', 'Receipt'], ...load('payments').map(p => { const s = byId(st, p.studentId); return [s ? s.name : '-', p.amount, p.currency, p.month, p.method || '', p.date, p.note || '', p.receipt || '']; })]; });
  wireImport(['importBtn', 'importFile', 'templateBtn'], FEE_COLS, processFees, 'នាំចូលការបង់ប្រាក់ • Import payments', () => render(), { name: 'fees-template.xlsx', headers: ['Student', 'Amount', 'Currency', 'Month', 'Method', 'Date', 'Note'], sample: ['Sok Dara', '25', 'USD', '2026-11', 'cash', '2026-11-03', ''] });
  function render() {
    const month = fm.value, cl = load('classes'), st = load('students');
    fc.replaceChildren(h('option', { value: '' }, 'គ្រប់ថ្នាក់ • All classes'), ...cl.map(c => h('option', { value: c.id }, c.name)));
    if (fc.dataset.v) fc.value = fc.dataset.v;
    const inScope = s => !fc.value || s.classId === fc.value;
    const pays = load('payments').filter(p => p.month === month).filter(p => { const s = byId(st, p.studentId); return s && inScope(s); });
    const totals = { USD: 0, KHR: 0 }; pays.forEach(p => { totals[p.currency] = (totals[p.currency] || 0) + Number(p.amount); });
    const paid = new Set(pays.map(p => p.studentId));
    document.getElementById('fTotal').replaceChildren(...(['USD', 'KHR'].filter(c => totals[c]).map(c => h('div', null, fmtMoney(totals[c], c)))), ...(pays.length ? [] : ['-']));
    document.getElementById('fPaid').textContent = paid.size;
    const unpaid = st.filter(inScope).filter(s => !paid.has(s.id));
    document.getElementById('fUnpaid').textContent = unpaid.length;
    const rows = document.getElementById('rows'), ub = document.getElementById('unpaid');
    rows.replaceChildren(); ub.replaceChildren();
    pays.forEach(p => {
      const s = byId(st, p.studentId), c = s ? byId(cl, s.classId) : null, m = METHODS.find(x => x[0] === p.method);
      const td = actionsTd(() => addEdit('payments', fields, p, render, null, prep), () => removeItem('payments', 'payment', p.id, render));
      td.prepend(h('button', { class: 'btn sm ghost', type: 'button', onclick: () => printNode(receiptNode(p), 'A5 landscape') }, 'បង្កាន់ដៃ • Receipt'));
      rows.append(h('tr', null, cell(p.receipt || '-'), cell(s ? s.name : '-'), h('td', null, c ? chip(c.name) : '-'), cell(fmtMoney(p.amount, p.currency)), cell(m ? m[1] : p.method || '-'), cell(fmtDate(p.date)), td));
    });
    unpaid.forEach(s => {
      const c = byId(cl, s.classId);
      ub.append(h('tr', null, cell(s.name), h('td', null, c ? chip(c.name) : '-'),
        h('td', null, h('button', { class: 'btn sm', type: 'button', onclick: () => addEdit('payments', fields, null, render, { ...defaults(), studentId: s.id }, prep) }, 'កត់ត្រាការបង់ • Record payment'))));
    });
  }
  fm.addEventListener('change', render); fc.addEventListener('change', () => { fc.dataset.v = fc.value; render(); });
  document.getElementById('addBtn').addEventListener('click', () => addEdit('payments', fields, null, render, defaults(), prep));
  render();
}

/* ===== scores by semester + ranking ===== */
function initGrades() {
  buildSidebar('grades.html');
  const SEM = [['1', 'ឆមាសទី១ • Semester 1'], ['2', 'ឆមាសទី២ • Semester 2']];
  const fields = [
    { key: 'studentId', label: 'សិស្ស • Student', type: 'select', required: true, options: () => { const cl = load('classes'); return load('students').map(s => [s.id, studentLabel(s, cl)]); } },
    { key: 'semester', label: 'ឆមាស • Semester', type: 'select', required: true, options: SEM },
    { key: 'subject', label: 'មុខវិជ្ជា • Subject', required: true },
    { key: 'score', label: 'ពិន្ទុ • Score (0-100)', type: 'number', min: 0, max: 100, step: 'any', required: true }
  ];
  const fc = document.getElementById('fClass'), fs = document.getElementById('fSem'), q = document.getElementById('q');
  wireTools('grades.xlsx', () => { const st = load('students'); return [['Student', 'Subject', 'Score', 'Semester', 'Grade'], ...load('grades').map(g => { const s = byId(st, g.studentId); return [s ? s.name : '-', g.subject, g.score, g.semester || '', letter(g.score)]; })]; });
  wireImport(['importBtn', 'importFile', 'templateBtn'], GRADE_COLS, processGrades, 'នាំចូលពិន្ទុ • Import scores', () => render(), { name: 'scores-template.xlsx', headers: ['Student', 'Subject', 'Score', 'Semester'], sample: ['Sok Dara', 'Math', '92', '1'] });
  function render() {
    const st = load('students'), cl = load('classes');
    const cur = fc.value; fc.replaceChildren(h('option', { value: '' }, 'គ្រប់ថ្នាក់ • All classes'), ...cl.map(c => h('option', { value: c.id }, c.name))); fc.value = cur;
    const text = q.value.trim().toLowerCase();
    const list = load('grades').filter(g => {
      const s = byId(st, g.studentId);
      return s && (!fs.value || g.semester === fs.value) && (!fc.value || s.classId === fc.value) && (!text || s.name.toLowerCase().includes(text));
    });
    const per = new Map(); list.forEach(g => { const o = per.get(g.studentId) || { sum: 0, n: 0 }; o.sum += g.score; o.n++; per.set(g.studentId, o); });
    const avgs = [...per.entries()].map(([id, o]) => ({ id, avg: o.sum / o.n, n: o.n })).sort((a, b) => b.avg - a.avg);
    const classAvg = avgs.length ? avgs.reduce((x, a) => x + a.avg, 0) / avgs.length : null;
    document.getElementById('sAvg').textContent = classAvg === null ? '-' : classAvg.toFixed(1);
    document.getElementById('sPass').textContent = avgs.length ? Math.round(avgs.filter(a => a.avg >= 50).length / avgs.length * 100) + '%' : '-';
    document.getElementById('sAB').textContent = avgs.filter(a => a.avg >= 80).length;
    document.getElementById('sF').textContent = avgs.filter(a => a.avg < 50).length;
    const rows = document.getElementById('rows'), rank = document.getElementById('rank');
    rows.replaceChildren(); rank.replaceChildren();
    list.forEach(g => {
      const s = byId(st, g.studentId), c = byId(cl, s.classId), sm = SEM.find(x => x[0] === g.semester);
      rows.append(h('tr', null, cell(s.name), h('td', null, c ? chip(c.name) : '-'), cell(g.subject), cell(sm ? sm[1] : '-'), cell(String(g.score)), h('td', null, gradeChip(g.score)),
        actionsTd(() => addEdit('grades', fields, g, render), () => removeItem('grades', 'grade', g.id, render))));
    });
    let r = 0, prev = null;
    avgs.forEach((a, i) => { if (a.avg !== prev) { r = i + 1; prev = a.avg; } const s = byId(st, a.id), c = byId(cl, s.classId); rank.append(h('tr', null, cell(String(r)), cell(s.name), h('td', null, c ? chip(c.name) : '-'), cell(a.avg.toFixed(1)), h('td', null, gradeChip(a.avg)), cell(String(a.n)))); });
  }
  [fc, fs].forEach(x => x.addEventListener('change', render)); q.addEventListener('input', render);
  document.getElementById('addBtn').addEventListener('click', () => addEdit('grades', fields, null, render, { semester: fs.value || '1' }));
  render();
}

/* ===== academic years + promotion ===== */
function initYears() {
  buildSidebar('years.html');
  const fields = [
    { key: 'name', label: 'ឆ្នាំសិក្សា • Academic year (e.g. 2026-2027)', required: true },
    { key: 'start', label: 'ចាប់ផ្តើម • Start date', type: 'date' },
    { key: 'end', label: 'បញ្ចប់ • End date', type: 'date' },
    { key: 'current', label: 'ឆ្នាំបច្ចុប្បន្ន • Current year?', type: 'select', required: true, options: [['yes', 'បាទ/ចាស • Yes'], ['no', 'ទេ • No']] }
  ];
  const prep = (d) => { if (d.current === 'yes') { const l = load('years'); l.forEach(y => { y.current = 'no'; }); save('years', l); } };
  const tbody = document.getElementById('rows'), from = document.getElementById('from'), to = document.getElementById('to'), box = document.getElementById('studentBox'), msg = document.getElementById('msg');
  function render() {
    tbody.replaceChildren();
    load('years').forEach(y => tbody.append(h('tr', null, cell(y.name), cell(fmtDate(y.start)), cell(fmtDate(y.end)), h('td', null, y.current === 'yes' || y.current === true ? h('span', { class: 'chip c2' }, 'បច្ចុប្បន្ន • Current') : '-'),
      actionsTd(() => addEdit('years', fields, y, render, null, prep), () => removeItem('years', 'year', y.id, render)))));
    const cl = load('classes'), f = from.value, tv = to.value;
    from.replaceChildren(h('option', { value: '' }, '— ជ្រើសរើស • Choose —'), ...cl.map(c => h('option', { value: c.id }, c.name))); from.value = f;
    to.replaceChildren(h('option', { value: '' }, 'បញ្ចប់ការសិក្សា • Graduated (no class)'), ...cl.map(c => h('option', { value: c.id }, c.name))); to.value = tv;
    box.replaceChildren();
    if (from.value) load('students').filter(s => s.classId === from.value).forEach(s => box.append(h('label', { class: 'check' }, h('input', { type: 'checkbox', value: s.id, checked: true }), s.name)));
  }
  document.getElementById('addBtn').addEventListener('click', () => addEdit('years', fields, null, render, { current: 'no' }, prep));
  from.addEventListener('change', render);
  document.getElementById('promote').addEventListener('click', () => {
    const ids = [...box.querySelectorAll('input:checked')].map(i => i.value);
    if (!from.value || !ids.length) { alert(t('សូមជ្រើសថ្នាក់ និងសិស្ស • Choose a class and at least one student')); return; }
    if (from.value === to.value) { alert(t('ថ្នាក់ដើម និងថ្នាក់ថ្មីដូចគ្នា • The two classes are the same')); return; }
    if (!confirm(t('ផ្លាស់ប្តូរថ្នាក់មែនទេ? • Move these students?'))) return;
    const st = load('students'); st.forEach(s => { if (ids.includes(s.id)) s.classId = to.value; });
    save('students', st); msg.textContent = '✓ ' + t('បានផ្លាស់ប្តូរ • Moved') + ' ' + ids.length; msg.hidden = false; render();
  });
  render();
}

/* ===== ID card studio ===== */
const THEMES = [['indigo', 'ស្វាយ • Indigo'], ['teal', 'បៃតង • Teal'], ['rose', 'ក្រហម • Rose'], ['amber', 'ទឹកក្រូច • Amber']];
function idCardNode(s, o) {
  const info = studentInfo(s, load('classes'), load('rooms')), sc = load('school'), row = (l, v) => h('div', { class: 'idc-row' }, h('span', null, l), h('b', null, v || '-'));
  return h('div', { class: 'idc th-' + o.theme },
    h('div', { class: 'idc-head' }, logoEl(sc), h('div', null, h('b', null, sc.nameKm || sc.nameEn), h('small', null, sc.nameKm ? sc.nameEn : ''))),
    h('div', { class: 'idc-title' }, 'ប័ណ្ណសម្គាល់ខ្លួនសិស្ស • Student ID Card'),
    h('div', { class: 'idc-photo' }, o.photo ? h('img', { src: o.photo, alt: '' }) : h('span', null, '4×6')),
    h('h3', null, s.name), h('div', { class: 'idc-id' }, 'ID: ' + o.idNo),
    h('div', { class: 'idc-rows' }, row('ថ្នាក់ • Class', info.cls), row('ភេទ • Gender', s.gender === 'F' ? 'ស្រី • F' : 'ប្រុស • M'), row('ថ្ងៃកំណើត • DOB', fmtDate(s.dob)), row('ទូរស័ព្ទ • Phone', s.phone)),
    o.stamp && o.showStamp ? h('img', { class: 'idc-stamp', src: o.stamp, alt: '' }) : null,
    h('div', { class: 'idc-foot' }, h('span', null, 'ឆ្នាំសិក្សា • Academic year'), ' ' + (o.year || '')));
}
function initIdCards() {
  buildSidebar('idcards.html');
  const root = document.getElementById('content'), students = load('students'), classes = load('classes');
  if (!students.length) { root.append(h('div', { class: 'card' }, 'សូមបន្ថែមសិស្សជាមុនសិន • Add students first')); return; }
  const st = { id: students[0].id, idNo: '', year: currentYearName(), theme: 'indigo', showStamp: true };
  const idFor = s => st.id === s.id && st.idNo ? st.idNo : (s.code || 'STD-' + String(students.findIndex(x => x.id === s.id) + 1).padStart(4, '0'));
  const prev = h('div', { class: 'zoomcard' });
  function render() {
    const s = byId(load('students'), st.id), photos = load('photos'), stamp = load('assets').stamp;
    prev.replaceChildren(idCardNode(s, { idNo: idFor(s), year: st.year, theme: st.theme, photo: photos[s.id], stamp, showStamp: st.showStamp }));
  }
  const bc = h('select', null, classes.map(c => h('option', { value: c.id }, c.name)));
  root.append(h('div', { class: 'studio' },
    h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'ប័ណ្ណសម្គាល់ខ្លួន • ID card studio'),
      ctl('សិស្ស • Student', selectEl(students.map(s => [s.id, studentLabel(s, classes)]), st.id, v => { st.id = v; st.idNo = ''; render(); })),
      ctl('លេខសម្គាល់ • ID number (blank = automatic)', inputEl('text', '', v => { st.idNo = v.trim(); render(); })),
      ctl('ឆ្នាំសិក្សា • Academic year', inputEl('text', st.year, v => { st.year = v; render(); })),
      ctl('ពណ៌ • Color theme', selectEl(THEMES, st.theme, v => { st.theme = v; render(); })),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { st.showStamp = e.target.checked; render(); } }), 'បង្ហាញត្រា • Show stamp'),
      h('div', { class: 'toolbar', style: 'margin-top:12px' },
        fileBtn('រូបថតសិស្ស • Student photo', f => readImage(f, 300, 'image/jpeg', url => { const p = load('photos'); p[st.id] = url; if (save('photos', p)) render(); })),
        fileBtn('ត្រាសាលា • School stamp', f => readImage(f, 220, 'image/png', url => { const a = load('assets'); a.stamp = url; if (save('assets', a)) render(); }))),
      h('button', { class: 'btn', type: 'button', onclick: () => printNode(prev.firstChild, 'A6 portrait') }, 'បោះពុម្ពប័ណ្ណនេះ • Print this card'),
      h('hr'), ctl('បោះពុម្ពទាំងថ្នាក់ • Print a whole class', bc),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => {
        const all = load('students'), photos = load('photos'), stamp = load('assets').stamp, list = all.filter(s => s.classId === bc.value);
        if (!list.length) { alert(t('ថ្នាក់នេះគ្មានសិស្ស • This class has no students')); return; }
        printNode(h('div', { class: 'cardsheet' }, list.map(s => idCardNode(s, { idNo: s.code || 'STD-' + String(all.indexOf(s) + 1).padStart(4, '0'), year: st.year, theme: st.theme, photo: photos[s.id], stamp, showStamp: st.showStamp }))), 'A4 portrait');
      } }, 'បោះពុម្ពទាំងថ្នាក់ • Print class sheet'),
      h('p', { class: 'muted' }, 'ព័ត៌មានដូចជាថ្ងៃកំណើត និងទូរស័ព្ទ កែនៅទំព័រសិស្ស • Edit date of birth and phone on the Students page. Use "Print → Save as PDF" for a PDF.')),
    h('div', { class: 'preview' }, prev)));
  render();
}

/* ===== certificate studio ===== */
const CERT_TITLES = [['honor', 'ប័ណ្ណសរសើរ • Certificate of Honor'], ['excellence', 'កិត្តិយសប័ណ្ណ • Certificate of Excellence'], ['achievement', 'ប័ណ្ណសមិទ្ធផល • Certificate of Achievement'], ['attendance', 'ប័ណ្ណសរសើរវត្តមានល្អ • Perfect Attendance']];
function certNode(o, s) {
  const sc = load('school'), info = studentInfo(s, load('classes'), load('rooms')), title = CERT_TITLES.find(x => x[0] === o.title), stamp = load('assets').stamp;
  return h('div', { class: 'sheet cert ' + o.orient + ' th-' + o.theme }, h('div', { class: 'cert-in' },
    h('div', { class: 'rh' }, logoEl(sc), h('div', null, h('b', null, sc.nameKm || sc.nameEn), h('div', null, sc.nameKm ? sc.nameEn : ''))),
    h('h1', null, title ? title[1] : ''), h('div', { class: 'cert-sub' }, 'ប្រគល់ជូន • Awarded to'),
    h('div', { class: 'cert-name' }, s.name), h('div', null, info.cls + (o.year ? ' — ' + o.year : '')),
    o.rank ? h('div', { class: 'cert-rank' }, o.rank) : null, h('p', { class: 'cert-reason' }, o.reason),
    h('div', { class: 'lsign' }, h('div', null, 'កាលបរិច្ឆេទ • Date', h('br'), fmtDate(o.date)), h('div', null, 'នាយកសាលា • Principal', h('br'), h('br'), h('b', null, o.principal))),
    o.showStamp && stamp ? h('img', { class: 'cert-stamp', src: stamp, alt: '' }) : null));
}
function initCertificates() {
  buildSidebar('certificates.html');
  const root = document.getElementById('content'), students = load('students'), classes = load('classes');
  if (!students.length) { root.append(h('div', { class: 'card' }, 'សូមបន្ថែមសិស្សជាមុនសិន • Add students first')); return; }
  const o = { id: students[0].id, title: 'honor', rank: '', reason: 'សម្រាប់ការខិតខំប្រឹងប្រែងសិក្សា និងទទួលបានលទ្ធផលល្អ • For outstanding effort and excellent results', date: todayStr(), principal: principalName(), orient: 'landscape', theme: 'amber', showStamp: true, year: currentYearName() };
  const wrap = h('div', { class: 'zoom' });
  function render() { wrap.replaceChildren(certNode(o, byId(load('students'), o.id))); }
  const reason = h('textarea', { rows: 3 }); reason.value = o.reason; reason.addEventListener('input', () => { o.reason = reason.value; render(); });
  root.append(h('div', { class: 'studio' },
    h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'ប័ណ្ណសរសើរ • Certificate studio'),
      ctl('សិស្ស • Student', selectEl(students.map(s => [s.id, studentLabel(s, classes)]), o.id, v => { o.id = v; render(); })),
      ctl('ប្រភេទប័ណ្ណ • Certificate type', selectEl(CERT_TITLES, o.title, v => { o.title = v; render(); })),
      ctl('លំដាប់ • Rank (optional, e.g. ទី១ • 1st)', inputEl('text', '', v => { o.rank = v; render(); })),
      ctl('មូលហេតុ • Reason', reason),
      ctl('ឆ្នាំសិក្សា • Academic year', inputEl('text', o.year, v => { o.year = v; render(); })),
      ctl('កាលបរិច្ឆេទ • Date', inputEl('date', o.date, v => { o.date = v || todayStr(); render(); })),
      ctl('នាយកសាលា • Principal name', inputEl('text', o.principal, v => { o.principal = v; render(); })),
      ctl('ទិសដៅ • Orientation', selectEl([['landscape', 'ផ្ដេក • Landscape'], ['portrait', 'បញ្ឈរ • Portrait']], o.orient, v => { o.orient = v; render(); })),
      ctl('ពណ៌ស៊ុម • Border color', selectEl([['amber', 'មាស • Gold'], ...THEMES.filter(x => x[0] !== 'amber')], o.theme, v => { o.theme = v; render(); })),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { o.showStamp = e.target.checked; render(); } }), 'បង្ហាញត្រា • Show stamp (upload it on the ID cards page)'),
      h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: () => printNode(wrap.firstChild, o.orient === 'landscape' ? 'A4 landscape' : 'A4 portrait') }, 'បោះពុម្ព / PDF • Print / PDF'))),
    h('div', { class: 'preview' }, wrap)));
  render();
}

/* ===== letters ===== */
const LETTER_TYPES = [['study', 'លិខិតបញ្ជាក់ការសិក្សា • Study certificate'], ['conduct', 'លិខិតបញ្ជាក់ឥរិយាបថ • Conduct certificate'], ['leave', 'ពាក្យសុំច្បាប់ឈប់សម្រាក • Leave request'], ['transfer', 'លិខិតបញ្ជាក់ការផ្ទេរសិស្ស • Transfer letter']];
function letterBody(type, s, info, o) {
  const sc = load('school'), g = s.gender === 'F' ? 'ស្រី' : 'ប្រុស', school = sc.nameKm || sc.nameEn, who = 'សិស្សឈ្មោះ ' + s.name + ' ភេទ ' + g + (s.dob ? ' កើតនៅថ្ងៃទី ' + fmtDate(s.dob) : '');
  if (type === 'conduct') return 'សាលាបញ្ជាក់ថា៖ ' + who + ' កំពុងសិក្សានៅថ្នាក់ ' + info.cls + ' ឆ្នាំសិក្សា ' + o.year + ' នៃ' + school + ' មានឥរិយាបថល្អ គោរពវិន័យសាលា និងចេះសាមគ្គីជាមួយមិត្តរួមថ្នាក់។\nលិខិតនេះចេញឲ្យដើម្បីប្រើប្រាស់តាមការចាំបាច់។';
  if (type === 'leave') return 'ខ្ញុំបាទ/នាងខ្ញុំឈ្មោះ ' + s.name + ' សិស្សថ្នាក់ ' + info.cls + ' សូមគោរពសុំច្បាប់ឈប់សម្រាក ' + (o.reason || '..........') + '។\nសូមលោកនាយក លោកគ្រូ អ្នកគ្រូ មេត្តាអនុញ្ញាតតាមសំណើនេះ។ ខ្ញុំសូមអរគុណ។';
  if (type === 'transfer') return 'សាលាបញ្ជាក់ថា៖ ' + who + ' បានសិក្សានៅថ្នាក់ ' + info.cls + ' ឆ្នាំសិក្សា ' + o.year + ' នៃ' + school + '។\nតាមសំណូមពររបស់អាណាព្យាបាល សាលាយល់ព្រមឲ្យសិស្សខាងលើធ្វើការផ្ទេរទៅសិក្សានៅសាលាផ្សេង' + (o.reason ? ' ដោយសារ' + o.reason : '') + '។';
  return 'សាលាបញ្ជាក់ថា៖ ' + who + ' បច្ចុប្បន្នកំពុងសិក្សានៅថ្នាក់ ' + info.cls + ' ឆ្នាំសិក្សា ' + o.year + ' នៃ' + school + '។\nលិខិតបញ្ជាក់នេះចេញឲ្យដើម្បីប្រើប្រាស់ជាភស្តុតាងតាមការចាំបាច់។';
}
function letterNode(o, s, body) {
  const sc = load('school'), type = LETTER_TYPES.find(x => x[0] === o.type);
  return h('div', { class: 'sheet letter' },
    h('div', { class: 'lh' }, h('div', { class: 'left' }, h('div', { class: 'moul' }, sc.nameKm || sc.nameEn), h('div', null, sc.nameKm ? sc.nameEn : ''), h('div', null, h('span', null, 'លេខ • No.'), ': ' + o.ref)),
      h('div', { class: 'right' }, h('div', { class: 'moul' }, 'ព្រះរាជាណាចក្រកម្ពុជា'), h('div', { class: 'moul' }, 'ជាតិ សាសនា ព្រះមហាក្សត្រ'))),
    h('h2', null, type ? type[1] : ''), h('div', { class: 'lbody' }, body),
    h('div', { class: 'lsign' }, h('div'), h('div', null, khDate(o.date), h('br'), 'នាយកសាលា • Principal', h('br'), h('br'), h('br'), h('b', null, o.principal))));
}
function initLetters() {
  buildSidebar('letters.html');
  const root = document.getElementById('content'), students = load('students'), classes = load('classes');
  if (!students.length) { root.append(h('div', { class: 'card' }, 'សូមបន្ថែមសិស្សជាមុនសិន • Add students first')); return; }
  const nextRef = () => String(Math.max(0, ...load('letters').map(l => parseInt(l.ref, 10) || 0)) + 1).padStart(3, '0') + '/' + String(new Date().getFullYear()).slice(2);
  const o = { id: students[0].id, type: 'study', date: todayStr(), principal: principalName(), year: currentYearName(), reason: '', ref: nextRef() };
  const wrap = h('div', { class: 'zoom portraitzoom' }), body = h('textarea', { rows: 9 });
  function regenerate() { const s = byId(load('students'), o.id); body.value = letterBody(o.type, s, studentInfo(s, load('classes'), load('rooms')), o); render(); }
  function render() { wrap.replaceChildren(letterNode(o, byId(load('students'), o.id), body.value)); }
  body.addEventListener('input', render);
  const hist = h('tbody');
  function renderHist() {
    hist.replaceChildren();
    const st = load('students');
    load('letters').slice().reverse().forEach(l => { const s = byId(st, l.studentId), ty = LETTER_TYPES.find(x => x[0] === l.type); hist.append(h('tr', null, cell(l.ref), cell(ty ? ty[1] : l.type), cell(s ? s.name : '-'), cell(fmtDate(l.date)), h('td', { class: 'acts' }, h('button', { class: 'btn sm rose', type: 'button', onclick: () => removeItem('letters', 'letter', l.id, renderHist) }, 'លុប • Delete')))); });
  }
  root.append(h('div', { class: 'studio' },
    h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'លិខិតរដ្ឋបាល • Letters'),
      ctl('ប្រភេទលិខិត • Letter type', selectEl(LETTER_TYPES, o.type, v => { o.type = v; regenerate(); })),
      ctl('សិស្ស • Student', selectEl(students.map(s => [s.id, studentLabel(s, classes)]), o.id, v => { o.id = v; regenerate(); })),
      ctl('មូលហេតុ • Reason (for leave / transfer)', inputEl('text', '', v => { o.reason = v; regenerate(); })),
      ctl('ឆ្នាំសិក្សា • Academic year', inputEl('text', o.year, v => { o.year = v; regenerate(); })),
      ctl('កាលបរិច្ឆេទ • Date', inputEl('date', o.date, v => { o.date = v || todayStr(); render(); })),
      ctl('លេខលិខិត • Reference no.', inputEl('text', o.ref, v => { o.ref = v; render(); })),
      ctl('នាយកសាលា • Principal name', inputEl('text', o.principal, v => { o.principal = v; render(); })),
      ctl('អត្ថបទ (កែបាន) • Letter text (editable)', body),
      h('button', { class: 'btn', type: 'button', onclick: () => { const l = load('letters'); l.push({ id: uid(), ref: o.ref, type: o.type, studentId: o.id, date: o.date }); save('letters', l); printNode(wrap.firstChild, 'A4 portrait'); o.ref = nextRef(); renderHist(); render(); } }, 'បោះពុម្ព / PDF • Print / PDF')),
    h('div', { class: 'preview' }, wrap)),
    h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'ប្រវត្តិលិខិតដែលបានចេញ • Issued letters'),
      h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, ['លេខ • No.', 'ប្រភេទ • Type', 'សិស្ស • Student', 'កាលបរិច្ឆេទ • Date', ''].map(x => h('th', null, x)))), hist))));
  regenerate(); renderHist();
}
