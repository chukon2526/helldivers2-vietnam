// Tab Cốt Truyện: hai bản, nội dung do người dùng viết trong data/lore.json.
// "official" = Bộ Chân Lý; bấm nút cấm → trang glitch → "intercepted" = Kênh 0xC4 của Automaton (tông đỏ đen).
// Mỗi lần mở tab đều quay về bản "official".
(() => {
  const view = document.getElementById("cot-truyen");
  const box = document.getElementById("lore-body");
  if (!view || !box) return;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ICON = { terminid: "faction-terminids", automaton: "faction-automaton", illuminate: "faction-illuminate" };
  const FC = { terminid: "terminids", automaton: "automaton", illuminate: "illuminate" };
  const IMG = { official: "assets/lore/official.webp", intercepted: "assets/lore/truth.webp", desert: "assets/lore/desert.webp" };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let D = null, mode = "official", busy = false;

  const paras = (arr) => (arr || []).map((p) => `<p>${esc(p)}</p>`).join("");
  function srcs(ids) {
    const list = (ids || []).map((id) => D.sources[id]).filter(Boolean);
    if (!list.length) return "";
    return `<p class="lore-src"><span>Đối chiếu</span>${list.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join("")}</p>`;
  }

  function section(s) {
    const m = s[mode] || {};
    const truth = mode === "intercepted";
    let h = `<section class="lore-ch" id="${esc(s.id)}"><h3><span class="lore-n">${truth ? "0x" : ""}${esc(s.label)}</span>${esc(m.title)}</h3>`;
    if (s.id === "lore-chien-tranh-2") h += `<figure class="lore-fig"><img src="${IMG.desert}" alt="Helldiver cắm cờ Siêu Trái Đất trên xác Terminid" loading="lazy" width="1400" height="700"></figure>`;
    h += paras(m.paragraphs);
    const entries = s.entries || [];
    if (s.id === "lore-ba-phe") {
      h += `<div class="lore-facs">${entries.map((e) => { const x = e[mode] || {}; return `<div class="lore-fac" style="--fc:var(--${FC[e.id] || "accent"})"><div class="lore-fac-h"><span class="ico" style="--ico:url(&quot;icons/${ICON[e.id] || "helldiver"}.svg&quot;)" aria-hidden="true"></span>${esc(e.label)}</div><b class="lore-fac-t">${esc(x.title)}</b>${paras(x.paragraphs)}${srcs(e.sourceIds)}</div>`; }).join("")}</div>`;
    } else if (s.id === "lore-tu-dien") {
      h += `<dl class="lore-dict">${entries.map((e) => `<div><dt>${esc(e.label)}</dt><dd>${esc(e[mode])}</dd></div>`).join("")}</dl>`;
    } else if (entries.length) {
      h += `<ol class="lore-time">${entries.map((e) => { const x = e[mode] || {}; return `<li><span class="lore-when">${esc(e.label)}</span><b>${esc(x.title)}</b>${paras(x.paragraphs)}${srcs(e.sourceIds)}</li>`; }).join("")}</ol>`;
    }
    if (!truth && m.rookieNote) h += `<aside class="lore-note"><span>Giải thích cho tân binh</span>${esc(m.rookieNote)}</aside>`;
    h += srcs(s.sourceIds);
    return h + "</section>";
  }

  function render() {
    const M = D.modes[mode];
    const truth = mode === "intercepted";
    const hero = `<div class="lore-hero" style="--img:url('/${truth ? IMG.intercepted : IMG.official}')"><div class="lore-hero-txt">
      <div class="lore-kicker">${esc(M.eyebrow)}</div>
      <h2>${esc(M.title)}${truth ? '<span class="lore-cursor">█</span>' : ""}</h2>
      <p class="lore-sub">${esc(M.intro)}</p>
      <p class="lore-date">Cập nhật đến ${esc(D.inUniverseDate)}</p>
    </div></div>`;
    const toc = `<nav class="lore-toc" aria-label="Mục lục">${D.sections.map((s) => `<button type="button" data-go="${esc(s.id)}"><span>${truth ? "0x" : ""}${esc(s.label)}</span>${esc((s[mode] || {}).title)}</button>`).join("")}</nav>`;
    const toggle = truth
      ? `<div class="lore-end"><button type="button" class="lore-back">${esc(M.toggleLabel)}</button><p>${esc(M.toggleHint)}</p></div>`
      : `<div class="lore-end"><button type="button" class="lore-forbid"><span class="lore-forbid-btn" aria-hidden="true"></span><span class="lore-forbid-txt"><b>${esc(M.toggleLabel)}</b><small>${esc(M.toggleHint)}</small></span></button></div>`;
    const foot = `<p class="lore-foot">${esc(D.outOfUniverseNote)} Ảnh: Helldivers 2 © Arrowhead Game Studios / Sony Interactive Entertainment, dùng cho mục đích fan, phi thương mại.</p>`;
    box.innerHTML = hero + `<div class="lore-main">${toc}<div class="lore-chs">${D.sections.map(section).join("")}${toggle}${foot}</div></div>`;
  }

  function setMode(m) {
    mode = m;
    view.classList.toggle("truth", m === "intercepted");
    document.body.classList.toggle("lore-red", m === "intercepted");
    if (D) render();
  }

  function glitchTo(m) {
    if (busy) return;
    const t = m === "intercepted";
    if (REDUCED.matches) { setMode(m); window.scrollTo({ top: 0 }); return; }
    busy = true;
    const fx = document.createElement("div");
    fx.className = "lore-glitch" + (t ? "" : " back");
    fx.innerHTML = t
      ? `<div class="lg-bars"></div><div class="lg-msg">⚠ PHÁT HIỆN TRUY CẬP TRÁI PHÉP</div><div class="lg-sub">TÍN HIỆU BỊ CHIẾM QUYỀN · ĐANG GIẢI MÃ…</div>`
      : `<div class="lg-bars"></div><div class="lg-msg">ĐANG KHÔI PHỤC SỰ THẬT CHÍNH THỨC</div><div class="lg-sub">BỘ CHÂN LÝ CẢM ƠN SỰ HỢP TÁC CỦA BẠN</div>`;
    document.body.append(fx);
    view.classList.add("glitching");
    setTimeout(() => { setMode(m); window.scrollTo({ top: 0 }); }, t ? 900 : 600);
    setTimeout(() => { view.classList.remove("glitching"); fx.classList.add("out"); }, t ? 1500 : 1000);
    setTimeout(() => { fx.remove(); busy = false; }, t ? 1900 : 1350);
  }

  box.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { document.getElementById(go.dataset.go)?.scrollIntoView({ behavior: REDUCED.matches ? "auto" : "smooth", block: "start" }); return; }
    if (e.target.closest(".lore-forbid")) glitchTo("intercepted");
    if (e.target.closest(".lore-back")) glitchTo("official");
  });

  let wasHere = false, loading = null;
  function load() {
    if (!loading) loading = fetch("data/lore.json?v=" + (document.querySelector('script[src*="lore.js"]')?.src.split("v=")[1] || "1"))
      .then((r) => r.json()).then((j) => { D = j; render(); })
      .catch(() => { box.innerHTML = '<p class="lore-sub">Chưa tải được cốt truyện. Tải lại trang thử nhé.</p>'; loading = null; });
    return loading;
  }
  function onRoute() {
    const here = (location.hash || "").slice(1).split("/")[0] === "cot-truyen";
    if (here) { load(); if (!wasHere) setMode("official"); }
    if (!here && mode !== "official") { mode = "official"; view.classList.remove("truth"); document.body.classList.remove("lore-red"); }
    wasHere = here;
  }
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
