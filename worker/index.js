// "Người trực quầy" của Bảng Quân Trang Cộng Đồng, chạy trên Cloudflare Workers.
// Mọi đường dẫn /api/* đi qua đây; phần còn lại là web tĩnh (env.ASSETS) như cũ.
// Cơ sở dữ liệu: D1 "hd2vn-builds" (env.DB). Mã bí mật: ADMIN_KEY (cất trong Secrets của Worker), dùng cho trang quản lý.
// Không dùng ô xác minh chống robot (người dùng chọn bỏ): chống phá bằng giới hạn bài/ngày, lọc chữ, chặn link, bẫy vô hình, báo cáo.

const LIMIT_POSTS_PER_DAY = 5;      // mỗi mạng (IP) đăng tối đa
const LIMIT_LIKES_PER_DAY = 200;    // chống bấm thích hàng loạt
const HIDE_AFTER_REPORTS = 3;       // bị báo cáo từ chừng này máy thì tự ẩn chờ duyệt
const DAY = 86400000, WEEK = 7 * DAY;
const FACTIONS = ["Automaton", "Terminids", "Illuminate"];
const DIFFS = ["", "1-4", "5-7", "8-10"];

// Chữ bậy: so trên chữ đã bỏ dấu, bỏ khoảng trắng/ký tự đặc biệt
// Chỉ chặn từ chắc chắn bậy; bỏ các từ trùng chữ thường khi bỏ dấu (lớn, các, buổi, ngủ…)
const BAD = ["djt", "dmm", "dcm", "dkm", "dmcs", "vcl", "vkl", "du ma", "dume", "dit me", "dit con", "occho", "oc cho", "con cac", "cai lon",
  "fuck", "shit", "bitch", "cunt", "dick", "pussy", "nigger", "nigga", "faggot", "retard", "porn", "sex"];
const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
const BAD_WORD = new RegExp(`(^|[^a-z0-9])(${BAD.map((w) => w.replace(/ /g, "[^a-z0-9]*")).join("|")})(?=$|[^a-z0-9])`);
const BAD_JOIN = ["fuck", "shit", "bitch", "nigger", "faggot", "dumame", "ditme", "dcmm", "occho"];
const isBad = (s) => { const f = fold(s); const j = f.replace(/[^a-z0-9]/g, ""); return BAD_WORD.test(f) || BAD_JOIN.some((w) => j.includes(w)); };

