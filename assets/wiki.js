// Tab "Wiki": tra cứu giáp, vũ khí, stratagem, booster, địch. Bấm một món để xem chi tiết.
// Dữ liệu: armory.json (Helldivers Hub, MIT), armor.json + enemies.json (Helldivers Wiki, CC BY-NC-SA),
// wiki-vi.json (bản dịch Gemini), spots.json + meta.json (chấm điểm yếu trên ảnh địch).
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const nf = new Intl.NumberFormat("vi-VN");
  const V = (document.currentScript?.src.match(/\?v=(\d+)/) || [])[1] || "";
  const get = (p, d) => fetch(p + (V ? "?v=" + V : ""), { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }).catch((e) => { if (d !== undefined) return d; throw e; });
  const ARROW = { w: "↑", s: "↓", a: "←", d: "→" };
  const FAC = { Automaton: ["Automaton", "var(--automaton)", "faction-automaton"], Terminids: ["Terminid", "var(--terminids)", "faction-terminids"], Illuminate: ["Illuminate", "var(--illuminate)", "faction-illuminate"] };
  const VI = {
    Light: "Nhẹ", Medium: "Vừa", Heavy: "Nặng",
    "Assault Rifle": "Súng trường tấn công", "Submachine Gun": "Tiểu liên", "Marksman Rifle": "Súng trường thiện xạ", Shotgun: "Shotgun",
    Energy: "Năng lượng", Explosive: "Chất nổ", Special: "Đặc biệt", "Sniper Rifle": "Bắn tỉa", Pistol: "Súng lục", Melee: "Cận chiến",
    "Support Weapons": "Vũ khí hỗ trợ", Orbital: "Orbital", Eagle: "Eagle", Backpack: "Ba lô", Emplacement: "Ụ cố định", Sentry: "Tháp pháo", Vehicle: "Phương tiện",
    primary: "Vũ khí chính", secondary: "Vũ khí phụ", grenade: "Lựu đạn",
  };
  const vi = (s) => VI[s] || s;
  const STAT = { damage: "Sát thương", capacity: "Băng đạn", recoil: "Độ giật", "fire rate": "Tốc độ bắn", spare: "Băng dự phòng", "armor penetration": "Xuyên giáp" };
  const AV = ["Không giáp", "Giáp nhẹ", "Giáp vừa", "Giáp nặng", "Chống tăng I", "Chống tăng II", "Chống tăng III", "Chống tăng IV"];

  let D = null, loading = null;
  const state = { cat: null, q: "", f: "all" };
  const T = (s) => (s && D.vi.text[s]) || s || "";

  function load() {
    if (!loading) loading = Promise.all([get("data/armory.json"), get("data/armor.json", { armor: [] }), get("data/enemies.json"), get("data/wiki-vi.json", { text: {}, enemies: {} }), get("data/spots.json", {}), get("data/meta.json", { factions: {} })])
      .then(([armory, armor, enemies, vi, spots, meta]) => {
        const passives = new Map(armory.passives.map((p) => [norm(p.name), p]));
        const featured = new Map();
        for (const f of Object.values(meta.factions || {})) for (const e of f.enemies || []) if (e.spots) featured.set(e.name, e.spots);
        D = { armory, armor: armor.armor, enemies: enemies.enemies, vi, spots, featured, passives };
      });
    return loading;
  }

  const img = (src, alt, cls) => { const i = el("img", cls); i.alt = alt || ""; i.loading = "lazy"; i.decoding = "async"; if (src) i.src = "assets/" + src; else i.classList.add("noimg"); return i; };
  const codeKeys = (code) => { const b = el("span", "qt-code"); for (const c of code) b.append(el("kbd", null, ARROW[c] || "?")); return b; };
  const kv = (rows) => { const t = el("dl", "wk-kv"); for (const [k, v] of rows) if (v != null && v !== "") { t.append(el("dt", null, k)); const dd = el("dd"); dd.append(v); t.append(dd); } return t; };

  // ---------- Danh mục ----------
  const CATS = {
    armor: {
      title: "Giáp", icon: "defense", items: () => D.armor,
      filters: () => [["all", "Tất cả"], ["Light", "Nhẹ"], ["Medium", "Vừa"], ["Heavy", "Nặng"]],
      match: (a, f) => f === "all" || a.type === f,
      text: (a) => a.name + " " + (a.passive || ""),
      card: (a) => [img(a.img, a.name, "wk-img tall"), a.name, `${vi(a.type)} · ${a.passive || "–"}`],
      detail: (a) => {
        const p = a.passive && D.passives.get(norm(a.passive));
        const body = el("div", "wk-detail-body");
        body.append(kv([["Loại", "Giáp " + vi(a.type).toLowerCase()], ["Chỉ số giáp", a.armor], ["Tốc độ", a.speed], ["Hồi thể lực", a.stamina], ["Nguồn", a.source]]));
        if (a.passive) { const b = el("div", "wk-box"); b.append(el("b", null, "Passive: " + a.passive)); if (p) b.append(el("p", null, T(p.desc))); body.append(b); }
        if (a.desc) body.append(el("p", "wk-quote", "“" + T(a.desc) + "”"));
        return [img(a.img, a.name, "wk-hero tall"), body];
      },
    },
    weapons: {
      title: "Vũ khí", icon: "liberation", items: () => [...D.armory.primaries, ...D.armory.secondaries, ...D.armory.grenades],
      filters: () => [["all", "Tất cả"], ["primary", "Chính"], ["secondary", "Phụ"], ["grenade", "Lựu đạn"]],
      match: (w, f) => f === "all" || w.slot === f,
      text: (w) => w.name + " " + w.type + " " + (w.traits || []).join(" "),
      card: (w) => [img(w.img, w.name, "wk-img wide"), w.name, `${vi(w.slot)} · ${vi(w.type)}`],
      detail: (w) => {
        const body = el("div", "wk-detail-body");
        body.append(kv([["Nhóm", vi(w.slot)], ["Loại", vi(w.type)], ["Warbond", w.warbond && w.warbond !== "None" ? w.warbond : "Có sẵn"],
          ...Object.entries(w.stats || {}).map(([k, v]) => [STAT[k] || k, typeof v === "number" ? nf.format(v) : v])]));
        if (w.traits?.length) { const t = el("div", "wk-tags"); w.traits.forEach((x) => t.append(el("span", null, T(x)))); body.append(t); }
        return [img(w.img, w.name, "wk-hero wide"), body];
      },
    },
    stratagems: {
      title: "Stratagem", icon: "medal", items: () => D.armory.stratagems,
      filters: () => [["all", "Tất cả"], ...[...new Set(D.armory.stratagems.map((s) => s.group))].map((g) => [g, vi(g)])],
      match: (s, f) => f === "all" || s.group === f,
      text: (s) => s.full + " " + s.group,
      card: (s) => { const c = el("div", "wk-sub"); c.append(vi(s.group) + " · "); if (s.code) c.append(codeKeys(s.code)); return [img(s.icon, s.full, "wk-img icon"), s.full, c]; },
      detail: (s) => {
        const body = el("div", "wk-detail-body");
        body.append(kv([["Nhóm", vi(s.group)], ["Mã gọi", s.code ? codeKeys(s.code) : null], ["Thời gian gọi", s.callIn != null ? s.callIn + " giây" : null],
          ["Hồi", s.cooldown != null ? s.cooldown + " giây" : null], ["Số lần dùng", s.uses > 0 ? s.uses : "Không giới hạn"], ["Nguồn", s.source]]));
        if (s.desc) body.append(el("p", null, T(s.desc)));
        return [img(s.icon, s.full, "wk-hero icon"), body];
      },
    },
    boosters: {
      title: "Booster", icon: "helldiver", items: () => D.armory.boosters,
      filters: () => [["all", "Tất cả"]], match: () => true, text: (b) => b.name,
      card: (b) => [img(b.icon, b.name, "wk-img icon"), b.name, b.source || ""],
      detail: (b) => { const body = el("div", "wk-detail-body"); body.append(el("p", null, T(b.effect)), kv([["Nguồn", b.source]])); return [img(b.icon, b.name, "wk-hero icon"), body]; },
    },
    enemies: {
      title: "Địch", icon: "faction-automaton", items: () => D.enemies,
      filters: () => [["all", "Tất cả"], ...Object.entries(FAC).map(([k, v]) => [k, v[0]])],
      match: (e, f) => f === "all" || e.faction === f,
      text: (e) => e.name,
      card: (e) => [img(e.img, e.name, "wk-img square"), e.name, `${FAC[e.faction][0]}${e.health ? " · " + nf.format(e.health) + " máu" : ""}${e.minDifficulty ? " · cấp " + e.minDifficulty + "+" : ""}`],
      color: (e) => FAC[e.faction][1],
      detail: enemyDetail,
    },
  };

  function enemyDetail(e, compact) {
    const v = D.vi.enemies[e.name] || {};
    const metaSpots = D.featured.get(e.name);
    const spots = metaSpots || D.spots[e.name] || [];
    const fig = el("div", "qt-weak-fig wk-hero-fig");
    fig.append(img(e.img, e.name, "qt-weak-img"));
    // Danh sách điểm yếu: ưu tiên bản soạn tay (meta), không thì dùng bản Gemini viết từ wiki.
    const list = metaSpots ? metaSpots.map((s) => ({ label: s.label, how: s.how, x: s.x, y: s.y }))
      : (v.weak || []).map((w) => { const s = spots.find((p) => p.part && w.part && p.part === w.part) || spots.find((p) => norm(p.label) === norm(w.label)); return { ...w, x: s?.x, y: s?.y }; });
    if (!metaSpots) for (const s of spots) if (!list.some((w) => w.x === s.x && w.y === s.y)) list.push({ label: s.label, how: "", x: s.x, y: s.y });
    const notes = el("ol", "qt-weak-notes");
    list.forEach((w, k) => {
      const li = el("li"); li.append(el("b", null, w.label), el("span", null, w.how || ""));
      notes.append(li);
      if (w.x == null) return;
      const dot = el("button", "qt-spot", String(k + 1)); dot.type = "button"; dot.style.left = w.x + "%"; dot.style.top = w.y + "%";
      const tip = el("span", "qt-spot-tip"); tip.append(el("b", null, w.label)); if (w.how) tip.append(el("span", null, w.how)); dot.append(tip);
      const on = () => { dot.classList.add("on"); li.classList.add("on"); }, off = () => { dot.classList.remove("on"); li.classList.remove("on"); };
      for (const n of [dot, li]) { n.addEventListener("mouseenter", on); n.addEventListener("mouseleave", off); }
      dot.addEventListener("click", on);
      fig.append(dot);
    });
    const body = el("div", "wk-detail-body");
    if (compact) {
      // Giống thẻ "Điểm yếu địch" ở Quân Trang: tên, máu, cấp, danh sách điểm yếu, mẹo
      body.append(el("div", "qt-weak-name", e.name));
      const m = el("div", "qt-item-meta");
      if (e.health) m.append(el("span", null, "Máu " + nf.format(e.health)));
      if (e.minDifficulty) m.append(el("span", null, "Xuất hiện từ cấp " + e.minDifficulty + "+"));
      body.append(m);
      if (list.length) body.append(notes); else body.append(el("p", "muted", "Đang cập nhật điểm yếu…"));
      body.append(el("p", "qt-why", v.summary || T(e.desc)));
      return [fig, body];
    }
    body.append(kv([["Phe", FAC[e.faction][0]], ["Máu", e.health ? nf.format(e.health) : null], ["Xuất hiện", e.minDifficulty ? "từ cấp " + e.minDifficulty + "+" : null]]));
    if (e.desc) body.append(el("p", "wk-quote", T(e.desc)));
    if (v.summary) { const b = el("div", "wk-box"); b.append(el("b", null, "Cách hạ nhanh"), el("p", null, v.summary)); body.append(b); }
    body.append(el("h4", "wk-h", "Điểm yếu"));
    if (list.length) body.append(notes); else body.append(el("p", "muted", "Đang cập nhật điểm yếu…"));
    if (e.parts?.length) {
      body.append(el("h4", "wk-h", "Bộ phận"));
      const tb = el("table", "wk-parts");
      const hr = el("tr"); ["Bộ phận", "Máu", "Giáp", "Truyền vào thân", "Phá là chết"].forEach((h) => hr.append(el("th", null, h)));
      tb.append(hr);
      for (const p of e.parts) {
        const tr = el("tr");
        if (p.av != null && p.av <= 1 && p.fatal) tr.className = "soft";
        tr.append(el("td", null, (v.parts && v.parts[p.name]) || p.name), el("td", null, p.health === "main" ? "dùng máu thân" : p.health != null ? nf.format(p.health) : "–"),
          el("td", "av av" + p.av, p.av != null ? AV[p.av] || "Cấp " + p.av : "–"), el("td", null, p.toMain || "–"), el("td", null, p.fatal ? "Có" : "Không"));
        tb.append(tr);
      }
      const wrap = el("div", "wk-table"); wrap.append(tb); body.append(wrap);
    }
    return [fig, body];
  }

  // ---------- Vẽ ----------
  function renderHome() {
    const box = $("#wk-body"); box.replaceChildren();
    const grid = el("div", "wk-home");
    for (const [id, c] of Object.entries(CATS)) {
      const b = el("button", "wk-tile"); b.type = "button";
      const ic = el("span", "ico"); ic.style.setProperty("--ico", `url("icons/${c.icon}.svg")`);
      b.append(ic, el("span", "wk-tile-n", nf.format(c.items().length)), el("span", "wk-tile-t", c.title));
      b.onclick = () => open(id);
      grid.append(b);
    }
    box.append(grid);
  }

  function renderList() {
    const c = CATS[state.cat];
    const box = $("#wk-body"); box.replaceChildren();
    const bar = el("div", "wk-bar");
    const back = el("button", "wk-back", "‹ Wiki"); back.type = "button"; back.onclick = () => { state.cat = null; renderHome(); };
    const h = el("h3", "wk-cat", c.title);
    const search = el("input", "wk-search"); search.type = "search"; search.placeholder = "Tìm theo tên…"; search.value = state.q;
    bar.append(back, h, search);
    const chips = el("div", "wk-chips");
    for (const [k, label] of c.filters()) {
      const ch = el("button", "chip" + (state.f === k ? " active" : ""), label); ch.type = "button";
      ch.onclick = () => { state.f = k; renderList(); };
      chips.append(ch);
    }
    const grid = el("div", "wk-grid");
    const count = el("p", "wk-count");
    const draw = () => {
      grid.replaceChildren();
      const q = norm(state.q);
      const items = c.items().filter((x) => c.match(x, state.f) && (!q || norm(c.text(x)).includes(q)));
      count.textContent = `${items.length} kết quả`;
      items.forEach((x, i) => {
        const [im, name, sub] = c.card(x);
        const card = el("button", "wk-card"); card.type = "button"; card.style.setProperty("--i", Math.min(i, 30));
        if (c.color) card.style.setProperty("--fc", c.color(x));
        const t = el("div", "wk-card-t"); t.append(el("div", "wk-card-name", name));
        const s = typeof sub === "string" ? el("div", "wk-sub", sub) : sub; t.append(s);
        card.append(im, t);
        card.onclick = () => showDetail(c, x);
        grid.append(card);
      });
    };
    search.oninput = () => { state.q = search.value; draw(); };
    box.append(bar, chips, count, grid);
    draw();
  }

  function showDetail(c, x) {
    const dlg = $("#wk-dialog");
    const inner = $("#wk-dialog-body"); inner.replaceChildren();
    const name = x.full || x.name;
    $("#wk-dialog-title").textContent = name;
    dlg.style.setProperty("--fc", c.color ? c.color(x) : "var(--accent)");
    const [hero, body] = c.detail(x);
    const g = el("div", "wk-detail"); g.append(hero, body); inner.append(g);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }

  function open(cat, filter) { state.cat = cat; state.q = ""; state.f = filter || "all"; renderList(); window.scrollTo({ top: 0 }); }

  // Cho tab Quân Trang dùng chung thẻ điểm yếu địch
  window.HD2Wiki = { load, enemyCard: (name) => { const e = D.enemies.find((x) => x.name === name); return e ? enemyDetail(e, true) : null; } };

  // Cho tab khác mở thẳng một mục Wiki (vd: Quân Trang → tất cả địch phe Automaton)
  window.openWiki = async (cat, filter) => { location.hash = "#wiki"; await load(); open(cat, filter); };

  let shown = false;
  async function onRoute() {
    if ((location.hash || "").slice(1) !== "wiki") return;
    try { await load(); if (!shown) { shown = true; if (!state.cat) renderHome(); } }
    catch { $("#wk-body").replaceChildren(el("p", "muted", "Không tải được dữ liệu Wiki. Thử tải lại trang.")); }
  }
  $("#wk-dialog-close").onclick = () => $("#wk-dialog").close();
  $("#wk-dialog").addEventListener("click", (ev) => { if (ev.target.id === "wk-dialog") ev.target.close(); });
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
