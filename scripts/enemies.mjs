// Kéo thông tin địch (máu, độ khó xuất hiện, mô tả, ảnh) từ Helldivers Wiki (wiki.gg, CC BY-NC-SA 4.0)
// → data/enemies.json, ảnh thu nhỏ vào assets/armory/e/ (cần sharp trong .tools/).
// Dùng: node scripts/enemies.mjs
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://helldivers.wiki.gg/api.php";
const UA = { "user-agent": "helldivers2-vietnam-fansite/1.0" };
const FACTIONS = { Terminids: "Terminids", Terminid: "Terminids", Automatons: "Automaton", Automaton: "Automaton", Illuminate: "Illuminate" };
const SKIP = /^(Helldivers 1:|Helldiver$|SEAF Soldier|Civilian)/;

let sharp = null;
try { sharp = createRequire(join(root, ".tools/package.json"))("sharp"); } catch {}
const exists = (p) => access(p).then(() => true, () => false);
const slug = (s) => String(s).toLowerCase().replace(/["'’()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (params) => fetch(API + "?" + new URLSearchParams({ format: "json", formatversion: "2", ...params }), { headers: UA }).then((r) => { if (!r.ok) throw new Error("wiki HTTP " + r.status); return r.json(); });

const titles = (await q({ action: "query", list: "embeddedin", eititle: "Template:Infobox Enemy", einamespace: "0", eilimit: "500" }))
  .query.embeddedin.map((x) => x.title).filter((t) => !SKIP.test(t));

// Đọc một trường trong {{Infobox Enemy ...}}: lấy tới dấu "|" đầu dòng tiếp theo.
function field(src, name) {
  const m = src.match(new RegExp(`^\\s*\\|\\s*${name}\\s*=([\\s\\S]*?)(?=^\\s*\\||^\\}\\})`, "m"));
  return m ? m[1].trim() : "";
}
const plain = (s) => s
  .replace(/\{\{Difficulty\|(\d+)[^}]*\}\}/gi, "$1")
  .replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1")
  .replace(/<[^>]+>/g, " ").replace(/'{2,}/g, "").replace(/\s+/g, " ").trim();

const enemies = [];
for (let i = 0; i < titles.length; i += 10) {
  const batch = titles.slice(i, i + 10);
  const res = await q({ action: "query", prop: "revisions|categories", rvprop: "content", rvslots: "main", cllimit: "max", titles: batch.join("|") });
  for (const p of res.query.pages) {
    const src = p.revisions?.[0]?.slots?.main?.content || "";
    const box = src.slice(src.indexOf("{{Infobox Enemy"));
    if (!box) continue;
    // Trường "faction" có thể là nhánh phụ (Caustic Strain, Jet Brigade…): khi đó dựa vào danh mục của trang.
    const cats = (p.categories || []).map((c) => c.title.replace(/^Category:/, ""));
    const faction = FACTIONS[plain(field(box, "faction")).split(/[ ,]/)[0]]
      || ["Terminids", "Automatons", "Illuminate"].map((f) => cats.some((c) => c === f || c.startsWith(f + " ") || c.endsWith(" " + f)) && FACTIONS[f]).find(Boolean);
    if (!faction) continue;
    const hm = field(box, "health").match(/\d[\d,.]*/); // số đầu tiên (có trang ghi nhiều mức máu)
    const health = hm ? parseInt(hm[0].replace(/[,.]/g, ""), 10) : null;
    const diff = parseInt(plain(field(box, "min_difficulty")), 10) || null;
    enemies.push({ name: p.title, faction, health, minDifficulty: diff, desc: plain(field(box, "description")), image: field(box, "image").replace(/^File:/i, "") || null });
  }
}

// Ảnh: hỏi URL bản thu nhỏ rồi tải về (chỉ những ảnh chưa có).
let downloaded = 0;
if (sharp) {
  const need = enemies.filter((e) => e.image);
  for (let i = 0; i < need.length; i += 40) {
    const batch = need.slice(i, i + 40);
    const info = await q({ action: "query", prop: "imageinfo", iiprop: "url", iiurlwidth: "240", titles: batch.map((e) => "File:" + e.image).join("|") });
    const byTitle = new Map(info.query.pages.map((p) => [p.title.replace(/^File:/, "").replace(/_/g, " "), p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url]));
    for (const e of batch) {
      const url = byTitle.get(e.image.replace(/_/g, " "));
      const rel = `armory/e/${slug(e.name)}.webp`;
      const out = join(root, "assets", rel);
      if (await exists(out)) { e.img = rel; continue; }
      if (!url) continue;
      const r = await fetch(url, { headers: UA });
      if (!r.ok) continue;
      await mkdir(dirname(out), { recursive: true });
      await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 200, height: 200, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
      e.img = rel; downloaded++;
    }
  }
} else {
  for (const e of enemies) { const rel = `armory/e/${slug(e.name)}.webp`; if (await exists(join(root, "assets", rel))) e.img = rel; }
}
for (const e of enemies) delete e.image;
enemies.sort((a, b) => a.faction.localeCompare(b.faction) || (b.health || 0) - (a.health || 0));

const out = { source: { name: "Helldivers Wiki", url: "https://helldivers.wiki.gg", license: "CC BY-NC-SA 4.0" }, enemies };
const path = join(root, "data/enemies.json");
const old = await readFile(path, "utf8").catch(() => "");
const json = JSON.stringify(out, null, 1) + "\n";
if (old === json) console.log("Dữ liệu địch không đổi.");
else { await writeFile(path, json); console.log(`Đã cập nhật ${enemies.length} loại địch.`); }
console.log(`Tải mới ${downloaded} ảnh địch.`);
