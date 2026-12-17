# Bàn giao phiên làm việc (14/12/2026)

Tài liệu tóm tắt toàn bộ phiên làm việc đầu tiên giữa người dùng và Claude, để phiên mới làm tiếp. Quy ước chung xem `CLAUDE.md`.

## 1. Đã làm xong

### Hạ tầng
- Web tĩnh, đẩy lên GitHub (`chukon2526/helldivers2-vietnam`), chạy trên **Cloudflare Workers**. Trước đó dùng GitHub Pages rồi bỏ. Thử Cloudflare Pages nhưng thôi.
- Link: **https://helldivers2vn.io.vn** (tên miền .io.vn mua ở iNET, đã eKYC, nameserver Cloudflare) và https://helldivers2-vietnam.hd2vn.workers.dev. Link cũ `…alekdevincent.workers.dev` đã chết.
- Gắn `?v=` vào CSS/JS để trình duyệt không giữ bản cũ.
- Dịch tự động bằng **Gemini miễn phí** (không dùng Claude Pro vì người dùng không muốn tốn hạn mức). Dịch 2 bước: dịch rồi biên tập, có bản dịch mẫu và mục "Viết như người Việt viết" trong `TRANSLATE.md`.

### Giao diện chung
- Tên trang "Helldivers 2 Vietnam", dòng phụ "FOR SUPER EARTH", logo và favicon **đầu lâu vàng**.
- Màn hình chờ: các dòng "Thiết lập liên lạc với Bộ Chỉ Huy / Giải mật thông tin / Đang tải giao diện tác chiến / Đăng nhập vào hệ thống", dòng cuối "For Super Earth · For Democracy".
- Header có ảnh Super Earth nhìn từ quỹ đạo, mờ dần từ phía logo. Chữ "Trực tiếp" và giờ SEST nằm góc phải, nút ⓘ "Giới thiệu & nguồn".
- Tab có icon, thứ tự hiện tại: **Tổng Quan · Bản Tin · Mặt Trận · Quân Trang · Wiki**. Nút "Gửi link cho đồng đội". Vạch vàng dưới tab trượt khi chuyển tab, trang hiện dần lên.
- Dòng chữ chạy (ticker) tin nhanh dưới header.

### Tổng Quan
- Màn rộng vừa một màn hình, các cột tự cuộn bên trong (`body.fit`). Màn ≥1560px có 4 cột: Quân Số + Thống Kê | Mặt Trận Nóng Nhất | Mệnh Lệnh | Chiến dịch.
- Khung Mệnh Lệnh kiểu trong game: đồng hồ "Còn lại" trong thanh tiêu đề, mục tiêu có thanh %, "Kết quả dự kiến", phần thưởng.
- Khung "Chiến dịch đang diễn ra" lấy từ Episode API chính thức (`episodes.json`), Gemini dịch.
- Nút Strohmann News (logo vẽ lại bằng code) dẫn sang Bản Tin.
- Hiệu ứng: số người chơi đếm lên, thanh tiến độ chạy từ 0 kèm vệt sáng, quét radar ở tiêu đề MO, thẻ hành tinh nhấc lên khi rê chuột.

### Mặt Trận / Bản Tin
- Thẻ hành tinh có ảnh phong cảnh theo biome (23 ảnh từ wiki), icon phe/hiểm họa gốc của game (wiki), chip hiểm họa, "Địch đang đổ bộ", tốc độ %/giờ đo trên trình duyệt.
- Bản Tin: ảnh bìa do người dùng thiết kế (`assets/news/`), chọn theo loại tin. "Tư vấn chiến thuật" là tên mới của Strategic Advisory.

### Quân Trang (tab mới)
- Khung bản vá: bản vá Steam mới nhất (hiện là 8.0.1) kèm tóm tắt tiếng Việt. Cảnh báo gợi ý soạn theo **bản 7.2.1**. Nhãn ▲ buff / ▼ nerf / ◆ đổi / ★ mới gắn lên món bị chỉnh.
- 3 phe: tagline, 2 loadout mẫu, stratagem nên mang (có mã ↑↓←→), vũ khí cá nhân.
- Mục "Điểm yếu địch": 7 con nổi bật mỗi phe, ảnh to, **chấm đỏ đánh số** trên ảnh, chú thích khi rê chuột hoặc chạm.
- "Xem tất cả N loại địch": bấm thì mở ra, chia nhóm **Giáp nhẹ → vừa → nặng → chống tăng** (theo AV của bộ phận Main, hoặc máu ≥2000 thì vào nhóm nặng). Bấm từng con thì mở thẻ điểm yếu ngay bên dưới.
- Đã **bỏ link U.GG** theo yêu cầu.

