(() => {
  'use strict';
  const API = '/api/v1/marks';
  const $ = (id) => document.getElementById(id);
  const state = { all: [], view: 'overview', page: 1, pageSize: 8, reportMode: 'threshold', deleteId: null };
  const markModal = new bootstrap.Modal($('markModal'));
  const deleteModal = new bootstrap.Modal($('deleteModal'));

  const TITLES = {
    overview: ['Overview', 'Class performance at a glance'],
    records: ['Records', 'Add, edit and manage every mark'],
    reports: ['Reports', 'Filter and rank results straight from the API']
  };

  /* ---------- helpers ---------- */
  async function request(url, options = {}) {
    let res;
    try { res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); }
    catch (e) { setStatus(false); throw new Error('Cannot reach the server. Check that the Spring Boot app is running.'); }
    setStatus(true);
    if (res.status === 204) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = data && data.errors && data.errors.length ? data.errors.join(' ') : (data && data.message);
      throw new Error(detail || `Request failed (${res.status})`);
    }
    return data;
  }
  function setStatus(ok) {
    $('statusDot').className = 'dot ' + (ok ? 'ok' : 'err');
    $('statusText').textContent = ok ? 'API connected' : 'API offline';
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tone = (m) => (m >= 75 ? 'high' : m >= 40 ? 'mid' : 'low');
  const grade = (m) => (m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B' : m >= 60 ? 'C' : m >= 40 ? 'D' : 'F');
  const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

  function toast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type === 'success' ? 'success' : 'danger'} border-0`;
    el.setAttribute('role', 'alert');
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(message)}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
    $('toasts').appendChild(el);
    el.addEventListener('hidden.bs.toast', () => el.remove());
    new bootstrap.Toast(el, { delay: 3500 }).show();
  }

  /* ---------- shared row renderer ---------- */
  function rowHtml(r, i, { actions, rank }) {
    const t = tone(r.marks);
    const badge = rank ? `<span class="rank r${i + 1}">${i + 1}</span>` : '';
    return `<tr>
      <td class="cell-id">${r.studentId}</td>
      <td><div class="student">${badge}<span class="avatar">${esc(initials(r.studentName))}</span>${esc(r.studentName)}</div></td>
      <td><span class="subject-tag">${esc(r.subject)}</span></td>
      <td><div class="mark-cell"><span class="mark-num t-${t}">${r.marks}</span>
        <span class="mark-bar" aria-hidden="true"><span class="f-${t}" style="width:${r.marks}%"></span></span>
        <span class="grade g-${t}">${grade(r.marks)}</span></div></td>
      <td>${fmtDate(r.examDate)}</td>
      ${actions ? `<td class="text-end text-nowrap">
        <button class="icon-btn me-1" data-edit="${r.studentId}" title="Edit" aria-label="Edit ${esc(r.studentName)}"><i class="bi bi-pencil"></i></button>
        <button class="icon-btn danger" data-del="${r.studentId}" title="Delete" aria-label="Delete ${esc(r.studentName)}"><i class="bi bi-trash"></i></button></td>` : ''}
    </tr>`;
  }

  /* ---------- data loading ---------- */
  async function loadAll() {
    try {
      state.all = await request(API);
    } catch (e) { state.all = []; toast(e.message, 'error'); }
    const subjects = [...new Set(state.all.map((r) => r.subject))].sort();
    $('subjectList').innerHTML = subjects.map((s) => `<option value="${esc(s)}">`).join('');
    const sel = $('subjectSelect'), keep = sel.value;
    sel.innerHTML = '<option value="">All subjects</option>' + subjects.map((s) => `<option>${esc(s)}</option>`).join('');
    sel.value = subjects.includes(keep) ? keep : '';
    const rs = $('repSubject'), keepR = rs.value;
    rs.innerHTML = subjects.length ? subjects.map((s) => `<option>${esc(s)}</option>`).join('') : '<option value="">No subjects yet</option>';
    if (subjects.includes(keepR)) rs.value = keepR;
    renderRecords();
    loadOverview();
    if (state.view === 'reports') runReport();
  }

  /* ---------- overview (uses /reports/summary and /reports/top) ---------- */
  async function loadOverview() {
    try {
      const [s, top] = await Promise.all([request(`${API}/reports/summary`), request(`${API}/reports/top?limit=5`)]);
      $('kTotal').textContent = s.totalRecords;
      $('kAvg').textContent = s.totalRecords ? s.averageMarks.toFixed(1) : '–';
      $('kMax').textContent = s.totalRecords ? s.highestMarks : '–';
      $('kMin').textContent = s.totalRecords ? `Lowest: ${s.lowestMarks}` : '';
      $('kPass').textContent = s.totalRecords ? s.passPercentage.toFixed(0) + '%' : '–';

      $('subjectBars').innerHTML = s.subjects.length ? s.subjects.map((x) => `
        <div class="bar-row">
          <span class="lbl" title="${esc(x.subject)}">${esc(x.subject)}</span>
          <span class="bar-track"><span class="bar-fill f-${tone(x.average)}" style="width:${x.average}%"></span></span>
          <span class="val">${x.average.toFixed(0)}</span>
        </div>`).join('') + '<div class="bar-note">Average out of 100 across all students in each subject.</div>'
        : '<div class="empty">No data yet. Add a mark to see subject averages.</div>';

      $('topList').innerHTML = top.length ? top.map((r, i) => `
        <li><span class="rank r${i + 1}">${i + 1}</span>
          <span class="who"><b>${esc(r.studentName)}</b><small>${esc(r.subject)}</small></span>
          <span class="mark-num t-${tone(r.marks)}">${r.marks}</span></li>`).join('')
        : '<li class="empty w-100">No scores yet.</li>';
    } catch (e) { toast(e.message, 'error'); }
  }

  /* ---------- records ---------- */
  const sorters = {
    id: (a, b) => b.studentId - a.studentId,
    marksDesc: (a, b) => b.marks - a.marks,
    marksAsc: (a, b) => a.marks - b.marks,
    name: (a, b) => a.studentName.localeCompare(b.studentName),
    date: (a, b) => b.examDate.localeCompare(a.examDate)
  };
  function filteredRecords() {
    const q = $('searchBox').value.trim().toLowerCase(), sub = $('subjectSelect').value;
    return state.all
      .filter((r) => (!sub || r.subject === sub) && (!q || r.studentName.toLowerCase().includes(q) || r.subject.toLowerCase().includes(q)))
      .sort(sorters[$('sortSelect').value]);
  }
  function renderRecords() {
    const rows = filteredRecords();
    const pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * state.pageSize;
    $('recBody').innerHTML = rows.slice(start, start + state.pageSize).map((r, i) => rowHtml(r, i, { actions: true })).join('');
    const empty = $('recEmpty');
    empty.classList.toggle('d-none', rows.length > 0);
    if (!rows.length) empty.textContent = state.all.length ? 'No records match your filters.' : 'No marks yet. Choose Add mark to enter the first one.';
    $('pagerInfo').textContent = rows.length ? `Showing ${start + 1}–${Math.min(start + state.pageSize, rows.length)} of ${rows.length}` : '0 records';
    $('prevPage').disabled = state.page <= 1;
    $('nextPage').disabled = state.page >= pages;
  }
  function exportCsv() {
    const rows = filteredRecords();
    if (!rows.length) return toast('There is nothing to export.', 'error');
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = ['ID,Student,Subject,Marks,Exam date', ...rows.map((r) => [r.studentId, q(r.studentName), q(r.subject), r.marks, r.examDate].join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'student-marks.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ---------- reports (each one calls its own endpoint) ---------- */
  async function runReport() {
    const m = state.reportMode;
    let url;
    if (m === 'threshold') url = `${API}/reports/threshold?minMarks=${encodeURIComponent($('repMin').value)}`;
    else if (m === 'subject') url = `${API}/reports/subject?subject=${encodeURIComponent($('repSubject').value)}`;
    else url = `${API}/reports/top?limit=${encodeURIComponent($('repLimit').value)}`;
    $('repEndpoint').textContent = 'GET ' + url;
    let rows = [], msg = '';
    try { rows = await request(url); } catch (e) { msg = e.message; toast(e.message, 'error'); }
    $('repBody').innerHTML = rows.map((r, i) => rowHtml(r, i, { rank: m === 'top' })).join('');
    $('repCount').textContent = rows.length ? `${rows.length} result${rows.length > 1 ? 's' : ''}` : '';
    const empty = $('repEmpty');
    empty.classList.toggle('d-none', rows.length > 0);
    if (!rows.length) empty.textContent = msg || 'No students match this report.';
  }
  function setReport(mode) {
    state.reportMode = mode;
    document.querySelectorAll('[data-report]').forEach((b) => b.classList.toggle('active', b.dataset.report === mode));
    document.querySelectorAll('.param').forEach((p) => p.classList.toggle('d-none', p.dataset.for !== mode));
    runReport();
  }

  /* ---------- navigation ---------- */
  function showView(v) {
    if (!TITLES[v]) v = 'overview';
    state.view = v;
    Object.keys(TITLES).forEach((k) => $('view-' + k).classList.toggle('d-none', k !== v));
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    $('pageTitle').textContent = TITLES[v][0];
    $('pageSub').textContent = TITLES[v][1];
    closeMenu();
    history.replaceState(null, '', '#' + v);
    if (v === 'reports') runReport();
  }
  const closeMenu = () => { $('sidebar').classList.remove('open'); $('backdrop').classList.remove('show'); };

  /* ---------- add / edit ---------- */
  const form = $('markForm');
  function openForm(row) {
    form.classList.remove('was-validated');
    $('formError').classList.add('d-none');
    $('markModalTitle').textContent = row ? 'Edit mark' : 'Add mark';
    $('studentId').value = row ? row.studentId : '';
    $('studentName').value = row ? row.studentName : '';
    $('subject').value = row ? row.subject : '';
    $('marks').value = row ? row.marks : '';
    $('examDate').value = row ? row.examDate : new Date().toISOString().slice(0, 10);
    markModal.show();
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.classList.add('was-validated');
    const marks = Number($('marks').value);
    if (!form.checkValidity() || !Number.isInteger(marks) || !$('subject').value.trim() || !$('studentName').value.trim()) return;
    const id = $('studentId').value;
    const payload = { studentName: $('studentName').value.trim(), subject: $('subject').value.trim(), marks, examDate: $('examDate').value };
    $('btnSave').disabled = true;
    try {
      await request(id ? `${API}/${id}` : API, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      markModal.hide();
      toast(id ? 'Mark updated.' : 'Mark added.');
      await loadAll();
    } catch (err) {
      $('formError').textContent = err.message;
      $('formError').classList.remove('d-none');
    } finally { $('btnSave').disabled = false; }
  });

  $('btnConfirmDelete').addEventListener('click', async () => {
    try {
      await request(`${API}/${state.deleteId}`, { method: 'DELETE' });
      deleteModal.hide(); toast('Mark deleted.'); await loadAll();
    } catch (err) { deleteModal.hide(); toast(err.message, 'error'); }
  });

  /* ---------- events ---------- */
  $('btnAdd').addEventListener('click', () => openForm(null));
  document.querySelectorAll('.nav-item').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));
  $('menuBtn').addEventListener('click', () => { $('sidebar').classList.add('open'); $('backdrop').classList.add('show'); });
  $('backdrop').addEventListener('click', closeMenu);
  ['searchBox', 'subjectSelect', 'sortSelect'].forEach((id) => $(id).addEventListener('input', () => { state.page = 1; renderRecords(); }));
  $('prevPage').addEventListener('click', () => { state.page--; renderRecords(); });
  $('nextPage').addEventListener('click', () => { state.page++; renderRecords(); });
  $('btnCsv').addEventListener('click', exportCsv);
  document.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', () => setReport(b.dataset.report)));
  $('btnRun').addEventListener('click', runReport);
  $('repSubject').addEventListener('change', runReport);
  ['repMin', 'repLimit'].forEach((id) => $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') runReport(); }));

  $('recBody').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
    const id = Number((edit || del || {}).dataset ? (edit ? edit.dataset.edit : del.dataset.del) : NaN);
    const row = state.all.find((r) => r.studentId === id);
    if (!row) return;
    if (edit) openForm(row);
    else {
      state.deleteId = row.studentId;
      $('deleteText').textContent = `${row.studentName}'s ${row.subject} mark (${row.marks}) will be removed permanently.`;
      deleteModal.show();
    }
  });

  showView(location.hash.replace('#', '') || 'overview');
  loadAll();
})();
