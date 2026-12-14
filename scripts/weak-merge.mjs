// Gộp cách đánh viết tay (scripts/weak-src/*.mjs) vào data/wiki-vi.json → enemies.
// Mục viết tay có "manual": true, wiki-vi.mjs (Gemini) sẽ không ghi đè.
// Dùng: node scripts/weak-merge.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import automaton from "./weak-src/automaton.mjs";
import illuminate from "./weak-src/illuminate.mjs";
import terminids from "./weak-src/terminids.mjs";
import PARTS from "./weak-src/parts.mjs";
import SPOTS from "./weak-src/spots.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFile(join(root, p), "utf8").then(JSON.parse);
const enemies = (await read("data/enemies.json")).enemies;
const store = await read("data/wiki-vi.json");
const all = { ...automaton, ...illuminate, ...terminids };

let n = 0, bad = 0;
for (const [name, [summary, weak]] of Object.entries(all)) {
  const e = enemies.find((x) => x.name === name);
  if (!e) { console.warn("Không có địch tên:", name); bad++; continue; }
  const parts = new Set(e.parts.map((p) => p.name));
  for (const [part] of weak) if (!parts.has(part)) { console.warn(`${name}: không có bộ phận "${part}"`); bad++; }
  const old = store.enemies[name] || {};
  store.enemies[name] = { manual: true, summary, weak: weak.map(([part, label, how]) => ({ part: parts.has(part) ? part : null, label, how })), parts: Object.fromEntries(Object.entries(old.parts || {}).filter(([k]) => parts.has(k))) };
  n++;
}
// Tên bộ phận: "Side Circuits (2) (Broken Side Armor)" → tra "Side Circuits", gắn lại "(2)" và "(giáp đã vỡ)"
for (const e of enemies) {
  const v = store.enemies[e.name]; if (!v) continue;
  v.parts ||= {};
  for (const p of e.parts) {
    if (v.parts[p.name]) continue;
    const broken = /\(Broken [^)]*\)/.test(p.name);
    const cnt = (p.name.match(/\((\d+)\)/) || [])[1];
    const base = p.name.replace(/\s*\((?:\d+|Broken [^)]*)\)/g, "").trim();
    if (PARTS[base]) v.parts[p.name] = PARTS[base] + (cnt ? ` (${cnt})` : "") + (broken ? " (giáp đã vỡ)" : "");
  }
}
// Chấm trên ảnh → data/spots.json (mỗi con: [{part, x, y, label}])
const spotsOut = {};
for (const [name, map] of Object.entries(SPOTS)) {
  const e = enemies.find((x) => x.name === name);
  if (!e) { console.warn("Chấm: không có địch tên", name); bad++; continue; }
  const weak = store.enemies[name]?.weak || [];
  spotsOut[name] = Object.entries(map).map(([part, [x, y]]) => {
    if (!e.parts.some((p) => p.name === part)) { console.warn(`Chấm ${name}: không có bộ phận "${part}"`); bad++; }
    const w = weak.find((k) => k.part === part);
    if (!w) console.warn(`Chấm ${name}: "${part}" không nằm trong danh sách điểm yếu`);
    return { part, x, y, label: w?.label || store.enemies[name]?.parts?.[part] || part };
  });
}
await writeFile(join(root, "data/spots.json"), JSON.stringify(spotsOut, null, 1) + "\n");
const missing = enemies.filter((e) => !store.enemies[e.name]).map((e) => e.name);
await writeFile(join(root, "data/wiki-vi.json"), JSON.stringify(store, null, 1) + "\n");
console.log(`Đã gộp ${n} loại địch, ${bad} lỗi. Còn thiếu: ${missing.join(", ") || "không"}`);
