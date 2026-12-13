// Gộp các bản dịch đã điền trong tmp/pending.json vào data/translations.json.
// Dùng: node scripts/merge.mjs [đường dẫn file, mặc định tmp/pending.json]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = process.argv[2] || join(root, "tmp/pending.json");
const trPath = join(root, "data/translations.json");

const items = JSON.parse(await readFile(file, "utf8"));
const tr = JSON.parse(await readFile(trPath, "utf8"));
tr.entries ||= {};

let n = 0;
const tagCount = (s) => (String(s).match(/<i=\d>/g) || []).length;
for (const it of items) {
  if (!it.key || !it.en || !it.vi || !it.vi.trim()) continue;
  if (tagCount(it.en) !== tagCount(it.vi)) {
    console.warn(`Bỏ qua ${it.key}: số thẻ <i=…> không khớp bản gốc.`);
    continue;
  }
  tr.entries[it.key] = { en: it.en, vi: it.vi.trim() };
  n++;
}
if (!n) { console.log("Không có bản dịch hợp lệ nào để gộp."); process.exit(0); }
tr.updated = new Date().toISOString();

// Sắp xếp khoá cho file gọn, dễ xem thay đổi
tr.entries = Object.fromEntries(Object.entries(tr.entries).sort(([a], [b]) => b.localeCompare(a, "en", { numeric: true })));
await writeFile(trPath, JSON.stringify(tr, null, 2) + "\n", "utf8");
console.log(`Đã gộp ${n} bản dịch vào data/translations.json`);
