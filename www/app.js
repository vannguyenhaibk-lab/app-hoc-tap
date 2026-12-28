/* === HTV_KID_PROFILES_MODULE (START) === */
const HTV_MAX_KIDS = 5;

function htvEnsureKidsState() {
  if (!window.state || typeof window.state !== 'object') {
    window.state = {};
  }
  if (!Array.isArray(state.kids) || state.kids.length === 0) {
    state.kids = [
      { id: 'kid-1', name: 'An Phú', grade: 3, stars: 0 }
    ];
  }
  if (!Array.isArray(state.tasks)) {
    state.tasks = [];
  }
  if (!state.activeKidId || !state.kids.some(function (k) { return k.id === state.activeKidId; })) {
    state.activeKidId = state.kids[0].id;
  }
}

function htvPersistAndSync(toastMessage) {
  if (typeof saveState === 'function') saveState();
  if (typeof syncFamilyDataToCloud === 'function') {
    Promise.resolve(syncFamilyDataToCloud()).catch(function () {});
  }
  if (typeof renderKidsSelector === 'function') renderKidsSelector();
  if (typeof renderTasksView === 'function') renderTasksView();
  if (toastMessage && typeof showToast === 'function') showToast(toastMessage);
}

function selectKidProfile(kidId) {
  htvEnsureKidsState();
  const exists = state.kids.some(function (k) { return k.id === kidId; });
  if (!exists) return;
  state.activeKidId = kidId;
  htvPersistAndSync();
}

function addKidProfile() {
  htvEnsureKidsState();
  if (state.kids.length >= HTV_MAX_KIDS) {
    if (typeof showToast === 'function') showToast('Tối đa ' + HTV_MAX_KIDS + ' hồ sơ bé.');
    return;
  }
  const rawName = window.prompt('Nhập tên bé mới:', '');
  const name = (rawName || '').trim();
  if (!name) return;

  const rawGrade = window.prompt('Nhập lớp (1–12):', '3');
  const grade = Math.min(12, Math.max(1, parseInt(rawGrade, 10) || 3));

  const newKid = {
    id: 'kid-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    name: name,
    grade: grade,
    stars: 0
  };

  state.kids.push(newKid);
  state.activeKidId = newKid.id;
  htvPersistAndSync('Đã thêm hồ sơ ' + name + ' (Lớp ' + grade + ').');
}

function renameKidProfile(kidId) {
  htvEnsureKidsState();
  const kid = state.kids.find(function (k) { return k.id === kidId; });
  if (!kid) return;

  const rawName = window.prompt('Sửa tên bé:', kid.name || '');
  const nextName = (rawName || '').trim();
  if (!nextName) return;

  const rawGrade = window.prompt('Sửa lớp (1–12):', String(kid.grade || 3));
  const nextGrade = Math.min(12, Math.max(1, parseInt(rawGrade, 10) || kid.grade || 3));

  kid.name = nextName;
  kid.grade = nextGrade;
  htvPersistAndSync('Đã cập nhật ' + nextName + ' (Lớp ' + nextGrade + ').');
}

function deleteKidProfile(kidId) {
  htvEnsureKidsState();
  if (state.kids.length <= 1) {
    if (typeof showToast === 'function') showToast('Cần giữ lại ít nhất 1 hồ sơ bé.');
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
  const host = document.getElementById(containerId || 'kids-list') || document.querySelector('[data-kids-list]');
  if (!host) return;

  host.innerHTML = state.kids.map(function (kid) {
    const activeClass = kid.id === state.activeKidId ? ' is-active' : '';
    const safeName = String(kid.name || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const grade = Number(kid.grade) || 1;
    return (
      '<div class="kid-chip' + activeClass + '" onclick="selectKidProfile(\'' + kid.id + '\')">' +
        '<span class="kid-chip-label">' + safeName + ' Lớp ' + grade + '</span>' +
        '<span class="kid-chip-actions">' +
          '<button type="button" class="kid-edit-btn" onclick="event.stopPropagation(); renameKidProfile(\'' + kid.id + '\')">Sửa</button>' +
          '<button type="button" class="kid-del-btn" onclick="event.stopPropagation(); deleteKidProfile(\'' + kid.id + '\')">Xóa</button>' +
        '</span>' +
      '</div>'
    );
  }).join('');
}
/* === HTV_KID_PROFILES_MODULE (END) === */
