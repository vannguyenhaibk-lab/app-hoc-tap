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

let htvTkbSelectedDay = 'Thứ 2';

function htvGetDaySlotValue(kidId, day, slotLabel) {
  const found = (state.timetable || []).find(function (item) {
    return item.kidId === kidId && item.day === day && item.slot === slotLabel;
  });
  return found ? String(found.subject || '') : '';
}

function htvSelectTkbDay(day) {
  htvTkbSelectedDay = HTV_DAYS.indexOf(day) !== -1 ? day : 'Thứ 2';
  renderTimetableView();
}

function htvSaveDayTimetable(event) {
  if (event) event.preventDefault();
  htvEnsureKidsState();
  const activeKid = state.kids.find(function (k) { return k.id === state.activeKidId; }) || state.kids[0];
  if (!activeKid) return;

  const dayEl = document.getElementById('htv-tkb-day-select');
  const day = (dayEl && dayEl.value) || htvTkbSelectedDay || 'Thứ 2';
  htvTkbSelectedDay = day;

  const slotDefs = [
    { id: 'htv-tkb-s1', label: 'Sáng 1' },
    { id: 'htv-tkb-s2', label: 'Sáng 2' },
    { id: 'htv-tkb-c1', label: 'Chiều 1' },
    { id: 'htv-tkb-c2', label: 'Chiều 2' }
  ];

  // Xoá 4 ô cũ của đúng bé & ngày này để cập nhật gọn gàng, không bị trùng lặp
  state.timetable = (state.timetable || []).filter(function (item) {
    return !(item.kidId === activeKid.id && item.day === day &&
      (item.slot === 'Sáng 1' || item.slot === 'Sáng 2' || item.slot === 'Chiều 1' || item.slot === 'Chiều 2'));
  });

  let savedCount = 0;
  slotDefs.forEach(function (def) {
    const el = document.getElementById(def.id);
    const val = String((el && el.value) || '').trim();
    if (!val) return;
    state.timetable.push({
      id: 'tkb-' + Date.now() + '-' + savedCount + '-' + Math.random().toString(36).slice(2, 5),
      kidId: activeKid.id,
      day: day,
      slot: def.label,
      subject: val,
      note: ''
    });
    savedCount += 1;
  });

  htvPersistAndSync('Đã lưu thời khóa biểu ' + day + ' cho ' + activeKid.name + ' (' + savedCount + ' nội dung).');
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
    roleLabel.textContent = state.roleMode === 'parent' ? 'Phụ huynh' : 'Chế độ Bé (xem & nhập TKB)';
  }

  // Ẩn form cũ 1 ô nếu còn trong index.html để tránh trùng lặp
  const oldCard = document.getElementById('parent-timetable-form-card');
  if (oldCard) oldCard.classList.add('hidden');

  renderKidsSelector('tkb-kid-selector');

  const container = document.getElementById('timetable-grid-container');
  if (!container || !activeKid) return;

  const s1 = htvGetDaySlotValue(activeKid.id, htvTkbSelectedDay, 'Sáng 1');
  const s2 = htvGetDaySlotValue(activeKid.id, htvTkbSelectedDay, 'Sáng 2');
  const c1 = htvGetDaySlotValue(activeKid.id, htvTkbSelectedDay, 'Chiều 1');
  const c2 = htvGetDaySlotValue(activeKid.id, htvTkbSelectedDay, 'Chiều 2');

  const formHtml =
    '<form onsubmit="htvSaveDayTimetable(event)" class="bg-white rounded-2xl border border-indigo-200 shadow-sm p-4 space-y-3 mb-4">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<h4 class="font-extrabold text-sm text-indigo-800">🗓️ Nhập thời khóa biểu 1 ngày</h4>' +
        '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">' + htvEscapeHtml(activeKid.name) + '</span>' +
      '</div>' +
      '<div>' +
        '<label class="block text-xs font-bold text-slate-600 mb-1">Chọn thứ</label>' +
        '<select id="htv-tkb-day-select" onchange="htvSelectTkbDay(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold text-slate-800">' +
          HTV_DAYS.map(function (d) {
            return '<option value="' + htvEscapeAttr(d) + '"' + (d === htvTkbSelectedDay ? ' selected' : '') + '>' + htvEscapeHtml(d) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      '<div class="space-y-2">' +
        '<div class="text-xs font-extrabold text-amber-700">☀️ Buổi sáng (2 nội dung)</div>' +
        '<input id="htv-tkb-s1" type="text" value="' + htvEscapeAttr(s1) + '" placeholder="Sáng 1 (vd: Toán - Nhân phân số)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
        '<input id="htv-tkb-s2" type="text" value="' + htvEscapeAttr(s2) + '" placeholder="Sáng 2 (vd: Tiếng Việt - Đọc hiểu)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
      '</div>' +
      '<div class="space-y-2">' +
        '<div class="text-xs font-extrabold text-blue-700">🌙 Buổi chiều (2 nội dung)</div>' +
        '<input id="htv-tkb-c1" type="text" value="' + htvEscapeAttr(c1) + '" placeholder="Chiều 1 (vd: Tiếng Anh - Từ vựng)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
        '<input id="htv-tkb-c2" type="text" value="' + htvEscapeAttr(c2) + '" placeholder="Chiều 2 (vd: Tin học / Luyện đọc)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
      '</div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-sm">💾 Lưu thời khóa biểu ' + htvEscapeHtml(htvTkbSelectedDay) + '</button>' +
    '</form>';

  const kidItems = state.timetable.filter(function (item) {
    return item.kidId === activeKid.id;
  });

  const daysHtml = HTV_DAYS.map(function (day) {
    const dayItems = kidItems.filter(function (item) { return item.day === day; });
    const rowsHtml = dayItems.length
      ? dayItems.map(function (item) {
          const isMorning = String(item.slot || '').indexOf('Sáng') === 0;
          return (
            '<div class="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">' +
              '<div>' +
                '<div class="text-[11px] font-bold ' + (isMorning ? 'text-amber-700' : 'text-blue-700') + '">' +
                  (isMorning ? '☀️ ' : '🌙 ') + htvEscapeHtml(item.slot) +
                '</div>' +
                '<div class="text-sm font-bold text-slate-800">' + htvEscapeHtml(item.subject) + '</div>' +
                (item.note ? '<div class="text-xs text-slate-500 mt-0.5">' + htvEscapeHtml(item.note) + '</div>' : '') +
              '</div>' +
              '<button type="button" onclick="deleteTimetableItem(\'' + htvEscapeAttr(item.id) + '\')" class="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Xóa</button>' +
            '</div>'
          );
        }).join('')
      : '<div class="text-xs text-slate-400 italic py-2">Chưa có nội dung</div>';

    return (
      '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2.5">' +
        '<div class="flex items-center justify-between border-b border-slate-100 pb-2">' +
          '<h4 class="font-extrabold text-sm text-slate-800">' + htvEscapeHtml(day) + '</h4>' +
          '<div class="flex items-center gap-1.5">' +
            '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">' + dayItems.length + ' mục</span>' +
            '<button type="button" onclick="htvSelectTkbDay(\'' + htvEscapeAttr(day) + '\')" class="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">Sửa</button>' +
          '</div>' +
        '</div>' +
        '<div class="space-y-2">' + rowsHtml + '</div>' +
      '</div>'
    );
  }).join('');

  container.innerHTML = formHtml + daysHtml;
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
  htvPullParentMissionsFromCloud();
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
const HTV_OPENROUTER_KEY_STORAGE = 'HTV_OPENROUTER_API_KEY';
const HTV_CEREBRAS_KEY_STORAGE = 'HTV_CEREBRAS_API_KEY';
const HTV_MISTRAL_KEY_STORAGE = 'HTV_MISTRAL_API_KEY';
const HTV_GITHUB_KEY_STORAGE = 'HTV_GITHUB_MODELS_KEY';
const HTV_GITHUB_REPO_TOKEN_STORAGE = 'HTV_GITHUB_REPO_TOKEN';
const HTV_CF_ACCOUNT_STORAGE = 'HTV_CF_ACCOUNT_ID';
const HTV_CF_TOKEN_STORAGE = 'HTV_CF_API_TOKEN';

const HTV_GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const HTV_GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const HTV_OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const HTV_CEREBRAS_ENDPOINT = 'https://api.cerebras.ai/v1/chat/completions';
const HTV_MISTRAL_ENDPOINT = 'https://api.mistral.ai/v1/chat/completions';
const HTV_GITHUB_ENDPOINT = 'https://models.github.ai/inference/chat/completions';

// Danh sách model ưu tiên trên Free Tier cho từng nền tảng
const HTV_GROQ_MODELS = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];
const HTV_GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen'];
const HTV_OPENROUTER_MODELS = ['openai/gpt-oss-120b:free', 'openai/gpt-oss-20b:free', 'meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free'];
const HTV_CEREBRAS_MODELS = ['gpt-oss-120b', 'qwen-3-235b-a22b-instruct-2507', 'llama-3.3-70b'];
const HTV_MISTRAL_MODELS_TUTOR = ['mistral-small-latest', 'codestral-latest'];
const HTV_MISTRAL_MODELS_CODE = ['codestral-latest', 'mistral-small-latest'];
const HTV_GITHUB_MODELS = ['openai/gpt-4.1-mini', 'openai/gpt-4o-mini'];
const HTV_CLOUDFLARE_MODELS = ['@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
const HTV_AI_TIMEOUT_MS = 12000;

function htvGetStoredTrim(key) {
  try { return (localStorage.getItem(key) || '').trim(); } catch (_) { return ''; }
}

function htvConfigureSimpleKey(storageKey, label, hintUrl) {
  const current = htvGetStoredTrim(storageKey);
  const input = window.prompt(
    'Nhập ' + label + ' (lấy miễn phí tại ' + hintUrl + ', chỉ lưu trên máy này).\nĐể trống nếu muốn xoá khoá:',
    current
  );
  if (input === null) return;
  try {
    const clean = input.trim();
    if (clean) {
      localStorage.setItem(storageKey, clean);
      showToast('Đã lưu ' + label + ' trên máy này.');
    } else {
      localStorage.removeItem(storageKey);
      showToast('Đã xoá ' + label + '.');
    }
  } catch (_) {}
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function configureOpenRouterKey() { htvConfigureSimpleKey(HTV_OPENROUTER_KEY_STORAGE, 'OpenRouter API Key', 'openrouter.ai/keys'); }
function configureCerebrasKey() { htvConfigureSimpleKey(HTV_CEREBRAS_KEY_STORAGE, 'Cerebras API Key', 'cloud.cerebras.ai'); }
function configureMistralKey() { htvConfigureSimpleKey(HTV_MISTRAL_KEY_STORAGE, 'Mistral API Key', 'console.mistral.ai'); }
function configureGithubModelsKey() { htvConfigureSimpleKey(HTV_GITHUB_KEY_STORAGE, 'GitHub Models Token (models:read)', 'github.com/settings/tokens'); }
function configureGithubRepoToken() { htvConfigureSimpleKey(HTV_GITHUB_REPO_TOKEN_STORAGE, 'GitHub Repo Token (quyền tạo repo & ghi file)', 'github.com/settings/tokens'); }

function configureCloudflareAi() {
  const curAcc = htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE);
  const curTok = htvGetStoredTrim(HTV_CF_TOKEN_STORAGE);
  const acc = window.prompt('Nhập Cloudflare Account ID (để trống nếu muốn tắt):', curAcc);
  if (acc === null) return;
  const tok = window.prompt('Nhập Cloudflare API Token (Workers AI Read/Run):', curTok);
  if (tok === null) return;
  try {
    const cleanAcc = acc.trim();
    const cleanTok = tok.trim();
    if (cleanAcc && cleanTok) {
      localStorage.setItem(HTV_CF_ACCOUNT_STORAGE, cleanAcc);
      localStorage.setItem(HTV_CF_TOKEN_STORAGE, cleanTok);
      showToast('Đã lưu cấu hình Cloudflare Workers AI.');
    } else {
      localStorage.removeItem(HTV_CF_ACCOUNT_STORAGE);
      localStorage.removeItem(HTV_CF_TOKEN_STORAGE);
      showToast('Đã xoá cấu hình Cloudflare Workers AI.');
    }
  } catch (_) {}
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvCountConfiguredAiProviders() {
  let n = 0;
  if (getGroqApiKey()) n++;
  if (getGeminiApiKey()) n++;
  if (htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_CEREBRAS_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE) && htvGetStoredTrim(HTV_CF_TOKEN_STORAGE)) n++;
  return n;
}

window.state.aiPrevId = window.state.aiPrevId || { main: null, drawer: null };
window.state.aiChatBuckets = (window.state.aiChatBuckets && typeof window.state.aiChatBuckets === 'object') ? window.state.aiChatBuckets : {};
window.state.aiPrevBuckets = (window.state.aiPrevBuckets && typeof window.state.aiPrevBuckets === 'object') ? window.state.aiPrevBuckets : {};
window.state.aiSubject = window.state.aiSubject || 'toan';
window.state.chatMain = Array.isArray(window.state.chatMain) ? window.state.chatMain : [];
window.state.chatDrawer = Array.isArray(window.state.chatDrawer) ? window.state.chatDrawer : [];

function htvGetAiSubjectsForCurrentGrade() {
  const g = Number(state.grade) || 3;
  const loaded = (typeof htvGetLoadedGradeSubjects === 'function') ? htvGetLoadedGradeSubjects(g) : [];
  if (loaded && loaded.length) {
    return loaded.map(function (k) {
      return { key: String(k), label: (typeof htvGetSubjectLabel === 'function') ? htvGetSubjectLabel(k) : String(k) };
    });
  }
  if (g <= 5) {
    return [
      { key: 'toan', label: 'Toán' },
      { key: 'tiengviet', label: 'Tiếng Việt' },
      { key: 'tienganh', label: 'Tiếng Anh' },
      { key: 'tnxh', label: 'TN&XH' },
      { key: 'tinhoc', label: 'Tin học' },
      { key: 'congnghe', label: 'Công nghệ' }
    ];
  }
  return [
    { key: 'toan', label: 'Toán' },
    { key: 'nguvan', label: 'Ngữ văn' },
    { key: 'tienganh', label: 'Tiếng Anh' },
    { key: 'khtn', label: 'KHTN' },
    { key: 'lsdl', label: 'LS&ĐL' },
    { key: 'tinhoc', label: 'Tin học' },
    { key: 'congnghe', label: 'Công nghệ' }
  ];
}

function htvEnsureValidAiSubject() {
  const list = htvGetAiSubjectsForCurrentGrade();
  const exists = list.find(function (s) { return s.key === state.aiSubject; });
  if (!exists && list.length) {
    state.aiSubject = list[0].key;
  }
  return list.find(function (s) { return s.key === state.aiSubject; }) || { key: 'toan', label: 'Toán' };
}

function htvSelectAiSubject(subjectKey) {
  state.aiSubject = String(subjectKey || 'toan');
  htvPendingMissionAsk.main = false;
  htvPendingMissionAsk.drawer = false;
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvGetAiChannelKey(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const scope = (typeof htvGetMissionScopeKey === 'function') ? htvGetMissionScopeKey() : ('grade_' + (Number(state.grade) || 3));
  if (htvAiMode === 'code') return mode + ':code:' + scope;
  if (htvAiMode === 'parent') return mode + ':parent:' + scope;
  const sub = htvEnsureValidAiSubject();
  return mode + ':tutor:' + scope + ':' + sub.key;
}

function htvGetActiveChatList(target) {
  const key = htvGetAiChannelKey(target);
  if (!Array.isArray(window.state.aiChatBuckets[key])) {
    window.state.aiChatBuckets[key] = [];
  }
  return window.state.aiChatBuckets[key];
}

function htvGetActivePrevId(target) {
  const key = htvGetAiChannelKey(target);
  return window.state.aiPrevBuckets[key] || null;
}

function htvSetActivePrevId(target, id) {
  const key = htvGetAiChannelKey(target);
  window.state.aiPrevBuckets[key] = id || null;
}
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

const HTV_SB_URL_KEY = 'HTV_SB_MISSION_URL';
const HTV_SB_ANON_KEY = 'HTV_SB_MISSION_ANON';
const HTV_SB_TABLE = 'htv_parent_missions';

function htvGetSupabaseMissionConfig() {
  const winCfg = window.HTV_SUPABASE_CONFIG || {};
  let url = '';
  let anonKey = '';
  try {
    url = (localStorage.getItem(HTV_SB_URL_KEY) || winCfg.url || '').trim().replace(/\/+$/, '');
    anonKey = (localStorage.getItem(HTV_SB_ANON_KEY) || winCfg.anonKey || winCfg.key || '').trim();
  } catch (_) {
    url = String(winCfg.url || '').trim().replace(/\/+$/, '');
    anonKey = String(winCfg.anonKey || winCfg.key || '').trim();
  }
  const familyCode = String((state && state.familyCode) || 'GIADINH123').trim().toUpperCase();
  if (!url || !anonKey) return null;
  return { url: url, anonKey: anonKey, familyCode: familyCode };
}

function htvConfigureSupabaseMissions() {
  const cur = htvGetSupabaseMissionConfig() || { url: '', anonKey: '', familyCode: state.familyCode || 'GIADINH123' };
  const nextUrl = window.prompt('Nhập Supabase Project URL (vd: https://xxxx.supabase.co):', cur.url);
  if (nextUrl === null) return;
  const nextKey = window.prompt('Nhập Supabase anon public key:', cur.anonKey);
  if (nextKey === null) return;
  const nextCode = window.prompt('Nhập Mã gia đình dùng chung giữa máy bố mẹ và máy bé (vd: GIADINH123):', cur.familyCode);
  if (nextCode === null) return;
  try {
    const cleanUrl = nextUrl.trim().replace(/\/+$/, '');
    const cleanKey = nextKey.trim();
    const cleanCode = (nextCode.trim() || 'GIADINH123').toUpperCase();
    if (cleanUrl && cleanKey) {
      localStorage.setItem(HTV_SB_URL_KEY, cleanUrl);
      localStorage.setItem(HTV_SB_ANON_KEY, cleanKey);
    } else {
      localStorage.removeItem(HTV_SB_URL_KEY);
      localStorage.removeItem(HTV_SB_ANON_KEY);
    }
    state.familyCode = cleanCode;
    if (typeof saveState === 'function') saveState();
    showToast(cleanUrl && cleanKey ? ('Đã lưu cấu hình đồng bộ (' + cleanCode + ').') : 'Đã tắt đồng bộ Supabase cho nhiệm vụ.');
  } catch (_) {}
  htvPullParentMissionsFromCloud();
}

async function htvPushParentMissionsToCloud(scopeKey, missionsArr) {
  const cfg = htvGetSupabaseMissionConfig();
  if (!cfg) return false;
  const today = htvTodayKey();
  try {
    const res = await fetch(cfg.url + '/rest/v1/' + HTV_SB_TABLE + '?on_conflict=family_code,mission_date,scope_key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': cfg.anonKey,
        'Authorization': 'Bearer ' + cfg.anonKey,
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify([{
        family_code: cfg.familyCode,
        mission_date: today,
        scope_key: scopeKey,
        missions: Array.isArray(missionsArr) ? missionsArr : [],
        updated_at: new Date().toISOString()
      }])
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

async function htvPullParentMissionsFromCloud() {
  const cfg = htvGetSupabaseMissionConfig();
  if (!cfg) return false;
  const today = htvTodayKey();
  try {
    const url = cfg.url + '/rest/v1/' + HTV_SB_TABLE +
      '?family_code=eq.' + encodeURIComponent(cfg.familyCode) +
      '&mission_date=eq.' + encodeURIComponent(today) +
      '&select=scope_key,missions';
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': 'Bearer ' + cfg.anonKey
      }
    });
    if (!res.ok) return false;
    const rows = await res.json();
    if (!Array.isArray(rows)) return false;
    const all = htvLoadAllParentMissions();
    all[today] = {};
    rows.forEach(function (row) {
      if (row && row.scope_key && Array.isArray(row.missions) && row.missions.length) {
        all[today][row.scope_key] = row.missions;
      }
    });
    try { localStorage.setItem(HTV_PARENT_MISSIONS_KEY, JSON.stringify(all)); } catch (_) {}
    return true;
  } catch (_) {
    return false;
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
  const tag = function (ok) { return ok ? '✅' : '➕'; };
  const choice = window.prompt(
    '⚙️ CÀI ĐẶT PHỤ HUYNH (Nhập số 1-11):\n' +
    '1. ' + tag(getGroqApiKey()) + ' Groq API Key\n' +
    '2. ' + tag(getGeminiApiKey()) + ' Gemini API Key\n' +
    '3. ' + tag(htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE)) + ' OpenRouter API Key (:free)\n' +
    '4. ' + tag(htvGetStoredTrim(HTV_CEREBRAS_KEY_STORAGE)) + ' Cerebras API Key\n' +
    '5. ' + tag(htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE)) + ' Mistral API Key (Codestral)\n' +
    '6. ' + tag(htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE)) + ' GitHub Models Token\n' +
    '7. ' + tag(htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE) && htvGetStoredTrim(HTV_CF_TOKEN_STORAGE)) + ' Cloudflare Workers AI\n' +
    '8. Đổi mã PIN phụ huynh\n' +
    '9. Chuyển chế độ AI (hiện tại: ' + (htvAiMode === 'code' ? 'Lập trình' : (htvAiMode === 'parent' ? 'Phụ Huynh' : 'Học')) + ')\n' +
    '10. Cài đặt đồng bộ Supabase cho nhiệm vụ\n' +
    '11. ' + tag(htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE)) + ' GitHub Repo Token (cũng hiện nút ở chế độ Code)'
  );
  if (choice === null) return;
  const c = choice.trim();
  if (c === '1') configureGroqKey();
  else if (c === '2') configureGeminiKey();
  else if (c === '3') configureOpenRouterKey();
  else if (c === '4') configureCerebrasKey();
  else if (c === '5') configureMistralKey();
  else if (c === '6') configureGithubModelsKey();
  else if (c === '7') configureCloudflareAi();
  else if (c === '8') {
    const nextPin = window.prompt('Nhập mã PIN mới (4-6 chữ số):');
    if (nextPin === null) return;
    const cleanPin = nextPin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      showToast('Mã PIN cần từ 4 đến 6 chữ số.');
      return;
    }
    try { localStorage.setItem(HTV_PARENT_PIN_KEY, cleanPin); } catch (_) {}
    showToast('Đã đổi mã PIN phụ huynh thành công.');
  } else if (c === '9') {
    htvToggleAiMode();
  } else if (c === '10') {
    htvConfigureSupabaseMissions();
  } else if (c === '11') {
    configureGithubRepoToken();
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

let htvCurrentAudio = null;
let htvAudioQueueCancel = false;

function htvStopSpeaking() {
  htvAudioQueueCancel = true;
  try {
    if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      window.speechSynthesis.cancel();
    }
  } catch (_) {}
  try {
    if (htvCurrentAudio) {
      htvCurrentAudio.pause();
      htvCurrentAudio.currentTime = 0;
      htvCurrentAudio = null;
    }
  } catch (_) {}
}

