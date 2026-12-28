// ============================================================
// APP.JS - LOGIC ỨNG DỤNG HỌC TẬP VIỆT
// ============================================================

const SUBJECT_META = {
    toan: { name: 'Toán', icon: 'calculator', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    tiengviet: { name: 'Tiếng Việt', icon: 'book-type', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
    nguvan: { name: 'Ngữ văn', icon: 'feather', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
    tienganh: { name: 'Tiếng Anh', icon: 'languages', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
    tnxh: { name: 'Tự nhiên & Xã hội', icon: 'trees', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    khoahoc: { name: 'Khoa học', icon: 'flask-conical', bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
    khtn: { name: 'Khoa học tự nhiên', icon: 'atom', bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
    lsdl: { name: 'Lịch sử & Địa lí', icon: 'compass', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    vatli: { name: 'Vật lí', icon: 'zap', bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
    hoahoc: { name: 'Hóa học', icon: 'flask-round', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    sinhhoc: { name: 'Sinh học', icon: 'dna', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    lichsu: { name: 'Lịch sử', icon: 'landmark', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
    diali: { name: 'Địa lí', icon: 'globe', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    gdcd: { name: 'GDCD', icon: 'scale', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    gdktpl: { name: 'GDKT & PL', icon: 'scale', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    tinhoc: { name: 'Tin học', icon: 'laptop', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' },
    congnghe: { name: 'Công nghệ', icon: 'wrench', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
    daoduc: { name: 'Đạo đức', icon: 'heart-handshake', bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' }
};

window.LESSON_DATABASE = window.LESSON_DATABASE || {};

function getSubjectsForGrade(grade) {
    if (grade >= 1 && grade <= 2) return ['tiengviet', 'toan', 'tienganh', 'tnxh', 'daoduc'];
    if (grade === 3) return ['tiengviet', 'toan', 'tienganh', 'tnxh', 'tinhoc', 'congnghe', 'daoduc'];
    if (grade === 4 || grade === 5) return ['tiengviet', 'toan', 'tienganh', 'khoahoc', 'lsdl', 'tinhoc', 'congnghe', 'daoduc'];
    if (grade >= 6 && grade <= 9) return ['toan', 'nguvan', 'tienganh', 'khtn', 'lsdl', 'tinhoc', 'congnghe', 'gdcd'];
    return ['toan', 'nguvan', 'tienganh', 'vatli', 'hoahoc', 'sinhhoc', 'lichsu', 'diali', 'gdktpl', 'tinhoc', 'congnghe'];
}

function getLevelForGrade(grade) {
    if (grade <= 5) return { id: 'tieuhoc', name: 'Tiểu học' };
    if (grade <= 9) return { id: 'thcs', name: 'THCS' };
    return { id: 'thpt', name: 'THPT' };
}

function getLessonsFor(grade, subjectId) {
    const key = `${grade}_${subjectId}`;
    if (window.LESSON_DATABASE[key] && window.LESSON_DATABASE[key].length) return window.LESSON_DATABASE[key];
    const subj = SUBJECT_META[subjectId] || { name: subjectId };
    return [{
        id: `${key}-1`,
        title: `Chủ đề trọng tâm 1: Khái niệm cốt lõi môn ${subj.name} (Lớp ${grade})`,
        duration: "15 phút",
        summary: [
            `Tổng quan kiến thức nền tảng của môn ${subj.name} lớp ${grade} theo chương trình GDPT mới của Bộ GD&ĐT.`,
            `Nắm vững các định nghĩa, quy tắc trọng tâm và mối liên hệ với các bài học tiếp theo.`,
            `Biết cách vận dụng kiến thức cơ bản để giải quyết tình huống thực tế và bài tập tự luyện.`
        ],
        remember: `Ghi nhớ: Hãy đặt câu hỏi cho Gia sư AI nếu em muốn tìm hiểu sâu hơn về một khái niệm cụ thể của môn ${subj.name} lớp ${grade}!`,
        example: {
            label: "Ví dụ",
            problem: `Phương pháp học tập hiệu quả nhất cho môn ${subj.name} lớp ${grade} là gì?`,
            solution: [
                `Nắm chắc tóm tắt cốt lõi của môn ${subj.name}.`,
                `Tự luyện bài tập và hỏi gợi ý khi gặp khó.`,
                `Không học thuộc lòng máy móc mà cần hiểu bản chất.`
            ],
            conclusion: `Học hiểu bản chất + luyện tập chủ động là phương pháp hiệu quả nhất.`
        },
        practice: {
            type: "mcq",
            question: `Phương pháp học tập hiệu quả nhất cho môn ${subj.name} lớp ${grade} là gì?`,
            options: [
                "A. Học thuộc lòng máy móc không cần hiểu bản chất",
                "B. Nắm chắc tóm tắt cốt lõi, tự luyện bài tập và hỏi gợi ý khi gặp khó",
                "C. Chỉ xem đáp án sẵn mà không tự làm bài",
                "D. Bỏ qua phần kiến thức nền tảng"
            ],
            answerIndex: 1,
            explanation: "Hiểu bản chất kiến thức, thực hành chủ động và tự tư duy qua gợi ý giúp em ghi nhớ lâu và vận dụng tốt nhất."
        }
    }];
}

const ADVANCED_BANK = [
    {
        id: "adv-l3-1", levels: ['tieuhoc'], gradeRange: "Lớp 3", subject: "Toán", category: "HSG cấp Trường",
        title: "Tìm số bị chia trong phép chia có dư (HSG Lớp 3)",
        problem: "Trong một phép chia có dư với số chia là 7, thương là 36 và số dư là số dư lớn nhất có thể. Tìm số bị chia.",
        steps: ["Số dư luôn nhỏ hơn số chia. Vì số chia là 7 nên số dư lớn nhất có thể là 7 - 1 = 6.", "Áp dụng công thức: Số bị chia = Thương × Số chia + Số dư.", "Tính: 36 × 7 + 6 = 252 + 6 = 258."],
        answer: "Số bị chia là 258."
    },
    {
        id: "adv-l3-2", levels: ['tieuhoc'], gradeRange: "Lớp 3", subject: "Tiếng Việt", category: "HSG cấp Thành phố/Tỉnh",
        title: "Viết đoạn văn ngắn tả cảnh bình minh trên quê hương",
        problem: "Viết 4–5 câu tả cảnh bình minh trên cánh đồng quê em, có sử dụng ít nhất 1 hình ảnh so sánh.",
        steps: ["Câu mở đoạn: Giới thiệu thời điểm và khung cảnh chung.", "Câu phát triển: Tả ánh nắng, bầu trời, cây cối; lồng ghép từ so sánh như 'như', 'tựa'.", "Câu kết: Nêu cảm xúc yêu mến quê hương."],
        answer: "Gợi ý: Ông mặt trời nhô lên đỏ ửng như quả cầu lửa. Sương sớm long lanh trên ngọn lúa. Gió nhẹ thổi làm sóng lúa rì rào. Em rất yêu buổi sáng thanh bình ở quê mình."
    },
    {
        id: "adv-l3-3", levels: ['tieuhoc'], gradeRange: "Lớp 3", subject: "Tiếng Anh", category: "HSG cấp Trường",
        title: "Odd one out & Sentence completion (Olympic Lớp 3)",
        problem: "Choose the odd one out: (1) ruler, eraser, sunny, notebook. (2) Complete: 'My brother _____ (play) football every Sunday.'",
        steps: ["Phần (1): ruler, eraser, notebook là đồ dùng học tập; sunny là thời tiết.", "Phần (2): 'every Sunday' là dấu hiệu thì hiện tại đơn; 'My brother' là ngôi thứ 3 số ít nên thêm -s."],
        answer: "(1) sunny ; (2) plays."
    },
    {
        id: "adv-l6-1", levels: ['thcs'], gradeRange: "Lớp 6", subject: "Toán", category: "HSG cấp Trường",
        title: "Chứng minh tính chia hết với lũy thừa (HSG Lớp 6)",
        problem: "Chứng minh rằng A = 5 + 5² + 5³ + ... + 5⁶ chia hết cho 6.",
        steps: ["Nhóm từng cặp 2 số hạng liên tiếp: A = (5 + 5²) + (5³ + 5⁴) + (5⁵ + 5⁶).", "Đặt nhân tử chung: A = 5(1 + 5) + 5³(1 + 5) + 5⁵(1 + 5) = 6(5 + 5³ + 5⁵).", "Vì có thừa số 6 nên A chia hết cho 6."],
        answer: "A chia hết cho 6 (đpcm)."
    },
    {
        id: "adv-l6-2", levels: ['thcs'], gradeRange: "Lớp 6", subject: "KHTN", category: "HSG cấp Thành phố/Tỉnh",
        title: "Xác định thể tích vật rắn không thấm nước bằng bình chia độ",
        problem: "Một bình chia độ chứa 60 cm³ nước. Khi thả chìm hoàn toàn 3 viên bi giống nhau vào bình, mực nước dâng lên tới 75 cm³. Tính thể tích mỗi viên bi.",
        steps: ["Thể tích 3 viên bi bằng phần nước dâng lên: V₃ = 75 - 60 = 15 (cm³).", "Thể tích 1 viên bi: V₁ = 15 : 3 = 5 (cm³)."],
        answer: "5 cm³."
    }
];

const state = {
    activeTab: 'learn',
    grade: 3,
    subjectId: 'toan',
    lessonIndex: 0,
    selectedMcqOption: null,
    mcqSubmitted: false,
    chatHistory: [
        { role: 'model', text: 'Chào em! 👋 Thầy/cô là **Gia sư AI Socratic**.\n\nEm đang học đến phần nào rồi? Em có thể hỏi thầy/cô về kiến thức mở rộng, ví dụ thực tế hoặc **xin gợi ý từng bước** để tự giải bài tập nhé! (Thầy/cô sẽ không giải hộ đâu, để em tự thông minh hơn mỗi ngày!)' }
    ],
    isAiLoading: false,
    familySyncCode: 'GIADINH123',
    kids: [
        { id: 'kid-1', name: 'Bé Na', grade: 3, stars: 15 },
        { id: 'kid-2', name: 'Anh Bi', grade: 6, stars: 20 }
    ],
    activeKidId: 'kid-1',
    taskRoleMode: 'kid',
    taskStatusFilter: 'pending',
    tasks: [
        { id: 'task-demo-1', kidId: 'kid-1', title: 'Làm bài tập Phân số thập phân trang 25 SGK', category: 'Học tập', subject: 'Toán', due: 'Hôm nay 20:00', priority: 'Cao', stars: 10, done: false },
        { id: 'task-demo-2', kidId: 'kid-1', title: 'Soạn sách vở và đồng phục cho ngày mai', category: 'Soạn sách vở', subject: '', due: 'Hôm nay 21:00', priority: 'Bình thường', stars: 5, done: false },
        { id: 'task-demo-3', kidId: 'kid-2', title: 'Ôn lại 5 từ mới Tiếng Anh Unit 3', category: 'Học tập', subject: 'Tiếng Anh', due: 'Ngày mai', priority: 'Bình thường', stars: 5, done: false }
    ]
};

// ============================================================
// RENDER VÍ DỤ CHUẨN SGK
// ============================================================
function renderTextbookExample(example) {
    if (!example) return '';
    if (typeof example === 'string') {
        return `<div class="textbook-example">${example}</div>`;
    }
    const label = example.label || 'Ví dụ';
    const problem = example.problem || '';
    const solution = Array.isArray(example.solution) ? example.solution : [];
    const conclusion = example.conclusion || '';
    const note = example.note || '';
    const remark = example.remark || '';
    return `
        <div class="textbook-example">
            <div class="ex-label">${label}</div>
            ${problem ? `<div class="ex-problem">${problem}</div>` : ''}
            ${solution.length ? `
                <div class="ex-solution">
                    <p><strong>Bài giải:</strong></p>
                    ${solution.map(step => `<p>${step}</p>`).join('')}
                </div>
            ` : ''}
            ${conclusion ? `<div class="ex-conclusion">${conclusion}</div>` : ''}
            ${note ? `<div class="ex-note"><strong>Chú ý:</strong> ${note}</div>` : ''}
            ${remark ? `<div class="ex-remark"><strong>Nhận xét:</strong> ${remark}</div>` : ''}
        </div>
    `;
}

// ============================================================
// ĐIỀU HƯỚNG & RENDER
// ============================================================
function initApp() {
    renderLevelAndGrades();
    renderSubjects();
    renderLessons();
    renderAdvancedView();
    renderTasksView();
    renderChatMessages();
    window.lucide?.createIcons?.();
}

function switchTab(tab) {
    state.activeTab = tab;
    ['learn', 'advanced', 'tasks', 'ai'].forEach(t => {
        const viewEl = document.getElementById(`view-${t}`);
        if (viewEl) viewEl.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`nav-${t}`);
        const mbtn = document.getElementById(`mnav-${t}`);
        if (t === tab) {
            if (btn) btn.className = "nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 bg-white text-blue-700 shadow-sm";
            if (mbtn) mbtn.className = "mnav-btn flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-blue-700 font-bold";
        } else {
            if (btn) btn.className = "nav-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 text-slate-600 hover:text-slate-900";
            if (mbtn) mbtn.className = "mnav-btn flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-500 font-medium";
        }
    });
    if (tab === 'ai') scrollChatToBottom('ai-messages-main');
    if (tab === 'tasks') renderTasksView();
    window.lucide?.createIcons?.();
}

function selectLevel(lvlId) {
    if (lvlId === 'tieuhoc' && state.grade > 5) state.grade = 3;
    if (lvlId === 'thcs' && (state.grade < 6 || state.grade > 9)) state.grade = 6;
    if (lvlId === 'thpt' && state.grade < 10) state.grade = 10;
    onGradeChanged();
}

function selectGrade(g) {
    state.grade = g;
    onGradeChanged();
}

function onGradeChanged() {
    const validSubjects = getSubjectsForGrade(state.grade);
    if (!validSubjects.includes(state.subjectId)) state.subjectId = validSubjects[0];
    state.lessonIndex = 0;
    state.selectedMcqOption = null;
    state.mcqSubmitted = false;
    renderLevelAndGrades();
    renderSubjects();
    renderLessons();
    renderAdvancedView();
    window.lucide?.createIcons?.();
}

function renderLevelAndGrades() {
    const lvl = getLevelForGrade(state.grade);
    const badge = document.getElementById('current-grade-badge');
    if (badge) badge.textContent = `Lớp ${state.grade} • ${lvl.name}`;

    ['tieuhoc', 'thcs', 'thpt'].forEach(id => {
        const el = document.getElementById(`lvl-${id}`);
        if (!el) return;
        if (id === lvl.id) {
            el.className = "lvl-btn px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap bg-blue-600 text-white shadow-sm";
        } else {
            el.className = "lvl-btn px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap bg-white text-slate-600 border border-slate-200 hover:bg-slate-100";
        }
    });

    const container = document.getElementById('grade-selector');
    if (!container) return;
    let grades = [];
    if (lvl.id === 'tieuhoc') grades = [1, 2, 3, 4, 5];
    if (lvl.id === 'thcs') grades = [6, 7, 8, 9];
    if (lvl.id === 'thpt') grades = [10, 11, 12];

    container.innerHTML = grades.map(g => {
        const active = g === state.grade;
        return `<button onclick="selectGrade(${g})" class="px-3.5 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
            active ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
        }">Lớp ${g}</button>`;
    }).join('');
}

function renderSubjects() {
    const subjects = getSubjectsForGrade(state.grade);
    const countEl = document.getElementById('subject-count');
    const grid = document.getElementById('subject-grid');
    if (countEl) countEl.textContent = subjects.length;
    if (!grid) return;
    if (!subjects.includes(state.subjectId)) state.subjectId = subjects[0];

    grid.innerHTML = subjects.map(id => {
        const meta = SUBJECT_META[id];
        if (!meta) return '';
        const active = id === state.subjectId;
        return `
            <button type="button" onclick="selectSubject('${id}')" class="p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                active ? `${meta.bg} ${meta.border} ring-2 ring-blue-500/20 shadow-sm` : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
            }">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white shadow-sm ' + meta.text : meta.bg + ' ' + meta.text}">
                    <i data-lucide="${meta.icon}" class="w-5 h-5"></i>
                </div>
                <div class="min-w-0">
                    <div class="font-bold text-sm truncate ${active ? meta.text : 'text-slate-800'}">${meta.name}</div>
                    <div class="text-[11px] text-slate-500">Lớp ${state.grade}</div>
                </div>
            </button>`;
    }).join('');
    window.lucide?.createIcons?.();
}

function selectSubject(subjectId) {
    const validSubjects = getSubjectsForGrade(state.grade);
    if (!validSubjects.includes(subjectId)) return;
    state.subjectId = subjectId;
    state.lessonIndex = 0;
    state.selectedMcqOption = null;
    state.mcqSubmitted = false;
    renderSubjects();
    renderLessons();
}

function renderLessons() {
    const lessons = getLessonsFor(state.grade, state.subjectId) || [];
    const list = document.getElementById('lesson-list');
    const badge = document.getElementById('topics-badge');
    const header = document.getElementById('topics-header');
    const subheader = document.getElementById('topics-subheader');
    const meta = SUBJECT_META[state.subjectId] || { name: state.subjectId };

    if (badge) badge.textContent = `${lessons.length} bài`;
    if (header) header.textContent = `Danh sách bài học • ${meta.name}`;
    if (subheader) subheader.textContent = `Lớp ${state.grade} – chọn bài để xem nội dung và luyện tập`;
    if (!list) return;

    if (!lessons.length) {
        list.innerHTML = '<div class="p-4 text-sm text-slate-500">Chưa có bài học cho môn này.</div>';
        return;
    }

    state.lessonIndex = Math.max(0, Math.min(state.lessonIndex || 0, lessons.length - 1));
    list.innerHTML = lessons.map((lesson, idx) => `
        <button type="button" onclick="selectLesson(${idx})" class="w-full text-left p-4 transition ${idx === state.lessonIndex ? 'bg-blue-50 border-l-4 border-blue-600' : 'hover:bg-slate-50 border-l-4 border-transparent'}">
            <div class="flex items-start gap-3">
                <span class="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${idx === state.lessonIndex ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}">${idx + 1}</span>
                <span class="min-w-0 flex-1">
                    <span class="block text-sm font-bold ${idx === state.lessonIndex ? 'text-blue-800' : 'text-slate-800'}">${lesson.title || `Bài ${idx + 1}`}</span>
                    <span class="block text-xs text-slate-500 mt-1">${lesson.duration || '15 phút'}</span>
                </span>
            </div>
        </button>`).join('');

    renderActiveLessonDetail(lessons[state.lessonIndex], meta);
    window.lucide?.createIcons?.();
}

function selectLesson(idx) {
    state.lessonIndex = idx;
    state.selectedMcqOption = null;
    state.mcqSubmitted = false;
    renderLessons();
    window.lucide?.createIcons?.();
}

function renderActiveLessonDetail(lesson, subj) {
    const detailCard = document.getElementById('lesson-detail-card');
    if (!detailCard) return;
    detailCard.innerHTML = `
        <div class="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="text-xs font-bold px-2.5 py-1 rounded-full ${subj.bg || 'bg-blue-50'} ${subj.text || 'text-blue-700'}">${subj.name} • Lớp ${state.grade}</span>
                <span class="text-xs text-slate-500 flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i> ${lesson.duration}</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">${lesson.title}</h2>
        </div>
        <div class="p-5 sm:p-6 space-y-5">
            <div>
                <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <i data-lucide="bookmark-check" class="w-4 h-4 text-blue-600"></i>
                    Tóm tắt kiến thức cốt lõi
                </h3>
                <ul class="space-y-2.5">
                    ${lesson.summary.map(point => `
                        <li class="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"></i>
                            <span>${point}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>

            <div>
                <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <i data-lucide="book-open-text" class="w-4 h-4 text-blue-600"></i>
                    Ví dụ minh họa
                </h3>
                ${lesson.example ? renderTextbookExample(lesson.example) : `<div class="text-sm text-slate-500">Chưa có ví dụ.</div>`}
            </div>

            <div class="p-4 rounded-xl bg-amber-50 border border-amber-200/70 flex items-start gap-3">
                <i data-lucide="lightbulb" class="w-5 h-5 text-amber-600 shrink-0 mt-0.5"></i>
                <div class="text-sm text-amber-900">
                    <strong class="font-bold block mb-0.5">Ghi nhớ nhanh:</strong>
                    ${lesson.remember}
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
                <button onclick="askAiAboutCurrentLesson()" class="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition flex items-center gap-1.5 border border-indigo-200">
                    <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                    Hỏi Gia sư AI giải thích thêm bài này
                </button>
                <button onclick="expandLessonWithAi()" class="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition flex items-center gap-1.5 border border-purple-200">
                    <i data-lucide="wand-2" class="w-3.5 h-3.5"></i>
                    AI Mở rộng kiến thức bài này
                </button>
            </div>
        </div>
    `;

    renderPracticeCard(lesson.practice);
}

function expandLessonWithAi() {
    const lesson = getLessonsFor(state.grade, state.subjectId)[state.lessonIndex];
    if (!lesson) return;
    const subjName = SUBJECT_META[state.subjectId].name;
    openAiDrawer();
    sendMessageToAi(`Hãy mở rộng kiến thức bài "${lesson.title}" môn ${subjName} lớp ${state.grade}: cho em thêm 2 ví dụ thực tế sinh động, 1 lỗi sai học sinh hay mắc phải và 1 câu hỏi tự luyện ngắn để em suy nghĩ (KHÔNG giải đáp án).`);
}

function renderPracticeCard(p) {
    const card = document.getElementById('practice-card');
    if (!card || !p) return;
    if (p.type === 'mcq') {
        card.innerHTML = `
            <div class="p-4 sm:p-5 border-b border-slate-100 bg-emerald-50/60 flex items-center justify-between">
                <h3 class="font-bold text-slate-800">Bài tập thực hành (Trắc nghiệm)</h3>
                <span class="text-xs font-bold text-emerald-700">Chấm điểm ngay</span>
            </div>
            <div class="p-5 sm:p-6 space-y-4">
                <p class="font-semibold text-slate-900 text-base">${p.question}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    ${(p.options || []).map((opt, idx) => {
                        let style = 'bg-white border-slate-200 hover:border-blue-400 text-slate-700';
                        if (state.mcqSubmitted && idx === p.answerIndex) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                        else if (state.mcqSubmitted && idx === state.selectedMcqOption) style = 'bg-rose-50 border-rose-500 text-rose-900';
                        else if (state.selectedMcqOption === idx) style = 'bg-blue-50 border-blue-600 text-blue-900 font-semibold';
                        return `<button onclick="selectMcq(${idx})" ${state.mcqSubmitted ? 'disabled' : ''} class="p-3.5 rounded-xl border text-left text-sm transition ${style}">${opt}</button>`;
                    }).join('')}
                </div>
                ${!state.mcqSubmitted ? `<div class="flex items-center gap-3 pt-1"><button onclick="submitMcq()" class="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold">Kiểm tra đáp án</button><button onclick="askAiForHint()" class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">Xin gợi ý AI</button></div>` : `<div class="p-4 rounded-xl border text-sm"><strong>${state.selectedMcqOption === p.answerIndex ? '🎉 Chính xác! Giỏi lắm!' : '💡 Chưa chính xác, hãy xem giải thích:'}</strong><p>${p.explanation || ''}</p><button onclick="resetMcq()" class="mt-2 text-xs font-bold underline">Làm lại câu này</button></div>`}
            </div>`;
    } else {
        card.innerHTML = `
            <div
