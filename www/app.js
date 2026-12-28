/* === HTV_APP_FULL (KID PROFILES + SUPABASE SYNC + SAFE BRIDGE) === */
const HTV_MAX_KIDS = 5;
const HTV_STORAGE_KEY = 'HTV_STATE_V1';

window.state = window.state || {
  level: 'tieuhoc',
  grade: 3,
  subject: 'Toán',
  lessonId: null,
  tab: 'learn',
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
  chatMain: [],
  chatDrawer: []
};

let htvSupabaseClient = null;
let htvRealtimeChannel = null;

function htvEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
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
      updatedAt: Date.now()
    }));
  } catch (_) {}
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(HTV_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.familyCode) state.familyCode = String(parsed.familyCode).toUpperCase();
    if (parsed.roleMode) state.roleMode = parsed.roleMode;
    if (Array.isArray(parsed.kids) && parsed.kids.length) state.kids = parsed.kids;
    if (Array.isArray(parsed.tasks)) state.tasks = parsed.tasks;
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
  if (!state.activeKidId || !state.kids.some(function (k) { return k.id === state.activeKidId; })) {
    state.activeKidId = state.kids[0].id;
  }
}

function getSupabaseSyncClient() {
  if (htvSupabaseClient) return htvSupabaseClient;
  const cfg = window.HTV_SUPABASE_CONFIG || {};
  if (!cfg.url || !cfg.anonKey || !window.supabase || typeof window.supabase.createClient !== 'function') {
    return null;
  }
  htvSupabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);
  return htvSupabaseClient;
}

function setSyncStatus(text, isLive) {
  const el = document.getElementById('task-sync-status');
  if (!el) return;
  const dotClass = isLive ? 'bg-emerald-200 animate-pulse' : 'bg-amber-200';
  el.innerHTML = '<span class="w-2 h-2 rounded-full ' + dotClass + '"></span> ' + htvEscapeHtml(text);
}

async function syncFamilyDataToCloud() {
  const client = getSupabaseSyncClient();
  const code = String(state.familyCode || 'GIADINH123').trim().toUpperCase();
  if (!code) return;
  if (!client) {
    setSyncStatus('Lưu máy này', false);
    return;
  }
  const payload = {
    family_code: code,
    kids: state.kids,
    tasks: state.tasks,
    updated_at: Date.now()
  };
  const { error } = await client
    .from('family_sync')
    .upsert(payload, { onConflict: 'family_code' });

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
    startSupabaseFamilySync();
    return;
  }
  const { data, error } = await client
    .from('family_sync')
    .select('kids, tasks, updated_at')
    .eq('family_code', code)
    .maybeSingle();

  if (!error && data) {
    if (Array.isArray(data.kids) && data.kids.length) state.kids = data.kids;
    if (Array.isArray(data.tasks)) state.tasks = data.tasks;
    htvEnsureKidsState();
    saveState();
    setSyncStatus('Live • ' + code, true);
  } else {
    setSyncStatus('Sẵn sàng', false);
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
        if (Array.isArray(row.kids) && row.kids.length) state.kids = row.kids;
        if (Array.isArray(row.tasks)) state.tasks = row.tasks;
        htvEnsureKidsState();
        saveState();
        renderKidsSelector('task-kid-selector');
        renderTasksView();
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
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  showToast('Đã đồng bộ mã ' + code + '.');
}

function htvPersistAndSync(toastMessage) {
  saveState();
  syncFamilyDataToCloud().catch(function () {});
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  if (toastMessage) showToast(toastMessage);
}

function selectKidProfile(kidId) {
  htvEnsureKidsState();
  if (!state.kids.some(function (k) { return k.id === kidId; })) return;
  state.activeKidId = kidId;
  htvPersistAndSync();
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

  const ok = window.confirm('Xóa hồ sơ "' + (kid.name || 'bé') + '"? Toàn bộ nhiệm vụ của bé này cũng sẽ bị xóa.');
  if (!ok) return;

  state.kids = state.kids.filter(function (k) { return k.id !== kidId; });
  state.tasks = state.tasks.filter(function (t) { return t.kidId !== kidId; });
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
    const cls = active
      ? 'border-teal-600 bg-teal-50 text-teal-900'
      : 'border-slate-200 bg-white text-slate-700';
    return (
      '<div onclick="selectKidProfile(\'' + kid.id + '\')" class="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ' + cls + '">' +
        '<span>' + htvEscapeHtml(kid.name) + ' Lớp ' + (Number(kid.grade) || 1) + '</span>' +
        '<button type="button" onclick="event.stopPropagation(); renameKidProfile(\'' + kid.id + '\')" class="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">Sửa</button>' +
        '<button type="button" onclick="event.stopPropagation(); deleteKidProfile(\'' + kid.id + '\')" class="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700">Xóa</button>' +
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
        '<button type="button" onclick="toggleTaskDone(\'' + t.id + '\')" class="px-3 py-1.5 rounded-xl text-xs font-bold ' + (t.done ? 'bg-slate-100 text-slate-600' : 'bg-emerald-600 text-white') + '">' + (t.done ? 'Hoàn tác' : 'Xong') + '</button>' +
      '</div>'
    );
  }).join('');
}

function toggleTaskDone(taskId) {
  const task = state.tasks.find(function (t) { return t.id === taskId; });
  if (!task) return;
  task.done = !task.done;
  const kid = state.kids.find(function (k) { return k.id === task.kidId; });
  if (kid) {
    const delta = Number(task.stars) || 5;
    kid.stars = Math.max(0, (Number(kid.stars) || 0) + (task.done ? delta : -delta));
  }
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
  const kidBtn = document.getElementById('role-btn-kid');
  const parentBtn = document.getElementById('role-btn-parent');
  if (formCard) formCard.classList.toggle('hidden', mode !== 'parent');
  if (kidBtn) kidBtn.className = mode === 'kid'
    ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm flex items-center gap-1.5'
    : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-1.5';
  if (parentBtn) parentBtn.className = mode === 'parent'
    ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm flex items-center gap-1.5'
    : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-1.5';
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
  ['learn', 'advanced', 'tasks', 'ai'].forEach(function (t) {
    const sec = document.getElementById('view-' + t);
    if (sec) sec.classList.toggle('hidden', t !== tab);
  });
  if (tab === 'tasks') renderTasksView();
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

function openAiDrawer() { const d = document.getElementById('ai-drawer'); if (d) d.classList.remove('hidden'); }
function closeAiDrawer() { const d = document.getElementById('ai-drawer'); if (d) d.classList.add('hidden'); }
function selectLevel() {}
function handleKnowledgeSearch() {}
function clearKnowledgeSearch() {}
function renderAdvancedView() {}
function clearChatHistory() {}
function sendQuickPrompt() {}
function handleChatSubmit(e) { if (e) e.preventDefault(); }

function initApp() {
  loadLocalState();
  htvEnsureKidsState();
  setTaskRoleMode(state.roleMode || 'kid');
  setTaskStatusFilter(state.statusFilter || 'pending');
  switchTab('tasks');
  loadSyncedFamilyData().catch(function () {});
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}
