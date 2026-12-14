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
  const IMG = { official: "assets/lore/official.webp?v=2", intercepted: "assets/lore/truth.webp", desert: "assets/lore/desert.webp" };
  // Ảnh minh họa cho từng sự kiện: id sự kiện → [tên file trong assets/lore/ev, mô tả, rộng, cao]
  const EV_IMG = {
    "malevelon-va-cyberstan": ["creek", "Áp phích Remember the Creek: mũ Helldiver bị bỏ lại trong rừng Malevelon Creek", 810, 1200],
    "meridia": ["meridia", "Dị điểm màu tím còn lại ở chỗ hành tinh Meridia", 1200, 1200],
    "benh-vien-vernen-wells": ["tank-you", "Tranh vẽ của trẻ em gửi lời cảm ơn Helldiver", 1200, 675],
    "gloom-va-dss": ["gloom", "Đội Helldiver đi giữa mây bào tử The Gloom", 1200, 675],
    "calypso": ["calypso", "Báo Freedom's Beacon đưa tin Illuminate tấn công Calypso", 1200, 1200],
    "tran-sieu-trai-dat": ["great-host", "Hạm đội vây quanh một hành tinh đang cháy", 1080, 540],
    "tai-thiet-va-tyranny-park": ["se-map", "Bản đồ Siêu Trái Đất sau trận Illuminate tấn công, bản 2185", 1200, 675],
    "seasse": ["void", "Helldiver trước những buồng Illuminate trong The Void", 987, 583],
    "wings-of-annihilation": ["wings", "Helldiver giữ cờ Siêu Trái Đất giữa thành phố bị quân máy tấn công", 1200, 960],
  };
  // Ảnh minh họa đặt ở đầu từng giai đoạn: [đường dẫn, mô tả, rộng, cao]
  const ERA_IMG = {
    "galactic-war-1": ["assets/lore/hd1.webp", "Bốn Helldiver chiến đấu giữa bầy Bugs trong cuộc chiến thứ nhất", 1600, 900],
    "galactic-war-2-2184": ["assets/lore/parade.webp", "Đoàn quân Helldiver tập hợp dưới cờ đầu lâu", 1600, 900],
    "galactic-war-2-2186": ["assets/lore/desert.webp", "Helldiver cắm cờ Siêu Trái Đất trên xác Terminid", 1400, 700],
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let D = null, mode = "official", busy = false;

  // Tên phe tô theo màu phe; chữ in đậm (**...**) tô vàng (bản bot: đỏ)
  const FAC_RE = /\b(Terminids?|Bugs|Automatons?|Cyborgs?|Illuminate|Voteless|The Great Host)\b/g;
  const FAC_CLS = (w) => (/^(Terminid|Bugs)/.test(w) ? "t" : /^Automaton/.test(w) ? "a" : /^Cyborg/.test(w) ? "c" : "i");
  const facs = (h) => h.replace(FAC_RE, (w) => `<span class="lf-${FAC_CLS(w)}">${w}</span>`);
  const md = (t) => facs(esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"));
  // Tiêu đề đầu trang: tô vàng các cụm "Siêu Trái Đất" / "Trái Đất"
  const heroTitle = (t) => facs(esc(t).replace(/(Siêu Trái Đất|Trái Đất)/g, '<span class="lore-key">$1</span>'));
  const paras = (arr) => (arr || []).map((p) => `<p>${md(p)}</p>`).join("");
  const FAC4 = (n) => (/terminid|bug/i.test(n) ? ["terminids", "faction-terminids"] : /automaton/i.test(n) ? ["automaton", "faction-automaton"] : /illuminate/i.test(n) ? ["illuminate", "faction-illuminate"] : ["muted", ""]);
  function guide(g) {
    let h = `<section class="lore-ch lore-guide" id="lore-nhap-mon"><div class="lore-n">Nhập môn</div><h3>${esc(g.title)}</h3>${paras(g.paragraphs)}`;
    if (g.factions) h += `<h4>${esc(g.factionsTitle)}</h4><div class="lore-facs lore-facs4">${g.factions.map((f) => { const [c, ic] = FAC4(f.name); return `<div class="lore-fac" style="--fc:var(--${c})"><div class="lore-fac-h">${ic ? `<span class="ico" style="--ico:url(&quot;icons/${ic}.svg&quot;)" aria-hidden="true"></span>` : ""}${esc(f.name)}</div><p><b class="lore-k">Họ là ai?</b> ${md(f.who)}</p><p><b class="lore-k">Vì sao xuất hiện ở phần 2?</b> ${md(f.why)}</p></div>`; }).join("")}</div>`;
    if (g.modesExplanation) h += `<h4>${esc(g.modesTitle)}</h4><p>${md(g.modesExplanation)}</p>`;
    return h + srcs(g.sourceIds) + "</section>";
  }
  // Người dùng muốn bỏ các dòng "Đối chiếu" dưới từng mục, chỉ giữ một dòng nguồn ngắn ở chân trang.
  const SHOW_SRC = false;
  function srcs(ids) {
    const list = (ids || []).map((id) => D.sources[id]).filter(Boolean);
    if (!SHOW_SRC || !list.length) return "";
    return `<p class="lore-src"><span>Đối chiếu</span>${list.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join("")}</p>`;
  }

  // Khuôn mới: mỗi "section" là một giai đoạn (period) gồm nhiều sự kiện (events)
  function era(s) {
    let h = `<section class="lore-ch lore-era" id="${esc(s.id)}"><h3 class="lore-era-h">${esc(s.period)}</h3>`;
    const fig = ERA_IMG[s.id];
    if (fig) h += `<figure class="lore-fig"><img src="${fig[0]}" alt="${esc(fig[1])}" loading="lazy" width="${fig[2]}" height="${fig[3]}" style="aspect-ratio:${fig[2]}/${fig[3]}"></figure>`;
    h += `<ol class="lore-time lore-ev">${s.events.map((e) => { const x = e[mode] || {}; return `<li id="${esc(e.id)}"><span class="lore-when">${esc(e.date)}</span><h4>${esc(x.title)}</h4>${EV_IMG[e.id] ? `<figure class="lore-fig lore-evfig${EV_IMG[e.id][3] > EV_IMG[e.id][2] * 1.1 ? " tall" : EV_IMG[e.id][3] > EV_IMG[e.id][2] * 0.7 ? " sq" : ""}"><img src="assets/lore/ev/${EV_IMG[e.id][0]}.webp" alt="${esc(EV_IMG[e.id][1])}" loading="lazy" width="${EV_IMG[e.id][2]}" height="${EV_IMG[e.id][3]}" style="aspect-ratio:${EV_IMG[e.id][2]}/${EV_IMG[e.id][3]}"></figure>` : ""}${x.highlight ? `<p class="lore-hl">${md(x.highlight)}</p>` : ""}${paras(x.paragraphs)}${srcs(e.sourceIds)}</li>`; }).join("")}</ol>`;
    return h + "</section>";
  }

  function section(s) {
    if (s.events) return era(s);
    const m = s[mode] || {};
    const truth = mode === "intercepted";
    let h = `<section class="lore-ch${s === D.prologue ? " lore-pro" : ""}" id="${esc(s.id)}"><div class="lore-n">${esc(s.label)}</div><h3>${esc(m.title)}</h3>`;
    if (s.id === "nam-2184-tong-dong-vien") h += `<figure class="lore-fig"><img src="${IMG.desert}" alt="Helldiver cắm cờ Siêu Trái Đất trên xác Terminid" loading="lazy" width="1400" height="700"></figure>`;
    h += paras(m.paragraphs);
    const entries = s.entries || [];
    if (s.id === "lore-ba-phe") {
      h += `<div class="lore-facs">${entries.map((e) => { const x = e[mode] || {}; return `<div class="lore-fac" style="--fc:var(--${FC[e.id] || "accent"})"><div class="lore-fac-h"><span class="ico" style="--ico:url(&quot;icons/${ICON[e.id] || "helldiver"}.svg&quot;)" aria-hidden="true"></span>${esc(e.label)}</div><b class="lore-fac-t">${esc(x.title)}</b>${paras(x.paragraphs)}${srcs(e.sourceIds)}</div>`; }).join("")}</div>`;
    } else if (s.id === "lore-tu-dien") {
      h += `<dl class="lore-dict">${entries.map((e) => `<div><dt>${esc(e.label)}</dt><dd>${esc(e[mode])}</dd></div>`).join("")}</dl>`;
    } else if (entries.length) {
      h += `<ol class="lore-time">${entries.map((e) => { const x = e[mode] || {}; return `<li><span class="lore-when">${esc(e.label)}</span><b>${esc(x.title)}</b>${paras(x.paragraphs)}${srcs(e.sourceIds)}</li>`; }).join("")}</ol>`;
    }
    if (s.readerNote) h += `<aside class="lore-note"><span>${esc(s.readerNote.title || "Giải thích cho người mới")}</span>${paras(s.readerNote.paragraphs)}</aside>`;
    else if (!truth && m.rookieNote) h += `<aside class="lore-note"><span>Giải thích cho tân binh</span>${md(m.rookieNote)}</aside>`;
    h += srcs(s.sourceIds);
    return h + "</section>";
  }

  const all = () => (D.prologue ? [D.prologue] : []).concat(D.sections || []);

  function render() {
    const M = D.modes[mode];
    const truth = mode === "intercepted";
    const hero = `<div class="lore-hero" style="--img:url('/${truth ? IMG.intercepted : IMG.official}')"><div class="lore-hero-txt">
      <div class="lore-kicker">${esc(M.eyebrow)}</div>
      <h2>${heroTitle(M.title)}${truth ? '<span class="lore-cursor">█</span>' : ""}</h2>
      <p class="lore-sub">${esc(M.intro)}</p>
      <p class="lore-date">Cập nhật đến ${esc(D.inUniverseDate)}</p>
    </div></div>`;
    const toc = `<nav class="lore-toc" aria-label="Mục lục">${D.readerGuide ? `<button type="button" data-go="lore-nhap-mon"><span>Nhập môn</span>${esc(D.readerGuide.title)}</button>` : ""}${all().map((s) => `<button type="button" data-go="${esc(s.id)}"><span>${esc(s.events ? s.events[0].date : s.label)}</span>${esc(s.events ? s.period : (s[mode] || {}).title)}</button>`).join("")}</nav>`;
    const toggle = truth
      ? `<div class="lore-end"><button type="button" class="lore-back">${esc(M.toggleLabel)}</button>${M.toggleHint ? `<p>${esc(M.toggleHint)}</p>` : ""}</div>`
      : `<div class="lore-end"><button type="button" class="lore-forbid"><span class="lore-forbid-btn" aria-hidden="true"></span><span class="lore-forbid-txt"><b>${esc(M.toggleLabel)}</b>${M.toggleHint ? `<small>${esc(M.toggleHint)}</small>` : ""}</span></button></div>`;
    const foot = `<p class="lore-foot">Nguồn: <a href="https://helldivers.wiki.gg/" target="_blank" rel="noopener">Helldivers Wiki</a> và <a href="https://blog.playstation.com/tag/helldivers-2/" target="_blank" rel="noopener">PlayStation Blog</a>. Ảnh và phông chữ Automaton (Bot Speak): Helldivers 2 © Arrowhead Game Studios / Sony Interactive Entertainment, dùng cho mục đích fan, phi thương mại.</p>`;
    box.innerHTML = hero + `<div class="lore-main">${toc}<div class="lore-chs">${D.readerGuide ? guide(D.readerGuide) : ""}${all().map(section).join("")}${toggle}${foot}</div></div>`;
  }

  function setMode(m) {
    mode = m;
    view.classList.toggle("truth", m === "intercepted");
    document.body.classList.toggle("lore-red", m === "intercepted");
    if (D) render();
    if (m === "intercepted") watchStart(); else watchStop();
  }

  // Đọc bản bot quá lâu: cảnh báo, rồi Truth Enforcer "xử lý" người đọc và đưa về bản Bộ Chân Lý.
  // Chỉ đếm khi đang mở tab này và trang đang hiện trên màn hình.
  const WARN_AT = 90, CATCH_AT = 120;
  let watchT = null, readSec = 0, warnEl = null;
  function watchStop() { clearInterval(watchT); watchT = null; readSec = 0; warnEl?.remove(); warnEl = null; }
  function watchStart() {
    watchStop();
    watchT = setInterval(() => {
      if (document.hidden || busy || mode !== "intercepted") return;
      readSec++;
      if (readSec >= WARN_AT && !warnEl) {
        warnEl = document.createElement("div");
        warnEl.className = "lore-warn";
        warnEl.setAttribute("role", "alert");
        document.body.append(warnEl);
      }
      if (warnEl) warnEl.innerHTML = `<b>⚠ CẢNH BÁO</b> Truth Enforcer đang dò theo tín hiệu này. Bị định vị sau <span>${Math.max(0, CATCH_AT - readSec)}</span> giây.<button type="button">Ngắt kết nối</button>`;
      if (readSec >= CATCH_AT) caught();
    }, 1000);
  }
  document.addEventListener("click", (e) => { if (e.target.closest(".lore-warn button")) glitchTo("official"); });

  function caught() {
    watchStop();
    busy = true;
    const fx = document.createElement("div");
    fx.className = "lore-death";
    fx.setAttribute("role", "alert");
    fx.innerHTML = `<div class="ld-stage ld-found"><div class="ld-stamp">BỘ CHÂN LÝ</div><div class="ld-big">TRUTH ENFORCER<br>ĐÃ PHÁT HIỆN BẠN</div><div class="ld-sub">Tiếp xúc trái phép với tài liệu chưa được phê duyệt. Giữ nguyên vị trí.</div></div>
      <div class="ld-stage ld-dead"><div class="ld-big">BẠN ĐÃ TỬ VONG</div><div class="ld-sub">Nguyên nhân: được Truth Enforcer đưa đi chăm sóc đặc biệt.</div><div class="ld-sub ld-re">Công dân mới đang đăng nhập vào hệ thống…</div><div class="lg-bar"><i></i></div></div>`;
    document.body.append(fx);
    const quick = REDUCED.matches;
    setTimeout(() => fx.classList.add("dead"), quick ? 1800 : 2600);
    setTimeout(() => { setMode("official"); window.scrollTo({ top: 0 }); }, quick ? 3600 : 5200);
    setTimeout(() => fx.classList.add("out"), quick ? 3800 : 5400);
    setTimeout(() => {
      fx.remove(); busy = false;
      const t = document.createElement("div");
      t.className = "lore-toast";
      t.textContent = "Chào mừng trở lại, công dân. Bạn chưa thấy gì cả.";
      document.body.append(t);
      setTimeout(() => t.classList.add("out"), 3500);
      setTimeout(() => t.remove(), 4200);
    }, quick ? 4200 : 6000);
  }

  // Chữ "giải mã" dần: ký tự chưa chốt hiện ngẫu nhiên bằng chữ Automaton, chốt dần từ trái sang phải
  const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function decode(el, text, dur, done) {
    const chars = [...text];
    const at = chars.map((c, i) => (c === " " ? 0 : dur * (0.15 + 0.65 * i / chars.length + Math.random() * 0.2)));
    const t0 = performance.now();
    const tick = () => {
      const t = performance.now() - t0;
      el.innerHTML = chars.map((c, i) => (t >= at[i] ? esc(c) : `<span class="u">${POOL[(Math.random() * POOL.length) | 0]}</span>`)).join("");
      if (t < dur * 1.05) setTimeout(tick, 45); else { el.textContent = text; done && done(); }
    };
    tick();
  }

  function glitchTo(m) {
    if (busy) return;
    const t = m === "intercepted";
    if (REDUCED.matches) { setMode(m); window.scrollTo({ top: 0 }); return; }
    busy = true;
    const fx = document.createElement("div");
    fx.className = "lore-glitch" + (t ? "" : " back");
    fx.setAttribute("role", "status");
    fx.innerHTML = `<div class="lg-box"><div class="lg-kicker">${t ? "KÊNH 0xC4 · TÍN HIỆU LẠ" : "BỘ CHÂN LÝ · KẾT NỐI LẠI"}</div>`
      + (t ? `<div class="lg-bot" aria-hidden="true"></div>` : "")
      + `<div class="lg-vi"></div><div class="lg-sub">${t ? "TÍN HIỆU BỊ CHIẾM QUYỀN · ĐANG GIẢI MÃ…" : "BỘ CHÂN LÝ CẢM ƠN SỰ HỢP TÁC CỦA BẠN"}</div><div class="lg-bar"><i></i></div></div>`;
    document.body.append(fx);
    const vi = fx.querySelector(".lg-vi"), sub = fx.querySelector(".lg-sub");
    if (t) {
      view.classList.add("glitching");
      setTimeout(() => decode(fx.querySelector(".lg-bot"), "UNAUTHORIZED ACCESS DETECTED", 800, () => { vi.textContent = "⚠ PHÁT HIỆN TRUY CẬP TRÁI PHÉP"; vi.classList.add("on"); sub.classList.add("on"); }), 160);
    } else {
      vi.classList.add("on");
      setTimeout(() => decode(vi, "ĐANG KHÔI PHỤC SỰ THẬT CHÍNH THỨC", 650, () => sub.classList.add("on")), 120);
    }
    const sw = t ? 1150 : 850, out = t ? 1750 : 1250;
    setTimeout(() => { view.classList.remove("glitching"); setMode(m); window.scrollTo({ top: 0 }); }, sw);
    setTimeout(() => fx.classList.add("out"), out);
    setTimeout(() => { fx.remove(); busy = false; }, out + 650);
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
    if (here) { load(); document.fonts?.load('20px "BotSpeak"').catch(() => {}); if (!wasHere) setMode("official"); }
    if (!here && mode !== "official") { mode = "official"; view.classList.remove("truth"); document.body.classList.remove("lore-red"); watchStop(); }
    wasHere = here;
  }
  window.addEventListener("hashchange", onRoute);
  onRoute();
})();
