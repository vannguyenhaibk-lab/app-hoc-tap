// ============================================================
// APP.JS - LOGIC ỨNG DỤNG HỌC TẬP VIỆT
// ============================================================
window.LESSON_DATABASE = window.LESSON_DATABASE || {};

const SUBJECT_META = {
  toan:{name:'Toán',icon:'calculator',bg:'bg-blue-50',text:'text-blue-700',border:'border-blue-200'},
  tiengviet:{name:'Tiếng Việt',icon:'book-type',bg:'bg-rose-50',text:'text-rose-700',border:'border-rose-200'},
  nguvan:{name:'Ngữ văn',icon:'feather',bg:'bg-rose-50',text:'text-rose-700',border:'border-rose-200'},
  tienganh:{name:'Tiếng Anh',icon:'languages',bg:'bg-indigo-50',text:'text-indigo-700',border:'border-indigo-200'},
  tnxh:{name:'Tự nhiên & Xã hội',icon:'trees',bg:'bg-emerald-50',text:'text-emerald-700',border:'border-emerald-200'},
  khoahoc:{name:'Khoa học',icon:'flask-conical',bg:'bg-teal-50',text:'text-teal-700',border:'border-teal-200'},
  khtn:{name:'Khoa học tự nhiên',icon:'atom',bg:'bg-cyan-50',text:'text-cyan-700',border:'border-cyan-200'},
  lsdl:{name:'Lịch sử & Địa lí',icon:'compass',bg:'bg-amber-50',text:'text-amber-700',border:'border-amber-200'},
  vatli:{name:'Vật lí',icon:'zap',bg:'bg-sky-50',text:'text-sky-700',border:'border-sky-200'},
  hoahoc:{name:'Hóa học',icon:'flask-round',bg:'bg-purple-50',text:'text-purple-700',border:'border-purple-200'},
  sinhhoc:{name:'Sinh học',icon:'dna',bg:'bg-green-50',text:'text-green-700',border:'border-green-200'},
  lichsu:{name:'Lịch sử',icon:'landmark',bg:'bg-orange-50',text:'text-orange-700',border:'border-orange-200'},
  diali:{name:'Địa lí',icon:'globe',bg:'bg-emerald-50',text:'text-emerald-700',border:'border-emerald-200'},
  gdcd:{name:'GDCD',icon:'scale',bg:'bg-amber-50',text:'text-amber-700',border:'border-amber-200'},
  gdktpl:{name:'GDKT & PL',icon:'scale',bg:'bg-amber-50',text:'text-amber-700',border:'border-amber-200'},
  tinhoc:{name:'Tin học',icon:'laptop',bg:'bg-slate-100',text:'text-slate-700',border:'border-slate-300'},
  congnghe:{name:'Công nghệ',icon:'wrench',bg:'bg-orange-50',text:'text-orange-700',border:'border-orange-200'},
  daoduc:{name:'Đạo đức',icon:'heart-handshake',bg:'bg-pink-50',text:'text-pink-700',border:'border-pink-200'}
};

