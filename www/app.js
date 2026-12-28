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

let htvSupabaseClient = null;
let htvRealtimeChannel = null;
let htvHasTimetableColumn = true;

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

function getSupabaseSyncClient() {
  if (htvSupabaseClient) return htvSupabaseClient;
  const cfg = window.HTV_SUPABASE_CONFIG || {};
  const url = String(cfg.url || '').trim();
  const anonKey = String(cfg.anonKey || '').trim();
  if (!url || !anonKey || !window.supabase || typeof window.supabase.createClient !== 'function') {
    return null;
  }
  htvSupabaseClient = window.supabase.createClient(url, anonKey);
  return htvSupabaseClient;
}

function setSyncStatus(text, isLive) {
  const el = document.getElementById('task-sync-status');
  if (!el) return;
  const dotClass = isLive ? 'bg-emerald-200 animate-pulse' : 'bg-amber-200';
  el.innerHTML = '<span class="w-2 h-2 rounded-full ' + dotClass + '"></span> ' + htvEscapeHtml(text);
}

function applyCloudRow(row) {
  if (!row) return;
  if (Array.isArray(row.kids) && row.kids.length) state.kids = row.kids;
  if (Array.isArray(row.tasks)) state.tasks = row.tasks;
  if (Array.isArray(row.timetable)) state.timetable = row.timetable;
  htvEnsureKidsState();
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
}

async function syncFamilyDataToCloud() {
  const client = getSupabaseSyncClient();
  const code = String(state.familyCode || 'GIADINH123').trim().toUpperCase();
  if (!code) return;
  if (!client) {
    setSyncStatus('Lưu máy này', false);
    return;
  }

  const basePayload = {
    family_code: code,
    kids: state.kids,
    tasks: state.tasks,
    updated_at: Date.now()
  };

  let payload = htvHasTimetableColumn
    ? Object.assign({}, basePayload, { timetable: state.timetable })
    : basePayload;

  let { error } = await client
    .from('family_sync')
    .upsert(payload, { onConflict: 'family_code' });

  // Fallback nếu bảng Supabase chưa tạo cột timetable
  if (error && htvHasTimetableColumn && /timetable/i.test(error.message || '')) {
    htvHasTimetableColumn = false;
    const retry = await client
      .from('family_sync')
      .upsert(basePayload, { onConflict: 'family_code' });
    error = retry.error;
  }

  if (error) {
    setSyncStatus('Lỗi đồng bộ', false);
    throw error;
  }
  setSyncStatus('Live • ' + code, true);
}

async function loadSyncedFamilyData() {
  const client = getSupabaseSyncClient();
  const code = String(state.familyCode || 'GIADINH123').trim().toUpperCase();
  if (!client) {
    setSyncStatus('Lưu máy này', false);
    renderKidsSelector('task-kid-selector');
    renderTasksView();
    renderTimetableView();
    startSupabaseFamilySync();
    return;
  }

  const columns = htvHasTimetableColumn
    ? 'kids, tasks, timetable, updated_at'
    : 'kids, tasks, updated_at';

  let { data, error } = await client
    .from('family_sync')
    .select(columns)
    .eq('family_code', code)
    .maybeSingle();

  if (error && htvHasTimetableColumn && /timetable/i.test(error.message || '')) {
    htvHasTimetableColumn = false;
    const retry = await client
      .from('family_sync')
      .select('kids, tasks, updated_at')
      .eq('family_code', code)
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }

  if (!error && data) {
    applyCloudRow(data);
    setSyncStatus('Live • ' + code, true);
  } else {
    renderKidsSelector('task-kid-selector');
    renderTasksView();
    renderTimetableView();
    setSyncStatus(error ? 'Lỗi tải cloud' : 'Sẵn sàng', false);
    if (error) {
      showToast('Lỗi nạp Supabase: ' + (error.message || 'không xác định'));
    }
  }
  startSupabaseFamilySync();
}

