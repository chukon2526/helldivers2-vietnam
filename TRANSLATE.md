# Hướng dẫn dịch: Helldivers 2 Vietnam

File này là hướng dẫn cho người hoặc AI cập nhật bản dịch. Bản dịch tự động chạy bằng GitHub Actions (`.github/workflows/translate.yml`) gọi Gemini qua `scripts/translate-gemini.mjs`, dùng đúng file này làm chỉ dẫn.

## Quy trình mỗi lượt

1. `node scripts/pending.mjs`: ghi các đoạn chưa dịch vào `tmp/pending.json`.
2. Nếu in ra "Không có gì mới cần dịch" thì dừng.
3. Mở `tmp/pending.json`, điền trường `"vi"` cho từng mục theo bảng thuật ngữ và giọng văn dưới đây. Không sửa `key` và `en`.
4. `node scripts/merge.mjs`: gộp vào `data/translations.json`. Script sẽ bỏ qua mục có số thẻ `<i=…>` không khớp bản gốc.
5. Commit `data/translations.json` (không commit thư mục `tmp/`).

## Quy tắc định dạng

- **Giữ nguyên mọi thẻ** `<i=1>…</i>`, `<i=3>…</i>`: cùng số lượng, cùng số hiệu. Chỉ dịch chữ bên trong thẻ.
- Giữ nguyên các dòng trống giữa đoạn (`\n\n`).
- Tên hành tinh, khu vực, thành phố riêng (VERNEN WELLS, Emeria, New Aspiration…) **giữ nguyên**, viết đúng hoa/thường như bản gốc.
- Số lớn dùng dấu chấm kiểu Việt: 112,500,000 → 112.500.000.
- Tiêu đề trong `<i=3>` viết IN HOA tiếng Việt.

## Giọng văn

Đây là tuyên truyền châm biếm của một chính quyền quân phiệt "yêu tự do" quá đà. Dịch **trang trọng, hùng hồn, hơi lố**, giữ nguyên những câu mỉa mai ngầm (ví dụ "tinh thần vẫn xuất sắc vì không ai báo cáo được than phiền"). Không giải thích, không thêm bình luận, không làm nhẹ ý châm biếm.

## Viết như người Việt viết (quan trọng)

Mục tiêu là đọc lên nghe như một bản tin tiếng Việt viết sẵn, **không lộ dấu vết dịch từng chữ**. Được phép đổi trật tự câu, gộp hoặc tách câu, miễn giữ đủ ý và giữ giọng châm biếm.

- Bỏ chữ thừa kiểu dịch máy: "việc + động từ" ở đầu câu, "của chúng ta", "của mình", "một cách + tính từ", "được thực hiện", "tiến hành".
- Dùng từ quân sự tự nhiên: enemy forces → **quân địch** (không viết "lực lượng kẻ thù"); attack → **tấn công / đánh**; immediately → **lập tức**.
- Câu ngắn, dứt khoát như lệnh quân sự. Tránh chuỗi "các… các… của…".
- "should" trong mệnh lệnh → **cần / phải**, không phải "nên".
- Không dịch lặp cụm dài: lần hai trở đi rút gọn (hành tinh xuất phát → "hành tinh đó").

Ví dụ:

| Dịch thô (tránh) | Viết tự nhiên (nên) |
|---|---|
| Lực lượng kẻ thù phát động các đợt tấn công vào các hành tinh của chúng ta từ một hành tinh xuất phát điểm. | Quân địch luôn tấn công các hành tinh của ta từ một hành tinh xuất phát. |
| Việc giải phóng VERNEN WELLS sẽ chấm dứt các đợt tấn công hiện tại của Automaton nhắm vào cả AESIR PASS lẫn TARSH. | Giải phóng VERNEN WELLS sẽ chặn đứng cả hai đợt tấn công của Automaton vào AESIR PASS và TARSH. |
| Mọi Helldiver nên đưa lời tư vấn sau vào quá trình ra quyết định chiến lược của mình. | Mọi Helldiver cần ghi nhớ lời tư vấn sau khi đưa ra quyết định chiến lược. |
| Trong một cuộc tổng tấn công quy mô lớn gây chấn động, các hạm đội Automaton đang tiến sâu về không gian trung tâm của Liên Bang. | Automaton bất ngờ tổng tấn công trên diện rộng, các hạm đội của chúng đang thọc sâu vào không gian trung tâm Liên Bang. |
| Tình báo vừa giải mật đã phơi bày mục tiêu thật sự của kẻ thù | Tin tình báo vừa giải mật cho thấy mục tiêu thật của địch |
| Việc mất hai hành tinh còn lại một cách bi thảm và bất hợp pháp là điều phải chấp nhận. | Hai hành tinh còn lại sẽ mất, một tổn thất bi thảm và bất hợp pháp mà ta buộc phải chấp nhận. |
| Helldivers được lệnh tham chiến ngay lập tức, hỗ trợ SEAF giải phóng… | Helldivers lập tức tham chiến, yểm trợ SEAF giải phóng… |
| Báo cáo ban đầu từ các chương trình sức khỏe tinh thần rất khả quan | Các chương trình chăm sóc tinh thần bước đầu cho kết quả khả quan |