const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
const err = (msg, status = 400) => json({ error: msg }, status);
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const cleanNote = (s, max) => String(s ?? "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);

async function sha(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Không lưu IP thật: chỉ lưu dấu băm có muối (muối = ADMIN_KEY), đủ để đếm giới hạn.
const ipHash = (req, env) => sha((req.headers.get("cf-connecting-ip") || "local") + "|" + (env.ADMIN_KEY || "hd2vn"));
const newId = () => { const a = crypto.getRandomValues(new Uint8Array(6)); return [...a].map((x) => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join(""); };

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS builds (id TEXT PRIMARY KEY, created INTEGER NOT NULL, faction TEXT NOT NULL, diff TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL, nick TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', items TEXT NOT NULL, likes INTEGER NOT NULL DEFAULT 0,
      reports INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0, ip TEXT NOT NULL DEFAULT '')`),
    db.prepare(`CREATE INDEX IF NOT EXISTS builds_new ON builds (hidden, created DESC)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS likes (build_id TEXT NOT NULL, device TEXT NOT NULL, ip TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (build_id, device))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS likes_time ON likes (created)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS reports (build_id TEXT NOT NULL, device TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (build_id, device))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS online (id TEXT PRIMARY KEY, seen INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS online_seen ON online (seen)`),
  ]);
  ready = true;
}

// Danh mục hợp lệ lấy từ chính file dữ liệu của web, để không ai gửi tên đồ bịa
let catalog = null;
async function getCatalog(env, origin) {
  if (catalog) return catalog;
  const load = (p) => env.ASSETS.fetch(new Request(origin + p)).then((r) => r.json());
  const [a, ar] = await Promise.all([load("/data/armory.json"), load("/data/armor.json")]);
  catalog = {
    primary: new Set(a.primaries.map((x) => x.name)), secondary: new Set(a.secondaries.map((x) => x.name)), grenade: new Set(a.grenades.map((x) => x.name)),
    strat: new Set(a.stratagems.map((x) => x.full)), booster: new Set(a.boosters.map((x) => x.name)), armor: new Set(ar.armor.map((x) => x.name)),
  };
  return catalog;
}

async function checkItems(it, env, origin) {
  const c = await getCatalog(env, origin);
  if (!it || typeof it !== "object") return null;
  const strat = Array.isArray(it.strat) ? it.strat.slice(0, 4).map(String) : [];
  if (strat.length !== 4 || new Set(strat).size !== 4 || !strat.every((s) => c.strat.has(s))) return null;
  const out = { strat };
  for (const k of ["primary", "secondary", "grenade", "armor", "booster"]) {
    const v = String(it[k] || "");
    if (!c[k].has(v)) return null;
    out[k] = v;
  }
  return out;
}

const pub = (b) => ({ id: b.id, created: b.created, faction: b.faction, diff: b.diff, name: b.name, nick: b.nick, note: b.note, items: JSON.parse(b.items), likes: b.likes, week: b.week ?? undefined });
const isAdmin = (req, env) => !!env.ADMIN_KEY && req.headers.get("x-admin-key") === env.ADMIN_KEY;

async function api(req, env, url) {
  const db = env.DB; if (!db) return err("Chưa nối cơ sở dữ liệu", 503);
  await setup(db);
  const path = url.pathname.replace(/\/+$/, "");
  const m = req.method;
  const now = Date.now();

  // Kiểm tra cấu hình (không bao giờ trả mã ra ngoài)
  if (path === "/api/health") return json({ db: true, admin: !!env.ADMIN_KEY });

  // Đếm người đang xem: trình duyệt báo danh ~2 phút/lần bằng một mã ngẫu nhiên (không lưu IP).
  // Đếm số mã báo danh trong 100 giây gần nhất (trình duyệt báo 45 giây/lần, tắt hoặc ẩn trang thì báo rời đi). Thỉnh thoảng dọn mã cũ.
  if (path === "/api/online" && m === "POST") {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    if (!/^[a-z0-9]{8,32}$/.test(id)) return err("Mã không hợp lệ.", 400);
    // Tắt / ẩn trang: xóa ngay mã này cho số giảm liền
    if (body.leave) { await db.prepare(`DELETE FROM online WHERE id = ?`).bind(id).run(); return json({ ok: true }); }
    const stmts = [db.prepare(`INSERT INTO online (id, seen) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET seen = excluded.seen`).bind(id, now)];
    if (Math.random() < 0.05) stmts.push(db.prepare(`DELETE FROM online WHERE seen < ?`).bind(now - 15 * 60 * 1000));
    stmts.push(db.prepare(`SELECT COUNT(*) AS n FROM online WHERE seen > ?`).bind(now - 100 * 1000));
    const res = await db.batch(stmts);
    const n = res[res.length - 1].results[0]?.n || 1;
    return json({ n });
  }

  // Số bộ đang hiện + số bộ mới trong tuần (cho nút chuyển và ô ở Tổng Quan)
  if (path === "/api/builds/stats" && m === "GET") {
    const r = await db.prepare(`SELECT COUNT(*) AS total, SUM(CASE WHEN created > ? THEN 1 ELSE 0 END) AS week FROM builds WHERE hidden = 0`).bind(now - WEEK).first();
    return json({ total: r?.total || 0, week: r?.week || 0 });
  }

  // Danh sách
  if (path === "/api/builds" && m === "GET") {
    const fac = url.searchParams.get("faction"), sort = ["top", "all"].includes(url.searchParams.get("sort")) ? url.searchParams.get("sort") : "new";
    const page = Math.max(0, Math.min(50, +url.searchParams.get("page") || 0)), size = 12;
    const where = ["hidden = 0"], args = [];
    if (FACTIONS.includes(fac)) { where.push("faction = ?"); args.push(fac); }
    const sql = sort === "top"
      ? `SELECT b.*, (SELECT COUNT(*) FROM likes l WHERE l.build_id = b.id AND l.created > ?) AS week FROM builds b WHERE ${where.join(" AND ")} ORDER BY week DESC, likes DESC, created DESC LIMIT ? OFFSET ?`
      : sort === "all" ? `SELECT * FROM builds WHERE ${where.join(" AND ")} ORDER BY likes DESC, created DESC LIMIT ? OFFSET ?`
      : `SELECT * FROM builds WHERE ${where.join(" AND ")} ORDER BY created DESC LIMIT ? OFFSET ?`;
    const params = sort === "top" ? [now - WEEK, ...args, size + 1, page * size] : [...args, size + 1, page * size];
    const { results } = await db.prepare(sql).bind(...params).all();
    return json({ items: results.slice(0, size).map(pub), more: results.length > size });
  }

  // Một bộ
  let mm = path.match(/^\/api\/builds\/([a-z0-9]{6,12})$/);
  if (mm && m === "GET") {
    const b = await db.prepare("SELECT * FROM builds WHERE id = ? AND hidden = 0").bind(mm[1]).first();
    return b ? json(pub(b)) : err("Không tìm thấy bộ quân trang này (có thể đã bị xóa).", 404);
  }

  // Đăng bài
  if (path === "/api/builds" && m === "POST") {
    let body; try { body = await req.json(); } catch { return err("Dữ liệu gửi lên bị lỗi."); }
    const ip = await ipHash(req, env);
    const posted = await db.prepare("SELECT COUNT(*) AS n FROM builds WHERE ip = ? AND created > ?").bind(ip, now - DAY).first();
    if (posted.n >= LIMIT_POSTS_PER_DAY) return err(`Mỗi ngày chỉ đăng được ${LIMIT_POSTS_PER_DAY} bộ. Mai quay lại nhé!`, 429);
    // Bẫy vô hình: người thật không thấy ô "website" nên để trống; máy tự động hay điền bừa. Mở khung dưới 4 giây đã đăng cũng coi là máy.
    if (body.website || (+body.opened && now - +body.opened < 4000)) return err("Đăng nhanh quá, thử lại sau vài giây nhé.", 400);
    const items = await checkItems(body.items, env, url.origin);
    if (!items) return err("Bộ quân trang chưa đủ hoặc có món không hợp lệ (cần 4 stratagem khác nhau, đủ súng, lựu đạn, giáp, booster).");
    const faction = FACTIONS.includes(body.faction) ? body.faction : null;
    if (!faction) return err("Chọn phe cho bộ quân trang.");
    const diff = DIFFS.includes(body.diff) ? body.diff : "";
    const name = clean(body.name, 40), nick = clean(body.nick, 20) /* không còn ô biệt danh, giữ cột cho bài cũ */, note = cleanNote(body.note, 300);
    if (name.length < 3) return err("Tên bộ cần ít nhất 3 ký tự.");
    if ([name, nick, note].some(isBad)) return err("Tên hoặc ghi chú có chữ không phù hợp. Sửa lại giúp nhé.");
    if (/https?:\/\/|www\.|\.com\b|discord\.gg/i.test(name + " " + nick + " " + note)) return err("Không được chèn đường link vào bài.");
    const id = newId();
    await db.prepare("INSERT INTO builds (id, created, faction, diff, name, nick, note, items, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, now, faction, diff, name, nick, note, JSON.stringify(items), ip).run();
    return json({ id }, 201);
  }

  // Thích / báo cáo
  mm = path.match(/^\/api\/builds\/([a-z0-9]{6,12})\/(like|report)$/);
  if (mm && m === "POST") {
    const [, id, act] = mm;
    let body = {}; try { body = await req.json(); } catch {}
    const device = clean(body.device, 40);
    if (!/^[a-z0-9-]{10,40}$/i.test(device)) return err("Thiếu mã máy.");
    const b = await db.prepare("SELECT id, likes, reports FROM builds WHERE id = ? AND hidden = 0").bind(id).first();
    if (!b) return err("Không tìm thấy bộ quân trang này.", 404);
    if (act === "like") {
      const ip = await ipHash(req, env);
      const n = await db.prepare("SELECT COUNT(*) AS n FROM likes WHERE ip = ? AND created > ?").bind(ip, now - DAY).first();
      if (n.n >= LIMIT_LIKES_PER_DAY) return err("Bấm thích nhiều quá rồi, mai tiếp nhé.", 429);
      const r = await db.prepare("INSERT OR IGNORE INTO likes (build_id, device, ip, created) VALUES (?, ?, ?, ?)").bind(id, device, ip, now).run();
      if (r.meta.changes) await db.prepare("UPDATE builds SET likes = likes + 1 WHERE id = ?").bind(id).run();
      return json({ likes: b.likes + (r.meta.changes ? 1 : 0), liked: true });
    }
    const r = await db.prepare("INSERT OR IGNORE INTO reports (build_id, device, created) VALUES (?, ?, ?)").bind(id, device, now).run();
    if (r.meta.changes) await db.prepare("UPDATE builds SET reports = reports + 1, hidden = CASE WHEN reports + 1 >= ? THEN 1 ELSE hidden END WHERE id = ?").bind(HIDE_AFTER_REPORTS, id).run();
    return json({ ok: true });
  }

  // Quản lý (cần ADMIN_KEY)
  if (path.startsWith("/api/admin/")) {
    if (!isAdmin(req, env)) return err("Sai mật khẩu quản lý.", 401);
    if (path === "/api/admin/builds" && m === "GET") {
      const only = url.searchParams.get("show");
      const where = only === "hidden" ? "WHERE hidden = 1" : only === "reported" ? "WHERE reports > 0" : "";
      const { results } = await db.prepare(`SELECT * FROM builds ${where} ORDER BY created DESC LIMIT 100`).all();
      return json({ items: results.map((b) => ({ ...pub(b), reports: b.reports, hidden: !!b.hidden })) });
    }
    mm = path.match(/^\/api\/admin\/builds\/([a-z0-9]{6,12})$/);
    if (mm && m === "POST") {
      let body = {}; try { body = await req.json(); } catch {}
      const id = mm[1];
      if (body.action === "delete") await db.batch([db.prepare("DELETE FROM builds WHERE id = ?").bind(id), db.prepare("DELETE FROM likes WHERE build_id = ?").bind(id), db.prepare("DELETE FROM reports WHERE build_id = ?").bind(id)]);
      else if (body.action === "hide") await db.prepare("UPDATE builds SET hidden = 1 WHERE id = ?").bind(id).run();
      else if (body.action === "show") await db.batch([db.prepare("UPDATE builds SET hidden = 0, reports = 0 WHERE id = ?").bind(id), db.prepare("DELETE FROM reports WHERE build_id = ?").bind(id)]);
      else return err("Không rõ thao tác.");
      return json({ ok: true });
    }
  }
  return err("Không có đường dẫn này.", 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req, env, url); }
      catch (e) { console.error(e); return err("Máy chủ gặp lỗi, thử lại sau.", 500); }
    }
    return env.ASSETS.fetch(req);
  },
};