function getSubjectsForGrade(grade){
  if(grade<=2) return ['tiengviet','toan','tienganh','tnxh','daoduc'];
  if(grade===3) return ['tiengviet','toan','tienganh','tnxh','tinhoc','congnghe','daoduc'];
  if(grade<=5) return ['tiengviet','toan','tienganh','khoahoc','lsdl','tinhoc','congnghe','daoduc'];
  if(grade<=9) return ['toan','nguvan','tienganh','khtn','lsdl','tinhoc','congnghe','gdcd'];
  return ['toan','nguvan','tienganh','vatli','hoahoc','sinhhoc','lichsu','diali','gdktpl','tinhoc','congnghe'];
}
function getLevelForGrade(grade){
  if(grade<=5) return {id:'tieuhoc',name:'Tiểu học'};
  if(grade<=9) return {id:'thcs',name:'THCS'};
  return {id:'thpt',name:'THPT'};
}
function getLessonsFor(grade,subjectId){
  const key = grade+'_'+subjectId;
  if(window.LESSON_DATABASE[key] && window.LESSON_DATABASE[key].length) return window.LESSON_DATABASE[key];
  const subj = SUBJECT_META[subjectId] || {name:subjectId};
  return [{
    id:key+'-1',
    title:'Chủ đề trọng tâm: Khái niệm cốt lõi môn '+subj.name+' (Lớp '+grade+')',
    duration:'15 phút',
    summary:[
      'Tổng quan kiến thức nền tảng của môn '+subj.name+' lớp '+grade+' theo chương trình GDPT 2018.',
      'Nắm vững định nghĩa, quy tắc trọng tâm và mối liên hệ với các bài học tiếp theo.',
      'Biết vận dụng kiến thức vào tình huống thực tế và bài tập tự luyện.'
    ],
    remember:'Hãy đặt câu hỏi cho Gia sư AI nếu em muốn tìm hiểu sâu hơn về môn '+subj.name+' lớp '+grade+'!',
    example:{
      label:'Ví dụ',
      problem:'Phương pháp học tập hiệu quả nhất cho môn '+subj.name+' lớp '+grade+' là gì?',
      solution:[
        'Nắm chắc tóm tắt cốt lõi của môn '+subj.name+'.',
        'Tự luyện bài tập và hỏi gợi ý khi gặp khó.',
        'Không học thuộc lòng máy móc mà cần hiểu bản chất.'
      ],
      conclusion:'Học hiểu bản chất + luyện tập chủ động là phương pháp hiệu quả nhất.'
    },
    practice:{
      type:'mcq',
      question:'Phương pháp học tập hiệu quả nhất cho môn '+subj.name+' lớp '+grade+' là gì?',
      options:[
        'A. Học thuộc lòng máy móc',
        'B. Nắm chắc tóm tắt, tự luyện và hỏi gợi ý khi gặp khó',
        'C. Chỉ xem đáp án sẵn',
        'D. Bỏ qua kiến thức nền tảng'
      ],
      answerIndex:1,
      explanation:'Hiểu bản chất, thực hành chủ động và tự tư duy qua gợi ý giúp em ghi nhớ lâu và vận dụng tốt nhất.'
    }
  }];
}

const ADVANCED_BANK = [
  {id:'adv-l3-1',levels:['tieuhoc'],gradeRange:'Lớp 3',subject:'Toán',category:'HSG cấp Trường',
   title:'Tìm số bị chia trong phép chia có dư',
   problem:'Trong một phép chia có dư với số chia là 7, thương là 36 và số dư lớn nhất có thể. Tìm số bị chia.',
   steps:['Số dư luôn nhỏ hơn số chia → số dư lớn nhất là 7-1=6.','Công thức: Số bị chia = Thương × Số chia + Số dư.','Tính: 36 × 7 + 6 = 252 + 6 = 258.'],
   answer:'Số bị chia là 258.'},
  {id:'adv-l6-1',levels:['thcs'],gradeRange:'Lớp 6',subject:'Toán',category:'HSG cấp Trường',
   title:'Chứng minh chia hết với lũy thừa',
   problem:'Chứng minh A = 5 + 5² + 5³ + ... + 5⁶ chia hết cho 6.',
   steps:['Nhóm cặp: A = (5+5²)+(5³+5⁴)+(5⁵+5⁶).','Đặt nhân tử chung: A = 5(1+5)+5³(1+5)+5⁵(1+5) = 6(5+5³+5⁵).','Vì có thừa số 6 nên A chia hết cho 6.'],
   answer:'A chia hết cho 6 (đpcm).'},
  {id:'adv-l6-2',levels:['thcs'],gradeRange:'Lớp 6',subject:'KHTN',category:'HSG cấp Thành phố/Tỉnh',
   title:'Thể tích vật rắn không thấm nước',
   problem:'Bình chia độ chứa 60 cm³ nước. Thả 3 viên bi giống nhau chìm hoàn toàn, mực nước dâng lên 75 cm³. Tính thể tích mỗi viên bi.',
   steps:['Thể tích 3 viên bi = phần nước dâng: 75-60 = 15 cm³.','Thể tích 1 viên bi = 15 : 3 = 5 cm³.'],
   answer:'5 cm³.'}
];

