<script src="data-lop3.js"></script>
// ============================================================
// DỮ LIỆU BÀI HỌC LỚP 3 - CHUẨN GDPT 2018
// Định dạng example: {label, problem, solution[], conclusion, note?, remark?}
// ============================================================
// Yêu cầu: file app.js phải định nghĩa LESSON_DATABASE trước khi file này chạy.
// Nếu chưa có, tạo rỗng để tránh lỗi:
window.LESSON_DATABASE = window.LESSON_DATABASE || {};

Object.assign(window.LESSON_DATABASE, {

    // ==================== TOÁN LỚP 3 ====================
    "3_toan": [
        {
            id: "3t-1",
            title: "Bảng nhân, chia 6, 7, 8, 9 & Nhân chia số có 3 chữ số",
            duration: "15 phút",
            summary: [
                "Thuộc lòng các bảng nhân, chia 6, 7, 8, 9 và mối quan hệ nhân – chia (VD: 7 × 8 = 56 ⇒ 56 : 7 = 8).",
                "Khi nhân/chia số có 3 chữ số với số có 1 chữ số, thực hiện từ phải sang trái (hàng đơn vị → hàng chục → hàng trăm).",
                "Nhớ kiểm tra số dư trong phép chia có dư: số dư luôn nhỏ hơn số chia."
            ],
            remember: "Mẹo nhẩm nhanh bảng nhân 9: 9 × n = 10 × n − n.",
            example: {
                label: "Ví dụ 1",
                problem: "Đặt tính rồi tính: $124 \\times 3$.",
                solution: [
                    "• 3 nhân 4 bằng 12, viết 2 nhớ 1.",
                    "• 3 nhân 2 bằng 6, thêm 1 bằng 7, viết 7.",
                    "• 3 nhân 1 bằng 3, viết 3.",
                    "Vậy $124 \\times 3 = 372$."
                ],
                conclusion: "$124 \\times 3 = 372$.",
                note: "Khi nhân số có 3 chữ số với số có 1 chữ số, ta nhân từ phải sang trái và nhớ chính xác khi có nhớ."
            },
            practice: {
                type: "mcq",
                question: "Kết quả của phép tính 216 : 3 là:",
                options: ["A. 62", "B. 72", "C. 82", "D. 74"],
                answerIndex: 1,
                explanation: "21 : 3 = 7; 6 : 3 = 2 ⇒ 216 : 3 = 72."
            }
        },
        {
            id: "3t-2",
            title: "Tính giá trị biểu thức",
            duration: "12 phút",
            summary: [
                "Biểu thức chỉ có cộng, trừ hoặc chỉ có nhân, chia: thực hiện từ trái sang phải.",
                "Biểu thức có cộng, trừ, nhân, chia: thực hiện nhân, chia trước; cộng, trừ sau.",
                "Biểu thức có dấu ngoặc ( ): thực hiện phép tính trong ngoặc trước."
            ],
            remember: "Thứ tự ưu tiên: Ngoặc ( ) → Nhân/Chia → Cộng/Trừ.",
            example: {
                label: "Ví dụ",
                problem: "Tính giá trị biểu thức: $120 + 15 \\times 4$.",
                solution: [
                    "Biểu thức có phép cộng và phép nhân, ta thực hiện phép nhân trước.",
                    "$15 \\times 4 = 60$.",
                    "Sau đó thực hiện phép cộng: $120 + 60 = 180$."
                ],
                conclusion: "Vậy $120 + 15 \\times 4 = 180$.",
                remark: "Trong biểu thức có nhiều phép tính, cần xác định đúng thứ tự thực hiện trước khi tính."
            },
            practice: {
                type: "essay",
                question: "Tính giá trị biểu thức: (45 + 35) : 8 + 19.",
                hint: "Bước 1: Cộng trong ngoặc (45 + 35). Bước 2: Chia cho 8. Bước 3: Cộng với 19.",
                sampleAnswer: "(45 + 35) : 8 + 19 = 80 : 8 + 19 = 10 + 19 = 29."
            }
        },
        {
            id: "3t-3",
            title: "Chu vi hình chữ nhật, hình vuông",
            duration: "12 phút",
            summary: [
                "Chu vi hình chữ nhật bằng chiều dài cộng chiều rộng rồi nhân 2: $P = (a + b) \\times 2$.",
                "Chu vi hình vuông bằng cạnh nhân 4: $P = a \\times 4$.",
                "Chú ý: các cạnh phải cùng đơn vị đo trước khi tính."
            ],
            remember: "Muốn tính chu vi hình chữ nhật, lấy nửa chu vi (dài + rộng) nhân với 2.",
            example: {
                label: "Ví dụ",
                problem: "Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Tính chu vi của hình chữ nhật đó.",
                solution: [
                    "Tóm tắt: Chiều dài $a = 8$ cm; chiều rộng $b = 5$ cm; chu vi $P = ?$",
                    "Áp dụng công thức: $P = (a + b) \\times 2$.",
                    "Thay số: $P = (8 + 5) \\times 2 = 13 \\times 2 = 26$ (cm)."
                ],
                conclusion: "Chu vi hình chữ nhật là 26 cm."
            },
            practice: {
                type: "mcq",
                question: "Một hình chữ nhật có chiều dài 8cm, chiều rộng 5cm. Chu vi của nó là:",
                options: ["A. 13 cm", "B. 26 cm", "C. 40 cm", "D. 20 cm"],
                answerIndex: 1,
                explanation: "P = (8 + 5) × 2 = 13 × 2 = 26 (cm)."
            }
        },
        {
            id: "3t-4",
            title: "Diện tích hình chữ nhật, hình vuông",
            duration: "12 phút",
            summary: [
                "Diện tích hình chữ nhật bằng chiều dài nhân chiều rộng: $S = a \\times b$.",
                "Diện tích hình vuông bằng cạnh nhân cạnh: $S = a \\times a$.",
                "Đơn vị diện tích thường dùng: $cm^2$, $dm^2$, $m^2$."
            ],
            remember: "Phân biệt rõ chu vi (đơn vị cm) và diện tích (đơn vị $cm^2$).",
            example: {
                label: "Ví dụ",
                problem: "Một hình vuông có cạnh 6 cm. Tính diện tích hình vuông đó.",
                solution: [
                    "Tóm tắt: Cạnh $a = 6$ cm; diện tích $S = ?$",
                    "Áp dụng công thức: $S = a \\times a$.",
                    "Thay số: $S = 6 \\times 6 = 36$ ($cm^2$)."
                ],
                conclusion: "Diện tích hình vuông là $36\\,cm^2$.",
                note: "Đơn vị diện tích phải viết là $cm^2$ (xen-ti-mét vuông), không viết là cm."
            },
            practice: {
                type: "mcq",
                question: "Hình chữ nhật có chiều dài 9cm, chiều rộng 4cm. Diện tích là:",
                options: ["A. 13 cm²", "B. 26 cm²", "C. 36 cm²", "D. 40 cm²"],
                answerIndex: 2,
                explanation: "S = 9 × 4 = 36 (cm²)."
            }
        },
        {
            id: "3t-5",
            title: "Bài toán giải bằng hai phép tính",
            duration: "15 phút",
            summary: [
                "Đọc kỹ đề, xác định dữ kiện đã cho và câu hỏi cần tìm.",
                "Tóm tắt bằng lời hoặc sơ đồ đoạn thẳng.",
                "Thực hiện lần lượt hai phép tính, ghi rõ lời giải cho từng phép tính."
            ],
            remember: "Mỗi phép tính phải có câu lời giải đi kèm và đơn vị đúng.",
            example: {
                label: "Ví dụ",
                problem: "An có 12 viên bi. Bình có nhiều hơn An 5 viên bi. Hỏi cả hai bạn có bao nhiêu viên bi?",
                solution: [
                    "Tóm tắt: An: 12 viên bi. Bình: nhiều hơn An 5 viên bi. Cả hai: ? viên bi.",
                    "Số viên bi của Bình là: $12 + 5 = 17$ (viên bi).",
                    "Số viên bi của cả hai bạn là: $12 + 17 = 29$ (viên bi)."
                ],
                conclusion: "Cả hai bạn có 29 viên bi."
            },
            practice: {
                type: "essay",
                question: "Mẹ có 24 quả cam. Mẹ biếu bà 8 quả, sau đó mua thêm 6 quả. Hỏi mẹ có tất cả bao nhiêu quả cam?",
                hint: "Bước 1: Tính số cam còn lại sau khi biếu bà. Bước 2: Cộng thêm số cam mua thêm.",
                sampleAnswer: "Sau khi biếu bà, mẹ còn: 24 − 8 = 16 (quả). Sau khi mua thêm, mẹ có: 16 + 6 = 22 (quả). Đáp số: 22 quả cam."
            }
        },
        {
            id: "3t-6",
            title: "Gấp một số lên nhiều lần – Giảm một số đi nhiều lần",
            duration: "12 phút",
            summary: [
                "Muốn gấp một số lên nhiều lần, ta lấy số đó nhân với số lần.",
                "Muốn giảm một số đi nhiều lần, ta lấy số đó chia cho số lần.",
                "Phân biệt: 'gấp lên' dùng phép nhân, 'giảm đi' dùng phép chia."
            ],
            remember: "Gấp lên = nhân; Giảm đi = chia.",
            example: {
                label: "Ví dụ",
                problem: "Một bao gạo nặng 8 kg. Hỏi 4 bao gạo như thế nặng bao nhiêu ki-lô-gam?",
                solution: [
                    "Tóm tắt: 1 bao: 8 kg; 4 bao: ? kg.",
                    "Đây là bài toán gấp lên 4 lần, ta thực hiện phép nhân.",
                    "$8 \\times 4 = 32$ (kg)."
                ],
                conclusion: "4 bao gạo nặng 32 kg."
            },
            practice: {
                type: "mcq",
                question: "Có 35 quả táo chia đều vào 5 đĩa. Mỗi đĩa có mấy quả táo?",
                options: ["A. 5 quả", "B. 6 quả", "C. 7 quả", "D. 8 quả"],
                answerIndex: 2,
                explanation: "35 : 5 = 7 (quả táo)."
            }
        }
    ],

    // ==================== TIẾNG VIỆT LỚP 3 ====================
    "3_tiengviet": [
        {
            id: "3tv-1",
            title: "So sánh – Nhân hóa trong câu văn",
            duration: "15 phút",
            summary: [
                "So sánh là đối chiếu sự vật này với sự vật khác có nét tương đồng, thường dùng từ: như, tựa, là, giống như...",
                "Nhân hóa là gọi hoặc tả con vật, đồ vật, cây cối bằng những từ ngữ vốn dùng để gọi hoặc tả con người.",
                "Tác dụng: làm cho câu văn sinh động, gợi hình, gợi cảm hơn."
            ],
            remember: "Từ so sánh thường gặp: như, tựa, là, giống, hơn, kém.",
            example: {
                label: "Ví dụ",
                problem: "Tìm biện pháp nhân hóa trong câu: 'Chú gà trống gáy vang báo hiệu trời sáng.'",
                solution: [
                    "Từ 'chú' dùng để gọi con người, ở đây dùng gọi con gà trống → đây là nhân hóa.",
                    "Từ 'gáy vang báo hiệu' là hành động của con người, ở đây dùng tả con gà trống → nhân hóa.",
                    "Tác dụng: làm hình ảnh con gà trống trở nên gần gũi, sinh động như một người bạn."
                ],
                conclusion: "Câu văn dùng biện pháp nhân hóa để tả con gà trống.",
                remark: "Nhân hóa giúp câu văn có hồn, người đọc dễ hình dung và yêu thích hơn."
            },
            practice: {
                type: "essay",
                question: "Đặt một câu văn có sử dụng biện pháp so sánh để tả mặt trời buổi sáng.",
                hint: "Gợi ý: Mặt trời mọc đỏ ửng như ... (quả cầu lửa, lòng đỏ trứng gà...).",
                sampleAnswer: "Gợi ý: Mặt trời buổi sáng nhô lên đỏ ửng như một quả cầu lửa khổng lồ."
            }
        },
        {
            id: "3tv-2",
            title: "Câu kể – Câu hỏi – Câu cảm – Câu khiến",
            duration: "12 phút",
            summary: [
                "Câu kể (câu trần thuật) dùng để kể, tả, giới thiệu, nêu ý kiến; cuối câu có dấu chấm.",
                "Câu hỏi dùng để hỏi điều chưa biết; cuối câu có dấu chấm hỏi (?).",
                "Câu cảm dùng để bộc lộ cảm xúc; cuối câu có dấu chấm than (!).",
                "Câu khiến dùng để yêu cầu, đề nghị, ra lệnh; cuối câu có dấu chấm than hoặc dấu chấm."
            ],
            remember: "Chấm (.) → kể; Chấm hỏi (?) → hỏi; Chấm than (!) → cảm hoặc khiến.",
            example: {
                label: "Ví dụ",
                problem: "Xác định kiểu câu của các câu sau: (a) Bạn Nam là học sinh giỏi. (b) Bạn có đi học không? (c) Ôi, cảnh đẹp quá!",
                solution: [
                    "Câu (a): 'Bạn Nam là học sinh giỏi.' – dùng để giới thiệu → câu kể.",
                    "Câu (b): 'Bạn có đi học không?' – dùng để hỏi, cuối câu có dấu chấm hỏi → câu hỏi.",
                    "Câu (c): 'Ôi, cảnh đẹp quá!' – bộc lộ cảm xúc, cuối câu có dấu chấm than → câu cảm."
                ],
                conclusion: "(a) Câu kể; (b) Câu hỏi; (c) Câu cảm."
            },
            practice: {
                type: "mcq",
                question: "Câu nào sau đây là câu khiến?",
                options: [
                    "A. Trời hôm nay đẹp quá!",
                    "B. Em hãy chăm chỉ học bài nhé!",
                    "C. Bạn tên là gì?",
                    "D. Mẹ em là giáo viên."
                ],
                answerIndex: 1,
                explanation: "Câu 'Em hãy chăm chỉ học bài nhé!' dùng để yêu cầu, đề nghị → câu khiến."
            }
        },
        {
            id: "3tv-3",
            title: "Tập làm văn: Viết đoạn văn tả đồ vật",
            duration: "20 phút",
            summary: [
                "Mở đoạn: Giới thiệu đồ vật định tả (tên, ai tặng/mua, từ bao giờ).",
                "Thân đoạn: Tả hình dáng, màu sắc, kích thước, chất liệu và công dụng của đồ vật.",
                "Kết đoạn: Nêu tình cảm của em với đồ vật đó."
            ],
            remember: "Quan sát kỹ bằng nhiều giác quan (mắt nhìn, tay sờ) để tả sinh động hơn.",
            example: {
                label: "Ví dụ",
                problem: "Viết đoạn văn ngắn (4–5 câu) tả chiếc cặp sách của em.",
                solution: [
                    "Mở đoạn: Chiếc cặp sách này là món quà mẹ tặng em nhân dịp đầu năm học lớp 3.",
                    "Thân đoạn: Cặp có màu xanh dương nổi bật, hình chữ nhật, được làm bằng vải dù chắc chắn. Trên cặp có hình chú gấu bông ngộ nghĩnh. Cặp có ba ngăn: ngăn lớn đựng sách vở, ngăn giữa đựng hộp bút, ngăn nhỏ đựng bình nước.",
                    "Kết đoạn: Em rất yêu quý chiếc cặp và luôn giữ gìn cẩn thận mỗi ngày."
                ],
                conclusion: "Đoạn văn đã tả đủ hình dáng, màu sắc và công dụng của chiếc cặp."
            },
            practice: {
                type: "essay",
                question: "Viết đoạn văn ngắn (4–5 câu) tả chiếc bàn học của em.",
                hint: "Gợi ý: Bàn làm bằng gì? Màu gì? Có ngăn kéo không? Trên bàn có đèn học không? Em có tình cảm gì với chiếc bàn?",
                sampleAnswer: "Học sinh tự viết theo gợi ý, đảm bảo có đủ 3 phần: mở đoạn – thân đoạn – kết đoạn."
            }
        }
    ],

    // ==================== TIẾNG ANH LỚP 3 ====================
    "3_tienganh": [
        {
            id: "3ta-1",
            title: "Greetings & Introduce yourself",
            duration: "12 phút",
            summary: [
                "Chào hỏi: Hello / Hi / Good morning / Good afternoon / Good evening.",
                "Giới thiệu tên: My name is ... / I am ...",
                "Hỏi tên: What is your name? – My name is Lan.",
                "Tạm biệt: Goodbye / Bye / See you later."
            ],
            remember: "Good morning dùng buổi sáng, Good afternoon buổi chiều, Good evening buổi tối.",
            example: {
                label: "Example",
                problem: "Introduce yourself to a new friend: name and greeting.",
                solution: [
                    "Start with a greeting: 'Hello!'",
                    "Say your name: 'My name is Nam.'",
                    "Ask back: 'What is your name?'",
                    "Say goodbye: 'Nice to meet you. Goodbye!'"
                ],
                conclusion: "Hello. My name is Nam. What is your name? Nice to meet you."
            },
            practice: {
                type: "mcq",
                question: "Choose the correct answer: '_____ is your name?' – 'My name is Lan.'",
                options: ["A. What", "B. Who", "C. Where", "D. When"],
                answerIndex: 0,
                explanation: "'What is your name?' là câu hỏi tên thông dụng."
            }
        },
        {
            id: "3ta-2",
            title: "Numbers 1–20 & Classroom objects",
            duration: "12 phút",
            summary: [
                "Số đếm 1–20: one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty.",
                "Đồ dùng học tập: pen, pencil, ruler, eraser, notebook, book, bag, crayon.",
                "Hỏi đồ vật: What is this? – It is a pen."
            ],
            remember: "Số 13–19 thường có đuôi '-teen': thirteen, fourteen, fifteen...",
            example: {
                label: "Example",
                problem: "Ask and answer about a classroom object.",
                solution: [
                    "Question: 'What is this?'",
                    "Answer: 'It is a ruler.'",
                    "Question: 'What are these?'",
                    "Answer: 'They are notebooks.'"
                ],
                conclusion: "What is this? – It is a ruler."
            },
            practice: {
                type: "mcq",
                question: "Choose the correct word: 'I use a _____ to write.'",
                options: ["A. ruler", "B. pen", "C. eraser", "D. bag"],
                answerIndex: 1,
                explanation: "Bút (pen) dùng để viết."
            }
        }
    ],

    // ==================== TỰ NHIÊN & XÃ HỘI LỚP 3 ====================
    "3_tnxh": [
        {
            id: "3tn-1",
            title: "Cơ quan hô hấp",
            duration: "12 phút",
            summary: [
                "Cơ quan hô hấp gồm: mũi, khí quản, phế quản và hai lá phổi.",
                "Khi hít vào: không khí đi qua mũi → khí quản → phế quản → phổi.",
                "Khi thở ra: không khí đi từ phổi ra ngoài theo đường ngược lại.",
                "Cần giữ sạch mũi, họng và không khí nơi ở để bảo vệ cơ quan hô hấp."
            ],
            remember: "Mũi có chức năng làm ấm, làm ẩm và lọc sạch không khí trước khi vào phổi.",
            example: {
                label: "Ví dụ",
                problem: "Kể tên các bộ phận của cơ quan hô hấp.",
                solution: [
                    "Quan sát hình vẽ cơ quan hô hấp.",
                    "Các bộ phận chính gồm: mũi, khí quản, phế quản, phổi.",
                    "Không khí đi vào mũi → khí quản → phế quản → phổi."
                ],
                conclusion: "Cơ quan hô hấp gồm mũi, khí quản, phế quản và hai lá phổi."
            },
            practice: {
                type: "mcq",
                question: "Khi hít vào, không khí đi theo thứ tự nào?",
                options: [
                    "A. Phổi → khí quản → mũi",
                    "B. Mũi → khí quản → phế quản → phổi",
                    "C. Mũi → phổi → khí quản",
                    "D. Phế quản → mũi → phổi"
                ],
                answerIndex: 1,
                explanation: "Không khí vào mũi → khí quản → phế quản → phổi."
            }
        },
        {
            id: "3tn-2",
            title: "Cơ quan tuần hoàn",
            duration: "12 phút",
            summary: [
                "Cơ quan tuần hoàn gồm: tim và các mạch máu.",
                "Tim co bóp đẩy máu đi khắp cơ thể qua mạch máu.",
                "Máu đưa chất dinh dưỡng và ô-xi đến các cơ quan, mang chất thải đi."
            ],
            remember: "Tim nằm ở lồng ngực, hơi lệch về bên trái.",
            example: {
                label: "Ví dụ",
                problem: "Nêu vai trò của cơ quan tuần hoàn.",
                solution: [
                    "Tim co bóp đẩy máu lưu thông trong mạch máu.",
                    "Máu mang ô-xi và chất dinh dưỡng nuôi cơ thể.",
                    "Máu cũng mang chất thải đến cơ quan bài tiết để thải ra ngoài."
                ],
                conclusion: "Cơ quan tuần hoàn vận chuyển máu, nuôi dưỡng cơ thể và thải chất độc."
            },
            practice: {
                type: "mcq",
                question: "Cơ quan tuần hoàn gồm những bộ phận nào?",
                options: [
                    "A. Mũi và phổi",
                    "B. Tim và mạch máu",
                    "C. Dạ dày và ruột",
                    "D. Thận và bàng quang"
                ],
                answerIndex: 1,
                explanation: "Cơ quan tuần hoàn gồm tim và các mạch máu."
            }
        },
        {
            id: "3tn-3",
            title: "An toàn giao thông đường bộ",
            duration: "10 phút",
            summary: [
                "Người đi bộ phải đi trên vỉa hè hoặc sát mép đường bên phải.",
                "Sang đường phải đi trên vạch kẻ trắng dành cho người đi bộ.",
                "Trẻ em dưới 7 tuổi khi qua đường phải có người lớn dắt.",
                "Không chơi đùa dưới lòng đường."
            ],
            remember: "Nhìn trái – nhìn phải – nhìn lại trái trước khi sang đường.",
            example: {
                label: "Ví dụ",
                problem: "Em cần làm gì khi sang đường?",
                solution: [
                    "Dừng lại ở mép đường.",
                    "Quan sát: nhìn trái, nhìn phải, nhìn lại trái.",
                    "Khi không có xe đến gần, đi trên vạch kẻ trắng dành cho người đi bộ.",
                    "Nếu em dưới 7 tuổi, phải có người lớn dắt qua."
                ],
                conclusion: "Sang đường an toàn: dừng – quan sát – đi trên vạch kẻ – có người lớn nếu còn nhỏ."
            },
            practice: {
                type: "mcq",
                question: "Người đi bộ nên đi ở đâu?",
                options: [
                    "A. Giữa lòng đường",
                    "B. Trên vỉa hè hoặc sát mép đường bên phải",
                    "C. Trên dải phân cách",
                    "D. Đi hàng ba, hàng bốn"
                ],
                answerIndex: 1,
                explanation: "Người đi bộ phải đi trên vỉa hè hoặc sát mép đường bên phải."
            }
        }
    ],

    // ==================== TIN HỌC LỚP 3 ====================
    "3_tinhoc": [
        {
            id: "3th-1",
            title: "Làm quen với máy tính",
            duration: "12 phút",
            summary: [
                "Máy tính gồm 4 bộ phận chính: màn hình, thân máy, bàn phím, chuột.",
                "Màn hình hiển thị thông tin; thân máy xử lý; bàn phím để nhập chữ; chuột để chọn, kéo, thả.",
                "Khi không dùng, tắt máy đúng cách: Start → Shut down."
            ],
            remember: "Nhấn nút nguồn (Power) để bật máy tính.",
            example: {
                label: "Ví dụ",
                problem: "Nêu các bộ phận chính của máy tính để bàn.",
                solution: [
                    "Quan sát máy tính trong phòng học.",
                    "Bộ phận 1: Màn hình – hiển thị hình ảnh, chữ.",
                    "Bộ phận 2: Thân máy – xử lý dữ liệu.",
                    "Bộ phận 3: Bàn phím – nhập chữ, số.",
                    "Bộ phận 4: Chuột – điều khiển con trỏ."
                ],
                conclusion: "Máy tính gồm 4 bộ phận: màn hình, thân máy, bàn phím, chuột."
            },
            practice: {
                type: "mcq",
                question: "Bộ phận nào dùng để nhập chữ và số?",
                options: ["A. Màn hình", "B. Bàn phím", "C. Chuột", "D. Thân máy"],
                answerIndex: 1,
                explanation: "Bàn phím dùng để nhập chữ và số."
            }
        },
        {
            id: "3th-2",
            title: "Bàn phím máy tính – Khu vực chính",
            duration: "12 phút",
            summary: [
                "Bàn phím gồm: hàng phím số, hàng phím trên, hàng phím cơ sở, hàng phím dưới, phím cách (Space).",
                "Hai phím có gờ nhỏ F và J là hai phím cơ sở để đặt ngón trỏ.",
                "Ngón cái đặt lên phím cách (Space)."
            ],
            remember: "Đặt tay đúng vị trí: 2 ngón trỏ lên F và J.",
            example: {
                label: "Ví dụ",
                problem: "Đặt tay đúng vị trí trên bàn phím để gõ chữ.",
                solution: [
                    "Bước 1: Đặt hai ngón trỏ lên phím F và J (có gờ nhỏ).",
                    "Bước 2: Các ngón còn lại đặt lần lượt lên A S D và K L ;.",
                    "Bước 3: Ngón cái đặt lên phím cách (Space).",
                    "Bước 4: Mắt nhìn màn hình, không nhìn bàn phím."
                ],
                conclusion: "Tư thế đúng: hai ngón trỏ lên F, J; ngón cái lên phím cách."
            },
            practice: {
                type: "mcq",
                question: "Hai phím nào có gờ nhỏ giúp đặt ngón trỏ đúng vị trí?",
                options: ["A. A và L", "B. F và J", "C. S và K", "D. D và ;"],
                answerIndex: 1,
                explanation: "F và J là hai phím cơ sở có gờ nhỏ."
            }
        }
    ],

    // ==================== CÔNG NGHỆ LỚP 3 ====================
    "3_congnghe": [
        {
            id: "3cn-1",
            title: "Đồ dùng học tập – Cách sử dụng an toàn",
            duration: "10 phút",
            summary: [
                "Đồ dùng học tập: bút chì, bút mực, thước kẻ, tẩy, kéo, hồ dán...",
                "Kéo là đồ dùng sắc nhọn – cần cẩn thận khi cầm, không đùa nghịch.",
                "Sau khi dùng xong, cất gọn vào hộp bút để bảo quản."
            ],
            remember: "Khi dùng kéo: cầm cán, hướng mũi kéo xuống và tránh xa mặt.",
            example: {
                label: "Ví dụ",
                problem: "Nêu cách sử dụng
