function renderLessons(){
  const lessons = getLessonsFor(state.grade, state.subjectId) || [];
  const list = document.getElementById('lesson-list');
  const badge = document.getElementById('topics-badge');
  const header = document.getElementById('topics-header');
  const sub = document.getElementById('topics-subheader');
  const meta = SUBJECT_META[state.subjectId] || {name:state.subjectId};
  if(badge) badge.textContent = lessons.length+' bài';
  if(header) header.textContent = 'Danh sách bài học • '+meta.name;
  if(sub) sub.textContent = 'Lớp '+state.grade+' – chọn bài để xem nội dung';
  if(!list) return;
  if(!lessons.length){ list.innerHTML = '<div class="p-4 text-sm text-slate-500">Chưa có bài học.</div>'; return; }
  state.lessonIndex = Math.max(0, Math.min(state.lessonIndex||0, lessons.length-1));
  list.innerHTML = lessons.map(function(l,idx){
    const active = idx===state.lessonIndex;
    return '<button type="button" onclick="selectLesson('+idx+')" class="w-full text-left p-4 transition ' +
      (active ? 'bg-blue-50 border-l-4 border-blue-600' : 'hover:bg-slate-50 border-l-4 border-transparent') +
      '"><div class="flex items-start gap-3"><span class="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ' +
      (active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600') + '">'+(idx+1)+
      '</span><span class="min-w-0 flex-1"><span class="block text-sm font-bold ' +
      (active ? 'text-blue-800' : 'text-slate-800')+'">'+(l.title||('Bài '+(idx+1)))+
      '</span><span class="block text-xs text-slate-500 mt-1">'+(l.duration||'15 phút')+'</span></span></div></button>';
  }).join('');
  renderActiveLessonDetail(lessons[state.lessonIndex], meta);
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
}
function selectLesson(idx){ state.lessonIndex = idx; state.selectedMcqOption = null; state.mcqSubmitted = false; renderLessons(); }

function renderActiveLessonDetail(lesson, subj){
  const detail = document.getElementById('lesson-detail-card');
  if(!detail || !lesson) return;
  detail.innerHTML =
    '<div class="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">' +
      '<div class="flex flex-wrap items-center gap-2 mb-2">' +
        '<span class="text-xs font-bold px-2.5 py-1 rounded-full '+(subj.bg||'bg-blue-50')+' '+(subj.text||'text-blue-700')+'">'+(subj.name||'')+' • Lớp '+state.grade+'</span>' +
        '<span class="text-xs text-slate-500 flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i> '+(lesson.duration||'15 phút')+'</span>' +
      '</div>' +
      '<h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">'+(lesson.title||'Bài học')+'</h2>' +
    '</div>' +
    '<div class="p-5 space-y-5">' +
      '<div><h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2"><i data-lucide="bookmark-check" class="w-4 h-4 text-blue-600"></i> Tóm tắt kiến thức cốt lõi</h3>' +
        '<ul class="space-y-2.5">' +
          (lesson.summary||[]).map(function(p){
            return '<li class="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"></i><span>'+p+'</span></li>';
          }).join('') +
        '</ul>' +
      '</div>' +
      '<div><h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2"><i data-lucide="book-open-text" class="w-4 h-4 text-blue-600"></i> Ví dụ minh họa</h3>' +
        (lesson.example ? renderTextbookExample(lesson.example) : '<div class="text-sm text-slate-500">Chưa có ví dụ.</div>') +
      '</div>' +
      (lesson.remember ? '<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3"><i data-lucide="lightbulb" class="w-5 h-5 text-amber-600 shrink-0"></i><div class="text-sm text-amber-900"><strong class="block mb-0.5">Ghi nhớ nhanh:</strong>'+lesson.remember+'</div></div>' : '') +
      '<div class="flex flex-wrap gap-2 pt-1">' +
        '<button onclick="askAiAboutCurrentLesson()" class="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center gap-1.5 border border-indigo-200"><i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Hỏi Gia sư AI giải thích thêm</button>' +
        '<button onclick="expandLessonWithAi()" class="px-4 py-2 rounded-xl bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5 border border-purple-200"><i data-lucide="wand-2" class="w-3.5 h-3.5"></i> AI Mở rộng kiến thức</button>' +
      '</div>' +
    '</div>';
  renderPracticeCard(lesson.practice);
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
}

function renderPracticeCard(p){
  const card = document.getElementById('practice-card');
  if(!card) return;
  if(!p){ card.innerHTML = ''; return; }
  if(p.type==='mcq'){
    let body = '<div class="p-4 border-b border-slate-100 bg-emerald-50/60 flex items-center justify-between"><h3 class="font-bold text-slate-800">Bài tập thực hành (Trắc nghiệm)</h3><span class="text-xs font-bold text-emerald-700">Chấm điểm ngay</span></div>' +
      '<div class="p-5 space-y-4"><p class="font-semibold text-slate-900 text-base">'+p.question+'</p>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">';
    (p.options||[]).forEach(function(opt,idx){
      let style = 'bg-white border-slate-200 hover:border-blue-400 text-slate-700';
      if(state.mcqSubmitted && idx===p.answerIndex) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
      else if(state.mcqSubmitted && idx===state.selectedMcqOption) style = 'bg-rose-50 border-rose-500 text-rose-900';
      else if(state.selectedMcqOption===idx) style = 'bg-blue-50 border-blue-600 text-blue-900 font-semibold';
      body += '<button onclick="selectMcq('+idx+')" '+(state.mcqSubmitted?'disabled':'')+' class="p-3.5 rounded-xl border text-left text-sm transition '+style+'">'+opt+'</button>';
    });
    body += '</div>';
    if(!state.mcqSubmitted){
      body += '<div class="flex items-center gap-3 pt-1"><button onclick="submitMcq()" class="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold">Kiểm tra đáp án</button>' +
        '<button onclick="askAiForHint()" class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">Xin gợi ý AI</button></div>';
    } else {
      const ok = state.selectedMcqOption===p.answerIndex;
      body += '<div class="p-4 rounded-xl border text-sm"><strong>'+(ok?'🎉 Chính xác! Giỏi lắm!':'💡 Chưa chính xác, hãy xem giải thích:')+'</strong><p class="mt-1">'+(p.explanation||'')+'</p><button onclick="resetMcq()" class="mt-2 text-xs font-bold underline">Làm lại câu này</button></div>';
    }
    body += '</div>';
    card.innerHTML = body;
  } else {
    card.innerHTML = '<div class="p-4 border-b border-slate-100 bg-amber-50/60"><h3 class="font-bold text-slate-800">Bài tập thực hành (Tự luận)</h3></div>' +
      '<div class="p-5 space-y-4"><p class="font-semibold text-slate-900 text-base">'+(p.question||'')+'</p>' +
      '<textarea rows="4" placeholder="Nhập bài làm hoặc nháp của bé tại đây..." class="w-full p-3.5 rounded-xl border border-slate-200 outline-none text-sm"></textarea>' +
      '<div class="flex flex-wrap gap-2"><button onclick="document.getElementById(\'essay-hint\').classList.toggle(\'hidden\')" class="px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold">Xem gợi ý hướng làm</button>' +
      '<button onclick="askAiForHint()" class="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold">Hỏi Gia sư AI</button></div>' +
      '<div id="essay-hint" class="hidden p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"><strong>Gợi ý (không lộ đáp án):</strong> '+(p.hint||'')+'</div></div>';
  }
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
}
function selectMcq(i){ if(state.mcqSubmitted) return; state.selectedMcqOption = i; const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(l) renderPracticeCard(l.practice); }
function submitMcq(){ if(state.selectedMcqOption===null || state.selectedMcqOption===undefined){ showToast('Bé hãy chọn một đáp án trước nhé!'); return; } state.mcqSubmitted = true; const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(l) renderPracticeCard(l.practice); }
function resetMcq(){ state.selectedMcqOption = null; state.mcqSubmitted = false; const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(l) renderPracticeCard(l.practice); }

function askAiAboutCurrentLesson(){
  const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(!l) return;
  openAiDrawer();
  sendMessageToAi('Hãy giải thích dễ hiểu hơn bài "'+l.title+'" lớp '+state.grade+'. Đặt câu hỏi gợi mở để học sinh tự suy nghĩ, không làm hộ bài tập.');
}
function askAiForHint(){
  const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(!l) return;
  openAiDrawer();
  sendMessageToAi('Hãy gợi ý từng bước để học sinh tự làm bài sau: '+(l.practice&&l.practice.question?l.practice.question:l.title)+'. Không đưa đáp án cuối cùng.');
}
function expandLessonWithAi(){
  const l = getLessonsFor(state.grade,state.subjectId)[state.lessonIndex]; if(!l) return;
  const s = (SUBJECT_META[state.subjectId]||{}).name||'';
  openAiDrawer();
  sendMessageToAi('Hãy mở rộng kiến thức bài "'+l.title+'" môn '+s+' lớp '+state.grade+': thêm 2 ví dụ thực tế, 1 lỗi học sinh hay mắc và 1 câu hỏi tự luyện (KHÔNG giải đáp án).');
}

// ===== TRA CỨU NHANH =====
function handleKnowledgeSearch(){
  const q = (document.getElementById('knowledge-search-input').value||'').trim().toLowerCase();
  const res = document.getElementById('knowledge-search-results');
  const clr = document.getElementById('btn-clear-search');
  if(!q){ res.classList.add('hidden'); clr.classList.add('hidden'); res.innerHTML=''; return; }
  clr.classList.remove('hidden'); res.classList.remove('hidden');
  const matches = [];
  Object.keys(window.LESSON_DATABASE||{}).forEach(function(key){
    const parts = key.split('_'); const g = parseInt(parts[0],10); const sid = parts[1];
    const sname = (SUBJECT_META[sid]||{}).name||sid;
    (window.LESSON_DATABASE[key]||[]).forEach(function(l,idx){
      const hay = ((l.title||'')+' '+(l.summary||[]).join(' ')+' '+(l.remember||'')+' '+sname+' lớp '+g).toLowerCase();
      if(hay.indexOf(q)>-1) matches.push({g:g,sid:sid,sname:sname,idx:idx,title:l.title,snippet:(l.summary||[''])[0]});
    });
  });
  if(!matches.length){
    res.innerHTML = '<p class="text-xs text-slate-500 py-2">Không tìm thấy bài học khớp với "<strong>'+q+'</strong>". Bé thử hỏi Gia sư AI nhé!</p>';
    return;
  }
  res.innerHTML = matches.slice(0,8).map(function(m){
    return '<button onclick="jumpToLesson('+m.g+',\''+m.sid+'\','+m.idx+')" class="w-full text-left p-2.5 rounded-xl hover:bg-blue-50 border border-slate-100 flex items-start justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold text-slate-900 truncate">'+m.title+'</div><div class="text-[11px] text-slate-500 truncate mt-0.5">'+m.snippet+'</div></div><span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Lớp '+m.g+' • '+m.sname+'</span></button>';
  }).join('');
}
function clearKnowledgeSearch(){ const i = document.getElementById('knowledge-search-input'); if(i) i.value=''; handleKnowledgeSearch(); }
function jumpToLesson(g,sid,idx){
  state.grade = g; state.subjectId = sid; state.lessonIndex = idx; state.selectedMcqOption = null; state.mcqSubmitted = false;
  clearKnowledgeSearch(); renderLevelAndGrades(); renderSubjects(); renderLessons();
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  showToast('Đã mở bài học Lớp '+g+' - '+((SUBJECT_META[sid]||{}).name||sid));
}

// ===== NÂNG CAO HSG =====
function renderAdvancedView(){
  const c = document.getElementById('advanced-list'); if(!c) return;
  const f = (document.getElementById('hsg-level-filter')||{}).value||'all';
  const items = (ADVANCED_BANK||[]).filter(function(x){ return f==='all' || x.category===f; });
  if(!items.length){ c.innerHTML = '<div class="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">Chưa có bài tập phù hợp bộ lọc này.</div>'; return; }
  c.innerHTML = items.map(function(it){
    return '<article class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">' +
      '<div class="flex flex-wrap gap-2 items-center mb-2"><span class="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">'+(it.category||'Nâng cao')+'</span><span class="text-xs text-slate-500">'+(it.gradeRange||'')+' • '+(it.subject||'')+'</span></div>' +
      '<h3 class="font-bold text-slate-900 text-base">'+(it.title||'Bài tập')+'</h3>' +
      '<p class="text-sm text-slate-700 mt-3 whitespace-pre-line">'+(it.problem||'')+'</p>' +
      '<details class="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3"><summary class="cursor-pointer text-sm font-bold text-blue-700">Xem lời giải từng bước</summary><ol class="list-decimal pl-5 mt-3 space-y-2 text-sm text-slate-700">' +
      (it.steps||[]).map(function(s){ return '<li>'+s+'</li>'; }).join('') +
      '</ol>'+(it.answer?'<p class="mt-3 text-sm font-bold text-emerald-700">Kết quả: '+it.answer+'</p>':'')+'</details></article>';
  }).join('');
}

// ===== NHIỆM VỤ =====
function getActiveKid(){ return (state.kids||[]).filter(function(k){ return k.id===state.activeKidId; })[0] || (state.kids||[])[0]; }
function renderTasksView(){
  const kid = getActiveKid();
  const sel = document.getElementById('task-kid-selector');
  const list = document.getElementById('task-list-container');
  const cnt = document.getElementById('kid-count-badge');
  const stars = document.getElementById('kid-total-stars');
  const addBtn = document.getElementById('btn-add-kid');
  const pform = document.getElementById('parent-task-form-card');
  const tname = document.getElementById('form-target-kid-name');
  if(cnt) cnt.textContent = (state.kids||[]).length;
  if(stars) stars.textContent = kid ? (kid.stars||0) : 0;
  if(tname) tname.textContent = kid ? kid.name : 'Bé';
  if(sel) sel.innerHTML = (state.kids||[]).map(function(k){
    const act = k.id===state.activeKidId;
    return '<button type="button" onclick="setActiveKid(\''+k.id+'\')" class="shrink-0 px-4 py-2 rounded-xl border text-sm font-bold ' +
      (act ? 'bg-teal-50 border-teal-400 text-teal-800' : 'bg-white border-slate-200 text-slate-600')+'">'+k.name+' <span class="text-xs opacity-70">Lớp '+k.grade+'</span></button>';
  }).join('');
  if(addBtn) addBtn.disabled = (state.kids||[]).length>=5;
  if(pform) pform.classList.toggle('hidden', state.taskRoleMode!=='parent');
  ['kid','parent'].forEach(function(m){
    const b = document.getElementById('role-btn-'+m); if(!b) return;
    b.className = 'px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ' +
      (state.taskRoleMode===m ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600');
  });
  ['pending','done','all'].forEach(function(m){
    const b = document.getElementById('tfilter-'+m); if(!b) return;
    b.className = 'px-3.5 py-1.5 rounded-full text-xs font-bold transition ' +
      (state.taskStatusFilter===m ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200');
  });
  if(!list) return;
  if(!kid){ list.innerHTML = '<div class="text-sm text-slate-500">Hãy thêm hồ sơ bé.</div>'; return; }
  const cat = (document.getElementById('task-category-filter')||{}).value||'all';
  const tasks = (state.tasks||[]).filter(function(t){ return t.kidId===kid.id; })
    .filter(function(t){ return state.taskStatusFilter==='all' || (state.taskStatusFilter==='done'?t.done:!t.done); })
    .filter(function(t){ return cat==='all' || t.category===cat; });
  list.innerHTML = tasks.length ? tasks.map(function(t){
    return '<article class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-start justify-between gap-3"><div class="min-w-0">' +
      '<h3 class="font-bold text-sm '+(t.done?'line-through text-slate-400':'text-slate-800')+'">'+t.title+'</h3>' +
      '<p class="text-xs text-slate-500 mt-1">'+(t.category||'Học tập')+(t.subject?' • '+t.subject:'')+' • Hạn: '+(t.due||'Chưa đặt')+'</p>' +
      '<p class="text-xs text-amber-700 font-bold mt-2">'+(t.stars||0)+' ⭐ • '+(t.priority||'Bình thường')+'</p></div>' +
      '<div class="shrink-0">'+(t.done?'<span class="text-xs text-emerald-700 font-bold">Đã xong ✓</span>':'<button onclick="completeTask(\''+t.id+'\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">Xong</button>')+'</div></div></article>';
  }).join('') : '<div class="col-span-full bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">Không có nhiệm vụ trong mục này.</div>';
}
function setActiveKid(id){ if((state.kids||[]).some(function(k){return k.id===id;})){ state.activeKidId = id; renderTasksView(); } }
function setTaskRoleMode(m){ state.taskRoleMode = m; renderTasksView(); }
function setTaskStatusFilter(m){ state.taskStatusFilter = m; renderTasksView(); }
function completeTask(id){
  const t = (state.tasks||[]).filter(function(x){return x.id===id;})[0]; if(!t || t.done) return;
  t.done = true;
  const k = (state.kids||[]).filter(function(x){return x.id===t.kidId;})[0];
  if(k) k.stars = (k.stars||0) + (Number(t.stars)||0);
  syncFamilyDataToCloud(); renderTasksView();
  showToast('Hoàn thành nhiệm vụ! Bé nhận được sao thưởng.');
  const cb = document.getElementById('celebration-banner'); const cs = document.getElementById('celebration-stars');
  if(cb && cs){ cs.textContent = '+'+t.stars; cb.classList.remove('hidden'); setTimeout(function(){ cb.classList.add('hidden'); }, 3000); }
}
function handleAddTaskSubmit(e){
  e.preventDefault();
  const kid = getActiveKid();
  const title = document.getElementById('task-title-input').value.trim();
  if(!kid || !title) return;
  state.tasks.unshift({
    id:'task-'+Date.now(), kidId:kid.id, title:title,
    category:document.getElementById('task-category-input').value||'Học tập',
    subject:document.getElementById('task-subject-input').value||'',
    due:document.getElementById('task-due-input').value||'Hôm nay',
    priority:document.getElementById('task-priority-input').value||'Bình thường',
    stars:Number(document.getElementById('task-stars-input').value)||5, done:false
  });
  e.target.reset(); syncFamilyDataToCloud(); renderTasksView();
  showToast('Đã giao nhiệm vụ cho '+kid.name+'.');
}

// ===== MODAL & ĐỒNG BỘ =====
function openAddKidModal(){ const m = document.getElementById('add-kid-modal'); if(m){ m.classList.remove('hidden'); m.classList.add('flex'); } }
function closeAddKidModal(){ const m = document.getElementById('add-kid-modal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); } }
function handleAddKidSubmit(e){
  e.preventDefault();
  if((state.kids||[]).length>=5){ showToast('Đã đủ 5 hồ sơ bé.'); return; }
  const name = document.getElementById('new-kid-name').value.trim();
  const grade = parseInt(document.getElementById('new-kid-grade').value,10)||3;
  if(!name) return;
  state.kids.push({id:'kid-'+Date.now(), name:name, grade:grade, stars:0});
  closeAddKidModal(); renderTasksView(); showToast('Đã thêm hồ sơ '+name+'.');
}
function openZaloTaskModal(){ const m = document.getElementById('zalo-task-modal'); if(m){ m.classList.remove('hidden'); m.classList.add('flex'); } }
function closeZaloTaskModal(){ const m = document.getElementById('zalo-task-modal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); } }
function parseAndAddTasksFromZalo(){
  const txt = document.getElementById('zalo-task-text').value||'';
  const kid = getActiveKid(); if(!kid){ showToast('Chưa có hồ sơ bé.'); return; }
  const lines = txt.split('\n').map(function(s){ return s.trim(); }).filter(function(s){ return s.length>2; });
  if(!lines.length){ showToast('Không có nội dung để tách.'); return; }
  lines.forEach(function(line){
    let title = line.replace(/^[-•*·\d.)\s]+/,'').trim();
    let cat = 'Học tập'; let subj = '';
    if(/toán/i.test(title)) subj = 'Toán';
    else if(/tiếng anh|english/i.test(title)) subj = 'Tiếng Anh';
    else if(/văn|tiếng việt/i.test(title)) subj = 'Ngữ văn';
    if(/soạn sách|soạn vở/i.test(title)) cat = 'Soạn sách vở';
    else if(/quét nhà|rửa bát|gấp quần|việc nhà/i.test(title)) cat = 'Việc nhà';
    if(title) state.tasks.unshift({
      id:'task-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),
      kidId:kid.id, title:title, category:cat, subject:subj,
      due:'Hôm nay', priority:'Bình thường', stars:5, done:false
    });
  });
  document.getElementById('zalo-task-text').value = '';
  closeZaloTaskModal(); syncFamilyDataToCloud(); renderTasksView();
  showToast('Đã thêm '+lines.length+' nhiệm vụ từ Zalo.');
}
function applyFamilySyncCode(){
  const code = (document.getElementById('task-family-code-input').value||'').trim().toUpperCase();
  if(!code){ showToast('Vui lòng nhập mã gia đình.'); return; }
  state.familySyncCode = code;
  try { localStorage.setItem('htv_family_code', code); localStorage.setItem('htv_sync_data', JSON.stringify({kids:state.kids,tasks:state.tasks,ts:Date.now()})); } catch(e){}
  showToast('Đã đồng bộ mã '+code+'.');
}
function syncFamilyDataToCloud(){
  try { localStorage.setItem('htv_family_code', state.familySyncCode||'GIADINH123'); localStorage.setItem('htv_sync_data', JSON.stringify({kids:state.kids,tasks:state.tasks,ts:Date.now()})); } catch(e){}
}

// ===== AI CHAT (Socratic, không gọi API nếu không có key - trả lời mẫu thông minh) =====
function openAiDrawer(){ const d = document.getElementById('ai-drawer'); if(d) d.classList.remove('hidden'); renderChatMessages(); }
function closeAiDrawer(){ const d = document.getElementById('ai-drawer'); if(d) d.classList.add('hidden'); }
function renderChatMessages(){
  const html = state.chatHistory.map(function(m){
    const isUser = m.role==='user';
    return '<div class="flex '+(isUser?'justify-end':'justify-start')+'"><div class="max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ' +
      (isUser?'bg-indigo-600 text-white':'bg-white border border-slate-200 text-slate-800')+'">' +
      (m.text||'').replace(/\n/g,'<br>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')+'</div></div>';
  }).join('');
  const main = document.getElementById('ai-messages-main'); if(main) main.innerHTML = html;
  const drw = document.getElementById('ai-messages-drawer'); if(drw) drw.innerHTML = html;
  scrollChatToBottom('ai-messages-main'); scrollChatToBottom('ai-messages-drawer');
}
function scrollChatToBottom(id){ const el = document.getElementById(id); if(el) el.scrollTop = el.scrollHeight; }
function handleChatSubmit(e, which){
  e.preventDefault();
  const inputId = which==='drawer' ? 'ai-input-drawer' : 'ai-input-main';
  const inp = document.getElementById(inputId);
  if(!inp) return;
  const txt = inp.value.trim(); if(!txt) return;
  inp.value = '';
  sendMessageToAi(txt);
}
function sendQuickPrompt(txt, isDrawer){ openAiDrawer(); sendMessageToAi(txt); }
function sendMessageToAi(txt){
  state.chatHistory.push({role:'user', text:txt});
  renderChatMessages();
  const lesson = getLessonsFor(state.grade, state.subjectId)[state.lessonIndex];
  const reply = 'Cảm ơn em đã hỏi! 🤔\n\nCâu hỏi: **'+txt+'**\n\nThầy/cô gợi ý em làm theo các bước sau:\n1. Xác định rõ yêu cầu của đề (đã cho gì? cần tìm gì?).\n2. Nhớ lại kiến thức liên quan'+(lesson?' trong bài **'+lesson.title+'**':'')+'.\n3. Thử tự làm từng bước ra nháp.\n4. Nếu vẫn bí, em có thể nói cụ thể chỗ mắc để thầy/cô gợi ý tiếp nhé!\n\n💡 *Thầy/cô không giải hộ bài tập, để em tự tiến bộ mỗi ngày!*';
  setTimeout(function(){
    state.chatHistory.push({role:'model', text:reply});
    renderChatMessages();
  }, 400);
}
function clearChatHistory(){
  state.chatHistory = [{role:'model', text:'Chào em! 👋 Thầy/cô là **Gia sư AI Socratic**.\n\nEm hãy hỏi thầy/cô về kiến thức hoặc xin gợi ý từng bước nhé!'}];
  renderChatMessages();
}

// ===== TOAST =====
function showToast(msg){
  const t = document.getElementById('toast'); const m = document.getElementById('toast-msg');
  if(m) m.textContent = msg;
  if(t){ t.classList.remove('hidden'); t.classList.add('flex'); setTimeout(function(){ t.classList.add('hidden'); t.classList.remove('flex'); }, 2600); }
}