const state = {
  activeTab:'learn', grade:3, subjectId:'toan', lessonIndex:0,
  selectedMcqOption:null, mcqSubmitted:false, isAiLoading:false,
  chatHistory:[{role:'model',text:'Chào em! 👋 Thầy/cô là **Gia sư AI Socratic**.\n\nEm có thể hỏi thầy/cô về kiến thức, ví dụ thực tế hoặc **xin gợi ý từng bước** để tự giải bài tập nhé!'}],
  familySyncCode:'GIADINH123',
  kids:[
    {id:'kid-1',name:'Bé Na',grade:3,stars:15},
    {id:'kid-2',name:'Anh Bi',grade:6,stars:20}
  ],
  activeKidId:'kid-1',
  taskRoleMode:'kid',
  taskStatusFilter:'pending',
  tasks:[
    {id:'task-demo-1',kidId:'kid-1',title:'Làm bài tập SGK Toán trang 25',category:'Học tập',subject:'Toán',due:'Hôm nay 20:00',priority:'Cao',stars:10,done:false},
    {id:'task-demo-2',kidId:'kid-1',title:'Soạn sách vở cho ngày mai',category:'Soạn sách vở',subject:'',due:'Hôm nay 21:00',priority:'Bình thường',stars:5,done:false},
    {id:'task-demo-3',kidId:'kid-2',title:'Ôn 5 từ mới Tiếng Anh Unit 3',category:'Học tập',subject:'Tiếng Anh',due:'Ngày mai',priority:'Bình thường',stars:5,done:false}
  ]
};

