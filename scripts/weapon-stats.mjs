// Lấy chỉ số sát thương súng từ Helldivers Wiki (wiki.gg, CC BY-NC-SA 4.0) cho máy tính sát thương ở tab Điểm Yếu:
// sát thương phát chính, độ xuyên giáp (AP), tốc độ bắn, băng đạn. Gồm súng chính, phụ, lựu đạn và súng hỗ trợ (stratagem).
// Ghi ra data/weapon-stats.json. Chạy: node scripts/weapon-stats.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://helldivers.wiki.gg/api.php";
const UA = { "user-agent": "helldivers2-vietnam (fan site)" };

async function q(params) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({ format: "json", formatversion: "2", action: "query", ...params })) u.searchParams.set(k, v);
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(u, { headers: UA }); if (r.ok) return await r.json(); } catch {}
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error("Không gọi được wiki");
}

const a = JSON.parse(await readFile(join(root, "data/armory.json"), "utf8"));
const list = [
  ...a.primaries.map((w) => ({ name: w.name, cat: "primary" })),
  ...a.secondaries.map((w) => ({ name: w.name, cat: "secondary" })),
  ...a.grenades.map((w) => ({ name: w.name, cat: "grenade" })),
  ...a.stratagems.filter((s) => s.group === "Support Weapons").map((s) => ({ name: s.full, cat: "support" })),
];

// Đọc một trường trong khung thông tin (infobox): "| damage = ..."
const field = (ib, key) => { const m = ib.match(new RegExp(`\\|\\s*${key}\\s*=([^\\n]*)`, "i")); return m ? m[1].trim() : ""; };
const num = (s) => { const m = String(s).replace(/,/g, "").match(/(\d+(?:\.\d+)?)/); return m ? +m[1] : null; };

// Tên trong dữ liệu Helldivers Hub đôi khi viết khác tên trang wiki (chính tả Anh–Mỹ, hoa thường)
const ALT = {
  "AR-61 Tenderiser": "AR-61 Tenderizer", "SMG-72 Pummeller": "SMG-72 Pummeler", "LAS-17 Double-edge Sickle": "LAS-17 Double-Edge Sickle",
  "EAT-17 Expendable Anti-tank": "EAT-17 Expendable Anti-Tank", "FAF-14 SPEAR Launcher": "FAF-14 Spear",
};
for (const w of list) w.title = ALT[w.name] || w.name;
// Không tìm thấy trang đúng tên thì hỏi ô tìm kiếm của wiki, lấy kết quả đầu
async function searchTitle(name) {
  const r = await q({ list: "search", srsearch: name, srlimit: "1", srnamespace: "0" });
  return r.query?.search?.[0]?.title || "";
}

const out = {};
for (let i = 0; i < list.length; i += 40) {
  const batch = list.slice(i, i + 40);
  const r = await q({ prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1", titles: batch.map((w) => w.title).join("|") });
  const byTitle = new Map();
  for (const p of r.query.pages || []) byTitle.set(p.title, p.revisions?.[0]?.slots?.main?.content || "");
  const redir = new Map((r.query.redirects || []).concat(r.query.normalized || []).map((x) => [x.from, x.to]));
  for (const w of batch) {
    let t = w.title; for (let k = 0; k < 3 && redir.has(t); k++) t = redir.get(t);
    const text = byTitle.get(t) || "";
    const ib = text.match(/\{\{Infobox[\s\S]*?\n\}\}/)?.[0] || "";
    if (!ib) { w.retry = true; continue; }
    const dmgRaw = field(ib, "damage");
    // Phát chính: số đầu tiên trong {{Damage|Loại|N ...}}; loại đầu tiên (Ballistic/Explosion/Fire...)
    const dm = dmgRaw.match(/\{\{\s*Damage\s*\|\s*([A-Za-z]+)\s*\|\s*([\d,.]+)/i);
    const damage = dm ? num(dm[2]) : num(dmgRaw);
    const type = dm ? dm[1].toLowerCase() : "";
    const ap = num(field(ib, "penetration").match(/Armor\s*\|\s*(\d+)/i)?.[1] ?? field(ib, "penetration"));
    const rpm = num(field(ib, "fire_rate"));
    const capRaw = field(ib, "capacity");
    const cap = /∞|unlimited|infinite/i.test(capRaw) ? null : num(capRaw.replace(/\d+(\.\d+)?s\s*\(/, "("));
    if (damage == null) continue;
    out[w.name] = { cat: w.cat, damage, type, ap: ap ?? null, rpm: rpm ?? null, cap: cap ?? null, page: t };
  }
}
// Lượt hai: các khẩu chưa có trang, thử tìm qua ô tìm kiếm của wiki
for (const w of list.filter((x) => x.retry)) {
  const t = await searchTitle(w.title.replace(/^[A-Z]+(\/[A-Z]+)?-\d+\s*/, ""));
  if (!t) continue;
  const r = await q({ prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1", titles: t });
  const text = r.query.pages?.[0]?.revisions?.[0]?.slots?.main?.content || "";
  const ib = text.match(/\{\{Infobox[\s\S]*?\n\}\}/)?.[0] || "";
  if (!ib) continue;
  const dmgRaw = field(ib, "damage");
  const dm = dmgRaw.match(/\{\{\s*Damage\s*\|\s*([A-Za-z]+)\s*\|\s*([\d,.]+)/i);
  const damage = dm ? num(dm[2]) : num(dmgRaw);
  if (damage == null) continue;
  const capRaw = field(ib, "capacity");
  out[w.name] = { cat: w.cat, damage, type: dm ? dm[1].toLowerCase() : "", ap: num(field(ib, "penetration").match(/Armor\s*\|\s*(\d+)/i)?.[1] ?? field(ib, "penetration")) ?? null,
    rpm: num(field(ib, "fire_rate")) ?? null, cap: /∞|unlimited|infinite/i.test(capRaw) ? null : num(capRaw.replace(/\d+(\.\d+)?s\s*\(/, "(")) ?? null, page: t };
}
const path = join(root, "data/weapon-stats.json");
const json = JSON.stringify({ source: { name: "Helldivers Wiki", url: "https://helldivers.wiki.gg", license: "CC BY-NC-SA 4.0" }, weapons: out }, null, 1) + "\n";
const old = await readFile(path, "utf8").catch(() => "");
if (old !== json) await writeFile(path, json);
console.log(`Chỉ số súng: ${Object.keys(out).length}/${list.length} khẩu.`);
