/* === HTV_APP_FULL (KID PROFILES + TIMETABLE + GEMINI/GROQ... BYOK CHAT + MIC TỐI ƯU) === */
window.HTV_APP_LOADED = true;
const HTV_MAX_KIDS = 5;
const HTV_AVATARS = ['🧒', '👧', '👦', '🦁', '🐰', '🐻', '🐱', '🐶', '🐼', '🦊', '🦄', '🚀', '⭐', '⚽', '🎨', '📚', '🦋', '🦖'];
let htvLastFocusedTkbInput = null;
let htvFieldRec = null;

function htvGetKidAvatar(kid) {
  return (kid && kid.avatar) ? String(kid.avatar) : '🧒';
}

function htvCloseAvatarPicker() {
  const m = document.getElementById('htv-avatar-modal');
  if (m && m.parentElement) m.parentElement.removeChild(m);
}

function htvSelectKidAvatar(kidId, emoji) {
  htvEnsureKidsState();
  const kid = state.kids.find(function (k) { return k.id === kidId; });
  if (!kid) return;
  kid.avatar = emoji;
  htvCloseAvatarPicker();
  htvPersistAndSync('Đã đổi avatar của ' + kid.name + ' thành ' + emoji + '!');
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvOpenAvatarPicker(kidId) {
  htvEnsureKidsState();
  const kid = state.kids.find(function (k) { return k.id === kidId; }) || htvGetActiveKid();
  if (!kid) return;
  htvCloseAvatarPicker();

  const overlay = document.createElement('div');
  overlay.id = 'htv-avatar-modal';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
  overlay.onclick = function (e) { if (e.target === overlay) htvCloseAvatarPicker(); };

  const card = document.createElement('div');
  card.style.cssText = 'background:#fff;border-radius:18px;width:100%;max-width:340px;padding:16px;box-shadow:0 12px 32px rgba(0,0,0,0.25);';

  const title = document.createElement('div');
  title.textContent = 'Chọn avatar cho ' + kid.name;
  title.style.cssText = 'font-weight:800;font-size:15px;color:#0f172a;text-align:center;margin-bottom:12px;';
  card.appendChild(title);

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:14px;';
  HTV_AVATARS.forEach(function (emoji) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = emoji;
    const isCurrent = htvGetKidAvatar(kid) === emoji;
    btn.style.cssText = 'font-size:24px;height:44px;border-radius:12px;border:2px solid ' + (isCurrent ? '#4f46e5' : '#e2e8f0') + ';background:' + (isCurrent ? '#eef2ff' : '#f8fafc') + ';cursor:pointer;';
    btn.onclick = function () { htvSelectKidAvatar(kid.id, emoji); };
    grid.appendChild(btn);
  });
  card.appendChild(grid);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = 'Đóng';
  closeBtn.style.cssText = 'width:100%;padding:9px;border-radius:10px;border:none;background:#e2e8f0;color:#334155;font-weight:700;font-size:13px;';
  closeBtn.onclick = htvCloseAvatarPicker;
  card.appendChild(closeBtn);

  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

// Dùng chung giọng nói cho mọi ô nhập (Học tập, Nhiệm vụ, Thời khóa biểu)
async function htvVoiceFillInput(targetInputOrId, triggerBtn, onDone) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Thiết bị/APK chưa hỗ trợ nhận giọng nói trực tiếp. Bạn có thể bấm nút Micro trên bàn phím nhé!');
    return;
  }

  const input = typeof targetInputOrId === 'string'
    ? document.getElementById(targetInputOrId)
    : targetInputOrId;
  if (!input) {
    showToast('Hãy chạm vào ô cần nhập trước rồi bấm Micro nhé!');
    return;
  }

  if (htvFieldRec) {
    const wasSame = htvFieldRec._btn === triggerBtn;
    htvFieldRec._cancelled = true;
    try { htvFieldRec.stop(); } catch (_) {}
    htvFieldRec = null;
    if (wasSame) return;
  }

  htvStopSpeaking();
  if (!(await htvEnsureMicPermission())) return;

  const rec = new SR();
  rec.lang = 'vi-VN';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec._cancelled = false;
  rec._btn = triggerBtn || null;
  htvFieldRec = rec;

  const oldText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.textContent = '⏹️';
    triggerBtn.classList.add('animate-pulse');
  }

  let finalText = '';
  rec.onresult = function (event) {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) finalText += r[0].transcript;
      else interim += r[0].transcript;
    }
    const combined = (finalText + interim).trim();
    if (combined) {
      input.value = combined;
      if (typeof onDone === 'function') onDone(combined, false);
    }
  };
  rec.onerror = function (event) {
    const code = event && event.error ? String(event.error) : '';
    if (code === 'not-allowed' || code === 'permission-denied') {
      showToast('Chưa cấp quyền Micro cho ứng dụng.');
    } else if (code === 'no-speech') {
      showToast('Chưa nghe thấy giọng nói, thử nói lại nhé!');
    }
  };
  rec.onend = function () {
    if (triggerBtn) {
      triggerBtn.textContent = oldText || '🎤';
      triggerBtn.classList.remove('animate-pulse');
    }
    if (htvFieldRec === rec) htvFieldRec = null;
    const text = finalText.trim() || String(input.value || '').trim();
    if (!rec._cancelled && text && typeof onDone === 'function') {
      onDone(text, true);
    }
  };
  try {
    rec.start();
    showToast('Đang nghe... Hãy nói nội dung cần nhập!');
  } catch (_) {
    if (triggerBtn) {
      triggerBtn.textContent = oldText || '🎤';
      triggerBtn.classList.remove('animate-pulse');
    }
    htvFieldRec = null;
    showToast('Không bật được micro, thử lại nhé!');
  }
}

function htvInjectFieldMicButtons() {
  const configs = [
    { id: 'knowledge-search-input', label: 'Tìm bài học bằng giọng nói', onDone: function () { handleKnowledgeSearch(); } },
    { id: 'task-title-input', label: 'Nhập tên nhiệm vụ bằng giọng nói', onDone: null },
    { id: 'task-subject-input', label: 'Nhập môn học bằng giọng nói', onDone: null }
  ];
  configs.forEach(function (cfg) {
    const input = document.getElementById(cfg.id);
    if (!input || !input.parentElement) return;
    const btnId = 'htv-field-mic-' + cfg.id;
    if (document.getElementById(btnId)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = btnId;
    btn.textContent = '🎤';
    btn.title = cfg.label;
    btn.setAttribute('aria-label', cfg.label);

    if (cfg.id === 'knowledge-search-input') {
      btn.className = 'px-3 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold shrink-0';
      if (input.parentElement.parentElement) {
        input.parentElement.parentElement.insertBefore(btn, input.parentElement.nextSibling);
      }
    } else {
      const wrap = document.createElement('div');
      wrap.className = 'flex items-center gap-1.5 w-full';
      input.parentElement.insertBefore(wrap, input);
      wrap.appendChild(input);
      input.classList.add('flex-1', 'min-w-0');
      btn.className = 'px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold shrink-0';
      wrap.appendChild(btn);
    }

    btn.onclick = function () { htvVoiceFillInput(cfg.id, btn, cfg.onDone); };
  });
}

function htvVoiceFillFocusedTkbCell(btn) {
  const target = htvLastFocusedTkbInput || document.querySelector('#timetable-grid-container input[data-tkb-day][data-tkb-slot]');
  if (!target) {
    showToast('Hãy bấm Sửa TKB và chạm vào ô môn học cần nhập nhé!');
    return;
  }
  htvVoiceFillInput(target, btn, function () {
    target.focus();
  });
}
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
    { id: 'kid-1', name: 'An Phú', grade: 3, stars: 0, avatar: '🚀' },
    { id: 'kid-2', name: 'HUY ANH', grade: 6, stars: 0, avatar: '🦁' }
  ],
  tasks: [],
  timetable: [],
  chatMain: [],
  chatDrawer: []
};

