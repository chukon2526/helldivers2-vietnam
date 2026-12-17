# Helldivers 2 Vietnam: hướng dẫn cho Claude

Trang fan tiếng Việt (không chính thức) cho Helldivers 2: Major Order, mặt trận, bản tin, gợi ý quân trang, wiki. Web: https://helldivers2vn.io.vn (dự phòng: https://helldivers2-vietnam.hd2vn.workers.dev). Kho code công khai: `chukon2526/helldivers2-vietnam`.

**Đọc `HANDOFF.md` trước**: lịch sử dự án, quyết định đã chốt, việc đang dở.

## Người dùng
- Nói tiếng Việt thân mật (xưng "tao/mày"), **không biết code**. Giải thích dễ hiểu, không thuật ngữ khó.
- **Tính năng mới: bàn trước, chỉ làm khi người dùng nói "bắt đầu làm"**. Sửa lỗi nhỏ, chỉnh theo góp ý cụ thể thì làm luôn.
- Yêu cầu **0đ chi phí duy trì** (trừ tên miền đã mua).

## Kiến trúc
- Web tĩnh thuần HTML/CSS/JS, không framework, không bước build: `index.html`, `assets/app.js` (Tổng Quan, Bản Tin, Mặt Trận, đồng hồ, tab), `assets/armory.js` (tab Quân Trang), `assets/weak.js` (tab Điểm Yếu: lưới quái → trang chi tiết `#diem-yeu/<slug>` có ảnh tô sáng bộ phận `data/parts.json` + máy tính sát thương ước tính từ `data/weapon-stats.json`), `assets/wiki.js` (tab Wiki), `assets/lore.js` (tab Cốt Truyện: bản "Bộ Chân Lý" + nút cấm → glitch → bản "Sự thật" của Automaton; nội dung do người dùng viết trong `data/lore.json`, ảnh trong `assets/lore/`, mỗi lần vào tab đều về bản 1), `assets/style.css`.
- Dữ liệu trực tiếp: trình duyệt gọi API cộng đồng `https://api.helldivers2.dev/api/v1` (header `X-Super-Client`/`X-Super-Contact` = `helldivers2-vietnam`, không bao giờ ghi email người dùng). Mệnh Lệnh/mặt trận 60 giây, bản tin/thống kê 5 phút.
- Dữ liệu tĩnh trong `data/`: `translations.json` (bản dịch tin/MO), `episodes.json` (chiến dịch), `armory.json` (Helldivers Hub, MIT), `armor.json` + `enemies.json` (Helldivers Wiki, CC BY-NC-SA), `wiki-vi.json` (bản dịch Gemini cho Wiki; cách đánh địch do Claude viết tay trong `scripts/weak-src/`, gộp bằng `scripts/weak-merge.mjs`, có `manual: true` nên Gemini không ghi đè), `meta.json` (gợi ý meta tự soạn + chấm điểm yếu 19 con nổi bật), `spots.json` (chấm điểm yếu các con còn lại), `patch.json` (tóm tắt bản vá Steam).
- Tab Quân Trang chia 2 mục bằng thanh `#qt-mode`: "Gợi ý" (`#qt-goi-y`, cuối có dải `#qt-hot` 3 bộ được thích nhất tuần) và "Quân trang cộng đồng" (`#qb`); link `#quan-trang/goi-y` / `#quan-trang/cong-dong`, nhớ mục xem lần cuối (localStorage `qt-mode`). Tổng Quan có ô `#ov-qb` đếm số bộ (`/api/builds/stats`).
- Bảng Quân Trang Cộng Đồng (trong tab Quân Trang): `assets/builds.js` (giao diện) + `worker/index.js` (Worker xử lý `/api/*`, còn lại trả web tĩnh qua `env.ASSETS`) + D1 `hd2vn-builds` (binding `DB`, bảng tự tạo ở lần gọi đầu). Không dùng Turnstile (người dùng chọn bỏ ngày 14/12); chống phá bằng 5 bài/ngày/IP, lọc chữ bậy, chặn link, bẫy vô hình `#qb-hp` + đăng dưới 4 giây thì chặn, 3 báo cáo thì tự ẩn. Secret lúc chạy: `ADMIN_KEY` (người dùng tự cất trong Settings → Variables and Secrets của Worker; KHÔNG phải khung Build). Bộ đếm người đang xem: `/api/online` (bảng `online`). Kiểm tra: `/api/health`. Trang quản lý: `/?quanly#quan-trang`. Chạy thử có cả Worker + D1 giả lập: preview "chien-bao-worker" (cổng 8787, đọc `.dev.vars` chứa ADMIN_KEY thử, không commit).
- Triển khai: **Cloudflare Workers** (kết nối Git): mỗi lần push lên `main` tự đưa lên web sau ~1 phút. `.assetsignore` chặn file không phải web (scripts, tmp, .github, .tools, *.md…).
- Tên miền `helldivers2vn.io.vn` mua ở iNET, nameserver trỏ về Cloudflare.