function htvSplitSpeechChunks(text, maxLen) {
  const limit = maxLen || 160;
  const parts = String(text || '').split(/(?<=[.!?;\n])\s+/);
  const chunks = [];
  let buf = '';
  parts.forEach(function (part) {
    const p = part.trim();
    if (!p) return;
    if ((buf + ' ' + p).trim().length <= limit) {
      buf = (buf + ' ' + p).trim();
    } else {
      if (buf) chunks.push(buf);
      if (p.length <= limit) {
        buf = p;
      } else {
        const words = p.split(/\s+/);
        let wbuf = '';
        words.forEach(function (w) {
          if ((wbuf + ' ' + w).trim().length <= limit) {
            wbuf = (wbuf + ' ' + w).trim();
          } else {
            if (wbuf) chunks.push(wbuf);
            wbuf = w;
          }
        });
        buf = wbuf;
      }
    }
  });
  if (buf) chunks.push(buf);
  return chunks;
}

function htvPlayAudioFallback(cleanText) {
  if (typeof Audio !== 'function') {
    showToast('Thiết bị này chưa hỗ trợ phát âm thanh.');
    return;
  }
  const chunks = htvSplitSpeechChunks(cleanText, 160);
  if (!chunks.length) return;
  htvAudioQueueCancel = false;
  let idx = 0;

  function playNext() {
    if (htvAudioQueueCancel || idx >= chunks.length) {
      htvCurrentAudio = null;
      return;
    }
    const q = encodeURIComponent(chunks[idx++]);
    const url = 'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + q;
    const audio = new Audio(url);
    htvCurrentAudio = audio;
    audio.onended = function () { playNext(); };
    audio.onerror = function () {
      htvCurrentAudio = null;
      showToast('Không phát được giọng đọc (kiểm tra mạng Wi-Fi/4G nhé).');
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        htvCurrentAudio = null;
        showToast('Không phát được giọng đọc (kiểm tra âm lượng hoặc mạng nhé).');
      });
    }
  }
  playNext();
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
  const clean = htvCleanTextForSpeech(text);
  if (!clean) return;
  htvStopSpeaking();

  // 1) Dùng SpeechSynthesis nếu thiết bị/trình duyệt hỗ trợ
  if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
    try {
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'vi-VN';
      utter.rate = 0.96;
      utter.pitch = 1.02;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const viVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('vi') === 0; });
      if (viVoice) utter.voice = viVoice;
      utter.onerror = function () { htvPlayAudioFallback(clean); };
      window.speechSynthesis.speak(utter);
      return;
    } catch (_) {}
  }

  // 2) Dự phòng bằng Audio TTS (chạy tốt trên Capacitor Android WebView)
  htvPlayAudioFallback(clean);
}

