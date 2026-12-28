```javascript
window.LESSON_DATABASE = window.LESSON_DATABASE || {};
Object.assign(window.LESSON_DATABASE, {
  "3_toan": [
    {
      id: "3t-1",
      title: "Bảng nhân, chia 6, 7, 8, 9 & Phép nhân, chia có dư",
      duration: "15 phút",
      summary: [
        "Thuộc lòng các bảng nhân, chia 6, 7, 8, 9 và mối quan hệ: Thừa số × Thừa số = Tích; Số bị chia : Số chia = Thương.",
        "Nhân số có nhiều chữ số với số có 1 chữ số: đặt tính thẳng cột, nhân lần lượt từ phải sang trái.",
        "Chia số có nhiều chữ số cho số có 1 chữ số: đặt tính rồi chia lần lượt từ trái sang phải. Trong phép chia có dư, số dư luôn nhỏ hơn số chia."
      ],
      remember: "Mẹo nhẩm nhanh bảng nhân 9: 9 × n = 10 × n - n. Ví dụ: 9 × 7 = 70 - 7 = 63.",
      example: {
        label: "Ví dụ chuẩn (Đặt tính rồi tính)",
        problem: "a) 124 × 3    |    b) 218 : 3",
        solution: [
          "a) 124 × 3:",
          "   • 3 nhân 4 bằng 12, viết 2 nhớ 1.",
          "   • 3 nhân 2 bằng 6, thêm 1 bằng 7, viết 7.",
          "   • 3 nhân 1 bằng 3, viết 3. Vậy 124 × 3 = 372.",
          "b) 218 : 3:",
          "   • 21 chia 3 được 7, viết 7; 7 × 3 = 21; 21 - 21 = 0.",
          "   • Hạ 8; 8 chia 3 được 2, viết 2; 2 × 3 = 6; 8 - 6 = 2.",
          "   • Vậy 218 : 3 = 72 (dư 2). Kiểm tra: số dư 2 < số chia 3."
        ],
        conclusion: "a) 124 × 3 = 372;  b) 218 : 3 = 72 (dư 2)."
      },
      practice: {
        type: "mcq",
        question: "Kết quả của phép tính 216 : 3 là:",
        options: ["A. 62", "B. 72", "C. 82", "D. 74"],
        answerIndex: 1,
        explanation: "21 : 3 = 7; hạ 6, 6 : 3 = 2 ⇒ 216 : 3 = 72."
      }
    },
    {
      id: "3t-2",
      title: "Một phần mấy (Phân số đơn giản)",
      duration: "12 phút",
      summary: [
        "Chia một hình (hoặc một nhóm đồ vật) thành n phần bằng nhau, lấy 1 phần ta được 1/n (một phần n).",
        "Muốn tìm 1/n của một số, ta lấy số đó chia cho n.",
        "Phân biệt rõ số phần bằng nhau ở mẫu số."
      ],
      remember: "Tìm 1/n của số A = A : n (Ví dụ: 1/4 của 20 là 20 : 4 = 5).",
      example: {
        label: "Ví dụ chuẩn (Bài giải)",
        problem: "Một rổ có 24 quả cam. Mẹ biếu bà 1/4 số cam đó. Hỏi mẹ đã biếu bà bao nhiêu quả cam?",
        solution: [
          "Tóm tắt: Có tất cả 24 quả cam | Biếu bà: 1/4 số cam | Tìm: số quả cam biếu bà.",
          "Bài giải:",
          "Số quả cam mẹ đã biếu bà là:",
          "   24 : 4 = 6 (quả cam)",
          "Đáp số: 6 quả cam."
        ],
        conclusion: "Mẹ đã biếu bà 6 quả cam."
      },
      practice: {
        type: "mcq",
        question: "1/5 của 35 bông hoa là bao nhiêu bông hoa?",
        options: ["A. 5 bông", "B. 6 bông", "C. 7 bông", "D. 8 bông"],
        answerIndex: 2,
        explanation: "Ta lấy 35 : 5 = 7 (bông hoa)."
      }
    },
    {
      id: "3t-3",
      title: "Cộng, trừ, nhân, chia trong phạm vi 10 000",
      duration: "15 phút",
      summary: [
        "Đặt tính sao cho các chữ số cùng hàng (nghìn, trăm, chục, đơn vị) thẳng cột với nhau.",
        "Cộng, trừ, nhân thực hiện từ phải sang trái; chia thực hiện từ trái sang phải.",
        "Kiểm tra lại bằng phép tính ngược (cộng ↔ trừ; nhân ↔ chia)."
      ],
      remember: "Khi cộng/trừ nhớ, luôn cộng thêm 1 (hoặc trừ đi 1) vào hàng liền trước bên trái.",
      example: {
        label: "Ví dụ chuẩn (Đặt tính rồi tính)",
        problem: "a) 2 456 + 1 382    |    b) 5 420 - 1 265",
        solution: [
          "a) 2 456 + 1 382:",
          "   • Hàng đơn vị: 6 + 2 = 8, viết 8.",
          "   • Hàng chục: 5 + 8 = 13, viết 3 nhớ 1.",
          "   • Hàng trăm: 4 + 3 = 7, thêm 1 bằng 8, viết 8.",
          "   • Hàng nghìn: 2 + 1 = 3, viết 3. Kết quả: 3 838.",
          "b) 5 420 - 1 265:",
          "   • 0 không trừ được 5, lấy 10 - 5 = 5, viết 5 nhớ 1.",
          "   • 2 không trừ được 7 (6 thêm 1), lấy 12 - 7 = 5, viết 5 nhớ 1.",
          "   • 4 - 3 (2 thêm 1) = 1, viết 1; 5 - 1 = 4, viết 4. Kết quả: 4 155."
        ],
        conclusion: "a) 3 838;  b) 4 155."
      },
      practice: {
        type: "essay",
        question: "Đặt tính rồi tính: 3 145 × 2 và 4 824 : 4.",
        hint: "Phép nhân làm từ phải sang trái; phép chia làm từ trái sang phải.",
        sampleAnswer: "3 145 × 2 = 6 290; 4 824 : 4 = 1 206."
      }
    },
    {
      id: "3t-4",
      title: "Tính giá trị biểu thức",
      duration: "12 phút",
      summary: [
        "Biểu thức chỉ có cộng, trừ (hoặc chỉ có nhân, chia): thực hiện từ trái sang phải.",
        "Biểu thức có cả cộng, trừ, nhân, chia: nhân, chia trước; cộng, trừ sau.",
        "Biểu thức có dấu ngoặc ( ): thực hiện phép tính trong ngoặc trước."
      ],
      remember: "Thứ tự ưu tiên: Ngoặc ( ) → Nhân / Chia → Cộng / Trừ.",
      example: {
        label: "Ví dụ chuẩn (Trình bày theo từng dòng dấu '=')",
        problem: "Tính giá trị biểu thức: a) 120 + 15 × 4    |    b) (45 + 35) : 8",
        solution: [
          "a) 120 + 15 × 4",
          "   = 120 + 60   (thực hiện nhân trước)",
          "   = 180",
          "b) (45 + 35) : 8",
          "   = 80 : 8     (thực hiện trong ngoặc trước)",
          "   = 10"
        ],
        conclusion: "a) 180;  b) 10."
      },
      practice: {
        type: "essay",
        question: "Tính giá trị biểu thức: (45 + 35) : 8 + 19.",
        hint: "Bước 1: Cộng trong ngoặc. Bước 2: Chia cho 8. Bước 3: Cộng với 19.",
        sampleAnswer: "(45 + 35) : 8 + 19 = 80 : 8 + 19 = 10 + 19 = 29."
      }
    },
    {
      id: "3t-5",
      title: "Đơn vị đo (độ dài, khối lượng, dung tích) & Tiền Việt Nam",
      duration: "15 phút",
      summary: [
        "Độ dài: 1 km = 1 000 m; 1 m = 10 dm = 100 cm = 1 000 mm; 1 cm = 10 mm.",
        "Khối lượng: 1 kg = 1 000 g.  |  Dung tích: 1 l = 1 000 ml.",
        "Tiền Việt Nam: nhận biết các mệnh giá thông dụng (1 000 đ, 2 000 đ, 5 000 đ, 10 000 đ, 20 000 đ, 50 000 đ, 100 000 đ) và tính tiền mua bán."
      ],
      remember: "Trước khi cộng, trừ các đại lượng phải đổi về CÙNG MỘT ĐƠN VỊ đo.",
      example: {
        label: "Ví dụ chuẩn (Đổi đơn vị & Bài giải)",
        problem: "a) Điền số: 2 km 300 m = ... m  |  b) Nam mua quyển vở giá 7 000 đồng, đưa cô bán hàng 10 000 đồng. Hỏi cô bán hàng trả lại bao nhiêu tiền?",
        solution: [
          "a) Ta có 2 km = 2 000 m. Vậy 2 km 300 m = 2 000 m + 300 m = 2 300 m.",
          "b) Bài giải:",
          "   Số tiền cô bán hàng trả lại cho Nam là:",
          "      10 000 - 7 000 = 3 000 (đồng)",
          "   Đáp số: 3 000 đồng."
        ],
        conclusion: "a) 2 300 m;  b) 3 000 đồng."
      },
      practice: {
        type: "mcq",
        question: "3 kg 250 g bằng bao nhiêu gam?",
        options: ["A. 325 g", "B. 3 025 g", "C. 3 250 g", "D. 550 g"],
        answerIndex: 2,
        explanation: "3 kg = 3 000 g ⇒ 3 000 g + 250 g = 3 250 g."
      }
    },
    {
      id: "3t-6",
      title: "Xem đồng hồ, Tháng - Năm & Số La Mã",
      duration: "12 phút",
      summary: [
        "Xem đồng hồ: kim ngắn chỉ giờ, kim dài chỉ phút (mỗi khoảng số là 5 phút). Đọc giờ hơn và giờ kém (từ phút thứ 31 trở đi).",
        "1 năm có 12 tháng: tháng 31 ngày (1, 3, 5, 7, 8, 10, 12); tháng 30 ngày (4, 6, 9, 11); tháng 2 có 28 hoặc 29 ngày.",
        "Số La Mã thường dùng: I (1), II (2), III (3), IV (4), V (5), VI (6), VII (7), VIII (8), IX (9), X (10), XI (11), XII (12), XX (20)."
      ],
      remember: "Quy tắc số La Mã: I đứng trước V hoặc X thì trừ đi 1 (IV = 4, IX = 9); đứng sau thì cộng thêm.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "a) Đồng hồ có kim ngắn qua số 8, kim dài chỉ số 9 là mấy giờ? | b) Viết số 14 bằng số La Mã.",
        solution: [
          "a) Kim dài chỉ số 9 nghĩa là 45 phút (9 × 5 = 45) ⇒ 8 giờ 45 phút, hay còn gọi là 9 giờ kém 15 phút.",
          "b) Ta tách 14 = 10 + 4. Trong số La Mã: 10 là X, 4 là IV ⇒ 14 viết là XIV."
        ],
        conclusion: "a) 8 giờ 45 phút (9 giờ kém 15 phút);  b) XIV."
      },
      practice: {
        type: "mcq",
        question: "Tháng nào sau đây có 30 ngày?",
        options: ["A. Tháng 1", "B. Tháng 3", "C. Tháng 4", "D. Tháng 7"],
        answerIndex: 2,
        explanation: "Các tháng có 30 ngày gồm tháng 4, tháng 6, tháng 9 và tháng 11."
      }
    },
    {
      id: "3t-7",
      title: "Chu vi hình chữ nhật, hình vuông",
      duration: "12 phút",
      summary: [
        "Chu vi hình chữ nhật: P = (dài + rộng) × 2.",
        "Chu vi hình vuông: P = cạnh × 4.",
        "Các cạnh phải cùng đơn vị đo trước khi tính."
      ],
      remember: "Muốn tính chu vi hình chữ nhật, lấy nửa chu vi (dài + rộng) nhân với 2.",
      example: {
        label: "Ví dụ chuẩn (Tóm tắt & Bài giải)",
        problem: "a) Hình chữ nhật dài 8 cm, rộng 5 cm.  |  b) Hình vuông có cạnh 6 cm. Tính chu vi mỗi hình.",
        solution: [
          "a) Bài giải:",
          "   Chu vi hình chữ nhật là:",
          "      (8 + 5) × 2 = 26 (cm)",
          "   Đáp số: 26 cm.",
          "b) Bài giải:",
          "   Chu vi hình vuông là:",
          "      6 × 4 = 24 (cm)",
          "   Đáp số: 24 cm."
        ],
        conclusion: "a) Chu vi hình chữ nhật: 26 cm;  b) Chu vi hình vuông: 24 cm."
      },
      practice: {
        type: "mcq",
        question: "Hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Chu vi là:",
        options: ["A. 13 cm", "B. 26 cm", "C. 40 cm", "D. 20 cm"],
        answerIndex: 1,
        explanation: "P = (8 + 5) × 2 = 26 (cm)."
      }
    },
    {
      id: "3t-8",
      title: "Diện tích hình chữ nhật, hình vuông",
      duration: "12 phút",
      summary: [
        "Diện tích hình chữ nhật: S = dài × rộng.",
        "Diện tích hình vuông: S = cạnh × cạnh.",
        "Đơn vị diện tích: cm², dm², m²."
      ],
      remember: "Phân biệt rõ chu vi (đơn vị cm, m) và diện tích (đơn vị cm², m²).",
      example: {
        label: "Ví dụ chuẩn (Tóm tắt & Bài giải)",
        problem: "a) Hình chữ nhật dài 9 cm, rộng 4 cm.  |  b) Hình vuông cạnh 6 cm. Tính diện tích mỗi hình.",
        solution: [
          "a) Bài giải:",
          "   Diện tích hình chữ nhật là:",
          "      9 × 4 = 36 (cm²)",
          "   Đáp số: 36 cm².",
          "b) Bài giải:",
          "   Diện tích hình vuông là:",
          "      6 × 6 = 36 (cm²)",
          "   Đáp số: 36 cm²."
        ],
        conclusion: "a) Diện tích hình chữ nhật: 36 cm²;  b) Diện tích hình vuông: 36 cm²."
      },
      practice: {
        type: "mcq",
        question: "Hình chữ nhật dài 9 cm, rộng 4 cm. Diện tích là:",
        options: ["A. 13 cm²", "B. 26 cm²", "C. 36 cm²", "D. 40 cm²"],
        answerIndex: 2,
        explanation: "S = 9 × 4 = 36 (cm²)."
      }
    },
    {
      id: "3t-9",
      title: "Bài toán giải bằng hai phép tính",
      duration: "15 phút",
      summary: [
        "Bước 1: Đọc kỹ đề, xác định cái đã cho và cái cần tìm.",
        "Bước 2: Tóm tắt bằng lời hoặc sơ đồ đoạn thẳng.",
        "Bước 3: Trình bày Bài giải gồm 2 lời giải tương ứng 2 phép tính, ghi đúng đơn vị và Đáp số."
      ],
      remember: "Phép tính thứ 1 luôn tìm đại lượng trung gian để dùng cho phép tính thứ 2.",
      example: {
        label: "Ví dụ chuẩn (Tóm tắt & Bài giải)",
        problem: "An có 12 viên bi. Bình có nhiều hơn An 5 viên bi. Hỏi cả hai bạn có tất cả bao nhiêu viên bi?",
        solution: [
          "Tóm tắt: An: 12 viên bi | Bình: nhiều hơn An 5 viên bi | Cả hai bạn: ... viên bi?",
          "Bài giải:",
          "Số viên bi của Bình là:",
          "   12 + 5 = 17 (viên bi)",
          "Số viên bi của cả hai bạn là:",
          "   12 + 17 = 29 (viên bi)",
          "Đáp số: 29 viên bi."
        ],
        conclusion: "Cả hai bạn có 29 viên bi."
      },
      practice: {
        type: "essay",
        question: "Mẹ có 24 quả cam. Mẹ biếu bà 8 quả, sau đó mua thêm 6 quả. Hỏi mẹ có tất cả bao nhiêu quả cam?",
        hint: "Bước 1: Tính số cam còn lại sau khi biếu bà. Bước 2: Cộng thêm số cam mua thêm.",
        sampleAnswer: "Số cam còn lại: 24 - 8 = 16 (quả). Số cam mẹ có tất cả: 16 + 6 = 22 (quả). Đáp số: 22 quả cam."
      }
    },
    {
      id: "3t-10",
      title: "Thống kê số liệu & Khả năng xảy ra của một sự kiện",
      duration: "10 phút",
      summary: [
        "Thu thập, phân loại, kiểm đếm và đọc thông tin từ bảng số liệu.",
        "Mô tả khả năng xảy ra của một sự kiện bằng các từ: chắc chắn, có thể, không thể."
      ],
      remember: "Sự kiện luôn luôn đúng là 'chắc chắn'; không bao giờ xảy ra là 'không thể'; còn lại là 'có thể'.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "Trong hộp kín chỉ có 5 quả bóng màu đỏ. Khi nhắm mắt lấy ra 1 quả bóng, hãy mô tả khả năng lấy được bóng đỏ và bóng xanh.",
        solution: [
          "• Vì trong hộp chỉ toàn bóng đỏ nên lấy được quả bóng màu đỏ là: CHẮC CHẮN.",
          "• Vì trong hộp không có bóng xanh nên lấy được quả bóng màu xanh là: KHÔNG THỂ."
        ],
        conclusion: "Chắc chắn lấy được bóng đỏ; không thể lấy được bóng xanh."
      },
      practice: {
        type: "mcq",
        question: "Tung một đồng xu (có mặt sấp và mặt ngửa). Khả năng xuất hiện mặt ngửa là:",
        options: ["A. Chắc chắn", "B. Có thể", "C. Không thể", "D. Vừa chắc chắn vừa không thể"],
        answerIndex: 1,
        explanation: "Đồng xu có cả mặt sấp và mặt ngửa nên khi tung 'có thể' xuất hiện mặt ngửa."
      }
    }
  ],

  "3_tiengviet": [
    {
      id: "3tv-1",
      title: "Từ chỉ sự vật - hoạt động - đặc điểm",
      duration: "12 phút",
      summary: [
        "Từ chỉ sự vật: tên người, đồ vật, con vật, cây cối, hiện tượng tự nhiên (học sinh, bàn, mèo, hoa, mưa...).",
        "Từ chỉ hoạt động: việc làm, trạng thái vận động (chạy, học, bay, hát...).",
        "Từ chỉ đặc điểm: màu sắc, hình dáng, kích thước, tính chất (xanh, cao, nhỏ, chăm chỉ...)."
      ],
      remember: "Đặt câu hỏi: Ai/Cái gì? (sự vật); Làm gì? (hoạt động); Thế nào? (đặc điểm).",
      example: {
        label: "Ví dụ",
        problem: "Phân loại từ in đậm trong câu: 'Chú mèo mướp **trắng** đang **bắt** **chuột**.'",
        solution: [
          "• 'chuột': tên con vật → từ chỉ sự vật.",
          "• 'bắt': việc làm → từ chỉ hoạt động.",
          "• 'trắng': màu sắc → từ chỉ đặc điểm."
        ],
        conclusion: "Sự vật: chuột; Hoạt động: bắt; Đặc điểm: trắng."
      },
      practice: {
        type: "mcq",
        question: "Nhóm từ nào sau đây chỉ toàn từ chỉ hoạt động?",
        options: ["A. bàn, ghế, sách", "B. chạy, nhảy, viết", "C. đỏ, đẹp, cao", "D. cô giáo, học sinh, bác sĩ"],
        answerIndex: 1,
        explanation: "Chạy, nhảy, viết đều là các từ chỉ hoạt động."
      }
    },
    {
      id: "3tv-2",
      title: "So sánh - Nhân hóa trong câu văn",
      duration: "15 phút",
      summary: [
        "So sánh: đối chiếu sự vật này với sự vật khác có nét tương đồng, dùng từ: như, tựa, là...",
        "Nhân hóa: gọi hoặc tả con vật, đồ vật bằng từ ngữ vốn dùng cho con người.",
        "Tác dụng: làm câu văn sinh động, gợi hình, gợi cảm."
      ],
      remember: "Từ so sánh thường gặp: như, tựa, là, giống, hơn, kém.",
      example: {
        label: "Ví dụ",
        problem: "Tìm biện pháp nhân hóa trong câu: 'Chú gà trống gáy vang báo hiệu trời sáng.'",
        solution: [
          "• Từ 'chú' dùng gọi con người, ở đây gọi con gà trống → nhân hóa.",
          "• Từ 'gáy vang báo hiệu' là hành động tả giống con người → nhân hóa.",
          "• Tác dụng: làm hình ảnh con gà trống gần gũi, sinh động."
        ],
        conclusion: "Câu văn dùng biện pháp nhân hóa để tả con gà trống."
      },
      practice: {
        type: "essay",
        question: "Đặt một câu văn có sử dụng biện pháp so sánh để tả mặt trời buổi sáng.",
        hint: "Gợi ý: Mặt trời mọc đỏ ửng như ... (quả cầu lửa, lòng đỏ trứng gà...).",
        sampleAnswer: "Mặt trời buổi sáng nhô lên đỏ ửng như một quả cầu lửa khổng lồ."
      }
    },
    {
      id: "3tv-3",
      title: "Câu kể - Câu hỏi - Câu cảm - Câu khiến & Dấu câu",
      duration: "12 phút",
      summary: [
        "Câu kể: kể, tả, giới thiệu; cuối câu có dấu chấm (.).",
        "Câu hỏi: hỏi điều chưa biết; cuối câu có dấu chấm hỏi (?).",
        "Câu cảm: bộc lộ cảm xúc; cuối câu có dấu chấm than (!).",
        "Câu khiến: yêu cầu, đề nghị; cuối câu có dấu chấm than (!) hoặc dấu chấm (.).",
        "Dấu phẩy (,): ngăn cách các bộ phận cùng chức vụ hoặc trạng ngữ trong câu."
      ],
      remember: "Chấm (.) → kể; Chấm hỏi (?) → hỏi; Chấm than (!) → cảm hoặc khiến.",
      example: {
        label: "Ví dụ",
        problem: "Xác định kiểu câu: (a) Bạn Nam là học sinh giỏi. (b) Bạn có đi học không? (c) Ôi, cảnh đẹp quá!",
        solution: [
          "• Câu (a): giới thiệu → câu kể.",
          "• Câu (b): hỏi, có dấu chấm hỏi → câu hỏi.",
          "• Câu (c): bộc lộ cảm xúc → câu cảm."
        ],
        conclusion: "(a) Câu kể; (b) Câu hỏi; (c) Câu cảm."
      },
      practice: {
        type: "mcq",
        question: "Câu nào sau đây là câu khiến?",
        options: ["A. Trời hôm nay đẹp quá!", "B. Em hãy chăm chỉ học bài nhé!", "C. Bạn tên là gì?", "D. Mẹ em là giáo viên."],
        answerIndex: 1,
        explanation: "Câu 'Em hãy chăm chỉ học bài nhé!' dùng để yêu cầu, đề nghị → câu khiến."
      }
    },
    {
      id: "3tv-4",
      title: "Tập làm văn: Viết đoạn văn tả đồ vật",
      duration: "20 phút",
      summary: [
        "Mở đoạn: Giới thiệu đồ vật định tả.",
        "Thân đoạn: Tả hình dáng, màu sắc, kích thước, chất liệu và công dụng.",
        "Kết đoạn: Nêu tình cảm của em với đồ vật đó."
      ],
      remember: "Quan sát kỹ bằng nhiều giác quan để tả sinh động hơn.",
      example: {
        label: "Ví dụ",
        problem: "Viết đoạn văn ngắn (4-5 câu) tả chiếc cặp sách của em.",
        solution: [
          "Mở đoạn: Chiếc cặp sách này là món quà mẹ tặng em nhân dịp đầu năm học lớp 3.",
          "Thân đoạn: Cặp có màu xanh dương nổi bật, hình chữ nhật, làm bằng vải dù chắc chắn. Trên cặp có hình chú gấu bông ngộ nghĩnh.",
          "Kết đoạn: Em rất yêu quý chiếc cặp và luôn giữ gìn cẩn thận."
        ],
        conclusion: "Đoạn văn đã tả đủ hình dáng, màu sắc và công dụng của chiếc cặp."
      },
      practice: {
        type: "essay",
        question: "Viết đoạn văn ngắn (4-5 câu) tả chiếc bàn học của em.",
        hint: "Gợi ý: Bàn làm bằng gì? Màu gì? Có ngăn kéo không? Em giữ gìn bàn thế nào?",
        sampleAnswer: "Học sinh tự viết theo gợi ý."
      }
    }
  ],

  "3_tienganh": [
    {
      id: "3ta-1",
      title: "Greetings & Introduce yourself",
      duration: "12 phút",
      summary: [
        "Chào hỏi: Hello / Hi / Good morning / Good afternoon / Good evening.",
        "Giới thiệu tên: My name is ... / I am ...",
        "Hỏi tên: What is your name? - My name is Lan.",
        "Tạm biệt: Goodbye / Bye / See you later."
      ],
      remember: "Good morning buổi sáng, Good afternoon buổi chiều, Good evening buổi tối.",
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
        question: "Choose the correct answer: '_____ is your name?' - 'My name is Lan.'",
        options: ["A. What", "B. Who", "C. Where", "D. When"],
        answerIndex: 0,
        explanation: "'What is your name?' là câu hỏi tên thông dụng."
      }
    },
    {
      id: "3ta-2",
      title: "Numbers 1-20 & Classroom objects",
      duration: "12 phút",
      summary: [
        "Số đếm 1-20: one, two, three... twenty.",
        "Đồ dùng học tập: pen, pencil, ruler, eraser, notebook, book, bag, crayon.",
        "Hỏi đồ vật: What is this? - It is a pen. / What are these? - They are books."
      ],
      remember: "Số 13-19 thường có đuôi '-teen': thirteen, fourteen, fifteen...",
      example: {
        label: "Example",
        problem: "Ask and answer about a classroom object.",
        solution: [
          "Question: 'What is this?'",
          "Answer: 'It is a ruler.'",
          "Question: 'What are these?'",
          "Answer: 'They are notebooks.'"
        ],
        conclusion: "What is this? - It is a ruler."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct word: 'I use a _____ to write.'",
        options: ["A. ruler", "B. pen", "C. eraser", "D. bag"],
        answerIndex: 1,
        explanation: "Bút (pen) dùng để viết."
      }
    },
    {
      id: "3ta-3",
      title: "My Family & Days of the week",
      duration: "12 phút",
      summary: [
        "Từ vựng gia đình: father, mother, brother, sister, grandfather, grandmother.",
        "Giới thiệu thành viên: This is my mother. / She is a teacher.",
        "Các ngày trong tuần: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday."
      ],
      remember: "Dùng giới từ 'on' trước ngày trong tuần (Ví dụ: on Monday).",
      example: {
        label: "Example",
        problem: "Introduce your family member.",
        solution: [
          "Question: 'Who is that?'",
          "Answer: 'That is my father.'",
          "Question: 'What day is it today?'",
          "Answer: 'It is Monday.'"
        ],
        conclusion: "That is my father. Today is Monday."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct word: 'I go to school _____ Monday.'",
        options: ["A. in", "B. at", "C. on", "D. to"],
        answerIndex: 2,
        explanation: "Trước các thứ trong tuần ta dùng giới từ 'on'."
      }
    }
  ],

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
        options: ["A. Phổi → khí quản → mũi", "B. Mũi → khí quản → phế quản → phổi", "C. Mũi → phổi → khí quản", "D. Phế quản → mũi → phổi"],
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
        options: ["A. Mũi và phổi", "B. Tim và mạch máu", "C. Dạ dày và ruột", "D. Thận và bàng quang"],
        answerIndex: 1,
        explanation: "Cơ quan tuần hoàn gồm tim và các mạch máu."
      }
    },
    {
      id: "3tn-3",
      title: "Thực vật & Động vật quanh em",
      duration: "12 phút",
      summary: [
        "Các bộ phận chính của cây: rễ, thân, lá, hoa, quả.",
        "Rễ hút nước và muối khoáng; lá tạo chất dinh dưỡng nhờ ánh sáng mặt trời.",
        "Động vật rất đa dạng, có ích (gà, trâu, cá...) và cần được bảo vệ môi trường sống."
      ],
      remember: "Cây xanh nhả khí ô-xi giúp không khí trong lành.",
      example: {
        label: "Ví dụ",
        problem: "Nêu chức năng chính của rễ cây và lá cây.",
        solution: [
          "Rễ cây: hút nước, muối khoáng từ đất và giữ cho cây đứng vững.",
          "Lá cây: quang hợp tạo chất dinh dưỡng và trao đổi khí cho cây."
        ],
        conclusion: "Rễ hút nước; lá tạo chất dinh dưỡng cho cây."
      },
      practice: {
        type: "mcq",
        question: "Bộ phận nào của cây giúp hút nước và muối khoáng từ đất?",
        options: ["A. Lá", "B. Hoa", "C. Rễ", "D. Quả"],
        answerIndex: 2,
        explanation: "Rễ cây có nhiệm vụ hút nước và muối khoáng."
      }
    },
    {
      id: "3tn-4",
      title: "An toàn giao thông đường bộ",
      duration: "10 phút",
      summary: [
        "Người đi bộ phải đi trên vỉa hè hoặc sát mép đường bên phải.",
        "Sang đường phải đi trên vạch kẻ trắng dành cho người đi bộ.",
        "Trẻ em dưới 7 tuổi khi qua đường phải có người lớn dắt.",
        "Không chơi đùa dưới lòng đường."
      ],
      remember: "Nhìn trái - nhìn phải - nhìn lại trái trước khi sang đường.",
      example: {
        label: "Ví dụ",
        problem: "Em cần làm gì khi sang đường?",
        solution: [
          "Dừng lại ở mép đường.",
          "Quan sát: nhìn trái, nhìn phải, nhìn lại trái.",
          "Khi không có xe đến gần, đi trên vạch kẻ trắng.",
          "Nếu em dưới 7 tuổi, phải có người lớn dắt qua."
        ],
        conclusion: "Sang đường an toàn: dừng - quan sát - đi trên vạch kẻ."
      },
      practice: {
        type: "mcq",
        question: "Người đi bộ nên đi ở đâu?",
        options: ["A. Giữa lòng đường", "B. Trên vỉa hè hoặc sát mép đường bên phải", "C. Trên dải phân cách", "D. Đi hàng ba, hàng bốn"],
        answerIndex: 1,
        explanation: "Người đi bộ phải đi trên vỉa hè hoặc sát mép đường bên phải."
      }
    }
  ],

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
          "Bộ phận 1: Màn hình - hiển thị hình ảnh, chữ.",
          "Bộ phận 2: Thân máy - xử lý dữ liệu.",
          "Bộ phận 3: Bàn phím - nhập chữ, số.",
          "Bộ phận 4: Chuột - điều khiển con trỏ."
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
      title: "Bàn phím máy tính - Khu vực chính",
      duration: "12 phút",
      summary: [
        "Bàn phím gồm: hàng phím số, hàng phím trên, hàng phím cơ sở, hàng phím dưới, phím cách.",
        "Hai phím có gờ nhỏ F và J là hai phím cơ sở để đặt ngón trỏ.",
        "Ngón cái đặt lên phím cách (Space)."
      ],
      remember: "Đặt tay đúng vị trí: 2 ngón trỏ lên F và J.",
      example: {
        label: "Ví dụ",
        problem: "Đặt tay đúng vị trí trên bàn phím để gõ chữ.",
        solution: [
          "Bước 1: Đặt hai ngón trỏ lên phím F và J (có gờ nhỏ).",
          "Bước 2: Các ngón còn lại đặt lần lượt lên A S D và K L ;",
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
    },
    {
      id: "3th-3",
      title: "Sắp xếp & Lưu trữ thông tin (Thư mục)",
      duration: "10 phút",
      summary: [
        "Thông tin trên máy tính được lưu trong tệp (file) và sắp xếp trong thư mục (folder).",
        "Có thể tạo thư mục mới để phân loại hình ảnh, bài học gọn gàng.",
        "Cấu trúc thư mục giống như cây thư mục (thư mục cha chứa thư mục con)."
      ],
      remember: "Sắp xếp thư mục khoa học giúp tìm lại tệp rất nhanh.",
      example: {
        label: "Ví dụ",
        problem: "Em hãy đề xuất cách sắp xếp bài tập môn Toán và Tiếng Việt trên máy tính.",
        solution: [
          "Tạo thư mục cha: 'Lop 3'.",
          "Bên trong tạo 2 thư mục con: 'Toan' và 'Tieng Viet'.",
          "Lưu bài tập từng môn vào đúng thư mục tương ứng."
        ],
        conclusion: "Cây thư mục: Lop 3 → Toan, Tieng Viet."
      },
      practice: {
        type: "mcq",
        question: "Trong máy tính, nơi dùng để chứa và sắp xếp các tệp gọn gàng gọi là gì?",
        options: ["A. Con trỏ", "B. Thư mục (Folder)", "C. Màn hình", "D. Bàn phím"],
        answerIndex: 1,
        explanation: "Thư mục (Folder) dùng để chứa tệp và thư mục con."
      }
    }
  ],

  "3_congnghe": [
    {
      id: "3cn-1",
      title: "Đồ dùng học tập - Cách sử dụng an toàn",
      duration: "10 phút",
      summary: [
        "Đồ dùng học tập: bút chì, bút mực, thước kẻ, tẩy, kéo, hồ dán...",
        "Kéo là đồ dùng sắc nhọn - cần cẩn thận khi cầm, không đùa nghịch.",
        "Sau khi dùng xong, cất gọn vào hộp bút để bảo quản."
      ],
      remember: "Khi dùng kéo: cầm cán, hướng mũi kéo xuống và tránh xa mặt.",
      example: {
        label: "Ví dụ",
        problem: "Nêu cách sử dụng kéo an toàn.",
        solution: [
          "Cầm kéo đúng tay, ngón cái và ngón trỏ luồn vào hai lỗ cán kéo.",
          "Hướng mũi kéo xuống dưới, tránh xa mặt và người xung quanh.",
          "Khi không dùng, đóng mũi kéo lại và cất vào hộp bút."
        ],
        conclusion: "Sử dụng kéo an toàn: cầm đúng cách, hướng mũi xuống, cất gọn sau khi dùng."
      },
      practice: {
        type: "mcq",
        question: "Khi không sử dụng kéo, em nên làm gì?",
        options: ["A. Vứt bừa trên bàn", "B. Cất gọn vào hộp bút", "C. Đưa cho bạn nghịch", "D. Ném xuống sàn"],
        answerIndex: 1,
        explanation: "Cất gọn vào hộp bút để bảo quản và đảm bảo an toàn."
      }
    },
    {
      id: "3cn-2",
      title: "Sử dụng đèn học & Quạt điện an toàn",
      duration: "10 phút",
      summary: [
        "Đèn học đặt bên trái (nếu viết tay phải) để không bị che bóng, bật đủ sáng bảo vệ mắt.",
        "Không chạm tay ướt vào công tắc điện hoặc ổ cắm.",
        "Tắt đèn, tắt quạt khi rời khỏi phòng để tiết kiệm điện và đảm bảo an toàn."
      ],
      remember: "Tay ướt tuyệt đối không chạm vào đồ điện.",
      example: {
        label: "Ví dụ",
        problem: "Em cần ngồi viết bài vào buổi tối, nên đặt đèn học ở phía nào?",
        solution: [
          "Nếu em viết tay phải: đặt đèn học ở phía bên trái, hơi chếch về phía trước.",
          "Lý do: ánh sáng không bị bàn tay phải che bóng xuống trang vở."
        ],
        conclusion: "Đặt đèn bên trái để đủ sáng và không mỏi mắt."
      },
      practice: {
        type: "mcq",
        question: "Hành động nào sau đây là AN TOÀN khi sử dụng điện?",
        options: ["A. Tay ướt bấm công tắc", "B. Tắt quạt khi rời khỏi phòng", "C. Thò tay vào lồng quạt đang quay", "D. Kéo giật dây điện mạnh"],
        answerIndex: 1,
        explanation: "Tắt quạt khi rời phòng vừa an toàn vừa tiết kiệm điện."
      }
    }
  ],

  "3_daoduc": [
    {
      id: "3dd-1",
      title: "Kính trọng thầy cô, yêu quý bạn bè",
      duration: "10 phút",
      summary: [
        "Kính trọng thầy cô: lễ phép chào hỏi, vâng lời dạy bảo, chăm chỉ học tập.",
        "Yêu quý bạn bè: đoàn kết, giúp đỡ nhau trong học tập và vui chơi.",
        "Không trêu chọc, đánh nhau với bạn."
      ],
      remember: "Kính thầy, yêu bạn là truyền thống tốt đẹp của dân tộc Việt Nam.",
      example: {
        label: "Ví dụ",
        problem: "Khi gặp thầy cô giáo ở trường, em cần làm gì?",
        solution: [
          "Em khoanh tay, cúi đầu lễ phép chào: 'Em chào thầy/cô ạ!'",
          "Nếu thầy cô đang bận, em đứng sang một bên nhường đường.",
          "Nếu thầy cô hỏi, em trả lời lễ phép, rõ ràng."
        ],
        conclusion: "Khi gặp thầy cô, em cần lễ phép chào hỏi."
      },
      practice: {
        type: "mcq",
        question: "Khi bạn gặp khó khăn trong học tập, em nên làm gì?",
        options: ["A. Mặc kệ bạn", "B. Giúp đỡ bạn tận tình", "C. Trêu chọc bạn", "D. Nói xấu bạn với người khác"],
        answerIndex: 1,
        explanation: "Yêu quý bạn bè là giúp đỡ nhau trong học tập và vui chơi."
      }
    },
    {
      id: "3dd-2",
      title: "Quan tâm hàng xóm & Tích cực hoàn thành nhiệm vụ",
      duration: "10 phút",
      summary: [
        "Lễ phép chào hỏi, sẵn sàng giúp đỡ hàng xóm láng giềng khi cần.",
        "Giữ trật tự, vệ sinh chung nơi mình sinh sống.",
        "Tự giác hoàn thành nhiệm vụ học tập và việc nhà đúng hạn."
      ],
      remember: "Việc hôm nay chớ để ngày mai.",
      example: {
        label: "Ví dụ",
        problem: "Khi cô hàng xóm nhờ em trông giúp em bé một lát hoặc đưa đồ hộ, em nên làm gì?",
        solution: [
          "Em lễ phép đồng ý nếu việc đó phù hợp với sức của mình.",
          "Hoặc báo lại cho bố mẹ biết để cùng giúp đỡ cô hàng xóm."
        ],
        conclusion: "Quan tâm, giúp đỡ hàng xóm trong khả năng của mình."
      },
      practice: {
        type: "mcq",
        question: "Biểu hiện nào thể hiện em tích cực hoàn thành nhiệm vụ?",
        options: ["A. Đợi mẹ nhắc nhiều lần mới học bài", "B. Tự giác làm xong bài tập rồi mới đi chơi", "C. Bỏ dở việc nhà đang làm", "D. Đổ lỗi cho bạn khi quên làm bài"],
        answerIndex: 1,
        explanation: "Tự giác hoàn thành bài tập đúng hạn là tích cực hoàn thành nhiệm vụ."
      }
    }
  ]
});
```