### Wiki (tab mới, bố cục tham khảo DiversHub)
- Trang đầu có 5 ô: 117 Giáp, 107 Vũ khí, 94 Stratagem, 19 Booster, 88 Địch. Danh sách có tìm kiếm và bộ lọc. Bấm vào món thì mở hộp chi tiết.
- Chi tiết địch: ảnh có chấm, điểm yếu, **bảng bộ phận** (máu, mức giáp tô màu, % truyền vào thân, phá là chết). Lấy từ Anatomy Table của wiki.
- Điểm yếu: 19 con soạn tay trong `meta.json`, 57 con có chấm trong `spots.json`. Cách đánh trong `wiki-vi.json` (Claude viết tay, xem mục Tab Điểm Yếu). Con nào chưa có thì **tự suy từ bảng bộ phận** (`autoWeak` trong `wiki.js`).
- 367/367 mô tả đã có tiếng Việt. Chỉ số súng, loại vũ khí, tên bộ phận cũng đã Việt hóa.

### Tab Điểm Yếu (làm ngày 14/12, phiên 2)
- Tab riêng giữa Quân Trang và Wiki (`#diem-yeu`, `assets/weak.js`): nút chọn phe (có số loại), ô tìm tên (tìm cả 3 phe), thẻ to chia nhóm giáp nhẹ → chống tăng, thanh nhóm dính dưới header khi cuộn. Màn rộng 3 thẻ một hàng, điện thoại 1 thẻ.
- Quân Trang đã bỏ mục Điểm yếu, thay bằng nút "Điểm yếu N loại địch phe X" dưới dòng tagline, bấm thì sang tab mới đúng phe.
- Cách đánh của 87/88 con do Claude viết tay (không chờ Gemini) trong `scripts/weak-src/{automaton,terminids,illuminate}.mjs`, tên bộ phận trong `scripts/weak-src/parts.mjs`. Chạy `node scripts/weak-merge.mjs` để gộp vào `data/wiki-vi.json` (đánh dấu `manual: true`, Gemini không ghi đè). Vox Engine giữ bản Gemini.
- Chấm trên ảnh: `scripts/weak-src/spots.mjs`, mỗi bộ phận trong danh sách điểm yếu một chấm (tọa độ % khung vuông). Claude đã soi lại cả 85 ảnh có lưới (14/12, phiên 3). Bộ phận ảnh không chụp tới thì không chấm, trang tự ghi "không thấy trên ảnh". `weak-merge.mjs` ghi ra `data/spots.json` và báo lỗi nếu tên bộ phận sai. Bộ chấm cũ trong `meta.json` không còn dùng cho con đã có danh sách viết tay.
- Vox Engine cũng đã viết tay lại (bản Gemini cũ ghi tên bộ phận lẫn mã rác).
- Muốn sửa câu chữ hay dời chấm một con: sửa file trong `scripts/weak-src/` rồi chạy lại `node scripts/weak-merge.mjs`.

## 2. Đang dở / chờ người dùng chốt

1. **Số "nhảy nhảy" như Companion**: đề xuất, **chờ chốt**:
   - (1) Mọi con số lăn khi cập nhật, lóe xanh/đỏ.
   - (2) % giải phóng tự nhích từng giây theo tốc độ đo được.
   - (3) Tùy chọn: Cloudflare Worker trung chuyển, hỏi API mỗi 30 giây và dịch tin mới sau 1–2 phút bằng Cron Trigger (gói free đủ dùng).