/* === TIỆN ÍCH CƠ BẢN === */
function htvEscapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Dùng cho giá trị đặt trong chuỗi JS nằm trong thuộc tính onclick="..."
function htvEscapeAttr(str) {
  return htvEscapeHtml(String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
}

function htvNormalizeKey(raw) {
  return String(raw || '').replace(/[\s\u00A0\u200B-\u200D\uFEFF]+/g, '');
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

function htvGetActiveKid() {
  htvEnsureKidsState();
  return state.kids.find(function (k) { return k.id === state.activeKidId; }) || state.kids[0];
}

/* === LƯU TRỮ CỤC BỘ === */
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
  if (!window.state || typeof window.state !== 'object') window.state = {};
  if (!Array.isArray(state.kids) || state.kids.length === 0) {
    state.kids = [{ id: 'kid-1', name: 'An Phú', grade: 3, stars: 0, avatar: '🚀' }];
  }
  state.kids.forEach(function (k, idx) {
    if (k && !k.avatar) k.avatar = HTV_AVATARS[(idx + 11) % HTV_AVATARS.length];
  });
  if (!Array.isArray(state.tasks)) state.tasks = [];
  if (!Array.isArray(state.timetable)) state.timetable = [];
  if (!state.activeKidId || !state.kids.some(function (k) { return k.id === state.activeKidId; })) {
    state.activeKidId = state.kids[0].id;
  }
}

/* === ĐỒNG BỘ (ĐÃ TẮT SUPABASE CHO DỮ LIỆU BÉ, GIỮ HÀM ĐỂ HTML CŨ KHÔNG LỖI) === */
function setSyncStatus(text) {
  const el = document.getElementById('task-sync-status');
  if (!el) return;
  el.innerHTML = '<span class="w-2 h-2 rounded-full bg-slate-300"></span> ' + htvEscapeHtml(text || 'Lưu trên máy này');
}

async function syncFamilyDataToCloud() {
  saveState();
  setSyncStatus('Lưu trên máy này');
}

async function loadSyncedFamilyData() {
  setSyncStatus('Lưu trên máy này');
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
}

function startSupabaseFamilySync() {}

async function applyFamilySyncCode() {
  saveState();
  setSyncStatus('Lưu trên máy này');
  showToast('Đã tắt đồng bộ Supabase — dữ liệu đang lưu trực tiếp trên máy này.');
}

function htvPersistAndSync(toastMessage) {
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
  if (toastMessage) showToast(toastMessage);
}

/* === HỒ SƠ BÉ === */
function selectKidProfile(kidId) {
  htvEnsureKidsState();
  if (!state.kids.some(function (k) { return k.id === kidId; })) return;
  state.activeKidId = kidId;
  htvTkbEditMode = false;
  htvLastFocusedTkbInput = null;
  saveState();
  renderKidsSelector('task-kid-selector');
  renderTasksView();
  renderTimetableView();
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
    stars: 0,
    avatar: HTV_AVATARS[state.kids.length % HTV_AVATARS.length]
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
  if (state.activeKidId === kidId) state.activeKidId = state.kids[0].id;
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
        '<button type="button" onclick="event.stopPropagation(); htvOpenAvatarPicker(\'' + safeId + '\')" title="Đổi avatar" class="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-base leading-none shadow-sm">' + htvEscapeHtml(htvGetKidAvatar(kid)) + '</button>' +
        '<span>' + htvEscapeHtml(kid.name) + ' • Lớp ' + (Number(kid.grade) || 1) + '</span>' +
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

let htvTkbEditMode = false;
const HTV_TKB_SLOTS = ['Sáng 1', 'Sáng 2', 'Sáng 3', 'Sáng 4', 'Chiều 1', 'Chiều 2', 'Chiều 3', 'Chiều 4'];
const HTV_DAYS_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function htvGetDaySlotValue(kidId, day, slotLabel) {
  const found = (state.timetable || []).find(function (item) {
    return item.kidId === kidId && item.day === day && item.slot === slotLabel;
  });
  return found ? String(found.subject || '') : '';
}

function htvToggleTkbEditMode(next) {
  htvTkbEditMode = typeof next === 'boolean' ? next : !htvTkbEditMode;
  renderTimetableView();
  if (htvTkbEditMode) {
    showToast('Chạm trực tiếp vào ô môn học để sửa, xong bấm Lưu TKB.');
  }
}

function htvSaveInlineTimetable() {
  const activeKid = htvGetActiveKid();
  if (!activeKid) return;
  const inputs = document.querySelectorAll('#timetable-grid-container input[data-tkb-day][data-tkb-slot]');
  const updated = [];
  inputs.forEach(function (el, idx) {
    const val = String(el.value || '').trim();
    if (!val) return;
    const day = el.getAttribute('data-tkb-day');
    const slot = el.getAttribute('data-tkb-slot');
    updated.push({
      id: 'tkb-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
      kidId: activeKid.id,
      day: day,
      slot: slot,
      subject: val,
      note: ''
    });
  });

  state.timetable = (state.timetable || []).filter(function (item) {
    return !(item.kidId === activeKid.id && HTV_TKB_SLOTS.indexOf(item.slot) !== -1);
  }).concat(updated);

  htvTkbEditMode = false;
  htvPersistAndSync('Đã lưu thời khóa biểu cho ' + activeKid.name + ' (' + updated.length + ' tiết).');
}

function htvRenderTkbTd(text, day, slot, isMorning, isDividerRow) {
  const topSep = isDividerRow ? ' border-t-[3px] border-t-indigo-400' : '';
  if (htvTkbEditMode) {
    const bgCls = isMorning
      ? 'bg-amber-50/70 focus:bg-white focus:border-amber-500 text-amber-950'
      : 'bg-blue-50/70 focus:bg-white focus:border-blue-500 text-blue-950';
    return (
      '<td class="p-0.5 sm:p-1 border border-slate-200' + topSep + ' align-middle">' +
        '<input type="text" data-tkb-day="' + htvEscapeHtml(day) + '" data-tkb-slot="' + htvEscapeHtml(slot) + '" ' +
          'onfocus="htvLastFocusedTkbInput=this" ' +
          'value="' + htvEscapeHtml(text) + '" placeholder="..." ' +
          'class="w-full h-10 sm:h-11 px-1 text-center rounded-md border border-slate-300 outline-none text-[10px] sm:text-xs font-semibold ' + bgCls + '" />' +
      '</td>'
    );
  }
  const viewCls = text
    ? (isMorning ? 'bg-amber-50 text-amber-900' : 'bg-blue-50 text-blue-900')
    : 'bg-white text-slate-300';
  return (
    '<td title="' + htvEscapeHtml(text || slot) + '" class="h-10 sm:h-11 px-0.5 sm:px-1 border border-slate-200' + topSep + ' text-center align-middle text-[10px] sm:text-xs font-semibold leading-tight ' + viewCls + '">' +
      '<span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;">' +
        (text ? htvEscapeHtml(text) : '—') +
      '</span>' +
    '</td>'
  );
}

function renderTimetableView() {
  const activeKid = htvGetActiveKid();

  const badge = document.getElementById('tkb-active-kid-badge');
  if (badge && activeKid) badge.textContent = htvGetKidAvatar(activeKid) + ' ' + activeKid.name + ' • Lớp ' + (Number(activeKid.grade) || 1);

  const roleLabel = document.getElementById('tkb-role-label');
  if (roleLabel) {
    roleLabel.textContent = state.roleMode === 'parent' ? 'Phụ huynh' : 'Chế độ Bé';
  }

  const oldCard = document.getElementById('parent-timetable-form-card');
  if (oldCard) oldCard.classList.add('hidden');

  renderKidsSelector('tkb-kid-selector');

  const container = document.getElementById('timetable-grid-container');
  if (!container || !activeKid) return;

  const kidItems = (state.timetable || []).filter(function (item) { return item.kidId === activeKid.id; });
  const lookup = function (day, slot) {
    const found = kidItems.find(function (item) { return item.day === day && item.slot === slot; });
    return found ? String(found.subject || '') : '';
  };

  const toolbarHtml =
    '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
      '<div class="text-xs sm:text-sm font-bold text-slate-700">' +
        (htvTkbEditMode
          ? '✏️ Đang sửa trực tiếp — nhập môn học vào từng ô rồi bấm Lưu'
          : '📅 Thời khóa biểu của <span class="text-indigo-700">' + htvEscapeHtml(activeKid.name) + '</span>') +
      '</div>' +
      '<div class="flex items-center gap-1.5">' +
        (htvTkbEditMode
          ? '<button type="button" onclick="htvVoiceFillFocusedTkbCell(this)" title="Nói tên môn vào ô đang chọn" class="px-3 py-1.5 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold">🎤 Nói</button>' +
            '<button type="button" onclick="htvToggleTkbEditMode(false)" class="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">Hủy</button>' +
            '<button type="button" onclick="htvSaveInlineTimetable()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm">💾 Lưu TKB</button>'
          : '<button type="button" onclick="htvToggleTkbEditMode(true)" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-sm">✏️ Sửa TKB</button>') +
      '</div>' +
    '</div>';

  const headerCells = HTV_DAYS.map(function (day, dIdx) {
    return (
      '<th class="py-1.5 px-0.5 sm:px-1 border border-slate-200 bg-indigo-50 text-indigo-800 text-[10px] sm:text-xs font-extrabold text-center">' +
        '<span class="sm:hidden">' + htvEscapeHtml(HTV_DAYS_SHORT[dIdx]) + '</span>' +
        '<span class="hidden sm:inline">' + htvEscapeHtml(day) + '</span>' +
      '</th>'
    );
  }).join('');

  const buildRows = function (prefix, isMorning, labelText, labelCls) {
    return [1, 2, 3, 4].map(function (i, rIdx) {
      const slot = prefix + ' ' + i;
      const isDividerRow = !isMorning && rIdx === 0;
      const thTopSep = isDividerRow ? ' border-t-[3px] border-t-indigo-400' : '';
      const firstCell = rIdx === 0
        ? '<th rowspan="4" class="border border-slate-200' + thTopSep + ' text-[10px] sm:text-xs font-extrabold text-center align-middle px-0.5 ' + labelCls + '">' +
            htvEscapeHtml(labelText) +
          '</th>'
        : '';
      const dayCells = HTV_DAYS.map(function (day) {
        return htvRenderTkbTd(lookup(day, slot), day, slot, isMorning, isDividerRow);
      }).join('');
      return '<tr>' + firstCell + dayCells + '</tr>';
    }).join('');
  };

  const tableHtml =
    '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 sm:p-4">' +
      toolbarHtml +
      '<div class="overflow-hidden rounded-xl border border-slate-200">' +
        '<table class="w-full border-collapse table-fixed">' +
          '<thead><tr>' +
            '<th class="w-11 sm:w-16 py-1.5 px-0.5 border border-slate-200 bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-extrabold text-center">Buổi</th>' +
            headerCells +
          '</tr></thead>' +
          '<tbody>' +
            buildRows('Sáng', true, 'Sáng', 'bg-amber-100 text-amber-800') +
            buildRows('Chiều', false, 'Chiều', 'bg-blue-100 text-blue-800') +
          '</tbody>' +
        '</table>' +
      '</div>' +
    '</div>';

  container.innerHTML = tableHtml;
}

/* === NHIỆM VỤ === */
function renderTasksView() {
  const activeKid = htvGetActiveKid();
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
  const activeCls = 'px-4 py-2 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm flex items-center gap-1.5';
  const idleCls = 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-1.5';
  if (kidBtn) kidBtn.className = mode === 'kid' ? activeCls : idleCls;
  if (parentBtn) parentBtn.className = mode === 'parent' ? activeCls : idleCls;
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

/* === ĐIỀU HƯỚNG TAB === */
function switchTab(tab) {
  state.tab = tab;
  ['learn', 'advanced', 'tasks', 'timetable'].forEach(function (t) {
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
  htvBindHeaderParentTap();
  htvPullParentMissionsFromCloud();
  if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
}

/* === NHẬP NHIỆM VỤ TỪ ZALO === */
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
  const lines = String((ta && ta.value) || '')
    .split(/\r?\n/)
    .map(function (s) { return s.replace(/^[-•*]\s*/, '').trim(); })
    .filter(Boolean);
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

/* === NẠP DỮ LIỆU BÀI HỌC (LỚP 1-12) === */
const HTV_LEVEL_GRADES = {
  tieuhoc: [1, 2, 3, 4, 5],
  thcs: [6, 7, 8, 9],
  thpt: [10, 11, 12]
};

const HTV_LEVEL_LABELS = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };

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

// Nạp data-lopX.js; trả về Promise, mỗi file lỗi không chặn các file khác
function loadGradeDataFiles(grades) {
  window.LESSON_DATABASE = window.LESSON_DATABASE || {};
  const list = Array.isArray(grades) && grades.length ? grades : [3, 6];
  return Promise.all(list.map(function (g) {
    return new Promise(function (resolve) {
      const script = document.createElement('script');
      script.src = 'data-lop' + g + '.js';
      script.async = true;
      script.onload = resolve;
      script.onerror = resolve;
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
  if (badge) badge.textContent = 'Lớp ' + (Number(state.grade) || 3) + ' • ' + (HTV_LEVEL_LABELS[lvl] || 'Tiểu học');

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
    return '<button type="button" onclick="selectGrade(' + g + ')" class="' + cls + '">Lớp ' + g + '</button>';
  }).join('');
}

function htvSyncActiveKidByGrade(grade) {
  const g = Number(grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matched = kids.find(function (k) { return Number(k.grade) === g; });
  const prevKidId = state.activeKidId;
  if (matched) state.activeKidId = matched.id;
  if (state.aiPrevId && prevKidId !== state.activeKidId) {
    state.aiPrevId.main = null;
    state.aiPrevId.drawer = null;
  }
  saveState();
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvGetActiveAiProfile() {
  const currentGrade = Number(state.grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matchedByGrade = kids.find(function (k) { return Number(k.grade) === currentGrade; });
  if (matchedByGrade) return { name: matchedByGrade.name, grade: currentGrade, avatar: htvGetKidAvatar(matchedByGrade), isMatched: true };
  return { name: 'bạn', grade: currentGrade, avatar: '🧒', isMatched: false };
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
          'Hãy chọn lớp có dữ liệu (ví dụ <strong>Lớp 3</strong> hoặc <strong>Lớp 6</strong>) hoặc kiểm tra file <code>data-lop' + Number(state.grade) + '.js</code> có gán <code>window.LESSON_DATABASE</code>.' +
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
      if (hay.indexOf(q) !== -1) matches.push({ grade: grade, subjectKey: subjectKey, lesson: l });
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

/* =========================================================
   KHÓA API (BYOK) — LƯU TRÊN MÁY, KIỂM TRA ĐỊNH DẠNG + TRỰC TUYẾN
   ========================================================= */
const HTV_GEMINI_KEY_STORAGE = 'HTV_GEMINI_API_KEY';
const HTV_GROQ_KEY_STORAGE = 'HTV_GROQ_API_KEY';
const HTV_OPENROUTER_KEY_STORAGE = 'HTV_OPENROUTER_API_KEY';
const HTV_MISTRAL_KEY_STORAGE = 'HTV_MISTRAL_API_KEY';
const HTV_GITHUB_KEY_STORAGE = 'HTV_GITHUB_MODELS_KEY';
const HTV_GITHUB_REPO_TOKEN_STORAGE = 'HTV_GITHUB_REPO_TOKEN';
const HTV_CF_ACCOUNT_STORAGE = 'HTV_CF_ACCOUNT_ID';
const HTV_CF_TOKEN_STORAGE = 'HTV_CF_API_TOKEN';
const HTV_LAST_GH_REPO_KEY = 'HTV_LAST_GH_REPO';
const HTV_LAST_GH_PATH_KEY = 'HTV_LAST_GH_PATH';

const HTV_GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const HTV_GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const HTV_OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const HTV_MISTRAL_ENDPOINT = 'https://api.mistral.ai/v1/chat/completions';
const HTV_GITHUB_ENDPOINT = 'https://models.github.ai/inference/chat/completions';

// Danh sách model: nên kiểm tra lại với tài liệu từng nhà cung cấp trước khi phát hành
const HTV_GROQ_MODELS = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];
const HTV_GEMINI_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];
const HTV_OPENROUTER_MODELS = ['openai/gpt-oss-120b:free', 'openai/gpt-oss-20b:free', 'meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free'];
const HTV_MISTRAL_MODELS_TUTOR = ['mistral-small-latest', 'codestral-latest'];
const HTV_MISTRAL_MODELS_CODE = ['codestral-latest', 'mistral-small-latest'];
const HTV_GITHUB_MODELS = ['openai/gpt-4.1-mini', 'openai/gpt-4o-mini'];
const HTV_CLOUDFLARE_MODELS = ['@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
const HTV_AI_TIMEOUT_MS = 12000;

// Quy tắc định dạng từng loại key
const HTV_KEY_RULES = {};
HTV_KEY_RULES[HTV_GROQ_KEY_STORAGE] = { prefixes: ['gsk_'], minLen: 25, example: 'gsk_...' };
// Không ép tiền tố: định dạng key Gemini có thể thay đổi, key thật được xác nhận bằng kiểm tra trực tuyến
HTV_KEY_RULES[HTV_GEMINI_KEY_STORAGE] = { prefixes: null, minLen: 20, example: 'chuỗi key lấy từ aistudio.google.com' };
HTV_KEY_RULES[HTV_OPENROUTER_KEY_STORAGE] = { prefixes: ['sk-or-'], minLen: 30, example: 'sk-or-v1-...' };
HTV_KEY_RULES[HTV_MISTRAL_KEY_STORAGE] = { prefixes: null, minLen: 20, example: 'chuỗi ký tự từ console.mistral.ai' };
HTV_KEY_RULES[HTV_GITHUB_KEY_STORAGE] = { prefixes: ['ghp_', 'github_pat_'], minLen: 20, example: 'ghp_... hoặc github_pat_...' };
HTV_KEY_RULES[HTV_GITHUB_REPO_TOKEN_STORAGE] = { prefixes: ['ghp_', 'github_pat_'], minLen: 20, example: 'ghp_... hoặc github_pat_...' };

function htvGetStoredTrim(key) {
  try { return htvNormalizeKey(localStorage.getItem(key) || ''); } catch (_) { return ''; }
}

function getGeminiApiKey() { return htvGetStoredTrim(HTV_GEMINI_KEY_STORAGE); }
function getGroqApiKey() { return htvGetStoredTrim(HTV_GROQ_KEY_STORAGE); }

function htvDetectKeyProvider(key) {
  if (!key) return null;
  if (key.indexOf('AIza') === 0 || key.indexOf('AQ.') === 0) return { id: HTV_GEMINI_KEY_STORAGE, label: 'Gemini (mục 2)' };
  if (key.indexOf('gsk_') === 0) return { id: HTV_GROQ_KEY_STORAGE, label: 'Groq (mục 1)' };
  if (key.indexOf('sk-or-') === 0) return { id: HTV_OPENROUTER_KEY_STORAGE, label: 'OpenRouter (mục 3)' };
  if (key.indexOf('ghp_') === 0 || key.indexOf('github_pat_') === 0) return { id: HTV_GITHUB_KEY_STORAGE, label: 'GitHub Token (mục 5 hoặc 10)' };
  if (key.indexOf('sk-ant-') === 0) return { id: 'CLAUDE', label: 'Claude (app chưa hỗ trợ)' };
  if (key.indexOf('sk-') === 0) return { id: 'OPENAI', label: 'OpenAI (app chưa hỗ trợ)' };
  return null;
}

function htvValidateApiKeyFormat(storageKey, raw) {
  const clean = htvNormalizeKey(raw);
  if (!clean) return { ok: true, empty: true, clean: '' };

  const detected = htvDetectKeyProvider(clean);
  if (detected) {
    const isGithubSlot = storageKey === HTV_GITHUB_KEY_STORAGE || storageKey === HTV_GITHUB_REPO_TOKEN_STORAGE;
    const mismatch = isGithubSlot ? detected.id !== HTV_GITHUB_KEY_STORAGE : detected.id !== storageKey;
    if (mismatch) {
      return { ok: false, message: 'Bạn vừa dán nhầm! Key này có định dạng của ' + detected.label + ', không đúng với mục đang nhập.' };
    }
  }

  const rule = HTV_KEY_RULES[storageKey];
  if (rule) {
    if (rule.prefixes && !rule.prefixes.some(function (p) { return clean.indexOf(p) === 0; })) {
      return { ok: false, message: 'Sai định dạng! Key hợp lệ phải bắt đầu bằng ' + rule.example + '.' };
    }
    if (clean.length < rule.minLen) {
      return { ok: false, message: 'Key quá ngắn (' + clean.length + ' ký tự), có thể bạn copy bị thiếu. Key đúng thường dài từ ' + rule.minLen + ' ký tự trở lên.' };
    }
  }
  return { ok: true, empty: false, clean: clean };
}

async function htvVerifyApiKeyLive(storageKey, clean) {
  let url = '';
  let headers = {};
  if (storageKey === HTV_GROQ_KEY_STORAGE) {
    url = 'https://api.groq.com/openai/v1/models';
    headers = { 'Authorization': 'Bearer ' + clean };
  } else if (storageKey === HTV_GEMINI_KEY_STORAGE) {
    url = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1';
    headers = { 'x-goog-api-key': clean };
  } else if (storageKey === HTV_OPENROUTER_KEY_STORAGE) {
    url = 'https://openrouter.ai/api/v1/auth/key';
    headers = { 'Authorization': 'Bearer ' + clean };
  } else if (storageKey === HTV_MISTRAL_KEY_STORAGE) {
    url = 'https://api.mistral.ai/v1/models';
    headers = { 'Authorization': 'Bearer ' + clean };
  } else if (storageKey === HTV_GITHUB_KEY_STORAGE || storageKey === HTV_GITHUB_REPO_TOKEN_STORAGE) {
    url = 'https://api.github.com/user';
    headers = { 'Authorization': 'Bearer ' + clean, 'Accept': 'application/vnd.github+json' };
  } else if (storageKey === HTV_CF_TOKEN_STORAGE) {
    url = 'https://api.cloudflare.com/client/v4/user/tokens/verify';
    headers = { 'Authorization': 'Bearer ' + clean };
  } else {
    return { status: 'ok', message: '' };
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;
  try {
    const res = await fetch(url, { method: 'GET', headers: headers, signal: controller ? controller.signal : undefined });
    if (res.ok) return { status: 'ok', message: '' };
    let detail = 'HTTP ' + res.status;
    try {
      const data = await res.json();
      if (data && data.error && data.error.message) detail = data.error.message;
      else if (data && data.message) detail = data.message;
    } catch (_) {}
    // Gemini trả 400 (API_KEY_INVALID) khi key sai, nên riêng Gemini coi 400 là key không hợp lệ
    const geminiBadKey = storageKey === HTV_GEMINI_KEY_STORAGE && res.status === 400;
    if (res.status === 401 || res.status === 403 || res.status === 404 || geminiBadKey) {
      return { status: 'invalid', message: detail };
    }
    return { status: 'network', message: detail };
  } catch (err) {
    return { status: 'network', message: (err && err.message) || 'Không kết nối được máy chủ' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function htvGetConfiguredProviderNames() {
  const names = [];
  if (getGroqApiKey()) names.push('Groq');
  if (getGeminiApiKey()) names.push('Gemini');
  if (htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE)) names.push('OpenRouter');
  if (htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE)) names.push('Mistral');
  if (htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE)) names.push('GitHub');
  if (htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE) && htvGetStoredTrim(HTV_CF_TOKEN_STORAGE)) names.push('Cloudflare');
  return names;
}

function htvCountConfiguredAiProviders() {
  let n = 0;
  if (getGroqApiKey()) n++;
  if (getGeminiApiKey()) n++;
  if (htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE)) n++;
  if (htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE) && htvGetStoredTrim(HTV_CF_TOKEN_STORAGE)) n++;
  return n;
}

/* === TRẠNG THÁI CHAT & CHẾ ĐỘ === */
window.state.aiPrevId = window.state.aiPrevId || { main: null, drawer: null };
window.state.aiChatBuckets = (window.state.aiChatBuckets && typeof window.state.aiChatBuckets === 'object') ? window.state.aiChatBuckets : {};
window.state.aiPrevBuckets = (window.state.aiPrevBuckets && typeof window.state.aiPrevBuckets === 'object') ? window.state.aiPrevBuckets : {};
window.state.aiSubject = window.state.aiSubject || 'toan';
window.state.chatMain = Array.isArray(window.state.chatMain) ? window.state.chatMain : [];
window.state.chatDrawer = Array.isArray(window.state.chatDrawer) ? window.state.chatDrawer : [];

const HTV_AUTO_SPEAK_KEY = 'HTV_AI_AUTO_SPEAK';
const HTV_PARENT_PIN_KEY = 'HTV_PARENT_PIN';
const HTV_AI_MODE_KEY = 'HTV_AI_MODE';
const HTV_DEFAULT_PIN = '1234';
const HTV_PARENT_MISSIONS_KEY = 'HTV_PARENT_MISSIONS_V1';
const HTV_SB_URL_KEY = 'HTV_SB_MISSION_URL';
const HTV_SB_ANON_KEY = 'HTV_SB_MISSION_ANON';
const HTV_SB_TABLE = 'htv_parent_missions';

let htvAutoSpeak = false;
let htvAiMode = 'tutor'; // 'tutor' | 'code' | 'parent'
let htvParentTapCount = 0;
let htvParentTapTimer = null;
const htvAiBusy = { main: false, drawer: false };
const htvPendingMissionAsk = { main: false, drawer: false };
let htvOneShotSystemOverride = null;
let htvOneShotDomain = null;

try {
  htvAutoSpeak = localStorage.getItem(HTV_AUTO_SPEAK_KEY) === '1';
  const savedMode = localStorage.getItem(HTV_AI_MODE_KEY);
  htvAiMode = (savedMode === 'code' || savedMode === 'parent') ? savedMode : 'tutor';
} catch (_) {}

function getParentPin() {
  try {
    const p = (localStorage.getItem(HTV_PARENT_PIN_KEY) || '').trim();
    return p || HTV_DEFAULT_PIN;
  } catch (_) {
    return HTV_DEFAULT_PIN;
  }
}

function htvGetSubjectsForGrade(grade) {
  const g = Number(grade) || 3;
  const loaded = htvGetLoadedGradeSubjects(g);
  if (loaded.length) {
    return loaded.map(function (k) { return { key: String(k), label: htvGetSubjectLabel(k) }; });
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
  const list = htvGetSubjectsForGrade(state.grade);
  const exists = list.find(function (s) { return s.key === state.aiSubject; });
  if (!exists && list.length) state.aiSubject = list[0].key;
  return list.find(function (s) { return s.key === state.aiSubject; }) || { key: 'toan', label: 'Toán' };
}

function htvSelectAiSubject(subjectKey) {
  state.aiSubject = String(subjectKey || 'toan');
  htvPendingMissionAsk.main = false;
  htvPendingMissionAsk.drawer = false;
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvGetMissionScopeKey() {
  const g = Number(state.grade) || 3;
  const kids = Array.isArray(state.kids) ? state.kids : [];
  const matched = kids.find(function (k) { return Number(k.grade) === g; });
  return matched ? matched.id : ('grade_' + g);
}

function htvGetAiChannelKey(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const scope = htvGetMissionScopeKey();
  if (htvAiMode === 'code') return mode + ':code:' + scope;
  if (htvAiMode === 'parent') return mode + ':parent:' + scope;
  return mode + ':tutor:' + scope + ':' + htvEnsureValidAiSubject().key;
}

function htvGetActiveChatList(target) {
  const key = htvGetAiChannelKey(target);
  if (!Array.isArray(window.state.aiChatBuckets[key])) window.state.aiChatBuckets[key] = [];
  return window.state.aiChatBuckets[key];
}

function htvGetActivePrevId(target) {
  return window.state.aiPrevBuckets[htvGetAiChannelKey(target)] || null;
}

function htvSetActivePrevId(target, id) {
  window.state.aiPrevBuckets[htvGetAiChannelKey(target)] = id || null;
}

/* === NHIỆM VỤ CỦA PHỤ HUYNH (LOCAL + SUPABASE TUỲ CHỌN) === */
function htvTodayKey() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function htvLoadAllParentMissions() {
  try {
    const raw = localStorage.getItem(HTV_PARENT_MISSIONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function htvSaveAllParentMissions(all) {
  try { localStorage.setItem(HTV_PARENT_MISSIONS_KEY, JSON.stringify(all)); } catch (_) {}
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
  htvSaveAllParentMissions(all);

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
    saveState();
  }
}

function htvClearTodayParentMissions() {
  const all = htvLoadAllParentMissions();
  const today = htvTodayKey();
  const scope = htvGetMissionScopeKey();
  if (all[today] && all[today][scope]) {
    delete all[today][scope];
    htvSaveAllParentMissions(all);
  }
}

function htvGetSupabaseMissionConfig() {
  const winCfg = window.HTV_SUPABASE_CONFIG || {};
  let url = String(winCfg.url || '');
  let anonKey = String(winCfg.anonKey || winCfg.key || '');
  try {
    url = localStorage.getItem(HTV_SB_URL_KEY) || url;
    anonKey = localStorage.getItem(HTV_SB_ANON_KEY) || anonKey;
  } catch (_) {}
  url = url.trim().replace(/\/+$/, '');
  anonKey = anonKey.trim();
  const familyCode = String((state && state.familyCode) || 'GIADINH123').trim().toUpperCase();
  if (!url || !anonKey) return null;
  return { url: url, anonKey: anonKey, familyCode: familyCode };
}

async function htvPushParentMissionsToCloud(scopeKey, missionsArr) {
  const cfg = htvGetSupabaseMissionConfig();
  if (!cfg) return false;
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
        mission_date: htvTodayKey(),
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
      headers: { 'apikey': cfg.anonKey, 'Authorization': 'Bearer ' + cfg.anonKey }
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
    htvSaveAllParentMissions(all);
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

/* === CHẾ ĐỘ & PIN PHỤ HUYNH === */
function htvResetPrevIds() {
  if (state.aiPrevId) {
    state.aiPrevId.main = null;
    state.aiPrevId.drawer = null;
  }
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
  htvResetPrevIds();
  const msg = htvAiMode === 'parent'
    ? 'Đã vào 👨‍👩‍👧 chế độ Phụ Huynh giao nhiệm vụ.'
    : (htvAiMode === 'code' ? 'Đã bật 💻 Chế độ Lập trình (Vibe Code).' : 'Đã về 🎓 Chế độ Gia sư học tập.');
  showToast(msg);
  renderAiMessages('main');
  renderAiMessages('drawer');
}

function htvToggleAiMode() {
  htvSetAiMode(htvAiMode === 'code' ? 'tutor' : 'code', true);
}

/* =========================================================
   NHẬP & KIỂM TRA CẤU HÌNH — MỘT CÁCH DUY NHẤT
   - Mọi key/cấu hình đều nhập qua htvOpenApiKeysModal()
   - Mọi chỗ mở cửa sổ này từ phía bé đều phải qua htvRequireParentPin()
   - Mọi key đều đi qua cùng một pipeline: định dạng -> kiểm tra trực tuyến -> lưu
   ========================================================= */
const HTV_KEY_FIELDS = [
  { id: 'groq', label: 'Groq', storage: HTV_GROQ_KEY_STORAGE, kind: 'secret', hint: 'console.groq.com/keys' },
  { id: 'gemini', label: 'Gemini', storage: HTV_GEMINI_KEY_STORAGE, kind: 'secret', hint: 'aistudio.google.com' },
  { id: 'openrouter', label: 'OpenRouter (:free)', storage: HTV_OPENROUTER_KEY_STORAGE, kind: 'secret', hint: 'openrouter.ai/keys' },
  { id: 'mistral', label: 'Mistral (Codestral)', storage: HTV_MISTRAL_KEY_STORAGE, kind: 'secret', hint: 'console.mistral.ai' },
  { id: 'github', label: 'GitHub Models', storage: HTV_GITHUB_KEY_STORAGE, kind: 'secret', hint: 'github.com/settings/tokens (quyền models:read)' },
  { id: 'ghrepo', label: 'GitHub Repo (tạo repo, ghi file)', storage: HTV_GITHUB_REPO_TOKEN_STORAGE, kind: 'secret', hint: 'github.com/settings/tokens (quyền repo)' },
  { id: 'cfacc', label: 'Cloudflare Account ID', storage: HTV_CF_ACCOUNT_STORAGE, kind: 'plain', hint: 'dash.cloudflare.com' },
  { id: 'cftok', label: 'Cloudflare API Token (Workers AI)', storage: HTV_CF_TOKEN_STORAGE, kind: 'secret', hint: 'dash.cloudflare.com/profile/api-tokens' },
  { id: 'sburl', label: 'Supabase Project URL', storage: HTV_SB_URL_KEY, kind: 'plain', hint: 'Supabase → Project Settings → API' },
  { id: 'sbanon', label: 'Supabase anon public key', storage: HTV_SB_ANON_KEY, kind: 'secret', hint: 'Supabase → Project Settings → API' },
  { id: 'family', label: 'Mã gia đình (máy bố mẹ và máy bé dùng chung)', storage: null, kind: 'plain', hint: 'tự đặt, ví dụ GIADINH123' }
];

// Cổng PIN: mọi thao tác nhập cấu hình từ phía bé đều đi qua đây
function htvRequireParentPin(onOk) {
  const entered = window.prompt('🔒 Nhập mã PIN Phụ huynh:');
  if (entered === null) return;
  if (entered.trim() !== getParentPin()) {
    showToast('Sai mã PIN phụ huynh!');
    return;
  }
  onOk();
}

function htvCloseApiKeysModal() {
  const m = document.getElementById('htv-keys-modal');
  if (m && m.parentElement) m.parentElement.removeChild(m);
}

function htvInitialFieldValue(f) {
  if (f.id === 'family') return state.familyCode || 'GIADINH123';
  return f.storage ? htvGetStoredTrim(f.storage) : '';
}

// Quy tắc định dạng dùng chung cho mọi ô
function htvCheckFieldFormat(f, raw) {
  if (f.storage && HTV_KEY_RULES[f.storage]) return htvValidateApiKeyFormat(f.storage, raw);
  const clean = f.kind === 'plain' ? String(raw || '').trim() : htvNormalizeKey(raw);
  if (!clean) return { ok: true, empty: true, clean: '' };
  if (f.id === 'sburl' && !/^https:\/\/\S+$/.test(clean)) {
    return { ok: false, message: 'URL phải bắt đầu bằng https://' };
  }
  if (f.kind === 'secret' && clean.length < 20) {
    return { ok: false, message: 'Key quá ngắn (' + clean.length + ' ký tự), có thể bạn copy bị thiếu.' };
  }
  return { ok: true, empty: false, clean: clean };
}

// Kiểm tra trực tuyến Supabase: 401/403 là key sai, còn lại là chưa xác nhận được
async function htvVerifySupabase(url, anon) {
  try {
    const res = await fetch(url + '/rest/v1/', { headers: { 'apikey': anon, 'Authorization': 'Bearer ' + anon } });
    if (res.ok) return { status: 'ok', message: '' };
    if (res.status === 401 || res.status === 403) return { status: 'invalid', message: 'HTTP ' + res.status };
    return { status: 'network', message: 'HTTP ' + res.status };
  } catch (err) {
    return { status: 'network', message: (err && err.message) || 'Không kết nối được' };
  }
}

function htvCreateKeyField(inputs, f, value) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'margin-bottom:10px;';

  const label = document.createElement('div');
  label.textContent = f.label;
  label.style.cssText = 'font-size:13px;font-weight:700;color:#1e293b;margin-bottom:4px;';

  const input = document.createElement('input');
  input.type = f.kind === 'secret' ? 'password' : 'text';
  input.value = value || '';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.style.cssText = 'width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;';

  const hint = document.createElement('div');
  hint.textContent = 'Lấy tại: ' + f.hint;
  hint.style.cssText = 'font-size:11px;color:#94a3b8;margin-top:3px;';

  wrap.appendChild(label);
  wrap.appendChild(input);
  wrap.appendChild(hint);
  inputs[f.id] = input;
  return wrap;
}

function htvOpenApiKeysModal() {
  htvCloseApiKeysModal();

  const overlay = document.createElement('div');
  overlay.id = 'htv-keys-modal';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,0.6);display:flex;align-items:center;justify-content:center;padding:12px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:#fff;border-radius:16px;width:100%;max-width:460px;max-height:92vh;overflow-y:auto;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,0.25);';

  const title = document.createElement('div');
  title.textContent = '🔑 Nhập & kiểm tra cấu hình';
  title.style.cssText = 'font-weight:800;font-size:16px;color:#0f172a;margin-bottom:4px;';

  const note = document.createElement('div');
  note.textContent = 'Để trống ô nào thì ô đó sẽ bị xoá. Mọi key được kiểm tra trước khi lưu; nếu có lỗi thì không lưu gì, để bạn sửa một lần.';
  note.style.cssText = 'font-size:12px;color:#64748b;margin-bottom:12px;';

  card.appendChild(title);
  card.appendChild(note);

  const inputs = {};
  HTV_KEY_FIELDS.forEach(function (f) {
    card.appendChild(htvCreateKeyField(inputs, f, htvInitialFieldValue(f)));
  });

  const showLabel = document.createElement('label');
  showLabel.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:12px;color:#334155;margin:4px 0 10px;';
  const showBox = document.createElement('input');
  showBox.type = 'checkbox';
  showBox.onchange = function () {
    const t = showBox.checked ? 'text' : 'password';
    HTV_KEY_FIELDS.forEach(function (f) { if (f.kind === 'secret') inputs[f.id].type = t; });
  };
  showLabel.appendChild(showBox);
  showLabel.appendChild(document.createTextNode('Hiện key để kiểm tra'));
  card.appendChild(showLabel);

  const statusEl = document.createElement('div');
  statusEl.style.cssText = 'font-size:13px;color:#334155;white-space:pre-line;min-height:4px;margin-bottom:10px;';
  card.appendChild(statusEl);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.textContent = 'Huỷ';
  cancelBtn.style.cssText = 'padding:9px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;';
  cancelBtn.onclick = htvCloseApiKeysModal;

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.textContent = '💾 Kiểm tra & lưu';
  saveBtn.style.cssText = 'padding:9px 16px;border-radius:10px;border:none;background:#4f46e5;color:#fff;font-weight:700;';
  saveBtn.onclick = function () { htvSaveAllApiKeys(inputs, statusEl, saveBtn); };

  btnRow.appendChild(cancelBtn);
  btnRow.appendChild(saveBtn);
  card.appendChild(btnRow);

  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

async function htvSaveAllApiKeys(inputs, statusEl, saveBtn) {
  const setStatus = function (text, isError) {
    statusEl.textContent = text;
    statusEl.style.color = isError ? '#b91c1c' : '#334155';
  };

  const errors = [];
  const got = {};    // id -> giá trị đã làm sạch ('' nếu để trống)
  const plan = [];   // { storage, value } hoặc { family } — value rỗng nghĩa là xoá
  const checks = []; // các kiểm tra trực tuyến cần chạy

  HTV_KEY_FIELDS.forEach(function (f) {
    const check = htvCheckFieldFormat(f, inputs[f.id].value);
    if (!check.ok) {
      errors.push(f.label + ': ' + check.message);
      return;
    }
    got[f.id] = check.empty ? '' : check.clean;
    if (f.id === 'family') {
      plan.push({ family: check.clean || 'GIADINH123' });
      return;
    }
    plan.push({ storage: f.storage, value: got[f.id] });
    if (got[f.id] && f.kind === 'secret' && f.id !== 'sbanon') {
      checks.push({ label: f.label, run: function () { return htvVerifyApiKeyLive(f.storage, got[f.id]); } });
    }
  });

  if (!!got.cfacc !== !!got.cftok) errors.push('Cloudflare: cần cả Account ID và API Token, hoặc để trống cả hai.');
  if (!!got.sburl !== !!got.sbanon) errors.push('Supabase: cần cả URL và anon key, hoặc để trống cả hai.');
  if (got.sburl && got.sbanon) {
    checks.push({ label: 'Supabase', run: function () { return htvVerifySupabase(got.sburl, got.sbanon); } });
  }

  if (errors.length) {
    setStatus('❌ Chưa lưu. Sửa các lỗi sau:\n- ' + errors.join('\n- '), true);
    return;
  }

  setStatus('Đang kiểm tra ' + checks.length + ' cấu hình trực tuyến...', false);
  saveBtn.disabled = true;
  saveBtn.style.opacity = '0.6';
  const results = await Promise.all(checks.map(function (c) { return c.run(); }));
  saveBtn.disabled = false;
  saveBtn.style.opacity = '1';

  const invalid = [];
  const offline = [];
  results.forEach(function (r, i) {
    if (r.status === 'invalid') invalid.push(checks[i].label + ': ' + r.message);
    else if (r.status === 'network') offline.push(checks[i].label);
  });

  if (invalid.length) {
    setStatus('❌ Chưa lưu. Các cấu hình sau không hợp lệ hoặc đã bị thu hồi:\n- ' + invalid.join('\n- '), true);
    return;
  }

  plan.forEach(function (p) {
    if (p.family) {
      state.familyCode = p.family;
      return;
    }
    try {
      if (p.value) localStorage.setItem(p.storage, p.value);
      else localStorage.removeItem(p.storage);
    } catch (_) {}
  });
  saveState();

  htvCloseApiKeysModal();
  renderAiMessages('main');
  renderAiMessages('drawer');
  htvPullParentMissionsFromCloud();

  const names = htvGetConfiguredProviderNames();
  let msg = '✅ Đã lưu cấu hình. Đang bật: ' + (names.length ? names.join(', ') : 'chưa có');
  if (offline.length) msg += '. Chưa kiểm tra được mạng: ' + offline.join(', ');
  showToast(msg);
}

function htvOpenParentMenu() {
  htvRequireParentPin(function () {
    const modeName = htvAiMode === 'code' ? 'Lập trình' : (htvAiMode === 'parent' ? 'Phụ Huynh' : 'Học');
    const choice = window.prompt(
      '⚙️ CÀI ĐẶT ẨN (nhập số 1-4):\n' +
      '1. 🔑 Nhập & kiểm tra API key, Supabase, mã gia đình\n' +
      '2. 👨‍👩‍👧 Giao / xóa nhiệm vụ hôm nay cho bé\n' +
      '3. Đổi mã PIN\n' +
      '4. Chuyển chế độ AI (hiện tại: ' + modeName + ')'
    );
    if (choice === null) return;

    const c = choice.trim();
    if (c === '1') {
      htvOpenApiKeysModal();
    } else if (c === '2') {
      htvSetAiMode('parent', true);
      openAiDrawer();
    } else if (c === '3') {
      const nextPin = window.prompt('Nhập mã PIN mới (4-6 chữ số):');
      if (nextPin === null) return;
      const cleanPin = nextPin.trim();
      if (!/^\d{4,6}$/.test(cleanPin)) {
        showToast('Mã PIN cần từ 4 đến 6 chữ số.');
        return;
      }
      try { localStorage.setItem(HTV_PARENT_PIN_KEY, cleanPin); } catch (_) {}
      showToast('Đã đổi mã PIN thành công.');
    } else if (c === '4') {
      htvToggleAiMode();
    }
  });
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
      if (ev.target && ev.target.closest && ev.target.closest('button, a, input, select')) return;
      htvHandleParentSecretTap();
    });
  }
}

/* === ĐỌC TO CÂU TRẢ LỜI (TTS) === */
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
    const capTts = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    if (capTts && typeof capTts.stop === 'function') capTts.stop().catch(function () {});
  } catch (_) {}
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

function htvCleanTextForSpeech(raw) {
  let t = String(raw || '');
  t = t.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 phần $2');
  t = t.replace(/\\times/g, ' nhân ');
  t = t.replace(/\\div/g, ' chia ');
  t = t.replace(/\\le/g, ' nhỏ hơn hoặc bằng ');
  t = t.replace(/\\ge/g, ' lớn hơn hoặc bằng ');
  t = t.replace(/\\ne/g, ' khác ');
  t = t.replace(/\$\$|\$/g, ' ');
  t = t.replace(/\*\*|\*|`|#{1,4}\s*/g, '');
  t = t.replace(/\|/g, ', ');
  t = t.replace(/-{3,}/g, ' ');
  t = t.replace(/[\n\r]+/g, '. ');
  return t.replace(/\s{2,}/g, ' ').trim();
}

function htvSplitTextForTts(text, maxLen) {
  const limit = maxLen || 170;
  const words = String(text || '').trim().split(/\s+/);
  const chunks = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= limit) {
      cur += ' ' + w;
    } else {
      chunks.push(cur);
      cur = w;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

function htvSpeakViaAudioFallback(clean) {
  const chunks = htvSplitTextForTts(clean, 170);
  if (!chunks.length) return;
  htvAudioQueueCancel = false;

  const playNext = function (idx) {
    if (htvAudioQueueCancel || idx >= chunks.length) {
      htvCurrentAudio = null;
      return;
    }
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + encodeURIComponent(chunks[idx]);
    const audio = new Audio();
    audio.referrerPolicy = 'no-referrer';
    audio.preload = 'auto';
    audio.src = url;
    htvCurrentAudio = audio;

    audio.onended = function () {
      if (htvCurrentAudio === audio) htvCurrentAudio = null;
      playNext(idx + 1);
    };
    audio.onerror = function () {
      if (htvCurrentAudio === audio) htvCurrentAudio = null;
      showToast('Không phát được giọng nói. Bạn kiểm tra mạng Wi-Fi/4G và âm lượng media nhé!');
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        if (htvCurrentAudio === audio) htvCurrentAudio = null;
        showToast('Chạm lại nút 🔊 Nghe lại để phát âm thanh nhé!');
      });
    }
  };

  playNext(0);
}

function htvSpeakText(text) {
  const clean = htvCleanTextForSpeech(text);
  if (!clean) return;
  htvStopSpeaking();

  // 1) Ưu tiên plugin gốc Capacitor TextToSpeech nếu APK có tích hợp (đọc offline)
  const capTts = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
  if (capTts && typeof capTts.speak === 'function') {
    capTts.speak({ text: clean, lang: 'vi-VN', rate: 0.96, pitch: 1.0, volume: 1.0 })
      .catch(function () { htvSpeakViaAudioFallback(clean); });
    return;
  }

  // 2) Dùng speechSynthesis nếu trình duyệt / WebView có hỗ trợ
  if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
    let spoken = false;
    const doSpeak = function () {
      if (spoken) return;
      spoken = true;
      try {
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = 'vi-VN';
        utter.rate = 0.96;
        utter.pitch = 1.02;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const viVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('vi') === 0; });
        if (viVoice) utter.voice = viVoice;
        utter.onerror = function () {
          htvSpeakViaAudioFallback(clean);
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch (_) {
        htvSpeakViaAudioFallback(clean);
      }
    };

    if (window.speechSynthesis.getVoices && window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = function () {
        window.speechSynthesis.onvoiceschanged = null;
        doSpeak();
      };
      setTimeout(doSpeak, 800);
    } else {
      doSpeak();
    }
    return;
  }

  // 3) Dự phòng cho Android WebView (khi window.speechSynthesis không tồn tại)
  htvSpeakViaAudioFallback(clean);
}

function htvSpeakMessageByIndex(target, idx) {
  const list = htvGetActiveChatList(target === 'drawer' ? 'drawer' : 'main');
  const msg = list && list[Number(idx)];
  if (!msg || !msg.text) return;
  htvSpeakText(msg.text);
}

/* =========================================================
   MIC — NHẬN GIỌNG NÓI (ĐÃ TỐI ƯU ĐỘ NHẠY)
   - Chỉ xin quyền micro một lần cho cả phiên
   - Hiện chữ tạm thời khi đang nói (interimResults)
   - Bấm dừng = gửi phần đã nói; chuyển khung khác = huỷ
   ========================================================= */
let htvRecognition = null;
let htvListeningMode = null;
let htvMicGranted = false;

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

function htvSetMicIdle() {
  htvRecognition = null;
  htvListeningMode = null;
  htvUpdateMicButtons();
}

async function htvEnsureMicPermission() {
  if (htvMicGranted) return true;
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') return true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
    htvMicGranted = true;
    return true;
  } catch (err) {
    const name = err && err.name ? String(err.name) : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      showToast('Chưa được cấp quyền Micro! Bạn mở Cài đặt → Ứng dụng → Học Tập Việt → Quyền → bật Micro nhé.');
      return false;
    }
    return true; // lỗi khác: để SpeechRecognition tự xử lý
  }
}

async function htvToggleVoiceInput(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Thiết bị/APK chưa hỗ trợ nhận giọng nói trực tiếp. Bạn có thể bấm nút Micro trên bàn phím nhé!');
    return;
  }

  // Đang nghe đúng khung này → bấm lần nữa để dừng và GỬI câu đã nói
  if (htvListeningMode === mode && htvRecognition) {
    try { htvRecognition.stop(); } catch (_) {}
    return;
  }

  // Đang nghe khung khác → huỷ phiên cũ ngay
  if (htvRecognition) {
    htvRecognition._cancelled = true;
    try { htvRecognition.abort(); } catch (_) {}
    htvSetMicIdle();
  }

  htvStopSpeaking();
  if (!(await htvEnsureMicPermission())) return;

  const rec = new SR();
  rec.lang = 'vi-VN';
  rec.continuous = false;      // một câu hỏi, tự kết thúc khi bé ngừng nói
  rec.interimResults = true;   // hiện chữ ngay khi đang nói
  rec.maxAlternatives = 1;
  rec._cancelled = false;
  rec._submitted = false;

  const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
  let finalText = '';

  htvRecognition = rec;
  htvListeningMode = mode;
  htvUpdateMicButtons();

  rec.onresult = function (event) {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) finalText += r[0].transcript;
      else interim += r[0].transcript;
    }
    if (input) input.value = (finalText + interim).trim();
  };

  rec.onerror = function (event) {
    const code = event && event.error ? String(event.error) : '';
    if (code === 'not-allowed' || code === 'permission-denied') {
      showToast('Chưa cấp quyền Micro cho ứng dụng. Bạn bật quyền Micro trong Cài đặt nhé!');
    } else if (code === 'no-speech') {
      showToast('Chưa nghe thấy giọng nói, bé thử nói lại nhé!');
    } else if (code !== 'aborted') {
      showToast('Chưa nghe rõ, bé thử nói lại nhé!');
    }
  };

  rec.onend = function () {
    const wasCurrent = htvRecognition === rec;
    if (wasCurrent) htvSetMicIdle();
    const text = finalText.trim();
    if (rec._cancelled || rec._submitted || !text) {
      if (input && wasCurrent) input.value = '';
      return;
    }
    rec._submitted = true;
    if (input) input.value = '';
    sendMessageToGemini(text, mode);
  };

  try {
    rec.start();
    showToast('Đang nghe... Bé hãy nói câu hỏi nhé!');
  } catch (_) {
    htvSetMicIdle();
    showToast('Không bật được micro, bé thử lại nhé!');
  }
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

/* === GIAO DIỆN ĐÁP ỨNG === */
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

  ['ai-input-main', 'ai-input-drawer'].forEach(function (inputId) {
    const input = document.getElementById(inputId);
    if (input && input.parentElement) input.parentElement.classList.add('htv-chat-form');
  });

  document.querySelectorAll('button[onclick*="sendQuickPrompt"]').forEach(function (btn) {
    btn.classList.add('htv-quick-chip');
    btn.classList.remove('shrink-0', 'whitespace-nowrap', 'text-[10px]', 'text-[11px]');
    const parent = btn.parentElement;
    if (parent) {
      parent.classList.add('htv-quick-list');
      parent.classList.remove('overflow-x-auto', 'flex-nowrap', 'whitespace-nowrap', 'no-scrollbar');
    }
  });
}

/* === PROMPT GIA SƯ === */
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

  let stageGuide;
  if (kidGrade <= 5) {
    stageGuide =
      'Tâm lý lứa tuổi Tiểu học (Lớp ' + kidGrade + '): xưng "thầy/cô" hoặc "mình" và gọi học sinh là "' + kidName + '" thật ấm áp, gần gũi. ' +
      'Dùng câu ngắn, từ ngữ đời thường, ví dụ sinh động (đồ vật, con vật, gia đình, lớp học). ' +
      'Thường xuyên khen ngợi CỤ THỂ sự cố gắng và ý tưởng hay của bé để tạo hứng thú, không bao giờ chê bai hay gây áp lực. ' +
      'Có thể dùng 1-2 emoji nhẹ nhàng cho sinh động.';
  } else if (kidGrade <= 9) {
    stageGuide =
      'Tâm lý lứa tuổi THCS (Lớp ' + kidGrade + '): trò chuyện như một người anh/chị hoặc mentor, tôn trọng sự tự lập của "' + kidName + '", không nói giọng trẻ con. ' +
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

/* === HIỂN THỊ MARKDOWN AN TOÀN === */
function htvFormatInlineMd(text) {
  const mathTokens = [];
  // Bảo vệ công thức LaTeX để Markdown không làm hỏng ký hiệu toán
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
  } else {
    const byLang = {
      html: 'index.html', htm: 'index.html', css: 'style.css',
      js: 'app.js', javascript: 'app.js', ts: 'app.ts', typescript: 'app.ts',
      py: 'main.py', python: 'main.py', json: 'data.json',
      md: 'README.md', markdown: 'README.md', sql: 'schema.sql'
    };
    name = byLang[cleanLang] || 'snippet.txt';
  }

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
        files.push({ filename: htvGuessFilenameFromLang(lang, codeLines[0] || '', used), content: content });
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

function htvBase64ToUtf8(b64) {
  try {
    return decodeURIComponent(escape(atob(String(b64 || '').replace(/\n/g, ''))));
  } catch (_) {
    return '';
  }
}

function htvGithubHeaders(token) {
  return {
    'Accept': 'application/vnd.github+json',
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  };
}

async function htvEnsureGithubRepoToken() {
  const token = htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
  if (token) return token;
  showToast('Chưa có GitHub Repo Token. Phụ huynh nhập ở cửa sổ API key, rồi bấm lại.');
  htvRequireParentPin(htvOpenApiKeysModal);
  return null;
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

  const token = await htvEnsureGithubRepoToken();
  if (!token) return;

  const defaultName = 'vibe-app-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 5);
  const rawName = window.prompt('Đặt tên repo GitHub mới (không dấu, không khoảng trắng):', defaultName);
  if (rawName === null) return;
  const repoName = (rawName.trim() || defaultName).replace(/[^a-zA-Z0-9._-]/g, '-');

  showToast('Đang tạo dự án ' + repoName + ' trên GitHub...');
  const headers = htvGithubHeaders(token);

  try {
    const userRes = await fetch('https://api.github.com/user', { method: 'GET', headers: headers });
    const userData = await userRes.json();
    if (!userRes.ok || !userData.login) {
      throw new Error((userData && userData.message) || 'Token GitHub không hợp lệ.');
    }
    const owner = userData.login;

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
    list.push({ role: 'bot', text: 'Không tạo được repo GitHub: ' + ((err && err.message) || err) });
    renderAiMessages(mode);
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

  const token = await htvEnsureGithubRepoToken();
  if (!token) return;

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

  const headers = htvGithubHeaders(token);

  try {
    let owner;
    let repoName;
    if (repoClean.indexOf('/') !== -1) {
      const parts = repoClean.split('/');
      owner = parts[0];
      repoName = parts[1];
    } else {
      repoName = repoClean;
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

    const repoRes = await fetch('https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName), {
      method: 'GET',
      headers: headers
    });
    const repoData = await repoRes.json();
    if (!repoRes.ok) {
      throw new Error((repoData && repoData.message) || 'Không tìm thấy repo ' + owner + '/' + repoName);
    }
    const branch = repoData.default_branch || 'main';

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
        const ok = window.confirm(
          '⚠️ Cảnh báo: File cũ trên GitHub có ' + oldLines + ' dòng, còn đoạn code mới chỉ có ' + newLines + ' dòng.\n' +
          'Nếu đây chỉ là 1 đoạn sửa nhỏ thì ghi đè có thể làm mất code cũ!\nBạn vẫn muốn ghi đè lên ' + filePath + '?'
        );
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
      'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repoName) + '/contents/' + encodedPath,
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
    list.push({ role: 'bot', text: 'Không cập nhật được file trên GitHub: ' + ((err && err.message) || err) });
    renderAiMessages(mode);
  }
}

/* === TRÌNH CHIẾU SLIDE === */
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
  iframe.setAttribute('sandbox', 'allow-scripts');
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
  const topic = window.prompt('📊 Con muốn làm bản Slide thuyết trình về chủ đề nào? (môn ' + sub.label + '):', defaultTopic);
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

function htvRequestAiExam(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const aiProfile = htvGetActiveAiProfile();
  const sub = htvEnsureValidAiSubject();
  const defaultTopic = sub.label + ' - Lớp ' + aiProfile.grade;
  const topic = window.prompt('📝 Con muốn tạo đề thi/kiểm tra chủ đề gì? (môn ' + sub.label + '):', defaultTopic);
  if (topic === null) return;
  const cleanTopic = topic.trim() || defaultTopic;
  const countRaw = window.prompt('Số câu hỏi trắc nghiệm (từ 3 đến 20 câu):', '10');
  if (countRaw === null) return;
  const n = Math.min(20, Math.max(3, parseInt(countRaw, 10) || 10));

  htvOneShotDomain = 'exam';
  htvOneShotSystemOverride = null;
  sendMessageToGemini('Tạo đề kiểm tra trắc nghiệm ' + n + ' câu môn ' + sub.label + ' lớp ' + aiProfile.grade + ' về chủ đề: ' + cleanTopic, mode);
}

/* === RENDER MARKDOWN CÂU TRẢ LỜI === */
function htvRenderAiMarkdown(raw, target) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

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
      const safeTarget = target === 'drawer' ? 'drawer' : 'main';
      html.push(
        '<div class="my-2 rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono leading-relaxed">' +
          '<div class="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-700">' +
            '<span class="text-[10px] uppercase tracking-wider text-slate-300">' + htvEscapeHtml(fname) + '</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (/\.html?$/i.test(fname)
                ? '<button type="button" onclick="htvOpenHtmlPreview(\'' + dlId + '\')" class="px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-[10px] font-sans font-bold">▶️ Trình chiếu</button>'
                : '') +
              '<button type="button" onclick="htvUpdateSingleFileInRepo(\'' + dlId + '\',\'' + safeTarget + '\')" class="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-sans font-bold">✏️ Sửa repo</button>' +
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

    // Bảng Markdown
    if (
      trimmed.indexOf('|') !== -1 &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:\-|]+\|?\s*$/.test(lines[i + 1]) &&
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

    if (/^(\*\s*\*\s*\*+|-{3,}|_{3,})$/.test(trimmed)) {
      html.push('<hr class="my-2 border-slate-200">');
      i++;
      continue;
    }

    const hMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (hMatch) {
      html.push('<div class="font-bold text-slate-900 mt-1.5 mb-1">' + htvFormatInlineMd(hMatch[1]) + '</div>');
      i++;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push('<li>' + htvFormatInlineMd(lines[i].trim().replace(/^[-*•]\s+/, '')) + '</li>');
        i++;
      }
      html.push('<ul class="list-disc pl-5 my-1 space-y-1">' + items.join('') + '</ul>');
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push('<li>' + htvFormatInlineMd(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
        i++;
      }
      html.push('<ol class="list-decimal pl-5 my-1 space-y-1">' + items.join('') + '</ol>');
      continue;
    }

    html.push('<p class="my-1">' + htvFormatInlineMd(trimmed) + '</p>');
    i++;
  }

  return html.join('');
}

/* === VẼ KHUNG CHAT === */
function renderAiMessages(target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const host = document.getElementById(mode === 'drawer' ? 'ai-messages-drawer' : 'ai-messages-main');
  if (!host) return;
  const list = htvGetActiveChatList(mode);
  const hasAny = htvCountConfiguredAiProviders() > 0;
  const aiProfile = htvGetActiveAiProfile();
  const activeSubject = htvEnsureValidAiSubject();

  let statusText = '🔑 Chưa cài đặt AI (chạm 5 lần thanh tiêu đề để cài)';
  if (htvAiMode === 'parent') {
    statusText = '👨‍👩‍👧 Giao nhiệm vụ cho ' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')';
  } else if (hasAny) {
    statusText = htvAiMode === 'code'
      ? '💻 Chế độ Lập trình · ' + htvGetConfiguredProviderNames().join(', ')
      : '✅ AI đang bật: ' + htvGetConfiguredProviderNames().join(', ');
  }

  const bannerCls = htvAiMode === 'parent'
    ? 'bg-amber-50 border-amber-300 text-amber-900'
    : (hasAny
      ? (htvAiMode === 'code' ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-emerald-50 border-emerald-200 text-emerald-800')
      : 'bg-amber-50 border-amber-200 text-amber-900');

  const modeBtn = function (m, label, activeCls) {
    return '<button type="button" onclick="htvSetAiMode(\'' + m + '\')" class="px-2 py-1 rounded-lg border font-bold ' +
      (htvAiMode === m ? activeCls : 'bg-white border-slate-200 text-slate-700') + '">' + label + '</button>';
  };

  const keyBanner =
    '<div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ' + bannerCls + '">' +
      '<span onclick="htvHandleParentSecretTap()" class="select-none cursor-pointer font-medium">' + statusText + '</span>' +
      '<div class="flex flex-wrap items-center gap-1 shrink-0">' +
        modeBtn('tutor', '🎓 Học', 'bg-indigo-600 border-indigo-600 text-white') +
        modeBtn('code', '💻 Code', 'bg-amber-400 border-amber-400 text-slate-900') +
        '<button type="button" onclick="htvToggleAutoSpeak()" class="px-2 py-1 rounded-lg border font-bold ' +
          (htvAutoSpeak ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' +
          (htvAutoSpeak ? '🔊' : '🔇') +
        '</button>' +
      '</div>' +
    '</div>';

  const subjectTabsHtml = htvAiMode === 'tutor'
    ? (
        '<div class="htv-subject-list flex flex-wrap items-center gap-1.5 pb-1">' +
          '<button type="button" onclick="htvRequestAiExam(\'' + mode + '\')" class="htv-subject-pill rounded-full font-bold bg-emerald-500 border border-emerald-600 text-white shadow-sm">📝 Tạo Đề Thi</button>' +
          '<button type="button" onclick="htvRequestAiSlideDeck(\'' + mode + '\')" class="htv-subject-pill rounded-full font-bold bg-amber-400 border border-amber-500 text-slate-900 shadow-sm">📊 Tạo Slide</button>' +
          htvGetSubjectsForGrade(state.grade).map(function (s) {
            const active = s.key === activeSubject.key;
            return '<button type="button" onclick="htvSelectAiSubject(\'' + htvEscapeAttr(s.key) + '\')" class="htv-subject-pill rounded-full font-bold border ' +
              (active ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600') + '">' +
              htvEscapeHtml(s.label) +
            '</button>';
          }).join('') +
        '</div>'
      )
    : '';

  const ghTokenOk = !!htvGetStoredTrim(HTV_GITHUB_REPO_TOKEN_STORAGE);
  const codeIntroCard = htvAiMode === 'code'
    ? (
        '<div class="bg-gradient-to-br from-slate-900 to-indigo-950 text-slate-100 rounded-2xl border border-indigo-500/40 p-4 text-xs shadow-sm space-y-2.5">' +
          '<div class="font-extrabold text-sm text-amber-300">💻 Chào ' + htvEscapeHtml(aiProfile.name) + ' đến với Góc Sáng Tạo Code!</div>' +
          '<div><strong class="text-emerald-300">🚀 Con có thể làm gì?</strong> Nói hoặc gõ ý tưởng bằng tiếng Việt để AI viết code, nhờ giải thích dễ hiểu từng dòng, sửa lỗi, bấm <b>⬇️ Tải file</b> hoặc đưa lên GitHub.</div>' +
          '<div><strong class="text-sky-300">🎨 Tạo ra sản phẩm gì?</strong> Trò chơi đoán số, thẻ học từ vựng tiếng Anh (flashcard), đồng hồ học bài, máy tính mini, thiệp chúc mừng động...</div>' +
          '<div><strong class="text-pink-300">🌟 Lợi ích cho con:</strong> Rèn tư duy logic, tự tin biến ý tưởng thành sản phẩm thật, làm quen công nghệ sớm và học được cách thử – sửa lỗi.</div>' +
          '<div class="htv-quick-list pt-1">' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML trò chơi đoán số từ 1 đến 20 thật vui cho học sinh lớp ' + aiProfile.grade + '\',' + (mode === 'drawer') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">🎮 Game đoán số</button>' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML flashcard lật thẻ học 10 từ vựng tiếng Anh lớp ' + aiProfile.grade + '\',' + (mode === 'drawer') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">🃏 Flashcard Anh</button>' +
            '<button type="button" onclick="sendQuickPrompt(\'Tạo 1 file HTML đồng hồ đếm ngược học bài 25 phút dễ thương\',' + (mode === 'drawer') + ')" class="htv-quick-chip rounded-lg bg-white/10 border border-white/20 font-bold text-white">⏰ Đồng hồ học bài</button>' +
            '<button type="button" onclick="htvRequireParentPin(htvOpenApiKeysModal);" class="htv-quick-chip rounded-lg ' + (ghTokenOk ? 'bg-emerald-600/80 border-emerald-400 text-white' : 'bg-amber-500/90 border-amber-300 text-slate-900') + ' border font-bold">' + (ghTokenOk ? '✅ GitHub Token' : '🔑 GitHub Token') + '</button>' +
          '</div>' +
        '</div>'
      )
    : '';

  if (!list.length) {
    const greeting = htvEscapeHtml(aiProfile.avatar || '🧒') + ' Chào ' + htvEscapeHtml(aiProfile.name) + ' (Lớp ' + aiProfile.grade + ')!';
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
    const isPlaceholder = !m.text || m.text === 'Đang suy nghĩ...' || m.text.indexOf('Đang thử ') === 0 || m.text.indexOf('Đang chuyển ') === 0;
    return (
      '<div class="flex justify-start">' +
        '<div class="max-w-[92%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-white border border-slate-200 text-slate-800 text-sm shadow-sm leading-relaxed">' +
          (m.exam ? htvRenderExam(m, idx, mode) : htvRenderAiMarkdown(m.text, mode)) +
          (!isPlaceholder
            ? '<div class="mt-1.5 flex flex-wrap items-center justify-end gap-1.5">' +
                (m.text.indexOf('```') !== -1
                  ? '<button type="button" onclick="htvPushCodeMessageToGithub(\'' + mode + '\',' + idx + ')" class="text-[11px] font-semibold text-emerald-700 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200">🚀 Tạo repo GitHub</button>'
                  : '') +
                '<button type="button" onclick="htvSpeakMessageByIndex(\'' + mode + '\',' + idx + ')" class="text-[11px] font-semibold text-indigo-600 px-2 py-0.5 rounded-md bg-indigo-50">🔊 Nghe lại</button>' +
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

/* === GỌI AI: FALLBACK NHIỀU NHÀ CUNG CẤP === */
function htvShouldRetryAiError(err) {
  if (err && err.networkError) return true;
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
  const timer = controller ? setTimeout(function () { controller.abort(); }, htvCurrentTimeoutMs) : null;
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
      const timeoutErr = new Error('Hết thời gian chờ (' + (htvCurrentTimeoutMs / 1000) + 's) ở ' + label);
      timeoutErr.status = 408;
      throw timeoutErr;
    }
    if (err instanceof TypeError) {
      // Trình duyệt không đọc được phản hồi (mất mạng, sai địa chỉ, hoặc lỗi CORS khi API trả lỗi)
      const netErr = new Error('không đọc được phản hồi (kiểm tra mạng, token/Account ID, hoặc máy chủ đang lỗi)');
      netErr.status = 0;
      netErr.networkError = true;
      throw netErr;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function htvBuildChatMessages(list, systemInstruction) {
  const messages = [{ role: 'system', content: systemInstruction }];
  list.slice(0, -1)
    .filter(function (m) {
      if (!m || !m.text) return false;
      const t = String(m.text);
      return t !== 'Đang suy nghĩ...' && t.indexOf('Đang thử ') !== 0 && t.indexOf('Đang chuyển ') !== 0 && t.indexOf('Lỗi kết nối ') !== 0;
    })
    .slice(-10)
    .forEach(function (m) {
      messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.text) });
    });
  return messages;
}

async function htvCallOpenAiCompatible(providerName, endpoint, models, list, botIdx, mode, systemInstruction, apiKey, extraHeaders) {
  let lastErr = null;
  const messages = htvBuildChatMessages(list, systemInstruction);
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      const maxTok = (htvAiMode === 'code' || htvCurrentTimeoutMs > HTV_AI_TIMEOUT_MS) ? 3500 : 1500;
      const body = { model: model, messages: messages, temperature: htvAiMode === 'code' ? 0.2 : 0.4, max_tokens: maxTok };
      if (model.indexOf('qwen/') === 0) body.reasoning_effort = 'none';
      const headers = Object.assign({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      }, extraHeaders || {});
      const data = await htvFetchJsonWithTimeout(
        endpoint,
        { method: 'POST', headers: headers, body: JSON.stringify(body) },
        providerName + ':' + model
      );
      const reply = htvExtractOpenAiText(data);
      if (!reply) {
        const choice = data && data.choices && data.choices[0];
        const apiErr = data && data.error && (data.error.message || data.error);
        const detail = apiErr
          ? String(apiErr)
          : (choice && choice.finish_reason ? 'lý do dừng: ' + choice.finish_reason : 'không có nội dung');
        lastErr = new Error(providerName + ' (' + model + ') trả về rỗng: ' + detail);
        continue;
      }
      return { ok: true, text: reply };
    } catch (err) {
      lastErr = err;
      if (!htvShouldRetryAiError(err)) break;
    }
  }
  return { ok: false, error: lastErr };
}

function htvSetChatSubmitDisabled(mode, disabled) {
  const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
  const form = input && input.form ? input.form : (input && input.parentElement);
  const btn = form ? form.querySelector('button[type="submit"]') : null;
  if (btn) {
    btn.disabled = !!disabled;
    btn.style.opacity = disabled ? '0.6' : '1';
  }
}

function htvCollectTextFromNode(node, out) {
  if (!node) return;
  if (typeof node === 'string') {
    if (node.trim()) out.push(node);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach(function (item) { htvCollectTextFromNode(item, out); });
    return;
  }
  if (typeof node !== 'object') return;
  const t = String(node.type || '').toLowerCase();
  const role = String(node.role || '').toLowerCase();
  if (t === 'thought' || t === 'reasoning' || t === 'thinking' || role === 'user' || role === 'system') return;
  if (typeof node.text === 'string' && node.text.trim()) {
    out.push(node.text);
    return;
  }
  if (typeof node.output_text === 'string' && node.output_text.trim()) {
    out.push(node.output_text);
    return;
  }
  if (node.content) htvCollectTextFromNode(node.content, out);
  if (node.parts) htvCollectTextFromNode(node.parts, out);
  if (node.outputs) htvCollectTextFromNode(node.outputs, out);
  if (node.message) htvCollectTextFromNode(node.message, out);
}

function htvExtractGeminiText(data) {
  if (!data) return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  const parts = [];
  if (Array.isArray(data.steps) && data.steps.length) {
    htvCollectTextFromNode(data.steps, parts);
  }
  if (!parts.length && Array.isArray(data.outputs) && data.outputs.length) {
    htvCollectTextFromNode(data.outputs, parts);
  }
  if (!parts.length && Array.isArray(data.candidates) && data.candidates.length) {
    htvCollectTextFromNode(data.candidates, parts);
  }
  return parts.join('\n').trim();
}

function htvExtractOpenAiText(data) {
  if (!data) return '';
  const choice = data.choices && data.choices[0];
  if (choice) {
    const content = choice.message && choice.message.content;
    if (typeof content === 'string' && content.trim()) return content.trim();
    if (Array.isArray(content)) {
      const parts = [];
      htvCollectTextFromNode(content, parts);
      if (parts.length) return parts.join('\n').trim();
    }
    if (typeof choice.text === 'string' && choice.text.trim()) return choice.text.trim();
  }
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  if (data.result && typeof data.result.response === 'string' && data.result.response.trim()) {
    return data.result.response.trim();
  }
  return '';
}

async function htvCallGeminiWithFallback(list, botIdx, mode, clean, systemInstruction, apiKey) {
  let lastErr = null;
  const payload = { input: clean, system_instruction: systemInstruction };
  const isStandalone = htvCurrentTimeoutMs > HTV_AI_TIMEOUT_MS;
  const prevId = isStandalone ? null : htvGetActivePrevId(mode);
  if (prevId) payload.previous_interaction_id = prevId;

  for (let i = 0; i < HTV_GEMINI_MODELS.length; i++) {
    const model = HTV_GEMINI_MODELS[i];
    try {
      const data = await htvFetchJsonWithTimeout(
        HTV_GEMINI_ENDPOINT,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(Object.assign({ model: model }, payload))
        },
        model
      );
      const reply = htvExtractGeminiText(data);
      if (!reply) {
        lastErr = new Error('Gemini trả về nội dung rỗng');
        continue;
      }
      if (!isStandalone) htvSetActivePrevId(mode, (data && data.id) || htvGetActivePrevId(mode));
      return { ok: true, text: reply };
    } catch (err) {
      lastErr = err;
      if (!htvShouldRetryAiError(err)) break;
    }
  }
  return { ok: false, error: lastErr };
}

// Thứ tự nhà cung cấp theo loại việc
function htvGetSmartProviderOrder(aiMode, subjectKey, domain) {
  if (domain === 'slide') return ['gemini', 'mistral', 'github', 'openrouter', 'groq', 'cloudflare'];
  if (aiMode === 'code') return ['mistral', 'github', 'groq', 'gemini', 'openrouter', 'cloudflare'];
  const sub = String(subjectKey || '').toLowerCase();
  if (sub === 'toan' || sub === 'khtn' || sub === 'tnxh') return ['gemini', 'groq', 'openrouter', 'github', 'mistral', 'cloudflare'];
  if (sub === 'tienganh') return ['groq', 'gemini', 'mistral', 'openrouter', 'github', 'cloudflare'];
  if (sub === 'tinhoc' || sub === 'congnghe') return ['mistral', 'github', 'groq', 'gemini', 'openrouter', 'cloudflare'];
  return ['gemini', 'openrouter', 'groq', 'mistral', 'github', 'cloudflare'];
}

function htvBuildProviderMap(list, botIdx, mode, clean, systemInstruction) {
  const map = {};
  const groqKey = getGroqApiKey();
  const geminiKey = getGeminiApiKey();
  const openRouterKey = htvGetStoredTrim(HTV_OPENROUTER_KEY_STORAGE);
  const mistralKey = htvGetStoredTrim(HTV_MISTRAL_KEY_STORAGE);
  const githubKey = htvGetStoredTrim(HTV_GITHUB_KEY_STORAGE);
  const cfAcc = htvGetStoredTrim(HTV_CF_ACCOUNT_STORAGE);
  const cfTok = htvGetStoredTrim(HTV_CF_TOKEN_STORAGE);

  if (groqKey) {
    map.groq = { name: 'Groq', run: function () {
      return htvCallOpenAiCompatible('Groq', HTV_GROQ_ENDPOINT, HTV_GROQ_MODELS, list, botIdx, mode, systemInstruction, groqKey);
    } };
  }
  if (geminiKey) {
    map.gemini = { name: 'Gemini', run: function () {
      return htvCallGeminiWithFallback(list, botIdx, mode, clean, systemInstruction, geminiKey);
    } };
  }
  if (openRouterKey) {
    map.openrouter = { name: 'OpenRouter', run: function () {
      return htvCallOpenAiCompatible('OpenRouter', HTV_OPENROUTER_ENDPOINT, HTV_OPENROUTER_MODELS, list, botIdx, mode, systemInstruction, openRouterKey, {
        'HTTP-Referer': 'https://github.com/vannguyenhaibk-lab/app-hoc-tap',
        'X-Title': 'Hoc Tap Viet'
      });
    } };
  }
  if (mistralKey) {
    const mModels = htvAiMode === 'code' ? HTV_MISTRAL_MODELS_CODE : HTV_MISTRAL_MODELS_TUTOR;
    map.mistral = { name: 'Mistral', run: function () {
      return htvCallOpenAiCompatible('Mistral', HTV_MISTRAL_ENDPOINT, mModels, list, botIdx, mode, systemInstruction, mistralKey);
    } };
  }
  if (githubKey) {
    map.github = { name: 'GitHub Models', run: function () {
      return htvCallOpenAiCompatible('GitHub Models', HTV_GITHUB_ENDPOINT, HTV_GITHUB_MODELS, list, botIdx, mode, systemInstruction, githubKey);
    } };
  }
  if (cfAcc && cfTok) {
    const cfUrl = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(cfAcc) + '/ai/v1/chat/completions';
    map.cloudflare = { name: 'Cloudflare AI', run: function () {
      return htvCallOpenAiCompatible('Cloudflare AI', cfUrl, HTV_CLOUDFLARE_MODELS, list, botIdx, mode, systemInstruction, cfTok);
    } };
  }
  return map;
}

/* === GỬI TIN NHẮN === */
let htvLastSend = { text: '', mode: '', at: 0 };
let htvCurrentTimeoutMs = HTV_AI_TIMEOUT_MS;

async function sendMessageToGemini(text, target) {
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const clean = String(text || '').trim();
  if (!clean) return;

  // Chặn gửi trùng (chạm đúp, Enter + nút gửi, hoặc micro gửi hai lần)
  const nowTs = Date.now();
  if (clean === htvLastSend.text && mode === htvLastSend.mode && nowTs - htvLastSend.at < 4000) return;
  if (htvAiBusy[mode]) {
    showToast('Gia sư AI đang trả lời câu trước, bạn chờ vài giây nhé!');
    return;
  }
  htvLastSend = { text: clean, mode: mode, at: nowTs };

  const list = htvGetActiveChatList(mode);
  const aiProfileNow = htvGetActiveAiProfile();

  // Chế độ Phụ Huynh: lưu nhiệm vụ, không gọi AI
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

  // Bé trả lời "có" sau câu nhắc nhiệm vụ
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

  // Lấy domain một lần rồi xoá, tránh dùng nhầm cho lần gửi sau
  const oneShotDomain = htvOneShotDomain;
  htvOneShotDomain = null;
  const isExam = oneShotDomain === 'exam' || (htvAiMode === 'tutor' && !oneShotDomain && /đề thi|đề kiểm tra|bài kiểm tra|tạo đề|ra đề|đề ôn|đề luyện|làm đề|trắc nghiệm/i.test(clean));
  const domain = isExam ? 'exam' : oneShotDomain;
  const systemInstruction = isExam
    ? htvBuildExamInstruction(clean)
    : (htvOneShotSystemOverride || buildSocraticSystemInstruction());
  htvOneShotSystemOverride = null;
  htvCurrentTimeoutMs = (isExam || domain === 'slide') ? 60000 : HTV_AI_TIMEOUT_MS;

  // Đẩy tin nhắn người dùng và chỗ trống cho bot trước, để providers ghi đè đúng vị trí
  list.push({ role: 'user', text: clean });
  const botIdx = list.push({ role: 'bot', text: 'Đang suy nghĩ...' }) - 1;

  const providerMap = htvBuildProviderMap(list, botIdx, mode, clean, systemInstruction);
  const order = htvGetSmartProviderOrder(htvAiMode, htvEnsureValidAiSubject().key, domain);
  const providers = order.map(function (id) { return providerMap[id]; }).filter(Boolean);

  if (!providers.length) {
    list.splice(botIdx - 1, 2); // bỏ 2 tin vừa thêm vì không có AI nào để gọi
    showToast('Chưa cài đặt API Key AI. Phụ huynh chạm 5 lần thanh tiêu đề và nhập mã PIN để cài nhé!');
    renderAiMessages(mode);
    return;
  }

  htvAiBusy[mode] = true;
  htvSetChatSubmitDisabled(mode, true);
  renderAiMessages(mode);

  let lastErr = null;
  const provErrors = [];
  let replied = false;

  try {
    for (let p = 0; p < providers.length; p++) {
      const prov = providers[p];
      const pRes = await prov.run();
      if (pRes && pRes.ok) {
        if (domain === 'exam') {
          const exam = htvParseExamJson(pRes.text);
          list[botIdx] = exam
            ? { role: 'bot', text: '📝 ' + exam.title, exam: exam, examState: { answers: [], submitted: false } }
            : { role: 'bot', text: 'Mình chưa tạo được đề đúng định dạng. Con bấm gửi lại yêu cầu nhé!' };
        } else {
          list[botIdx] = { role: 'bot', text: pRes.text };
        }
        replied = true;
        break;
      }
      lastErr = pRes && pRes.error;
      let errMsg = (lastErr && lastErr.message) ? String(lastErr.message) : 'Không phản hồi';
      if (lastErr && lastErr.status === 402) {
        errMsg = 'Tài khoản chưa có số dư hoặc chưa bật thanh toán (HTTP 402). Key vẫn hợp lệ, cần kiểm tra billing trên trang của nhà cung cấp.';
      }
      provErrors.push('- **' + prov.name + '**: ' + errMsg);
    }

    if (!replied) {
      const rawMsg = (lastErr && lastErr.message) ? String(lastErr.message) : 'Không thể kết nối máy chủ.';
      const lower = rawMsg.toLowerCase();
      const isNetworkErr = provErrors.length <= 1 && (lower.indexOf('failed to fetch') !== -1 || lower.indexOf('network') !== -1);
      list[botIdx] = {
        role: 'bot',
        text: isNetworkErr
          ? 'Không kết nối được tới máy chủ AI (mạng bị ngắt hoặc quá chậm). Bạn kiểm tra Wi-Fi/4G, tắt VPN (nếu có) rồi thử gửi lại nhé!'
          : 'Không gọi được các AI đang bật:\n' + provErrors.join('\n') +
            (provErrors.some(function (e) { return e.indexOf('**OpenRouter**') !== -1 && e.indexOf('User not found') !== -1; })
              ? '\n\nMẹo: OpenRouter báo "User not found", hãy kiểm tra hoặc dán lại OpenRouter API Key trong Menu Phụ Huynh.'
              : '')
      };
    }
  } finally {
    if (replied && htvAiMode === 'tutor' && list[botIdx] && list[botIdx].text) {
      await htvPullParentMissionsFromCloud();
      if (htvGetTodayParentMissions().length) {
        list[botIdx].text += '\n\n📌 *À, bố mẹ có giao nhiệm vụ hôm nay cho con đấy. Con có muốn biết nhiệm vụ hôm nay không?*';
        htvPendingMissionAsk[mode] = true;
      }
    }
    htvAiBusy[mode] = false;
    htvSetChatSubmitDisabled(mode, false);
    renderAiMessages(mode);
    if (replied && htvAutoSpeak && list[botIdx] && list[botIdx].text) {
      htvSpeakText(list[botIdx].text);
    }
  }
}


/* === ĐỀ THI TƯƠNG TÁC (BÉ LÀM TRỰC TIẾP TRÊN ĐIỆN THOẠI) === */
function htvBuildExamInstruction(request) {
  const aiProfile = htvGetActiveAiProfile();
  const sub = htvEnsureValidAiSubject();
  const m = String(request).match(/(\d{1,2})\s*câu/i);
  const n = m ? Math.min(20, Math.max(3, parseInt(m[1], 10))) : 10;
  return 'Bạn là giáo viên ra đề cho học sinh Việt Nam. Hãy tạo ĐÚNG MỘT đề trắc nghiệm gồm ' + n +
    ' câu cho học sinh ' + aiProfile.name + ' (Lớp ' + aiProfile.grade + '), môn ' + sub.label +
    ', theo yêu cầu: "' + request + '". Mỗi câu có đúng 4 đáp án và chỉ 1 đáp án đúng, vị trí đáp án đúng phải ngẫu nhiên. ' +
    'Chỉ trả về JSON hợp lệ, không có chữ nào khác và không dùng khối code. Định dạng: ' +
    '{"title":"tên đề","questions":[{"question":"nội dung câu hỏi","options":["đáp án 1","đáp án 2","đáp án 3","đáp án 4"],"answer":0,"explanation":"giải thích ngắn"}]}. ' +
    '"answer" là chỉ số từ 0 đến 3 của đáp án đúng. Công thức toán dùng LaTeX trong dấu $...$, và nhớ viết dấu gạch chéo ngược kép trong JSON.';
}

function htvNormalizeExamQuestion(q) {
  if (!q || typeof q !== 'object') return null;
  const qText = String(q.question || q.q || q.content || q.prompt || '').trim();
  const rawOpts = Array.isArray(q.options) ? q.options : (Array.isArray(q.choices) ? q.choices : []);
  const options = rawOpts.map(function (o) { return String(o == null ? '' : o).replace(/^[A-Da-d][.)\s:]+/, '').trim(); }).filter(Boolean);
  if (!qText || options.length < 2) return null;

  let ans = -1;
  const rawAns = q.answer !== undefined ? q.answer : (q.correct !== undefined ? q.correct : q.correctIndex);
  if (typeof rawAns === 'number' && Number.isInteger(rawAns)) {
    ans = (rawAns >= 0 && rawAns < options.length) ? rawAns : (rawAns >= 1 && rawAns <= options.length ? rawAns - 1 : -1);
  } else if (typeof rawAns === 'string') {
    const s = rawAns.trim();
    const letterIdx = 'ABCD'.indexOf(s.charAt(0).toUpperCase());
    if (s.length <= 2 && letterIdx !== -1 && letterIdx < options.length) {
      ans = letterIdx;
    } else if (/^[0-3]$/.test(s) && Number(s) < options.length) {
      ans = Number(s);
    } else if (/^[1-4]$/.test(s) && Number(s) - 1 < options.length) {
      ans = Number(s) - 1;
    } else {
      const cleanS = s.replace(/^[A-Da-d][.)\s:]+/, '').trim().toLowerCase();
      ans = options.findIndex(function (o) { return o.toLowerCase() === cleanS; });
    }
  }
  if (ans < 0 || ans >= options.length) ans = 0;

  return {
    question: qText,
    options: options.slice(0, 4),
    answer: ans,
    explanation: String(q.explanation || q.explain || q.note || '').trim()
  };
}

function htvRepairExamJsonText(str) {
  let s = String(str || '');
  // Bỏ dấu phẩy thừa trước } hoặc ]
  s = s.replace(/,\s*([}\]])/g, '$1');
  // Sửa dấu gạch chéo đơn của LaTeX trong JSON (vd: \frac, \times, \sqrt, \le, \ge, \text, \right...)
  s = s.replace(/\\(?!["\\/bfnrtu])/g, '\\\\');
  s = s.replace(/\\(frac|times|neq|nabla|beta|begin|boxed|text|theta|tau|triangle|right|rho|cdot|div|sqrt|le|ge|approx|pi|alpha|angle|degree)/g, '\\\\$1');
  return s;
}

function htvParseExamPlainText(raw) {
  const text = String(raw || '').replace(/\r\n/g, '\n');
  const blocks = text.split(/(?=^\s*(?:\*\*)?(?:Câu|Bài)\s+\d+[:.)])/gim);
  const qs = [];
  blocks.forEach(function (blk) {
    const qMatch = blk.match(/^\s*(?:\*\*)?(?:Câu|Bài)\s+\d+[:.)]\s*(.+?)(?=\n\s*[A-D][.)])/is);
    if (!qMatch) return;
    const opts = [];
    ['A', 'B', 'C', 'D'].forEach(function (L) {
      const om = blk.match(new RegExp('^\\s*\\*?\\*?' + L + '[.)]\\s*(.+)$', 'im'));
      if (om) opts.push(om[1].replace(/\*\*$/g, '').trim());
    });
    if (opts.length < 2) return;
    const am = blk.match(/(?:Đáp án|ĐA|Answer)\s*[:\-]\s*\*?\*?([A-D])/i);
    const em = blk.match(/(?:Giải thích|Hướng dẫn|Ghi chú)\s*[:\-]\s*(.+)/i);
    const ans = am ? 'ABCD'.indexOf(am[1].toUpperCase()) : 0;
    qs.push({
      question: qMatch[1].replace(/\*\*/g, '').trim(),
      options: opts.slice(0, 4),
      answer: (ans >= 0 && ans < opts.length) ? ans : 0,
      explanation: em ? em[1].trim() : ''
    });
  });
  return qs.length >= 2 ? { title: 'Đề luyện tập', questions: qs } : null;
}