## Tự động (GitHub Actions, secret `GEMINI_API_KEY`)
- `translate.yml` (mỗi 10 phút): `episodes.mjs` → `patch.mjs` (bản vá Steam) → `pending.mjs` → `translate-gemini.mjs` (Gemini 2 bước: dịch + biên tập, theo `TRANSLATE.md`) → `merge.mjs` → commit.
- `armory.yml` (10:17 sáng hằng ngày): `armory.mjs`, `enemies.mjs`, `armor.mjs`, `wiki-vi.mjs` (tối đa 6 lượt Gemini/lần, mỗi lượt 6 con địch) → commit. Cần sharp: `npm i --no-save --prefix .tools sharp`.
- Gemini gói miễn phí (`gemini-flash-latest`) có **hạn mức theo ngày**, reset 15:00 giờ VN. Hết hạn mức thì lượt sau tự thử lại.

## Quy ước khi sửa
- Sửa CSS/JS thì **tăng số phiên bản** `?v=YYYYMMDDHHmm` trong `index.html`: `sed -i -E "s/\?v=[0-9]+/?v=$(date +%Y%m%d%H%M)/g" index.html`.
- Đẩy lên: `git add -A; git commit; git pull --rebase --autostash; git push` (bot GitHub cũng commit lên `main`). Commit kết thúc bằng dòng `Co-Authored-By` theo hướng dẫn hệ thống.
- Đang có lượt Actions chạy mà sửa cùng file `data/*.json` thì đợi nó xong rồi mới đẩy, tránh xung đột.
- Xem thử trên máy: `node scripts/serve.mjs` (cổng 5173) hoặc preview "chien-bao" (chỉ web tĩnh); cần thử bảng quân trang thì dùng preview "chien-bao-worker" (wrangler trong `.tools`: `npm i --no-save --prefix .tools sharp wrangler@4`, cài chung kẻo npm xóa mất cái kia).
- Tên súng, giáp, stratagem, địch, warbond giữ nguyên tiếng Anh. Phần chữ còn lại viết tiếng Việt tự nhiên. Lời nhắc chính của máy dịch: `PROMPT-DICH.md` (người dùng duyệt). Thuật ngữ trong `GLOSSARY.md` (bảng đầy đủ, máy dịch đọc kèm) và `TRANSLATE.md` (vd Strategic Advisory = Tư Vấn Chiến Thuật, Ministry of Truth = Bộ Chân Lý).

## Giới hạn đã chốt
- Không chép ảnh, code, chữ của helldiverscompanion.com, DiversHub, U.GG. Không đọc tự động (scrape) U.GG/DiversHub. Không moi dữ liệu từ file game.
- Ảnh/icon từ Helldivers Wiki được dùng, phải ghi nguồn (chỉ ghi trong hộp ⓘ ở đầu trang; người dùng đã bỏ dòng nguồn ở chân các tab ngày 15/12).
- Không đọc/xử lý chìa khóa, token của người dùng; người dùng tự dán bằng `gh secret set`.