2. **Duyệt nội dung**: người dùng (đang chơi) cần duyệt gợi ý meta trong `meta.json` (soạn theo 7.2.1, game đã lên 8.0.x) và chấm điểm yếu. Ảnh tối hoặc góc khó nên chấm còn hơi đoán: Factory Strider, Vox Engine, Fleshmob, Leviathan, Crescent Overseer, Impaler, Rupture Charger, Hive Lord. Không có ảnh: Fleet Carrier, MG Raider, Jet Brigade MG Raider.
3. **Bảng Quân Trang Cộng Đồng (đã làm xong và đẩy lên 14/12; đăng bài chạy được; trang quản lý cần `ADMIN_KEY` trong Secrets lúc chạy, kiểm tra `/api/health` báo admin true)**: trong tab Quân Trang, người dùng tự ráp bộ (4 stratagem, chính, phụ, lựu đạn, giáp, booster, phe, cấp độ khó tùy chọn, tên, ghi chú ≤300 chữ; đã bỏ ô biệt danh theo ý người dùng), đăng lên bảng chung, lọc phe, xếp Mới nhất / Thích nhiều trong tuần, 👍 mỗi máy 1 lần, Gửi link, Chép về sửa, Báo cáo; trang quản lý có mật khẩu để xóa. Chỉ dùng ảnh có sẵn (giáp từ wiki, icon Helldivers Hub), không cho tải ảnh lên. Chống phá: 5 bài/ngày/máy, lọc chữ bậy, chặn link, bẫy vô hình, báo cáo nhiều thì tự ẩn. Turnstile đã bỏ theo ý người dùng (widget vẫn còn trên Cloudflare, không dùng). Hạ tầng: Worker (thêm `main` vào `wrangler.jsonc`) + D1. **D1 đã tạo: tên `hd2vn-builds`, database_id `62062582-a47c-4285-98f3-1586bc33179c`.** **Turnstile site key: `0x4AAAAAAGuuwB7XnIdQakXc`** (công khai, tên miền helldivers2vn.io.vn + helldivers2-vietnam.hd2vn.workers.dev). Secret `TURNSTILE_SECRET` và `ADMIN_KEY`: người dùng tự dán vào Secrets của Worker, không gửi Claude. Thử trên máy dùng mã thử của Cloudflare. Nút "Tải ảnh" để đợt sau.
4. **Rework tab Wiki: đã làm 14/12** theo bố cục tham khảo DiversHub (không chép chữ/ảnh/code). Đường dẫn `#wiki`, `#wiki/<giap|vu-khi|stratagem|booster|dich>`, `#wiki/<mục>/<tên-slug>`; `route()` trong app.js lấy phần trước dấu "/" làm id trang. Trang đầu: băng tiêu đề + ô tìm chung + 5 thẻ. Danh sách: tab 2 tầng kiểu Helldivers Wiki (`TABS` trong wiki.js: tầng 1 nhóm chính + mô tả, tầng 2 loại súng / nguồn mở khóa / mức giáp địch), gõ tìm thì tìm cả mục; lọc mức xuyên (súng), passive (giáp), sắp xếp. Khung ảnh thẻ cố định nên thẻ cao đều. Chi tiết: súng (thanh chỉ số so cùng loại, thang xuyên 0–10, địch bắn được tính từ bảng bộ phận), địch (ảnh chấm + bảng + súng cá nhân xuyên được điểm yếu), stratagem, giáp, booster. Mức xuyên súng suy từ đặc tính (nhẹ 2, vừa 3, nặng 4, Anti-Tank 6; lựu đạn có số), 4 súng không có đặc tính xuyên → "chưa rõ". Thang giáp trong bảng bộ phận đổi theo game (0 Không giáp, 1 Rất nhẹ, 2 Nhẹ, 3 Vừa, 4 Nặng, 5+ Chống tăng). Chưa bổ sung số liệu thiếu (94 stratagem so với 113 bên DiversHub).
6. **Ủng hộ/Donate (14/12, đã làm)**: nút "☕ Ủng hộ/Donate tại đây" phát sáng cạnh logo (điện thoại: nút ☕ ở hàng tab), bấm mở `#donate` (xử lý riêng trong `assets/donate.js`, không phụ thuộc app.js) có ảnh QR của người dùng (`assets/donate-qr.webp`, bản chủ đề "Ủng hộ Siêu Trái Ớt", không hiện tên thật, nhận mọi ngân hàng/ví). Chữ: trang làm vì đam mê, không quảng cáo, tiền donate để duy trì website. Không tự bật lên, không nhắc khẽ, không Ko-fi (người dùng chọn).
5. **Góp ý bản dịch chiến dịch**: người dùng từng nói sẽ góp ý thêm phần dịch "Chiến dịch đang diễn ra".

## 3. Ý tưởng để sau (chỉ mới bàn)
- Vote cộng đồng: "anh em VN đang mang gì" (Cloudflare D1/KV, chống spam).
- Trò tập bấm stratagem có bảng xếp hạng VN.

