// Bảng Quân Trang Cộng Đồng (trong tab Quân Trang): tự ráp bộ, đăng lên bảng chung, thích, gửi link, chép về sửa, báo cáo.
// Trang quản lý: mở ?quanly#quan-trang, nhập mật khẩu ADMIN_KEY.
// Máy chủ: worker/index.js (/api/*). Không có ô xác minh chống robot; có bẫy vô hình #qb-hp. Ảnh: giáp từ Helldivers Wiki, icon từ Helldivers Hub (có sẵn trong web).
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const V = (document.currentScript?.src.match(/\?v=(\d+)/) || [])[1] || "";
  const get = (p) => fetch(p + (V ? "?v=" + V : ""), { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
  const ARROW = { w: "↑", s: "↓", a: "←", d: "→" };
  const FAC = { Automaton: ["Automaton", "var(--automaton)", "faction-automaton"], Terminids: ["Terminid", "var(--terminids)", "faction-terminids"], Illuminate: ["Illuminate", "var(--illuminate)", "faction-illuminate"] };
  const DIFF = { "": "Mọi cấp", "1-4": "Cấp 1–4", "5-7": "Cấp 5–7", "8-10": "Cấp 8–10" };
  const GROUP = { "Support Weapons": "Vũ khí hỗ trợ", Orbital: "Orbital", Eagle: "Eagle", Backpack: "Ba lô", Emplacement: "Ụ cố định", Sentry: "Tháp pháo", Vehicle: "Phương tiện" };
  const SLOTS = [["strat", 0, "Stratagem 1"], ["strat", 1, "Stratagem 2"], ["strat", 2, "Stratagem 3"], ["strat", 3, "Stratagem 4"],
    ["primary", null, "Vũ khí chính"], ["secondary", null, "Vũ khí phụ"], ["grenade", null, "Lựu đạn"], ["armor", null, "Giáp"], ["booster", null, "Booster"]];

  // ---------- Máy này ----------
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  let device = store.get("qb-device", "");
  if (!/^[a-z0-9-]{10,40}$/i.test(device)) { device = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)); store.set("qb-device", device); }
  const liked = new Set(store.get("qb-liked", []));
  const reported = new Set(store.get("qb-reported", []));

  // ---------- Danh mục đồ ----------
  let C = null, loading = null;
  function load() {
    if (!loading) loading = Promise.all([get("data/armory.json"), get("data/armor.json")]).then(([a, ar]) => {
      const m = (list, key, slot, img) => new Map(list.map((x) => [x[key], { name: x[key], img: x[img], slot, raw: x }]));
      C = {
        strat: m(a.stratagems, "full", "strat", "icon"), primary: m(a.primaries, "name", "primary", "img"), secondary: m(a.secondaries, "name", "secondary", "img"),
        grenade: m(a.grenades, "name", "grenade", "img"), booster: m(a.boosters, "name", "booster", "icon"), armor: m(ar.armor, "name", "armor", "img"),
      };
    });
    return loading;
  }
  const item = (slot, name) => C[slot]?.get(name) || { name, img: null, slot, raw: {} };
  const img = (src, alt, cls) => { const i = el("img", cls); i.alt = alt || ""; i.loading = "lazy"; i.decoding = "async"; if (src) i.src = "assets/" + src; else i.classList.add("noimg"); return i; };
  const codeKeys = (code) => { const b = el("span", "qt-code"); for (const c of code || "") b.append(el("kbd", null, ARROW[c] || "?")); return b; };

  // ---------- Gọi máy chủ ----------
  async function api(path, opt = {}) {
    const r = await fetch("/api" + path, { ...opt, headers: { "content-type": "application/json", ...(opt.headers || {}) } });
    let data = {}; try { data = await r.json(); } catch {}
    if (!r.ok) throw Object.assign(new Error(data.error || "Không kết nối được máy chủ, thử lại sau."), { status: r.status });
    return data;
  }
  const ago = (t) => {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return "vừa xong"; if (s < 3600) return Math.round(s / 60) + " phút trước"; if (s < 86400) return Math.round(s / 3600) + " giờ trước";
    if (s < 30 * 86400) return Math.round(s / 86400) + " ngày trước"; return new Date(t).toLocaleDateString("vi-VN");
  };
  const shareUrl = (id) => location.origin + "/?b=" + id + "#quan-trang";
  function toast(msg) {
    let t = $("#qb-toast"); if (!t) { t = el("div", "qb-toast"); t.id = "qb-toast"; document.body.append(t); }
    t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600);
  }
  async function copyLink(id) {
    const url = shareUrl(id);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: "Bộ quân trang Helldivers 2", url }); return; }
      await navigator.clipboard.writeText(url); toast("Đã chép link, dán gửi anh em thôi!");
    } catch { prompt("Chép link này:", url); }
  }

  // ---------- Thẻ một bộ quân trang ----------
  function card(b, opt = {}) {
    const f = FAC[b.faction] || FAC.Automaton;
    const c = el("article", "qb-card"); c.style.setProperty("--fc", f[1]);
    const ar = item("armor", b.items.armor);
    const left = el("div", "qb-armor"); left.append(img(ar.img, ar.name, "qb-armor-img"), el("div", "qb-armor-name", ar.name));
    if (ar.raw.passive) left.append(el("div", "qb-armor-pass", ar.raw.passive));
    const main = el("div", "qb-main");
    main.append(el("div", "qb-title", b.name));
    const meta = el("div", "qb-meta");
    const fi = el("span", "ico"); fi.style.setProperty("--ico", `url("icons/${f[2]}.svg")`);
    const fb = el("span", "qb-fac"); fb.append(fi, f[0]);
    meta.append(fb, el("span", null, DIFF[b.diff] || "Mọi cấp"));
    if (b.nick) meta.append(el("span", null, "bởi " + b.nick));
    meta.append(el("span", "muted", ago(b.created)));
    main.append(meta);
    const st = el("div", "qb-strats");
    for (const n of b.items.strat) {
      const s = item("strat", n); const cell = el("div", "qb-cell"); cell.title = n;
      cell.append(img(s.img, n, "qb-icon"), el("span", "qb-cell-name", s.raw.name || n));
      if (s.raw.code) cell.append(codeKeys(s.raw.code));
      st.append(cell);
    }
    const gear = el("div", "qb-gear");
    for (const k of ["primary", "secondary", "grenade", "booster"]) {
      const g = item(k, b.items[k]); const cell = el("div", "qb-cell " + k); cell.title = g.name;
      cell.append(img(g.img, g.name, "qb-icon" + (k === "booster" ? "" : " wide")), el("span", "qb-cell-name", g.name));
      gear.append(cell);
    }
    main.append(st, gear);
    if (b.note) main.append(el("p", "qb-note", b.note));
    const act = el("div", "qb-act");
    if (opt.admin) {
      const info = el("span", "muted", `${b.likes} thích · ${b.reports} báo cáo${b.hidden ? " · ĐANG ẨN" : ""}`);
      const mk = (label, action, cls) => { const x = el("button", "qb-btn " + (cls || ""), label); x.type = "button"; x.onclick = () => opt.admin(b, action, c); return x; };
      act.append(info, b.hidden ? mk("Hiện lại", "show") : mk("Ẩn", "hide"), mk("Xóa hẳn", "delete", "danger"));
    } else if (!opt.preview) {
      const like = el("button", "qb-btn like" + (liked.has(b.id) ? " on" : ""), `👍 ${b.likes}`); like.type = "button"; like.title = "Thích bộ này";
      like.onclick = async () => {
        if (liked.has(b.id)) return toast("Bạn đã thích bộ này rồi.");
        like.disabled = true;
        try { const r = await api(`/builds/${b.id}/like`, { method: "POST", body: JSON.stringify({ device }) }); b.likes = r.likes; liked.add(b.id); store.set("qb-liked", [...liked].slice(-500)); like.textContent = `👍 ${b.likes}`; like.classList.add("on"); }
        catch (e) { toast(e.message); } finally { like.disabled = false; }
      };
      const share = el("button", "qb-btn", "Gửi link"); share.type = "button"; share.onclick = () => copyLink(b.id);
      const copy = el("button", "qb-btn", "Chép về sửa"); copy.type = "button"; copy.onclick = () => openEditor(b);
      const rep = el("button", "qb-btn rep", reported.has(b.id) ? "Đã báo cáo" : "⚑"); rep.type = "button"; rep.title = "Báo cáo bài không phù hợp";
      rep.onclick = async () => {
        if (reported.has(b.id)) return;
        if (!confirm("Báo cáo bộ quân trang này là không phù hợp (chữ bậy, spam…)?")) return;
        try { await api(`/builds/${b.id}/report`, { method: "POST", body: JSON.stringify({ device }) }); reported.add(b.id); store.set("qb-reported", [...reported].slice(-500)); rep.textContent = "Đã báo cáo"; toast("Cảm ơn, quản lý sẽ xem lại."); }
        catch (e) { toast(e.message); }
      };
      act.append(like, share, copy, rep);
    }
    if (act.childNodes.length) main.append(act);
    c.append(left, main);
    return c;
  }

  // ---------- Bảng chung ----------
  const board = { faction: "", sort: "new", page: 0 };
  function renderChips() {
    const fac = $("#qb-fac"); fac.replaceChildren(); fac.className = "qb-facs";
    for (const [k, v] of [["", ["Tất cả", "var(--accent)", null]], ...Object.entries(FAC)]) {
      const ch = el("button", "qb-fac" + (board.faction === k ? " active" : "")); ch.type = "button";
      ch.style.setProperty("--fc", v[1]);
      if (v[2]) { const ic = el("span", "ico"); ic.style.setProperty("--ico", `url("icons/${v[2]}.svg")`); ch.append(ic); }
      ch.append(el("span", null, v[0]));
      ch.onclick = () => { board.faction = k; renderChips(); loadBoard(true); }; fac.append(ch);
    }
    const so = $("#qb-sort"); so.replaceChildren();
    for (const [k, label] of [["new", "Mới nhất"], ["top", "Thích nhiều trong tuần"], ["all", "Thích nhiều mọi lúc"]]) {
      const ch = el("button", "chip" + (board.sort === k ? " active" : ""), label); ch.type = "button";
      ch.onclick = () => { board.sort = k; renderChips(); loadBoard(true); }; so.append(ch);
    }
  }
  async function loadBoard(reset) {
    const list = $("#qb-list"), more = $("#qb-more");
    if (reset) { board.page = 0; list.replaceChildren(el("div", "skeleton")); }
    try {
      await load();
      const q = new URLSearchParams({ sort: board.sort, page: board.page }); if (board.faction) q.set("faction", board.faction);
      const r = await api("/builds?" + q);
      if (reset) list.replaceChildren();
      r.items.forEach((b, i) => { const c = card(b); c.style.setProperty("--i", i); list.append(c); });
      if (reset && !r.items.length) {
        const empty = el("div", "qb-empty");
        empty.append(el("p", "muted", board.faction ? "Chưa có bộ nào cho phe này. Ráp bộ đầu tiên đi!" : "Chưa có bộ nào. Ráp bộ đầu tiên đi!"));
        const b = el("button", "btn qb-new", "+ Tự ráp quân trang"); b.type = "button"; b.onclick = () => openEditor();
        empty.append(b); list.append(empty);
      }
      more.hidden = !r.more;
    } catch (e) {
      list.replaceChildren(el("p", "muted qb-empty", e.status === 404 || e.status == null ? "Bảng quân trang chưa sẵn sàng (máy chủ chưa chạy). Thử lại sau nhé." : e.message));
      more.hidden = true;
    }
  }

  // ---------- Khung tự ráp ----------
  let draft = null, opened = 0;
  const emptyDraft = () => ({ faction: store.get("qt-faction", "Automaton") in FAC ? store.get("qt-faction", "Automaton") : "Automaton", diff: "", name: "", note: "",
    items: { strat: [null, null, null, null], primary: null, secondary: null, grenade: null, armor: null, booster: null } });

  function openEditor(from) {
    draft = emptyDraft();
    if (from) {
      draft.faction = from.faction; draft.diff = from.diff || ""; draft.note = from.note || "";
      draft.name = (from.name || "").slice(0, 40);
      draft.items = { ...from.items, strat: [...from.items.strat] };
    }
    $("#qb-msg").textContent = "";
    opened = Date.now(); $("#qb-hp").value = "";
    load().then(() => { renderEditor(); const d = $("#qb-edit"); d.showModal ? d.showModal() : d.setAttribute("open", ""); });
  }

  function slotBtn(slot, idx, label) {
    const name = idx == null ? draft.items[slot] : draft.items.strat[idx];
    const b = el("button", "qb-slot" + (name ? " set" : "") + (slot === "armor" ? " armor" : "")); b.type = "button";
    b.append(el("span", "qb-slot-label", label));
    if (name) { const it = item(slot, name); b.append(img(it.img, name, "qb-icon" + (["primary", "secondary", "grenade"].includes(slot) ? " wide" : "") + (slot === "armor" ? " tall" : "")), el("span", "qb-slot-name", name)); }
    else b.append(el("span", "qb-slot-plus", "+"), el("span", "qb-slot-name muted", "Chọn"));
    b.onclick = () => openPicker(slot, idx, label);
    return b;
  }

  function renderEditor() {
    const body = $("#qb-edit-body"); body.replaceChildren();
    $("#qb-picker").hidden = true; body.hidden = false;
    const f = el("div", "qb-form");
    // Phe + cấp
    const facRow = el("div", "qb-row"); facRow.append(el("label", "qb-lab", "Phe"));
    const facs = el("div", "qb-facs");
    for (const [k, v] of Object.entries(FAC)) {
      const b = el("button", "qt-fac" + (draft.faction === k ? " active" : "")); b.type = "button"; b.style.setProperty("--fc", v[1]);
      const ic = el("span", "ico"); ic.style.setProperty("--ico", `url("icons/${v[2]}.svg")`); b.append(ic, el("span", null, v[0]));
      b.onclick = () => { draft.faction = k; renderEditor(); }; facs.append(b);
    }
    facRow.append(facs);
    const diffRow = el("div", "qb-row"); diffRow.append(el("label", "qb-lab", "Cấp độ khó"));
    const diffs = el("div", "chips");
    for (const [k, v] of Object.entries(DIFF)) { const ch = el("button", "chip" + (draft.diff === k ? " active" : ""), v); ch.type = "button"; ch.onclick = () => { draft.diff = k; renderEditor(); }; diffs.append(ch); }
    diffRow.append(diffs);
    // Ô đồ
    const slots = el("div", "qb-slots");
    const sGrid = el("div", "qb-slot-grid strat"); SLOTS.slice(0, 4).forEach(([s, i, l]) => sGrid.append(slotBtn(s, i, l)));
    const gGrid = el("div", "qb-slot-grid gear"); SLOTS.slice(4).forEach(([s, i, l]) => gGrid.append(slotBtn(s, i, l)));
    slots.append(el("div", "qb-lab", "Stratagem"), sGrid, el("div", "qb-lab", "Vũ khí, giáp, booster"), gGrid);
    // Chữ
    const txt = (label, key, max, ph, area) => {
      const row = el("div", "qb-row col"); const lab = el("label", "qb-lab", label); const cnt = el("small", "muted"); lab.append(" ", cnt);
      const inp = el(area ? "textarea" : "input", "qb-input"); inp.maxLength = max; inp.placeholder = ph; inp.value = draft[key]; if (area) inp.rows = 4;
      const upd = () => { cnt.textContent = `${inp.value.length}/${max}`; }; upd();
      inp.oninput = () => { draft[key] = inp.value; upd(); };
      row.append(lab, inp); return row;
    };
    const words = el("div", "qb-words");
    words.append(txt("Tên bộ", "name", 40, "VD: Diệt bot cấp 10 không cần chống tăng"),
      txt("Ghi chú", "note", 300, "Dùng thế nào, đánh con gì, phối hợp với đội ra sao…", true));
    f.append(facRow, diffRow, slots, words);
    body.append(f);
    $("#qb-foot").hidden = false;
  }

  function openPicker(slot, idx, label) {
    const pk = $("#qb-picker"); const body = $("#qb-edit-body");
    body.hidden = true; $("#qb-foot").hidden = true; pk.hidden = false; pk.replaceChildren();
    const bar = el("div", "wk-bar");
    const back = el("button", "wk-back", "‹ Quay lại"); back.type = "button"; back.onclick = () => { pk.hidden = true; body.hidden = false; $("#qb-foot").hidden = false; };
    const search = el("input", "wk-search"); search.type = "search"; search.placeholder = "Tìm tên…";
    bar.append(back, el("h3", "wk-cat", label), search);
    let group = "all";
    const chips = el("div", "wk-chips");
    const all = [...C[slot].values()];
    const taken = slot === "strat" ? new Set(draft.items.strat.filter((x, i) => x && i !== idx)) : new Set();
    const groups = slot === "strat" ? ["all", ...new Set(all.map((x) => x.raw.group))] : slot === "armor" ? ["all", "Light", "Medium", "Heavy"] : [];
    const glabel = (g) => g === "all" ? "Tất cả" : GROUP[g] || ({ Light: "Nhẹ", Medium: "Vừa", Heavy: "Nặng" })[g] || g;
    const grid = el("div", "qb-pick-grid" + (slot === "armor" ? " armor" : ""));
    const draw = () => {
      chips.replaceChildren();
      for (const g of groups) { const ch = el("button", "chip" + (group === g ? " active" : ""), glabel(g)); ch.type = "button"; ch.onclick = () => { group = g; draw(); }; chips.append(ch); }
      grid.replaceChildren();
      const q = fold(search.value).replace(/[^a-z0-9]/g, "");
      for (const it of all) {
        if (group !== "all" && (slot === "strat" ? it.raw.group : it.raw.type) !== group) continue;
        if (q && !fold(it.name + " " + (it.raw.passive || "")).replace(/[^a-z0-9]/g, "").includes(q)) continue;
        const b = el("button", "qb-pick" + (taken.has(it.name) ? " taken" : "")); b.type = "button"; b.disabled = taken.has(it.name);
        b.append(img(it.img, it.name, "qb-icon" + (["primary", "secondary", "grenade"].includes(slot) ? " wide" : "") + (slot === "armor" ? " tall" : "")), el("span", "qb-pick-name", it.name));
        if (slot === "armor" && it.raw.passive) b.append(el("span", "qb-pick-sub", `${({ Light: "Nhẹ", Medium: "Vừa", Heavy: "Nặng" })[it.raw.type] || ""} · ${it.raw.passive}`));
        if (slot === "strat" && it.raw.code) b.append(codeKeys(it.raw.code));
        b.onclick = () => { if (idx == null) draft.items[slot] = it.name; else draft.items.strat[idx] = it.name; renderEditor(); };
        grid.append(b);
      }
      if (!grid.childNodes.length) grid.append(el("p", "muted", "Không có món nào khớp."));
    };
    search.oninput = draw;
    pk.append(bar, chips, grid); draw();
    $("#qb-edit").scrollTop = 0; setTimeout(() => search.focus(), 50);
  }

  async function submit() {
    const msg = $("#qb-msg"); const post = $(".qb-post");
    const it = draft.items;
    const miss = SLOTS.filter(([s, i]) => !(i == null ? it[s] : it.strat[i])).map((x) => x[2]);
    msg.className = "qb-msg err";
    if (miss.length) { msg.textContent = "Còn thiếu: " + miss.join(", ") + "."; return; }
    if (draft.name.trim().length < 3) { msg.textContent = "Đặt tên bộ (ít nhất 3 ký tự)."; return; }
    post.disabled = true; msg.className = "qb-msg"; msg.textContent = "Đang đăng…";
    try {
      const r = await api("/builds", { method: "POST", body: JSON.stringify({ ...draft, opened, website: $("#qb-hp").value }) });
      $("#qb-edit").close();
      toast("Đăng xong! Bộ quân trang đã lên bảng.");
      board.sort = "new"; board.faction = ""; renderChips(); await loadBoard(true); loadStats(true);
      copyLinkLater(r.id);
    } catch (e) { msg.className = "qb-msg err"; msg.textContent = e.message; }
    finally { post.disabled = false; }
  }
  function copyLinkLater(id) { const t = $("#qb-list .qb-card"); if (t) t.classList.add("fresh"); setTimeout(() => toast("Bấm \"Gửi link\" trên thẻ để khoe anh em."), 2800); void id; }

  // ---------- Mở bộ từ link ?b=ID ----------
  async function openShared(id) {
    const d = $("#qb-view"), body = $("#qb-view-body");
    body.replaceChildren(el("div", "skeleton"));
    d.showModal ? d.showModal() : d.setAttribute("open", "");
    try { await load(); const b = await api("/builds/" + encodeURIComponent(id)); body.replaceChildren(card(b)); }
    catch (e) { body.replaceChildren(el("p", "muted", e.message)); }
  }

  // ---------- Trang quản lý ----------
  async function admin() {
    const box = $("#qb-admin"); box.hidden = false; box.replaceChildren();
    box.append(el("h3", "qt-h", "Quản lý bảng quân trang"));
    const bar = el("div", "qb-admin-bar");
    const pw = el("input", "qb-input"); pw.type = "password"; pw.placeholder = "Mật khẩu quản lý"; pw.value = sessionStorage.getItem("qb-admin") || "";
    const show = el("select", "qb-input"); for (const [k, v] of [["", "Tất cả (100 bài mới nhất)"], ["reported", "Bị báo cáo"], ["hidden", "Đang ẩn"]]) { const o = el("option", null, v); o.value = k; show.append(o); }
    const go = el("button", "btn", "Tải danh sách"); go.type = "button";
    const list = el("div", "qb-grid");
    bar.append(pw, show, go); box.append(bar, list);
    const act = async (b, action, node) => {
      if (action === "delete" && !confirm(`Xóa hẳn bộ "${b.name}"? Không lấy lại được.`)) return;
      try { await api(`/admin/builds/${b.id}`, { method: "POST", headers: { "x-admin-key": pw.value }, body: JSON.stringify({ action }) }); toast("Xong."); if (action === "delete") node.remove(); else run(); }
      catch (e) { toast(e.message); }
    };
    const run = async () => {
      sessionStorage.setItem("qb-admin", pw.value);
      list.replaceChildren(el("div", "skeleton"));
      try { await load(); const r = await api("/admin/builds" + (show.value ? "?show=" + show.value : ""), { headers: { "x-admin-key": pw.value } }); list.replaceChildren(...(r.items.length ? r.items.map((b) => card(b, { admin: act })) : [el("p", "muted", "Không có bài nào.")])); }
      catch (e) { list.replaceChildren(el("p", "muted", e.message)); }
    };
    go.onclick = run; show.onchange = run;
    if (pw.value) run();
  }

  // ---------- Số bộ: nút chuyển + ô ở Tổng Quan ----------
  let statsP = null;
  function loadStats(force) {
    if (!statsP || force) statsP = api("/builds/stats").then((r) => {
      const n = $("#qm-n"), nw = $("#qm-new");
      if (n) n.textContent = "· " + r.total + " bộ";
      if (nw) { nw.hidden = !r.week; nw.textContent = "+" + r.week + " mới"; }
      const ov = $("#ov-qb");
      if (ov) { $("#ov-qb-n").textContent = r.total; $("#ov-qb-week").textContent = r.week ? ` · +${r.week} bộ mới tuần này` : ""; ov.hidden = false; }
      return r;
    }).catch(() => null);
    return statsP;
  }

  // ---------- Dải "được thích nhất tuần" ở cuối mục Gợi ý ----------
  let hotDone = false;
  async function loadHot() {
    if (hotDone) return; hotDone = true;
    try {
      await load();
      const r = await api("/builds?sort=top&page=0");
      const items = r.items.slice(0, 3);
      if (!items.length) return;
      const list = $("#qt-hot-list"); list.replaceChildren();
      for (const b of items) {
        const a = el("a", "qt-hot-card"); a.href = "#quan-trang/cong-dong";
        const ar = b.items?.armor ? item("armor", b.items.armor) : null;
        const pic = el("span", "qt-hot-img"); pic.append(img(ar?.img, ar?.name));
        const t = el("span", "qt-hot-txt");
        const fac = FAC[b.faction];
        const tag = el("small", null, (fac ? fac[0] : "") + (b.diff ? " · " + (DIFF[b.diff] || "") : ""));
        if (fac) tag.style.color = fac[1];
        const strats = el("span", "qt-hot-strats");
        for (const sn of (b.items?.strat || []).filter(Boolean)) { const it = item("strat", sn); strats.append(img(it.img, it.name)); }
        t.append(tag, el("b", null, b.name || "Bộ không tên"), strats);
        a.append(pic, t, el("span", "qt-hot-like", "👍 " + (b.likes || 0)));
        a.onclick = (ev) => { ev.preventDefault(); go("cong-dong"); openShared(b.id); };
        list.append(a);
      }
      $("#qt-hot").hidden = false;
    } catch { /* bảng chưa chạy thì thôi */ }
  }

  // ---------- Chia 2 mục: Gợi ý / Quân trang cộng đồng ----------
  let boardStarted = false;
  function setMode(mode) {
    mode = mode === "cong-dong" ? "cong-dong" : "goi-y";
    try { localStorage.setItem("qt-mode", mode); } catch {}
    $("#qt-goi-y").hidden = mode !== "goi-y";
    $("#qb").hidden = mode !== "cong-dong";
    for (const b of document.querySelectorAll("#qt-mode button")) { const on = b.dataset.mode === mode; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); }
    if (mode === "cong-dong" && !boardStarted) {
      boardStarted = true;
      renderChips(); loadBoard(true);
      $("#qb-new").onclick = () => openEditor();
      $("#qb-more").onclick = () => { board.page++; loadBoard(false); };
    }
    if (mode === "goi-y") loadHot();
  }
  function go(mode) {
    history.replaceState(null, "", "#quan-trang/" + mode);
    setMode(mode);
    const t = $("#qt-mode"); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: "start" });
  }
  for (const b of document.querySelectorAll("#qt-mode button")) b.onclick = () => go(b.dataset.mode);

  // ---------- Khởi động ----------
  let adminDone = false;
  function onRoute() {
    const [view, sub] = (location.hash || "").slice(1).split("/");
    if (view !== "quan-trang") return;
    let saved = "goi-y"; try { saved = localStorage.getItem("qt-mode") || "goi-y"; } catch {}
    const p = new URLSearchParams(location.search);
    const mode = p.has("quanly") || p.get("b") ? "cong-dong" : sub === "cong-dong" || sub === "goi-y" ? sub : saved;
    setMode(mode);
    loadStats();
    if (p.has("quanly") && !adminDone) { adminDone = true; admin(); }
  }
  $(".qb-post").onclick = submit;
  for (const id of ["qb-edit", "qb-view"]) {
    const d = $("#" + id);
    d.querySelector(".about-x").onclick = () => d.close();
    d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
  }
  const shared = new URLSearchParams(location.search).get("b");
  if (shared && /^[a-z0-9]{6,12}$/.test(shared)) { if (!location.hash) location.hash = "#quan-trang"; openShared(shared); }
  window.addEventListener("hashchange", onRoute);
  onRoute();
  loadStats();
})();
