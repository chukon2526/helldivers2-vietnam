// Kéo danh mục vũ khí / stratagem / booster / passive giáp từ kho dữ liệu mở của Helldivers Hub
// (github.com/damiascus/helldivers-hub-loadout-data, giấy phép MIT) → data/armory.json,
// và tải icon còn thiếu vào assets/armory/ (SVG giữ nguyên, ảnh vũ khí thu nhỏ thành WebP nếu có sharp).
// Dùng: node scripts/armory.mjs
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "damiascus/helldivers-hub-loadout-data";
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
const UA = { "user-agent": "helldivers2-vietnam-fansite" };

let sharp = null;
try { sharp = createRequire(join(root, ".tools/package.json"))("sharp"); } catch { console.log("Không có sharp: bỏ qua ảnh vũ khí mới (icon SVG vẫn tải)."); }

const exists = (p) => access(p).then(() => true, () => false);
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const slug = (s) => String(s).toLowerCase().replace(/["'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function getJson(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return r.json();
}

const data = await getJson(RAW + "loadoutData.json");
const tree = (await getJson(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`)).tree
  .filter((x) => x.type === "blob").map((x) => x.path);

// Tìm file ảnh khớp tên (bỏ dấu, không phân biệt hoa thường; chấp nhận "40-K Meltagun" cho "Meltagun").
function findFile(dir, ...names) {
  const files = tree.filter((p) => p.startsWith(dir + "/"));
  const base = (p) => norm(p.slice(dir.length + 1).replace(/\.[a-z]+$/i, ""));
  for (const n of names.filter(Boolean).map(norm)) {
    const hit = files.find((p) => base(p) === n) || files.find((p) => base(p).endsWith(n) && n.length >= 5);
    if (hit) return hit;
  }
  return null;
}

const SAFE_SVG = (s) => !/<script|\bon[a-z]+\s*=|href\s*=\s*["']\s*(https?:|javascript:)|<foreignObject/i.test(s);
let downloaded = 0;
async function fetchIcon(path, outDir, name) {
  if (!path) return null;
  const isSvg = path.toLowerCase().endsWith(".svg");
  const rel = `armory/${outDir}/${slug(name)}.${isSvg ? "svg" : "webp"}`;
  const out = join(root, "assets", rel);
  if (await exists(out)) return rel;
  if (!isSvg && !sharp) return null;
  const r = await fetch(RAW + path.split("/").map(encodeURIComponent).join("/"), { headers: UA });
  if (!r.ok) { console.warn("Không tải được", path, r.status); return null; }
  await mkdir(dirname(out), { recursive: true });
  if (isSvg) {
    const txt = await r.text();
    if (!SAFE_SVG(txt)) { console.warn("Bỏ qua SVG không an toàn:", path); return null; }
    await writeFile(out, txt);
  } else {
    const buf = Buffer.from(await r.arrayBuffer());
    await sharp(buf).resize({ width: 320, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
  }
  downloaded++;
  return rel;
}

const weapons = async (list, slot) => {
  const out = [];
  for (const w of list || []) {
    const img = await fetchIcon(findFile("Weaponry", w.name) || findFile("Icons", w.name), "w", w.name);
    out.push({
      name: w.name, slot, type: w["sub-category"] || w.category || "", warbond: w.warbond || "",
      traits: (w.traits || "").split(",").map((s) => s.trim()).filter(Boolean),
      stats: w.stats || {}, img,
    });
  }
  return out;
};

const stratagems = [];
for (const s of data.Stratagems || []) {
  const icon = await fetchIcon(findFile("Icons", s.name, s["descriptive-name"], String(s.name).replace(/"/g, "")), "s", s["descriptive-name"] || s.name);
  stratagems.push({
    name: s.name, full: s["descriptive-name"] || s.name,
    group: (s["sub-category"] || "").replace(/^Support Weapon$/, "Support Weapons"),
    code: String(s.code || "").toLowerCase().replace(/[^wasd]/g, ""),
    callIn: s["call-in-time"] ?? null, uses: s.uses ?? null, cooldown: s["cooldown-time"] ?? null,
    source: s.category || "", desc: s.description || "", icon,
  });
}

const boosters = [];
for (const b of data.Boosters || []) {
  boosters.push({ name: b.name, effect: b.effect || "", source: b.category || "", icon: await fetchIcon(findFile("Icons", b.name), "b", b.name) });
}

const out = {
  source: { name: "Helldivers Hub loadout data", url: `https://github.com/${REPO}`, license: "MIT", copyright: "Copyright (c) 2024 damiascus" },
  primaries: await weapons(data["Primary Weaponry"], "primary"),
  secondaries: await weapons(data["Secondary Weaponry"], "secondary"),
  grenades: await weapons(data.Grenades, "grenade"),
  stratagems, boosters,
  passives: (data["Armor Passives"] || []).map((p) => ({ name: p.passive, desc: p["passive-description"] || "" })),
};

const path = join(root, "data/armory.json");
const old = await readFile(path, "utf8").catch(() => "");
const json = JSON.stringify(out, null, 1) + "\n";
if (old === json) console.log("Danh mục không đổi.");
else { await writeFile(path, json); console.log(`Đã cập nhật danh mục: ${out.primaries.length} vũ khí chính, ${out.secondaries.length} phụ, ${out.grenades.length} lựu đạn, ${stratagems.length} stratagem.`); }
console.log(`Tải mới ${downloaded} icon/ảnh.`);