## 4. Lưu ý kỹ thuật
- Lỗi từng gặp: `.bar-fill` phải là `overflow: hidden` (không thêm `position: relative`), nếu không thì thanh tiến độ mất phần màu.
- `route()` trong `app.js` lấy phần hash trước dấu "/" làm id của view; Wiki dùng đường dẫn con `#wiki/<mục>/<tên>`. `window.openWiki(cat, filter)` và `window.HD2Wiki.enemyCard(name)` được dùng chung giữa các tab.
- Trình duyệt kiểm thử: mở tab đúng cổng localhost:5173; ảnh lazy trong hộp chi tiết đã chuyển sang eager.
- Script tạo ảnh cần `sharp` trong `.tools/` (không commit).


## Tab Cốt Truyện (14/12/2026)
- `#cot-truyen`, file `assets/lore.js` + CSS `.lore*`, icon `assets/icons/lore.svg`. 7 chương, mỗi chương có bản tuyên truyền (PROP, kèm "Giải thích cho tân binh") và bản Automaton (TRUTH) viết song song.
- Áp phích Helldiver chào là SVG tự vẽ trong `poster()`, không dùng ảnh game.
- "Kì thị" chỉ nhắm vào 3 phe địch trong game, không đụng nhóm người ngoài đời (đã thống nhất với người dùng).
- Biên niên chỉ ghi mốc chắc chắn: Malevelon Creek, Meridia, Illuminate trở lại, trận bảo vệ Siêu Trái Đất. Thêm mốc mới: sửa mảng `events` ở cả PROP và TRUTH.
- Điện thoại: thanh tab 7 mục được thu gọn (CSS cuối file) để nút ☕ và gửi link không tràn.
- **14/12 (bản 2):** nội dung giờ do NGƯỜI DÙNG viết, nằm trong `data/lore.json` (mode `official` / `intercepted`, 7 mục, 21 mốc biên niên, nguồn đối chiếu `sources`). Không tự sửa câu chữ, chỉ sửa khi người dùng gửi bản mới. Ảnh thật trong `assets/lore/` (official = tượng đài, truth = Automaton mắt đỏ, desert = ảnh ở mục 04), đã thay hình SVG cũ.
- Hiệu ứng chuyển kênh làm lại (14/12): chữ Automaton giải mã dần bằng phông `assets/fonts/bot-speak.ttf` (người dùng gửi, của Arrowhead, có ghi nguồn ở chân tab) + dòng tiếng Việt bên dưới; quay về thì chữ Automaton "dịch" dần thành tiếng Việt. Code: `decode()` và `glitchTo()` trong `assets/lore.js`, CSS `.lore-glitch`/`.lg-*`.
- **14/12 (bản 3):** `data/lore.json` đổi khuôn: có `prologue` (Mở đầu Vernen Wells) + 7 `sections` không còn `entries`, `label` là mốc thời gian, không còn rookieNote. `lore.js` vẫn đọc được cả `entries` nếu sau này người dùng thêm lại. Ảnh sa mạc gắn vào mục `nam-2184-tong-dong-vien`.
- **14/12 (bản 4):** thêm `readerGuide` (phần Nhập môn cho người chưa chơi, có bảng 4 phe, hiện ở cả hai bản) và `readerNote` cho prologue + từng mục (ô giải thích dùng chung hai bản). Chữ trong JSON hỗ trợ `**đậm**`. File gốc người dùng gửi đã bị xóa khỏi Downloads; `data/lore.json` được dựng lại nguyên văn từ nội dung đã đọc (bỏ các nguồn không dùng tới).
- **14/12 (bản 5):** `data/lore.json` đổi khuôn lần nữa: bỏ readerGuide/prologue; `sections` = 5 giai đoạn (`period`), mỗi giai đoạn có `events` (`date`, `official`/`intercepted` với `title`, `highlight` = câu cần nhớ in đậm, `paragraphs`, `sourceIds`). `lore.js` có `era()` cho khuôn này, vẫn đọc được các khuôn cũ. Ảnh sa mạc gắn ở giai đoạn `galactic-war-2-2184`.
- **Truth Enforcer (14/12):** ở bản bot, đọc 90 giây (chỉ tính khi tab đang mở và trang hiện trên màn hình) thì hiện thanh cảnh báo đếm ngược kèm nút "Ngắt kết nối"; tới 120 giây thì màn vàng "TRUTH ENFORCER ĐÃ PHÁT HIỆN BẠN" → màn đen "BẠN ĐÃ TỬ VONG" → tự về bản Bộ Chân Lý + dòng "Chào mừng trở lại, công dân. Bạn chưa thấy gì cả." Chỉnh thời gian ở `WARN_AT`/`CATCH_AT` trong `assets/lore.js`.
- **Ảnh Cốt Truyện (15/12):** đầu trang bản Bộ Chân Lý = `assets/lore/official.webp` (Helldiver giơ súng trước huy hiệu Siêu Trái Đất, 1800px, gọi kèm `?v=2`); ảnh minh họa theo giai đoạn khai báo trong `ERA_IMG` của `lore.js`: Galactic War I = `hd1.webp`, 2184 = `parade.webp`, 2186 = `desert.webp`. Ảnh tượng đài cũ (mờ) đã bỏ. Ảnh minh họa giới hạn rộng 720px.
- **15/12:** người dùng bỏ các dòng "Đối chiếu" dưới từng mục (`SHOW_SRC = false` trong `lore.js`, dữ liệu `sourceIds`/`sources` vẫn giữ trong JSON), chân tab chỉ còn một dòng "Nguồn: Helldivers Wiki và PlayStation Blog".
- **Ảnh sự kiện (15/12):** `EV_IMG` trong `lore.js` gắn ảnh vào từng sự kiện (file trong `assets/lore/ev/`): Malevelon = áp phích Remember the Creek, Meridia = dị điểm tím, bệnh viện Vernen Wells = tranh "Tank you Helldivers", Gloom, Calypso = báo Freedom's Beacon, trận Siêu Trái Đất = hạm đội, tái thiết = bản đồ Siêu Trái Đất 2185, Seasse/The Void = buồng Illuminate, Wings of Annihilation = trận thành phố. Ảnh thumbnail YouTube "We have lost Malevelon Creek" không dùng (ảnh của người làm video, không phải Arrowhead).
- **Màu từ khóa (15/12):** tiêu đề đầu trang tô vàng cụm "Trái Đất"/"Siêu Trái Đất" (`heroTitle`); chữ **đậm** trong bài tô vàng (bản bot đỏ); tên phe tự tô màu theo phe ở mọi chỗ (`FAC_RE` trong `lore.js`: Terminid/Bugs cam, Automaton đỏ, Cyborg cam đỏ, Illuminate/Voteless/The Great Host tím).
- **Responsive (15/12):** sửa tràn ngang trên điện thoại (nút chọn phe Quân Trang, chú thích chấm điểm yếu sát mép), thanh tab máy tính bảng (ẩn chữ "Gửi link" dưới 1240px, ẩn icon tab dưới 980px), Strohmann News trên màn rộng không còn kéo dài. Màn ≥2300px tự phóng cả trang bằng CSS `zoom` (script nhỏ trong `<head>` của index.html đặt `--z` + class `zoomed`; bỏ qua khi người xem tự zoom trình duyệt, nhận biết qua `outerWidth/innerWidth` lệch >8%) và chia lại chiều cao `body.fit` theo `--z`; vạch vàng dưới tab đo bằng getBoundingClientRect chia `--z` + ResizeObserver để Tổng Quan vẫn vừa một màn. Khối CSS ở cuối `style.css` ("Sửa bố cục theo cỡ màn").
- **Chấm điểm yếu kiểu chú thích (15/12):** thay chấm đỏ đặc bằng vòng tròn rỗng 12px đúng chỗ bộ phận + đường kẻ mảnh (SVG `.qt-lines`) dẫn ra số nhỏ ở mép ảnh gần nhất; cùng mép thì giãn cách 11% cho khỏi chồng. Bỏ ô chú thích nổi (`.qt-spot-tip` ẩn), rê/chạm số thì sáng vòng, đường và dòng trong danh sách. Code ở `enemyDetail()` trong `wiki.js`, dùng chung cho tab Điểm Yếu và trang địch trong Wiki.
- **Glossary (15/12):** `GLOSSARY.md` là bảng thuật ngữ đầy đủ (7 mục: nhà nước, chiến tranh/hệ thống, khoa học/hiện tượng, phe địch, giọng tuyên truyền, luôn giữ tiếng Anh, cách viết nên tránh). `translate-gemini.mjs` đọc kèm sau `TRANSLATE.md`, khác nhau thì GLOSSARY thắng. Đã chốt: viết "Helldiver" không thêm "s". Việc tiếp theo đã bàn (chưa làm, chờ "bắt đầu làm"): (A) đưa bối cảnh lore + các giai đoạn trước của chiến dịch vào lượt dịch, (B) bài mẫu do người dùng duyệt, (C) bước kiểm lore, (D) cho người dùng sửa tay bản dịch, (E) ưu tiên Gemini Pro cho MO/chiến dịch.
- **Bộ đếm người đang xem (15/12):** header hiện "N Helldivers đang truy cập vào hệ thống" (điện thoại: "N đang truy cập"). `assets/online.js` báo danh `POST /api/online` {id ngẫu nhiên lưu localStorage} 45 giây/lần khi trang đang hiện, tắt/ẩn trang thì gửi `{leave:true}` (sendBeacon) để xóa ngay; Worker lưu bảng `online(id, seen)` trong D1, đếm mã báo danh trong 100 giây gần nhất, 5% lượt dọn mã cũ >15 phút. Lỗi 2 lần liền thì dòng đếm tự ẩn. Không lưu IP. Ước tính giới hạn free (100k lượt/ngày): ~50 người xem cùng lúc trung bình cả ngày.
- **Ảnh 3 con thiếu (16/12):** MG Raider, Jet Brigade MG Raider lấy file "... Enemy Icon.png" trên wiki (thực ra là ảnh render 2048px); Fleet Carrier wiki không có ảnh riêng nên cắt từ "Take Down Fleet Carrier PlayStation Blog.png". Lưu ở `assets/armory/e/<slug>.webp`; `enemies.mjs` giữ ảnh nếu file đã tồn tại nên lượt chạy hằng ngày không xóa.
- **Sửa tay bản dịch (16/12):** người dùng sửa tin Curia (dispatch:4020); bản sửa đánh dấu `"manual": true` trong `data/translations.json`. `translate-gemini.mjs` đưa mọi bản `manual` lên đầu phần bài mẫu (tối đa 10 bài cùng GOLD). Muốn thêm bài mẫu: người dùng gửi bản sửa → thay `vi`, thêm `manual: true`. Đã đổi quy ước: số nhiều viết "Helldivers" (các Helldivers, lực lượng Helldivers). 77th SEAF Mobile Infantry = Sư đoàn Bộ binh Cơ giới SEAF số 77 (đã thống nhất ở dispatch 4017, 4020, 4021). Rút kinh nghiệm giọng văn ghi trong `TRANSLATE.md` mục "Bài mẫu người duyệt".
- **Lời nhắc dịch mới (16/12):** người dùng duyệt bản system instruction, lưu ở `PROMPT-DICH.md` (người dùng tự sửa được). `translate-gemini.mjs` dùng nó làm phần đầu lời nhắc bước dịch và chèn vào bước biên tập; GLOSSARY/TRANSLATE chỉ còn là bổ sung. Thuật ngữ đổi theo người dùng: Dân Chủ Được Quản Lý, Lũ Phi Dân Chủ (Voteless), Lữ đoàn Phản lực, Quân đoàn Hỏa thiêu, Trạm Vũ Trụ Dân Chủ (DSS), đám xã hội chủ nghĩa, phe tập thể chủ nghĩa, Anti-Democratic/Tyrannical = phản dân chủ / lũ mọi rợ (người dùng giữ, đã nhắc một lần). Bỏ dấu gạch ngang nối ý. Bản dịch cũ và Cốt Truyện chưa đổi theo thuật ngữ mới.
- **Đồng bộ bản dịch cũ (16/12):** 24 bài trong `data/translations.json` đổi theo thuật ngữ mới (Voteless → Lũ Phi Dân Chủ / Kẻ Phi Dân Chủ khi đi với số lượng, Dân Chủ Được Quản Lý, Trạm Vũ Trụ Dân Chủ, "các Helldivers", bỏ gạch ngang). Tên quái "Voteless" trong Wiki/Điểm Yếu vẫn giữ tiếng Anh (tên loại địch). Cốt Truyện của người dùng không đổi.
- **Điểm Yếu kiểu mới (17/12):** tab giờ là lưới ảnh quái (`#diem-yeu`) → bấm vào mở trang chi tiết `#diem-yeu/<slug>`: ảnh tổng quan có vòng tròn điểm yếu (thẻ enemyCard của wiki.js), bảng bộ phận (Thân chính, điểm yếu xếp đầu, ☠ phá là chết, nhãn ĐIỂM YẾU = có trong `weak` viết tay hoặc giáp thấp hơn thân), bấm dòng → ảnh tô sáng bộ phận + nút đổi góc. Chọn súng → cột sát thương / số phát / thời gian (ước tính: xuyên > giáp 100%, bằng giáp 65%, thấp hơn nảy đạn; chưa tính nổ lan, độ bền, khoảng cách). Ảnh bộ phận: bộ zip của tác giả Helldivers 2 Damage Calculator (Lord_Johnsun, gốc Helldivers Wiki, đã cho phép), nhập bằng `scripts/parts-zip.mjs <thư mục>` → `assets/armory/p/` (1.181 ảnh webp, 14MB, 82 loại địch) + `data/parts.json`. Chỉ số súng: `scripts/weapon-stats.mjs` (wiki infobox, 136/139 khẩu, chạy hằng ngày trong armory.yml) → `data/weapon-stats.json`; 3 khẩu chưa có trang wiki dùng số của armory.json. Chưa có ảnh bộ phận: Fleet Carrier, Commissar, Jet Brigade Commissar (và vài con ghép thiếu).
- **Pop up Điểm Yếu (17/12):** người dùng muốn chi tiết mở dạng pop up (`<dialog id="dy-modal">`), không chuyển trang; link `#diem-yeu/<slug>` vẫn mở thẳng pop up, đóng (✕, Esc, bấm nền) thì về `#diem-yeu` và giữ chỗ cuộn (app.js không cuộn lên đầu khi ở lại tab diem-yeu). Ô quái ghi "Bấm để xem chi tiết". Pop up: đầu dính (ảnh nhỏ, tên, máu, giáp, cấp, số điểm yếu) → Cách hạ nhanh → [ảnh lớn dính | chọn súng + thẻ "Nên bắn vào đâu" có ảnh tô sáng thu nhỏ, ghi chú, kết quả số phát] → chú thích màu → "Tất cả bộ phận" (gập được). Rê chuột thẻ/dòng = xem trước ảnh, bấm = giữ. Điện thoại: pop up toàn màn, ảnh dính trên cùng.
- **Pop up v2 (17/12, theo góp ý):** cột ảnh nhỏ lại 400px cho đỡ mờ (ảnh gốc chỉ 450px); ảnh bộ phận khung 3:2; dưới ảnh có khung thông tin bộ phận đang xem (máu, giáp, độ bền, truyền sát thương vào thân, phá là chết, kết quả súng). Bên phải: "Tính sát thương với vũ khí bạn sử dụng" → ô chọn loại → lưới ảnh súng chia nhóm (súng trường tấn công, tiểu liên, thiện xạ, shotgun…; lựu đạn theo nổ/cháy/khí độc…; hỗ trợ theo chống tăng/súng máy…), bấm để chọn, bấm lại để bỏ; khẩu đang chọn hiện ảnh to + chỉ số. Điện thoại: ảnh không dính, chạm bộ phận thì cuộn lên ảnh.
- **Pop up v3 (17/12):** theo góp ý, cột phải dành trọn cho máy tính sát thương (tiêu đề + chọn loại + lưới ảnh súng cao hơn + khẩu đang chọn + chú thích màu + "Bảng sát thương từng bộ phận" mở sẵn); thẻ "Nên bắn vào đâu" chuyển sang cột trái dưới ảnh. Pop up rộng tối đa 1320px.
- **Pop up v4 (17/12, theo hình mẫu người dùng vẽ):** 3 cột bằng nhau cao ~680px: [ảnh quái + khung Tổng quan bên dưới] [Nên bắn vào đâu, tự cuộn] [Tính sát thương: chọn loại + lưới súng tự cuộn + khẩu đang chọn]. Bảng sát thương từng bộ phận nằm dưới, trải hết bề ngang. ≤1100px: ảnh lên trên, 2 cột dưới; ≤760px: 1 cột.
- **Quân Trang chia 2 mục (17/12):** thanh chuyển "🎖 Gợi ý | 👥 Quân trang cộng đồng · N bộ (+M mới)" ở đầu tab; điện thoại rút gọn "Cộng đồng". Lần đầu vào bên Gợi ý, sau đó nhớ bên xem lần cuối. Cuối mục Gợi ý có dải 3 bộ được thích nhất tuần. Tổng Quan có ô đếm số bộ. Bảng thêm xếp "Thích nhiều mọi lúc"; bảng trống có nút ráp. Worker thêm `/api/builds/stats`.