function htvParseExamJson(raw) {
  const t = String(raw || '').replace(/```json|```/gi, '').trim();
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  const candidates = [];
  if (a !== -1 && b > a) {
    const slice = t.slice(a, b + 1);
    candidates.push(slice, htvRepairExamJsonText(slice));
  }
  const arrA = t.indexOf('[');
  const arrB = t.lastIndexOf(']');
  if (arrA !== -1 && arrB > arrA) {
    const arrSlice = '{"title":"Đề luyện tập","questions":' + t.slice(arrA, arrB + 1) + '}';
    candidates.push(arrSlice, htvRepairExamJsonText(arrSlice));
  }
  for (let i = 0; i < candidates.length; i++) {
    try {
      const data = JSON.parse(candidates[i]);
      const rawQs = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
      if (!rawQs) continue;
      const qs = rawQs.map(htvNormalizeExamQuestion).filter(Boolean);
      if (qs.length) {
        return { title: String((data && data.title) || 'Đề luyện tập'), questions: qs };
      }
    } catch (_) {}
  }
  return htvParseExamPlainText(raw);
}

function htvRenderExam(m, idx, mode) {
  const exam = m.exam;
  const st = m.examState || { answers: [], submitted: false };
  const letters = ['A', 'B', 'C', 'D'];
  const score = st.submitted
    ? exam.questions.reduce(function (n, q, i) { return n + (st.answers[i] === q.answer ? 1 : 0); }, 0)
    : 0;
  const answered = exam.questions.filter(function (q, i) { return st.answers[i] !== undefined; }).length;

  let html = '<div class="space-y-3"><div class="font-extrabold text-indigo-800">📝 ' + htvEscapeHtml(exam.title) + '</div>';
  if (st.submitted) {
    const point10 = ((score / exam.questions.length) * 10).toFixed(1).replace(/\.0$/, '');
    html += '<div class="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">Kết quả: ' + score + '/' + exam.questions.length + ' câu đúng (' + point10 + ' điểm)</div>';
  }
  exam.questions.forEach(function (q, qi) {
    html += '<div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">' +
      '<div class="text-sm font-bold text-slate-800">Câu ' + (qi + 1) + ': ' + htvFormatInlineMd(q.question) + '</div>' +
      '<div class="grid grid-cols-1 gap-1.5">';
    q.options.forEach(function (opt, oi) {
      const picked = st.answers[qi] === oi;
      const isRight = q.answer === oi;
      let cls = 'bg-white border-slate-200 text-slate-800';
      if (st.submitted) {
        if (isRight) cls = 'bg-emerald-100 border-emerald-400 text-emerald-900';
        else if (picked) cls = 'bg-rose-100 border-rose-400 text-rose-900';
      } else if (picked) {
        cls = 'bg-indigo-100 border-indigo-500 text-indigo-900';
      }
      html += '<button type="button" ' + (st.submitted ? 'disabled' : '') +
        ' onclick="htvExamPick(\'' + mode + '\',' + idx + ',' + qi + ',' + oi + ')" class="text-left px-3 py-2 rounded-lg border text-sm ' + cls + '">' +
        '<b>' + letters[oi] + '.</b> ' + htvFormatInlineMd(opt) + '</button>';
    });
    html += '</div>';
    if (st.submitted) {
      const picked = st.answers[qi];
      html += '<div class="text-xs text-slate-600 bg-white rounded-lg p-2 border border-slate-100 space-y-1.5">' +
        '<div><b>Giải thích:</b> ' + htvFormatInlineMd(q.explanation || ('Đáp án đúng là ' + letters[q.answer] + '.')) + '</div>' +
        (picked !== q.answer
          ? '<button type="button" onclick="htvExamAskTutor(\'' + mode + '\',' + idx + ',' + qi + ')" class="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold">❓ Hỏi Gia sư gợi ý câu này</button>'
          : '') +
      '</div>';
    }
    html += '</div>';
  });
  html += st.submitted
    ? '<button type="button" onclick="htvExamRestart(\'' + mode + '\',' + idx + ')" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">🔄 Làm lại đề này</button>'
    : '<button type="button" onclick="htvExamSubmit(\'' + mode + '\',' + idx + ')" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">✅ Nộp bài (' + answered + '/' + exam.questions.length + ')</button>';
  html += '</div>';
  return html;
}

