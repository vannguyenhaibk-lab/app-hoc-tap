/* === HTV_APP_FULL (KID PROFILES + TIMETABLE + SUPABASE SYNC + GEMINI BYOK CHAT) === */
const HTV_MAX_KIDS = 5;
const HTV_STORAGE_KEY = 'HTV_STATE_V1';
const HTV_DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

window.state = window.state || {
  level: 'tieuhoc',
  grade: 3,
  subject: 'Toán',
  lessonId: null,
  tab: 'tasks',
  familyCode: 'GIADINH123',
  roleMode: 'kid',
  statusFilter: 'pending',
  categoryFilter: 'all',
  activeKidId: 'kid-1',
  kids: [
    { id: 'kid-1', name: 'An Phú', grade: 3, stars: 0 },
    { id: 'kid-2', name: 'HUY ANH', grade: 6, stars: 0 }
  ],
  tasks: [],
  timetable: [],
  chatMain: [],
  chatDrawer: []
};

/* === HÀM TIỆN ÍCH CƠ BẢN (KHÔI PHỤC ĐẦY ĐỦ) === */
function htvEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function htvEscapeAttr(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;
  msgEl.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(function () {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2800);
}

function showCelebration(starsText) {
  const banner = document.getElementById('celebration-banner');
  const starsEl = document.getElementById('celebration-stars');
  if (!banner) return;
  if (starsEl) starsEl.textContent = starsText || '+5';
  banner.classList.remove('hidden');
  banner.classList.add('flex');
  clearTimeout(showCelebration._timer);
  showCelebration._timer = setTimeout(function () {
    banner.classList.add('hidden');
    banner.classList.remove('flex');
  }, 2600);
}

function saveState() {
  try {
    localStorage.setItem(HTV_STORAGE_KEY, JSON.stringify({
      familyCode: state.familyCode,
      roleMode: state.roleMode,
      activeKidId: state.activeKidId,
      kids: state.kids,
      tasks: state.tasks,
      timetable: state.timetable,
      updatedAt: Date.now()
    }));
  } catch (_) {}
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(HTV_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.familyCode) state.familyCode = String(parsed.familyCode).trim().toUpperCase();
    if (parsed.roleMode) state.roleMode = parsed.roleMode;
    if (Array.isArray(parsed.kids) && parsed.kids.length) state.kids = parsed.kids;
    if (Array.isArray(parsed.tasks)) state.tasks = parsed.tasks;
    if (Array.isArray(parsed.timetable)) state.timetable = parsed.timetable;
    if (parsed.activeKidId) state.activeKidId = parsed.activeKidId;
  } catch (_) {}
}

function htvEnsureKidsState() {
  if (!window.state || typeof window.state !== 'object') {
    window.state = {};
  }
  if (!Array.isArray(state.kids) || state.kids.length === 0) {
    state.kids = [{ id: 'kid-1', name: 'An Phú', grade: 3, stars: 0 }];
  }
  if (!Array.isArray(state.tasks)) {
    state.tasks = [];
  }
  if (!Array.isArray(state.timetable)) {
    state.timetable = [];
  }
  if (!state.activeKidId || !state.kids.some(function (k) { return k.id === state.activeKidId; })) {
    state.activeKidId = state.kids[0].id;
  }
}

/* === ĐÃ TẮT SUPABASE: LƯU DỮ LIỆU CỤC BỘ TRÊN MÁY (localStorage) === */
function setSyncStatus(text, isLive) {
  const el = document.getElementById('task-sync-status');
  if (!el) return;
  el.innerHTML = '<span class="w-2 h-2 rounded-full bg-slate-300"></span> ' + htvEscapeHtml(text || 'Lưu trên máy này');
}

async function syncFamilyDataToCloud() {
  saveState();
  setSyncStatus('Lưu trên máy này', false);
}

async function loadSyncedFamilyData() {
  setSyncStatus('Lưu trên máy này', false);
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
}

function startSupabaseFamilySync() {}

async function applyFamilySyncCode() {
  saveState();
  setSyncStatus('Lưu trên máy này', false);
  showToast('Đã tắt đồng bộ Supabase — dữ liệu đang lưu trực tiếp trên máy này.');
}

function htvPersistAndSync(toastMessage) {
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
  if (toastMessage) showToast(toastMessage);
}

function selectKidProfile(kidId) {
  htvEnsureKidsState();
  if (!state.kids.some(function (k) { return k.id === kidId; })) return;
  state.activeKidId = kidId;
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
  if (state.tab === 'ai') renderAiMessages('main');
}