function htvSpeakMessageByIndex(target, idx) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const list = htvGetActiveChatList(mode);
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


function htvEnsureResponsiveStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('htv-responsive-style')) return;
  const style = document.createElement('style');
  style.id = 'htv-responsive-style';
  style.textContent = [
    '*, *::before, *::after { box-sizing: border-box; }',
    'html, body { max-width: 100%; overflow-x: hidden; -webkit-text-size-adjust: 100%; }',
    'body { padding-bottom: env(safe-area-inset-bottom, 0px); }',
    'main, section, .htv-card { max-width: 100%; min-width: 0; }',
    'img, video, svg, canvas, iframe { max-width: 100%; }',
    '.htv-chat-form { display: flex !important; align-items: center !important; gap: 6px !important; width: 100% !important; max-width: 100% !important; flex-wrap: nowrap !important; padding-left: 4px; padding-right: 4px; }',
    '#ai-input-main, #ai-input-drawer { flex: 1 1 0% !important; min-width: 0 !important; width: 0 !important; max-width: 100% !important; font-size: 15px !important; padding-left: 12px !important; padding-right: 10px !important; }',
    '#htv-mic-btn-main, #htv-mic-btn-drawer { flex: 0 0 auto !important; flex-shrink: 0 !important; white-space: nowrap !important; padding: 8px 10px !important; min-width: 40px; }',
    '.htv-chat-form button[type="submit"], .htv-chat-form button:last-child { flex: 0 0 auto !important; flex-shrink: 0 !important; white-space: nowrap !important; padding-left: 12px !important; padding-right: 12px !important; font-size: 14px !important; }',
    '.htv-quick-list { display: flex !important; flex-wrap: wrap !important; flex-direction: row !important; align-items: stretch !important; align-content: flex-start !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; overflow-x: visible !important; white-space: normal !important; padding-bottom: 4px !important; }',
    '.htv-quick-chip { flex: 0 1 auto !important; max-width: 100% !important; font-size: 13px !important; line-height: 1.35 !important; padding: 8px 12px !important; white-space: normal !important; word-break: break-word !important; text-align: left !important; min-height: 36px !important; }',
    '.htv-subject-list { display: flex !important; flex-wrap: wrap !important; gap: 6px !important; width: 100% !important; overflow-x: visible !important; }',
    '.htv-subject-pill { font-size: 13px !important; line-height: 1.25 !important; padding: 6px 11px !important; white-space: normal !important; }',
    '#ai-messages-main, #ai-messages-drawer, #ai-chat-main, #ai-chat-drawer { overflow-x: hidden !important; max-width: 100% !important; }',
    '#ai-messages-main > div, #ai-messages-drawer > div { min-width: 0 !important; max-width: 100% !important; }',
    '#ai-messages-main > div > div, #ai-messages-drawer > div > div { overflow-wrap: anywhere !important; word-break: break-word !important; min-width: 0 !important; }',
    '@media (max-width: 640px) {',
    '  header { padding-left: 10px !important; padding-right: 10px !important; }',
    '  .htv-chat-form { gap: 4px !important; }',
    '  #ai-input-main, #ai-input-drawer { font-size: 15px !important; padding: 8px 10px !important; }',
    '  .htv-chat-form button[type="submit"], .htv-chat-form button:last-child { padding-left: 10px !important; padding-right: 10px !important; font-size: 13px !important; }',
    '  #htv-mic-btn-main, #htv-mic-btn-drawer { padding: 8px 8px !important; min-width: 36px !important; }',
    '}',
    '@media (min-width: 768px) {',
    '  main { max-width: 980px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 20px !important; padding-right: 20px !important; }',
    '  .htv-quick-chip { font-size: 14px !important; padding: 9px 14px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}

function htvApplyResponsiveLayout() {
  if (typeof document === 'undefined') return;
  htvEnsureResponsiveStyles();

  // Fix chat input bars so Input + Mic + Send always fit on phone & tablet
  ['ai-input-main', 'ai-input-drawer'].forEach(function (inputId) {
    const input = document.getElementById(inputId);
    if (!input || !input.parentElement) return;
    input.parentElement.classList.add('htv-chat-form');
  });

  // Convert all quick-prompt chip groups (including static ones in index.html) into natural multi-line flex lists without shrinking text
  const quickBtns = document.querySelectorAll('button[onclick*="sendQuickPrompt"]');
  quickBtns.forEach(function (btn) {
    btn.classList.add('htv-quick-chip');
    btn.classList.remove('shrink-0', 'whitespace-nowrap', 'text-[10px]', 'text-[11px]');
    const parent = btn.parentElement;
    if (parent) {
      parent.classList.add('htv-quick-list');
      parent.classList.remove('overflow-x-auto', 'flex-nowrap', 'whitespace-nowrap', 'no-scrollbar');
    }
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
  htvApplyResponsiveLayout();
}

async function htvEnsureMicPermission() {
  if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
      }
      return true;
    } catch (err) {
      const name = err && err.name ? String(err.name) : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        showToast('Chưa được cấp quyền Micro! Bạn mở Cài đặt → Ứng dụng → Học Tập Việt → Quyền → bật Micro nhé.');
        return false;
      }
      return false;
    }
  }
  return true;
}

