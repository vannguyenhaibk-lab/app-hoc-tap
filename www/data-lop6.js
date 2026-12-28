window.LESSON_DATABASE = window.LESSON_DATABASE || {};
Object.assign(window.LESSON_DATABASE, {
  "6_toan": [
    {
      id: "6t-1",
      title: "Tập hợp & Lũy thừa với số mũ tự nhiên",
      duration: "15 phút",
      summary: [
        "Tập hợp là một nhóm các đối tượng xác định. Ký hiệu: ∈ (thuộc), ∉ (không thuộc). VD: A = {1; 2; 3; 4}.",
        "Lũy thừa bậc n của a: aⁿ = a × a × ... × a (n thừa số a). Quy ước: a⁰ = 1 (a ≠ 0); a¹ = a.",
        "Nhân hai lũy thừa cùng cơ số: aᵐ × aⁿ = aᵐ⁺ⁿ. Chia hai lũy thừa cùng cơ số: aᵐ : aⁿ = aᵐ⁻ⁿ (a ≠ 0, m ≥ n).",
        "Thứ tự thực hiện phép tính: Lũy thừa → Nhân/Chia → Cộng/Trừ; ngoặc ( ) → [ ] → { }."
      ],
      remember: "Cùng cơ số: Nhân thì CỘNG mũ, Chia thì TRỪ mũ.",
      example: {
        label: "Ví dụ chuẩn (Trình bày theo từng dòng dấu '=')",
        problem: "a) Viết gọn: 2³ × 2²    |    b) Tính giá trị biểu thức: 5 × 2² - 18 : 3²",
        solution: [
          "a) 2³ × 2² = 2³⁺² = 2⁵ = 32.",
          "b) 5 × 2² - 18 : 3²",
          "   = 5 × 4 - 18 : 9   (tính lũy thừa trước)",
          "   = 20 - 2           (tính nhân, chia trước)",
          "   = 18               (tính cộng, trừ sau)"
        ],
        conclusion: "a) 2⁵ = 32;  b) 18."
      },
      practice: {
        type: "mcq",
        question: "Kết quả của phép tính 3⁴ : 3² là:",
        options: ["A. 3", "B. 6", "C. 9", "D. 27"],
        answerIndex: 2,
        explanation: "3⁴ : 3² = 3⁴⁻² = 3² = 9."
      }
    },
    {
      id: "6t-2",
      title: "Dấu hiệu chia hết & Số nguyên tố",
      duration: "15 phút",
      summary: [
        "Chia hết cho 2: tận cùng là 0, 2, 4, 6, 8. Chia hết cho 5: tận cùng là 0 hoặc 5.",
        "Chia hết cho 3 (hoặc 9): tổng các chữ số chia hết cho 3 (hoặc 9).",
        "Số nguyên tố là số tự nhiên > 1, chỉ có 2 ước là 1 và chính nó (2, 3, 5, 7, 11, 13...). Hợp số có nhiều hơn 2 ước.",
        "Số 0 và 1 không là số nguyên tố cũng không là hợp số. Số 2 là số nguyên tố chẵn duy nhất."
      ],
      remember: "Tận cùng xét 2 và 5; tổng chữ số xét 3 và 9.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "a) Trong các số 1; 9; 15; 17, số nào là số nguyên tố, hợp số? | b) Số 2 430 có chia hết cho cả 2, 3, 5, 9 không?",
        solution: [
          "a) Số 1: không phải số nguyên tố, không phải hợp số.",
          "   • 9 có ước {1; 3; 9} → hợp số; 15 có ước {1; 3; 5; 15} → hợp số.",
          "   • 17 chỉ có ước {1; 17} → số nguyên tố.",
          "b) Số 2 430 có tận cùng là 0 → chia hết cho 2 và 5.",
          "   • Tổng chữ số: 2 + 4 + 3 + 0 = 9, chia hết cho cả 3 và 9."
        ],
        conclusion: "a) Nguyên tố: 17; Hợp số: 9, 15. b) 2 430 chia hết cho cả 2, 3, 5 và 9."
      },
      practice: {
        type: "mcq",
        question: "Số nào sau đây là số nguyên tố?",
        options: ["A. 1", "B. 9", "C. 15", "D. 17"],
        answerIndex: 3,
        explanation: "17 chỉ chia hết cho 1 và 17."
      }
    },
    {
      id: "6t-3",
      title: "ƯCLN & BCNN",
      duration: "18 phút",
      summary: [
        "ƯCLN là số lớn nhất trong tập hợp các ước chung. BCNN là số nhỏ nhất khác 0 trong tập hợp các bội chung.",
        "Tìm ƯCLN: phân tích ra thừa số nguyên tố → chọn thừa số CHUNG với số mũ NHỎ NHẤT.",
        "Tìm BCNN: phân tích ra thừa số nguyên tố → chọn thừa số CHUNG và RIÊNG với số mũ LỚN NHẤT."
      ],
      remember: "ƯCLN chọn chung - mũ nhỏ; BCNN chọn chung và riêng - mũ lớn.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "Tìm ƯCLN(24, 36) và BCNN(24, 36).",
        solution: [
          "Bước 1 - Phân tích ra thừa số nguyên tố:",
          "   24 = 2³ × 3",
          "   36 = 2² × 3²",
          "Bước 2 - Chọn thừa số:",
          "   • ƯCLN(24, 36) = 2² × 3 = 12  (chung, mũ nhỏ nhất).",
          "   • BCNN(24, 36) = 2³ × 3² = 72 (chung và riêng, mũ lớn nhất).",
          "Kiểm tra: 12 × 72 = 864 = 24 × 36."
        ],
        conclusion: "ƯCLN(24, 36) = 12; BCNN(24, 36) = 72."
      },
      practice: {
        type: "essay",
        question: "Tìm ƯCLN(18, 30) và BCNN(18, 30).",
        hint: "Phân tích 18 = 2 × 3²; 30 = 2 × 3 × 5. Sau đó chọn thừa số theo quy tắc.",
        sampleAnswer: "ƯCLN(18, 30) = 2 × 3 = 6; BCNN(18, 30) = 2 × 3² × 5 = 90."
      }
    },
    {
      id: "6t-4",
      title: "Phép cộng, trừ, nhân, chia số nguyên",
      duration: "15 phút",
      summary: [
        "Cộng hai số nguyên cùng dấu: cộng giá trị tuyệt đối, giữ nguyên dấu chung.",
        "Cộng hai số nguyên khác dấu: lấy giá trị tuyệt đối lớn trừ nhỏ, dấu theo số có giá trị tuyệt đối lớn hơn.",
        "Trừ số nguyên: a - b = a + (-b). Nhân/chia: cùng dấu → (+); khác dấu → (-)."
      ],
      remember: "Quy tắc dấu khi nhân/chia: (+)×(+) = (+); (-)×(-) = (+); (+)×(-) = (-).",
      example: {
        label: "Ví dụ chuẩn",
        problem: "Tính: a) (-15) + 8    |    b) 7 - (-5)    |    c) (-6) × (-4)",
        solution: [
          "a) (-15) + 8 = -(15 - 8) = -7  (khác dấu, |-15| > |8| nên mang dấu âm).",
          "b) 7 - (-5) = 7 + 5 = 12       (chuyển phép trừ thành cộng số đối).",
          "c) (-6) × (-4) = +(6 × 4) = 24 (hai số cùng dấu âm nên tích dương)."
        ],
        conclusion: "a) -7;  b) 12;  c) 24."
      },
      practice: {
        type: "mcq",
        question: "Kết quả của phép tính (-12) × (-5) là:",
        options: ["A. -60", "B. 60", "C. -17", "D. 17"],
        answerIndex: 1,
        explanation: "Hai số cùng dấu âm nên tích dương: (-12) × (-5) = 60."
      }
    },
    {
      id: "6t-5",
      title: "Phân số - Rút gọn - So sánh & Số thập phân",
      duration: "15 phút",
      summary: [
        "Phân số a/b với a, b ∈ Z, b ≠ 0. Rút gọn: chia cả tử và mẫu cho ƯCLN của chúng.",
        "Phân số tối giản khi ƯCLN(tử, mẫu) = 1. So sánh: quy đồng mẫu dương hoặc so sánh tích chéo.",
        "Tỉ số phần trăm của a và b là (a/b) × 100%."
      ],
      remember: "Muốn tìm m/n của số A, ta tính A × (m/n).",
      example: {
        label: "Ví dụ chuẩn",
        problem: "a) Rút gọn phân số 18/24  |  b) So sánh 3/4 và 5/6",
        solution: [
          "a) Ta có ƯCLN(18, 24) = 6.",
          "   18/24 = (18 : 6) / (24 : 6) = 3/4.",
          "b) Quy đồng mẫu số chung là BCNN(4, 6) = 12:",
          "   3/4 = 9/12;   5/6 = 10/12.",
          "   Vì 9 < 10 nên 9/12 < 10/12 ⇒ 3/4 < 5/6."
        ],
        conclusion: "a) 18/24 = 3/4;  b) 3/4 < 5/6."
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
      id: "6t-6",
      title: "Hình học trực quan & Tính đối xứng",
      duration: "15 phút",
      summary: [
        "Chu vi & diện tích các hình thường gặp: Hình bình hành (S = a × h); Hình thoi (S = ½ × d₁ × d₂); Hình thang (S = ½ × (a + b) × h).",
        "Hình có trục đối xứng: có đường thẳng chia hình thành 2 phần giống hệt nhau khi gấp theo đường đó (VD: hình vuông có 4 trục, hình chữ nhật có 2 trục).",
        "Hình có tâm đối xứng: quay 180° quanh tâm trùng với chính nó (VD: hình bình hành, hình chữ nhật, hình thoi)."
      ],
      remember: "Hình bình hành KHÔNG có trục đối xứng, nhưng CÓ tâm đối xứng (giao điểm 2 đường chéo).",
      example: {
        label: "Ví dụ chuẩn (Tóm tắt & Bài giải)",
        problem: "Một hình thoi có độ dài hai đường chéo lần lượt là 8 cm và 6 cm. Tính diện tích hình thoi.",
        solution: [
          "Tóm tắt: d₁ = 8 cm; d₂ = 6 cm; S = ?",
          "Bài giải:",
          "Diện tích hình thoi là:",
          "   S = (8 × 6) : 2 = 24 (cm²)",
          "Đáp số: 24 cm²."
        ],
        conclusion: "Diện tích hình thoi là 24 cm²."
      },
      practice: {
        type: "mcq",
        question: "Hình nào sau đây có 2 trục đối xứng?",
        options: ["A. Hình tam giác đều", "B. Hình chữ nhật", "C. Hình vuông", "D. Hình bình hành"],
        answerIndex: 1,
        explanation: "Hình chữ nhật có 2 trục đối xứng đi qua trung điểm hai cặp cạnh đối diện."
      }
    },
    {
      id: "6t-7",
      title: "Điểm - Đường thẳng - Đoạn thẳng - Tia - Góc",
      duration: "15 phút",
      summary: [
        "Đường thẳng không bị giới hạn hai phía. Đoạn thẳng AB có độ dài xác định. Tia Ox bị giới hạn tại gốc O.",
        "Trung điểm M của đoạn thẳng AB: M nằm giữa A, B và MA = MB = AB/2.",
        "Góc: nhọn (0° < góc < 90°), vuông (90°), tù (90° < góc < 180°), bẹt (180°)."
      ],
      remember: "Góc vuông = 90°, góc bẹt = 180°.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "Cho đoạn thẳng AB = 8 cm. Gọi M là trung điểm của AB. Tính độ dài MA và MB.",
        solution: [
          "Vì M là trung điểm của đoạn thẳng AB nên:",
          "   MA = MB = AB : 2",
          "Thay số:",
          "   MA = MB = 8 : 2 = 4 (cm).",
          "Đáp số: MA = MB = 4 cm."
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
    },
    {
      id: "6t-8",
      title: "Thống kê dữ liệu & Xác suất thực nghiệm",
      duration: "12 phút",
      summary: [
        "Thu thập, phân loại dữ liệu và biểu diễn bằng bảng thống kê, biểu đồ tranh hoặc biểu đồ cột.",
        "Xác suất thực nghiệm của sự kiện E = (Số lần sự kiện E xảy ra) / (Tổng số lần thực hiện)."
      ],
      remember: "Xác suất thực nghiệm luôn nằm trong khoảng từ 0 đến 1.",
      example: {
        label: "Ví dụ chuẩn",
        problem: "Tung một đồng xu 20 lần, thấy có 11 lần xuất hiện mặt ngửa. Tính xác suất thực nghiệm xuất hiện mặt ngửa.",
        solution: [
          "Số lần thực hiện: 20.",
          "Số lần xuất hiện mặt ngửa: 11.",
          "Xác suất thực nghiệm là: 11 / 20 (hay 0,55 = 55%)."
        ],
        conclusion: "Xác suất thực nghiệm là 11/20 (55%)."
      },
      practice: {
        type: "mcq",
        question: "Gieo một xúc xắc 30 lần, có 6 lần xuất hiện mặt 4 chấm. Xác suất thực nghiệm là:",
        options: ["A. 1/6", "B. 1/5", "C. 1/4", "D. 6/24"],
        answerIndex: 1,
        explanation: "Xác suất thực nghiệm = 6 / 30 = 1/5."
      }
    }
  ],

  "6_nguvan": [
    {
      id: "6nv-1",
      title: "Truyền thuyết - Truyện cổ tích - Truyện đồng thoại",
      duration: "15 phút",
      summary: [
        "Truyền thuyết: kể về nhân vật, sự kiện lịch sử gắn với yếu tố kỳ ảo (VD: Thánh Gióng, Sơn Tinh - Thủy Tinh).",
        "Truyện cổ tích: hai tuyến thiện - ác rõ rệt, kết thúc có hậu (VD: Tấm Cám, Thạch Sanh).",
        "Truyện đồng thoại: nhân vật là loài vật/đồ vật được nhân hóa (VD: Dế Mèn phiêu lưu ký)."
      ],
      remember: "Truyền thuyết gắn với lịch sử; cổ tích thể hiện ước mơ công bằng; đồng thoại dùng thế giới loài vật.",
      example: {
        label: "Ví dụ",
        problem: "Phân tích nhân vật Tấm trong truyện 'Tấm Cám' để làm rõ tuyến nhân vật thiện - ác.",
        solution: [
          "• Tấm là tuyến chính diện (cái thiện): hiền lành, chăm chỉ, hiếu thảo.",
          "• Mẹ con Cám là tuyến phản diện (cái ác): độc ác, tham lam, gian trá.",
          "• Kết thúc có hậu: cái thiện chiến thắng, cái ác bị trừng phạt."
        ],
        conclusion: "Thể hiện ước mơ công bằng xã hội: ở hiền gặp lành."
      },
      practice: {
        type: "essay",
        question: "Kể tên ít nhất 3 truyện cổ tích Việt Nam mà em biết và nêu nhân vật chính của mỗi truyện.",
        hint: "Gợi ý: Tấm Cám, Thạch Sanh, Sọ Dừa, Cây khế...",
        sampleAnswer: "Tấm Cám (Tấm), Thạch Sanh (Thạch Sanh), Sọ Dừa (Sọ Dừa)."
      }
    },
    {
      id: "6nv-2",
      title: "Từ đơn - Từ phức - Từ ghép - Từ láy",
      duration: "12 phút",
      summary: [
        "Từ đơn: chỉ có 1 tiếng (nhà, sách, đi).",
        "Từ ghép: ghép các tiếng có quan hệ về nghĩa (bàn ghế, học sinh).",
        "Từ láy: ghép các tiếng có quan hệ láy âm (lung linh, xinh xinh, mạnh mẽ)."
      ],
      remember: "Từ láy thường lặp lại âm đầu, vần hoặc cả hai.",
      example: {
        label: "Ví dụ",
        problem: "Phân loại các từ: nhà, xinh xinh, học sinh, sách vở, lung linh.",
        solution: [
          "• 'nhà': từ đơn.",
          "• 'học sinh', 'sách vở': từ ghép.",
          "• 'xinh xinh', 'lung linh': từ láy."
        ],
        conclusion: "Từ đơn: nhà; Từ ghép: học sinh, sách vở; Từ láy: xinh xinh, lung linh."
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
      title: "Biện pháp tu từ: So sánh - Nhân hóa - Ẩn dụ - Hoán dụ",
      duration: "15 phút",
      summary: [
        "So sánh: đối chiếu sự vật có nét tương đồng (có từ so sánh: như, là, tựa...).",
        "Nhân hóa: gọi/tả vật bằng từ ngữ dùng cho người.",
        "Ẩn dụ: gọi tên sự vật A bằng B dựa trên nét tương đồng.",
        "Hoán dụ: gọi tên sự vật A bằng B dựa trên quan hệ gần gũi (tương cận)."
      ],
      remember: "Ẩn dụ = tương đồng; Hoán dụ = tương cận.",
      example: {
        label: "Ví dụ",
        problem: "Xác định biện pháp tu từ trong câu: 'Thấy một mặt trời trong lăng rất đỏ.' (Viễn Phương)",
        solution: [
          "• 'Mặt trời' thứ hai dùng để chỉ Bác Hồ.",
          "• Hai sự vật có nét tương đồng: đem lại ánh sáng, sự sống, niềm tin → biện pháp ẩn dụ."
        ],
        conclusion: "Ẩn dụ (mặt trời - Bác Hồ) ca ngợi công lao to lớn của Bác."
      },
      practice: {
        type: "mcq",
        question: "Câu thơ 'Bác đã đi rồi sao Bác ơi!' dùng biện pháp tu từ nào?",
        options: ["A. So sánh", "B. Nhân hóa", "C. Nói giảm - nói tránh", "D. Ẩn dụ"],
        answerIndex: 2,
        explanation: "'Đi' là cách nói giảm - nói tránh để chỉ việc Bác đã mất."
      }
    },
    {
      id: "6nv-4",
      title: "Kể lại một trải nghiệm & Văn miêu tả",
      duration: "15 phút",
      summary: [
        "Kể chuyện trải nghiệm dùng ngôi thứ nhất ('tôi', 'em').",
        "Bố cục 3 phần: Mở bài (giới thiệu trải nghiệm) → Thân bài (diễn biến sự việc) → Kết bài (cảm xúc, bài học).",
        "Kết hợp yếu tố miêu tả và biểu cảm giúp bài viết sinh động."
      ],
      remember: "Chọn trải nghiệm thật đáng nhớ và nêu rõ cảm xúc của bản thân.",
      example: {
        label: "Ví dụ",
        problem: "Lập dàn ý nhanh cho đề: Kể lại một trải nghiệm đáng nhớ với gia đình.",
        solution: [
          "• Mở bài: Giới thiệu chuyến đi chơi hoặc kỷ niệm đáng nhớ.",
          "• Thân bài: Kể trình tự sự việc (chuẩn bị, diễn biến, cao trào).",
          "• Kết bài: Nêu suy nghĩ, tình cảm gắn bó với gia đình."
        ],
        conclusion: "Đủ 3 phần và kể theo ngôi thứ nhất."
      },
      practice: {
        type: "mcq",
        question: "Khi kể lại một trải nghiệm của bản thân, người viết nên dùng ngôi kể nào?",
        options: ["A. Ngôi thứ nhất (tôi, em)", "B. Ngôi thứ hai (bạn, cậu)", "C. Ngôi thứ ba (anh ấy, cô ấy)", "D. Không dùng ngôi kể"],
        answerIndex: 0,
        explanation: "Trải nghiệm của bản thân được kể chân thực nhất bằng ngôi thứ nhất."
      }
    }
  ],

  "6_tienganh": [
    {
      id: "6ta-1",
      title: "Present Simple Tense - Thì hiện tại đơn",
      duration: "15 phút",
      summary: [
        "Diễn tả thói quen, sự thật hiển nhiên. Dấu hiệu: always, usually, often, sometimes, never, every day...",
        "Cấu trúc: S + V / V-s(es). Phủ định: S + do/does + not + V. Nghi vấn: Do/Does + S + V?"
      ],
      remember: "He / She / It / danh từ số ít → động từ thêm -s / -es.",
      example: {
        label: "Example",
        problem: "Put the verb in correct form: 'My brother (play) football every Sunday.'",
        solution: [
          "• Subject: 'My brother' (số ít) + 'every Sunday' (hiện tại đơn).",
          "• Verb: 'play' → 'plays'."
        ],
        conclusion: "My brother plays football every Sunday."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct answer: 'She _____ to school by bike every day.'",
        options: ["A. go", "B. goes", "C. going", "D. went"],
        answerIndex: 1,
        explanation: "Chủ ngữ 'She' là ngôi thứ 3 số ít → thêm -es: goes."
      }
    },
    {
      id: "6ta-2",
      title: "Present Continuous Tense - Thì hiện tại tiếp diễn",
      duration: "15 phút",
      summary: [
        "Diễn tả hành động đang xảy ra ngay lúc nói. Dấu hiệu: now, at the moment, Look!, Listen!...",
        "Cấu trúc: S + am/is/are + V-ing."
      ],
      remember: "am - I; is - he/she/it; are - you/we/they.",
      example: {
        label: "Example",
        problem: "Complete: 'Look! The children (play) soccer in the yard.'",
        solution: [
          "• Sign: 'Look!' → hiện tại tiếp diễn.",
          "• 'The children' (số nhiều) → 'are playing'."
        ],
        conclusion: "Look! The children are playing soccer in the yard."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct answer: 'Listen! Someone _____ at the door.'",
        options: ["A. knocks", "B. knocked", "C. is knocking", "D. knock"],
        answerIndex: 2,
        explanation: "'Listen!' là dấu hiệu hiện tại tiếp diễn → 'is knocking'."
      }
    },
    {
      id: "6ta-3",
      title: "Comparatives & Superlatives - So sánh hơn và nhất",
      duration: "15 phút",
      summary: [
        "Tính từ ngắn: adj-er + than / the + adj-est.",
        "Tính từ dài: more + adj + than / the most + adj."
      ],
      remember: "Gấp đôi phụ âm cuối với từ 1 âm tiết kết thúc bằng 1 nguyên âm + 1 phụ âm (big → bigger → the biggest).",
      example: {
        label: "Example",
        problem: "Complete: 'My house is _____ (big) than yours. It is _____ (big) house in the village.'",
        solution: [
          "• So sánh hơn: bigger.",
          "• So sánh nhất: the biggest."
        ],
        conclusion: "My house is bigger than yours. It is the biggest house in the village."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct answer: 'This is _____ book I have ever read.'",
        options: ["A. interesting", "B. more interesting", "C. the most interesting", "D. interestinger"],
        answerIndex: 2,
        explanation: "So sánh nhất với tính từ dài → 'the most interesting'."
      }
    },
    {
      id: "6ta-4",
      title: "Some / Any / Should / Must",
      duration: "12 phút",
      summary: [
        "'some' dùng trong câu khẳng định; 'any' dùng trong câu phủ định và nghi vấn.",
        "'should' (nên) dùng để đưa ra lời khuyên; 'must' (phải) chỉ nghĩa vụ, quy định."
      ],
      remember: "Sau should / must / can luôn là động từ nguyên mẫu (V0).",
      example: {
        label: "Example",
        problem: "Choose: 'You _____ (should/mustn't) brush your teeth every day.'",
        solution: ["• Đây là lời khuyên tốt cho sức khỏe → dùng 'should'."],
        conclusion: "You should brush your teeth every day."
      },
      practice: {
        type: "mcq",
        question: "Choose the correct word: 'There isn't _____ milk in the fridge.'",
        options: ["A. some", "B. any", "C. a", "D. many"],
        answerIndex: 1,
        explanation: "Câu phủ định với danh từ không đếm được 'milk' dùng 'any'."
      }
    }
  ],

  "6_khtn": [
    {
      id: "6kh-1",
      title: "Đo độ dài - Thể tích - Khối lượng",
      duration: "15 phút",
      summary: [
        "Đo độ dài: thước (m, cm, mm). Đo thể tích lỏng: bình chia độ (L, ml, cm³). Đo khối lượng: cân (kg, g).",
        "Đặt mắt vuông góc với vạch chia khi đọc kết quả."
      ],
      remember: "1 lít = 1 dm³ = 1 000 ml = 1 000 cm³.",
      example: {
        label: "Ví dụ",
        problem: "Bình chia độ chứa 60 cm³ nước. Thả chìm viên đá, mực nước lên 85 cm³. Tính thể tích viên đá.",
        solution: ["V = V₂ - V₁ = 85 - 60 = 25 (cm³)."],
        conclusion: "Thể tích viên đá là 25 cm³."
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
      title: "Tế bào & Phân loại thế giới sống",
      duration: "15 phút",
      summary: [
        "Tế bào là đơn vị cơ bản của sự sống. Gồm cơ thể đơn bào (1 tế bào) và đa bào (nhiều tế bào).",
        "5 giới sinh vật: Khởi sinh, Nguyên sinh, Nấm, Thực vật, Động vật."
      ],
      remember: "Vi khuẩn thuộc giới Khởi sinh (tế bào nhân sơ).",
      example: {
        label: "Ví dụ",
        problem: "So sánh cơ thể đơn bào và cơ thể đa bào.",
        solution: [
          "• Đơn bào: 1 tế bào đảm nhận mọi chức năng sống (vi khuẩn, trùng roi).",
          "• Đa bào: nhiều tế bào phân hóa thành mô, cơ quan (cây bàng, con người)."
        ],
        conclusion: "Khác biệt ở số lượng tế bào và sự phân hóa chức năng."
      },
      practice: {
        type: "mcq",
        question: "Sinh vật nào sau đây là cơ thể đơn bào?",
        options: ["A. Con mèo", "B. Cây bàng", "C. Vi khuẩn", "D. Con người"],
        answerIndex: 2,
        explanation: "Vi khuẩn chỉ gồm 1 tế bào."
      }
    },
    {
      id: "6kh-3",
      title: "Sự chuyển thể của chất",
      duration: "12 phút",
      summary: [
        "Nóng chảy: rắn → lỏng. Đông đặc: lỏng → rắn.",
        "Bay hơi: lỏng → khí. Ngưng tụ: khí → lỏng."
      ],
      remember: "Các quá trình chuyển thể đều đi kèm trao đổi nhiệt.",
      example: {
        label: "Ví dụ",
        problem: "Vì sao bên ngoài ly nước đá có các giọt nước?",
        solution: ["Hơi nước trong không khí gặp thành ly lạnh → ngưng tụ thành giọt nước."],
        conclusion: "Đó là hiện tượng ngưng tụ (khí → lỏng)."
      },
      practice: {
        type: "mcq",
        question: "Hiện tượng nước đá tan thành nước lỏng gọi là:",
        options: ["A. Sự đông đặc", "B. Sự nóng chảy", "C. Sự bay hơi", "D. Sự ngưng tụ"],
        answerIndex: 1,
        explanation: "Rắn → lỏng là sự nóng chảy."
      }
    },
    {
      id: "6kh-4",
      title: "Lực & Năng lượng",
      duration: "15 phút",
      summary: [
        "Lực có thể làm vật biến dạng hoặc thay đổi chuyển động. Đơn vị đo lực là Newton (N).",
        "Lực ma sát cản trở chuyển động trượt/lăn giữa hai bề mặt tiếp xúc.",
        "Các dạng năng lượng: cơ năng, nhiệt năng, điện năng, quang năng, hóa năng."
      ],
      remember: "Trọng lực là lực hút của Trái Đất tác dụng lên vật, có phương thẳng đứng, chiều hướng xuống dưới.",
      example: {
        label: "Ví dụ",
        problem: "Vì sao đế giày thể thao thường có các rãnh khía?",
        solution: ["Các rãnh khía giúp tăng lực ma sát giữa đế giày và mặt đất, chống trơn trượt khi chạy."],
        conclusion: "Rãnh khía giúp tăng ma sát có lợi."
      },
      practice: {
        type: "mcq",
        question: "Đơn vị đo lực trong hệ SI là gì?",
        options: ["A. Ki-lô-gam (kg)", "B. Mét (m)", "C. Niutơn (N)", "D. Jun (J)"],
        answerIndex: 2,
        explanation: "Lực có đơn vị đo là Niutơn (N)."
      }
    }
  ],

  "6_lsdl": [
    {
      id: "6ls-1",
      title: "Lịch sử: Tư liệu lịch sử & Xã hội nguyên thủy - Cổ đại",
      duration: "15 phút",
      summary: [
        "4 loại tư liệu lịch sử: hiện vật, chữ viết, truyền miệng, tư liệu gốc (tin cậy nhất).",
        "Các quốc gia cổ đại phương Đông (Ai Cập, Lưỡng Hà, Ấn Độ, Trung Quốc) hình thành trên lưu vực sông lớn; phương Tây (Hy Lạp, La Mã) gắn với biển."
      ],
      remember: "Nền văn minh Ai Cập gắn liền với sông Nin và Kim tự tháp.",
      example: {
        label: "Ví dụ",
        problem: "Nêu ví dụ về tư liệu hiện vật và tư liệu truyền miệng.",
        solution: [
          "• Hiện vật: trống đồng Đông Sơn, rìu đá.",
          "• Truyền miệng: truyền thuyết Thánh Gióng, Sơn Tinh - Thủy Tinh."
        ],
        conclusion: "Tư liệu gốc luôn có giá trị tin cậy cao nhất."
      },
      practice: {
        type: "mcq",
        question: "Tư liệu nào có giá trị tin cậy cao nhất khi tìm hiểu lịch sử?",
        options: ["A. Truyền thuyết dân gian", "B. Tư liệu gốc", "C. Bài văn mẫu", "D. Lời kể truyền miệng"],
        answerIndex: 1,
        explanation: "Tư liệu gốc ra đời ngay khi sự kiện diễn ra."
      }
    },
    {
      id: "6ls-2",
      title: "Địa lí: Bản đồ, Kinh vĩ độ & Trái Đất",
      duration: "15 phút",
      summary: [
        "Hệ thống kinh tuyến (nối Bắc - Nam) và vĩ tuyến (vuông góc kinh tuyến; đường dài nhất là Xích đạo 0°).",
        "Trái Đất tự quay quanh trục (gây ra ngày và đêm, 24 giờ) và quay quanh Mặt Trời (gây ra 4 mùa)."
      ],
      remember: "Kinh tuyến gốc 0° đi qua đài thiên văn Greenwich (Anh).",
      example: {
        label: "Ví dụ",
        problem: "Trái Đất tự quay quanh trục từ hướng nào sang hướng nào?",
        solution: ["Trái Đất tự quay quanh trục theo hướng từ Tây sang Đông, tạo nên hiện tượng ngày và đêm luân phiên."],
        conclusion: "Từ Tây sang Đông."
      },
      practice: {
        type: "mcq",
        question: "Hệ quả chính của chuyển động tự quay quanh trục của Trái Đất là gì?",
        options: ["A. Bốn mùa rõ rệt", "B. Hiện tượng ngày và đêm luân phiên", "C. Động đất và núi lửa", "D. Thủy triều"],
        answerIndex: 1,
        explanation: "Trái Đất tự quay quanh trục tạo ra ngày và đêm."
      }
    }
  ],

  "6_gdcd": [
    {
      id: "6gd-1",
      title: "Truyền thống gia đình & Yêu thương con người",
      duration: "12 phút",
      summary: [
        "Tự hào, giữ gìn và phát huy truyền thống tốt đẹp của gia đình, dòng họ.",
        "Yêu thương con người: biết quan tâm, giúp đỡ, chia sẻ với người xung quanh."
      ],
      remember: "Yêu thương con người thể hiện từ những hành động nhỏ hằng ngày.",
      example: {
        label: "Ví dụ",
        problem: "Nêu việc làm phát huy truyền thống hiếu học của gia đình.",
        solution: ["Chăm chỉ học tập, kính trọng thầy cô, giúp đỡ em nhỏ học bài."],
        conclusion: "Học tập tốt và sống biết ơn."
      },
      practice: {
        type: "mcq",
        question: "Việc làm nào thể hiện sự phát huy truyền thống gia đình, dòng họ?",
        options: ["A. Chỉ lo cho bản thân", "B. Chăm chỉ học tập, kính trọng ông bà, cha mẹ", "C. Nói xấu gia đình", "D. Bỏ học đi chơi"],
        answerIndex: 1,
        explanation: "Chăm ngoan, hiếu thảo là phát huy truyền thống tốt đẹp."
      }
    },
    {
      id: "6gd-2",
      title: "Siêng năng, kiên trì & Tự lập",
      duration: "12 phút",
      summary: [
        "Siêng năng: cần cù, tự giác làm việc thường xuyên. Kiên trì: quyết tâm làm đến cùng dù gặp khó khăn.",
        "Tự lập: tự làm lấy công việc của mình, không ỷ lại vào người khác."
      ],
      remember: "Có công mài sắt, có ngày nên kim.",
      example: {
        label: "Ví dụ",
        problem: "Em sẽ làm gì khi gặp một bài Toán khó?",
        solution: ["Đọc kỹ lại đề, xem lại công thức, thử giải từng bước hoặc hỏi gợi ý từ thầy cô thay vì chép bài bạn."],
        conclusion: "Đó là biểu hiện của siêng năng, kiên trì và tự lập."
      },
      practice: {
        type: "mcq",
        question: "Biểu hiện nào sau đây thể hiện tính tự lập?",
        options: ["A. Nhờ mẹ soạn sách vở mỗi tối", "B. Tự giác chuẩn bị đồ dùng học tập và gấp chăn màn", "C. Chép bài của bạn", "D. Đợi nhắc mới học bài"],
        answerIndex: 1,
        explanation: "Tự làm việc cá nhân của mình là tính tự lập."
      }
    }
  ],

  "6_tinhoc": [
    {
      id: "6th-1",
      title: "Thông tin, Dữ liệu & Mạng máy tính",
      duration: "12 phút",
      summary: [
        "Thông tin là những gì đem lại hiểu biết cho con người. Dữ liệu là thông tin được chứa trong vật mang tin.",
        "Mạng máy tính gồm các thiết bị đầu cuối, thiết bị kết nối và phần mềm mạng giúp chia sẻ dữ liệu và tài nguyên."
      ],
      remember: "1 Byte = 8 bit; 1 KB = 1 024 Bytes; 1 MB = 1 024 KB.",
      example: {
        label: "Ví dụ",
        problem: "Phân biệt dữ liệu và thông tin trong bản tin dự báo thời tiết.",
        solution: [
          "• Dữ liệu: con số '32°C', hình ảnh đám mây, chữ 'Hà Nội'.",
          "• Thông tin: biết được hôm nay ở Hà Nội trời nóng và nên mặc đồ thoáng mát."
        ],
        conclusion: "Thông tin được rút ra từ việc xử lý dữ liệu."
      },
      practice: {
        type: "mcq",
        question: "Đơn vị nhỏ nhất dùng để đo dung lượng thông tin trong máy tính là gì?",
        options: ["A. Byte", "B. bit", "C. KB", "D. MB"],
        answerIndex: 1,
        explanation: "bit (0 hoặc 1) là đơn vị nhỏ nhất."
      }
    }
  ],

  "6_congnghe": [
    {
      id: "6cn-1",
      title: "Nhà ở & Bảo quản thực phẩm an toàn",
      duration: "12 phút",
      summary: [
        "Nhà ở giúp bảo vệ con người trước thời tiết và là nơi sinh hoạt gia đình.",
        "Bảo quản thực phẩm đúng cách (làm lạnh, phơi khô, đóng hộp...) giúp giữ chất dinh dưỡng và tránh ngộ độc."
      ],
      remember: "Phân loại thực phẩm sống và chín riêng biệt trong tủ lạnh.",
      example: {
        label: "Ví dụ",
        problem: "Vì sao cần để thịt cá tươi ở ngăn đông tủ lạnh?",
        solution: ["Nhiệt độ thấp làm ức chế sự phát triển của vi khuẩn gây ôi thiu, giúp bảo quản thực phẩm lâu hơn."],
        conclusion: "Bảo quản lạnh giữ thực phẩm tươi ngon và an toàn."
      },
      practice: {
        type: "mcq",
        question: "Biện pháp nào KHÔNG giúp bảo quản thực phẩm lâu hỏng?",
        options: ["A. Làm lạnh", "B. Phơi khô", "C. Để ngoài nắng nóng không che đậy", "D. Đóng hộp"],
        answerIndex: 2,
        explanation: "Để ngoài nắng nóng không che đậy dễ bị vi khuẩn xâm nhập và ôi thiu."
      }
    }
  ]
});