function htvExamPick(target, msgIdx, qi, oi) {
  const m = htvGetActiveChatList(target)[msgIdx];
  if (!m || !m.exam || (m.examState && m.examState.submitted)) return;
  m.examState = m.examState || { answers: [], submitted: false };
  m.examState.answers[qi] = oi;
  renderAiMessages(target);
}

function htvExamSubmit(target, msgIdx) {
  const m = htvGetActiveChatList(target)[msgIdx];
  if (!m || !m.exam) return;
  m.examState = m.examState || { answers: [], submitted: false };
  m.examState.submitted = true;
  renderAiMessages(target);
}

function htvExamAskTutor(target, msgIdx, qi) {
  const m = htvGetActiveChatList(target)[msgIdx];
  const q = m && m.exam && m.exam.questions && m.exam.questions[qi];
  if (!q) return;
  sendMessageToGemini('Hướng dẫn con cách suy nghĩ (không đưa đáp án cuối) cho câu hỏi: ' + q.question, target);
}

function htvExamRestart(target, msgIdx) {
  const m = htvGetActiveChatList(target)[msgIdx];
  if (!m || !m.exam) return;
  m.examState = { answers: [], submitted: false };
  renderAiMessages(target);
}

function sendQuickPrompt(promptText, isDrawer) {
  sendMessageToGemini(promptText, isDrawer ? 'drawer' : 'main');
}