async function htvToggleVoiceInput(target) {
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
  const micOk = await htvEnsureMicPermission();
  if (!micOk) return;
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
    'Môn học hiện tại trong cửa sổ này: ' + htvEnsureValidAiSubject().label + '. ' +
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
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="underline text-indigo-600 font-semibold break-all">$1</a>');
  out = out.replace(/@@HTVMATH(\d+)@@/g, function (_, idx) { return mathTokens[Number(idx)] || ''; });
  return out;
}

const htvDownloadCache = {};
let htvDownloadSeq = 0;

function htvGuessFilenameFromLang(lang, firstLine, usedNames) {
  const cleanLang = String(lang || '').toLowerCase().trim();
  let name = '';
  const fl = String(firstLine || '').trim();
  const hintMatch = fl.match(/^(?:\/\/|#|<!--)\s*([\w.\-/]+\.(?:html|css|js|mjs|ts|json|py|md|txt|sql|yml|yaml))\s*(?:-->)?$/i);
  if (hintMatch) {
    name = hintMatch[1].replace(/^\/+/, '');
  } else if (cleanLang === 'html' || cleanLang === 'htm') name = 'index.html';
  else if (cleanLang === 'css') name = 'style.css';
  else if (cleanLang === 'js' || cleanLang === 'javascript') name = 'app.js';
  else if (cleanLang === 'ts' || cleanLang === 'typescript') name = 'app.ts';
  else if (cleanLang === 'py' || cleanLang === 'python') name = 'main.py';
  else if (cleanLang === 'json') name = 'data.json';
  else if (cleanLang === 'md' || cleanLang === 'markdown') name = 'README.md';
  else if (cleanLang === 'sql') name = 'schema.sql';
  else name = 'snippet.txt';

  if (usedNames && usedNames[name]) {
    const dot = name.lastIndexOf('.');
    const base = dot !== -1 ? name.slice(0, dot) : name;
    const ext = dot !== -1 ? name.slice(dot) : '';
    let idx = 2;
    while (usedNames[base + '_' + idx + ext]) idx++;
    name = base + '_' + idx + ext;
  }
  if (usedNames) usedNames[name] = true;
  return name;
}

function htvDownloadCachedFile(cacheId) {
  const item = htvDownloadCache[cacheId];
  if (!item) {
    showToast('Không tìm thấy nội dung file để tải.');
    return;
  }
  try {
    const blob = new Blob([item.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    showToast('Đang tải file ' + item.filename);
  } catch (_) {
    showToast('Thiết bị chưa hỗ trợ tải trực tiếp file này.');
  }
}

function htvExtractCodeFilesFromMessage(raw) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const files = [];
  const used = {};
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (/^```/.test(t)) {
      const lang = t.replace(/^```/, '').trim();
      i++;
      const codeLines = [];
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const content = codeLines.join('\n');
      if (content.trim()) {
        files.push({
          filename: htvGuessFilenameFromLang(lang, codeLines[0] || '', used),
          content: content
        });
      }
      continue;
    }
    i++;
  }
  return files;
}

function htvUtf8ToBase64(str) {
  try {
    return btoa(unescape(encodeURIComponent(str)));
  } catch (_) {
    return '';
  }
}

async function htvPushCodeMessageToGithub(target, msgIdx) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const list = htvGetActiveChatList(mode);
  const msg = list && list[Number(msgIdx)];
  if (!msg || !msg.text) return;

  const files = htvExtractCodeFilesFromMessage(msg.text);
  if (!files.length) {
    showToast('Không tìm thấy khối code nào trong tin nhắn này.');
    return;
  }

  let token = htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
  if (!token) {
    configureGithubRepoToken();
    token = htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
    if (!token) return;
  }

  const defaultName = 'vibe-app-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 5);
  const rawName = window.prompt('Đặt tên repo GitHub mới (không dấu, không khoảng trắng):', defaultName);
  if (rawName === null) return;
  const repoName = (rawName.trim() || defaultName).replace(/[^a-zA-Z0-9._-]/g, '-');

  showToast('Đang tạo dự án ' + repoName + ' trên GitHub...');
  const headers = {
    'Accept': 'application/vnd.github+json',
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  };

  try {
    // 1) Lấy username GitHub
    const userRes = await fetch('https://api.github.com/user', { method: 'GET', headers: headers });
    const userData = await userRes.json();
    if (!userRes.ok || !userData.login) {
      throw new Error((userData && userData.message) || 'Token GitHub không hợp lệ.');
    }
    const owner = userData.login;

    // 2) Tạo repo mới
    const repoRes = await fetch('https://api.github.com/user/repos', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        name: repoName,
        description: 'Created from Học Tập Việt Vibe Code',
        private: false,
        auto_init: true
      })
    });
    const repoData = await repoRes.json();
    if (!repoRes.ok) {
      throw new Error((repoData && repoData.message) || 'Không tạo được repo trên GitHub.');
    }
    const branch = repoData.default_branch || 'main';

    // 3) Đẩy từng file code lên repo
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const putRes = await fetch(
        'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName) + '/contents/' + f.filename,
        {
          method: 'PUT',
          headers: headers,
          body: JSON.stringify({
            message: 'Add ' + f.filename + ' via Học Tập Việt',
            content: htvUtf8ToBase64(f.content),
            branch: branch
          })
        }
      );
      if (!putRes.ok) {
        let pErr = null;
        try { pErr = await putRes.json(); } catch (_) {}
        throw new Error('Lỗi khi đẩy file ' + f.filename + ': ' + ((pErr && pErr.message) || putRes.status));
      }
    }

    const repoUrl = repoData.html_url || ('https://github.com/' + owner + '/' + repoName);
    const zipUrl = 'https://github.com/' + owner + '/' + repoName + '/archive/refs/heads/' + branch + '.zip';
    list.push({
      role: 'bot',
      text: '🚀 Đã tạo dự án GitHub **' + repoName + '** (' + files.length + ' file: ' +
        files.map(function (f) { return '`' + f.filename + '`'; }).join(', ') + ')!\n' +
        '- 🔗 Xem dự án: [Mở trên GitHub](' + repoUrl + ')\n' +
        '- ⬇️ Tải về máy: [Tải file ZIP mã nguồn](' + zipUrl + ')'
    });
    renderAiMessages(mode);
    showToast('Đã tạo repo ' + repoName + ' thành công!');
  } catch (err) {
    list.push({
      role: 'bot',
      text: 'Không tạo được repo GitHub: ' + ((err && err.message) || err)
    });
    renderAiMessages(mode);
  }
}

