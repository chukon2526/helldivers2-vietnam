// Tìm những đoạn chữ chưa có bản dịch (hoặc bản gốc đã bị sửa).
// Dùng: node scripts/pending.mjs [số bản tin mới nhất cần xét, mặc định 20]
// Kết quả ghi ra tmp/pending.json: điền trường "vi" rồi chạy scripts/merge.mjs.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.helldivers2.dev/api/v1";
const headers = { "X-Super-Client": "helldivers2-vietnam", "X-Super-Contact": "helldivers2-vietnam" };
const limit = Number(process.argv[2]) || 20;
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();

async function get(path) {
  const res = await fetch(API + path, { headers });
  if (!res.ok) throw new Error(path + " → HTTP " + res.status);
  return res.json();
}

const tr = JSON.parse(await readFile(join(root, "data/translations.json"), "utf8"));
const assignments = await get("/assignments");
await new Promise((r) => setTimeout(r, 2500));
const dispatches = await get("/dispatches");

const want = [];
for (const a of assignments) {
  for (const field of ["briefing", "description", "title"]) {
    const en = a[field];
    if (!en || (field === "title" && ["MAJOR ORDER", "PERSONAL ORDER"].includes(en.trim().toUpperCase()))) continue;
    want.push({ key: `mo:${a.id}:${field}`, en });
  }
}
dispatches
  .sort((a, b) => new Date(b.published) - new Date(a.published))
  .slice(0, limit)
  .forEach((d) => want.push({ key: `dispatch:${d.id}`, en: d.message, published: d.published }));

// Chiến dịch (Episode) đã lấy sẵn bởi scripts/episodes.mjs
try {
  const ep = JSON.parse(await readFile(join(root, "data/episodes.json"), "utf8"));
  for (const e of ep.episodes || []) {
    if (e.title) want.push({ key: `ep:${e.id}:title`, en: e.title });
    if (e.description) want.push({ key: `ep:${e.id}:desc`, en: e.description });
    for (const p of e.phases || []) {
      if (p.title) want.push({ key: `ph:${p.id}:title`, en: p.title });
      if (p.intro) want.push({ key: `ph:${p.id}:intro`, en: p.intro });
      if (p.outro) want.push({ key: `ph:${p.id}:outro`, en: p.outro });
    }
  }
} catch { /* chưa có data/episodes.json */ }

const pending = want.filter((w) => {
  const t = tr.entries[w.key];
  return !t || !t.vi || norm(t.en) !== norm(w.en);
}).map((w) => ({ ...w, vi: "" }));

await mkdir(join(root, "tmp"), { recursive: true });
await writeFile(join(root, "tmp/pending.json"), JSON.stringify(pending, null, 2) + "\n", "utf8");
console.log(pending.length ? `Có ${pending.length} đoạn cần dịch → tmp/pending.json` : "Không có gì mới cần dịch.");
// Báo số đoạn cần dịch cho GitHub Actions (bước dịch chỉ chạy khi > 0).
if (process.env.GITHUB_OUTPUT) {
  const { appendFile } = await import("node:fs/promises");
  await appendFile(process.env.GITHUB_OUTPUT, `count=${pending.length}\n`);
}