function startSupabaseFamilySync() {
  const client = getSupabaseSyncClient();
  const code = String(state.familyCode || 'GIADINH123').trim().toUpperCase();
  if (!client || !code) return;

  if (htvRealtimeChannel && typeof client.removeChannel === 'function') {
    client.removeChannel(htvRealtimeChannel);
    htvRealtimeChannel = null;
  }

  htvRealtimeChannel = client
    .channel('family_sync_' + code)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'family_sync', filter: 'family_code=eq.' + code },
      function (payload) {
        const row = payload && payload.new;
        if (!row) return;
        applyCloudRow(row);
        setSyncStatus('Live • ' + code, true);
      }
    )
    .subscribe(function (status) {
      if (status === 'SUBSCRIBED') {
        setSyncStatus('Live • ' + code, true);
      }
    });
}

async function applyFamilySyncCode() {
  const input = document.getElementById('task-family-code-input');
  const code = String((input && input.value) || 'GIADINH123').trim().toUpperCase() || 'GIADINH123';
  if (input) input.value = code;
  state.familyCode = code;
  saveState();
  await loadSyncedFamilyData();
  showToast('Đã đồng bộ mã ' + code + '.');
}

function htvPersistAndSync(toastMessage) {
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
  syncFamilyDataToCloud()
    .then(function () {
      if (toastMessage) showToast(toastMessage);
    })
    .catch(function (err) {
      showToast((toastMessage ? toastMessage + ' ' : '') + '(Lỗi cloud: ' + (err && err.message ? err.message : 'kiểm tra RLS') + ')');
    });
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
          '<div class="text-xs font-bold text-teal-700">' + htvEscapeHtml(t.category || 'Học tập') + ' • ' + htvEscapeHtml(t.due || 'Hôm nay') + '</div>' +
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
    due: (document.getElementById('task-due-input') || {}).value || 'Hôm nay',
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
  if (tab === 'ai') renderAiMessages('main');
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
      due: 'Hôm nay',
      stars: 5,
      done: false
    });
  });
  if (ta) ta.value = '';
  closeZaloTaskModal();
  htvPersistAndSync('Đã thêm ' + lines.length + ' nhiệm vụ từ Zalo.');
}

async function loadGradeDataFiles() {}
function selectLevel() {}
function handleKnowledgeSearch() {}
function clearKnowledgeSearch() {}
function renderAdvancedView() {}

/* === GEMINI INTERACTIONS API (CÁCH 1: BYOK - LƯU KEY RIÊNG TRÊN ĐIỆN THOẠI) === */
const HTV_GEMINI_KEY_STORAGE = 'HTV_GEMINI_API_KEY';
const HTV_GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const HTV_GEMINI_MODEL = 'gemini-4-hydrogen';

state.aiPrevId = state.aiPrevId || { main: null, drawer: null };
state.chatMain = Array.isArray(state.chatMain) ? state.chatMain : [];
state.chatDrawer = Array.isArray(state.chatDrawer) ? state.chatDrawer : [];

function getGeminiApiKey() {
  try { return (localStorage.getItem(HTV_GEMINI_KEY_STORAGE) || '').trim(); } catch (_) { return ''; }
}