function openAddKidModal() {
  htvEnsureKidsState();
  if (state.kids.length >= HTV_MAX_KIDS) {
    showToast('Tối đa ' + HTV_MAX_KIDS + ' hồ sơ bé.');
    return;
  }
  const modal = document.getElementById('add-kid-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeAddKidModal() {
  const modal = document.getElementById('add-kid-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function handleAddKidSubmit(event) {
  event.preventDefault();
  htvEnsureKidsState();
  if (state.kids.length >= HTV_MAX_KIDS) {
    showToast('Tối đa ' + HTV_MAX_KIDS + ' hồ sơ bé.');
    return;
  }
  const nameInput = document.getElementById('new-kid-name');
  const gradeSelect = document.getElementById('new-kid-grade');
  const name = String((nameInput && nameInput.value) || '').trim();
  const grade = Math.min(12, Math.max(1, parseInt((gradeSelect && gradeSelect.value) || '3', 10) || 3));
  if (!name) return;

  const newKid = {
    id: 'kid-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    name: name,
    grade: grade,
    stars: 0
  };
  state.kids.push(newKid);
  state.activeKidId = newKid.id;
  if (nameInput) nameInput.value = '';
  closeAddKidModal();
  htvPersistAndSync('Đã thêm hồ sơ ' + name + ' (Lớp ' + grade + ').');
}

function renameKidProfile(kidId) {
  htvEnsureKidsState();
  const kid = state.kids.find(function (k) { return k.id === kidId; });
  if (!kid) return;

  const nextName = (window.prompt('Sửa tên bé:', kid.name || '') || '').trim();
  if (!nextName) return;

  const nextGradeRaw = window.prompt('Sửa lớp (1–12):', String(kid.grade || 3));
  const nextGrade = Math.min(12, Math.max(1, parseInt(nextGradeRaw, 10) || kid.grade || 3));

  kid.name = nextName;
  kid.grade = nextGrade;
  htvPersistAndSync('Đã cập nhật ' + nextName + ' (Lớp ' + nextGrade + ').');
}

function deleteKidProfile(kidId) {
  htvEnsureKidsState();
  if (state.kids.length <= 1) {
    showToast('Cần giữ lại ít nhất 1 hồ sơ bé.');
    return;
  }
  const kid = state.kids.find(function (k) { return k.id === kidId; });
  if (!kid) return;

  const ok = window.confirm('Xóa hồ sơ "' + (kid.name || 'bé') + '"? Toàn bộ nhiệm vụ và TKB của bé này cũng sẽ bị xóa.');
  if (!ok) return;

  state.kids = state.kids.filter(function (k) { return k.id !== kidId; });
  state.tasks = state.tasks.filter(function (t) { return t.kidId !== kidId; });
  state.timetable = state.timetable.filter(function (item) { return item.kidId !== kidId; });
  if (state.activeKidId === kidId) {
    state.activeKidId = state.kids[0].id;
  }
  htvPersistAndSync('Đã xóa hồ sơ ' + (kid.name || 'bé') + '.');
}

function renderKidsSelector(containerId) {
  htvEnsureKidsState();
  const badge = document.getElementById('kid-count-badge');
  if (badge) badge.textContent = String(state.kids.length);

  const host = document.getElementById(containerId || 'task-kid-selector') || document.getElementById('kids-list');
  if (!host) return;

  host.innerHTML = state.kids.map(function (kid) {
    const active = kid.id === state.activeKidId;
    const safeId = htvEscapeAttr(kid.id);
    const cls = active
      ? 'border-teal-600 bg-teal-50 text-teal-900'
      : 'border-slate-200 bg-white text-slate-700';
    return (
      '<div onclick="selectKidProfile(\'' + safeId + '\')" class="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ' + cls + '">' +
        '<span>' + htvEscapeHtml(kid.name) + ' Lớp ' + (Number(kid.grade) || 1) + '</span>' +
        '<button type="button" onclick="event.stopPropagation(); renameKidProfile(\'' + safeId + '\')" class="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">Sửa</button>' +
        '<button type="button" onclick="event.stopPropagation(); deleteKidProfile(\'' + safeId + '\')" class="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700">Xóa</button>' +
      '</div>'
    );
  }).join('');
}

/* === THỜI KHÓA BIỂU === */
function handleAddTimetableSubmit(event) {
  event.preventDefault();
  htvEnsureKidsState();

  const subjectEl = document.getElementById('tkb-subject-input');
  const dayEl = document.getElementById('tkb-day-input');
  const slotEl = document.getElementById('tkb-slot-input');
  const noteEl = document.getElementById('tkb-note-input');

  const subject = String((subjectEl && subjectEl.value) || '').trim();
  if (!subject) return;

  const item = {
    id: 'tkb-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
    kidId: state.activeKidId,
    day: (dayEl && dayEl.value) || 'Thứ 2',
    slot: String((slotEl && slotEl.value) || 'Sáng - Tiết 1').trim() || 'Sáng - Tiết 1',
    subject: subject,
    note: String((noteEl && noteEl.value) || '').trim()
  };

  state.timetable.push(item);
  if (subjectEl) subjectEl.value = '';
  if (noteEl) noteEl.value = '';
  htvPersistAndSync('Đã lưu tiết ' + item.subject + ' (' + item.day + ').');
}

function deleteTimetableItem(itemId) {
  htvEnsureKidsState();
  state.timetable = state.timetable.filter(function (item) { return item.id !== itemId; });
  htvPersistAndSync('Đã xóa tiết học khỏi thời khóa biểu.');
}

function renderTimetableView() {
  htvEnsureKidsState();
  const activeKid = state.kids.find(function (k) { return k.id === state.activeKidId; }) || state.kids[0];

  const badge = document.getElementById('tkb-active-kid-badge');
  if (badge && activeKid) {
    badge.textContent = activeKid.name + ' • Lớp ' + (Number(activeKid.grade) || 1);
  }

  const roleLabel = document.getElementById('tkb-role-label');
  if (roleLabel) {
    roleLabel.textContent = state.roleMode === 'parent' ? 'Phụ huynh' : 'Chế độ Bé (xem & nhận TKB)';
  }

  renderKidsSelector('tkb-kid-selector');

  const container = document.getElementById('timetable-grid-container');
  if (!container) return;

  const kidItems = state.timetable.filter(function (item) {
    return activeKid && item.kidId === activeKid.id;
  });

  container.innerHTML = HTV_DAYS.map(function (day) {
    const dayItems = kidItems.filter(function (item) { return item.day === day; });
    const rowsHtml = dayItems.length
      ? dayItems.map(function (item) {
          return (
            '<div class="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">' +
              '<div>' +
                '<div class="text-[11px] font-bold text-indigo-700">' + htvEscapeHtml(item.slot) + '</div>' +
                '<div class="text-sm font-bold text-slate-800">' + htvEscapeHtml(item.subject) + '</div>' +
                (item.note ? '<div class="text-xs text-slate-500 mt-0.5">' + htvEscapeHtml(item.note) + '</div>' : '') +
              '</div>' +
              '<button type="button" onclick="deleteTimetableItem(\'' + htvEscapeAttr(item.id) + '\')" class="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Xóa</button>' +
            '</div>'
          );
        }).join('')
      : '<div class="text-xs text-slate-400 italic py-2">Chưa có tiết học</div>';

    return (
      '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2.5">' +
        '<div class="flex items-center justify-between border-b border-slate-100 pb-2">' +
          '<h4 class="font-extrabold text-sm text-slate-800">' + htvEscapeHtml(day) + '</h4>' +
          '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">' + dayItems.length + ' tiết</span>' +
        '</div>' +
        '<div class="space-y-2">' + rowsHtml + '</div>' +
      '</div>'
    );
  }).join('');
}

function renderTasksView() {
  htvEnsureKidsState();
  const activeKid = state.kids.find(function (k) { return k.id === state.activeKidId; }) || state.kids[0];
  const targetName = document.getElementById('form-target-kid-name');
  if (targetName && activeKid) targetName.textContent = activeKid.name;

  const starsEl = document.getElementById('kid-total-stars');
  if (starsEl && activeKid) starsEl.textContent = String(activeKid.stars || 0);

  const codeInput = document.getElementById('task-family-code-input');
  if (codeInput && state.familyCode) codeInput.value = state.familyCode;

  renderKidsSelector('task-kid-selector');

  const container = document.getElementById('task-list-container');
  if (!container) return;

  const catFilter = (document.getElementById('task-category-filter') || {}).value || 'all';
  const list = state.tasks.filter(function (t) {
    if (activeKid && t.kidId && t.kidId !== activeKid.id) return false;
    if (state.statusFilter === 'pending' && t.done) return false;
    if (state.statusFilter === 'done' && !t.done) return false;
    if (catFilter !== 'all' && t.category !== catFilter) return false;
    return true;
  });

  if (!list.length) {
    container.innerHTML = '<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Chưa có nhiệm vụ nào trong mục này.</div>';
    return;
  }

  container.innerHTML = list.map(function (t) {
    return (
      '<div class="bg-white rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-3">' +
        '<div>' +
          '<div class="text-xs font-bold text-teal-700">' + htvEscapeHtml(t.category || 'Học tập') + (t.subject ? ' • ' + htvEscapeHtml(t.subject) : '') + '</div>' +
          '<div class="font-bold text-slate-800 mt-0.5 ' + (t.done ? 'line-through text-slate-400' : '') + '">' + htvEscapeHtml(t.title) + '</div>' +
          '<div class="text-xs text-amber-700 font-semibold mt-1">Thưởng: +' + (Number(t.stars) || 5) + ' ⭐</div>' +
        '</div>' +
        '<button type="button" onclick="toggleTaskDone(\'' + htvEscapeAttr(t.id) + '\')" class="px-3 py-1.5 rounded-xl text-xs font-bold ' + (t.done ? 'bg-slate-100 text-slate-600' : 'bg-emerald-600 text-white') + '">' + (t.done ? 'Hoàn tác' : 'Xong') + '</button>' +
      '</div>'
    );
  }).join('');
}

function toggleTaskDone(taskId) {
  const task = state.tasks.find(function (t) { return t.id === taskId; });
  if (!task) return;
  task.done = !task.done;
  const delta = Number(task.stars) || 5;
  const kid = state.kids.find(function (k) { return k.id === task.kidId; });
  if (kid) {
    kid.stars = Math.max(0, (Number(kid.stars) || 0) + (task.done ? delta : -delta));
  }
  if (task.done) showCelebration('+' + delta);
  htvPersistAndSync(task.done ? 'Đã hoàn thành nhiệm vụ!' : 'Đã chuyển lại trạng thái chờ.');
}

function handleAddTaskSubmit(event) {
  event.preventDefault();
  htvEnsureKidsState();
  const titleEl = document.getElementById('task-title-input');
  const title = String((titleEl && titleEl.value) || '').trim();
  if (!title) return;

  const task = {
    id: 'task-' + Date.now(),
    kidId: state.activeKidId,
    title: title,
    category: (document.getElementById('task-category-input') || {}).value || 'Học tập',
    subject: (document.getElementById('task-subject-input') || {}).value || '',
    priority: (document.getElementById('task-priority-input') || {}).value || 'Bình thường',
    stars: Math.max(1, parseInt((document.getElementById('task-stars-input') || {}).value || '5', 10) || 5),
    done: false
  };
  state.tasks.unshift(task);
  if (titleEl) titleEl.value = '';
  htvPersistAndSync('Đã giao nhiệm vụ mới.');
}

function setTaskRoleMode(mode) {
  state.roleMode = mode;
  const formCard = document.getElementById('parent-task-form-card');
  const tkbFormCard = document.getElementById('parent-timetable-form-card');
  const kidBtn = document.getElementById('role-btn-kid');
  const parentBtn = document.getElementById('role-btn-parent');
  if (formCard) formCard.classList.toggle('hidden', mode !== 'parent');
  if (tkbFormCard) tkbFormCard.classList.toggle('hidden', mode !== 'parent');
  if (kidBtn) kidBtn.className = mode === 'kid'
    ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm flex items-center gap-1.5'
    : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-1.5';
  if (parentBtn) parentBtn.className = mode === 'parent'
    ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm flex items-center gap-1.5'
    : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-1.5';
  renderTimetableView();
}

function setTaskStatusFilter(filter) {
  state.statusFilter = filter;
  ['pending', 'done', 'all'].forEach(function (k) {
    const btn = document.getElementById('tfilter-' + k);
    if (!btn) return;
    btn.className = k === filter
      ? 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-white'
      : 'px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-slate-600 border border-slate-200';
  });
  renderTasksView();
}

function switchTab(tab) {
  state.tab = tab;
  ['learn', 'advanced', 'tasks', 'timetable', 'ai'].forEach(function (t) {
    const sec = document.getElementById('view-' + t);
    if (sec) sec.classList.toggle('hidden', t !== tab);
    const nav = document.getElementById('nav-' + t);
    if (nav) {
      nav.className = t === tab
        ? 'nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 bg-white text-blue-700 shadow-sm'
        : 'nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 text-slate-600';
    }
    const mnav = document.getElementById('mnav-' + t);
    if (mnav) {
      mnav.className = t === tab
        ? 'mnav-btn flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl text-blue-700 font-bold'
        : 'mnav-btn flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl text-slate-500 font-medium';
    }
  });
  if (tab === 'tasks') renderTasksView();
  if (tab === 'timetable') renderTimetableView();
  if (tab === 'learn') renderLearnView();
  if (tab === 'advanced') renderAdvancedView();
  if (tab === 'ai') renderAiMessages('main');
  htvBindHeaderParentTap();
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function openZaloTaskModal() {
  const m = document.getElementById('zalo-task-modal');
  if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}
function closeZaloTaskModal() {
  const m = document.getElementById('zalo-task-modal');
  if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}
function parseAndAddTasksFromZalo() {
  const ta = document.getElementById('zalo-task-text');
  const lines = String((ta && ta.value) || '').split(/\r?\n/).map(function (s) { return s.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean);
  if (!lines.length) return;
  lines.forEach(function (line, idx) {
    state.tasks.unshift({
      id: 'zalo-' + Date.now() + '-' + idx,
      kidId: state.activeKidId,
      title: line,
      category: /soạn|sách|vở/i.test(line) ? 'Soạn sách vở' : (/nhà|dọn|quét/i.test(line) ? 'Việc nhà' : 'Học tập'),
      stars: 5,
      done: false
    });
  });
  if (ta) ta.value = '';
  closeZaloTaskModal();
  htvPersistAndSync('Đã thêm ' + lines.length + ' nhiệm vụ từ Zalo.');
}

/* === NẠP DỮ LIỆU & HIỂN THỊ KIẾN THỨC (LỚP 1-12) === */
const HTV_LEVEL_GRADES = {
  tieuhoc: [1, 2, 3, 4, 5],
  thcs: [6, 7, 8, 9],
  thpt: [10, 11, 12]
};

const HTV_LEVEL_LABELS = {
  tieuhoc: 'Tiểu học',
  thcs: 'THCS',
  thpt: 'THPT'
};

const HTV_SUBJECT_LABELS = {
  toan: 'Toán',
  tiengviet: 'Tiếng Việt',
  nguvan: 'Ngữ văn',
  tienganh: 'Tiếng Anh',
  tnxh: 'Tự nhiên & Xã hội',
  khoahoc: 'Khoa học',
  khtn: 'KHTN',
  tinhoc: 'Tin học',
  congnghe: 'Công nghệ',
  daoduc: 'Đạo đức',
  gdcd: 'GDCD',
  lichsu: 'Lịch sử',
  diali: 'Địa lí',
  lsdl: 'Lịch sử & Địa lí',
  vatli: 'Vật lí',
  hoahoc: 'Hoá học',
  sinhhoc: 'Sinh học'
};

function htvGetSubjectLabel(key) {
  const k = String(key || '').toLowerCase();
  return HTV_SUBJECT_LABELS[k] || (k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Khác');
}

function htvGetLevelForGrade(grade) {
  const g = Number(grade) || 3;
  if (g <= 5) return 'tieuhoc';
  if (g <= 9) return 'thcs';
  return 'thpt';
}

function htvGetLoadedGradeSubjects(grade) {
  const db = window.LESSON_DATABASE || {};
  const prefix = String(grade) + '_';
  return Object.keys(db)
    .filter(function (k) { return k.indexOf(prefix) === 0 && Array.isArray(db[k]) && db[k].length > 0; })
    .map(function (k) { return k.slice(prefix.length); });
}

async function loadGradeDataFiles(grades) {
  window.LESSON_DATABASE = window.LESSON_DATABASE || {};
  const list = Array.isArray(grades) && grades.length ? grades : [3, 6];
  await Promise.all(list.map(function (g) {
    return new Promise(function (resolve) {
      const script = document.createElement('script');
      script.src = 'data-lop' + g + '.js';
      script.async = true;
      script.onload = function () { resolve(); };
      script.onerror = function () { resolve(); };
      document.head.appendChild(script);
    });
  }));
}

function updateHeaderLevelAndGrades() {
  const lvl = state.level || htvGetLevelForGrade(state.grade);
  ['tieuhoc', 'thcs', 'thpt'].forEach(function (l) {
    const btn = document.getElementById('lvl-' + l);
    if (!btn) return;
    btn.className = l === lvl
      ? 'lvl-btn px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap bg-blue-600 text-white shadow-sm'
      : 'lvl-btn px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap bg-white text-slate-600 border border-slate-200';
  });

  const badge = document.getElementById('current-grade-badge');
  if (badge) {
    badge.textContent = 'Lớp ' + (Number(state.grade) || 3) + ' • ' + (HTV_LEVEL_LABELS[lvl] || 'Tiểu học');
  }

  const gradeSel = document.getElementById('grade-selector');
  if (!gradeSel) return;
  const grades = HTV_LEVEL_GRADES[lvl] || [1, 2, 3, 4, 5];
  gradeSel.innerHTML = grades.map(function (g) {
    const active = Number(state.grade) === g;
    const hasData = htvGetLoadedGradeSubjects(g).length > 0;
    const cls = active
      ? 'px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-slate-900 text-white'
      : (hasData
          ? 'px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-white text-blue-700 border border-blue-200'
          : 'px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-slate-100 text-slate-400 border border-slate-200');
    return '<button type="button" onclick="selectGrade(' + g + ')" class="' + cls + '">Lớp ' + g + (hasData ? '' : '') + '</button>';
  }).join('');
}

function htvSyncActiveKidByGrade(grade) {
  const g = Number(grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matched = kids.find(function (k) { return Number(k.grade) === g; });
  const prevKidId = state.activeKidId;
  if (matched) {
    state.activeKidId = matched.id;
  }
  if (state.aiPrevId && prevKidId !== state.activeKidId) {
    state.aiPrevId.main = null;
    state.aiPrevId.drawer = null;
  }
  if (typeof saveState === 'function') saveState();
  if (typeof renderAiMessages === 'function') {
    renderAiMessages('main');
    renderAiMessages('drawer');
  }
}

function htvGetActiveAiProfile() {
  const currentGrade = Number(state.grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matchedByGrade = kids.find(function (k) { return Number(k.grade) === currentGrade; });
  if (matchedByGrade) {
    return { name: matchedByGrade.name, grade: currentGrade, isMatched: true };
  }
  return { name: 'bạn', grade: currentGrade, isMatched: false };
}

function selectLevel(level) {
  state.level = HTV_LEVEL_GRADES[level] ? level : 'tieuhoc';
  const grades = HTV_LEVEL_GRADES[state.level];
  if (grades.indexOf(Number(state.grade)) === -1) {
    const withData = grades.find(function (g) { return htvGetLoadedGradeSubjects(g).length > 0; });
    state.grade = withData || grades[0];
  }
  state.lessonId = null;
  state.subjectKey = null;
  htvSyncActiveKidByGrade(state.grade);
  renderLearnView();
}

function selectGrade(grade) {
  state.grade = Number(grade) || 3;
  state.level = htvGetLevelForGrade(state.grade);
  state.lessonId = null;
  state.subjectKey = null;
  htvSyncActiveKidByGrade(state.grade);
  renderLearnView();
}

function selectSubject(subjectKey) {
  state.subjectKey = subjectKey;
  state.lessonId = null;
  renderLearnView();
}

function selectLesson(lessonId) {
  state.lessonId = lessonId;
  renderLessonDetailAndPractice();
  renderLessonList();
}

function getCurrentLessons() {
  const db = window.LESSON_DATABASE || {};
  const subjects = htvGetLoadedGradeSubjects(state.grade);
  if (!subjects.length) return [];
  if (!state.subjectKey || subjects.indexOf(state.subjectKey) === -1) {
    state.subjectKey = subjects[0];
  }
  state.subject = htvGetSubjectLabel(state.subjectKey);
  return db[state.grade + '_' + state.subjectKey] || [];
}

function renderLearnView() {
  updateHeaderLevelAndGrades();
  const subjects = htvGetLoadedGradeSubjects(state.grade);
  const countEl = document.getElementById('subject-count');
  if (countEl) countEl.textContent = String(subjects.length);

  const grid = document.getElementById('subject-grid');
  if (grid) {
    if (!subjects.length) {
      grid.innerHTML =
        '<div class="col-span-full bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">' +
          'Chưa có dữ liệu bài học cho <strong>Lớp ' + Number(state.grade) + '</strong>. ' +
          'Hãy chọn lớp có dữ liệu (ví dụ <strong>Lớp 3</strong> hoặc <strong>Lớp 6</strong>) hoặc kiểm tra dòng đầu của file <code>data-lop' + Number(state.grade) + '.js</code> phải viết thường <code>window.LESSON_DATABASE</code>.' +
        '</div>';
    } else {
      if (!state.subjectKey || subjects.indexOf(state.subjectKey) === -1) {
        state.subjectKey = subjects[0];
      }
      grid.innerHTML = subjects.map(function (sk) {
        const active = sk === state.subjectKey;
        const lessonCount = (window.LESSON_DATABASE[state.grade + '_' + sk] || []).length;
        const cls = active
          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300';
        return (
          '<button type="button" onclick="selectSubject(\'' + htvEscapeAttr(sk) + '\')" class="p-3 rounded-xl border text-left transition ' + cls + '">' +
            '<div class="font-bold text-sm">' + htvEscapeHtml(htvGetSubjectLabel(sk)) + '</div>' +
            '<div class="text-[11px] ' + (active ? 'text-blue-100' : 'text-slate-400') + ' mt-0.5">' + lessonCount + ' bài học</div>' +
          '</button>'
        );
      }).join('');
    }
  }

  renderLessonList();
  renderLessonDetailAndPractice();
}

function renderLessonList() {
  const lessons = getCurrentLessons();
  const header = document.getElementById('topics-header');
  const badge = document.getElementById('topics-badge');
  const host = document.getElementById('lesson-list');
  if (header) header.textContent = state.subjectKey ? ('Môn ' + htvGetSubjectLabel(state.subjectKey) + ' • Lớp ' + state.grade) : 'Danh sách bài học';
  if (badge) badge.textContent = lessons.length + ' bài';
  if (!host) return;

  if (!lessons.length) {
    host.innerHTML = '<div class="p-5 text-sm text-slate-400 text-center">Chưa có bài học cho mục này.</div>';
    return;
  }

  if (!state.lessonId || !lessons.some(function (l) { return l.id === state.lessonId; })) {
    state.lessonId = lessons[0].id;
  }

  host.innerHTML = lessons.map(function (l, idx) {
    const active = l.id === state.lessonId;
    return (
      '<button type="button" onclick="selectLesson(\'' + htvEscapeAttr(l.id) + '\')" class="w-full text-left p-3.5 transition flex items-start gap-3 ' +
      (active ? 'bg-blue-50 border-l-4 border-blue-600' : 'hover:bg-slate-50') + '">' +
        '<span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ' +
        (active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600') + '">' + (idx + 1) + '</span>' +
        '<div class="min-w-0">' +
          '<div class="text-sm font-bold ' + (active ? 'text-blue-800' : 'text-slate-800') + '">' + htvEscapeHtml(l.title) + '</div>' +
          (l.duration ? '<div class="text-[11px] text-slate-400 mt-0.5">⏱ ' + htvEscapeHtml(l.duration) + '</div>' : '') +
        '</div>' +
      '</button>'
    );
  }).join('');
}

function renderLessonDetailAndPractice() {
  const lessons = getCurrentLessons();
  const detailCard = document.getElementById('lesson-detail-card');
  const practiceCard = document.getElementById('practice-card');
  if (!detailCard || !practiceCard) return;

  const lesson = lessons.find(function (l) { return l.id === state.lessonId; }) || lessons[0];
  if (!lesson) {
    detailCard.innerHTML = '<div class="p-6 text-sm text-slate-400 text-center">Chọn một lớp và môn học để xem nội dung bài học.</div>';
    practiceCard.innerHTML = '';
    return;
  }

  const summaryHtml = Array.isArray(lesson.summary)
    ? '<ul class="space-y-2 text-sm text-slate-700 list-disc pl-5">' +
        lesson.summary.map(function (s) { return '<li>' + htvEscapeHtml(s) + '</li>'; }).join('') +
      '</ul>'
    : '';

  const rememberHtml = lesson.remember
    ? '<div class="ex-note"><strong>💡 Ghi nhớ nhanh:</strong> ' + htvEscapeHtml(lesson.remember) + '</div>'
    : '';

  let exampleHtml = '';
  if (lesson.example) {
    const ex = lesson.example;
    const solHtml = Array.isArray(ex.solution)
      ? ex.solution.map(function (line) { return '<p>' + htvEscapeHtml(line) + '</p>'; }).join('')
      : '';
    exampleHtml =
      '<div class="textbook-example">' +
        '<div class="ex-label">' + htvEscapeHtml(ex.label || 'Ví dụ chuẩn') + '</div>' +
        (ex.problem ? '<div class="ex-problem">' + htvEscapeHtml(ex.problem) + '</div>' : '') +
        (solHtml ? '<div class="ex-solution">' + solHtml + '</div>' : '') +
        (ex.conclusion ? '<div class="ex-conclusion">Kết luận: ' + htvEscapeHtml(ex.conclusion) + '</div>' : '') +
      '</div>';
  }

  detailCard.innerHTML =
    '<div class="p-5 sm:p-6 space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">' +
        '<h3 class="text-lg sm:text-xl font-extrabold text-slate-900">' + htvEscapeHtml(lesson.title) + '</h3>' +
        (lesson.duration ? '<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">' + htvEscapeHtml(lesson.duration) + '</span>' : '') +
      '</div>' +
      summaryHtml +
      rememberHtml +
      exampleHtml +
    '</div>';

  // Practice card
  if (!lesson.practice) {
    practiceCard.innerHTML = '';
    return;
  }
  const p = lesson.practice;
  if (p.type === 'mcq' && Array.isArray(p.options)) {
    practiceCard.innerHTML =
      '<div class="p-5 sm:p-6 space-y-3">' +
        '<div class="text-xs font-bold uppercase tracking-wider text-emerald-700">✏️ Luyện tập trắc nghiệm</div>' +
        '<div class="text-sm font-bold text-slate-800">' + htvEscapeHtml(p.question) + '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
          p.options.map(function (opt, idx) {
            return '<button type="button" onclick="checkMcqAnswer(\'' + htvEscapeAttr(lesson.id) + '\', ' + idx + ')" class="mcq-opt text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 text-sm font-medium transition">' + htvEscapeHtml(opt) + '</button>';
          }).join('') +
        '</div>' +
        '<div id="mcq-feedback" class="hidden text-xs p-3 rounded-xl"></div>' +
      '</div>';
  } else {
    practiceCard.innerHTML =
      '<div class="p-5 sm:p-6 space-y-3">' +
        '<div class="text-xs font-bold uppercase tracking-wider text-indigo-700">📝 Luyện tập tự luận</div>' +
        '<div class="text-sm font-bold text-slate-800">' + htvEscapeHtml(p.question) + '</div>' +
        (p.hint ? '<div class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3"><strong>Gợi ý:</strong> ' + htvEscapeHtml(p.hint) + '</div>' : '') +
        '<button type="button" onclick="toggleEssaySampleAnswer()" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Xem đáp án mẫu</button>' +
        '<div id="essay-sample-answer" class="hidden text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3">' + htvEscapeHtml(p.sampleAnswer || '') + '</div>' +
      '</div>';
  }
}

function checkMcqAnswer(lessonId, pickedIndex) {
  const lessons = getCurrentLessons();
  const lesson = lessons.find(function (l) { return l.id === lessonId; });
  const fb = document.getElementById('mcq-feedback');
  if (!lesson || !lesson.practice || !fb) return;
  const ok = Number(pickedIndex) === Number(lesson.practice.answerIndex);
  fb.className = ok
    ? 'text-xs p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium'
    : 'text-xs p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-medium';
  fb.innerHTML = (ok ? '🎉 Chính xác! ' : '😅 Chưa đúng rồi, thử lại nhé! ') + htvEscapeHtml(lesson.practice.explanation || '');
}

function toggleEssaySampleAnswer() {
  const el = document.getElementById('essay-sample-answer');
  if (el) el.classList.toggle('hidden');
}

function handleKnowledgeSearch() {
  const input = document.getElementById('knowledge-search-input');
  const clearBtn = document.getElementById('btn-clear-search');
  const resultsEl = document.getElementById('knowledge-search-results');
  if (!input || !resultsEl) return;
  const q = input.value.trim().toLowerCase();
  if (clearBtn) clearBtn.classList.toggle('hidden', !q);
  if (!q) {
    resultsEl.classList.add('hidden');
    resultsEl.innerHTML = '';
    return;
  }

  const db = window.LESSON_DATABASE || {};
  const matches = [];
  Object.keys(db).forEach(function (key) {
    const parts = key.split('_');
    const grade = Number(parts[0]);
    const subjectKey = parts.slice(1).join('_');
    (db[key] || []).forEach(function (l) {
      const hay = (l.title + ' ' + (l.remember || '') + ' ' + (Array.isArray(l.summary) ? l.summary.join(' ') : '')).toLowerCase();
      if (hay.indexOf(q) !== -1) {
        matches.push({ grade: grade, subjectKey: subjectKey, lesson: l });
      }
    });
  });

  resultsEl.classList.remove('hidden');
  if (!matches.length) {
    resultsEl.innerHTML = '<div class="text-xs text-slate-400 py-2">Không tìm thấy bài học phù hợp.</div>';
    return;
  }
  resultsEl.innerHTML = matches.slice(0, 12).map(function (m) {
    return (
      '<button type="button" onclick="openSearchedLesson(' + m.grade + ', \'' + htvEscapeAttr(m.subjectKey) + '\', \'' + htvEscapeAttr(m.lesson.id) + '\')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 text-xs">' +
        '<span class="font-bold text-blue-700">Lớp ' + m.grade + ' • ' + htvEscapeHtml(htvGetSubjectLabel(m.subjectKey)) + '</span> — ' +
        '<span class="font-semibold text-slate-800">' + htvEscapeHtml(m.lesson.title) + '</span>' +
      '</button>'
    );
  }).join('');
}

function openSearchedLesson(grade, subjectKey, lessonId) {
  state.grade = Number(grade) || 3;
  state.level = htvGetLevelForGrade(state.grade);
  state.subjectKey = subjectKey;
  state.lessonId = lessonId;
  clearKnowledgeSearch();
  switchTab('learn');
}

function clearKnowledgeSearch() {
  const input = document.getElementById('knowledge-search-input');
  const clearBtn = document.getElementById('btn-clear-search');
  const resultsEl = document.getElementById('knowledge-search-results');
  if (input) input.value = '';
  if (clearBtn) clearBtn.classList.add('hidden');
  if (resultsEl) { resultsEl.classList.add('hidden'); resultsEl.innerHTML = ''; }
}

function renderAdvancedView() {
  const host = document.getElementById('advanced-list');
  if (!host) return;
  const db = window.ADVANCED_DATABASE || [];
  if (!Array.isArray(db) || !db.length) {
    host.innerHTML = '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Chưa có bộ đề Nâng cao &amp; HSG cho lớp này. Bạn có thể bấm nút <strong>Hỏi Gia sư</strong> ở góc trên để nhờ AI tạo bài tập phân hoá nhé!</div>';
    return;
  }
  const filter = (document.getElementById('hsg-level-filter') || {}).value || 'all';
  const items = db.filter(function (x) { return filter === 'all' || x.level === filter; });
  host.innerHTML = items.map(function (x) {
    return (
      '<div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">' +
        '<div class="text-xs font-bold text-amber-700">' + htvEscapeHtml(x.level || 'Nâng cao') + '</div>' +
        '<div class="font-bold text-slate-800">' + htvEscapeHtml(x.title || x.problem || '') + '</div>' +
      '</div>'
    );
  }).join('');
}

/* === AI GIA SƯ: HỖ TRỢ GROQ (SIÊU NHANH) + GEMINI (BYOK - LƯU KEY TRÊN ĐIỆN THOẠI) === */
const HTV_GEMINI_KEY_STORAGE = 'HTV_GEMINI_API_KEY';
const HTV_GROQ_KEY_STORAGE = 'HTV_GROQ_API_KEY';
const HTV_GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const HTV_GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

// Ưu tiên model nhanh & ổn định nhất trên Free Tier, tự động đổi model nếu bận/chậm
const HTV_GROQ_MODELS = [
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b'
];
const HTV_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-4-hydrogen'
];
const HTV_AI_TIMEOUT_MS = 12000;

window.state.aiPrevId = window.state.aiPrevId || { main: null, drawer: null };
window.state.chatMain = Array.isArray(window.state.chatMain) ? window.state.chatMain : [];
window.state.chatDrawer = Array.isArray(window.state.chatDrawer) ? window.state.chatDrawer : [];
const htvAiBusy = { main: false, drawer: false };
const HTV_AUTO_SPEAK_KEY = 'HTV_AI_AUTO_SPEAK';
const HTV_PARENT_PIN_KEY = 'HTV_PARENT_PIN';
const HTV_AI_MODE_KEY = 'HTV_AI_MODE';
const HTV_DEFAULT_PIN = '1234';
let htvAutoSpeak = false;
const HTV_PARENT_MISSIONS_KEY = 'HTV_PARENT_MISSIONS_V1';
let htvAiMode = 'tutor'; // 'tutor' | 'code' | 'parent'
let htvParentTapCount = 0;
let htvParentTapTimer = null;
const htvPendingMissionAsk = { main: false, drawer: false };
try {
  htvAutoSpeak = localStorage.getItem(HTV_AUTO_SPEAK_KEY) === '1';
  const savedMode = localStorage.getItem(HTV_AI_MODE_KEY);
  htvAiMode = (savedMode === 'code' || savedMode === 'parent') ? savedMode : 'tutor';
} catch (_) {}

function htvTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function htvGetMissionScopeKey() {
  const g = Number(state.grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matched = kids.find(function (k) { return Number(k.grade) === g; });
  return matched ? matched.id : ('grade_' + g);
}

function htvLoadAllParentMissions() {
  try {
    const raw = localStorage.getItem(HTV_PARENT_MISSIONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function htvGetTodayParentMissions() {
  const all = htvLoadAllParentMissions();
  const dayBucket = all[htvTodayKey()] || {};
  const list = dayBucket[htvGetMissionScopeKey()];
  return Array.isArray(list) ? list : [];
}

function htvSaveTodayParentMission(text) {
  const all = htvLoadAllParentMissions();
  const today = htvTodayKey();
  const scope = htvGetMissionScopeKey();
  all[today] = all[today] || {};
  all[today][scope] = Array.isArray(all[today][scope]) ? all[today][scope] : [];
  all[today][scope].push(text);
  try { localStorage.setItem(HTV_PARENT_MISSIONS_KEY, JSON.stringify(all)); } catch (_) {}

  // Đồng bộ thêm sang tab Nhiệm vụ (state.tasks) để phụ huynh tiện theo dõi
  if (Array.isArray(state.tasks)) {
    const aiProfile = htvGetActiveAiProfile();
    const matched = (state.kids || []).find(function (k) { return Number(k.grade) === aiProfile.grade; });
    state.tasks.unshift({
      id: 'pm_' + Date.now(),
      title: text,
      category: 'Học tập',
      kidId: matched ? matched.id : state.activeKidId,
      done: false,
      stars: 1,
      fromParentChat: true,
      createdAt: new Date().toISOString()
    });
    if (typeof saveState === 'function') saveState();
  }
}

function htvClearTodayParentMissions() {
  const all = htvLoadAllParentMissions();
  const today = htvTodayKey();
  const scope = htvGetMissionScopeKey();
  if (all[today] && all[today][scope]) {
    delete all[today][scope];
    try { localStorage.setItem(HTV_PARENT_MISSIONS_KEY, JSON.stringify(all)); } catch (_) {}
  }
}

function htvIsAffirmativeReply(text) {
  const s = String(text || '').toLowerCase().trim()
    .replace(/[.!?,;:]+/g, ' ')
    .replace(/\s+/g, ' ');
  return /^(co|co a|co ah|co nha|co nhe|co oi|vang|vang a|da|da co|ok|okay|oke|muon|muon a|co muon|cho con xem|xem|nhiem vu|nhiem vu hom nay|co muon biet)$/.test(s) ||
    s.indexOf('nhiệm vụ') !== -1 ||
    s.indexOf('nhiem vu') !== -1 ||
    s.indexOf('có ạ') !== -1 ||
    s.indexOf('có muốn') !== -1 ||
    s === 'có' || s === 'ừ' || s === 'yes';
}

function htvSetAiMode(nextMode, skipPin) {
  const target = (nextMode === 'code' || nextMode === 'parent') ? nextMode : 'tutor';
  if (target === 'parent' && !skipPin) {
    const entered = window.prompt('🔒 Nhập mã PIN Phụ huynh để giao nhiệm vụ (mặc định: 1234):');
    if (entered === null) return;
    if (entered.trim() !== getParentPin()) {
      showToast('Sai mã PIN phụ huynh!');
      return;
    }
  }
  htvAiMode = target;
  try { localStorage.setItem(HTV_AI_MODE_KEY, htvAiMode); } catch (_) {}
  if (state.aiPrevId) {
    state.aiPrevId.main = null;
    state.aiPrevId.drawer = null;
  }
  const msg = htvAiMode === 'parent'
    ? 'Đã vào 👨‍👩‍👧 chế độ Phụ Huynh giao nhiệm vụ.'
    : (htvAiMode === 'code' ? 'Đã bật 💻 Chế độ Lập trình (Vibe Code).' : 'Đã về 🎓 Chế độ Gia sư học tập.');
  showToast(msg);
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function getParentPin() {
  try {
    const p = (localStorage.getItem(HTV_PARENT_PIN_KEY) || '').trim();
    return p || HTV_DEFAULT_PIN;
  } catch (_) {
    return HTV_DEFAULT_PIN;
  }
}

function htvOpenParentMenu() {
  const entered = window.prompt('🔒 Nhập mã PIN Phụ huynh (mặc định lần đầu là 1234):');
  if (entered === null) return;
  if (entered.trim() !== getParentPin()) {
    showToast('Sai mã PIN phụ huynh!');
    return;
  }
  const hasGroq = Boolean(getGroqApiKey());
  const hasGemini = Boolean(getGeminiApiKey());
  const choice = window.prompt(
    '⚙️ CÀI ĐẶT PHỤ HUYNH (Nhập số 1-4):\n' +
    '1. ' + (hasGroq ? 'Đổi / Xoá' : 'Nhập') + ' Groq API Key\n' +
    '2. ' + (hasGemini ? 'Đổi / Xoá' : 'Nhập') + ' Gemini API Key\n' +
    '3. Đổi mã PIN phụ huynh\n' +
    '4. Chuyển chế độ AI (hiện tại: ' + (htvAiMode === 'code' ? 'Lập trình' : 'Gia sư học tập') + ')'
  );
  if (choice === null) return;
  const c = choice.trim();
  if (c === '1') {
    configureGroqKey();
  } else if (c === '2') {
    configureGeminiKey();
  } else if (c === '3') {
    const nextPin = window.prompt('Nhập mã PIN mới (4-6 chữ số):');
    if (nextPin === null) return;
    const cleanPin = nextPin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      showToast('Mã PIN cần từ 4 đến 6 chữ số.');
      return;
    }
    try { localStorage.setItem(HTV_PARENT_PIN_KEY, cleanPin); } catch (_) {}
    showToast('Đã đổi mã PIN phụ huynh thành công.');
  } else if (c === '4') {
    htvToggleAiMode();
  }
}

function htvHandleParentSecretTap() {
  htvParentTapCount += 1;
  if (htvParentTapTimer) clearTimeout(htvParentTapTimer);
  if (htvParentTapCount >= 5) {
    htvParentTapCount = 0;
    htvOpenParentMenu();
    return;
  }
  htvParentTapTimer = setTimeout(function () { htvParentTapCount = 0; }, 2200);
}

function htvBindHeaderParentTap() {
  const header = document.querySelector('header');
  if (header && !header.dataset.htvPinBound) {
    header.dataset.htvPinBound = '1';
    header.addEventListener('click', function (ev) {
      // Không kích hoạt khi bấm vào nút bên trong header
      if (ev.target && ev.target.closest && ev.target.closest('button, a, input, select')) return;
      htvHandleParentSecretTap();
    });
  }
}

function htvToggleAiMode() {
  htvAiMode = htvAiMode === 'code' ? 'tutor' : 'code';
  try { localStorage.setItem(HTV_AI_MODE_KEY, htvAiMode); } catch (_) {}
  if (state.aiPrevId) {
    state.aiPrevId.main = null;
    state.aiPrevId.drawer = null;
  }
  showToast(
    htvAiMode === 'code'
      ? 'Đã bật 💻 Chế độ Lập trình (Vibe Code).'
      : 'Đã về 🎓 Chế độ Gia sư học tập (Socratic).'
  );
  renderAiMessages('main');
  renderAiMessages('drawer');
}
let htvRecognition = null;
let htvListeningMode = null;

function htvToggleAutoSpeak() {
  htvAutoSpeak = !htvAutoSpeak;
  try { localStorage.setItem(HTV_AUTO_SPEAK_KEY, htvAutoSpeak ? '1' : '0'); } catch (_) {}
  if (!htvAutoSpeak) htvStopSpeaking();
  showToast(htvAutoSpeak ? 'Đã bật tự động đọc câu trả lời của Gia sư AI.' : 'Đã tắt tự động đọc.');
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvStopSpeaking() {
  try {
    if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      window.speechSynthesis.cancel();
    }
  } catch (_) {}
}

function htvCleanTextForSpeech(raw) {
  let t = String(raw || '');
  // Đổi một số ký hiệu LaTeX phổ biến sang tiếng Việt dễ nghe
  t = t.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 phần $2');
  t = t.replace(/\\times/g, ' nhân ');
  t = t.replace(/\\div/g, ' chia ');
  t = t.replace(/\\le/g, ' nhỏ hơn hoặc bằng ');
  t = t.replace(/\\ge/g, ' lớn hơn hoặc bằng ');
  t = t.replace(/\\ne/g, ' khác ');
  t = t.replace(/\$\$|\$/g, ' ');
  // Bỏ ký hiệu Markdown để đọc tự nhiên
  t = t.replace(/\*\*|\*|`|#{1,4}\s*/g, '');
  t = t.replace(/\|/g, ', ');
  t = t.replace(/-{3,}/g, ' ');
  t = t.replace(/[\n\r]+/g, '. ');
  t = t.replace(/\s{2,}/g, ' ').trim();
  return t;
}

function htvSpeakText(text) {
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
    showToast('Thiết bị này chưa hỗ trợ đọc giọng nói.');
    return;
  }
  const clean = htvCleanTextForSpeech(text);
  if (!clean) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'vi-VN';
    utter.rate = 0.96;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const viVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('vi') === 0; });
    if (viVoice) utter.voice = viVoice;
    window.speechSynthesis.speak(utter);
  } catch (_) {
    showToast('Không thể phát giọng nói lúc này.');
  }
}

function htvSpeakMessageByIndex(target, idx) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const list = mode === 'drawer' ? state.chatDrawer : state.chatMain;
  const msg = list && list[Number(idx)];
  if (!msg || !msg.text) return;
  htvSpeakText(msg.text);
}

function htvUpdateMicButtons() {
  ['main', 'drawer'].forEach(function (mode) {
    const btn = document.getElementById('htv-mic-btn-' + mode);
    if (!btn) return;
    const active = htvListeningMode === mode;
    btn.textContent = active ? '⏹️' : '🎤';
    btn.title = active ? 'Dừng nghe' : 'Nói để hỏi Gia sư AI';
    btn.className = active
      ? 'px-2.5 py-2 rounded-xl bg-rose-500 text-white text-sm font-bold shrink-0 animate-pulse'
      : 'px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold shrink-0';
  });
}

function htvInjectMicButtons() {
  ['main', 'drawer'].forEach(function (mode) {
    const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
    if (!input || !input.parentElement) return;
    const id = 'htv-mic-btn-' + mode;
    if (document.getElementById(id)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.setAttribute('aria-label', 'Hỏi bằng giọng nói');
    btn.onclick = function () { htvToggleVoiceInput(mode); };
    input.parentElement.insertBefore(btn, input.nextSibling);
  });
  htvUpdateMicButtons();
}

function htvToggleVoiceInput(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Thiết bị/APK chưa hỗ trợ nhận giọng nói trực tiếp. Bạn có thể bấm nút Micro trên bàn phím nhé!');
    return;
  }
  if (htvListeningMode === mode && htvRecognition) {
    try { htvRecognition.stop(); } catch (_) {}
    htvListeningMode = null;
    htvUpdateMicButtons();
    return;
  }
  htvStopSpeaking();
  try {
    if (htvRecognition) htvRecognition.stop();
  } catch (_) {}

  const rec = new SR();
  rec.lang = 'vi-VN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  htvRecognition = rec;
  htvListeningMode = mode;
  htvUpdateMicButtons();
  showToast('Đang nghe... Bé hãy nói câu hỏi nhé!');

  rec.onresult = function (event) {
    const transcript = event && event.results && event.results[0] && event.results[0][0]
      ? String(event.results[0][0].transcript || '').trim()
      : '';
    if (!transcript) return;
    const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
    if (input) input.value = transcript;
    sendMessageToGemini(transcript, mode);
  };
  rec.onerror = function (event) {
    const code = event && event.error ? String(event.error) : '';
    if (code === 'not-allowed' || code === 'permission-denied') {
      showToast('Chưa cấp quyền Micro cho ứng dụng. Bạn bật quyền Micro trong Cài đặt nhé!');
    } else if (code !== 'aborted') {
      showToast('Chưa nghe rõ, bé thử nói lại hoặc dùng nút Micro trên bàn phím nhé!');
    }
  };
  rec.onend = function () {
    if (htvRecognition === rec) {
      htvListeningMode = null;
      htvRecognition = null;
      htvUpdateMicButtons();
    }
  };
  try {
    rec.start();
  } catch (_) {
    htvListeningMode = null;
    htvRecognition = null;
    htvUpdateMicButtons();
  }
}

function getGeminiApiKey() {
  try { return (localStorage.getItem(HTV_GEMINI_KEY_STORAGE) || '').trim(); } catch (_) { return ''; }
}

function getGroqApiKey() {
  try { return (localStorage.getItem(HTV_GROQ_KEY_STORAGE) || '').trim(); } catch (_) { return ''; }
}

function configureGeminiKey() {
  const current = getGeminiApiKey();
  const input = window.prompt(
    'Nhập Gemini API Key (lấy tại aistudio.google.com, chỉ lưu riêng trên máy này).\nĐể trống nếu muốn xoá khoá:',
    current
  );
  if (input === null) return;
  try {
    const clean = input.trim();
    if (clean) {
      localStorage.setItem(HTV_GEMINI_KEY_STORAGE, clean);
      showToast('Đã lưu Gemini API Key trên máy này.');
    } else {
      localStorage.removeItem(HTV_GEMINI_KEY_STORAGE);
      showToast('Đã xoá Gemini API Key.');
    }
  } catch (_) {}
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function configureGroqKey() {
  const current = getGroqApiKey();
  const input = window.prompt(
    'Nhập Groq API Key (lấy miễn phí tại console.groq.com/keys, chỉ lưu riêng trên máy này).\nĐể trống nếu muốn xoá khoá:',
    current
  );
  if (input === null) return;
  try {
    const clean = input.trim();
    if (clean) {
      localStorage.setItem(HTV_GROQ_KEY_STORAGE, clean);
      showToast('Đã lưu Groq API Key trên máy này.');
    } else {
      localStorage.removeItem(HTV_GROQ_KEY_STORAGE);
      showToast('Đã xoá Groq API Key.');
    }
  } catch (_) {}
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function buildSocraticSystemInstruction() {
  if (htvAiMode === 'code') {
    return (
      'Bạn là trợ lý lập trình (Vibe Code) thực chiến, trả lời bằng tiếng Việt rõ ràng và ngắn gọn. ' +
      'Bạn được phép viết ĐẦY ĐỦ mã nguồn (HTML, CSS, JavaScript, Python...) sẵn sàng sao chép dùng ngay, ' +
      'đặt trong khối code ```ngonngu ... ```. ' +
      'Khi sửa lỗi, chỉ rõ nguyên nhân chính và đưa đoạn code đã sửa hoàn chỉnh, dễ đọc trên điện thoại.'
    );
  }
  const aiProfile = htvGetActiveAiProfile();
  const kidName = aiProfile.name;
  const kidGrade = aiProfile.grade;
  const todayStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
  });

  let stageGuide = '';
  if (kidGrade <= 5) {
    stageGuide =
      'Tâm lý lứa tuổi Tiểu học (Lớp ' + kidGrade + '): xưng "thầy/cô" hoặc "mình" và gọi học sinh là "' + kidName + '" thật ấm áp, gần gũi. ' +
      'Dùng câu ngắn, từ ngữ đời thường, ví dụ sinh động (đồ vật, con vật, gia đình, lớp học). ' +
      'Thường xuyên khen ngợi CỤ THỂ sự cố gắng và ý tưởng hay của bé để tạo hứng thú, không bao giờ chê bai hay gây áp lực. ' +
      'Có thể dùng 1-2 emoji nhẹ nhàng cho sinh động.';
  } else if (kidGrade <= 9) {
    stageGuide =
      'Tâm lý lứa tuổi THCS (Lớp ' + kidGrade + '): trò chuyện như một người anh/chị hoặc mentor tâm lý, tôn trọng sự tự lập của "' + kidName + '", không nói giọng trẻ con. ' +
      'Luôn ghi nhận nỗ lực tư duy, giúp em thấy việc sai là bình thường để học sâu hơn, khơi gợi câu hỏi "vì sao?" và "thử nghĩ cách khác xem?".';
  } else {
    stageGuide =
      'Tâm lý lứa tuổi THPT (Lớp ' + kidGrade + '): trò chuyện chững chạc, thấu hiểu áp lực học tập của "' + kidName + '", động viên đúng lúc và hướng dẫn tư duy logic rõ ràng, ngắn gọn, có chiến lược.';
  }

  return (
    'Bạn là Gia sư AI kiêm chuyên gia tâm lý học đường của ứng dụng Học Tập Việt. ' +
    'Hôm nay là ' + todayStr + '. ' +
    'Học sinh tên là ' + kidName + ' (Lớp ' + kidGrade + '). ' +
    stageGuide + ' ' +
    'QUY TẮC TUYỆT ĐỐI VỀ BÀI TẬP: KHÔNG BAO GIỜ đưa đáp án cuối cùng, kết quả tính toán, hay lời giải trọn vẹn cho con (kể cả khi con xin đáp án hoặc nói làm không được). ' +
    'CHỈ trả lời theo 2 phần ngắn gọn: (1) Kiến thức / lý thuyết cần nhớ; (2) Cách suy nghĩ / gợi ý từng bước + 1 câu hỏi gợi mở nhỏ để con tự làm ra kết quả. ' +
    'Nếu học sinh hỏi tiếng Anh, hãy sửa nhẹ lỗi ngữ pháp bằng thái độ tích cực và đặt 1 câu hỏi ngắn để thực hành tiếp. ' +
    'QUY TẮC TOÁN HỌC CHUẨN QUỐC TẾ: Mọi biểu thức, công thức, ví dụ toán phải viết bằng chuẩn LaTeX quốc tế: dùng $...$ cho công thức trong dòng (ví dụ: $\\frac{a}{b}$, $a \\times b$, $x^2$, $\\le$) và $$...$$ cho công thức đứng riêng dòng. ' +
    'Trình bày thật NGẮN GỌN, súc tích (ưu tiên 3-5 dòng ngắn), tự nhiên, dễ đọc trên điện thoại; tránh viết dài dòng và tránh dùng dấu ***.'
  );
}

function htvFormatInlineMd(text) {
  const mathTokens = [];
  // Bảo vệ công thức LaTeX ($...$ và $$...$$) để Markdown không làm hỏng ký hiệu toán
  let safe = String(text || '').replace(/\$\$[\s\S]+?\$\$|\$[^\n$]+?\$/g, function (m) {
    const idx = mathTokens.push(htvEscapeHtml(m)) - 1;
    return '@@HTVMATH' + idx + '@@';
  });
  let out = htvEscapeHtml(safe);
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(>])\*([^\s*][^*]*?)\*(?=[\s)<.,!?;:]|$)/g, '$1<em>$2</em>');
  out = out.replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-100 text-indigo-700 text-[0.9em]">$1</code>');
  out = out.replace(/@@HTVMATH(\d+)@@/g, function (_, idx) { return mathTokens[Number(idx)] || ''; });
  return out;
}

function htvRenderAiMarkdown(raw) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Khối code ```lang ... ```
    if (/^```/.test(trimmed)) {
      const lang = trimmed.replace(/^```/, '').trim();
      i++;
      const codeLines = [];
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const langBadge = lang ? '<div class="text-[10px] uppercase tracking-wider text-slate-400 mb-1">' + htvEscapeHtml(lang) + '</div>' : '';
      html.push(
        '<div class="my-2 rounded-xl bg-slate-900 text-slate-100 p-3 overflow-x-auto text-xs font-mono leading-relaxed">' +
          langBadge +
          '<pre class="m-0"><code>' + htvEscapeHtml(codeLines.join('\n')) + '</code></pre>' +
        '</div>'
      );
      continue;
    }

    if (!trimmed) {
      i++;
      continue;
    }

    // Bảng Markdown: | A | B | + | --- | --- |
    if (
      trimmed.indexOf('|') !== -1 &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:\-\|]+\|?\s*$/.test(lines[i + 1]) &&
      lines[i + 1].indexOf('-') !== -1
    ) {
      const parseRow = function (r) {
        return r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
      };
      const headers = parseRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().indexOf('|') !== -1) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      let tableHtml = '<div class="overflow-x-auto my-2 rounded-xl border border-slate-200"><table class="w-full text-xs text-left border-collapse">';
      tableHtml += '<thead class="bg-slate-50 text-slate-700 font-bold"><tr>' +
        headers.map(function (h) { return '<th class="px-2.5 py-2 border-b border-slate-200">' + htvFormatInlineMd(h) + '</th>'; }).join('') +
        '</tr></thead><tbody class="divide-y divide-slate-100">';
      rows.forEach(function (row) {
        tableHtml += '<tr>' +
          row.map(function (cell) { return '<td class="px-2.5 py-1.5 align-top">' + htvFormatInlineMd(cell) + '</td>'; }).join('') +
          '</tr>';
      });
      tableHtml += '</tbody></table></div>';
      html.push(tableHtml);
      continue;
    }

    // Đường kẻ ngang (--- hoặc ***)
    if (/^(\*\s*\*\s*\*+|-{3,}|_{3,})$/.test(trimmed)) {
      html.push('<hr class="my-2 border-slate-200">');
      i++;
      continue;
    }

    // Tiêu đề Markdown (#, ##, ###)
    const hMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (hMatch) {
      html.push('<div class="font-bold text-slate-900 mt-1.5 mb-1">' + htvFormatInlineMd(hMatch[1]) + '</div>');
      i++;
      continue;
    }

    // Danh sách gạch đầu dòng (-, *, •)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push('<li>' + htvFormatInlineMd(lines[i].trim().replace(/^[-*•]\s+/, '')) + '</li>');
        i++;
      }
      html.push('<ul class="list-disc pl-5 my-1 space-y-1">' + items.join('') + '</ul>');
      continue;
    }

    // Danh sách đánh số (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push('<li>' + htvFormatInlineMd(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
        i++;
      }
      html.push('<ol class="list-decimal pl-5 my-1 space-y-1">' + items.join('') + '</ol>');
      continue;
    }

    // Đoạn văn thường
    html.push('<p class="my-1">' + htvFormatInlineMd(trimmed) + '</p>');
    i++;
  }

  return html.join('');
}

function renderAiMessages(target) {
  const id = target === 'drawer' ? 'ai-messages-drawer' : 'ai-messages-main';
  const host = document.getElementById(id);
  if (!host) return;
  const list = target === 'drawer' ? state.chatDrawer : state.chatMain;
  const hasGemini = Boolean(getGeminiApiKey());
  const hasGroq = Boolean(getGroqApiKey());
  const hasAny = hasGemini || hasGroq;

  const aiProfileHeader = htvGetActiveAiProfile();
  let statusText = '🔑 Chưa có API Key';
  if (htvAiMode === 'parent') {
    statusText = '👨‍👩‍👧 Giao nhiệm vụ cho ' + htvEscapeHtml(aiProfileHeader.name) + ' (Lớp ' + aiProfileHeader.grade + ')';
  } else if (hasAny) {
    statusText = htvAiMode === 'code' ? '💻 Chế độ Lập trình' : '✅ Gia sư AI sẵn sàng';
  }

  const keyButtons = hasAny
    ? ''
    : (
        '<button type="button" onclick="configureGroqKey()" class="px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700">+ Groq</button>' +
        '<button type="button" onclick="configureGeminiKey()" class="px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700">+ Gemini</button>'
      );

  const bannerCls = htvAiMode === 'parent'
    ? 'bg-amber-50 border-amber-300 text-amber-900'
    : (hasAny
      ? (htvAiMode === 'code' ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-emerald-50 border-emerald-200 text-emerald-800')
      : 'bg-amber-50 border-amber-200 text-amber-900');

  const keyBanner =
    '<div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ' + bannerCls + '">' +
      '<span onclick="htvHandleParentSecretTap()" class="select-none cursor-pointer font-medium">' + statusText + '</span>' +
      '<div class="flex flex-wrap items-center gap-1 shrink-0">' +
        '<button type="button" onclick="htvSetAiMode(\'tutor\')" class="px-2 py-1 rounded-lg border font-bold ' +
          (htvAiMode === 'tutor' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">🎓 Học</button>' +
        '<button type="button" onclick="htvSetAiMode(\'code\')" class="px-2 py-1 rounded-lg border font-bold ' +
          (htvAiMode === 'code' ? 'bg-amber-400 border-amber-400 text-slate-900' : 'bg-white border-slate-200 text-slate-700') + '">💻 Code</button>' +
        '<button type="button" onclick="htvSetAiMode(\'parent\')" class="px-2 py-1 rounded-lg border font-bold ' +
          (htvAiMode === 'parent' ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-slate-200 text-slate-700') + '">👨‍👩‍👧 Phụ Huynh</button>' +
        '<button type="button" onclick="htvToggleAutoSpeak()" class="px-2 py-1 rounded-lg border font-bold ' +
          (htvAutoSpeak ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' +
          (htvAutoSpeak ? '🔊' : '🔇') +
        '</button>' +
        keyButtons +
      '</div>' +
    '</div>';

  if (!list.length) {
    const aiProfile = htvGetActiveAiProfile();
    const greeting = 'Chào ' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')!';
    host.innerHTML =
      keyBanner +
      '<div class="bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 shadow-sm">' +
        (htvAiMode === 'parent'
          ? '<strong>Chế độ Phụ Huynh:</strong> Nhập nhiệm vụ hôm nay cho <strong>' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')</strong> vào ô chat bên dưới nhé! (Gõ <code>xóa</code> nếu muốn xoá nhiệm vụ hôm nay.)'
          : (htvAiMode === 'code'
            ? '<strong>Chế độ Lập trình (Vibe Code)</strong> đã bật! Bạn muốn viết hoặc sửa đoạn code HTML/JS/Python nào?'
            : '<strong>' + greeting + '</strong> Hôm nay bạn muốn học môn gì? Mình sẽ gợi ý từng bước để bạn tự giải nhé!')) +
      '</div>';
    htvInjectMicButtons();
    return;
  }

  host.innerHTML = keyBanner + list.map(function (m, idx) {
    if (m.role === 'user') {
      return (
        '<div class="flex justify-end">' +
          '<div class="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-indigo-600 text-white text-sm shadow-sm">' +
            htvEscapeHtml(m.text) +
          '</div>' +
        '</div>'
      );
    }
    return (
      '<div class="flex justify-start">' +
        '<div class="max-w-[92%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-white border border-slate-200 text-slate-800 text-sm shadow-sm leading-relaxed">' +
          htvRenderAiMarkdown(m.text) +
          (m.text && m.text !== 'Đang suy nghĩ...' && m.text.indexOf('Đang thử ') !== 0
            ? '<div class="mt-1.5 flex items-center justify-end gap-2">' +
                '<button type="button" onclick="htvSpeakMessageByIndex(\'' + target + '\',' + idx + ')" class="text-[11px] font-semibold text-indigo-600 px-2 py-0.5 rounded-md bg-indigo-50">🔊 Nghe lại</button>' +
              '</div>'
            : '') +
        '</div>' +
      '</div>'
    );
  }).join('');

  host.scrollTop = host.scrollHeight;
  htvInjectMicButtons();
  if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
    window.MathJax.typesetPromise([host]).catch(function () {});
  }
}

function openAiDrawer() {
  const d = document.getElementById('ai-drawer');
  if (d) d.classList.remove('hidden');
  renderAiMessages('drawer');
}

function closeAiDrawer() {
  const d = document.getElementById('ai-drawer');
  if (d) d.classList.add('hidden');
}

function clearChatHistory(target) {
  if (target === 'drawer') {
    state.chatDrawer = [];
    state.aiPrevId.drawer = null;
    htvAiBusy.drawer = false;
    renderAiMessages('drawer');
  } else {
    state.chatMain = [];
    state.aiPrevId.main = null;
    htvAiBusy.main = false;
    renderAiMessages('main');
  }
  showToast('Đã xoá lịch sử chat với Gia sư AI.');
}

function htvShouldRetryAiError(err) {
  const st = err && err.status;
  const msg = String((err && err.message) || '').toLowerCase();
  return (
    st === 404 || st === 408 || st === 429 || st === 500 || st === 503 || st === 504 ||
    msg.indexOf('high demand') !== -1 ||
    msg.indexOf('rate limit') !== -1 ||
    msg.indexOf('overloaded') !== -1 ||
    msg.indexOf('not found') !== -1 ||
    msg.indexOf('decommissioned') !== -1 ||
    msg.indexOf('failed to fetch') !== -1
  );
}

async function htvFetchJsonWithTimeout(url, options, label) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, HTV_AI_TIMEOUT_MS) : null;
  try {
    const res = await fetch(url, Object.assign({}, options, { signal: controller ? controller.signal : undefined }));
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      const msg = (data && data.error && (data.error.message || data.error)) || ('HTTP ' + res.status);
      const err = new Error(String(msg));
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const timeoutErr = new Error('Hết thời gian chờ (' + (HTV_AI_TIMEOUT_MS / 1000) + 's) ở ' + label);
      timeoutErr.status = 408;
      throw timeoutErr;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function htvBuildGroqMessages(list, systemInstruction) {
  const messages = [{ role: 'system', content: systemInstruction }];
  const recent = list.slice(0, -1).filter(function (m) {
    if (!m || !m.text) return false;
    const t = String(m.text);
    return t !== 'Đang suy nghĩ...' && t.indexOf('Đang thử ') !== 0 && t.indexOf('Lỗi kết nối ') !== 0;
  }).slice(-10);
  recent.forEach(function (m) {
    messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.text) });
  });
  return messages;
}

async function htvCallGroqWithFallback(list, botIdx, mode, systemInstruction, apiKey) {
  let lastErr = null;
  const messages = htvBuildGroqMessages(list, systemInstruction);
  for (let i = 0; i < HTV_GROQ_MODELS.length; i++) {
    const model = HTV_GROQ_MODELS[i];
    try {
      if (i > 0) {
        list[botIdx] = { role: 'bot', text: 'Đang thử Groq (' + model + ')...' };
        renderAiMessages(mode);
      }
      const body = { model: model, messages: messages, temperature: 0.4 };
      if (model.indexOf('qwen/') === 0) {
        body.reasoning_effort = 'none';
      }
      const data = await htvFetchJsonWithTimeout(
        HTV_GROQ_ENDPOINT,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          },
          body: JSON.stringify(body)
        },
        model
      );
      const reply = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
      if (String(reply).trim()) return { ok: true, text: String(reply).trim() };
      return { ok: true, text: 'Mình chưa nhận được câu trả lời rõ ràng, bạn thử hỏi lại nhé!' };
    } catch (err) {
      lastErr = err;
      if (!htvShouldRetryAiError(err)) break;
    }
  }
  return { ok: false, error: lastErr };
}

async function htvCallGeminiWithFallback(list, botIdx, mode, clean, systemInstruction, apiKey) {
  let lastErr = null;
  const payload = { input: clean, system_instruction: systemInstruction };
  if (state.aiPrevId[mode]) {
    payload.previous_interaction_id = state.aiPrevId[mode];
  }
  for (let i = 0; i < HTV_GEMINI_MODELS.length; i++) {
    const model = HTV_GEMINI_MODELS[i];
    try {
      if (i > 0) {
        list[botIdx] = { role: 'bot', text: 'Đang thử Gemini (' + model + ')...' };
        renderAiMessages(mode);
      }
      const data = await htvFetchJsonWithTimeout(
        HTV_GEMINI_ENDPOINT,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(Object.assign({ model: model }, payload))
        },
        model
      );
      state.aiPrevId[mode] = (data && data.id) || state.aiPrevId[mode];
      const reply = (data && data.output_text) ||
        (data && Array.isArray(data.outputs)
          ? data.outputs.map(function (x) { return x && x.text ? x.text : ''; }).join('\n').trim()
          : '') ||
        'Mình chưa nhận được câu trả lời rõ ràng, bạn thử hỏi lại nhé!';
      return { ok: true, text: reply };
    } catch (err) {
      lastErr = err;
      if (!htvShouldRetryAiError(err)) break;
    }
  }
  return { ok: false, error: lastErr };
}

async function sendMessageToGemini(text, target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const clean = String(text || '').trim();
  if (!clean) return;

  const list = mode === 'drawer' ? state.chatDrawer : state.chatMain;
  const aiProfileNow = htvGetActiveAiProfile();

  // Chế độ Phụ Huynh: lưu trực tiếp nhiệm vụ cho bé đang chọn (không cần gọi API)
  if (htvAiMode === 'parent') {
    list.push({ role: 'user', text: clean });
    if (clean.toLowerCase() === 'xóa' || clean.toLowerCase() === 'xoa') {
      htvClearTodayParentMissions();
      list.push({
        role: 'bot',
        text: 'Đã xoá toàn bộ nhiệm vụ hôm nay của **' + aiProfileNow.name + ' (Lớp ' + aiProfileNow.grade + ')**.'
      });
    } else {
      htvSaveTodayParentMission(clean);
      const missions = htvGetTodayParentMissions();
      list.push({
        role: 'bot',
        text: 'Đã lưu nhiệm vụ hôm nay cho **' + aiProfileNow.name + ' (Lớp ' + aiProfileNow.grade + ')**!\n' +
          missions.map(function (m, idx) { return (idx + 1) + '. ' + m; }).join('\n') +
          '\nKhi bé kết thúc trò chuyện và nói **có**, AI sẽ nhắc đúng danh sách này cho bé.'
      });
    }
    renderAiMessages(mode);
    return;
  }

  // Khi bé trả lời "có" sau câu hỏi nhắc nhiệm vụ hôm nay
  if (htvAiMode === 'tutor' && htvPendingMissionAsk[mode] && htvIsAffirmativeReply(clean)) {
    const missions = htvGetTodayParentMissions();
    htvPendingMissionAsk[mode] = false;
    list.push({ role: 'user', text: clean });
    if (missions.length) {
      const replyText = 'Tuyệt vời lắm **' + aiProfileNow.name + '**! Nhiệm vụ bố mẹ giao hôm nay cho con gồm:\n' +
        missions.map(function (m, idx) { return (idx + 1) + '. ' + m; }).join('\n') +
        '\nCon muốn bắt đầu từ nhiệm vụ nào trước? Cố lên nhé! 💪';
      list.push({ role: 'bot', text: replyText });
      renderAiMessages(mode);
      if (htvAutoSpeak) htvSpeakText(replyText);
      return;
    }
  }

  if (htvAiBusy[mode]) {
    showToast('Gia sư AI đang trả lời câu trước, bạn chờ vài giây nhé!');
    return;
  }

  let groqKey = getGroqApiKey();
  let geminiKey = getGeminiApiKey();
  if (!groqKey && !geminiKey) {
    showToast('Vui lòng nhập Groq hoặc Gemini API Key trước nhé!');
    configureGroqKey();
    groqKey = getGroqApiKey();
    if (!groqKey) {
      geminiKey = getGeminiApiKey();
      if (!geminiKey) return;
    }
  }

  list.push({ role: 'user', text: clean });
  const botIdx = list.push({ role: 'bot', text: 'Đang suy nghĩ...' }) - 1;
  htvAiBusy[mode] = true;
  renderAiMessages(mode);

  const systemInstruction = buildSocraticSystemInstruction();
  let lastErr = null;
  let replied = false;

  try {
    // 1) Ưu tiên Groq (phản hồi siêu nhanh)
    if (groqKey) {
      const gRes = await htvCallGroqWithFallback(list, botIdx, mode, systemInstruction, groqKey);
      if (gRes.ok) {
        list[botIdx] = { role: 'bot', text: gRes.text };
        replied = true;
      } else {
        lastErr = gRes.error;
      }
    }

    // 2) Dự phòng sang Gemini nếu chưa có Groq hoặc Groq bận/lỗi
    if (!replied && geminiKey) {
      if (groqKey) {
        list[botIdx] = { role: 'bot', text: 'Groq đang bận, đang chuyển sang Gemini...' };
        renderAiMessages(mode);
      }
      const mRes = await htvCallGeminiWithFallback(list, botIdx, mode, clean, systemInstruction, geminiKey);
      if (mRes.ok) {
        list[botIdx] = { role: 'bot', text: mRes.text };
        replied = true;
      } else {
        lastErr = mRes.error;
      }
    }

    if (!replied) {
      const rawMsg = (lastErr && lastErr.message) ? lastErr.message : 'Không thể kết nối máy chủ.';
      const isNetworkErr = rawMsg.toLowerCase().indexOf('failed to fetch') !== -1 || rawMsg.toLowerCase().indexOf('network') !== -1;
      list[botIdx] = {
        role: 'bot',
        text: isNetworkErr
          ? 'Không kết nối được tới máy chủ AI (mạng bị ngắt hoặc quá chậm). Bạn kiểm tra Wi-Fi/4G, tắt VPN (nếu có) rồi thử gửi lại nhé!'
          : 'Lỗi kết nối AI: ' + rawMsg
      };
    }
  } finally {
    if (replied && htvAiMode === 'tutor' && list[botIdx] && list[botIdx].text) {
      const todayMissions = htvGetTodayParentMissions();
      if (todayMissions.length) {
        list[botIdx].text = list[botIdx].text + '\n\n📌 *À, bố mẹ có giao nhiệm vụ hôm nay cho con đấy. Con có muốn biết nhiệm vụ hôm nay không?*';
        htvPendingMissionAsk[mode] = true;
      }
    }
    htvAiBusy[mode] = false;
    renderAiMessages(mode);
    if (replied && htvAutoSpeak && list[botIdx] && list[botIdx].text) {
      htvSpeakText(list[botIdx].text);
    }
  }
}

function sendQuickPrompt(promptText, isDrawer) {
  sendMessageToGemini(promptText, isDrawer ? 'drawer' : 'main');
}

function handleChatSubmit(event, target) {
  if (event) event.preventDefault();
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendMessageToGemini(text, mode);
}

function initApp() {
  loadLocalState();
  htvEnsureKidsState();
  setTaskRoleMode(state.roleMode || 'kid');
  setTaskStatusFilter(state.statusFilter || 'pending');
  renderTimetableView();
  renderAiMessages('main');
  // Tạm ẩn ô hạn hoàn thành (ngày) và thanh mã gia đình Supabase nếu còn trong index.html
  const dueEl = document.getElementById('task-due-input');
  if (dueEl && dueEl.parentElement) dueEl.parentElement.classList.add('hidden');
  const codeEl = document.getElementById('task-family-code-input');
  if (codeEl && codeEl.parentElement) codeEl.parentElement.classList.add('hidden');
  setSyncStatus('Lưu trên máy này', false);
  renderLearnView();
  switchTab('learn');
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}
