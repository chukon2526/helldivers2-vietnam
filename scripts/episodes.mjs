// Lấy dữ liệu "chiến dịch" (Episode) từ API chính thức của game và lưu vào data/episodes.json.
// API này không cho trình duyệt gọi thẳng (không có CORS), nên GitHub Actions lấy hộ rồi lưu thành file tĩnh.
// Dùng: node scripts/episodes.mjs [số chiến dịch gần nhất cần giữ, mặc định 2]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const keep = Number(process.argv[2]) || 2;
const URL = "https://api.live.prod.thehelldiversgame.com/api/Episode/801";

const res = await fetch(URL, { headers: { "Accept-Language": "en-US", "User-Agent": "helldivers2-vietnam-fansite" } });
if (!res.ok) { console.error("Episode API HTTP " + res.status); process.exit(1); }
const data = await res.json();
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
