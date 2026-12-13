// Lấy dữ liệu "chiến dịch" (Episode) từ API chính thức của game và lưu vào data/episodes.json.
// API này không cho trình duyệt gọi thẳng (không có CORS), nên GitHub Actions lấy hộ rồi lưu thành file tĩnh.
// Dùng: node scripts/episodes.mjs [số chiến dịch gần nhất cần giữ, mặc định 2]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const keep = Number(process.argv[2]) || 2;
const URL = "https://api.live.prod.thehelldiversgame.com/api/Episode/801";

// Máy chủ game trả nội dung theo ngôn ngữ, đôi khi bộ nhớ đệm trả nhầm bản khác (vd tiếng Tây Ban Nha).
// Thêm tham số chống bộ nhớ đệm và chỉ nhận bản tiếng Anh.
const looksEnglish = (eps) => {
  const text = eps.map((e) => e.description || "").join(" ").toLowerCase();
  const hits = (text.match(/\b(the|and|of|to|helldivers are)\b/g) || []).length;
  const words = text.split(/\s+/).length || 1;
  return hits / words > 0.06;
};
let data = null;
for (let i = 0; i < 4 && !data; i++) {
  const res = await fetch(`${URL}?lang=en-US&t=${Date.now()}`, {
    headers: { "Accept-Language": "en-US,en;q=0.9", "User-Agent": "helldivers2-vietnam-fansite", "Cache-Control": "no-cache" },
  });
  if (!res.ok) { console.error("Episode API HTTP " + res.status); }
  else {
    const j = await res.json();
    if (looksEnglish(j.episodes || [])) data = j;
    else console.log("Máy chủ trả về bản không phải tiếng Anh, thử lại…");
  }
  if (!data) await new Promise((r) => setTimeout(r, 5000));
}
if (!data) { console.log("Không lấy được bản tiếng Anh, giữ nguyên dữ liệu cũ."); process.exit(0); }
const all = (data.episodes || []).slice().sort((a, b) => a.startWarTime - b.startWarTime);

const clean = (s) => String(s || "").replace(/\r/g, "").trim();
const episodes = all.slice(-keep).map((e) => ({
  id: e.id32,
  title: clean(e.title),
  description: clean(e.description),
  race: e.race,
  status: e.status, // 0 đang diễn ra · 2 thành công · 3 thất bại
  startWarTime: e.startWarTime,
  endWarTime: e.endWarTime ?? null,
  phases: (e.phases || []).map((p) => ({
    id: p.id32,
    title: clean(p.introTitle),
    intro: clean(p.introMessage),
    outroTitle: clean(p.outroTitle),
    outro: clean(p.outroMessage),
    status: p.status,
  })),
}));

const path = join(root, "data/episodes.json");
const next = JSON.stringify({ episodes }, null, 2) + "\n";
let prev = "";
try { prev = await readFile(path, "utf8"); } catch { /* chưa có file */ }
if (prev === next) console.log("Dữ liệu chiến dịch không đổi.");
else { await writeFile(path, next, "utf8"); console.log(`Đã cập nhật data/episodes.json (${episodes.map((e) => e.title).join(", ")}).`); }