Tên chiến dịch, tên giai đoạn: dịch thành cụm ngắn, có lực, như tên một chiến dịch quân sự thật (2–4 chữ), không dịch từng chữ. Ví dụ: RESOLUTE SHIELD → LÁ CHẮN THÉP, STEEL SIEGE → VÒNG VÂY THÉP, ACQUISITION DENIAL → CHẶN ĐƯỜNG CƯỚP ĐOẠT, PLANETFALL → ĐỔ BỘ HÀNH TINH.

## Bài mẫu người duyệt (giọng chuẩn)

Bản dịch người dùng tự sửa (`"manual": true` trong `data/translations.json`) được đưa lên đầu phần bài mẫu mỗi lượt dịch. Những điểm rút ra từ bản sửa đầu tiên (tin Curia, dispatch:4020):

- Gọi rõ tên đơn vị đầy đủ, đúng cấp quân sự: "77th SEAF Mobile Infantry" → **Sư đoàn Bộ binh Cơ giới SEAF số 77**, lần sau "Sư đoàn 77".
- Nói rõ chủ thể, đừng để câu trống: "các đơn vị theo chủ nghĩa tập thể **của chúng**", "binh đoàn Automaton".
- Dùng thành ngữ, hình ảnh tiếng Việt khi hợp: "predicament" → "cái thế **ngàn cân treo sợi tóc**".
- Câu mỉa cuối bài viết thành câu đối lập trọn vẹn, có chủ ngữ rõ: "chỉ khác là cuộc vây hãm năm đó mang đầy tính anh hùng, còn cái kết cục này **của lũ máy móc** thì hoàn toàn xứng đáng".
- "Helldivers" số nhiều giữ nguyên chữ "s": "các Helldivers", "lực lượng Helldivers".

## Bảng thuật ngữ

Lời nhắc chính của máy dịch nằm ở `PROMPT-DICH.md` (người dùng duyệt, ưu tiên cao nhất). Bảng đầy đủ ở `GLOSSARY.md`. Bảng dưới chỉ là tóm tắt; khác nhau thì làm theo PROMPT-DICH → GLOSSARY.

| Tiếng Anh | Tiếng Việt |
|---|---|
| Major Order | Mệnh Lệnh Tối Cao |
| New Major Order | Mệnh Lệnh Tối Cao Mới |
| Major Order Won / Failed | Mệnh Lệnh Tối Cao Hoàn Thành / Thất Bại |
| Personal Order | Mệnh Lệnh Cá Nhân |
| Strategic Advisory | Tư Vấn Chiến Thuật |
| Helldivers / Helldiver | "các Helldivers", "lực lượng Helldivers"; một người: "một Helldiver" |
| Super Earth | Siêu Trái Đất |
| Managed Democracy | Dân Chủ Được Quản Lý |
| Liberty / Freedom / Democracy | Tự Do / Tự Do / Dân Chủ |
| High Command | Bộ Tư Lệnh Tối Cao |
| Ministry of Truth / Defense / Science / Humanity | Bộ Chân Lý / Bộ Quốc Phòng / Bộ Khoa Học / Bộ Nhân Đạo |
| Federation | Liên Bang |
| SEAF | giữ nguyên SEAF |
| citizen(s) | công dân |
| liberate / liberation | giải phóng |
| defend / hold | bảo vệ / giữ vững |
| Stratagem | giữ nguyên; "Eagle Napalm Airstrike Stratagem" → "Stratagem Eagle Napalm Airstrike" |
| Automaton, Terminids, Illuminate, Fleshmob, Cyborg | giữ nguyên như bản gốc. Voteless → Lũ Phi Dân Chủ |
| socialist / tyranny / dissident | đám xã hội chủ nghĩa / ách chuyên chế / phần tử bất đồng |
| Medals | Huân Chương |
| Requisition Slips | Phiếu Trưng Dụng |
| Liber-tea | Trà Tự Do |
| Maximum Security City | Thành Phố An Ninh Tối Đa |
| biomass harvesting | thu hoạch sinh khối |
| Destroyer (tàu) | Tàu Khu Trục (tên tàu giữ nguyên) |