function handleChatSubmit(event, target) {
  if (event) {
    event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
  }
  const mode = target === 'drawer' ? 'drawer' : 'main';
  const input = document.getElementById(mode === 'drawer' ? 'ai-input-drawer' : 'ai-input-main');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendMessageToGemini(text, mode);
}

/* === KHỞI ĐỘNG === */
async function initApp() {
  loadLocalState();
  htvEnsureKidsState();
  setTaskRoleMode(state.roleMode || 'kid');
  setTaskStatusFilter(state.statusFilter || 'pending');
  renderTimetableView();
  renderAiMessages('main');

  // Ẩn ô hạn hoàn thành và thanh mã gia đình nếu còn trong index.html
  const dueEl = document.getElementById('task-due-input');
  if (dueEl && dueEl.parentElement) dueEl.parentElement.classList.add('hidden');
  const codeEl = document.getElementById('task-family-code-input');
  if (codeEl && codeEl.parentElement) codeEl.parentElement.classList.add('hidden');

  // Ẩn nút chuyển chế độ Phụ huynh trên giao diện chính (mở bằng chạm 5 lần thanh tiêu đề)
  const parentRoleBtn = document.getElementById('role-btn-parent');
  if (parentRoleBtn) parentRoleBtn.classList.add('hidden');

  setSyncStatus('Lưu trên máy này');
  htvApplyResponsiveLayout();
  htvInjectFieldMicButtons();

  // Dữ liệu bài học đã được nạp trong index.html trước khi gọi initApp()
  renderLearnView();
  switchTab('learn');

  if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
}
