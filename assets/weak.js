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
    const fromArmory = (w, cat) => {
      const st = ws.weapons[w.name];
      if (st) return { name: w.name, cat, ...st };
      const ap = (AP_TRAIT.find(([re]) => (w.traits || []).some((t) => re.test(t))) || [0, w.stats?.penetration ?? 2])[1];
      return w.stats?.damage ? { name: w.name, cat, damage: w.stats.damage, ap, rpm: w.stats["fire rate"] || null, cap: w.stats.capacity || null } : null;
    };
    if (armory) {
      for (const w of armory.primaries) { const x = fromArmory(w, "primary"); if (x) weapons.push(x); }
      for (const w of armory.secondaries) { const x = fromArmory(w, "secondary"); if (x) weapons.push(x); }
      for (const w of armory.grenades) { const x = fromArmory(w, "grenade"); if (x) weapons.push(x); }
      for (const s of armory.stratagems.filter((s) => s.group === "Support Weapons")) { const st = ws.weapons[s.full]; if (st) weapons.push({ name: s.full, cat: "support", ...st }); }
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
    const wl = weakLabels(e);
    if (wl.length) { const w = el("small", "dy-tile-weak"); w.append(el("span", null, "Điểm yếu: "), document.createTextNode(wl.join(", "))); body.append(w); }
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

  // ---------- chi tiết ----------
  let cur = null; // { e, part, view }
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
    // Số thứ tự trùng với số ở mép ảnh tổng quan (thứ tự danh sách điểm yếu viết tay)
    const num = new Map((v.weak || []).map((w, k) => [w.part, k + 1]));
    const partName = (n) => (v.parts && v.parts[n]) || how.get(n)?.label || window.HD2Wiki.partVi(n);

    const box = $("#dy-detail"); box.replaceChildren();
    box.style.setProperty("--fc", f.color);
    const back = el("a", "dy-back", "‹ Danh sách địch"); back.href = "#diem-yeu";
    const head = el("div", "dy-d-head");
    const title = el("h3", "dy-d-name", e.name);
    const meta = el("div", "dy-d-meta");
    meta.append(el("span", "dy-fac-chip", f.vi));
    if (e.health) meta.append(el("span", null, "Máu " + nf.format(e.health)));
    if (main?.av != null) meta.append(el("span", null, "Giáp thân " + main.av + " (" + window.HD2Wiki.AV[main.av] + ")"));
    if (e.minDifficulty) meta.append(el("span", null, "Xuất hiện từ cấp " + e.minDifficulty + "+"));
    head.append(title, meta);

    // Khung ảnh
    const viewer = el("div", "dy-viewer");
    const stage = el("div", "dy-stage");
    const cap = el("div", "dy-cap");
    const views = el("div", "dy-views", null);
    viewer.append(stage, cap, views);
    const overview = () => {
      cur.part = null; cur.view = null;
      stage.replaceChildren();
      const card = window.HD2Wiki.enemyCard(e.name);
      if (card) stage.append(card[0]); else if (e.img) { const im = el("img"); im.src = src(e.img); im.alt = e.name; stage.append(im); }
      cap.textContent = weakParts.size ? "Tổng quan · vòng tròn đỏ là điểm yếu. Bấm vào một bộ phận trong bảng để xem ảnh tô sáng." : "Tổng quan";
      views.replaceChildren();
      table.querySelectorAll("tr.on").forEach((r) => r.classList.remove("on"));
    };
    const showPart = (p, view) => {
      const set = imgs[p.name];
      cur.part = p.name;
      table.querySelectorAll("tr").forEach((r) => r.classList.toggle("on", r.dataset.part === p.name));
      views.replaceChildren();
      const ov = el("button", "dy-vbtn", "Tổng quan"); ov.type = "button"; ov.onclick = overview; views.append(ov);
      if (!set) {
        stage.replaceChildren(el("p", "dy-noimg", "Chưa có ảnh tô sáng cho bộ phận này."));
        cap.textContent = partName(p.name);
        return;
      }
      const order = ["front", "side", "rear", "top", "bottom", "left", "right", "under", "underside"];
      const keys = Object.keys(set).sort((a, b) => (order.indexOf(a) + 99 * (order.indexOf(a) < 0)) - (order.indexOf(b) + 99 * (order.indexOf(b) < 0)));
      const vw = view && set[view] ? view : keys[0];
      cur.view = vw;
      stage.replaceChildren();
      const im = el("img", "dy-part-img"); im.src = src(set[vw]); im.alt = `${e.name}: ${partName(p.name)}`; stage.append(im);
      cap.textContent = partName(p.name) + (weakParts.has(p.name) ? " · ĐIỂM YẾU" : "");
      for (const k of keys) {
        const b = el("button", "dy-vbtn" + (k === vw ? " active" : ""), VIEW_VI[k] || (/^\d+$/.test(k) ? "Góc " + k : k));
        b.type = "button"; b.onclick = () => showPart(p, k); views.append(b);
      }
    };

    // Chọn súng
    const pick = el("div", "dy-pick");
    const selCat = el("select", "wk-sel"); selCat.setAttribute("aria-label", "Loại vũ khí");
    const selW = el("select", "wk-sel dy-wsel"); selW.setAttribute("aria-label", "Chọn súng");
    selCat.append(new Option("Chọn loại vũ khí…", ""));
    for (const [k, t] of Object.entries(extra.CAT)) selCat.append(new Option(t, k));
    const savedW = localStorage.getItem("dy-weapon") || "";
    const savedObj = extra.weapons.find((w) => w.name === savedW);
    if (savedObj) selCat.value = savedObj.cat;
    const fillW = () => {
      selW.replaceChildren(new Option(selCat.value ? "Chọn súng…" : "—", ""));
      for (const w of extra.weapons.filter((w) => w.cat === selCat.value).sort((a, b) => a.name.localeCompare(b.name))) selW.append(new Option(`${w.name} (xuyên ${w.ap})`, w.name));
      selW.disabled = !selCat.value;
    };
    fillW();
    if (savedObj) selW.value = savedObj.name;
    selCat.onchange = () => { fillW(); localStorage.removeItem("dy-weapon"); drawTable(); };
    selW.onchange = () => { localStorage.setItem("dy-weapon", selW.value); drawTable(); };
    const wInfo = el("small", "dy-winfo");
    pick.append(el("span", "dy-pick-l", "Súng của bạn:"), selCat, selW, wInfo);

    // Bảng bộ phận
    const tableWrap = el("div", "dy-table-wrap");
    const table = el("table", "dy-table");
    tableWrap.append(table);
    const drawTable = () => {
      const w = extra.weapons.find((x) => x.name === selW.value) || null;
      wInfo.textContent = w ? `Sát thương ${nf.format(w.damage)} · xuyên giáp ${w.ap}` + (w.rpm ? ` · ${nf.format(w.rpm)} phát/phút` : "") : "Chọn súng để xem cần mấy phát cho từng bộ phận.";
      table.replaceChildren();
      const thead = el("thead"), tr = el("tr");
      for (const h of ["Bộ phận", "Máu", "Giáp", ...(w ? ["Sát thương", "Số phát", "Thời gian"] : [])]) tr.append(el("th", null, h));
      thead.append(tr); table.append(thead);
      const tb = el("tbody");
      const rows = [...(e.parts || [])].sort((a, b) => (a.name === "Main" ? -2 : weakParts.has(a.name) ? -1 : 0) - (b.name === "Main" ? -2 : weakParts.has(b.name) ? -1 : 0));
      for (const p of rows) {
        const r = el("tr");
        r.dataset.part = p.name;
        if (weakParts.has(p.name)) r.classList.add("weak");
        if (cur.part === p.name) r.classList.add("on");
        const c = calc(w, p, mainHealth);
        if (c) r.classList.add("st-" + c.state);
        const n = el("td", "dy-pn");
        if (num.has(p.name)) n.append(el("span", "dy-num", String(num.get(p.name))));
        if (p.fatal) n.append(el("span", "dy-skull", "☠"));
        n.append(el("span", null, p.name === "Main" ? "Thân chính" : partName(p.name)));
        if (weakParts.has(p.name)) n.append(el("span", "dy-weak-tag", "ĐIỂM YẾU"));
        if (imgs[p.name]) n.append(el("span", "dy-camera", "◉"));
        const hp = p.health === "main" || p.health == null ? "Dùng máu thân" : nf.format(p.health);
        r.append(n, el("td", null, hp), el("td", null, p.av != null ? String(p.av) : "–"));
        if (w) {
          if (c.state === "bounce") { const td = el("td", "dy-bounce", "Nảy đạn"); td.colSpan = 3; r.append(td); }
          else r.append(el("td", null, nf.format(c.dmg) + (c.state === "half" ? " (giảm)" : "")), el("td", null, c.hits != null ? String(c.hits) : "–"), el("td", null, c.time != null ? (c.time < 0.05 ? "tức thì" : c.time.toFixed(1).replace(".", ",") + " giây") : "–"));
        }
        r.tabIndex = 0;
        r.onclick = () => showPart(p);
        r.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); showPart(p); } };
        tb.append(r);
        const note = how.get(p.name);
        if (note?.how && weakParts.has(p.name)) { const nr = el("tr", "dy-note"); const td = el("td", null, note.how); td.colSpan = w ? 6 : 3; nr.append(td); tb.append(nr); }
      }
      table.append(tb);
    };

    const legend = el("p", "dy-legend");
    legend.innerHTML = '<span class="lg-full">■</span> xuyên đủ sát thương &nbsp; <span class="lg-half">■</span> bằng giáp, giảm còn khoảng 65% &nbsp; <span class="lg-bounce">■</span> nảy đạn &nbsp; ☠ phá là chết &nbsp; ◉ có ảnh tô sáng';
    const est = el("p", "dy-est", "Số liệu là ước tính từ sát thương phát chính và độ xuyên giáp của súng. Chưa tính nổ lan, cháy, độc, độ bền bộ phận và giảm theo khoảng cách.");
    const calcLink = el("a", "btn dy-calc", "🧮 Máy tính sát thương chi tiết (tiếng Anh)");
    calcLink.href = "https://helldivers-calculator.netlify.app/"; calcLink.target = "_blank"; calcLink.rel = "noopener";

    const side = el("div", "dy-side");
    if (v.summary) { const s = el("div", "dy-summary"); s.append(el("b", null, "Cách hạ nhanh"), el("p", null, v.summary)); side.append(s); }
    side.append(pick, tableWrap, legend, est, calcLink);

    const grid = el("div", "dy-d-grid");
    grid.append(viewer, side);
    box.append(back, head, grid);
    cur = { e, part: null, view: null };
    drawTable();
    overview();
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
      const listEls = [$("#dy-factions"), $(".dy-bar"), $("#dy-hint"), $("#dy-body")];
      const det = $("#dy-detail");
      const e = sub ? enemies.find((x) => slug(x.name) === sub) : null;
      if (e) {
        listEls.forEach((n) => n && (n.hidden = true));
        det.hidden = false;
        if (!cur || cur.e !== e) renderDetail(e);
        window.scrollTo({ top: 0 });
        return;
      }
      listEls.forEach((n) => n && (n.hidden = false));
      det.hidden = true;
      const saved = localStorage.getItem("qt-faction");
      if (shown && saved && (saved !== faction || jump) && (!query || jump)) { faction = saved; query = ""; $("#dy-search").value = ""; renderTabs(); renderBody(); }
      jump = false;
      if (!shown) {
        shown = true;
        const s = $("#dy-search");
        s.oninput = () => { query = s.value.trim(); renderTabs(); renderBody(); };
        renderTabs(); renderBody();
      }
    } catch (err) {
      console.error(err);
      $("#dy-body").replaceChildren(el("p", "muted", "Không tải được dữ liệu địch. Thử tải lại trang."));
    }
  }
  window.openWeak = (fac) => { if (fac) { localStorage.setItem("qt-faction", fac); jump = true; } location.hash = "#diem-yeu"; };
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