const HTV_LAST_GH_REPO_KEY = 'HTV_LAST_GH_REPO';
const HTV_LAST_GH_PATH_KEY = 'HTV_LAST_GH_PATH';

function htvBase64ToUtf8(b64) {
  try {
    return decodeURIComponent(escape(atob(String(b64 || '').replace(/\n/g, ''))));
  } catch (_) {
    return '';
  }
}

async function htvUpdateSingleFileInRepo(cacheId, target) {
  const item = htvDownloadCache[cacheId];
  if (!item || !item.content) {
    showToast('Không tìm thấy nội dung code để cập nhật.');
    return;
  }
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const list = htvGetActiveChatList(mode);

  let token = htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
  if (!token) {
    showToast('Chưa có GitHub Repo Token — hãy dán token để tiếp tục.');
    configureGithubRepoToken();
    token = htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
    if (!token) return;
  }

  const lastRepo = htvGetStoredTrim(HTV_LAST_GH_REPO_KEY) || 'app-hoc-tap';
  const repoInput = window.prompt('Nhập tên repo GitHub cần sửa (vd: app-hoc-tap hoặc user/repo):', lastRepo);
  if (repoInput === null) return;
  const repoClean = repoInput.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  if (!repoClean) return;

  const defaultPath = item.filename || htvGetStoredTrim(HTV_LAST_GH_PATH_KEY) || 'index.html';
  const pathInput = window.prompt('Nhập đường dẫn file trong repo (vd: www/app.js hoặc index.html):', defaultPath);
  if (pathInput === null) return;
  const filePath = pathInput.trim().replace(/^\/+/, '');
  if (!filePath) return;

  const headers = {
    'Accept': 'application/vnd.github+json',
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  };

  try {
    let owner = '';
    let repoName = repoClean;
    if (repoClean.indexOf('/') !== -1) {
      const parts = repoClean.split('/');
      owner = parts[0];
      repoName = parts[1];
    } else {
      const userRes = await fetch('https://api.github.com/user', { method: 'GET', headers: headers });
      const userData = await userRes.json();
      if (!userRes.ok || !userData.login) {
        throw new Error((userData && userData.message) || 'Token GitHub không hợp lệ.');
      }
      owner = userData.login;
    }

    try {
      localStorage.setItem(HTV_LAST_GH_REPO_KEY, owner + '/' + repoName);
      localStorage.setItem(HTV_LAST_GH_PATH_KEY, filePath);
    } catch (_) {}

    // Lấy thông tin nhánh mặc định
    const repoRes = await fetch('https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName), {
      method: 'GET',
      headers: headers
    });
    const repoData = await repoRes.json();
    if (!repoRes.ok) {
      throw new Error((repoData && repoData.message) || 'Không tìm thấy repo ' + owner + '/' + repoName);
    }
    const branch = repoData.default_branch || 'main';

    // Kiểm tra file hiện có để lấy SHA & cảnh báo nếu code mới ngắn hơn nhiều
    let existingSha = null;
    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    const getRes = await fetch(
      'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName) +
      '/contents/' + encodedPath + '?ref=' + encodeURIComponent(branch),
      { method: 'GET', headers: headers }
    );
    if (getRes.ok) {
      const existing = await getRes.json();
      existingSha = existing && existing.sha ? existing.sha : null;
      const oldText = existing && existing.content ? htvBase64ToUtf8(existing.content) : '';
      const oldLines = oldText ? oldText.split('\n').length : 0;
      const newLines = item.content.split('\n').length;
      if (oldLines >= 30 && newLines < oldLines * 0.5) {
        const ok = typeof window.confirm === 'function'
          ? window.confirm(
              '⚠️ Cảnh báo: File cũ trên GitHub có ' + oldLines + ' dòng, còn đoạn code mới chỉ có ' + newLines + ' dòng.\n' +
              'Nếu đây chỉ là 1 đoạn sửa nhỏ thì ghi đè có thể làm mất code cũ!\nBạn vẫn muốn ghi đè lên ' + filePath + '?'
            )
          : true;
        if (!ok) {
          showToast('Đã hủy ghi đè file ' + filePath + '.');
          return;
        }
      }
    }

    const commitMsg = window.prompt('Ghi chú commit (Enter để dùng mặc định):', (existingSha ? 'Update ' : 'Add ') + filePath + ' via Học Tập Việt');
    if (commitMsg === null) return;

    const putBody = {
      message: commitMsg.trim() || ((existingSha ? 'Update ' : 'Add ') + filePath),
      content: htvUtf8ToBase64(item.content),
      branch: branch
    };
    if (existingSha) putBody.sha = existingSha;

    const putRes = await fetch(
      'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName) +
      '/contents/' + encodedPath,
      { method: 'PUT', headers: headers, body: JSON.stringify(putBody) }
    );
    const putData = await putRes.json();
    if (!putRes.ok) {
      throw new Error((putData && putData.message) || ('HTTP ' + putRes.status));
    }

    const fileUrl = (putData && putData.content && putData.content.html_url) ||
      ('https://github.com/' + owner + '/' + repoName + '/blob/' + branch + '/' + filePath);
    const commitUrl = (putData && putData.commit && putData.commit.html_url) ||
      ('https://github.com/' + owner + '/' + repoName + '/commits/' + branch);
    list.push({
      role: 'bot',
      text: '✏️ Đã ' + (existingSha ? 'cập nhật' : 'thêm mới') + ' file `' + filePath + '` trong repo **' + owner + '/' + repoName + '**!\n' +
        '- 📄 File: [Xem file trên GitHub](' + fileUrl + ')\n' +
        '- ✅ Commit: [Xem thay đổi](' + commitUrl + ')'
    });
    renderAiMessages(mode);
    showToast('Đã cập nhật ' + filePath + ' lên GitHub!');
  } catch (err) {
    list.push({
      role: 'bot',
      text: 'Không cập nhật được file trên GitHub: ' + ((err && err.message) || err)
    });
    renderAiMessages(mode);
  }
}

