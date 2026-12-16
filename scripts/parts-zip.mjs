// Nhập bộ ảnh tô sáng bộ phận địch do tác giả Helldivers 2 Damage Calculator (Lord_Johnsun) gửi,
// gốc từ Helldivers Wiki (wiki.gg, CC BY-NC-SA 4.0). Cách dùng:
//   node scripts/parts-zip.mjs "<thư mục Body_Part_Images đã giải nén>"
// Ảnh được nén về webp nhỏ, lưu ở assets/armory/p/<địch>/<bộ-phận>-<góc>.webp; danh mục ở data/parts.json.
import { readFile, writeFile, mkdir, readdir, rm, stat } from "node:fs/promises";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const sharp = require(join(root, ".tools/node_modules/sharp"));
const SRC = process.argv[2];
if (!SRC) { console.error("Thiếu đường dẫn thư mục Body_Part_Images"); process.exit(1); }

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Thư mục gốc dùng chung thân hình cho vài loại địch khác tên
const ALIAS = {
  "Hulk": ["Hulk Obliterator"], "Jet Brigade Hulk": ["Jet Brigade Hulk Bruiser", "Jet Brigade Hulk Scorcher"],
  "Raider": ["Assault Raider", "Rocket Raider", "Incendiary Rocket Raider"], "Jet Brigade Raider": ["Jet Brigade Trooper"],
  "Voteless (Medium)": ["Voteless"], "Overship": ["Illuminate Overship"], "Incendiary Devastator": ["Conflagration Devastator"],
};
// Tên gọi khác nhau giữa tên file ảnh và tên bộ phận trong dữ liệu wiki
const SYN = { vent: "heatsink", vents: "heatsink", heat: "heatsink", sink: "heatsink", chest: "torso", pack: "backpack", jetpack: "backpack", gatling: "gun", guns: "gun" };
const VIEW_RE = /^(front|rear|back|side|top|bottom|left|right|under|underside|\d+)$/i;
const words = (s) => s.replace(/\(\d+\)/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean)
  .map((w) => SYN[w] || (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
const score = (a, b) => { const A = new Set(words(a)), B = new Set(words(b)); let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, new Set([...A, ...B]).size); };

const { enemies } = JSON.parse(await readFile(join(root, "data/enemies.json"), "utf8"));
const folders = {};
for (const fac of await readdir(SRC)) {
  const fp = join(SRC, fac); if (!(await stat(fp)).isDirectory()) continue;
  for (const en of await readdir(fp)) { const d = join(fp, en); if ((await stat(d)).isDirectory()) folders[en] = d; }
}

await rm(join(root, "assets/armory/p"), { recursive: true, force: true });
const out = {};
let n = 0;
for (const e of enemies) {
  const src = folders[e.name] ? e.name : Object.keys(ALIAS).find((k) => ALIAS[k].includes(e.name) && folders[k]);
  if (!src) continue;
  const toks = new Set(`${src} ${e.name}`.toLowerCase().split(/[\s_()]+/).filter(Boolean));
  const files = (await readdir(folders[src])).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !/enemy_icon|placeholder/i.test(f));
  const parts = {};
  for (const f of files) {
    const bits = f.slice(0, -extname(f).length).split("_");
    while (bits.length > 1 && toks.has(bits[0].toLowerCase())) bits.shift();
    let view = "";
    while (bits.length > 1 && VIEW_RE.test(bits[bits.length - 1])) view = bits.pop().toLowerCase() + (view ? "-" + view : "");
    // Chữ chỉ hướng đứng đầu tên bộ phận (vd "Front_Engine") là một phần tên, không phải góc chụp: giữ lại
    if (view === "back") view = "rear";
    const label = bits.join(" ").replace(/-/g, " ").trim();
    const isMain = /^main( health)?$/i.test(label) || /main health/i.test(label);
    let part = isMain ? "Main" : null, best = 0;
    if (!part) for (const p of e.parts || []) { const s = score(label, p.name); if (s > best) { best = s; part = p.name; } }
    if (!part) continue; // không ghép được bộ phận nào thì bỏ
    const v = view || "front";
    const slot = (parts[part] ||= {});
    if (slot[v] && !isMain) continue; // đã có ảnh góc này rồi
    const rel = `armory/p/${slug(e.name)}/${slug(part)}-${v}.webp`;
    await mkdir(join(root, "assets", dirname(rel)), { recursive: true });
    await sharp(join(folders[src], f)).resize({ width: 380, height: 380, fit: "inside", withoutEnlargement: true }).webp({ quality: 70 }).toFile(join(root, "assets", rel));
    slot[v] = rel; n++;
  }
  if (Object.keys(parts).length) out[e.name] = parts;
}
await writeFile(join(root, "data/parts.json"), JSON.stringify({
  source: { name: "Helldivers Wiki (bộ ảnh do Helldivers 2 Damage Calculator gom lại)", url: "https://helldivers.wiki.gg", license: "CC BY-NC-SA 4.0", via: "https://helldivers-calculator.netlify.app/" },
  enemies: out,
}, null, 1) + "\n");
console.log(`Xong: ${n} ảnh, ${Object.keys(out).length} loại địch.`);
