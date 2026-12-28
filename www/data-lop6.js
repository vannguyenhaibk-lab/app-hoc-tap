<script src="data-lop6.js"></script>
// ============================================================
// DỮ LIỆU BÀI HỌC LỚP 6 - CHUẨN GDPT 2018
// Định dạng example: {label, problem, solution[], conclusion, note?, remark?}
// ============================================================
window.LESSON_DATABASE = window.LESSON_DATABASE || {};

Object.assign(window.LESSON_DATABASE, {

    // ==================== TOÁN LỚP 6 ====================
    "6_toan": [
        {
            id: "6t-1",
            title: "Tập hợp & Số nguyên tố",
            duration: "15 phút",
            summary: [
                "Tập hợp là một nhóm các đối tượng xác định. Ví dụ: A = {1; 2; 3; 4}.",
                "Số nguyên tố là số tự nhiên lớn hơn 1, chỉ có hai ước là 1 và chính nó (VD: 2, 3, 5, 7, 11, 13...).",
                "Hợp số là số tự nhiên lớn hơn 1 có nhiều hơn 2 ước.",
                "Số 0 và số 1 không là số nguyên tố cũng không là hợp số. Số 2 là số nguyên tố chẵn duy nhất."
            ],
            remember: "Phân tích một số ra thừa số nguyên tố giúp tìm nhanh ƯCLN và BCNN.",
            example: {
                label: "Ví dụ",
                problem: "Trong các số sau, số nào là số nguyên tố, số nào là hợp số: 1; 9; 15; 17?",
                solution: [
                    "Số 1: không phải số nguyên tố, cũng không phải hợp số (vì không lớn hơn 1).",
                    "Số 9: có ước 1, 3, 9 → nhiều hơn 2 ước → hợp số.",
                    "Số 15: có ước 1, 3, 5, 15 → nhiều hơn 2 ước → hợp số.",
                    "Số 17: chỉ có ước 1 và 17 → số nguyên tố."
                ],
                conclusion: "Số nguyên tố: 17. Hợp số: 9; 15. Số 1 không là nguyên tố cũng không là hợp số."
            },
            practice: {
                type: "mcq",
                question: "Số nào sau đây là số nguyên tố?",
                options: ["A. 1", "B. 9", "C. 15", "D. 17"],
                answerIndex: 3,
                explanation: "17 chỉ chia hết cho 1 và 17. Số 9 chia hết cho 3, số 15 chia hết cho 3 và 5, số 1 không phải số nguyên tố."
            }
        },
        {
            id: "6t-2",
            title: "Ước chung lớn nhất (ƯCLN) & Bội chung nhỏ nhất (BCNN)",
            duration: "18 phút",
            summary: [
                "ƯCLN của hai hay nhiều số là số lớn nhất trong tập hợp các ước chung.",
                "BCNN của hai hay nhiều số là số nhỏ nhất khác 0 trong tập hợp các bội chung.",
                "Muốn tìm ƯCLN: phân tích ra thừa số nguyên tố, chọn các thừa số chung với số mũ nhỏ nhất.",
                "Muốn tìm BCNN: phân tích ra thừa số nguyên tố, chọn các thừa số chung và riêng với số mũ lớn nhất."
            ],
            remember: "ƯCLN chọn chung – mũ nhỏ; BCNN chọn chung và riêng – mũ lớn.",
            example: {
                label: "Ví dụ",
                problem: "Tìm ƯCLN(24, 36) và BCNN(24, 36).",
                solution: [
                    "Phân tích ra thừa số nguyên tố: $24 = 2^3 \\cdot 3$; $36 = 2^2 \\cdot 3^2$.",
                    "ƯCLN: chọn thừa số chung với mũ nhỏ nhất → $2^2 \\cdot 3 = 12$.",
                    "BCNN: chọn thừa số chung và riêng với mũ lớn nhất → $2^3 \\cdot 3^2 = 72$."
                ],
                conclusion: "ƯCLN(24, 36) = 12; BCNN(24, 36) = 72.",
                note: "Kiểm tra: ƯCLN × BCNN = 12 × 72 = 864 = 24 × 36."
            },
            practice: {
                type: "essay",
                question: "Tìm ƯCLN(18, 30) và BCNN(18, 30).",
                hint: "Phân tích 18 = 2 × 3²; 30 = 2 × 3 × 5. Sau đó chọn thừa số chung/riêng theo quy tắc.",
                sampleAnswer: "ƯCLN(18, 30) = 2 × 3 = 6; BCNN(18, 30) = 2 × 3² × 5 = 90."
            }
        },
        {
            id: "6t-3",
            title: "Phép cộng, trừ, nhân, chia số nguyên",
            duration: "15 phút",
            summary: [
                "Cộng hai số nguyên cùng dấu: cộng giá trị tuyệt đối, giữ nguyên dấu.",
                "Cộng hai số nguyên khác dấu: lấy giá trị tuyệt đối lớn trừ nhỏ, dấu theo số có giá trị tuyệt đối lớn hơn.",
                "Nhân/chia hai số cùng dấu: kết quả dương; khác dấu: kết quả âm."
            ],
            remember: "Quy tắc dấu khi nhân/chia: cùng dấu → (+); khác dấu → (−).",
            example: {
                label: "Ví dụ",
                problem: "Tính: $(-15) + 8$ và $(-6) \\cdot (-4)$.",
                solution: [
                    "Phần 1: $(-15) + 8$ – hai số khác dấu. $|-15| = 15 > |8| = 8$ nên kết quả mang dấu âm: $-(15 - 8) = -7$.",
                    "Phần 2: $(-6) \\cdot (-4)$ – hai số cùng dấu âm nên kết quả dương: $6 \\cdot 4 = 24$."
                ],
                conclusion: "$(-15) + 8 = -7$; $(-6) \\cdot (-4) = 24$.",
                remark: "Khi cộng hai số khác dấu, kết quả luôn mang dấu của số có giá trị tuyệt đối lớn hơn."
            },
            practice: {
                type: "mcq",
                question: "Kết quả của phép tính (−12) × (−5) là:",
                options: ["A. −60", "B. 60", "C. −17", "D. 17"],
                answerIndex: 1,
                explanation: "Hai số cùng dấu âm nên tích dương: (−12) × (−5) = 60."
            }
        },
        {
            id: "6t-4",
            title: "Phân số – Rút gọn phân số – So sánh phân số",
            duration: "15 phút",
            summary: [
                "Phân số $\\frac{a}{b}$ với $a, b \\in \\mathbb{Z}$, $b \\ne 0$.",
                "Rút gọn phân số: chia cả tử và mẫu cho ƯCLN của chúng.",
                "Phân số tối giản: ƯCLN của tử và mẫu bằng 1.",
                "So sánh hai phân số: quy đồng mẫu (hoặc so sánh tích chéo)."
            ],
            remember: "Muốn rút gọn nhanh: tìm ƯCLN của tử và mẫu rồi chia cả hai.",
            example: {
                label: "Ví dụ",
                problem: "Rút gọn phân số $\\frac{18}{24}$ và so sánh $\\frac{3}{4}$ với $\\frac{5}{6}$.",
                solution: [
                    "Rút gọn: ƯCLN(18, 24) = 6. Chia cả tử và mẫu cho 6: $\\frac{18}{24} = \\frac{3}{4}$.",
                    "So sánh: quy đồng mẫu 4 và 6 → mẫu chung 12: $\\frac{3}{4} = \\frac{9}{12}$; $\\frac{5}{6} = \\frac{10}{12}$.",
                    "Vì $9 < 10$ nên $\\frac{9}{12} < \\frac{10}{12}$, tức $\\frac{3}{4} < \\frac{5}{6}$."
                ],
                conclusion: "$\\frac{18}{24} = \\frac{3}{4}$; $\\frac{3}{4} < \\frac{5}{6}$."
            },
            practice: {
                type: "mcq",
                question: "Rút gọn phân số 15/25 được kết quả là:",
                options: ["A. 1/5", "B. 3/5", "C. 5/3", "D. 15/25"],
                answerIndex: 1,
                explanation: "ƯCLN(15, 25) = 5. Chia cả tử và mẫu cho 5: 15/25 = 3/5."
            }
        },
        {
            id: "6t-5",
            title: "Hình học: Điểm – Đường thẳng – Đoạn thẳng – Tia",
            duration: "15 phút",
            summary: [
                "Điểm được biểu diễn bằng một dấu chấm và đặt tên bằng chữ in hoa (A, B, C...).",
                "Đường thẳng không bị giới hạn về hai phía, kéo dài mãi mãi.",
                "Đoạn thẳng AB là hình gồm hai điểm A, B và tất cả các điểm nằm giữa A và B.",
                "Tia Ox là hình gồm điểm O và một phần của đường thẳng bị chia bởi O."
            ],
            remember: "Trung điểm M của đoạn thẳng AB: M nằm giữa A, B và MA = MB.",
            example: {
                label: "Ví dụ",
                problem: "Cho đoạn thẳng AB = 8 cm. Gọi M là trung điểm của AB. Tính độ dài MA và MB.",
                solution: [
                    "M là trung điểm của AB nên M nằm giữa A, B và MA = MB.",
                    "Ta có: $MA + MB = AB$ và $MA = MB$.",
                    "Suy ra: $MA = MB = \\frac{AB}{2} = \\frac{8}{2} = 4$ (cm)."
                ],
                conclusion: "MA = MB = 4 cm."
            },
            practice: {
                type: "mcq",
                question: "Nếu M là trung điểm của đoạn thẳng AB dài 10 cm thì MA bằng:",
                options: ["A. 2 cm", "B. 5 cm", "C. 10 cm", "D. 20 cm"],
                answerIndex: 1,
                explanation: "MA = AB : 2 = 10 : 2 = 5 (cm)."
            }
        }
    ],

    // ==================== NGỮ VĂN LỚP 6 ====================
    "6_nguvan": [
        {
            id: "6nv-1",
            title: "Truyện cổ tích – Đặc điểm thể loại",
            duration: "15 phút",
            summary: [
                "Truyện cổ tích là loại truyện dân gian kể về các nhân vật, sự kiện có yếu tố hoang đường, kỳ ảo.",
                "Nhân vật thường có hai tuyến: thiện – ác, tốt – xấu.",
                "Kết thúc thường có hậu: người tốt được thưởng, kẻ ác bị trừng phạt.",
                "Ước mơ của nhân dân về công bằng xã hội được gửi gắm qua truyện."
            ],
            remember: "Truyện cổ tích thường có yếu tố kỳ ảo như ông Bụt, bà Tiên, vật thần kỳ...",
            example: {
                label: "Ví dụ",
                problem: "Phân tích nhân vật Tấm trong truyện 'Tấm Cám' để làm rõ tuyến nhân vật thiện – ác.",
                solution: [
                    "Tấm là nhân vật chính diện, đại diện cho cái thiện: hiền lành, chăm chỉ, hiếu thảo.",
                    "Cám và mẹ Cám là tuyến phản diện, đại diện cho cái ác: độc ác, tham lam, gian trá.",
                    "Qua quá trình hóa thân của Tấm (chim vàng anh, cây xoan đào, khung cửi...), tác giả dân gian thể hiện sức sống mãnh liệt của cái thiện.",
                    "Kết thúc có hậu: Tấm được trở lại làm người, sống hạnh phúc bên vua; mẹ con Cám bị trừng phạt."
                ],
                conclusion: "Truyện Tấm Cám thể hiện ước mơ công bằng xã hội: ở hiền gặp lành, gieo gió gặt bão."
            },
            practice: {
                type: "essay",
                question: "Kể tên ít nhất 3 truyện cổ tích Việt Nam mà em biết và nêu nhân vật chính của mỗi truyện.",
                hint: "Gợi ý: Tấm Cám, Thạch Sanh, Sọ Dừa, Cây khế, Từ Thức...",
                sampleAnswer: "Tấm Cám (Tấm), Thạch Sanh (Thạch Sanh), Sọ Dừa (Sọ Dừa), Cây khế (người em)."
            }
        },
        {
            id: "6nv-2",
            title: "Từ đơn – Từ phức – Từ ghép – Từ láy",
            duration: "12 phút",
            summary: [
                "Từ đơn: chỉ có một tiếng (VD: nhà, sách, đi, đẹp).",
                "Từ phức: có từ hai tiếng trở lên, gồm từ ghép và từ láy.",
                "Từ ghép: ghép các tiếng có quan hệ về nghĩa (VD: bàn ghế, học sinh, xinh tươi).",
                "Từ láy: ghép các tiếng có quan hệ láy âm (VD: lung linh, xinh xinh, mạnh mẽ)."
            ],
            remember: "Từ láy thường có sự lặp lại âm đầu, vần hoặc cả âm đầu và vần.",
            example: {
                label: "Ví dụ",
                problem: "Phân loại các từ sau: nhà, xinh xinh, học sinh, sách vở, lung linh.",
                solution: [
                    "'nhà' – một tiếng → từ đơn.",
                    "'xinh xinh' – hai tiếng, láy âm đầu 'x' → từ láy.",
                    "'học sinh' – hai tiếng, có quan hệ nghĩa → từ ghép.",
                    "'sách vở' – hai tiếng, có quan hệ nghĩa → từ ghép.",
                    "'lung linh' – hai tiếng, láy âm đầu 'l' → từ láy."
                ],
                conclusion: "Từ đơn: nhà. Từ ghép: học sinh, sách vở. Từ láy: xinh xinh, lung linh."
            },
            practice: {
                type: "mcq",
                question: "Từ nào sau đây là từ láy?",
                options: ["A. Bàn ghế", "B. Học sinh", "C. Lung linh", "D. Sách vở"],
                answerIndex: 2,
                explanation: "'Lung linh' có sự láy âm đầu 'l' → từ láy."
            }
        },
        {
            id: "6nv-3",
            title: "Biện pháp tu từ: So sánh – Nhân hóa – Ẩn dụ – Hoán dụ",
            duration: "15 phút",
            summary: [
                "So sánh: đối chiếu sự vật này với sự vật khác có nét tương đồng (từ so sánh: như, tựa, là...).",
                "Nhân hóa: gọi, tả con vật, đồ vật bằng từ ngữ dùng cho con người.",
                "Ẩn dụ: gọi tên sự vật A bằng tên sự vật B có nét tương đồng (VD: 'Mặt trời trong lăng' chỉ Bác Hồ).",
                "Hoán dụ: gọi tên sự vật A bằng tên sự vật B có quan hệ gần gũi (VD: 'áo nâu' chỉ người nông dân)."
            ],
            remember: "Ẩn dụ = 'tương đồng' (giống nhau về tính chất); Hoán dụ = 'tương cận' (gần gũi về không gian, thời gian, bộ phận - toàn thể).",
            example: {
                label: "Ví dụ",
                problem: "Xác định biện pháp tu từ trong câu: 'Ngày ngày mặt trời đi qua trên lăng / Thấy một mặt trời trong lăng rất đỏ.' (Viễn Phương)",
                solution: [
                    "'Mặt trời' thứ nhất: nghĩa thật, chỉ mặt trời thiên nhiên.",
                    "'Mặt trời' thứ hai: dùng để chỉ Bác Hồ – vị lãnh tụ vĩ đại.",
                    "Hai sự vật có nét tương đồng: đem lại ánh sáng, sự sống, ấm áp → biện pháp ẩn dụ."
                ],
                conclusion: "Câu thơ dùng biện pháp ẩn dụ (mặt trời – Bác Hồ).",
                remark: "Ẩn dụ 'mặt trời' ca ngợi công lao to lớn và sự vĩnh hằng của Bác Hồ."
            },
            practice: {
                type: "mcq",
                question: "Câu thơ 'Bác đã đi rồi sao Bác ơi!' dùng biện pháp tu từ nào?",
                options: ["A. So sánh", "B. Nhân hóa", "C. Nói giảm – nói tránh", "D. Ẩn dụ"],
                answerIndex: 2,
                explanation: "'Đi' là cách nói giảm – nói tránh để chỉ việc Bác đã mất, thể hiện sự kính trọng."
            }
        }
    ],

    // ==================== TIẾNG ANH LỚP 6 ====================
    "6_tienganh": [
        {
            id: "6ta-1",
            title: "Present Simple Tense – Thì hiện tại đơn",
            duration: "15 phút",
            summary: [
                "Diễn tả hành động thường xuyên xảy ra, thói quen, sở thích hoặc sự thật hiển nhiên.",
                "Dấu hiệu: always, usually, often, sometimes, never, every day, every week...",
                "Cấu trúc khẳng định: S + V (nguyên mẫu) / V-s (ngôi thứ 3 số ít).",
                "Phủ định: S + do/does + not + V. Nghi vấn: Do/Does + S + V?"
            ],
            remember: "Ngôi thứ 3 số ít (he, she, it, danh từ số ít) → động từ thêm -s/-es.",
            example: {
                label: "Example",
                problem: "Put the verb in correct form: 'My brother (play) football every Sunday.'",
                solution: [
                    "Identify the subject: 'My brother' → ngôi thứ 3 số ít.",
                    "Identify the tense: 'every Sunday' → thì hiện tại đơn.",
                    "Apply rule: động từ thêm -s → 'plays'.",
                    "Full sentence: 'My brother plays football every Sunday.'"
                ],
                conclusion: "My brother plays football every Sunday."
            },
            practice: {
                type: "mcq",
                question: "Choose the correct answer: 'She _____ to school by bike every day.'",
                options: ["A. go", "B. goes", "C. going", "D. went"],
                answerIndex: 1,
                explanation: "Chủ ngữ 'She' là ngôi thứ 3 số ít → động từ thêm -es: goes."
            }
        },
        {
            id: "6ta-2",
            title: "Present Continuous Tense – Thì hiện tại tiếp diễn",
            duration: "15 phút",
            summary: [
                "Diễn tả hành động đang xảy ra ngay lúc nói.",
                "Dấu hiệu: now, at the moment, at present, Look!, Listen!...",
                "Cấu trúc: S + am/is/are + V-ing.",
                "Phủ định: S + am/is/are + not + V-ing. Nghi vấn: Am/Is/Are + S + V-ing?"
            ],
            remember: "am – I; is – he/she/it; are – you/we/they.",
            example: {
                label: "Example",
                problem: "Complete the sentence: 'Look! The children (play) soccer in the yard.'",
                solution: [
                    "Identify the sign: 'Look!' → hành động đang xảy ra → thì hiện tại tiếp diễn.",
                    "Subject: 'The children' (số nhiều) → dùng 'are'.",
                    "Verb: 'play' → 'playing'.",
                    "Full sentence: 'Look! The children are playing soccer in the yard.'"
                ],
                conclusion: "Look! The children are playing soccer in the yard."
            },
            practice: {
                type: "mcq",
                question: "Choose the correct answer: 'Listen! Someone _____ at the door.'",
                options: ["A. knocks", "B. knocked", "C. is knocking", "D. knock"],
                answerIndex: 2,
                explanation: "'Listen!' là dấu hiệu của thì hiện tại tiếp diễn → 'is knocking'."
            }
        },
        {
            id: "6ta-3",
            title: "Comparatives & Superlatives – So sánh hơn và so sánh nhất",
            duration: "15 phút",
            summary: [
                "So sánh hơn (tính từ ngắn): adj + -er + than (VD: taller than).",
                "So sánh hơn (tính từ dài): more + adj + than (VD: more beautiful than).",
                "So sánh nhất (tính từ ngắn): the + adj + -est (VD: the tallest).",
                "So sánh nhất (tính từ dài): the most + adj (VD: the most beautiful)."
            ],
            remember: "Tính từ ngắn: 1 âm tiết (VD: tall, short, big...). Tính từ dài: 2 âm tiết trở lên (VD: beautiful, modern...).",
            example: {
                label: "Example",
                problem: "Complete: 'My house is _____ (big) than yours. It is _____ (big) house in the village.'",
                solution: [
                    "First blank: so sánh hơn với 'big' (tính từ ngắn) → 'bigger' (gấp đôi phụ âm cuối trước -er).",
                    "Second blank: so sánh nhất với 'big' → 'the biggest'.",
                    "Full: 'My house is bigger than yours. It is the biggest house in the village.'"
                ],
                conclusion: "My house is bigger than yours. It is the biggest house in the village."
            },
            practice: {
                type: "mcq",
                question: "Choose the correct answer: 'This is _____ book I have ever read.'",
                options: ["A. interesting", "B. more interesting", "C. the most interesting", "D. interestinger"],
                answerIndex: 2,
                explanation: "'I have ever read' là dấu hiệu so sánh nhất → 'the most interesting'."
            }
        }
    ],

    // ==================== KHOA HỌC TỰ NHIÊN LỚP 6 ====================
    "6_khtn": [
        {
            id: "6kh-1",
            title: "Đo độ dài – Đo thể tích – Đo khối lượng",
            duration: "15 phút",
            summary: [
                "Dụng cụ đo độ dài: thước kẻ, thước cuộn, thước dây. Đơn vị: m, dm, cm, mm...",
                "Dụng cụ đo thể tích chất lỏng: bình chia độ, ca đong. Đơn vị: lít (L), ml, cm³.",
                "Dụng cụ đo khối lượng: cân (cân đồng hồ, cân điện tử). Đơn vị: kg, g, mg...",
                "Cách đọc giá trị: đặt mắt vuông góc với vạch chia, đọc theo vạch gần nhất."
            ],
            remember: "1 lít = 1 dm³ = 1000 ml = 1000 cm³.",
            example: {
                label: "Ví dụ",
                problem: "Một bình chia độ chứa 60 cm³ nước. Khi thả chìm hoàn toàn một viên đá vào bình, mực nước dâng lên 85 cm³. Tính thể tích viên đá.",
                solution: [
                    "Thể tích ban đầu của nước: $V_1 = 60$ cm³.",
                    "Thể tích sau khi thả đá: $V_2 = 85$ cm³.",
                    "Thể tích viên đá = phần nước dâng lên: $V = V_2 - V_1 = 85 - 60 = 25$ (cm³)."
                ],
                conclusion: "Thể tích viên đá là 25 cm³.",
                note: "Phương pháp này chỉ dùng cho vật rắn không thấm nước và chìm hoàn toàn trong nước."
            },
            practice: {
                type: "mcq",
                question: "Đơn vị nào dùng để đo thể tích chất lỏng?",
                options: ["A. Mét (m)", "B. Ki-lô-gam (kg)", "C. Lít (L)", "D. Giây (s)"],
                answerIndex: 2,
                explanation: "Lít (L) là đơn vị đo thể tích chất lỏng."
            }
        },
        {
            id: "6kh-2",
            title: "Tế bào – Đơn vị cơ bản của sự sống",
            duration: "15 phút",
            summary: [
                "Tế bào là đơn vị cấu trúc và chức năng cơ bản của mọi cơ thể sống.",
                "Cơ thể đơn bào: chỉ gồm 1 tế bào (VD: vi khuẩn, trùng roi).",
                "Cơ thể đa bào: gồm nhiều tế bào (VD: thực vật, động vật, con người).",
                "Tế bào thường gồm 3 thành phần chính: màng sinh chất, chất tế bào, nhân (hoặc vùng nhân)."
            ],
            remember: "Tế bào nhân thực có nhân hoàn chỉnh; tế bào nhân sơ chỉ có vùng nhân.",
            example: {
                label: "Ví dụ",
                problem: "So sánh cơ thể đơn bào và cơ thể đa bào.",
                solution: [
                    "Cơ thể đơn bào: chỉ gồm một tế bào, mọi hoạt động sống đều diễn ra trong tế bào đó (VD: vi khuẩn, trùng biến hình).",
                    "Cơ thể đa bào: gồm nhiều tế bào, các tế bào phân hóa thành các mô, cơ quan thực hiện chức năng khác nhau (VD: cây bàng, con mèo, con người).",
                    "Điểm khác biệt chính: số lượng tế bào và mức độ phân hóa chức năng."
                ],
                conclusion: "Đơn bào = 1 tế bào; Đa bào = nhiều tế bào phân hóa chức năng."
            },
            practice: {
                type: "mcq",
                question: "Sinh vật nào sau đây là cơ thể đơn bào?",
                options: ["A. Con mèo", "B. Cây bàng", "C. Vi khuẩn", "D. Con người"],
                answerIndex: 2,
                explanation: "Vi khuẩn chỉ gồm một tế bào → cơ thể đơn bào."
            }
        },
        {
            id: "6kh-3",
            title: "Sự chuyển thể của chất",
            duration: "15 phút",
            summary: [
                "Chất có thể tồn tại ở 3 thể: rắn, lỏng, khí.",
                "Sự nóng chảy: rắn → lỏng (VD: nước đá tan).",
                "Sự đông đặc: lỏng → rắn (VD: nước để ngăn đá).",
                "Sự bay hơi: lỏng → khí (VD: nước phơi khô).",
                "Sự ngưng tụ: khí → lỏng (VD: hơi nước đọng trên ly nước lạnh)."
            ],
            remember: "Quá trình chuyển thể luôn kèm theo sự thay đổi nhiệt độ (thu hoặc tỏa nhiệt).",
            example: {
                label: "Ví dụ",
                problem: "Giải thích hiện tượng: khi bỏ vài viên nước đá vào ly nước ấm, bên ngoài thành ly xuất hiện những giọt nước.",
                solution: [
                    "Nước đá lạnh làm thành ly lạnh đi.",
                    "Hơi nước trong không khí gặp lạnh → ngưng tụ thành giọt nước bám bên ngoài ly.",
                    "Đây là hiện tượng ngưng tụ (khí → lỏng)."
                ],
                conclusion: "Hiện tượng ngưng tụ hơi nước trong không khí khi gặp thành ly lạnh."
            },
            practice: {
                type: "mcq",
                question: "Hiện tượng nước đá tan thành nước lỏng gọi là:",
                options: ["A. Sự đông đặc", "B. Sự nóng chảy", "C. Sự bay hơi", "D. Sự ngưng tụ"],
                answerIndex: 1,
                explanation: "Rắn → lỏng là sự nóng chảy."
            }
        }
    ],

    // ==================== LỊCH SỬ & ĐỊA LÍ LỚP 6 ====================
    "6_lsdl": [
        {
            id: "6ls-1",
            title: "Vì sao cần học Lịch sử?",
            duration: "12 phút",
            summary: [
                "Lịch sử là tất cả những gì đã xảy ra trong quá khứ.",
                "Môn Lịch sử giúp hiểu về cội nguồn, truyền thống dân tộc, rút ra bài học kinh nghiệm.",
                "Học Lịch sử cần: tìm hiểu tư liệu, phân tích sự kiện, đánh giá nhân vật lịch sử.",
                "Tư liệu lịch sử gồm: tư liệu hiện vật, tư liệu chữ viết, tư liệu truyền miệng, tư liệu gốc."
            ],
            remember: "Học Lịch sử = hiểu quá khứ – sống hiện tại – hướng tới tương lai.",
            example: {
                label: "Ví dụ",
                problem: "Kể tên một số loại tư liệu lịch sử và cho ví dụ.",
                solution: [
                    "Tư liệu hiện vật: trống đồng Đông Sơn, rìu đá, gốm cổ.",
                    "Tư liệu chữ viết: bia đá, sách cổ, chữ khắc trên mai rùa.",
                    "Tư liệu truyền miệng: truyền thuyết Sơn Tinh – Thủy Tinh, Thánh Gióng.",
                    "Tư liệu gốc: là tư liệu ra đời ngay thời điểm sự kiện xảy ra, có giá trị tin cậy cao nhất."
                ],
                conclusion: "Có 4 loại tư liệu lịch sử: hiện vật, ch