let htvOneShotSystemOverride = null;
let htvOneShotDomain = null;

function htvGetSmartProviderOrder(aiMode, subjectKey, domainOverride) {
  // 1) Tạo Slide HTML hoàn chỉnh (cần ngữ cảnh dài, bố cục HTML/CSS đẹp)
  if (domainOverride === 'slide') {
    return ['gemini', 'mistral', 'github', 'openrouter', 'cerebras', 'groq', 'cloudflare'];
  }
  // 2) Chế độ Lập trình / Vibe Code (mạnh code nhất: Codestral, GPT-4.1 mini)
  if (aiMode === 'code') {
    return ['mistral', 'github', 'groq', 'cerebras', 'gemini', 'openrouter', 'cloudflare'];
  }
  const sub = String(subjectKey || '').toLowerCase();
  // 3) Toán & Khoa học (mạnh suy luận logic & LaTeX)
  if (sub === 'toan' || sub === 'khtn' || sub === 'tnxh') {
    return ['gemini', 'groq', 'cerebras', 'openrouter', 'github', 'mistral', 'cloudflare'];
  }
  // 4) Tiếng Anh (phản xạ giao tiếp cực nhanh, sửa ngữ pháp tự nhiên)
  if (sub === 'tienganh') {
    return ['groq', 'gemini', 'cerebras', 'mistral', 'openrouter', 'github', 'cloudflare'];
  }
  // 5) Tin học & Công nghệ
  if (sub === 'tinhoc' || sub === 'congnghe') {
    return ['mistral', 'github', 'groq', 'cerebras', 'gemini', 'openrouter', 'cloudflare'];
  }
  // 6) Tiếng Việt, Ngữ văn, LS&ĐL, GDCD, Đạo đức (mạnh diễn đạt tiếng Việt tự nhiên & tâm lý)
  return ['gemini', 'openrouter', 'groq', 'cerebras', 'mistral', 'github', 'cloudflare'];
}

function htvOpenHtmlPreview(cacheId) {
  const item = htvDownloadCache[cacheId];
  if (!item || !item.content) {
    showToast('Không tìm thấy nội dung slide để trình chiếu.');
    return;
  }
  const existing = document.getElementById('htv-slide-preview-modal');
  if (existing && existing.parentElement) existing.parentElement.removeChild(existing);

  const modal = document.createElement('div');
  modal.id = 'htv-slide-preview-modal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0f172a;display:flex;flex-direction:column;';

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#1e293b;color:#fff;font-size:13px;font-weight:700;';
  const title = document.createElement('span');
  title.textContent = '📊 Trình chiếu: ' + (item.filename || 'slide.html');
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:8px;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = '⬇️ Tải về';
  dlBtn.style.cssText = 'padding:5px 10px;border-radius:8px;background:#10b981;color:#fff;font-size:12px;font-weight:700;border:none;';
  dlBtn.onclick = function () { htvDownloadCachedFile(cacheId); };

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕ Đóng';
  closeBtn.style.cssText = 'padding:5px 10px;border-radius:8px;background:#ef4444;color:#fff;font-size:12px;font-weight:700;border:none;';
  closeBtn.onclick = function () {
    if (modal.parentElement) modal.parentElement.removeChild(modal);
  };

  actions.appendChild(dlBtn);
  actions.appendChild(closeBtn);
  bar.appendChild(title);
  bar.appendChild(actions);

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'flex:1;width:100%;border:none;background:#fff;';
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  iframe.srcdoc = item.content;

  modal.appendChild(bar);
  modal.appendChild(iframe);
  document.body.appendChild(modal);
}

function htvRequestAiSlideDeck(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const aiProfile = htvGetActiveAiProfile();
  const sub = htvEnsureValidAiSubject();
  const defaultTopic = sub.label + ' - Lớp ' + aiProfile.grade;
  const topic = window.prompt(
    '📊 Con muốn làm bản Slide thuyết trình về chủ đề nào? (môn ' + sub.label + '):',
    defaultTopic
  );
  if (topic === null) return;
  const cleanTopic = topic.trim() || defaultTopic;

  htvOneShotSystemOverride =
    'Bạn là chuyên gia thiết kế bài thuyết trình giáo dục cho học sinh Việt Nam. ' +
    'Hãy tạo MỘT FILE HTML HOÀN CHỈNH (tự chứa CSS + JS trong cùng 1 file) là bản SLIDE TRÌNH CHIẾU đẹp mắt, màu sắc tươi sáng, chữ to dễ đọc trên điện thoại cho học sinh tên ' +
    aiProfile.name + ' (Lớp ' + aiProfile.grade + '), môn ' + sub.label + '. ' +
    'Yêu cầu bắt buộc: ' +
    '(1) Gồm đúng 5 đến 6 slide: Bìa (tên chủ đề + tên học sinh), Kiến thức chính, Ví dụ minh họa dễ hiểu, 1 câu hỏi đố vui tương tác, Tóm tắt & Lời cảm ơn. ' +
    '(2) Có nút "Trước" / "Tiếp" to rõ và số trang (vd: 1 / 6), hỗ trợ phím mũi tên trái/phải. ' +
    '(3) Đặt TOÀN BỘ mã nguồn HTML trong DUY NHẤT 1 khối ```html ... ``` bắt đầu bằng <!-- slide.html --> để bé bấm trình chiếu ngay.';

  htvOneShotDomain = 'slide';
  sendMessageToGemini('Tạo bản slide trình chiếu hoàn chỉnh về chủ đề: ' + cleanTopic, mode);
}

