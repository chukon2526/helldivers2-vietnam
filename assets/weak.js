// Tab "Điểm Yếu": mọi loại địch của một phe, thẻ to có ảnh + chấm điểm yếu, chia nhóm theo độ dày giáp.
// Dùng chung thẻ địch của tab Wiki (window.HD2Wiki.enemyCard).
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");

  const FACTIONS = [
    { id: "Automaton", vi: "Automaton", icon: "faction-automaton", color: "var(--automaton)" },
    { id: "Terminids", vi: "Terminid", icon: "faction-terminids", color: "var(--terminids)" },
    { id: "Illuminate", vi: "Illuminate", icon: "faction-illuminate", color: "var(--illuminate)" },
  ];
  // Nhóm theo giáp thân chính (av của bộ phận Main); con nào máu ≥ 2000 thì xếp vào nhóm nặng trở lên.
  const TIERS = [
    ["Giáp nhẹ", "Súng nào cũng hạ được"],
    ["Giáp vừa", "Súng thường bắn được, súng xuyên giáp vừa hạ nhanh hơn"],
    ["Giáp nặng", "Cần súng xuyên giáp vừa hoặc chất nổ, hay nhắm điểm yếu"],
    ["Chống tăng", "Xe tăng, quái khổng lồ: mang chống tăng hoặc nhắm điểm yếu"],
  ];
  function tierOf(e) {
    const main = e.parts?.find((p) => p.name === "Main");
    const av = main?.av ?? Math.max(0, ...(e.parts || []).map((p) => p.av ?? 0));
    if (av >= 4) return 3;
    if (av === 3 || (e.health || 0) >= 2000) return 2;
    return av === 2 ? 1 : 0;
  }

  let faction = localStorage.getItem("qt-faction") || "Automaton";
  if (!FACTIONS.some((f) => f.id === faction)) faction = "Automaton";
  let query = "", enemies = null, shown = false, jump = false;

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

  function card(e, i) {
    const res = window.HD2Wiki.enemyCard(e.name); if (!res) return null;
    const [fig, body] = res;
    const im = fig.querySelector("img"); if (im && i > 5) im.loading = "lazy";
    const c = el("article", "qt-weak dy-card");
    const f = FACTIONS.find((x) => x.id === e.faction);
    c.style.setProperty("--fc", f.color); c.style.setProperty("--i", Math.min(i, 12));
    c.id = "dy-" + norm(e.name);
    if (query) body.prepend(el("div", "dy-fac", f.vi));
    c.append(fig, body);
    return c;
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
      const grid = el("div", "dy-grid");
      for (const e of items) { const c = card(e, i++); if (c) grid.append(c); }
      sec.append(h, grid); box.append(sec);
    });
  }

  // Thanh nhóm dính ngay dưới header: đo chiều cao header thật
  const fitTop = () => { const t = $(".topbar"); if (t) document.documentElement.style.setProperty("--hdr-h", t.offsetHeight + "px"); };
  window.addEventListener("resize", fitTop);

  async function onRoute() {
    if ((location.hash || "").slice(1) !== "diem-yeu") return;
    fitTop();
    try {
      await window.HD2Wiki.load();
      if (!enemies) enemies = window.HD2Wiki.enemies();
      const saved = localStorage.getItem("qt-faction");
      // Mở từ tab khác (Quân Trang): về đúng phe đó, xóa ô tìm
      if (shown && saved && (saved !== faction || jump) && (!query || jump)) { faction = saved; query = ""; $("#dy-search").value = ""; renderTabs(); renderBody(); }
      jump = false;
      if (!shown) {
        shown = true;
        const s = $("#dy-search");
        s.oninput = () => { query = s.value.trim(); renderTabs(); renderBody(); };
        renderTabs(); renderBody();
      }
    } catch {
      $("#dy-body").replaceChildren(el("p", "muted", "Không tải được dữ liệu địch. Thử tải lại trang."));
    }
  }
  // Cho tab khác mở thẳng tab này ở một phe
  window.openWeak = (fac) => { if (fac) { localStorage.setItem("qt-faction", fac); jump = true; } location.hash = "#diem-yeu"; };
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
