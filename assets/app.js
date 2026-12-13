/* Helldivers 2 Vietnam — trang fan, không chính thức.
 * Số liệu: lấy trực tiếp từ API cộng đồng mỗi phút.
 * Chữ tiếng Việt: đọc từ data/translations.json (được cập nhật định kỳ). */
(() => {
  "use strict";

  const API = "https://api.helldivers2.dev/api/v1";
  const API_HEADERS = { "X-Super-Client": "helldivers2-vietnam", "X-Super-Contact": "helldivers2-vietnam" };
  const FAST_MS = 60 * 1000;
  const SLOW_EVERY = 5;            // mỗi 5 lượt nhanh thì tải thêm bản tin, chiến tranh, bản dịch
  const NEWS_PAGE = 8;
  const CACHE_KEY = "hd2vn.cache.v1";
  const SAMPLE_KEY = "hd2vn.samples.v1";

  const FACTIONS = ["Terminids", "Automaton", "Illuminate"];
  const FACTION_VI = { Humans: "Siêu Trái Đất", Terminids: "Terminid", Automaton: "Automaton", Illuminate: "Illuminate" };
  const RACE_BY_ID = { 1: "Humans", 2: "Terminids", 3: "Automaton", 4: "Illuminate" };
  const MO_TITLE_VI = { "MAJOR ORDER": "Mệnh Lệnh Tối Cao", "PERSONAL ORDER": "Mệnh Lệnh Cá Nhân" };
  const REWARD_VI = { 1: "Huân Chương" };

  const HAZARDS = {
    "meteor storms": ["☄️", "Mưa thiên thạch"],
    "ion storms": ["⚡", "Bão ion"],
    "electromagnetic storms": ["⚡", "Bão điện từ"],
    "fire tornadoes": ["🌪️", "Lốc xoáy lửa"],
    "blizzards": ["❄️", "Bão tuyết"],
    "sandstorms": ["🌬️", "Bão cát"],
    "sand storms": ["🌬️", "Bão cát"],
    "acid storms": ["🧪", "Mưa axit"],
    "volcanic activity": ["🌋", "Núi lửa hoạt động"],
    "intense heat": ["🔥", "Nóng gay gắt"],
    "extreme cold": ["🧊", "Lạnh cực độ"],
    "rainstorms": ["🌧️", "Mưa bão"],
    "tremors": ["〰️", "Địa chấn"],
    "thick fog": ["🌫️", "Sương mù dày"],
    "spore clouds": ["🍄", "Mây bào tử"],
  };

  const BIOMES = [
    [/hive|colony/i, ["#3b2a12", "#7d5a20"], ["#5a3d12", "#2a1c08"], "Thế giới tổ bọ"],
    [/swamp|bog|marsh/i, ["#46523f", "#8d9a76"], ["#2f3a2a", "#1c241a"], "Đầm lầy"],
    [/jungle|forest|rainforest/i, ["#2c4a3a", "#7aa07a"], ["#1f3a24", "#11220f"], "Rừng rậm"],
    [/desert|dune|mesa|canyon|sand/i, ["#9a6a3a", "#e0b070"], ["#7a4a22", "#4a2a12"], "Sa mạc · hẻm núi"],
    [/tundra|winter|ice|glacier|snow|frozen|arctic/i, ["#7e98ae", "#dbe8f2"], ["#9fb4c4", "#6a8296"], "Băng giá"],
    [/volcan|scorch|magma|lava|ash/i, ["#3a1410", "#d2541f"], ["#2a0d0a", "#140605"], "Núi lửa"],
    [/crimson|ionic|blood/i, ["#40121c", "#b0404e"], ["#2e0b12", "#18050a"], "Thảm tảo đỏ"],
    [/moon|rock|wasteland|dead|barren|crater/i, ["#4a4c52", "#9a9ca2"], ["#3a3b40", "#222326"], "Đá cằn"],
    [/plain|highland|moor|grass|steppe/i, ["#4f5d48", "#b4b88e"], ["#3c4a30", "#222c1a"], "Đồng bằng"],
    [/black hole|fracture|void|haunt/i, ["#141022", "#4a2a6a"], ["#1a1430", "#0a0814"], "Dị thường"],
  ];
  // Ảnh phong cảnh theo kiểu môi trường (assets/biomes/<slug>.jpg). Kiểu chưa có ảnh thì dùng hình vẽ ở trên.
  const BIOME_PHOTOS = new Set(["acidic-badlands", "basic-swamp", "boneyard", "deadlands", "desert-cliffs", "desert-dunes",
    "ethereal-jungle", "haunted-swamp", "hive-world", "icy-glaciers", "ionic-crimson", "ionic-jungle", "moon", "plains",
    "rocky-canyons", "scorched-moor", "supercolony", "tundra", "volcanic-jungle",
    "deciduous-forest", "autumn-forest", "desert-oasis", "void-forest"]);

  const EMBLEM = {
    Humans: '<svg class="emblem" viewBox="0 0 40 40"><path d="M20 2 36 11v18L20 38 4 29V11z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M20 9l3.2 7.6 8.1.6-6.2 5.3 1.9 8L20 26.2l-7 4.3 1.9-8-6.2-5.3 8.1-.6z" fill="currentColor"/></svg>',
    Terminids: '<svg class="emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><ellipse cx="20" cy="22" rx="7" ry="10" fill="currentColor"/><circle cx="20" cy="9" r="4" fill="currentColor"/><path d="M13 16 4 10M13 22H3M13 28l-8 7M27 16l9-6M27 22h10M27 28l8 7M17 6l-4-4M23 6l4-4"/></svg>',
    Automaton: '<svg class="emblem" viewBox="0 0 40 40"><path d="M8 6h24l5 10-5 18H8L3 16z" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="10" y="15" width="20" height="5" fill="currentColor"/><path d="M14 26h12M16 30h8" stroke="currentColor" stroke-width="2.5"/></svg>',
    Illuminate: '<svg class="emblem" viewBox="0 0 40 40"><path d="M20 3 37 35H3z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="20" cy="24" rx="8" ry="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="24" r="2.6" fill="currentColor"/></svg>',
  };
  const MO_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 16c0-5 3.6-8 8-8s8 3 8 8c0 3-1.4 5-3 6v4h-10v-4c-1.6-1-3-3-3-6z" fill="currentColor"/><circle cx="16.5" cy="17" r="2" fill="#16263a"/><circle cx="23.5" cy="17" r="2" fill="#16263a"/><path d="M15 29h10v3H15z" fill="currentColor"/></svg>';

  const state = {
    assignments: null, dispatches: null, campaigns: null, war: null,
    planets: new Map(), tr: { entries: {} },
    shownNews: NEWS_PAGE, factionFilter: "all", hideIdle: true,
    showOriginal: new Set(), lastOk: null, stale: false,
    samples: loadJSON(SAMPLE_KEY) || {},
  };

  const $ = (s) => document.querySelector(s);
  const nf = new Intl.NumberFormat("vi-VN");
  const nf2 = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nf3 = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const fmt = (n) => nf.format(Math.round(n || 0));
  const pct2 = (n) => nf2.format(n) + "%";
  const nf1 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
  // Số lớn đọc cho dễ: 2,1 nghìn tỷ · 241,4 tỷ · 9,4 tỷ · 107,6 triệu
  const big = (n) => n >= 1e12 ? nf1.format(n / 1e12) + " nghìn tỷ" : n >= 1e9 ? nf1.format(n / 1e9) + " tỷ" : n >= 1e6 ? nf1.format(n / 1e6) + " triệu" : fmt(n);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function loadJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* đầy bộ nhớ: bỏ qua */ } }

  // ---------- Network ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // API giới hạn 5 lượt / 10 giây: cho gọi dồn tối đa 5 lượt, lượt thứ 6 mới phải chờ.
  const calls = [];
  async function api(path, tries = 2) {
    for (;;) {
      const now = Date.now();
      while (calls.length && now - calls[0] > 10500) calls.shift();
      if (calls.length < 5) break;
      await sleep(10500 - (now - calls[0]) + 50);
    }
    calls.push(Date.now());
    const res = await fetch(API + path, { headers: API_HEADERS });
    if ((res.status === 429 || res.status >= 500) && tries > 0) {
      await sleep((Number(res.headers.get("Retry-After")) || 8) * 1000);
      return api(path, tries - 1);
    }
    if (!res.ok) throw new Error("HTTP " + res.status + " (" + path + ")");
    return res.json();
  }

  async function loadTranslations() {
    try {
      const res = await fetch("data/translations.json?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) state.tr = await res.json();
    } catch { /* giữ bản cũ */ }
    if (!state.tr.entries) state.tr.entries = {};
  }
  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
  function textFor(key, en) {
    const t = state.tr.entries[key];
    const vi = t && t.vi && norm(t.en) === norm(en) ? t.vi : null;
    const showEn = !vi || state.showOriginal.has(key);
    return { text: showEn ? en : vi, hasVi: !!vi, showEn };
  }
  function langRow(key, hasVi, showEn) {
    const row = el("div", "lang-row");
    if (hasVi) {
      row.append(el("span", "badge", showEn ? "Bản gốc tiếng Anh" : "Tiếng Việt"));
      const b = el("button", "linkbtn", showEn ? "Xem bản dịch" : "Xem bản gốc");
      b.onclick = () => { state.showOriginal.has(key) ? state.showOriginal.delete(key) : state.showOriginal.add(key); renderAll(); };
      row.append(b);
    } else {
      row.append(el("span", "badge pending", "Đang chờ dịch · hiện bản gốc"));
    }
    return row;
  }

  // ---------- Message parsing ----------
  function stripTags(s) { return String(s || "").replace(/<[^>]*>/g, ""); }
  function splitMessage(text) {
    const paras = String(text || "").replace(/\r/g, "").split(/\n\s*\n/).filter((p) => p.trim());
    let title = null;
    if (paras.length) {
      const m = paras[0].trim().match(/^<i=\d>([\s\S]*?)<\/i>\s*$/);
      if (m) { title = m[1].trim(); paras.shift(); }
    }
    return { title, paras };
  }
  function renderParas(paras) {
    const box = el("div", "msg");
    for (const para of paras) {
      const p = el("p");
      const re = /<i=(\d)>([\s\S]*?)<\/i>/g;
      let last = 0, m;
      const pushText = (s) => stripTags(s).split("\n").forEach((ln, i) => { if (i) p.append(el("br")); if (ln) p.append(document.createTextNode(ln)); });
      while ((m = re.exec(para))) {
        pushText(para.slice(last, m.index));
        p.append(el("span", "h" + m[1], stripTags(m[2])));
        last = re.lastIndex;
      }
      pushText(para.slice(last));
      box.append(p);
    }
    return box;
  }
  function newsKind(en) {
    const t = stripTags(en).toUpperCase();
    if (/ADVISORY/.test(t)) return ["n-advisory", "Khuyến cáo"];
    if (/MAJOR ORDER (FAILED|LOST)|FAILED|DEFEAT/.test(t.slice(0, 80))) return ["n-failed", "Thất bại"];
    if (/MAJOR ORDER (WON|COMPLETE)|VICTORY|WON/.test(t.slice(0, 80))) return ["n-won", "Chiến thắng"];
    if (/NEW MAJOR ORDER|MAJOR ORDER/.test(t.slice(0, 80))) return ["n-new", "Lệnh mới"];
    return ["n-info", "Bản tin"];
  }

  // ---------- Time ----------
  function countdownText(ms) {
    if (ms <= 0) return "Hết giờ";
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    const pad = (x) => String(x).padStart(2, "0");
    return (d ? d + "n " : "") + pad(h) + ":" + pad(m) + ":" + pad(sec);
  }
  function shortDur(hours) {
    if (!isFinite(hours) || hours < 0) return "—";
    if (hours >= 24 * 60) return "rất lâu";
    const h = Math.floor(hours), m = Math.floor((hours - h) * 60);
    return h >= 24 ? Math.floor(h / 24) + "n " + (h % 24) + "g" : h + "g " + m + "p";
  }
  function ago(iso) {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return "vừa xong";
    if (m < 60) return m + " phút trước";
    const h = Math.round(m / 60);
    if (h < 48) return h + " giờ trước";
    return Math.round(h / 24) + " ngày trước";
  }
  function sest(d) {
    // Giờ chuẩn Siêu Trái Đất (SEST): UTC+1, năm cộng thêm 160 so với đời thực.
    const t = new Date(d.getTime() + 3600 * 1000);
    const p = (x) => String(x).padStart(2, "0");
    return p(t.getUTCHours()) + ":" + p(t.getUTCMinutes()) + ":" + p(t.getUTCSeconds()) + " · " + p(t.getUTCDate()) + "/" + p(t.getUTCMonth() + 1) + "/" + (t.getUTCFullYear() + 160);
  }
  function sestDate(iso) { const s = sest(new Date(iso)); return "SEST " + s.slice(0, 5) + " · " + s.split(" · ")[1]; }

  // ---------- Planet maths ----------
  function planetInfo(p) {
    if (!p) return null;
    const players = p.statistics?.playerCount || 0;
    if (p.event) {
      const e = p.event;
      return { kind: "defense", pct: clamp((1 - e.health / e.maxHealth) * 100), enemy: e.faction, end: e.endTime, start: e.startTime, players, sampleId: "e" + e.id };
    }
    if (p.currentOwner !== "Humans") {
      return { kind: "liberation", pct: clamp((1 - p.health / p.maxHealth) * 100), enemy: p.currentOwner, players, regen: (p.regenPerSecond * 3600 / p.maxHealth) * 100, sampleId: "l" };
    }
    return { kind: "safe", pct: 100, enemy: null, players };
  }
  const clamp = (x) => Math.max(0, Math.min(100, x));

  function recordSamples() {
    const now = Date.now();
    const keep = now - 3 * 3600 * 1000;
    const live = new Set();
    state.planets.forEach((p) => {
      const info = planetInfo(p);
      if (!info || info.kind === "safe") return;
      const key = p.index + ":" + info.sampleId;
      live.add(key);
      const arr = (state.samples[key] ||= []);
      const last = arr[arr.length - 1];
      if (!last || now - last[0] > 20000) arr.push([now, +info.pct.toFixed(4)]);
      while (arr.length && arr[0][0] < keep) arr.shift();
      if (arr.length > 200) arr.splice(0, arr.length - 200);
    });
    for (const k of Object.keys(state.samples)) if (!live.has(k)) delete state.samples[k];
    saveJSON(SAMPLE_KEY, state.samples);
  }
  // %/giờ, hoặc null nếu chưa đủ dữ liệu
  function rateFor(p) {
    const info = planetInfo(p);
    if (!info || info.kind === "safe") return null;
    const arr = state.samples[p.index + ":" + info.sampleId];
    if (!arr || arr.length < 2) return null;
    const last = arr[arr.length - 1];
    let first = arr[0];
    for (const s of arr) { if (last[0] - s[0] <= 60 * 60 * 1000) { first = s; break; } }
    const dtH = (last[0] - first[0]) / 3600000;
    if (dtH < 2 / 60) return null;
    return (last[1] - first[1]) / dtH;
  }
  function outlook(p) {
    const info = planetInfo(p);
    const rate = rateFor(p);
    const out = { info, rate, eta: null, winning: null, need: null };
    if (!info || info.kind === "safe") return out;
    if (rate != null && rate > 0) out.eta = (100 - info.pct) / rate;
    if (info.kind === "defense") {
      const hoursLeft = (new Date(info.end) - Date.now()) / 3600000;
      out.need = hoursLeft > 0 ? (100 - info.pct) / hoursLeft : Infinity;
      if (rate != null) out.winning = rate >= out.need;
    } else if (rate != null) {
      out.winning = rate > 0;
    }
    return out;
  }
  function totalPlayers() {
    let t = 0; state.planets.forEach((p) => { t += p.statistics?.playerCount || 0; });
    return t || state.war?.statistics?.playerCount || 0;
  }

  // ---------- Planet card ----------
  function biomeStyle(p) {
    const name = p.biome?.name || "";
    const b = BIOMES.find(([re]) => re.test(name));
    const [sky, ground, label] = b ? [b[1], b[2], b[3]] : [["#2a3440", "#6a7a8a"], ["#26303a", "#141a20"], "Không rõ"];
    const slug = name.toLowerCase().trim().replace(/\s+/g, "-");
    const photo = BIOME_PHOTOS.has(slug) ? `assets/biomes/${slug}.jpg` : null;
    return { css: `--sky:linear-gradient(180deg,${sky[0]},${sky[1]});--ground:${ground[0]};--ground2:${ground[1]}`, label: name ? name : label, photo };
  }
  function hazardChips(p) {
    const wrap = el("div", "hazards");
    for (const h of p.hazards || []) {
      if (!h.name || h.name === "None") continue;
      const m = HAZARDS[h.name.toLowerCase()];
      const chip = el("span", "hz");
      chip.title = h.description || "";
      const i = el("i", null, m ? m[0] : "⚠️");
      chip.append(i, document.createTextNode(m ? m[1] : h.name));
      wrap.append(chip);
    }
    return wrap;
  }

  function planetCard(p) {
    const o = outlook(p);
    const info = o.info;
    const faction = info.kind === "safe" ? "Humans" : info.enemy;
    const card = el("article", "pcard f-" + faction + (info.kind === "defense" ? " defense" : ""));

    // Dải trên: loại chiến dịch + dự báo
    const top = el("div", "pc-top");
    const kind = el("span", "kind", info.kind === "defense" ? "🛡 Phòng thủ" : info.kind === "liberation" ? "⌖ Giải phóng" : "✓ An toàn");
    const vic = el("span", "vic");
    if (info.kind !== "safe") {
      const late = info.kind === "defense" && o.eta != null && o.eta > (new Date(info.end) - Date.now()) / 3600000;
      const lab = el("span"); lab.append("Dự kiến xong: ", el("b", null, late ? "không kịp" : o.eta != null ? shortDur(o.eta) : "—"));
      vic.append(lab);
    }
    if (info.kind === "defense") {
      const t = el("span", "timer"); t.dataset.until = info.end; t.dataset.short = "1";
      vic.append(t);
    }
    top.append(kind, vic);

    // Tên + biểu tượng phe
    const head = el("div", "pc-head");
    const emb = document.createElement("span"); emb.innerHTML = EMBLEM[faction] || ""; // SVG nội bộ, không chứa dữ liệu ngoài
    const names = el("div");
    names.append(el("div", "pc-name", p.name), el("div", "pc-sector", "Khu vực " + (p.sector || "?")));
    head.append(emb.firstChild || el("span"), names);

    // Cảnh môi trường
    const b = biomeStyle(p);
    const scene = el("div", "scene");
    scene.style.cssText = b.css;
    if (b.photo) { scene.classList.add("photo"); scene.style.backgroundImage = `url("${b.photo}")`; }
    scene.append(el("div", "fog"), el("span", "biome", b.label));
    if (info.kind === "defense") scene.append(el("span", "alert", "★ Địch đang đổ bộ ★"));
    scene.append(hazardChips(p));

    // Thanh tiến độ
    const barWrap = el("div", "pc-bar");
    barWrap.append(progressBar(info));

    // Dòng % + tốc độ
    const line = el("div", "pc-line");
    line.append(el("span", null, pct2(info.pct) + (info.kind === "defense" ? " đã bảo vệ" : info.kind === "liberation" ? " đã giải phóng" : "")));
    line.append(rateEl(o));

    // Chân thẻ
    const foot = el("div", "pc-foot");
    const total = totalPlayers();
    const pl = el("span", "players"); pl.append("👥 " + fmt(info.players));
    if (total) pl.append(el("span", "k", "(" + nf2.format(info.players / total * 100) + "%)"));
    foot.append(pl);
    if (info.kind === "liberation") {
      const r = el("span", "regen"); r.append(el("span", "k", "Địch hồi phục"), document.createTextNode(nf2.format(info.regen) + "%/g"));
      r.title = "Tốc độ phe địch hồi phục mỗi giờ. Phải giải phóng nhanh hơn con số này mới tiến được.";
      foot.append(r);
    }
    if (info.kind === "defense") {
      const r = el("span"); r.append(el("span", "k", "Cần đạt"), document.createTextNode(isFinite(o.need) ? nf3.format(o.need) + "%/g" : "—"));
      r.title = "Tốc độ tối thiểu để bảo vệ kịp trước khi hết giờ.";
      foot.append(r);
    }

    card.append(top, head, scene, barWrap, line, foot);
    return card;
  }

  function progressBar(info, cls = "") {
    const bar = el("div", "bar " + cls + (info.kind === "defense" ? " def" : ""));
    const fill = el("div", "bar-fill"); fill.style.width = info.pct.toFixed(3) + "%";
    bar.append(fill);
    if (info.kind === "defense" && info.start && info.end) {
      const s = new Date(info.start).getTime(), e = new Date(info.end).getTime();
      const t = el("div", "bar-time"); t.style.left = clamp((Date.now() - s) / (e - s) * 100) + "%";
      t.title = "Vạch vàng: thời gian đã trôi qua";
      bar.append(t);
    }
    return bar;
  }
  function rateEl(o) {
    if (o.info.kind === "safe") return el("span");
    if (o.rate == null) return el("span", "rate wait", "đang đo tốc độ…");
    const up = o.rate > 0;
    const r = el("span", "rate " + (o.info.kind === "defense" ? (o.winning ? "up" : "down") : up ? "up" : "down"));
    r.textContent = (up ? "▲ " : "▼ ") + nf3.format(Math.abs(o.rate)) + "%/giờ";
    if (o.info.kind === "defense") r.textContent += o.winning ? " · Đang thắng" : " · Đang thua";
    return r;
  }

  // ---------- Major Order ----------
  function describeTask(task, progress) {
    const v = {};
    (task.valueTypes || []).forEach((t, i) => { v[t] = task.values[i]; });
    const goal = v[3] || 0;
    const planet = v[12] ? state.planets.get(v[12]) : null;
    const race = RACE_BY_ID[v[1]];
    const enemy = race && race !== "Humans" ? FACTION_VI[race] : "kẻ địch";
    const d = { parts: [], done: false, planet, goal: null };
    const P = (s) => ({ pl: s });
    const pn = planet ? planet.name : null;
    switch (task.type) {
      case 11: d.parts = ["Giải phóng ", P(pn || "hành tinh")]; d.done = progress >= 1; break;
      case 13: d.parts = ["Giữ vững ", P(pn || "hành tinh")]; d.done = progress >= 1; break;
      case 12:
        d.parts = planet ? ["Bảo vệ ", P(pn)] : ["Bảo vệ " + fmt(goal) + " hành tinh khỏi " + enemy];
        if (!planet && goal) d.goal = [progress, goal];
        d.done = goal ? progress >= goal : progress >= 1; break;
      case 3: d.parts = ["Tiêu diệt " + fmt(goal) + " " + enemy]; d.goal = [progress, goal]; d.done = progress >= goal; break;
      case 2: d.parts = ["Thu thập " + fmt(goal) + " mẫu vật", ...(pn ? [" trên ", P(pn)] : [])]; d.goal = [progress, goal]; d.done = progress >= goal; break;
      case 4: d.parts = ["Hoàn thành " + fmt(goal) + " mục tiêu", ...(pn ? [" trên ", P(pn)] : [])]; d.goal = [progress, goal]; d.done = progress >= goal; break;
      case 7: d.parts = ["Rút quân thành công " + fmt(goal) + " lần" + (race ? " ở chiến trường " + enemy : "")]; d.goal = [progress, goal]; d.done = progress >= goal; break;
      case 9: d.parts = ["Hoàn thành " + fmt(goal) + " chiến dịch" + (race ? " chống " + enemy : "")]; d.goal = [progress, goal]; d.done = progress >= goal; break;
      case 15: d.parts = ["Giải phóng nhiều hành tinh hơn số bị mất"]; d.done = progress > 0; break;
      default:
        d.parts = ["Mục tiêu đặc biệt", ...(pn ? [": ", P(pn)] : []), goal ? " (" + fmt(goal) + ")" : ""];
        if (goal > 1) d.goal = [progress, goal];
        d.done = goal ? progress >= goal : progress >= 1;
    }
    return d;
  }

  function renderMO() {
    const box = $("#mo-list");
    box.replaceChildren();
    const list = state.assignments;
    if (!list) { box.append(el("div", "skeleton")); return; }
    if (!list.length) {
      const c = el("div", "mo"); c.append(el("div", "empty", "Hiện chưa có Mệnh Lệnh Tối Cao. Các Helldiver hãy chờ lệnh mới từ Bộ Tư Lệnh Tối Cao."));
      box.append(c); return;
    }
    for (const a of list) {
      const card = el("article", "mo");
      const head = el("div", "mo-head");
      const h = el("h2", "mo-title");
      const t = (a.title || "MAJOR ORDER").trim().toUpperCase();
      h.innerHTML = MO_ICON;
      h.append(el("span", null, MO_TITLE_VI[t] || textFor("mo:" + a.id + ":title", a.title).text));
      const cd = el("div", "countdown");
      const v = el("span", "value"); v.dataset.until = a.expiration;
      cd.append(el("span", "label", "Còn lại"), v);
      head.append(h, cd);

      const body = el("div", "mo-body");
      for (const field of ["briefing", "description"]) {
        if (!a[field]) continue;
        const key = "mo:" + a.id + ":" + field;
        const tx = textFor(key, a[field]);
        body.append(el("p", "briefing", stripTags(tx.text)), langRow(key, tx.hasVi, tx.showEn));
      }

      body.append(el("div", "sub-title", "★ Các mục tiêu"));
      const tasks = el("div", "tasks");
      (a.tasks || []).forEach((task, i) => {
        const d = describeTask(task, (a.progress || [])[i] || 0);
        const tEl = el("div", "task" + (d.done ? " done" : ""));
        tEl.append(el("div", "task-label", "Mục tiêu #" + (i + 1)));
        const main = el("div", "task-main");
        const hd = el("div", "task-head");
        const txt = el("span", "task-text");
        d.parts.forEach((p) => txt.append(typeof p === "string" ? document.createTextNode(p) : el("span", "pl", p.pl)));
        hd.append(el("span", "task-check", d.done ? "✓" : ""), txt);
        main.append(hd);
        if (d.planet) {
          const o = outlook(d.planet);
          if (o.info.kind !== "safe") {
            const mini = el("div", "mini-planet f-" + o.info.enemy);
            mini.append(progressBar(o.info, "thin"));
            const ln = el("div", "pc-line");
            ln.append(el("span", null, pct2(o.info.pct)), rateEl(o));
            mini.append(ln);
            const est = el("div", "task-est");
            const left = el("span"); left.append("Dự kiến xong sau: ", el("b", null, o.eta != null ? shortDur(o.eta) : "—"));
            const right = el("span", o.winning == null ? "" : o.winning ? "good" : "bad",
              o.winning == null ? "" : o.winning ? "Nhiều khả năng thắng" : "Nguy cơ thất bại");
            est.append(left, right);
            mini.append(est);
            main.append(mini);
          } else {
            main.append(el("div", "task-est", "Đã thuộc về Siêu Trái Đất"));
          }
        }
        if (d.goal && d.goal[1]) {
          const pc = clamp(d.goal[0] / d.goal[1] * 100);
          const bar = el("div", "bar thin goal"); bar.style.marginTop = "8px";
          const f = el("div", "bar-fill"); f.style.width = pc.toFixed(2) + "%"; bar.append(f);
          const est = el("div", "task-est"); est.append(el("span", null, pct2(pc)), el("span", null, fmt(d.goal[0]) + " / " + fmt(d.goal[1])));
          main.append(bar, est);
        }
        tEl.append(main);
        tasks.append(tEl);
      });
      body.append(tasks);

      for (const r of a.rewards || (a.reward ? [a.reward] : [])) {
        const rb = el("div", "reward-box");
        rb.append(el("div", "lbl", "Phần thưởng · " + (REWARD_VI[r.type] || "Vật phẩm")), el("div", "amt", "★ " + fmt(r.amount)));
        body.append(rb);
      }
      card.append(head, body);
      box.append(card);
    }
  }

  // ---------- Overview ----------
  function frontItems() {
    if (!state.campaigns) return [];
    return state.campaigns
      .map((c) => state.planets.get(c.planet.index) || c.planet)
      .filter((p) => planetInfo(p).kind !== "safe");
  }
  function renderOverview() {
    const total = totalPlayers();
    $("#ov-players").textContent = total ? fmt(total) : "–";

    // Người chơi theo phe
    const by = { Terminids: 0, Automaton: 0, Illuminate: 0 };
    frontItems().forEach((p) => { const i = planetInfo(p); if (by[i.enemy] != null) by[i.enemy] += i.players; });
    const sum = by.Terminids + by.Automaton + by.Illuminate;
    const other = Math.max(0, total - sum);
    const rows = $("#ov-factions"); rows.replaceChildren();
    const slices = [];
    for (const f of FACTIONS) {
      const r = el("div", "fac-row f-" + f);
      const ic = document.createElement("span"); ic.innerHTML = EMBLEM[f];
      r.append(ic.firstChild, el("span", "name", FACTION_VI[f]), el("span", "n", fmt(by[f])), el("span", "p", total ? nf1.format(by[f] / total * 100) + "%" : "–"));
      rows.append(r);
      slices.push([by[f], `var(--${f.toLowerCase()})`]);
    }
    if (other) {
      const r = el("div", "fac-row"); r.style.setProperty("--fc", "#6b7580");
      r.append(el("span"), el("span", "name", "Trên tàu, chưa xuất kích"), el("span", "n", fmt(other)), el("span", "p", nf1.format(other / total * 100) + "%"));
      rows.append(r);
      slices.push([other, "#3a424c"]);
    }
    drawDonut(slices, total);

    // Thống kê
    const s = state.war?.statistics;
    const dl = $("#ov-stats"); dl.replaceChildren();
    if (s) {
      const done = s.missionsWon + s.missionsLost;
      const yrs = s.missionTime / (365 * 86400);
      const pc = (a, b) => nf.format(Math.round(a / b * 1000) / 10) + "%";
      const kills = s.terminidKills + s.automatonKills + s.illuminateKills;
      const stats = [
        ["Nhiệm vụ"],
        ["Thành công", big(s.missionsWon), "tỉ lệ " + pc(s.missionsWon, done)],
        ["Thất bại", big(s.missionsLost)],
        ["Thời gian tác chiến", fmt(yrs) + " năm"],
        ["Địch đã tiêu diệt"],
        ["Terminid", big(s.terminidKills)],
        ["Automaton", big(s.automatonKills)],
        ["Illuminate", big(s.illuminateKills)],
        ["Số đạn đã bắn", big(s.bulletsFired)],
        ["Tổn thất"],
        ["Helldiver hy sinh", big(s.deaths)],
        ["Do đồng đội bắn nhầm", big(s.friendlies), pc(s.friendlies, s.deaths) + " số ca hy sinh"],
        ["Mỗi lần hy sinh đổi được", nf.format(Math.round(kills / s.deaths)) + " địch"],
      ];
      for (const [k, v, note] of stats) {
        if (v == null) { dl.append(el("div", "stat-group", k)); continue; }
        const dd = el("dd", null, v);
        if (note) dd.append(el("small", null, note));
        dl.append(el("dt", null, k), dd);
      }
    } else dl.append(el("dd", "muted", "Đang tải…"));

    // Mặt trận nóng nhất
    const hot = $("#ov-hot"); hot.replaceChildren();
    frontItems().sort((a, b) => planetInfo(b).players - planetInfo(a).players).slice(0, 6).forEach((p) => hot.append(planetCard(p)));
    if (!hot.children.length) hot.append(el("div", "skeleton"));
  }

  function drawDonut(slices, total) {
    const svg = $("#ov-donut");
    const cx = 100, cy = 100, r = 70, w = 44;
    let html = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d232a" stroke-width="${w}"/>`;
    const sum = slices.reduce((a, s) => a + s[0], 0);
    if (sum > 0) {
      let a0 = -Math.PI / 2;
      for (const [v, color] of slices) {
        if (!v) continue;
        const a1 = a0 + (v / sum) * Math.PI * 2 - 0.0001;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map((n) => n.toFixed(2)).join(" ");
        html += `<path d="M ${p(a0)} A ${r} ${r} 0 ${large} 1 ${p(a1)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
        a0 = a1 + 0.0001;
      }
    }
    svg.innerHTML = html; // chỉ chứa số đã định dạng và màu nội bộ
  }

  // ---------- Fronts ----------
  function renderFronts() {
    const box = $("#front-list");
    const chips = $("#front-filter");
    box.replaceChildren();
    if (!state.campaigns) { box.append(el("div", "skeleton")); return; }
    const items = frontItems();
    const counts = {};
    items.forEach((p) => { const e = planetInfo(p).enemy; counts[e] = (counts[e] || 0) + 1; });
    chips.replaceChildren();
    const mk = (key, label) => {
      const b = el("button", "chip" + (state.factionFilter === key ? " active" : ""), label);
      b.onclick = () => { state.factionFilter = key; renderFronts(); };
      chips.append(b);
    };
    mk("all", "Tất cả (" + items.length + ")");
    FACTIONS.forEach((f) => { if (counts[f]) mk(f, FACTION_VI[f] + " (" + counts[f] + ")"); });

    const shown = items
      .filter((p) => state.factionFilter === "all" || planetInfo(p).enemy === state.factionFilter)
      .filter((p) => !state.hideIdle || planetInfo(p).players > 0 || planetInfo(p).kind === "defense")
      .sort((a, b) => {
        const A = planetInfo(a), B = planetInfo(b);
        if ((A.kind === "defense") !== (B.kind === "defense")) return A.kind === "defense" ? -1 : 1;
        return B.players - A.players;
      });
    if (!shown.length) box.append(el("div", "empty", "Không có mặt trận nào khớp bộ lọc."));
    shown.forEach((p) => box.append(planetCard(p)));
  }

  // ---------- News ----------
  function newsParts(d) {
    const key = "dispatch:" + d.id;
    const tx = textFor(key, d.message);
    const { title, paras } = splitMessage(tx.text);
    const [cls, label] = newsKind(d.message);
    return { key, tx, title: title ? stripTags(title) : label, paras, cls, label };
  }
  function renderNews() {
    const feat = $("#news-featured"), grid = $("#news-list");
    feat.replaceChildren(); grid.replaceChildren();
    if (!state.dispatches) { feat.append(el("div", "skeleton")); return; }
    const list = [...state.dispatches].sort((a, b) => new Date(b.published) - new Date(a.published));
    if (!list.length) { feat.append(el("div", "empty", "Chưa có bản tin nào.")); return; }

    // Tin nổi bật + phóng viên
    const top = list[0];
    const n = newsParts(top);
    const f = el("article", "featured " + n.cls);
    const anchor = el("div", "anchor");
    const screen = el("div", "screen"); screen.append(el("span", null, n.label));
    const img = document.createElement("img");
    img.className = "reporter"; img.alt = "Phóng viên Bản Tin Siêu Trái Đất";
    img.src = "assets/reporter.svg";
    anchor.append(el("div", "skyline"), screen, img, el("span", "when", ago(top.published)), el("span", "stamp", sestDate(top.published)));
    f.append(anchor, el("div", "news-head", n.title));
    const body = el("div", "news-body"); body.append(renderParas(n.paras), langRow(n.key, n.tx.hasVi, n.tx.showEn));
    f.append(body, el("div", "news-meta", "#" + top.id));
    feat.append(f);

    // Các tin còn lại
    for (const d of list.slice(1, state.shownNews + 1)) {
      const x = newsParts(d);
      const c = el("article", "ncard " + x.cls);
      const th = el("div", "thumb"); th.append(el("span", "big", x.label), el("span", "when", ago(d.published)));
      const b = el("div", "news-body"); b.append(renderParas(x.paras), langRow(x.key, x.tx.hasVi, x.tx.showEn));
      const meta = el("div", "news-meta"); meta.append(el("span", null, "#" + d.id), el("span", null, sestDate(d.published)));
      c.append(th, el("div", "news-head", x.title), b, meta);
      grid.append(c);
    }
    $("#news-more").hidden = list.length <= state.shownNews + 1;
  }

  function renderTicker() {
    const tk = $("#ticker");
    const items = [];
    if (state.assignments?.length) {
      const a = state.assignments[0];
      items.push("Mệnh Lệnh Tối Cao còn " + countdownText(new Date(a.expiration) - Date.now()).replace(/:\d\d$/, ""));
    }
    const total = totalPlayers();
    if (total) items.push(fmt(total) + " Helldivers đang chiến đấu vì Dân Chủ");
    (state.dispatches || []).slice().sort((a, b) => new Date(b.published) - new Date(a.published)).slice(0, 6).forEach((d) => {
      const n = newsParts(d);
      const first = stripTags(n.paras[0] || "").split(/(?<=[.!?])\s/)[0];
      items.push(n.title + ": " + (first.length > 110 ? first.slice(0, 107) + "…" : first));
    });
    if (!items.length) return;
    const sig = items.join("|");
    if (tk.dataset.sig === sig) return;
    tk.dataset.sig = sig;
    tk.replaceChildren(...items.map((t) => el("span", null, t)));
  }

  function renderAll() {
    renderMO();
    renderOverview();
    renderFronts();
    renderNews();
    renderTicker();
    tick();
  }

  function tick() {
    document.querySelectorAll("[data-until]").forEach((e) => {
      const ms = new Date(e.dataset.until) - Date.now();
      e.textContent = e.dataset.short ? shortDur(ms / 3600000) : countdownText(ms);
      e.parentElement.classList.toggle("urgent", ms < 6 * 3600 * 1000);
    });
    $("#sest").textContent = "SEST " + sest(new Date());
  }

  function setStatus(ok, err) {
    const dot = $("#live-dot"), banner = $("#banner");
    if (ok) {
      state.lastOk = new Date(); state.stale = false;
      dot.className = "live-dot ok";
      $("#status-text").textContent = "Trực tiếp · " + state.lastOk.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      banner.hidden = true;
    } else {
      dot.className = "live-dot err";
      $("#status-text").textContent = "Mất kết nối, đang thử lại…";
      banner.hidden = false;
      banner.textContent = "Không kết nối được nguồn dữ liệu game. " +
        (state.stale ? "Đang hiện dữ liệu đã lưu lần trước. " : "") + "Trang sẽ tự thử lại mỗi phút." + (err ? " [" + err.message + "]" : "");
    }
  }

  // ---------- Cache ----------
  function saveCache() {
    const planets = [];
    state.planets.forEach((p) => planets.push({ index: p.index, name: p.name, sector: p.sector, biome: { name: p.biome?.name }, hazards: (p.hazards || []).map((h) => ({ name: h.name, description: h.description })), maxHealth: p.maxHealth, health: p.health, currentOwner: p.currentOwner, regenPerSecond: p.regenPerSecond, event: p.event, statistics: { playerCount: p.statistics?.playerCount || 0 } }));
    saveJSON(CACHE_KEY, { t: Date.now(), assignments: state.assignments, campaigns: state.campaigns?.map((c) => ({ planet: { index: c.planet.index } })), dispatches: state.dispatches?.slice().sort((a, b) => new Date(b.published) - new Date(a.published)).slice(0, 40), war: state.war, planets });
  }
  function restoreCache() {
    const c = loadJSON(CACHE_KEY);
    if (!c || !c.assignments) return false;
    state.assignments = c.assignments; state.dispatches = c.dispatches; state.war = c.war;
    state.planets = new Map((c.planets || []).map((p) => [p.index, p]));
    state.campaigns = (c.campaigns || []).map((x) => ({ planet: state.planets.get(x.planet.index) || x.planet })).filter((x) => x.planet.name);
    state.stale = true;
    return true;
  }

  // ---------- Màn hình chờ ----------
  const boot = (() => {
    const box = document.getElementById("boot");
    const t0 = Date.now();
    let finished = false;
    setTimeout(() => api_boot_done(), 12000); // mạng quá chậm thì vẫn mở trang
    function api_boot_done() { self.done(); }
    const self = {
      step(id) {
        const li = box && box.querySelector(`[data-step="${id}"]`);
        if (li && !li.classList.contains("ok")) {
          li.classList.add("ok");
          const n = box.querySelectorAll("[data-step].ok").length, all = box.querySelectorAll("[data-step]").length;
          box.style.setProperty("--boot", (n / all * 100).toFixed(0) + "%");
        }
      },
      done(quick) {
        if (finished || !box) return;
        finished = true;
        box.querySelectorAll("[data-step]").forEach((li) => li.classList.add("ok"));
        box.style.setProperty("--boot", "100%");
        const wait = quick ? 150 : Math.max(0, 700 - (Date.now() - t0)); // đủ lâu để thấy hoạt ảnh, không bắt chờ thêm
        setTimeout(() => { box.classList.add("out"); setTimeout(() => box.remove(), 450); }, wait);
      },
    };
    return self;
  })();

  // ---------- Refresh ----------
  let busy = false, round = 0;
  async function refresh(slow) {
    if (busy) return;
    busy = true;
    // Gọi song song; phần nào về trước thì hiện trước.
    const safe = (p) => p.then((v) => ({ v }), (e) => ({ e }));
    const pA = safe(api("/assignments")), pC = safe(api("/campaigns"));
    const pD = slow ? safe(api("/dispatches")) : null;
    const pW = slow ? safe(api("/war")) : null;
    // Danh sách đủ ~300 hành tinh ít gấp nhất: gọi sau một chút để không tranh lượt với phần quan trọng.
    const pP = slow ? safe(sleep(2500).then(() => api("/planets"))) : null;
    try {
      if (slow) { await loadTranslations(); boot.step("tr"); }
      const a = await pA, c = await pC;
      if (a.e) throw a.e;
      if (c.e) throw c.e;
      state.assignments = a.v; boot.step("mo");
      state.campaigns = c.v;
      state.campaigns.forEach((x) => state.planets.set(x.planet.index, x.planet));
      boot.step("front");
      recordSamples();
      setStatus(true);
      renderAll();
      boot.done();
      if (slow) {
        const d = await pD;
        if (d.v) { state.dispatches = d.v; renderNews(); renderTicker(); }
        const w = await pW;
        if (w.v) { state.war = w.v; renderOverview(); }
        const p = await pP;
        if (p.v) {
          state.planets = new Map(p.v.map((x) => [x.index, x]));
          state.campaigns.forEach((x) => state.planets.set(x.planet.index, x.planet));
          renderAll();
        }
        const bad = p.e || d.e || w.e;
        if (bad) console.warn(bad);
      }
      saveCache();
    } catch (err) {
      console.error(err);
      setStatus(false, err);
      boot.done();
    } finally {
      busy = false;
    }
  }

  // ---------- Views ----------
  function route() {
    const id = (location.hash || "#tong-quan").slice(1);
    const views = document.querySelectorAll(".view");
    const target = document.getElementById(id) && document.getElementById(id).classList.contains("view") ? id : "tong-quan";
    views.forEach((v) => { v.hidden = v.id !== target; });
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("active", a.dataset.view === target));
    window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", route);
  route();

  $("#news-more").onclick = () => { state.shownNews += NEWS_PAGE; renderNews(); };
  $("#hide-idle").onchange = (e) => { state.hideIdle = e.target.checked; renderFronts(); };

  boot.step("link");
  if (restoreCache()) { renderAll(); boot.done(true); }
  setInterval(tick, 1000);
  refresh(true);
  setInterval(() => { round++; refresh(round % SLOW_EVERY === 0); }, FAST_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.lastOk && Date.now() - state.lastOk > FAST_MS) refresh(true);
  });
})();
