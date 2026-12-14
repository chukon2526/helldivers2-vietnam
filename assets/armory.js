// Tab "Quân Trang": gợi ý vũ khí / stratagem theo phe, loadout mẫu, thông tin địch và tóm tắt bản vá.
// Dữ liệu: data/armory.json (Helldivers Hub, MIT), data/enemies.json (Helldivers Wiki, CC BY-NC-SA),
// data/meta.json (nhóm tự soạn), data/patch.json (patch notes Steam, Gemini tóm tắt).
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const nf = new Intl.NumberFormat("vi-VN");
  const V = (document.currentScript?.src.match(/\?v=(\d+)/) || [])[1] || "";
  const get = (p) => fetch(p + (V ? "?v=" + V : ""), { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });

  const FACTIONS = [
    { id: "Automaton", vi: "Automaton", icon: "faction-automaton", color: "var(--automaton)" },
    { id: "Terminids", vi: "Terminid", icon: "faction-terminids", color: "var(--terminids)" },
    { id: "Illuminate", vi: "Illuminate", icon: "faction-illuminate", color: "var(--illuminate)" },
  ];
  const SLOTS = {
    support: "Vũ khí hỗ trợ", eagle: "Eagle", orbital: "Orbital", sentry: "Tháp pháo & ụ súng", backpack: "Ba lô",
    primary: "Vũ khí chính", secondary: "Vũ khí phụ", grenade: "Lựu đạn",
  };
  const ARROW = { w: "↑", s: "↓", a: "←", d: "→" };
  const KIND = { buff: ["Vừa buff", "▲"], nerf: ["Vừa nerf", "▼"], change: ["Vừa đổi", "◆"], new: ["Món mới", "★"] };

  let data = null, loading = null;
  let faction = localStorage.getItem("qt-faction") || "Automaton";
  if (!FACTIONS.some((f) => f.id === faction)) faction = "Automaton";

  function load() {
    if (!loading) loading = Promise.all([get("data/armory.json"), get("data/enemies.json"), get("data/meta.json"), get("data/patch.json").catch(() => ({ patches: [] }))])
      .then(([armory, enemies, meta, patch]) => {
        const items = new Map();
        const add = (key, v) => { const k = norm(key); if (k && !items.has(k)) items.set(k, v); };
        for (const w of [...armory.primaries, ...armory.secondaries, ...armory.grenades]) add(w.name, { ...w, kind: "weapon", img: w.img });
        for (const s of armory.stratagems) { const v = { ...s, kind: "strat", name: s.full, img: s.icon }; add(s.full, v); add(s.name, v); }
        const foes = new Map(enemies.enemies.map((e) => [norm(e.name), e]));
        data = { armory, enemies: enemies.enemies, foes, meta, patch, items };
      });
    return loading;
  }

  const find = (name) => data.items.get(norm(name)) || null;
  // Thay đổi trong các bản vá sau mốc meta (tên trong patch notes có thể ngắn hơn: "Liberator" ~ "AR-23 Liberator").
  function patchChanges() {
    const metaV = String(data.meta.patch || "0").split(".").map(Number);
    const newer = (v) => { const a = v.split(".").map(Number); for (let i = 0; i < 3; i++) { if ((a[i] || 0) !== (metaV[i] || 0)) return (a[i] || 0) > (metaV[i] || 0); } return false; };
    return (data.patch.patches || []).filter((p) => newer(p.version)).flatMap((p) => (p.changes || []).map((c) => ({ ...c, version: p.version })));
  }
  function changeFor(name, changes) {
    const n = norm(name);
    return changes.find((c) => { const k = norm(c.item); return k && (k === n || (k.length >= 5 && (n.endsWith(k) || k.endsWith(n)))); });
  }

  function img(src, alt, cls) {
    const i = el("img", cls); i.alt = alt || ""; i.loading = "lazy"; i.decoding = "async";
    if (src) i.src = "assets/" + src; else i.classList.add("noimg");
    return i;
  }
  function codeKeys(code) {
    const box = el("span", "qt-code"); box.setAttribute("aria-label", "Mã gọi: " + [...code].map((c) => ARROW[c]).join(" "));
    for (const c of code) box.append(el("kbd", null, ARROW[c] || "?"));
    return box;
  }

  function renderPatch() {
    const box = $("#qt-patch"); box.replaceChildren();
    const latest = data.patch.patches?.[0];
    const metaV = data.meta.patch;
    const card = el("div", "qt-patch");
    const head = el("div", "qt-patch-head");
    head.append(el("span", "qt-patch-tag", "Gợi ý theo bản vá " + metaV));
    if (latest) {
      const a = el("a", "qt-patch-link", `Bản vá mới nhất: ${latest.version} · ${new Date(latest.date).toLocaleDateString("vi-VN")} ›`);
      a.href = latest.url; a.target = "_blank"; a.rel = "noopener";
      head.append(a);
    }
    card.append(head);
    if (latest && latest.version !== metaV) {
      card.append(el("p", "qt-warn", `Game đã lên bản ${latest.version}. Gợi ý bên dưới soạn theo bản ${metaV}, món nào vừa được chỉnh trong bản vá sẽ có nhãn ▲ buff / ▼ nerf.`));
    }
    if (latest?.summary) card.append(el("p", "qt-summary", latest.summary));
    else if (latest) card.append(el("p", "qt-summary muted", "Đang chờ tóm tắt bản vá tiếng Việt…"));
    box.append(card);
  }

  function renderTabs() {
    const box = $("#qt-factions"); box.replaceChildren();
    for (const f of FACTIONS) {
      const b = el("button", "qt-fac" + (f.id === faction ? " active" : ""));
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", f.id === faction);
      b.style.setProperty("--fc", f.color);
      const ic = el("span", "ico"); ic.style.setProperty("--ico", `url("icons/${f.icon}.svg")`);
      b.append(ic, el("span", null, f.vi));
      b.onclick = () => { faction = f.id; localStorage.setItem("qt-faction", faction); renderTabs(); renderBody(true); };
      box.append(b);
    }
  }

  function itemCard(pick, changes) {
    const it = find(pick.name);
    const card = el("article", "qt-item");
    card.append(img(it?.img, pick.name, "qt-img" + (it?.kind === "weapon" ? " weapon" : "")));
    const body = el("div", "qt-item-body");
    const title = el("div", "qt-item-name", it?.name || pick.name);
    const ch = changeFor(it?.name || pick.name, changes) || (it && it.kind === "strat" ? changeFor(it.name, changes) : null);
    if (ch) {
      const [label, mark] = KIND[ch.kind];
      const tag = el("span", "qt-chg " + ch.kind, `${mark} ${label}`); tag.title = `Bản vá ${ch.version}: ${ch.note}`;
      title.append(tag);
    }
    body.append(title);
    const meta = el("div", "qt-item-meta");
    if (it?.kind === "strat" && it.code) meta.append(codeKeys(it.code));
    if (it?.kind === "strat" && it.cooldown) meta.append(el("span", null, `Hồi ${it.cooldown}s`));
    if (it?.kind === "weapon" && it.type) meta.append(el("span", null, ({ "Assault Rifle": "Súng trường tấn công", "Submachine Gun": "Tiểu liên", "Marksman Rifle": "Súng trường thiện xạ", Energy: "Năng lượng", Explosive: "Chất nổ", Special: "Đặc biệt", "Sniper Rifle": "Bắn tỉa", Pistol: "Súng lục", Melee: "Cận chiến" })[it.type] || it.type));
    if (meta.childNodes.length) body.append(meta);
    body.append(el("p", "qt-why", pick.why));
    if (ch?.note) body.append(el("p", "qt-chg-note " + ch.kind, `Bản vá ${ch.version}: ${ch.note}`));
    card.append(body);
    return card;
  }

  function renderBody(animate) {
    const body = $("#qt-body"); body.replaceChildren();
    const fm = data.meta.factions[faction];
    const f = FACTIONS.find((x) => x.id === faction);
    body.style.setProperty("--fc", f.color);
    if (!fm) { body.append(el("p", "muted", "Chưa có gợi ý cho phe này.")); return; }
    const changes = patchChanges();

    body.append(el("p", "qt-tagline", fm.tagline));

    const sec = (title, sub) => { const s = el("section", "qt-sec"); const h = el("h3", "qt-h", title); if (sub) h.append(el("small", null, sub)); s.append(h); body.append(s); return s; };

    // Loadout mẫu
    const lo = sec("Loadout mẫu", "Mang nguyên bộ hoặc đổi theo đội");
    const loGrid = el("div", "qt-loadouts");
    for (const l of fm.loadouts) {
      const c = el("article", "qt-loadout");
      c.append(el("div", "qt-loadout-name", l.name));
      const row = el("div", "qt-loadout-items");
      for (const n of l.items) { const it = find(n); const cell = el("div", "qt-lo-cell"); cell.title = it?.name || n; cell.append(img(it?.img, n, "qt-lo-img" + (it?.kind === "weapon" ? " weapon" : ""))); row.append(cell); }
      c.append(row, el("p", "qt-why", l.note));
      loGrid.append(c);
    }
    lo.append(loGrid);

    // Gợi ý theo nhóm
    const groups = [["Stratagem nên mang", ["support", "eagle", "orbital", "sentry", "backpack"]], ["Vũ khí cá nhân", ["primary", "secondary", "grenade"]]];
    let i = 0;
    for (const [title, slots] of groups) {
      const s = sec(title);
      for (const slot of slots) {
        const picks = fm.picks.filter((p) => p.slot === slot);
        if (!picks.length) continue;
        s.append(el("div", "qt-slot", SLOTS[slot]));
        const grid = el("div", "qt-grid");
        for (const p of picks) { const c = itemCard(p, changes); c.style.setProperty("--i", i++); grid.append(c); }
        s.append(grid);
      }
    }

    // Điểm yếu địch: ảnh to, chấm đánh số chỉ vào từng điểm yếu, chú thích bên cạnh
    const en = sec("Điểm yếu địch", "Rê chuột hoặc chạm vào từng điểm để xem cách đánh");
    const eGrid = el("div", "qt-weak-grid");
    for (const t of fm.enemies) {
      const e = data.foes.get(norm(t.name));
      const c = el("article", "qt-weak");
      const fig = el("div", "qt-weak-fig");
      fig.append(img(e?.img, t.name, "qt-weak-img"));
      const notes = el("ol", "qt-weak-notes");
      (t.spots || []).forEach((sp, k) => {
        const dot = el("button", "qt-spot", String(k + 1));
        dot.type = "button"; dot.style.left = sp.x + "%"; dot.style.top = sp.y + "%";
        dot.setAttribute("aria-label", `${sp.label}: ${sp.how}`);
        const tip = el("span", "qt-spot-tip"); tip.append(el("b", null, sp.label), el("span", null, sp.how));
        dot.append(tip);
        const li = el("li"); li.append(el("b", null, sp.label), el("span", null, sp.how));
        const on = () => { dot.classList.add("on"); li.classList.add("on"); }, off = () => { dot.classList.remove("on"); li.classList.remove("on"); };
        for (const n of [dot, li]) { n.addEventListener("mouseenter", on); n.addEventListener("mouseleave", off); }
        dot.addEventListener("click", () => { const was = dot.classList.contains("on"); fig.querySelectorAll(".qt-spot.on").forEach((d) => d.classList.remove("on")); notes.querySelectorAll("li.on").forEach((x) => x.classList.remove("on")); if (!was) on(); });
        fig.append(dot); notes.append(li);
      });
      const b = el("div", "qt-weak-body");
      b.append(el("div", "qt-weak-name", t.name));
      const m = el("div", "qt-item-meta");
      if (e?.health) m.append(el("span", null, "Máu " + nf.format(e.health)));
      if (e?.minDifficulty) m.append(el("span", null, "Xuất hiện từ cấp " + e.minDifficulty + "+"));
      b.append(m);
      if (notes.childNodes.length) b.append(notes);
      b.append(el("p", "qt-why", t.tip));
      c.append(fig, b); eGrid.append(c);
    }
    en.append(eGrid);
    // Tất cả địch của phe: bấm để mở, xếp theo mức giáp từ nhẹ tới chống tăng; bấm từng con để xem điểm yếu.
    const all = data.enemies.filter((e) => e.faction === faction);
    const det = el("details", "qt-all-foes");
    det.append(el("summary", null, `Xem tất cả ${all.length} loại địch phe ${f.vi}`));
    det.addEventListener("toggle", () => { if (det.open && !det.dataset.done) { det.dataset.done = "1"; fillFoes(det, all); } }, { once: false });
    en.append(det);


    if (animate) { body.classList.remove("qt-in"); void body.offsetWidth; body.classList.add("qt-in"); }
  }

  const TIERS = [["Giáp nhẹ", "Súng thường hạ được"], ["Giáp vừa", "Cần súng xuyên giáp vừa"], ["Giáp nặng", "Cần xuyên giáp nặng hoặc chất nổ"], ["Giáp chống tăng", "Xe tăng, quái khổng lồ: mang vũ khí chống tăng"]];
  function tierOf(e) {
    const main = e.parts?.find((p) => p.name === "Main");
    const av = main?.av ?? Math.max(0, ...(e.parts || []).map((p) => p.av ?? 0));
    if (av >= 4) return 3;
    if (av === 3 || (e.health || 0) >= 2000) return 2;
    return av === 2 ? 1 : 0;
  }
  async function fillFoes(det, all) {
    const box = el("div", "qt-foe-groups"); det.append(box);
    if (window.HD2Wiki) await window.HD2Wiki.load().catch(() => {});
    TIERS.forEach(([title, sub], t) => {
      const list = all.filter((e) => tierOf(e) === t).sort((a, b) => (a.health || 0) - (b.health || 0));
      if (!list.length) return;
      const h = el("h4", "qt-tier t" + t, title); h.append(el("small", null, " · " + sub + " · " + list.length + " loại"));
      const grid = el("div", "qt-foe-list");
      for (const e of list) {
        const r = el("button", "qt-foe"); r.type = "button";
        r.append(img(e.img, e.name, "qt-foe-img"), el("span", "qt-foe-name", e.name), el("span", "qt-foe-hp", e.health ? nf.format(e.health) + " máu" : "–"), el("span", "qt-foe-d", e.minDifficulty ? "cấp " + e.minDifficulty + "+" : ""));
        r.onclick = () => {
          const open = grid.querySelector(".qt-foe-open");
          const same = open && open.dataset.name === e.name;
          grid.querySelectorAll(".qt-foe.on").forEach((x) => x.classList.remove("on"));
          if (open) open.remove();
          if (same || !window.HD2Wiki) return;
          const card = window.HD2Wiki.enemyCard(e.name); if (!card) return;
          const p = el("div", "qt-foe-open qt-weak"); p.dataset.name = e.name;
          const [fig, body] = card;
          p.append(fig, body); r.classList.add("on"); r.after(p);
          p.scrollIntoView({ block: "nearest", behavior: "smooth" });
        };
        grid.append(r);
      }
      box.append(h, grid);
    });
  }

  function credits() {
    $("#qt-credits").innerHTML = 'Danh mục &amp; icon: <a href="https://github.com/damiascus/helldivers-hub-loadout-data" target="_blank" rel="noopener">Helldivers Hub</a> (MIT) · Thông tin địch: <a href="https://helldivers.wiki.gg/" target="_blank" rel="noopener">Helldivers Wiki</a> (CC BY-NC-SA 4.0) · Bản vá: patch notes chính thức trên Steam · Gợi ý: Helldivers 2 Vietnam tự soạn.';
  }

  let shown = false;
  async function onRoute() {
    if ((location.hash || "").slice(1) !== "quan-trang") return;
    try {
      await load();
      if (!shown) { shown = true; credits(); renderPatch(); renderTabs(); renderBody(false); }
    } catch (e) {
      $("#qt-body").replaceChildren(el("p", "muted", "Không tải được dữ liệu quân trang. Thử tải lại trang."));
    }
  }
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