function htvRenderAiMarkdown(raw, target) {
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
      const codeText = codeLines.join('\n');
      const dlId = 'dl_' + (++htvDownloadSeq);
      const fname = htvGuessFilenameFromLang(lang, codeLines[0] || '', null);
      htvDownloadCache[dlId] = { filename: fname, content: codeText };
      html.push(
        '<div class="my-2 rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono leading-relaxed">' +
          '<div class="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-700">' +
            '<span class="text-[10px] uppercase tracking-wider text-slate-300">' + htvEscapeHtml(fname) + '</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (/\.html?$/i.test(fname)
                ? '<button type="button" onclick="htvOpenHtmlPreview(\'' + dlId + '\')" class="px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-[10px] font-sans font-bold">▶️ Trình chiếu</button>'
                : '') +
              '<button type="button" onclick="htvUpdateSingleFileInRepo(\'' + dlId + '\',\'' + (target === 'drawer' ? 'drawer' : 'main') + '\')" class="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-sans font-bold">✏️ Sửa repo</button>' +
              '<button type="button" onclick="htvDownloadCachedFile(\'' + dlId + '\')" class="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-sans font-bold">⬇️ Tải file</button>' +
            '</div>' +
          '</div>' +
          '<div class="overflow-x-auto"><pre class="m-0"><code>' + htvEscapeHtml(codeText) + '</code></pre></div>' +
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
  const list = htvGetActiveChatList(target);
  const providerCount = htvCountConfiguredAiProviders();
  const hasAny = providerCount > 0;

  const aiProfileHeader = htvGetActiveAiProfile();
  let statusText = '🔑 Chưa cài đặt AI (chạm 5 lần để mở Phụ Huynh)';
  if (htvAiMode === 'parent') {
    statusText = '👨‍👩‍👧 Giao nhiệm vụ cho ' + htvEscapeHtml(aiProfileHeader.name) + ' (Lớp ' + aiProfileHeader.grade + ')';
  } else if (hasAny) {
    statusText = htvAiMode === 'code' ? '💻 Chế độ Lập trình' : '✅ Gia sư AI sẵn sàng';
  }

  // Ẩn hoàn toàn mọi nút cài đặt API Key (Groq, Gemini...) khỏi màn hình học/code; chỉ mở trong Menu Phụ Huynh
  const keyButtons = '';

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

  const aiProfileCard = htvGetActiveAiProfile();
  const activeSubject = htvEnsureValidAiSubject();
  const subjectTabsHtml = htvAiMode === 'tutor'
    ? (
        '<div class="htv-subject-list flex flex-wrap items-center gap-1.5 pb-1">' +
          '<button type="button" onclick="htvRequestAiSlideDeck(\'' + (target === 'drawer' ? 'drawer' : 'main') + '\')" class="htv-subject-pill rounded-full font-bold bg-amber-400 border border-amber-500 text-slate-900 shadow-sm">📊 Tạo Slide</button>' +
          htvGetAiSubjectsForCurrentGrade().map(function (s) {
            const active = s.key === activeSubject.key;
            return '<button type="button" onclick="htvSelectAiSubject(\'' + htvEscapeAttr(s.key) + '\')" class="htv-subject-pill rounded-full font-bold border ' +
              (active ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600') + '">' +
              htvEscapeHtml(s.label) +
            '</button>';
          }).join('') +
        '</div>'
      )
    : '';
  const codeIntroCard = htvAiMode === 'code'
    ? (
        '<div class="bg-gradient-to-br from-slate-900 to-indigo-950 text-slate-100 rounded-2xl border border-indigo-500/40 p-4 text-xs shadow-sm space-y-2.5">' +
          '<div class="font-extrabold text-sm text-amber-300">💻 Chào ' + htvEscapeHtml(aiProfileCard.name) + ' đến với Góc Sáng Tạo Code!</div>' +
          '<div><strong class="text-emerald-300">🚀 Con có thể làm gì?</strong> Nói hoặc gõ ý tưởng bằng tiếng Việt để AI viết code, nhờ giải thích dễ hiểu từng dòng, sửa lỗi, bấm <b>⬇️ Tải file</b> hoặc đưa lên GitHub.</div>' +
          '<div><strong class="text-sky-300">🎨 Tạo ra sản phẩm gì?</strong> Trò chơi đoán số, thẻ học từ vựng tiếng Anh (flashcard), đồng hồ học bài, máy tính mini, thiệp chúc mừng động...</div>' +
          '<div><strong class="text-pink-300">🌟 Lợi ích cho con:</strong> Rèn tư duy logic, tự tin biến ý tưởng thành sản phẩm thật, làm quen công nghệ sớm và học được cách thử – sửa lỗi.</div>' +
          '<div class="htv-quick-list pt-1">' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML trò chơi đoán số từ 1 đến 20 thật vui cho học sinh lớp ' + aiProfileCard.grade + '\',' + (target === 'drawer' ? 'true' : 'false') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">🎮 Game đoán số</button>' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML flashcard lật thẻ học 10 từ vựng tiếng Anh lớp ' + aiProfileCard.grade + '\',' + (target === 'drawer' ? 'true' : 'false') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">🃏 Flashcard Anh</button>' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML đồng hồ đếm ngược học bài 25 phút dễ thương\',' + (target === 'drawer' ? 'true' : 'false') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">⏰ Đồng hồ học bài</button>' +
            '<button type="button" onclick="configureGithubRepoToken(); renderAiMessages(\'' + (target === 'drawer' ? 'drawer' : 'main') + '\');" class="htv-quick-chip rounded-lg ' + (htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE) ? 'bg-emerald-600/80 border-emerald-400 text-white' : 'bg-amber-500/90 border-amber-300 text-slate-900') + ' border font-bold">' + (htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE) ? '✅ GitHub Token' : '🔑 GitHub Token') + '</button>' +
          '</div>' +
        '</div>'
      )
    : '';

  if (!list.length) {
    const aiProfile = aiProfileCard;
    const greeting = 'Chào ' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')!';
    host.innerHTML =
      keyBanner +
      subjectTabsHtml +
      (htvAiMode === 'code'
        ? codeIntroCard
        : '<div class="bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 shadow-sm">' +
            (htvAiMode === 'parent'
              ? '<strong>Chế độ Phụ Huynh:</strong> Nhập nhiệm vụ hôm nay cho <strong>' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')</strong> vào ô chat bên dưới nhé! (Gõ <code>xóa</code> nếu muốn xoá nhiệm vụ hôm nay.)'
              : '<strong>' + greeting + '</strong> Đây là phòng học riêng môn <strong>' + htvEscapeHtml(activeSubject.label) + '</strong>. Con hỏi bài nào, mình sẽ gợi ý từng bước để con tự giải nhé!') +
          '</div>');
    htvInjectMicButtons();
    return;
  }

  host.innerHTML = keyBanner + subjectTabsHtml + codeIntroCard + list.map(function (m, idx) {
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
          htvRenderAiMarkdown(m.text, target) +
          (m.text && m.text !== 'Đang suy nghĩ...' && m.text.indexOf('Đang thử ') !== 0
            ? '<div class="mt-1.5 flex flex-wrap items-center justify-end gap-1.5">' +
                (m.text.indexOf('```') !== -1
                  ? '<button type="button" onclick="htvPushCodeMessageToGithub(\'' + target + '\',' + idx + ')" class="text-[11px] font-semibold text-emerald-700 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200">🚀 Tạo repo GitHub</button>'
                  : '') +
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
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const key = htvGetAiChannelKey(mode);
  window.state.aiChatBuckets[key] = [];
  window.state.aiPrevBuckets[key] = null;
  htvPendingMissionAsk[mode] = false;
  htvAiBusy[mode] = false;
  renderAiMessages(mode);
  showToast('Đã xoá lịch sử của cửa sổ chat hiện tại.');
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

async function htvCallOpenAiCompatible(providerName, endpoint, models, list, botIdx, mode, systemInstruction, apiKey, extraHeaders) {
  let lastErr = null;
  const messages = htvBuildGroqMessages(list, systemInstruction);
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      if (i > 0) {
        list[botIdx] = { role: 'bot', text: 'Đang thử ' + providerName + ' (' + model + ')...' };
        renderAiMessages(mode);
      }
      const body = { model: model, messages: messages, temperature: htvAiMode === 'code' ? 0.2 : 0.4 };
      if (model.indexOf('qwen/') === 0) {
        body.reasoning_effort = 'none';
      }
      const headers = Object.assign({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      }, extraHeaders || {});
      const data = await htvFetchJsonWithTimeout(
        endpoint,
        { method: 'POST', headers: headers, body: JSON.stringify(body) },
        providerName + ':' + model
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
  const prevId = htvGetActivePrevId(mode);
  if (prevId) {
    payload.previous_interaction_id = prevId;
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
      htvSetActivePrevId(mode, (data && data.id) || htvGetActivePrevId(mode));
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

  const list = htvGetActiveChatList(mode);
  const aiProfileNow = htvGetActiveAiProfile();

  // Chế độ Phụ Huynh: lưu trực tiếp nhiệm vụ cho bé đang chọn (không cần gọi API)
  if (htvAiMode === 'parent') {
    list.push({ role: 'user', text: clean });
    const scopeKey = htvGetMissionScopeKey();
    if (clean.toLowerCase() === 'xóa' || clean.toLowerCase() === 'xoa') {
      htvClearTodayParentMissions();
      const pushed = await htvPushParentMissionsToCloud(scopeKey, []);
      list.push({
        role: 'bot',
        text: 'Đã xoá nhiệm vụ hôm nay của **' + aiProfileNow.name + ' (Lớp ' + aiProfileNow.grade + ')**' +
          (pushed ? ' (đã đồng bộ lên máy bé).' : ' (đã lưu trên máy này).')
      });
    } else {
      htvSaveTodayParentMission(clean);
      const missions = htvGetTodayParentMissions();
      const pushed = await htvPushParentMissionsToCloud(scopeKey, missions);
      list.push({
        role: 'bot',
        text: 'Đã lưu nhiệm vụ hôm nay cho **' + aiProfileNow.name + ' (Lớp ' + aiProfileNow.grade + ')**' +
          (pushed ? ' (☁️ đã đồng bộ sang máy bé!)' : ' (lưu trên máy này)') + '!\n' +
          missions.map(function (m, idx) { return (idx + 1) + '. ' + m; }).join('\n') +
          '\nKhi bé kết thúc trò chuyện và nói **có**, AI sẽ nhắc đúng danh sách này cho bé.'
      });
    }
    renderAiMessages(mode);
    return;
  }

  // Khi bé trả lời "có" sau câu hỏi nhắc nhiệm vụ hôm nay
  if (htvAiMode === 'tutor' && htvPendingMissionAsk[mode] && htvIsAffirmativeReply(clean)) {
    await htvPullParentMissionsFromCloud();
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

  function buildProviderList() {
    const groqKey = getGroqApiKey();
    const geminiKey = getGeminiApiKey();
    const openRouterKey = htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE);
    const cerebrasKey = htvGetStoredTrim(HTV_CEREBRAS_KEY_STORAGE);
    const mistralKey = htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE);
    const githubKey = htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE);
    const cfAcc = htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE);
    const cfTok = htvGetStoredTrim(HTV_CF_TOKEN_STORAGE);

    const map = {};
    if (groqKey) {
      map.groq = { name: 'Groq', run: function () { return htvCallOpenAiCompatible('Groq', HTV_GROQ_ENDPOINT, HTV_GROQ_MODELS, list, botIdx, mode, systemInstruction, groqKey); } };
    }
    if (cerebrasKey) {
      map.cerebras = { name: 'Cerebras', run: function () { return htvCallOpenAiCompatible('Cerebras', HTV_CEREBRAS_ENDPOINT, HTV_CEREBRAS_MODELS, list, botIdx, mode, systemInstruction, cerebrasKey); } };
    }
    if (geminiKey) {
      map.gemini = { name: 'Gemini', run: function () { return htvCallGeminiWithFallback(list, botIdx, mode, clean, systemInstruction, geminiKey); } };
    }
    if (openRouterKey) {
      map.openrouter = {
        name: 'OpenRouter',
        run: function () {
          return htvCallOpenAiCompatible('OpenRouter', HTV_OPENROUTER_ENDPOINT, HTV_OPENROUTER_MODELS, list, botIdx, mode, systemInstruction, openRouterKey, {
            'HTTP-Referer': 'https://github.com/vannguyenhaibk-lab/app-hoc-tap',
            'X-Title': 'Hoc Tap Viet'
          });
        }
      };
    }
    if (mistralKey) {
      const mModels = htvAiMode === 'code' ? HTV_MISTRAL_MODELS_CODE : HTV_MISTRAL_MODELS_TUTOR;
      map.mistral = { name: 'Mistral', run: function () { return htvCallOpenAiCompatible('Mistral', HTV_MISTRAL_ENDPOINT, mModels, list, botIdx, mode, systemInstruction, mistralKey); } };
    }
    if (githubKey) {
      map.github = { name: 'GitHub Models', run: function () { return htvCallOpenAiCompatible('GitHub Models', HTV_GITHUB_ENDPOINT, HTV_GITHUB_MODELS, list, botIdx, mode, systemInstruction, githubKey); } };
    }
    if (cfAcc && cfTok) {
      const cfUrl = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(cfAcc) + '/ai/v1/chat/completions';
      map.cloudflare = { name: 'Cloudflare AI', run: function () { return htvCallOpenAiCompatible('Cloudflare AI', cfUrl, HTV_CLOUDFLARE_MODELS, list, botIdx, mode, systemInstruction, cfTok); } };
    }

    const activeSubKey = htvEnsureValidAiSubject().key;
    const order = htvGetSmartProviderOrder(htvAiMode, activeSubKey, typeof activeDomain !== 'undefined' ? activeDomain : null);
    return order.map(function (id) { return map[id]; }).filter(Boolean);
  }

  const activeDomain = htvOneShotDomain;
  htvOneShotDomain = null;
  let providers = buildProviderList();
  if (!providers.length) {
    showToast('Chưa cài đặt API Key AI. Phụ huynh chạm 5 lần thanh tiêu đề và nhập mã PIN để cài nhé!');
    return;
  }

  list.push({ role: 'user', text: clean });
  const botIdx = list.push({ role: 'bot', text: 'Đang suy nghĩ...' }) - 1;
  htvAiBusy[mode] = true;
  renderAiMessages(mode);

  const systemInstruction = htvOneShotSystemOverride || buildSocraticSystemInstruction();
  htvOneShotSystemOverride = null;
  let lastErr = null;
  const provErrors = [];
  let replied = false;

  try {
    for (let p = 0; p < providers.length; p++) {
      const prov = providers[p];
      if (p > 0) {
        list[botIdx] = { role: 'bot', text: 'Đang chuyển sang ' + prov.name + '...' };
        renderAiMessages(mode);
      }
      const pRes = await prov.run();
      if (pRes && pRes.ok) {
        list[botIdx] = { role: 'bot', text: pRes.text };
        replied = true;
        break;
      }
      lastErr = pRes && pRes.error;
      const errMsg = (lastErr && lastErr.message) ? String(lastErr.message) : 'Không phản hồi';
      provErrors.push('- **' + prov.name + '**: ' + errMsg);
    }

    if (!replied) {
      const rawMsg = (lastErr && lastErr.message) ? lastErr.message : 'Không thể kết nối máy chủ.';
      const isNetworkErr = provErrors.length <= 1 && (rawMsg.toLowerCase().indexOf('failed to fetch') !== -1 || rawMsg.toLowerCase().indexOf('network') !== -1);
      list[botIdx] = {
        role: 'bot',
        text: isNetworkErr
          ? 'Không kết nối được tới máy chủ AI (mạng bị ngắt hoặc quá chậm). Bạn kiểm tra Wi-Fi/4G, tắt VPN (nếu có) rồi thử gửi lại nhé!'
          : 'Không gọi được các AI đang bật:\n' + provErrors.join('\n') + '\n\nMẹo: Nếu thấy **OpenRouter: User not found**, hãy kiểm tra hoặc dán lại OpenRouter API Key trong Menu Phụ Huynh.'
      };
    }
  } finally {
    if (replied && htvAiMode === 'tutor' && list[botIdx] && list[botIdx].text) {
      await htvPullParentMissionsFromCloud();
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
  htvApplyResponsiveLayout();
  renderLearnView();
  switchTab('learn');
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}