function configureGeminiKey() {
  const current = getGeminiApiKey();
  const input = window.prompt(
    'Nhập Gemini API Key của bạn (chỉ lưu riêng trên máy này, không gửi lên GitHub).\nĐể trống nếu muốn xoá khoá:',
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

function buildSocraticSystemInstruction() {
  const activeKid = (state.kids || []).find(function (k) { return k.id === state.activeKidId; }) || (state.kids && state.kids[0]);
  const kidName = activeKid ? activeKid.name : 'bé';
  const kidGrade = activeKid ? (Number(activeKid.grade) || 3) : 3;
  return (
    'Bạn là Gia sư AI Socratic của ứng dụng Học Tập Việt. ' +
    'Học sinh đang trò chuyện tên là ' + kidName + ' (Lớp ' + kidGrade + '). ' +
    'Hãy trả lời thân thiện, ngắn gọn, dễ hiểu phù hợp lứa tuổi lớp ' + kidGrade + '. ' +
    'Quy tắc: giải thích kiến thức và gợi ý tư duy từng bước, KHÔNG làm hộ hoặc đưa thẳng đáp án cuối cùng khi bé đang hỏi bài tập. ' +
    'Nếu bé hỏi tiếng Anh, hãy sửa nhẹ lỗi ngữ pháp và đặt 1 câu hỏi nối tiếp.'
  );
}

function renderAiMessages(target) {
  const id = target === 'drawer' ? 'ai-messages-drawer' : 'ai-messages-main';
  const host = document.getElementById(id);
  if (!host) return;
  const list = target === 'drawer' ? state.chatDrawer : state.chatMain;
  const hasKey = Boolean(getGeminiApiKey());

  const keyBanner =
    '<div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ' +
    (hasKey ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900') + '">' +
      '<span>' + (hasKey ? '✅ Đã kết nối Gemini API' : '🔑 Chưa có Gemini API Key trên máy này') + '</span>' +
      '<button type="button" onclick="configureGeminiKey()" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 shrink-0">' +
        (hasKey ? 'Đổi Key' : 'Nhập Key') +
      '</button>' +
    '</div>';

  if (!list.length) {
    const activeKid = (state.kids || []).find(function (k) { return k.id === state.activeKidId; });
    const greeting = activeKid ? ('Chào ' + htvEscapeHtml(activeKid.name) + ' (Lớp ' + (Number(activeKid.grade) || 3) + ')!') : 'Chào bạn!';
    host.innerHTML =
      keyBanner +
      '<div class="bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 shadow-sm">' +
        '<strong>' + greeting + '</strong> Hôm nay bạn muốn học môn gì? Mình sẽ gợi ý từng bước để bạn tự giải nhé!' +
      '</div>';
    return;
  }

  host.innerHTML = keyBanner + list.map(function (m) {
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
        '<div class="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-white border border-slate-200 text-slate-800 text-sm shadow-sm whitespace-pre-wrap leading-relaxed">' +
          htvEscapeHtml(m.text) +
        '</div>' +
      '</div>'
    );
  }).join('');

  host.scrollTop = host.scrollHeight;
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
    renderAiMessages('drawer');
  } else {
    state.chatMain = [];
    state.aiPrevId.main = null;
    renderAiMessages('main');
  }
  showToast('Đã xoá lịch sử chat với Gia sư AI.');
}

async function sendMessageToGemini(text, target) {
  const clean = String(text || '').trim();
  if (!clean) return;

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    showToast('Vui lòng nhập Gemini API Key trước nhé!');
    configureGeminiKey();
    if (!getGeminiApiKey()) return;
  }

  const list = target === 'drawer' ? state.chatDrawer : state.chatMain;
  list.push({ role: 'user', text: clean });
  list.push({ role: 'bot', text: 'Đang suy nghĩ...' });
  renderAiMessages(target);

  try {
    const payload = {
      model: HTV_GEMINI_MODEL,
      input: clean,
      system_instruction: buildSocraticSystemInstruction(),
      generation_config: { temperature: 0.4 }
    };
    if (state.aiPrevId[target]) {
      payload.previous_interaction_id = state.aiPrevId[target];
    }

    const res = await fetch(HTV_GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': getGeminiApiKey()
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
    }

    state.aiPrevId[target] = data.id || state.aiPrevId[target];
    const reply = data.output_text ||
      (Array.isArray(data.outputs) ? data.outputs.map(function (x) { return x && x.text ? x.text : ''; }).join('\n').trim() : '') ||
      'Mình chưa nhận được câu trả lời rõ ràng, bạn thử hỏi lại nhé!';
    list[list.length - 1] = { role: 'bot', text: reply };
  } catch (err) {
    list[list.length - 1] = {
      role: 'bot',
      text: 'Lỗi kết nối Gemini API: ' + (err && err.message ? err.message : err)
    };
  }
  renderAiMessages(target);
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
  switchTab('tasks');
  loadSyncedFamilyData().catch(function () {});
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}
