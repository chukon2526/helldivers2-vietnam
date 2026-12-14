// Kéo danh sách bộ giáp từ Helldivers Wiki (wiki.gg, CC BY-NC-SA 4.0) → data/armor.json,
// ảnh giáp thu nhỏ vào assets/armory/a/ (cần sharp trong .tools/). Dùng: node scripts/armor.mjs
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://helldivers.wiki.gg/api.php";
const UA = { "user-agent": "helldivers2-vietnam-fansite/1.0" };
let sharp = null;
try { sharp = createRequire(join(root, ".tools/package.json"))("sharp"); } catch {}
const exists = (p) => access(p).then(() => true, () => false);
const slug = (s) => String(s).toLowerCase().replace(/["'’()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (params) => fetch(API + "?" + new URLSearchParams({ format: "json", formatversion: "2", ...params }), { headers: UA }).then((r) => { if (!r.ok) throw new Error("wiki HTTP " + r.status); return r.json(); });

const titles = (await q({ action: "query", list: "embeddedin", eititle: "Template:Infobox Armor", einamespace: "0", eilimit: "500" }))
  .query.embeddedin.map((x) => x.title);

const field = (src, name) => { const m = src.match(new RegExp(`\\|\\s*${name}\\s*=([^\\n|]*)`)); return m ? m[1].trim() : ""; };
const plain = (s) => s.replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/<[^>]+>/g, " ").replace(/'{2,}/g, "").replace(/\s+/g, " ").trim();
const num = (s) => { const m = String(s).match(/\d+/); return m ? +m[0] : null; };

const armor = [];
for (let i = 0; i < titles.length; i += 20) {
  const res = await q({ action: "query", prop: "revisions", rvprop: "content", rvslots: "main", titles: titles.slice(i, i + 20).join("|") });
  for (const p of res.query.pages) {
    const src = p.revisions?.[0]?.slots?.main?.content || "";
    const b = src.indexOf("{{Infobox Armor"); if (b < 0) continue;
    const box = src.slice(b, b + 2500).replace(/\{\{PAGENAME\}\}/g, p.title);
    const type = plain(field(box, "type"));
    if (!/light|medium|heavy/i.test(type)) continue;
    const quote = src.match(/\{\{Quote\|([^|}]+)/);
    armor.push({
      name: p.title, type: type.replace(/^./, (c) => c.toUpperCase()),
      armor: num(field(box, "armor")), speed: num(field(box, "speed")), stamina: num(field(box, "stam_regen")),
      passive: plain(field(box, "passive")) || null, source: plain(field(box, "source")) || null,
      desc: quote ? plain(quote[1]) : "", image: field(box, "image").replace(/^File:/i, "") || null,
    });
  }
}

let downloaded = 0;
const need = armor.filter((a) => a.image);
for (let i = 0; i < need.length; i += 40) {
  const batch = need.slice(i, i + 40);
  const info = await q({ action: "query", prop: "imageinfo", iiprop: "url", iiurlwidth: "300", titles: batch.map((a) => "File:" + a.image).join("|") });
  const byTitle = new Map(info.query.pages.map((p) => [p.title.replace(/^File:/, "").replace(/_/g, " "), p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url]));
  for (const a of batch) {
    const rel = `armory/a/${slug(a.name)}.webp`, out = join(root, "assets", rel);
    if (await exists(out)) { a.img = rel; continue; }
    const url = byTitle.get(a.image.replace(/_/g, " "));
    if (!url || !sharp) continue;
    const r = await fetch(url, { headers: UA }); if (!r.ok) continue;
    await mkdir(dirname(out), { recursive: true });
    await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 240, height: 300, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    a.img = rel; downloaded++;
  }
}
for (const a of armor) delete a.image;
const order = { Light: 0, Medium: 1, Heavy: 2 };
armor.sort((a, b) => order[a.type] - order[b.type] || a.name.localeCompare(b.name));

const out = { source: { name: "Helldivers Wiki", url: "https://helldivers.wiki.gg", license: "CC BY-NC-SA 4.0" }, armor };
const path = join(root, "data/armor.json");
const json = JSON.stringify(out, null, 1) + "\n";
if ((await readFile(path, "utf8").catch(() => "")) === json) console.log("Dữ liệu giáp không đổi.");
else { await writeFile(path, json); console.log(`Đã cập nhật ${armor.length} bộ giáp.`); }
console.log(`Tải mới ${downloaded} ảnh giáp.`);
