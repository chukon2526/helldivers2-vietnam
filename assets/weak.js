// Tab "Điểm Yếu":
//  • Danh sách (#diem-yeu): lưới ảnh các loại địch theo phe, chia nhóm giáp, có ô tìm.
//  • Chi tiết (#diem-yeu/<tên-địch>): ảnh tổng quan có vòng tròn điểm yếu; bấm một bộ phận thì hiện ảnh tô sáng bộ phận đó
//    (ảnh Helldivers Wiki, bộ ảnh do Helldivers 2 Damage Calculator gom lại), đổi góc trước/sau/bên;
//    bảng máu, giáp từng bộ phận + ước tính sát thương theo súng đang chọn.
// Dữ liệu: enemies.json, wiki-vi.json (qua window.HD2Wiki), parts.json, weapon-stats.json, armory.json.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
  const slug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const nf = new Intl.NumberFormat("vi-VN");
  const src = (p) => (!p ? "" : /^(https?:|\/|assets\/)/.test(p) ? p : "assets/" + p);
  const get = (u, fb) => fetch(u + "?v=" + (document.querySelector('script[src*="weak.js"]')?.src.split("v=")[1] || "1")).then((r) => r.ok ? r.json() : fb).catch(() => fb);

  const FACTIONS = [
    { id: "Automaton", vi: "Automaton", icon: "faction-automaton", color: "var(--automaton)" },
    { id: "Terminids", vi: "Terminid", icon: "faction-terminids", color: "var(--terminids)" },
    { id: "Illuminate", vi: "Illuminate", icon: "faction-illuminate", color: "var(--illuminate)" },
  ];
  const TIERS = [
    ["Giáp nhẹ", "Súng nào cũng hạ được"],
    ["Giáp vừa", "Súng thường bắn được, súng xuyên giáp vừa hạ nhanh hơn"],
    ["Giáp nặng", "Cần súng xuyên giáp vừa hoặc chất nổ, hay nhắm điểm yếu"],
    ["Chống tăng", "Xe tăng, quái khổng lồ: mang chống tăng hoặc nhắm điểm yếu"],
  ];
  const mainPart = (e) => (e.parts || []).find((p) => p.name === "Main");
  function tierOf(e) {
    const av = mainPart(e)?.av ?? Math.max(0, ...(e.parts || []).map((p) => p.av ?? 0));
    if (av >= 4) return 3;
    if (av === 3 || (e.health || 0) >= 2000) return 2;
    return av === 2 ? 1 : 0;
  }
  const VIEW_VI = { front: "Trước", rear: "Sau", side: "Bên", top: "Trên", bottom: "Dưới", left: "Trái", right: "Phải", under: "Dưới", underside: "Dưới" };

  let faction = localStorage.getItem("qt-faction") || "Automaton";
  if (!FACTIONS.some((f) => f.id === faction)) faction = "Automaton";
  let query = "", enemies = null, shown = false, jump = false, extra = null;

  // ---------- dữ liệu phụ: ảnh bộ phận + chỉ số súng ----------
  const AP_TRAIT = [[/anti-?tank/i, 6], [/heavy armor/i, 4], [/medium armor/i, 3], [/light armor/i, 2]];
  async function loadExtra() {
    if (extra) return extra;
    const [parts, ws, armory] = await Promise.all([get("data/parts.json", { enemies: {} }), get("data/weapon-stats.json", { weapons: {} }), get("data/armory.json", null)]);
    const weapons = [];
    const CAT = { primary: "Súng chính", secondary: "Súng phụ", grenade: "Lựu đạn", support: "Vũ khí hỗ trợ" };
    const TYPE_VI = { "Assault Rifle": "Súng trường tấn công", "Submachine Gun": "Tiểu liên", "Marksman Rifle": "Súng trường thiện xạ", "Sniper Rifle": "Bắn tỉa",
      Shotgun: "Shotgun", Energy: "Năng lượng", Explosive: "Chất nổ", Special: "Đặc biệt", Pistol: "Súng lục", Melee: "Cận chiến" };
    const grenGroup = (g) => { const t = g.traits || []; return t.includes("Anti-Tank") ? "Chống tăng" : t.includes("Incendiary") ? "Gây cháy" : t.some((x) => /Caustic|Gas/i.test(x)) || /Gas/i.test(g.name) ? "Khí độc" : t.some((x) => /Stun|Arc/i.test(x)) ? "Choáng & điện" : "Nổ"; };
    const fromArmory = (w, cat) => {
      const st = ws.weapons[w.name];
      const extraInfo = { img: w.img, group: cat === "grenade" ? grenGroup(w) : TYPE_VI[w.type] || w.type || "Khác" };
      if (st) return { name: w.name, cat, ...st, ...extraInfo };
      const ap = (AP_TRAIT.find(([re]) => (w.traits || []).some((t) => re.test(t))) || [0, w.stats?.penetration ?? 2])[1];
      return w.stats?.damage ? { name: w.name, cat, damage: w.stats.damage, ap, rpm: w.stats["fire rate"] || null, cap: w.stats.capacity || null, ...extraInfo } : null;
    };
    if (armory) {
      for (const w of armory.primaries) { const x = fromArmory(w, "primary"); if (x) weapons.push(x); }
      for (const w of armory.secondaries) { const x = fromArmory(w, "secondary"); if (x) weapons.push(x); }
      for (const w of armory.grenades) { const x = fromArmory(w, "grenade"); if (x) weapons.push(x); }
      for (const s of armory.stratagems.filter((s) => s.group === "Support Weapons")) {
        const st = ws.weapons[s.full]; if (!st) continue;
        const group = st.ap >= 6 ? "Chống tăng" : /machine gun|stalwart|gatling|minigun/i.test(s.full) ? "Súng máy" : /rifle|railgun/i.test(s.full) ? "Súng trường" : "Đặc biệt";
        weapons.push({ name: s.full, cat: "support", ...st, img: s.icon, group, short: s.name });
      }
    }
    extra = { parts: parts.enemies || {}, weapons, CAT };
    return extra;
  }

  // ---------- danh sách ----------
  function renderTabs() {
    const box = $("#dy-factions"); box.replaceChildren();
    for (const f of FACTIONS) {
      const b = el("button", "qt-fac" + (f.id === faction && !query ? " active" : ""));
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", f.id === faction);
      b.style.setProperty("--fc", f.color);
      const ic = el("span", "ico"); ic.style.setProperty("--ico", `url("icons/${f.icon}.svg")`);
      const n = enemies ? enemies.filter((e) => e.faction === f.id).length : "";
      b.append(ic, el("span", null, f.vi), el("small", "dy-n", String(n)));
      b.onclick = () => { faction = f.id; localStorage.setItem("qt-faction", faction); query = ""; $("#dy-search").value = ""; renderTabs(); renderBody(); };
      box.append(b);
    }
  }

  const weakLabels = (e) => {
    const v = window.HD2Wiki.data().vi.enemies[e.name] || {};
    return (v.weak || []).map((w) => w.label).filter(Boolean).slice(0, 3);
  };

  function tile(e, i) {
    const f = FACTIONS.find((x) => x.id === e.faction);
    const a = el("a", "dy-tile");
    a.href = "#diem-yeu/" + slug(e.name);
    a.style.setProperty("--fc", f.color); a.style.setProperty("--i", Math.min(i, 14));
    const fig = el("div", "dy-tile-img");
    if (e.img) { const im = el("img"); im.src = src(e.img); im.alt = e.name; im.loading = i > 11 ? "lazy" : "eager"; im.decoding = "async"; fig.append(im); }
    const av = mainPart(e)?.av;
    if (av != null) fig.append(el("span", "dy-av", "Giáp " + av));
    if (extra?.parts[e.name]) fig.append(el("span", "dy-has", "Ảnh bộ phận"));
    const body = el("div", "dy-tile-body");
    body.append(el("b", "dy-tile-name", e.name));
    const meta = [];
    if (e.health) meta.push("Máu " + nf.format(e.health));
    if (e.minDifficulty) meta.push("Cấp " + e.minDifficulty + "+");
    body.append(el("small", "dy-tile-meta", meta.join(" · ")));
    body.append(el("small", "dy-tile-go", "Bấm để xem chi tiết ›"));
    if (query) body.prepend(el("span", "dy-fac", f.vi));
    a.append(fig, body);
    return a;
  }

  function renderBody() {
    const box = $("#dy-body"); box.replaceChildren();
    const q = norm(query);
    const list = enemies.filter((e) => q ? norm(e.name).includes(q) : e.faction === faction);
    const f = FACTIONS.find((x) => x.id === faction);
    box.style.setProperty("--fc", q ? "var(--accent)" : f.color);
    $("#dy-count").textContent = q ? `${list.length} kết quả cho “${query}” (cả 3 phe)` : `${list.length} loại địch phe ${f.vi}`;
    if (!list.length) { box.append(el("p", "muted", "Không tìm thấy con nào. Thử gõ tên tiếng Anh, ví dụ: Hulk, Charger, Overseer.")); return; }
    let i = 0;
    TIERS.forEach(([title, sub], t) => {
      const items = list.filter((e) => tierOf(e) === t).sort((a, b) => (a.health || 0) - (b.health || 0));
      if (!items.length) return;
      const sec = el("section", "dy-sec");
      const h = el("h3", "qt-tier dy-tier t" + t, title);
      h.append(el("small", null, ` · ${sub} · ${items.length} loại`));
      const grid = el("div", "dy-tiles");
      for (const e of items) grid.append(tile(e, i++));
      sec.append(h, grid); box.append(sec);
    });
  }

  // ---------- máy tính sát thương (ước tính) ----------
  // Xuyên giáp > giáp: đủ sát thương; bằng giáp: còn 65%; thấp hơn: nảy đạn (0). Chưa tính nổ lan, cháy, độ bền, khoảng cách.
  function calc(w, part, mainHealth) {
    if (!w) return null;
    const av = part.av ?? 0;
    const mult = w.ap > av ? 1 : w.ap === av ? 0.65 : 0;
    const hp = part.health === "main" || part.health == null ? mainHealth : part.health;
    if (!mult) return { state: "bounce", dmg: 0 };
    const dmg = Math.round(w.damage * mult);
    const hits = hp ? Math.ceil(hp / dmg) : null;
    const time = hits && w.rpm && w.rpm > 0 ? (hits - 1) * 60 / w.rpm : null;
    return { state: mult === 1 ? "full" : "half", dmg, hits, time };
  }

  // ---------- chi tiết (pop up) ----------
  // Bố cục: đầu pop up (tên, máu, giáp) → "Cách hạ nhanh" → [ảnh lớn | chọn súng + thẻ "Nên bắn vào đâu"] → bảng mọi bộ phận.
  // Rê chuột lên thẻ/dòng: xem trước ảnh bộ phận; bấm: giữ ảnh đó. Nút "Tổng quan" về ảnh có vòng tròn điểm yếu.
  let cur = null; // { e, part, view }
  const ORDER = ["front", "side", "rear", "top", "bottom", "left", "right", "under", "underside"];
  const viewKeys = (set) => Object.keys(set).sort((a, b) => ((ORDER.indexOf(a) + 1) || 99) - ((ORDER.indexOf(b) + 1) || 99));

  function renderDetail(e) {
    const D = window.HD2Wiki.data();
    const v = D.vi.enemies[e.name] || {};
    const imgs = extra.parts[e.name] || {};
    const main = mainPart(e);
    const mainHealth = main?.health || e.health;
    const f = FACTIONS.find((x) => x.id === e.faction);
    const weakParts = new Set((v.weak || []).map((w) => w.part).filter(Boolean));
    for (const p of e.parts || []) if (p.name !== "Main" && main && p.av != null && p.av < main.av && p.health !== 0) weakParts.add(p.name);
    const how = new Map((v.weak || []).map((w) => [w.part, w]));
    const num = new Map((v.weak || []).map((w, k) => [w.part, k + 1]));
    const partName = (n) => n === "Main" ? "Thân chính" : (v.parts && v.parts[n]) || how.get(n)?.label || window.HD2Wiki.partVi(n);
    const partsByName = new Map((e.parts || []).map((p) => [p.name, p]));

    const modal = $("#dy-modal");
    const box = $("#dy-modal-body"); box.replaceChildren();
    modal.style.setProperty("--fc", f.color);

    // Đầu pop up
    const head = el("div", "dm-head");
    const hi = el("div", "dm-head-img"); if (e.img) { const im = el("img"); im.src = src(e.img); im.alt = ""; hi.append(im); }
    const ht = el("div", "dm-head-txt");
    ht.append(el("span", "dm-fac", f.vi), el("h3", "dm-name", e.name));
    const stats = el("div", "dm-stats");
    const stat = (k, val) => { const d = el("div", "dm-stat"); d.append(el("small", null, k), el("b", null, val)); stats.append(d); };
    if (e.health) stat("Máu", nf.format(e.health));
    if (main?.av != null) stat("Giáp thân", main.av + " · " + window.HD2Wiki.AV[main.av]);
    if (e.minDifficulty) stat("Xuất hiện", "Cấp " + e.minDifficulty + "+");
    stat("Điểm yếu", String(weakParts.size));
    ht.append(stats);
    const x = el("button", "dm-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Đóng"); x.onclick = closeModal;
    head.append(hi, ht, x);

    const summary = v.summary ? (() => { const s = el("div", "dm-summary"); s.append(el("b", null, "Cách hạ nhanh"), el("p", null, v.summary)); return s; })() : null;

    // Khung ảnh lớn
    const viewer = el("div", "dm-viewer");
    const stage = el("div", "dm-stage");
    const capBar = el("div", "dm-capbar");
    const cap = el("div", "dm-cap");
    const views = el("div", "dm-views");
    capBar.append(cap, views);
    const pinfo = el("div", "dm-pinfo");
    viewer.append(stage, capBar, pinfo);
    // Khung thông tin dưới ảnh: chỉ số bộ phận đang xem (hoặc cả con khi ở tổng quan)
    const info = (name) => {
      pinfo.replaceChildren();
      const row = (k, val, cls) => { const d = el("div", "dm-pi" + (cls ? " " + cls : "")); d.append(el("small", null, k), el("b", null, val)); pinfo.append(d); };
      const p = name ? partsByName.get(name) : main;
      if (!p) { row("Máu", e.health ? nf.format(e.health) : "–"); return; }
      row("Máu", p.health === "main" || p.health == null ? "Dùng máu thân" : nf.format(p.health));
      if (p.av != null) row("Giáp", `${p.av} · ${window.HD2Wiki.AV[p.av] || ""}`);
      if (name && p.durability) row("Độ bền", p.durability, "dim");
      if (name && p.toMain) row("Truyền sát thương vào thân", p.toMain, "dim");
      row("Phá là chết", p.fatal ? "Có ☠" : "Không", p.fatal ? "bad" : "dim");
      if (!name) row("Số bộ phận", String((e.parts || []).length), "dim");
      const w = extra.weapons.find((x) => x.name === (typeof wSel === "string" ? wSel : "")) || null;
      const c = w && calc(w, p, mainHealth);
      if (c) row(w.short || w.name, c.state === "bounce" ? "Nảy đạn" : `${c.hits ?? "–"} phát` + (c.time != null && c.time >= 0.05 ? ` · ${c.time.toFixed(1).replace(".", ",")} giây` : ""), "res " + c.state);
    };
    let locked = null; // bộ phận đang được bấm giữ
    const overview = () => {
      stage.replaceChildren();
      const card = window.HD2Wiki.enemyCard(e.name);
      if (card) stage.append(card[0]); else if (e.img) { const im = el("img"); im.src = src(e.img); im.alt = e.name; stage.append(im); }
      stage.classList.remove("part");
      cap.replaceChildren(el("b", null, "Tổng quan"), el("span", null, weakParts.size ? " · vòng tròn đỏ là điểm yếu" : ""));
      views.replaceChildren();
      mark(null);
      info(null);
    };
    const mark = (name) => box.querySelectorAll("[data-part]").forEach((n) => n.classList.toggle("on", n.dataset.part === name));
    const showPart = (name, view) => {
      const set = imgs[name];
      mark(name);
      views.replaceChildren();
      const ov = el("button", "dm-vbtn", "Tổng quan"); ov.type = "button"; ov.onclick = () => { locked = null; overview(); }; views.append(ov);
      cap.replaceChildren(el("b", null, partName(name)), weakParts.has(name) ? el("span", "dm-tag", "ĐIỂM YẾU") : document.createTextNode(""));
      info(name);
      if (!set) { stage.classList.add("part"); stage.replaceChildren(el("p", "dm-noimg", "Chưa có ảnh tô sáng cho bộ phận này.")); return; }
      const keys = viewKeys(set);
      const vw = view && set[view] ? view : keys[0];
      stage.classList.add("part");
      const im = el("img", "dm-part-img"); im.src = src(set[vw]); im.alt = `${e.name}: ${partName(name)}`;
      stage.replaceChildren(im);
      if (keys.length > 1) for (const k of keys) {
        const b = el("button", "dm-vbtn" + (k === vw ? " active" : ""), VIEW_VI[k] || (/^\d+$/.test(k) ? "Góc " + k : k));
        b.type = "button"; b.onclick = () => { locked = { name, view: k }; showPart(name, k); }; views.append(b);
      }
    };
    const restore = () => (locked ? showPart(locked.name, locked.view) : overview());
    const bindPart = (node, name) => {
      node.dataset.part = name;
      node.tabIndex = 0;
      node.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches) showPart(name); });
      node.addEventListener("mouseleave", () => { if (matchMedia("(hover: hover)").matches) restore(); });
      node.addEventListener("click", () => { locked = { name }; showPart(name); if (!matchMedia("(min-width: 901px)").matches) viewer.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
      node.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); node.click(); } });
    };

    // Chọn súng: ô chọn loại → lưới ảnh súng chia theo kiểu (súng trường, tiểu liên, thiện xạ…) → bấm một khẩu
    let wSel = localStorage.getItem("dy-weapon") || "";
    if (!extra.weapons.some((w) => w.name === wSel)) wSel = "";
    const pick = el("div", "dm-pick");
    const selCat = el("select", "wk-sel dm-cat"); selCat.setAttribute("aria-label", "Loại vũ khí");
    selCat.append(new Option("Chọn loại vũ khí…", ""));
    for (const [k, t] of Object.entries(extra.CAT)) selCat.append(new Option(t, k));
    selCat.value = extra.weapons.find((w) => w.name === wSel)?.cat || localStorage.getItem("dy-wcat") || "";
    const wGrid = el("div", "dm-wgrid");
    const wInfo = el("div", "dm-winfo");
    const fillW = () => {
      wGrid.replaceChildren();
      const list = extra.weapons.filter((w) => w.cat === selCat.value);
      if (!list.length) { wGrid.append(el("p", "dm-wempty", "Chọn loại vũ khí ở trên để hiện danh sách súng.")); return; }
      const groups = new Map();
      for (const w of list.sort((a, b) => a.name.localeCompare(b.name))) { if (!groups.has(w.group)) groups.set(w.group, []); groups.get(w.group).push(w); }
      const GORDER = ["Súng trường tấn công", "Tiểu liên", "Súng trường thiện xạ", "Bắn tỉa", "Shotgun", "Năng lượng", "Chất nổ", "Súng lục", "Cận chiến", "Nổ", "Gây cháy", "Khí độc", "Choáng & điện", "Chống tăng", "Súng máy", "Súng trường", "Đặc biệt"];
      const gi = (g) => { const i = GORDER.indexOf(g); return i < 0 ? 99 : i; };
      for (const [g, ws] of [...groups].sort((a, b) => gi(a[0]) - gi(b[0]))) {
        wGrid.append(el("div", "dm-wgroup", `${g} · ${ws.length}`));
        const row = el("div", "dm-wrow");
        for (const w of ws) {
          const b = el("button", "dm-wbtn" + (w.name === wSel ? " active" : ""));
          b.type = "button"; b.title = `${w.name} · sát thương ${nf.format(w.damage)} · xuyên giáp ${w.ap}`;
          const ib = el("span", "dm-wimg");
          if (w.img) { const im = el("img"); im.src = src(w.img); im.alt = ""; im.loading = "lazy"; ib.append(im); }
          b.append(ib, el("span", "dm-wname", w.short || w.name.replace(/^[A-Z]+(?:\/[A-Z]+)?-\d+[A-Z]*\s+/, "")), el("span", "dm-wap", "Xuyên " + w.ap));
          b.onclick = () => { wSel = w.name === wSel ? "" : w.name; localStorage.setItem("dy-weapon", wSel); fillW(); draw(); };
          row.append(b);
        }
        wGrid.append(row);
      }
    };
    selCat.onchange = () => { localStorage.setItem("dy-wcat", selCat.value); fillW(); };
    pick.append(el("b", "dm-h", "🔫 Tính sát thương với vũ khí bạn sử dụng"), selCat, wGrid, wInfo);

    const resLine = (c) => {
      if (!c) return null;
      if (c.state === "bounce") return el("span", "dm-res bounce", "Nảy đạn, không xuyên");
      const t = c.time != null ? (c.time < 0.05 ? "tức thì" : c.time.toFixed(1).replace(".", ",") + " giây") : "";
      return el("span", "dm-res " + c.state, `${c.hits ?? "–"} phát${t ? " · " + t : ""}${c.state === "half" ? " · bị giảm" : ""}`);
    };

    // Thẻ "Nên bắn vào đâu"
    const weakWrap = el("div", "dm-weak");
    const weakList = el("div", "dm-weak-list");
    weakWrap.append(el("b", "dm-h", "🎯 Nên bắn vào đâu"), weakList);
    // Bảng mọi bộ phận
    const allWrap = el("details", "dm-all");
    allWrap.open = true;
    const sumEl = el("summary", null, "Bảng sát thương từng bộ phận");
    const tableWrap = el("div", "dm-table-wrap");
    const table = el("table", "dm-table");
    tableWrap.append(table); allWrap.append(sumEl, tableWrap);

    const draw = () => {
      const w = extra.weapons.find((x) => x.name === wSel) || null;
      wInfo.replaceChildren();
      if (w) {
        const ib = el("span", "dm-wimg big"); if (w.img) { const im = el("img"); im.src = src(w.img); im.alt = ""; ib.append(im); }
        const t = el("div"); t.append(el("b", null, w.name), el("small", null, `Sát thương ${nf.format(w.damage)} · xuyên giáp ${w.ap} (${window.HD2Wiki.AV[w.ap] || ""})` + (w.rpm ? ` · ${nf.format(w.rpm)} phát/phút` : "")));
        const clr = el("button", "dm-vbtn", "Bỏ chọn"); clr.type = "button"; clr.onclick = () => { wSel = ""; localStorage.removeItem("dy-weapon"); fillW(); draw(); };
        wInfo.append(ib, t, clr);
      } else wInfo.append(el("small", null, "Chọn một khẩu để xem cần mấy phát cho từng bộ phận."));
      // thẻ điểm yếu
      weakList.replaceChildren();
      const order = [...(v.weak || []).map((x) => x.part).filter((n) => partsByName.has(n)), ...[...weakParts].filter((n) => !how.has(n))];
      const uniq = [...new Set(order)];
      if (!uniq.length) weakList.append(el("p", "muted", "Con này không có chỗ nào yếu hơn thân. Bắn thẳng vào thân hoặc dùng súng xuyên giáp cao hơn."));
      for (const name of uniq) {
        const p = partsByName.get(name);
        const c = calc(w, p, mainHealth);
        const card = el("div", "dm-wcard" + (c ? " st-" + c.state : ""));
        const th = el("div", "dm-wthumb");
        const set = imgs[name];
        if (set) { const im = el("img"); im.src = src(set[viewKeys(set)[0]]); im.alt = ""; im.loading = "lazy"; th.append(im); }
        else th.append(el("span", "dm-wnum", String(num.get(name) || "•")));
        const tx = el("div", "dm-wtxt");
        const tt = el("div", "dm-wtitle");
        if (num.has(name)) tt.append(el("span", "dm-num", String(num.get(name))));
        tt.append(el("b", null, partName(name)));
        if (p.fatal) tt.append(el("span", "dm-skull", "☠ phá là chết"));
        tx.append(tt, el("small", "dm-wmeta", `${p.health === "main" || p.health == null ? "Dùng chung máu thân" : "Máu " + nf.format(p.health)} · Giáp ${p.av ?? "–"}`));
        const note = how.get(name)?.how; if (note) tx.append(el("p", "dm-wnote", note));
        const r = resLine(c); if (r) tx.append(r);
        card.append(th, tx);
        bindPart(card, name);
        weakList.append(card);
      }
      // bảng
      table.replaceChildren();
      const thead = el("thead"), tr = el("tr");
      for (const h of ["Bộ phận", "Máu", "Giáp", ...(w ? ["Sát thương", "Số phát", "Thời gian"] : [])]) tr.append(el("th", null, h));
      thead.append(tr); table.append(thead);
      const tb = el("tbody");
      const rows = [...(e.parts || [])].sort((a, b) => (a.name === "Main" ? -2 : weakParts.has(a.name) ? -1 : 0) - (b.name === "Main" ? -2 : weakParts.has(b.name) ? -1 : 0));
      for (const p of rows) {
        const r = el("tr");
        if (weakParts.has(p.name)) r.classList.add("weak");
        const c = calc(w, p, mainHealth);
        if (c) r.classList.add("st-" + c.state);
        const n = el("td", "dm-pn");
        if (num.has(p.name)) n.append(el("span", "dm-num", String(num.get(p.name))));
        if (p.fatal) n.append(el("span", "dm-skull", "☠"));
        n.append(el("span", null, partName(p.name)));
        if (imgs[p.name]) n.append(el("span", "dm-cam", "◉"));
        r.append(n, el("td", null, p.health === "main" || p.health == null ? "dùng thân" : nf.format(p.health)), el("td", null, p.av != null ? String(p.av) : "–"));
        if (w) {
          if (c.state === "bounce") { const td = el("td", "dm-bounce", "Nảy đạn"); td.colSpan = 3; r.append(td); }
          else r.append(el("td", null, nf.format(c.dmg)), el("td", null, c.hits != null ? String(c.hits) : "–"), el("td", null, c.time != null ? (c.time < 0.05 ? "tức thì" : c.time.toFixed(1).replace(".", ",") + "s") : "–"));
        }
        bindPart(r, p.name);
        tb.append(r);
      }
      table.append(tb);
      mark(locked?.name ?? null);
      if (typeof restore === "function") info(locked?.name ?? null);
    };
    fillW();

    const legend = el("p", "dm-legend");
    legend.innerHTML = '<span class="g">●</span> xuyên đủ &nbsp; <span class="y">●</span> bằng giáp, giảm còn ~65% &nbsp; <span class="r">●</span> nảy đạn &nbsp; ☠ phá là chết &nbsp; ◉ có ảnh tô sáng · Rê chuột hoặc bấm vào bộ phận để xem ảnh';
    const foot = el("div", "dm-foot");
    const calcLink = el("a", "btn", "🧮 Máy tính sát thương chi tiết (tiếng Anh)");
    calcLink.href = "https://helldivers-calculator.netlify.app/"; calcLink.target = "_blank"; calcLink.rel = "noopener";
    foot.append(el("p", "dm-est", "Số liệu ước tính từ sát thương phát chính và độ xuyên giáp. Chưa tính nổ lan, cháy, độc, độ bền bộ phận, khoảng cách."), calcLink);

    const right = el("div", "dm-right");
    // Cột phải dành trọn cho máy tính sát thương: chọn súng + bảng mọi bộ phận. Thẻ "Nên bắn vào đâu" nằm dưới ảnh bên trái.
    // 3 cột: [ảnh + tổng quan] [Nên bắn vào đâu] [Tính sát thương]; bảng mọi bộ phận nằm dưới, trải hết bề ngang
    right.append(pick);
    const left = el("div", "dm-left");
    left.append(viewer);
    const mid = el("div", "dm-mid");
    mid.append(weakWrap);
    const grid = el("div", "dm-grid");
    grid.append(left, mid, right);
    box.append(head);
    if (summary) box.append(summary);
    box.append(grid, legend, allWrap, foot);
    cur = { e };
    draw();
    overview();
  }

  function openModal(e) {
    const modal = $("#dy-modal");
    if (!cur || cur.e !== e || !modal.open) renderDetail(e);
    if (!modal.open) { modal.showModal ? modal.showModal() : modal.setAttribute("open", ""); document.body.classList.add("dm-lock"); }
    $("#dy-modal-body").scrollTop = 0;
  }
  function closeModal() {
    const modal = $("#dy-modal");
    if (modal.open) modal.close ? modal.close() : modal.removeAttribute("open");
    document.body.classList.remove("dm-lock");
    cur = null;
    if ((location.hash || "").startsWith("#diem-yeu/")) history.replaceState(null, "", "#diem-yeu");
  }
  {
    const modal = $("#dy-modal");
    modal?.addEventListener("click", (ev) => { if (ev.target === modal) closeModal(); });
    modal?.addEventListener("cancel", (ev) => { ev.preventDefault(); closeModal(); });
  }

  // ---------- điều hướng ----------
  const fitTop = () => { const t = $(".topbar"); if (t) document.documentElement.style.setProperty("--hdr-h", t.offsetHeight + "px"); };
  window.addEventListener("resize", fitTop);

  async function onRoute() {
    const [id, sub] = (location.hash || "").slice(1).split("/");
    if (id !== "diem-yeu") return;
    fitTop();
    try {
      await Promise.all([window.HD2Wiki.load(), loadExtra()]);
      if (!enemies) enemies = window.HD2Wiki.enemies();
      const e = sub ? enemies.find((x) => slug(x.name) === sub) : null;
      if (!e && $("#dy-modal")?.open) closeModal();
      const saved = localStorage.getItem("qt-faction");
      if (shown && saved && (saved !== faction || jump) && (!query || jump)) { faction = saved; query = ""; $("#dy-search").value = ""; renderTabs(); renderBody(); }
      jump = false;
      if (!shown) {
        shown = true;
        const s = $("#dy-search");
        s.oninput = () => { query = s.value.trim(); renderTabs(); renderBody(); };
        renderTabs(); renderBody();
      }
      if (e) openModal(e);
    } catch (err) {
      console.error(err);
      $("#dy-body").replaceChildren(el("p", "muted", "Không tải được dữ liệu địch. Thử tải lại trang."));
    }
  }
  window.openWeak = (fac) => { if (fac) { localStorage.setItem("qt-faction", fac); jump = true; } location.hash = "#diem-yeu"; };
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