function escapeHtml(str){
  return String(str || '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function typesetMath(){
  if(window.MathJax && typeof window.MathJax.typesetPromise === 'function'){
    window.MathJax.typesetPromise().catch(function(){});
  }
}

// ===== RENDER VÍ DỤ CHUẨN SGK =====
function renderTextbookExample(example){
  if(!example) return '';
  if(typeof example === 'string') return '<div class="textbook-example">'+example+'</div>';
  const label = example.label || 'Ví dụ';
  const problem = example.problem || '';
  const solution = Array.isArray(example.solution) ? example.solution : [];
  const conclusion = example.conclusion || '';
  const note = example.note || '';
  const remark = example.remark || '';
  let html = '<div class="textbook-example">';
  html += '<div class="ex-label">'+label+'</div>';
  if(problem) html += '<div class="ex-problem">'+problem+'</div>';
  if(solution.length){
    html += '<div class="ex-solution"><p><strong>Bài giải:</strong></p>';
    solution.forEach(function(s){ html += '<p>'+s+'</p>'; });
    html += '</div>';
  }
  if(conclusion) html += '<div class="ex-conclusion">'+conclusion+'</div>';
  if(note) html += '<div class="ex-note"><strong>Chú ý:</strong> '+note+'</div>';
  if(remark) html += '<div class="ex-remark"><strong>Nhận xét:</strong> '+remark+'</div>';
  html += '</div>';
  return html;
}

// ===== KHỞI ĐỘNG & ĐIỀU HƯỚNG =====
function loadSyncedFamilyData(){
  try{
    const code = localStorage.getItem('htv_family_code');
    if(code){
      state.familySyncCode = code;
      const inp = document.getElementById('task-family-code-input');
      if(inp) inp.value = code;
    }
    const raw = localStorage.getItem('htv_sync_data');
    if(!raw) return;
    const parsed = JSON.parse(raw);
    if(Array.isArray(parsed.kids) && parsed.kids.length){
      state.kids = parsed.kids.slice(0,5);
      if(!state.kids.some(function(k){ return k.id===state.activeKidId; })){
        state.activeKidId = state.kids[0].id;
      }
    }
    if(Array.isArray(parsed.tasks)) state.tasks = parsed.tasks;
  }catch(e){}
}

function initApp(){
  loadSyncedFamilyData();
  renderLevelAndGrades();
  renderSubjects();
  renderLessons();
  renderAdvancedView();
  renderTasksView();
  renderChatMessages();
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  typesetMath();
}

function switchTab(tab){
  state.activeTab = tab;
  ['learn','advanced','tasks','ai'].forEach(function(t){
    const viewEl = document.getElementById('view-'+t);
    if(viewEl) viewEl.classList.toggle('hidden', t!==tab);
    const btn = document.getElementById('nav-'+t);
    const mbtn = document.getElementById('mnav-'+t);
    if(t===tab){
      if(btn) btn.className = 'nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 bg-white text-blue-700 shadow-sm';
      if(mbtn) mbtn.className = 'mnav-btn flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-blue-700 font-bold';
    } else {
      if(btn) btn.className = 'nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 text-slate-600';
      if(mbtn) mbtn.className = 'mnav-btn flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-500 font-medium';
    }
  });
  if(tab==='ai') scrollChatToBottom('ai-messages-main');
  if(tab==='tasks') renderTasksView();
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  typesetMath();
}

function selectLevel(lvl){
  if(lvl==='tieuhoc' && state.grade>5) state.grade = 3;
  if(lvl==='thcs' && (state.grade<6 || state.grade>9)) state.grade = 6;
  if(lvl==='thpt' && state.grade<10) state.grade = 10;
  onGradeChanged();
  ensureGradeLoaded(state.grade);
}
function selectGrade(g){
  state.grade = g;
  onGradeChanged();
  ensureGradeLoaded(g);
}
function onGradeChanged(){
  const valid = getSubjectsForGrade(state.grade);
  if(valid.indexOf(state.subjectId)===-1) state.subjectId = valid[0];
  state.lessonIndex = 0; state.selectedMcqOption = null; state.mcqSubmitted = false;
  renderLevelAndGrades(); renderSubjects(); renderLessons(); renderAdvancedView();
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
}

function renderLevelAndGrades(){
  const lvl = getLevelForGrade(state.grade);
  const badge = document.getElementById('current-grade-badge');
  if(badge) badge.textContent = 'Lớp '+state.grade+' • '+lvl.name;
  ['tieuhoc','thcs','thpt'].forEach(function(id){
    const el = document.getElementById('lvl-'+id);
    if(!el) return;
    el.className = 'lvl-btn px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ' +
      (id===lvl.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200');
  });
  const c = document.getElementById('grade-selector');
  if(!c) return;
  const grades = lvl.id==='tieuhoc' ? [1,2,3,4,5] : lvl.id==='thcs' ? [6,7,8,9] : [10,11,12];
  c.innerHTML = grades.map(function(g){
    return '<button onclick="selectGrade('+g+')" class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ' +
      (g===state.grade ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200') +
      '">Lớp '+g+'</button>';
  }).join('');
}

function renderSubjects(){
  const subjects = getSubjectsForGrade(state.grade);
  const countEl = document.getElementById('subject-count');
  const grid = document.getElementById('subject-grid');
  if(countEl) countEl.textContent = subjects.length;
  if(!grid) return;
  if(subjects.indexOf(state.subjectId)===-1) state.subjectId = subjects[0];
  grid.innerHTML = subjects.map(function(id){
    const m = SUBJECT_META[id]; if(!m) return '';
    const active = id===state.subjectId;
    return '<button type="button" onclick="selectSubject(\''+id+'\')" class="p-3 rounded-2xl border text-left transition flex items-center gap-3 ' +
      (active ? m.bg+' '+m.border+' ring-2 ring-blue-500/20 shadow-sm' : 'bg-white border-slate-200') +
      '"><div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ' +
      (active ? 'bg-white shadow-sm '+m.text : m.bg+' '+m.text) +
      '"><i data-lucide="'+m.icon+'" class="w-5 h-5"></i></div><div class="min-w-0"><div class="font-bold text-sm truncate ' +
      (active ? m.text : 'text-slate-800')+'">'+m.name+'</div><div class="text-[11px] text-slate-500">Lớp '+
      state.grade+'</div></div></button>';
  }).join('');
  if(window.lucide && window.lucide.createIcons) window.lucide.createIcons();
}
function selectSubject(id){
  if(getSubjectsForGrade(state.grade).indexOf(id)===-1) return;
  state.subjectId = id; state.lessonIndex = 0; state.selectedMcqOption = null; state.mcqSubmitted = false;
  renderSubjects(); renderLessons();
}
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
  typesetMath();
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
  typesetMath();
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
    res.innerHTML = '<p class="text-xs text-slate-500 py-2">Không tìm thấy bài học khớp với "<strong>'+escapeHtml(q)+'</strong>". Bé thử hỏi Gia sư AI nhé!</p>';
    return;
  }
  res.innerHTML = matches.slice(0,8).map(function(m){
    return '<button onclick="jumpToLesson('+m.g+',\''+m.sid+'\','+m.idx+')" class="w-full text-left p-2.5 rounded-xl hover:bg-blue-50 border border-slate-100 flex items-start justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold text-slate-900 truncate">'+escapeHtml(m.title)+'</div><div class="text-[11px] text-slate-500 truncate mt-0.5">'+escapeHtml(m.snippet)+'</div></div><span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Lớp '+m.g+' • '+escapeHtml(m.sname)+'</span></button>';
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
  typesetMath();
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
      (act ? 'bg-teal-50 border-teal-400 text-teal-800' : 'bg-white border-slate-200 text-slate-600')+'">'+escapeHtml(k.name)+' <span class="text-xs opacity-70">Lớp '+k.grade+'</span></button>';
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
      '<h3 class="font-bold text-sm '+(t.done?'line-through text-slate-400':'text-slate-800')+'">'+escapeHtml(t.title)+'</h3>' +
      '<p class="text-xs text-slate-500 mt-1">'+escapeHtml(t.category||'Học tập')+(t.subject?' • '+escapeHtml(t.subject):'')+' • Hạn: '+escapeHtml(t.due||'Chưa đặt')+'</p>' +
      '<p class="text-xs text-amber-700 font-bold mt-2">'+(t.stars||0)+' ⭐ • '+escapeHtml(t.priority||'Bình thường')+'</p></div>' +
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
  const newKid = {id:'kid-'+Date.now(), name:name, grade:grade, stars:0};
  state.kids.push(newKid);
  state.activeKidId = newKid.id;
  e.target.reset();
  syncFamilyDataToCloud();
  closeAddKidModal(); renderTasksView(); showToast('Đã thêm hồ sơ '+name+'.');
}
function openZaloTaskModal(){ const m = document.getElementById('zalo-task-modal'); if(m){ m.classList.remove('hidden'); m.classList.add('flex'); } }
function closeZaloTaskModal(){ const m = document.getElementById('zalo-task-modal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); } }
function parseAndAddTasksFromZalo(){
  const txt = document.getElementById('zalo-task-text').value||'';
  const kid = getActiveKid(); if(!kid){ showToast('Chưa có hồ sơ bé.'); return; }
  const lines = txt.split('\n').map(function(s){ return s.trim(); }).filter(function(s){ return s.length>2; });
  if(!lines.length){ showToast('Không có nội dung để tách.'); return; }
  let added = 0;
  lines.forEach(function(line){
    const title = line.replace(/^[-•*·\d.)\s]+/,'').trim();
    let cat = 'Học tập'; let subj = '';
    if(/toán/i.test(title)) subj = 'Toán';
    else if(/tiếng anh|english/i.test(title)) subj = 'Tiếng Anh';
    else if(/văn|tiếng việt/i.test(title)) subj = 'Ngữ văn';
    if(/soạn sách|soạn vở/i.test(title)) cat = 'Soạn sách vở';
    else if(/quét nhà|rửa bát|gấp quần|việc nhà/i.test(title)) cat = 'Việc nhà';
    if(title){
      state.tasks.unshift({
        id:'task-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),
        kidId:kid.id, title:title, category:cat, subject:subj,
        due:'Hôm nay', priority:'Bình thường', stars:5, done:false
      });
      added++;
    }
  });
  document.getElementById('zalo-task-text').value = '';
  closeZaloTaskModal(); syncFamilyDataToCloud(); renderTasksView();
  showToast('Đã thêm '+added+' nhiệm vụ từ Zalo.');
}
function applyFamilySyncCode(){
  const code = (document.getElementById('task-family-code-input').value||'').trim().toUpperCase();
  if(!code){ showToast('Vui lòng nhập mã gia đình.'); return; }
  state.familySyncCode = code;
  syncFamilyDataToCloud();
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
      escapeHtml(m.text||'').replace(/\n/g,'<br>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')+'</div></div>';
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
function sendQuickPrompt(txt){ openAiDrawer(); sendMessageToAi(txt); }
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

// ===== LOADER DỮ LIỆU THEO LỚP =====
function loadScriptOptional(src){
  return new Promise(function(resolve){
    if(document.querySelector('script[data-dynamic-src="'+src+'"]')){
      resolve(true);
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.setAttribute('data-dynamic-src', src);
    s.onload = function(){ resolve(true); };
    s.onerror = function(){ resolve(false); };
    document.body.appendChild(s);
  });
}

async function loadGradeDataFiles(grades){
  const list = Array.isArray(grades) ? grades : [1,2,3,4,5,6,7,8,9,10,11,12];
  for(let i = 0; i < list.length; i++){
    await loadScriptOptional('data-lop'+list[i]+'.js');
  }
}

async function ensureGradeLoaded(grade){
  const targetGrade = grade;
  const ok = await loadScriptOptional('data-lop'+targetGrade+'.js');
  if(ok && state.grade === targetGrade){
    const valid = getSubjectsForGrade(targetGrade);
    if(valid.indexOf(state.subjectId) === -1) state.subjectId = valid[0];
    renderSubjects();
    renderLessons();
    typesetMath();
  }
  return ok;
}
