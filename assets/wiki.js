// Tab "Wiki": tra cứu giáp, vũ khí, stratagem, booster, địch. Trang đầu → danh sách chia nhóm → trang riêng từng món (#wiki/<mục>/<tên>).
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
  const STAT = { damage: "Sát thương", capacity: "Băng đạn", recoil: "Độ giật", "fire rate": "Tốc độ bắn (phát/phút)", spare: "Băng dự phòng", "armor penetration": "Xuyên giáp",
    "fire limit": "Giới hạn bắn", "damage (flechette)": "Sát thương (đạn phi tiêu)", "damage (stun)": "Sát thương (choáng)", "damage/sec": "Sát thương/giây",
    "attack speed": "Tốc độ đánh", "stamina drain": "Tốn thể lực", penetration: "Xuyên giáp", "outer radius": "Bán kính nổ ngoài", "fuse time": "Thời gian kích nổ" };
  // Tên bộ phận địch khi Gemini chưa dịch
  const PART = [["Main", "Thân chính"], ["Head", "Đầu"], ["Helmet", "Mũ giáp"], ["Eyes?", "Mắt"], ["Faceplate", "Mặt nạ"], ["Mouth", "Miệng"], ["Torso Armor", "Giáp thân"], ["Torso", "Thân"],
    ["Chest Armor", "Giáp ngực"], ["Stomach", "Bụng"], ["Underside|Underbelly", "Bụng dưới"], ["Inner Flesh", "Thịt bên trong"], ["Butt Armor", "Giáp mông"], ["Butt", "Mông"],
    ["Rear Armor Plates", "Giáp lưng"], ["Pelvis", "Hông"], ["Hips?|Hip Joints", "Khớp hông"], ["Shoulders?|Pauldrons?", "Vai"], ["Upper Arms", "Bắp tay"], ["Forearms", "Cẳng tay"],
    ["Arms?", "Tay"], ["Claws", "Càng"], ["Leg Armor", "Giáp chân"], ["Leg Flesh", "Thịt chân"], ["Legs?|Limbs", "Chân"], ["Wings?", "Cánh"], ["Tail", "Đuôi"], ["Spine", "Sống lưng"],
    ["Heatsink", "Tản nhiệt"], ["Jetpack", "Ba lô phản lực"], ["Backpack", "Ba lô"], ["Shield Generator", "Máy phát khiên"], ["Shield", "Khiên"], ["Cockpit Weakspot", "Điểm yếu buồng lái"],
    ["Cockpit", "Buồng lái"], ["Pilot", "Phi công"], ["Engine Bay", "Khoang động cơ"], ["Engine", "Động cơ"], ["Tracks", "Bánh xích"], ["Turret Heatsink", "Tản nhiệt tháp pháo"],
    ["Turret", "Tháp pháo"], ["Hull", "Thân xe"], ["Fuselage", "Thân tàu"], ["Thrusters?", "Động cơ đẩy"], ["Vents", "Lỗ thông hơi"], ["Fuel Tanks?", "Bình nhiên liệu"], ["Sac", "Túi"],
    ["Carapace", "Mai"], ["Rockets?|Rocket Pods|Launch Tubes|Missile Launchers", "Tên lửa"], ["Cannons?|Guns?|HMG|Miniguns", "Súng"], ["Spore Flesh", "Bọc bào tử"]];
  const partVi = (n) => { const base = n.replace(/\s*\(.*?\)\s*$/, ""), cnt = (n.match(/\((\d+)\)/) || [])[1]; for (const [re, v] of PART) if (new RegExp(`^(?:${re})$`, "i").test(base)) return v + (cnt ? ` (${cnt})` : ""); return n; };
  // Thang giáp/xuyên giáp của game (0–10)
  const AV = ["Không giáp", "Rất nhẹ", "Nhẹ", "Vừa", "Nặng", "Chống tăng I", "Chống tăng II", "Chống tăng III", "Chống tăng IV", "Chống tăng V", "Chống tăng VI"];

  let D = null, loading = null;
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

  const img = (src, alt, cls) => { const i = el("img", cls); i.alt = alt || ""; i.loading = /hero|weak/.test(cls) ? "eager" : "lazy"; i.decoding = "async"; if (src) i.src = "assets/" + src; else i.classList.add("noimg"); return i; };
  const codeKeys = (code) => { const b = el("span", "qt-code"); for (const c of code) b.append(el("kbd", null, ARROW[c] || "?")); return b; };
  const kv = (rows) => { const t = el("dl", "wk-kv"); for (const [k, v] of rows) if (v != null && v !== "") { t.append(el("dt", null, k)); const dd = el("dd"); dd.append(v); t.append(dd); } return t; };

  // ---------- Danh mục ----------
  // Đường dẫn: #wiki → trang đầu; #wiki/<mục> → danh sách; #wiki/<mục>/<tên> → trang riêng của một món.
  const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const slug = (s) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // Mức xuyên giáp của súng (thang của game: 2 nhẹ, 3 vừa, 4 nặng, 5+ chống tăng). Lựu đạn có số sẵn.
  const apOf = (w) => {
    if (w.slot === "grenade" && w.stats?.penetration != null) return +w.stats.penetration;
    const t = w.traits || [];
    if (t.includes("Anti-Tank")) return 6; if (t.includes("Heavy Armor Penetrating")) return 4;
    if (t.includes("Medium Armor Penetrating")) return 3; if (t.includes("Light Armor Penetrating")) return 2; return null;
  };
  const mainAv = (e) => (e.parts || []).find((p) => p.name === "Main")?.av ?? null;
  // Giáp mỏng nhất trong các bộ phận "phá là chết" (kể cả thân chính)
  // (bỏ qua bộ phận chỉ lộ ra sau khi vỡ giáp: thịt bên trong, ruột, "Broken…", "Damaged…")
  const HIDDEN = /Inner Flesh|Internals|Innards|\(Broken|Exposed|Damaged/i;
  const weakAv = (e) => { const f = (e.parts || []).filter((p) => p.fatal && p.av != null && p.health !== null && !HIDDEN.test(p.name)); return f.length ? Math.min(...f.map((p) => p.av)) : mainAv(e); };
  // Sát thương/giây chỉ có nghĩa với súng bắn liên tục (băng đạn từ 3 viên); súng một phát thì bỏ qua
  const dps = (w) => w.stats?.damage && w.stats?.["fire rate"] && !(w.stats.capacity >= 0 && w.stats.capacity < 3) ? Math.round((w.stats.damage * w.stats["fire rate"]) / 60) : null;
  const WTYPE = (w) => w.slot === "grenade" ? "Lựu đạn" : vi(w.type) || vi(w.slot);
  const DIFFN = (e) => e.minDifficulty ? "cấp " + e.minDifficulty + "+" : "";

  const CATS = {
    giap: {
      title: "Giáp", desc: "Mọi bộ giáp, passive đi kèm và chỉ số giáp, tốc độ, hồi thể lực.", icon: "defense",
      items: () => D.armor, name: (a) => a.name, img: (a) => a.img, shape: "tall",
      groups: () => [["Light", "Giáp nhẹ"], ["Medium", "Giáp vừa"], ["Heavy", "Giáp nặng"]], groupOf: (a) => a.type,
      text: (a) => a.name + " " + (a.passive || ""),
      sorts: [["name", "Tên"], ["armor", "Chỉ số giáp"], ["speed", "Tốc độ"], ["stamina", "Hồi thể lực"]], sortVal: (a, k) => a[k],
      badge: (a) => vi(a.type)[0], sub: (a) => "Giáp " + vi(a.type).toLowerCase(), mini: (a) => [["Giáp", a.armor], ["Tốc độ", a.speed], ["Thể lực", a.stamina]],
      extra: (a) => a.passive || "",
    },
    "vu-khi": {
      title: "Vũ khí", desc: "Vũ khí chính, phụ và lựu đạn: sát thương, xuyên giáp, băng đạn, tốc độ bắn.", icon: "liberation",
      items: () => [...D.armory.primaries, ...D.armory.secondaries, ...D.armory.grenades], name: (w) => w.name, img: (w) => w.img, shape: "wide",
      groups: () => [["primary", "Vũ khí chính"], ["secondary", "Vũ khí phụ"], ["grenade", "Lựu đạn"]], groupOf: (w) => w.slot,
      text: (w) => w.name + " " + w.type + " " + (w.traits || []).join(" "),
      sorts: [["name", "Tên"], ["damage", "Sát thương"], ["dps", "Sát thương/giây"], ["capacity", "Băng đạn"], ["fire rate", "Tốc độ bắn"]],
      sortVal: (w, k) => k === "dps" ? dps(w) : w.stats?.[k],
      ap: true, badge: (w) => apOf(w) ?? "?", sub: (w) => WTYPE(w),
      mini: (w) => w.slot === "grenade" ? [["Sát thương", w.stats?.damage], ["Bán kính", w.stats?.["outer radius"]]]
        : [["Sát thương", w.stats?.damage], ["Đạn", w.stats?.capacity < 0 ? "∞" : w.stats?.capacity], ["Phát/ph", w.stats?.["fire rate"]]],
    },
    stratagem: {
      title: "Stratagem", desc: "Mã gọi, thời gian hồi, thời gian gọi và số lần dùng của mọi stratagem.", icon: "medal",
      items: () => D.armory.stratagems, name: (s) => s.full, img: (s) => s.icon, shape: "icon", compact: true,
      groups: () => [...new Set(D.armory.stratagems.map((s) => s.group))].map((g) => [g, vi(g)]), groupOf: (s) => s.group,
      text: (s) => s.full + " " + s.group, sorts: [["name", "Tên"], ["cooldown", "Hồi"], ["callIn", "Thời gian gọi"]], sortVal: (s, k) => s[k],
    },
    booster: {
      title: "Booster", desc: "Tác dụng của từng booster cho cả đội.", icon: "helldiver",
      items: () => D.armory.boosters, name: (b) => b.name, img: (b) => b.icon, shape: "icon", compact: true,
      groups: () => [["all", "Booster"]], groupOf: () => "all", text: (b) => b.name + " " + T(b.effect), sorts: [["name", "Tên"]], sortVal: () => 0,
    },
    dich: {
      title: "Địch", desc: "Máu, giáp, điểm yếu và bảng bộ phận của mọi loại địch ở 3 phe.", icon: "faction-automaton",
      items: () => D.enemies, name: (e) => e.name, img: (e) => e.img, shape: "square",
      groups: () => Object.entries(FAC).map(([k, v]) => [k, v[0]]), groupOf: (e) => e.faction,
      text: (e) => e.name, sorts: [["name", "Tên"], ["health", "Máu"], ["minDifficulty", "Cấp xuất hiện"]], sortVal: (e, k) => e[k],
      color: (e) => FAC[e.faction][1], badge: (e) => mainAv(e) ?? "?", sub: (e) => FAC[e.faction][0] + (DIFFN(e) ? " · " + DIFFN(e) : ""),
      mini: (e) => [["Máu", e.health ? nf.format(e.health) : null], ["Giáp", mainAv(e) != null ? AV[mainAv(e)] : null]],
    },
  };

  // ---------- Tab hai tầng cho trang danh sách (giống cách chia của Helldivers Wiki) ----------
  // tabs: [khóa, tên, mô tả]; sub(x): nhóm con của một món (tầng 2), subOrder: thứ tự nhóm con.
  const SHIP = ["Patriotic Administration Center", "Orbital Cannons", "Hangar", "Bridge", "Engineering Bay", "Robotics Workshop"];
  const GREN = (g) => { const t = g.traits || []; return t.includes("Anti-Tank") ? "Chống tăng" : t.includes("Incendiary") ? "Gây cháy" : t.includes("Caustic") || /Gas/i.test(g.name) ? "Khí độc"
    : t.includes("Stun") || t.includes("Arc") ? "Choáng & điện" : t.includes("Explosive") ? "Nổ" : "Đặc biệt"; };
  const TIER = (e) => { const m = mainAv(e) ?? 0; let t = m >= 5 ? 3 : m === 4 ? 2 : m === 3 ? 1 : 0; if ((e.health || 0) >= 2000 && t < 2) t = 2; return ["Giáp nhẹ", "Giáp vừa", "Giáp nặng", "Chống tăng"][t]; };
  const TABS = {
    giap: { tabs: [["Light", "Giáp nhẹ", "Giáp nhẹ cho tốc độ và thể lực tốt nhất, đổi lại chịu đòn kém."], ["Medium", "Giáp vừa", "Giáp vừa cân bằng giữa khả năng chịu đòn và độ cơ động."], ["Heavy", "Giáp nặng", "Giáp nặng chịu đòn tốt nhất nhưng chạy chậm, hồi thể lực chậm."]],
      tab: (a) => a.type, sub: (a) => a.source === "Superstore" ? "Superstore" : /Warbond/.test(a.source || "") ? "Warbond" : "Khác", subOrder: ["Warbond", "Superstore", "Khác"] },
    "vu-khi": { tabs: [["primary", "Vũ khí chính", "Súng mang theo từ đầu trận. Từ cấp Sergeant (cấp 10) có thể mở khóa phụ kiện và hoa văn cho súng."], ["secondary", "Vũ khí phụ", "Súng lục và vũ khí cận chiến, dùng khi hết đạn súng chính hoặc cần tay trống."], ["grenade", "Lựu đạn", "Vũ khí ném: nổ, gây cháy, khí độc, choáng, chống tăng."]],
      tab: (w) => w.slot, sub: (w) => w.slot === "grenade" ? GREN(w) : vi(w.type),
      subOrder: ["Súng trường tấn công", "Súng trường thiện xạ", "Bắn tỉa", "Tiểu liên", "Shotgun", "Chất nổ", "Năng lượng", "Súng lục", "Cận chiến", "Đặc biệt", "Nổ", "Gây cháy", "Khí độc", "Choáng & điện", "Chống tăng"] },
    stratagem: { tabs: () => [...new Set(D.armory.stratagems.map((s) => s.group))].map((g) => [g, vi(g), {
        "Support Weapons": "Vũ khí hỗ trợ được thả xuống bằng Hellpod, mỗi người mang được một khẩu.", Orbital: "Đòn bắn từ Super Destroyer trên quỹ đạo, hồi lâu nhưng không giới hạn lần dùng.",
        Eagle: "Đòn không kích của Eagle, dùng được vài lần rồi phải về tàu nạp lại.", Backpack: "Ba lô: khiên, phản lực, tiếp đạn, chó máy…", Emplacement: "Ụ cố định, mìn và công sự đặt xuống tại chỗ.",
        Sentry: "Tháp pháo tự động bắn địch trong tầm.", Vehicle: "Phương tiện và bộ giáp Exo." }[g] || ""]),
      tab: (s) => s.group, sub: (s) => SHIP.includes(s.source) ? s.source : "Warbond", subOrder: [...SHIP, "Warbond"] },
    booster: { tabs: [["all", "Booster", "Booster áp dụng cho cả đội, mỗi người mang một cái."]], tab: () => "all", sub: (b) => b.source === "Helldivers Mobilize!" ? "Helldivers Mobilize!" : "Warbond khác", subOrder: ["Helldivers Mobilize!", "Warbond khác"] },
    dich: { tabs: Object.entries(FAC).map(([k, v]) => [k, v[0], { Automaton: "Quân đoàn robot: bắn xa, giáp dày, nhiều điểm yếu tản nhiệt sau lưng.", Terminids: "Bầy bọ: đông, lao vào cận chiến, con lớn có giáp nặng.", Illuminate: "Người ngoài hành tinh: khiên năng lượng, phi thuyền và Lũ Phi Dân Chủ (Voteless) đông như kiến." }[k]]),
      tab: (e) => e.faction, sub: TIER, subOrder: ["Giáp nhẹ", "Giáp vừa", "Giáp nặng", "Chống tăng"] },
  };
  const findBy = (cat, s) => CATS[cat].items().find((x) => slug(CATS[cat].name(x)) === s);
  const href = (cat, x) => `#wiki/${cat}` + (x ? "/" + slug(CATS[cat].name(x)) : "");
  // Tên mục cũ (giữ cho openWiki cũ)
  const OLD = { armor: "giap", weapons: "vu-khi", stratagems: "stratagem", boosters: "booster", enemies: "dich" };

  // Khi chưa có bản viết tay/Gemini: tự suy điểm yếu từ bảng bộ phận (giáp mỏng, phá là chết, nhận nhiều sát thương)
  const NEED = (av) => av <= 1 ? "súng thường bắn xuyên được" : av === 2 ? "cần súng xuyên giáp vừa" : av === 3 ? "cần súng xuyên giáp nặng hoặc chất nổ" : "cần vũ khí chống tăng";
  function autoWeak(e, spots) {
    const parts = (e.parts || []).filter((p) => p.name !== "Main" && p.av != null && !/^0%$/.test(p.toMain || ""));
    const pct = (p) => parseInt(p.toMain, 10) || 0;
    const score = (p) => (p.fatal ? 3 : 0) + (5 - Math.min(p.av, 5)) + (pct(p) >= 150 ? 2 : 0);
    const order = [...spots.map((s) => parts.find((p) => p.name === s.part)).filter(Boolean), ...parts.sort((a, b) => score(b) - score(a))];
    const out = [];
    for (const p of order) {
      if (out.some((w) => w.part === p.name) || out.length >= 4) continue;
      if (!spots.some((s) => s.part === p.name) && score(p) < 5) continue;
      const bits = [NEED(p.av)];
      if (p.fatal) bits.push("phá là chết");
      if (pct(p) >= 150) bits.push(`nhận ${p.toMain} sát thương vào thân`);
      const how = bits.join(", "); out.push({ part: p.name, label: partVi(p.name), how: how[0].toUpperCase() + how.slice(1) + "." });
    }
    return out;
  }

  function enemyDetail(e, compact) {
    const v = D.vi.enemies[e.name] || {};
    // Đã có danh sách điểm yếu viết tay thì dùng chấm trong spots.json (đặt theo từng bộ phận); bộ chấm cũ trong meta.json chỉ dùng khi chưa có.
    const metaSpots = v.weak?.length ? null : D.featured.get(e.name);
    const spots = metaSpots || D.spots[e.name] || [];
    const fig = el("div", "qt-weak-fig wk-hero-fig");
    fig.append(img(e.img, e.name, "qt-weak-img"));
    // Danh sách điểm yếu: ưu tiên bản soạn tay (meta), không thì dùng bản Gemini viết từ wiki.
    const list = metaSpots ? metaSpots.map((s) => ({ label: s.label, how: s.how, x: s.x, y: s.y }))
      : (v.weak?.length ? v.weak : autoWeak(e, spots)).map((w) => { const s = spots.find((p) => p.part && w.part && p.part === w.part); return { ...w, x: s?.x, y: s?.y }; });
    if (!metaSpots) for (const s of spots) if (!list.some((w) => w.x === s.x && w.y === s.y)) list.push({ label: s.label, how: "", x: s.x, y: s.y });
    const notes = el("ol", "qt-weak-notes");
    const pins = [];
    list.forEach((w, k) => {
      const li = el("li"); const lb = el("b", null, w.label); if (w.x == null && list.some((k) => k.x != null)) lb.append(el("small", "qt-nodot", " · không thấy trên ảnh")); li.append(lb, el("span", null, w.how || ""));
      notes.append(li);
      if (w.x == null) return;
      pins.push({ k, w, li });
    });
    // Chấm điểm yếu kiểu chú thích: vòng tròn rỗng nhỏ đúng chỗ bộ phận, đường kẻ mảnh dẫn ra số ở mép ảnh,
    // để không che mặt / đặc điểm của địch. Số dồn về mép gần nhất, cùng mép thì giãn ra cho khỏi chồng nhau.
    if (pins.length) {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "qt-lines"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
      fig.append(svg);
      for (const side of ["l", "r"]) {
        const g = pins.filter((p) => (side === "l") === (p.w.x < 50)).sort((a, b) => a.w.y - b.w.y);
        const GAP = 11; let prev = -99;
        g.forEach((p) => { p.ly = Math.max(p.w.y, prev + GAP); prev = p.ly; });
        const over = g.length ? g[g.length - 1].ly - 94 : 0; // tràn đáy thì đẩy cả nhóm lên
        if (over > 0) g.forEach((p) => { p.ly = Math.max(6, p.ly - over); });
        g.forEach((p) => { p.side = side; });
      }
      for (const p of pins) {
        const { k, w, li } = p, lx = p.side === "l" ? 6 : 94;
        const line = document.createElementNS(NS, "polyline");
        const ex = p.side === "l" ? lx + 4 : lx - 4;
        line.setAttribute("points", `${ex},${p.ly} ${(ex + w.x) / 2},${p.ly} ${w.x},${w.y}`);
        line.setAttribute("vector-effect", "non-scaling-stroke");
        svg.append(line);
        const ring = el("span", "qt-ring"); ring.style.left = w.x + "%"; ring.style.top = w.y + "%";
        const dot = el("button", "qt-spot side-" + p.side, String(k + 1)); dot.type = "button"; dot.style.top = p.ly + "%";
        dot.setAttribute("aria-label", (k + 1) + ". " + w.label);
        const on = () => { dot.classList.add("on"); ring.classList.add("on"); line.classList.add("on"); li.classList.add("on"); };
        const off = () => { dot.classList.remove("on"); ring.classList.remove("on"); line.classList.remove("on"); li.classList.remove("on"); };
        for (const n of [dot, li]) { n.addEventListener("mouseenter", on); n.addEventListener("mouseleave", off); }
        // Chạm trên điện thoại: bật chấm này, tắt các chấm khác cùng ảnh; chạm lại để tắt
        dot.addEventListener("click", () => { const was = dot.classList.contains("on"); fig.querySelectorAll(".on").forEach((d) => d.classList.remove("on")); notes.querySelectorAll("li.on").forEach((x) => x.classList.remove("on")); if (!was) on(); });
        fig.append(ring, dot);
      }
    }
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
        tr.append(el("td", null, (v.parts && v.parts[p.name]) || partVi(p.name)), el("td", null, p.health === "main" ? "dùng máu thân" : p.health != null ? nf.format(p.health) : "–"),
          el("td", "av av" + p.av, p.av != null ? AV[p.av] || "Cấp " + p.av : "–"), el("td", null, p.toMain || "–"), el("td", null, p.fatal ? "Có" : "Không"));
        tb.append(tr);
      }
      const wrap = el("div", "wk-table"); wrap.append(tb); body.append(wrap);
    }
    return [fig, body];
  }

  // ---------- Vẽ ----------
  const ico = (name, cls) => { const i = el("span", "ico" + (cls ? " " + cls : "")); i.style.setProperty("--ico", `url("icons/${name}.svg")`); return i; };
  const link = (h, cls, text) => { const a = el("a", cls, text); a.href = h; return a; };
  const crumbs = (list) => { const n = el("nav", "wk2-crumbs"); list.forEach(([t, h], i) => { if (i) n.append(el("span", "sep", "/")); n.append(h ? link(h, null, t) : el("span", null, t)); }); return n; };
  const lists = {}; // trạng thái lọc của từng danh sách
  const ls = (cat) => (lists[cat] ||= { q: "", f: "", sub: "all", sort: "name", ap: "all", passive: "all" });

  function hero({ cr, kicker, title, desc, stats, img, shape, color, tags }) {
    const h = el("section", "wk2-hero"); if (color) h.style.setProperty("--fc", color);
    const t = el("div", "wk2-hero-t");
    if (cr) t.append(crumbs(cr));
    if (kicker) t.append(el("div", "wk2-kicker", kicker));
    t.append(el("h2", "wk2-title", title));
    if (tags?.length) { const g = el("div", "wk2-tags"); tags.forEach((x) => g.append(typeof x === "string" ? el("span", null, x) : x)); t.append(g); }
    if (desc) t.append(el("p", "wk2-desc", desc));
    if (stats?.length) { const s = el("div", "wk2-stats"); for (const [k, v] of stats) { const c = el("div"); c.append(el("small", null, k), el("b", null, v)); s.append(c); } t.append(s); }
    h.append(t);
    if (img) { const f = el("div", "wk2-hero-img " + (shape || "")); f.append(imgTag(img, title, "")); h.append(f); }
    return h;
  }
  const imgTag = (src, alt, cls) => { const i = el("img", cls); i.alt = alt || ""; i.decoding = "async"; if (src) i.src = "assets/" + src; else i.classList.add("noimg"); return i; };

  // Ô tìm chung trên trang đầu: tìm trong mọi mục
  function globalSearch() {
    const wrap = el("div", "wk2-gsearch");
    const inp = el("input", "wk-search"); inp.type = "search"; inp.placeholder = "Tìm giáp, súng, stratagem, booster, địch…";
    const out = el("div", "wk2-gresults"); out.hidden = true;
    inp.oninput = () => {
      const q = fold(inp.value).replace(/[^a-z0-9]/g, "");
      out.replaceChildren(); out.hidden = !q;
      if (!q) return;
      let n = 0;
      for (const [cat, c] of Object.entries(CATS)) for (const x of c.items()) {
        if (n >= 30) break;
        if (!fold(c.text(x)).replace(/[^a-z0-9]/g, "").includes(q)) continue;
        const a = link(href(cat, x), "wk2-gres"); a.append(imgTag(c.img(x), "", "wk2-gres-img " + c.shape), el("span", "wk2-gres-name", c.name(x)), el("small", null, c.title));
        out.append(a); n++;
      }
      if (!n) out.append(el("p", "muted", "Không tìm thấy gì."));
    };
    wrap.append(inp, out);
    return wrap;
  }

  function renderHome(box) {
    const heroArmor = D.armor.find((a) => /^B-01/.test(a.name)) || D.armor[0];
    box.append(hero({
      kicker: "Bộ Quốc Phòng · Hồ sơ quân trang", title: "Wiki",
      desc: "Mọi bộ giáp, vũ khí, stratagem, booster và kẻ địch trong Helldivers 2, kèm những con số cần biết trước khi nhảy xuống.",
      stats: Object.values(CATS).map((c) => [c.title, nf.format(c.items().length)]), img: heroArmor?.img, shape: "tall",
    }));
    box.lastChild.querySelector(".wk2-hero-t").append(globalSearch());
    const grid = el("div", "wk2-home");
    const sample = { giap: heroArmor?.img, "vu-khi": D.armory.primaries.find((w) => /Liberator$/.test(w.name))?.img, stratagem: D.armory.stratagems.find((s) => /Railcannon/.test(s.full))?.icon,
      booster: D.armory.boosters[0]?.icon, dich: D.enemies.find((e) => e.name === "Bile Titan")?.img };
    for (const [cat, c] of Object.entries(CATS)) {
      const card = el("article", "wk2-tile " + cat);
      const t = el("div", "wk2-tile-t");
      t.append(el("div", "wk2-kicker", nf.format(c.items().length) + " " + c.title.toLowerCase()), el("h3", null, c.title), el("p", null, c.desc), link(href(cat), "wk2-open", "Mở " + c.title.toLowerCase() + " ›"));
      const im = el("div", "wk2-tile-img " + c.shape); im.append(imgTag(sample[cat], "", ""));
      const chips = el("div", "wk2-tile-chips");
      const gs = c.groups(); if (gs.length > 1) for (const [g, label] of gs) {
        const n = c.items().filter((x) => c.groupOf(x) === g).length;
        const a = link(href(cat), "wk2-chip"); a.append(label + " ", el("b", null, n)); a.onclick = () => { ls(cat).f = g; ls(cat).sub = "all"; ls(cat).q = ""; }; chips.append(a);
      }
      const cover = link(href(cat), "wk2-tile-cover"); cover.setAttribute("aria-label", "Mở " + c.title);
      card.append(cover, t, im, chips);
      grid.append(card);
    }
    box.append(grid);
  }

  function cardFor(cat, x, i) {
    const c = CATS[cat];
    const a = link(href(cat, x), "wk2-card" + (c.compact ? " compact" : "") + " " + c.shape);
    a.style.setProperty("--i", Math.min(i, 24));
    if (c.color) a.style.setProperty("--fc", c.color(x));
    if (c.compact) {
      a.append(imgTag(c.img(x), "", "wk2-card-icon"));
      const t = el("div", "wk2-card-t"); t.append(el("div", "wk2-card-name", c.name(x)));
      if (cat === "stratagem") { const m = el("div", "wk2-card-sub"); if (x.code) m.append(codeKeys(x.code)); if (x.cooldown != null) m.append(el("span", "wk2-cd", "⏱ " + fmtSec(x.cooldown))); t.append(m); }
      else t.append(el("div", "wk2-card-sub clamp", T(x.effect)));
      a.append(t); return a;
    }
    const f = el("div", "wk2-card-img"); f.append(imgTag(c.img(x), "", ""));
    if (c.badge) { const b = el("span", "wk2-badge" + (cat === "vu-khi" || cat === "dich" ? " ap" + c.badge(x) : ""), String(c.badge(x))); b.title = cat === "vu-khi" ? "Mức xuyên giáp" : cat === "dich" ? "Mức giáp thân" : "Loại giáp"; f.append(b); }
    const t = el("div", "wk2-card-t");
    t.append(el("div", "wk2-card-kicker", c.sub(x)), el("div", "wk2-card-name", c.name(x)));
    const m = el("div", "wk2-mini"); for (const [k, v] of c.mini(x)) if (v != null && v !== "") { const s = el("span"); s.append(el("small", null, k), " " + (typeof v === "number" ? nf.format(v) : v)); m.append(s); }
    t.append(m);
    if (c.extra?.(x)) t.append(el("div", "wk2-card-extra", c.extra(x)));
    a.append(f, t);
    return a;
  }
  const fmtSec = (s) => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s + " giây";

  function renderList(box, cat) {
    const c = CATS[cat], st = ls(cat), T2 = TABS[cat];
    const tabs = typeof T2.tabs === "function" ? T2.tabs() : T2.tabs;
    if (!tabs.some(([k]) => k === st.f)) st.f = tabs[0][0];
    box.append(hero({ cr: [["Wiki", "#wiki"], [c.title]], kicker: "Hồ sơ quân trang", title: c.title, desc: c.desc,
      stats: [["Tất cả", nf.format(c.items().length)], ...(tabs.length > 1 ? tabs.map(([g, l]) => [l, nf.format(c.items().filter((x) => T2.tab(x) === g).length)]) : [])] }));
    const bar = el("div", "wk2-bar");
    const search = el("input", "wk-search"); search.type = "search"; search.placeholder = "Tìm trong mọi " + c.title.toLowerCase() + "…"; search.value = st.q;
    bar.append(search);
    const sel = (opts, val, on, label) => { const s = el("select", "wk2-select"); s.setAttribute("aria-label", label); for (const [k, v] of opts) { const o = el("option", null, v); o.value = k; s.append(o); } s.value = val; s.onchange = () => on(s.value); bar.append(s); return s; };
    if (c.ap) sel([["all", "Mọi mức xuyên"], ["2", "Xuyên giáp nhẹ (2)"], ["3", "Xuyên giáp vừa (3)"], ["4", "Xuyên giáp nặng (4)"], ["5", "Chống tăng (5+)"]], st.ap, (v) => { st.ap = v; draw(); }, "Lọc mức xuyên giáp");
    if (cat === "giap") sel([["all", "Mọi passive"], ...[...new Set(D.armor.map((a) => a.passive).filter(Boolean))].sort().map((p) => [p, p])], st.passive, (v) => { st.passive = v; draw(); }, "Lọc passive");
    if (c.sorts.length > 1) sel(c.sorts.map(([k, v]) => [k, "Xếp theo: " + v]), st.sort, (v) => { st.sort = v; draw(); }, "Sắp xếp");
    const tabRow = el("div", "wk2-tabs"), desc = el("p", "wk2-tabdesc"), subRow = el("div", "wk2-tabs sub"), body = el("div");
    const order = (k) => { const i = T2.subOrder.indexOf(k); return i < 0 ? 99 : i; };
    const tabBtn = (row, label, n, on, active) => { const b = el("button", "wk2-tab" + (active ? " active" : "")); b.type = "button"; b.append(label); if (n != null) b.append(el("small", null, n)); b.onclick = on; row.append(b); };
    const filtered = () => {
      let items = c.items();
      if (c.ap && st.ap !== "all") items = items.filter((w) => { const a = apOf(w); return a != null && (st.ap === "5" ? a >= 5 : a === +st.ap); });
      if (cat === "giap" && st.passive !== "all") items = items.filter((a) => a.passive === st.passive);
      const dir = st.sort === "name" ? 1 : -1;
      return [...items].sort((a, b) => st.sort === "name" ? c.name(a).localeCompare(c.name(b)) : dir * ((c.sortVal(a, st.sort) ?? -1) - (c.sortVal(b, st.sort) ?? -1)));
    };
    const grid = (list) => { const g = el("div", "wk2-grid " + (c.compact ? "compact" : c.shape)); list.forEach((x, i) => g.append(cardFor(cat, x, i))); return g; };
    const draw = () => {
      tabRow.replaceChildren(); subRow.replaceChildren(); body.replaceChildren();
      const q = fold(st.q).replace(/[^a-z0-9]/g, "");
      const all = filtered();
      if (q) {
        // Đang tìm: bỏ qua tab, tìm trong cả mục, chia theo tab
        tabRow.hidden = subRow.hidden = desc.hidden = true;
        const hits = all.filter((x) => fold(c.text(x)).replace(/[^a-z0-9]/g, "").includes(q));
        for (const [k, label] of tabs) {
          const l = hits.filter((x) => T2.tab(x) === k); if (!l.length) continue;
          const sec = el("section", "wk2-sec"); const h = el("h3", "wk2-sec-h", label); h.append(el("small", null, nf.format(l.length))); sec.append(h, grid(l)); body.append(sec);
        }
        if (!hits.length) body.append(el("p", "muted wk2-empty", "Không tìm thấy món nào."));
        return;
      }
      tabRow.hidden = tabs.length < 2; desc.hidden = false;
      for (const [k, label] of tabs) tabBtn(tabRow, label, all.filter((x) => T2.tab(x) === k).length, () => { st.f = k; st.sub = "all"; draw(); }, st.f === k);
      desc.textContent = (tabs.find(([k]) => k === st.f) || [])[2] || "";
      const inTab = all.filter((x) => T2.tab(x) === st.f);
      const subs = [...new Set(inTab.map(T2.sub))].sort((a, b) => order(a) - order(b));
      if (st.sub !== "all" && !subs.includes(st.sub)) st.sub = "all";
      subRow.hidden = subs.length < 2;
      tabBtn(subRow, "Tất cả", inTab.length, () => { st.sub = "all"; draw(); }, st.sub === "all");
      for (const k of subs) tabBtn(subRow, k, inTab.filter((x) => T2.sub(x) === k).length, () => { st.sub = k; draw(); }, st.sub === k);
      const list = st.sub === "all" ? inTab : inTab.filter((x) => T2.sub(x) === st.sub);
      body.append(list.length ? grid(list) : el("p", "muted wk2-empty", "Không có món nào khớp bộ lọc."));
    };
    search.oninput = () => { st.q = search.value; draw(); };
    box.append(bar, tabRow, desc, subRow, body);
    draw();
  }

  // ---------- Trang chi tiết ----------
  const panel = (kicker, title, cls) => { const p = el("section", "wk2-panel" + (cls ? " " + cls : "")); const h = el("header"); if (kicker) h.append(el("small", null, kicker)); h.append(el("h3", null, title)); p.append(h); return p; };
  function bars(rows) {
    const t = el("div", "wk2-bars");
    for (const [label, val, max, shown] of rows) {
      if (val == null || val === "") continue;
      const r = el("div", "wk2-barrow"); r.append(el("span", "k", label));
      const b = el("span", "wk2-meter"); if (max) { const pct = Math.max(4, Math.min(100, (val / max) * 100)); b.style.setProperty("--p", pct + "%"); } else b.classList.add("none");
      r.append(b, el("b", "v", shown ?? (typeof val === "number" ? nf.format(val) : val)));
      t.append(r);
    }
    return t;
  }
  const kvRows = (rows) => { const t = el("dl", "wk2-kv"); for (const [k, v] of rows) if (v != null && v !== "") { t.append(el("dt", null, k)); const d = el("dd"); d.append(v); t.append(d); } return t; };
  const maxOf = (list, f) => Math.max(1, ...list.map(f).filter((v) => typeof v === "number"));
  const enemyChip = (e, cls) => { const a = link(href("dich", e), "wk2-echip" + (cls ? " " + cls : "")); a.style.setProperty("--fc", FAC[e.faction][1]); a.append(imgTag(e.img, "", ""), el("span", null, e.name)); return a; };

  // Thang xuyên giáp 0–10: đủ sát thương / giảm sát thương / nảy đạn
  function apScale(ap) {
    const s = el("div", "wk2-apscale");
    for (let i = 0; i <= 10; i++) {
      const c = el("div", "wk2-ap " + (ap == null ? "" : ap > i ? "full" : ap === i ? "half" : "none") + (ap === i ? " cur" : ""));
      c.append(el("b", null, i), el("small", null, AV[i]));
      s.append(c);
    }
    const lg = el("div", "wk2-aplegend"); lg.append(el("span", "full", "Đủ sát thương"), el("span", "half", "Giảm sát thương"), el("span", "none", "Nảy đạn"));
    const w = el("div"); w.append(s, lg); return w;
  }

  function weaponDetail(box, w) {
    const ap = apOf(w), same = CATS["vu-khi"].items().filter((x) => x.slot === w.slot);
    const traits = (w.traits || []).filter((t) => !/Penetrating|^Anti-Tank$/.test(t)).map((t) => T(t));
    box.append(hero({ cr: [["Wiki", "#wiki"], ["Vũ khí", "#wiki/vu-khi"], [vi(w.slot)], [w.name]], kicker: `${vi(w.slot)} · ${WTYPE(w)}`, title: w.name,
      tags: [ap != null ? `Xuyên giáp: ${AV[ap]} (${ap})` : "Xuyên giáp: chưa rõ", ...traits], img: w.img, shape: "wide" }));
    const grid = el("div", "wk2-dgrid");
    const spec = panel("Sổ tay chiến trường", "Thông số");
    const s = w.stats || {};
    const rows = w.slot === "grenade"
      ? [["Sát thương", s.damage, maxOf(same, (x) => x.stats?.damage)], ["Bán kính nổ", s["outer radius"], maxOf(same, (x) => x.stats?.["outer radius"]), s["outer radius"] != null ? s["outer radius"] + " m" : null], ["Thời gian kích nổ", s["fuse time"], maxOf(same, (x) => x.stats?.["fuse time"]), s["fuse time"] != null ? s["fuse time"] + " giây" : null]]
      : [["Sát thương", s.damage, maxOf(same, (x) => x.stats?.damage)], ["Băng đạn", s.capacity < 0 ? "Vô hạn" : s.capacity, s.capacity < 0 ? null : maxOf(same, (x) => x.stats?.capacity)], ["Tốc độ bắn", s["fire rate"], maxOf(same, (x) => x.stats?.["fire rate"]), s["fire rate"] != null ? nf.format(s["fire rate"]) + " phát/ph" : null],
        ["Sát thương/giây", dps(w), maxOf(same, dps)], ["Độ giật", s.recoil, maxOf(same, (x) => x.stats?.recoil)]];
    for (const [k, v] of Object.entries(s)) if (!["damage", "capacity", "fire rate", "recoil", "outer radius", "fuse time", "penetration"].includes(k)) rows.push([STAT[k] || k, v, null]);
    spec.append(bars(rows), kvRows([["Xuyên giáp", ap != null ? `${AV[ap]} (${ap})` : "Chưa rõ"], ["Warbond", w.warbond && w.warbond !== "None" ? w.warbond : "Có sẵn từ đầu"]]));
    spec.append(el("p", "wk2-note", "Thanh dài ngắn so với các " + vi(w.slot).toLowerCase() + " khác."));
    grid.append(spec);
    // Địch bắn được
    const side = panel("Xuyên giáp", "Bắn thủng được gì");
    side.append(apScale(ap));
    if (ap == null) side.append(el("p", "wk2-note", "Dữ liệu chưa ghi mức xuyên giáp của món này (thường là súng nổ, lửa hoặc điện)."));
    else {
      const full = [], weak = [], none = [];
      for (const e of D.enemies) { const m = mainAv(e), k = weakAv(e); if (m != null && ap > m) full.push(e); else if (k != null && ap > k) weak.push(e); else none.push(e); }
      const grp = (title, list, cls) => {
        if (!list.length) return;
        const b = el("div", "wk2-egroup " + cls); b.append(el("h4", null, `${title} · ${list.length}`));
        for (const [f, v] of Object.entries(FAC)) { const l = list.filter((e) => e.faction === f); if (!l.length) continue; const row = el("div", "wk2-erow"); row.append(el("small", null, v[0])); l.sort((a, b) => (a.health || 0) - (b.health || 0)).forEach((e) => row.append(enemyChip(e))); b.append(row); }
        side.append(b);
      };
      grp("Bắn thẳng vào thân", full, "full"); grp("Chỉ xuyên được điểm yếu", weak, "weak");
      side.append(el("p", "wk2-note", `Không xuyên được ${none.length} loại địch còn lại, phải dùng vũ khí hỗ trợ hoặc stratagem. Tính theo giáp trong bảng bộ phận của Helldivers Wiki.`));
    }
    grid.append(side);
    box.append(grid);
  }

  function stratDetail(box, s) {
    box.append(hero({ cr: [["Wiki", "#wiki"], ["Stratagem", "#wiki/stratagem"], [vi(s.group)], [s.full]], kicker: vi(s.group), title: s.full, img: s.icon, shape: "icon",
      tags: s.code ? [codeKeys(s.code)] : [] }));
    const grid = el("div", "wk2-dgrid");
    const p = panel("Hồ sơ", "Thông số");
    const same = D.armory.stratagems;
    p.append(bars([["Thời gian gọi", s.callIn, maxOf(same, (x) => x.callIn), s.callIn != null ? s.callIn + " giây" : null], ["Hồi", s.cooldown, maxOf(same, (x) => x.cooldown), s.cooldown != null ? fmtSec(s.cooldown) : null]]),
      kvRows([["Mã gọi", s.code ? codeKeys(s.code) : null], ["Số lần dùng", s.uses > 0 ? s.uses : "Không giới hạn"], ["Mở khóa", s.source]]));
    grid.append(p);
    const d = panel("Bộ Chân Lý chứng nhận", "Mô tả");
    if (s.desc) d.append(el("p", "wk2-text", T(s.desc)));
    const more = D.armory.stratagems.filter((x) => x.group === s.group && x !== s);
    if (more.length) { d.append(el("h4", "wk2-subh", "Cùng nhóm " + vi(s.group))); const g = el("div", "wk2-links"); more.forEach((x) => { const a = link(href("stratagem", x), "wk2-mlink"); a.append(imgTag(x.icon, "", ""), el("span", null, x.full)); g.append(a); }); d.append(g); }
    grid.append(d);
    box.append(grid);
  }

  function armorDetail(box, a) {
    const p = a.passive && D.passives.get(norm(a.passive));
    box.append(hero({ cr: [["Wiki", "#wiki"], ["Giáp", "#wiki/giap"], ["Giáp " + vi(a.type).toLowerCase()], [a.name]], kicker: "Giáp " + vi(a.type).toLowerCase(), title: a.name, img: a.img, shape: "tall",
      tags: a.passive ? ["Passive: " + a.passive] : [] }));
    const grid = el("div", "wk2-dgrid");
    const sp = panel("Sổ tay chiến trường", "Thông số");
    sp.append(bars([["Chỉ số giáp", a.armor, maxOf(D.armor, (x) => x.armor)], ["Tốc độ", a.speed, maxOf(D.armor, (x) => x.speed)], ["Hồi thể lực", a.stamina, maxOf(D.armor, (x) => x.stamina)]]),
      kvRows([["Loại", "Giáp " + vi(a.type).toLowerCase()], ["Nguồn", a.source ? a.source.replace(/^\[\[/, "") : null]]));
    if (a.desc) sp.append(el("p", "wk2-quote", "“" + T(a.desc).replace(/\[\[|\]\]/g, "") + "”"));
    grid.append(sp);
    const pp = panel("Passive", a.passive || "Không có passive");
    if (p) pp.append(el("p", "wk2-text", T(p.desc)));
    const same = D.armor.filter((x) => x.passive === a.passive && x !== a);
    if (same.length) { pp.append(el("h4", "wk2-subh", "Giáp cùng passive")); const g = el("div", "wk2-links"); same.forEach((x) => { const l = link(href("giap", x), "wk2-mlink tall"); l.append(imgTag(x.img, "", ""), el("span", null, x.name)); g.append(l); }); pp.append(g); }
    grid.append(pp);
    box.append(grid);
  }

  function boosterDetail(box, b) {
    box.append(hero({ cr: [["Wiki", "#wiki"], ["Booster", "#wiki/booster"], [b.name]], kicker: "Booster", title: b.name, img: b.icon, shape: "icon" }));
    const p = panel("Tác dụng", "Booster này làm gì");
    p.append(el("p", "wk2-text", T(b.effect)), kvRows([["Mở khóa", b.source]]));
    const grid = el("div", "wk2-dgrid one"); grid.append(p); box.append(grid);
  }

  function enemyPage(box, e) {
    const m = mainAv(e), k = weakAv(e);
    box.append(hero({ cr: [["Wiki", "#wiki"], ["Địch", "#wiki/dich"], [FAC[e.faction][0]], [e.name]], kicker: FAC[e.faction][0], title: e.name, color: FAC[e.faction][1],
      tags: [e.health ? "Máu " + nf.format(e.health) : null, m != null ? "Giáp thân: " + AV[m] : null, DIFFN(e) ? "Xuất hiện từ " + DIFFN(e) : null].filter(Boolean) }));
    const [fig, body] = enemyDetail(e, false);
    const grid = el("div", "wk2-dgrid enemy");
    const left = panel("Ảnh chỉ điểm", "Bắn vào đâu"); left.append(fig);
    const right = panel("Hồ sơ địch", "Điểm yếu & bộ phận"); right.append(body);
    grid.append(left, right);
    // Vũ khí cá nhân xuyên được điểm yếu (đủ sát thương), xếp theo sát thương/giây
    const guns = [...D.armory.primaries, ...D.armory.secondaries].filter((w) => w.type !== "Melee" && apOf(w) != null && k != null && apOf(w) > k).sort((a, b) => (a.slot === b.slot ? 0 : a.slot === "primary" ? -1 : 1) || apOf(b) - apOf(a) || (b.stats?.damage || 0) - (a.stats?.damage || 0)).slice(0, 12);
    const g = panel("Bộ Chỉ Huy gợi ý", "Vũ khí cá nhân xuyên được điểm yếu", "wide");
    if (k != null) g.append(el("p", "wk2-note", `Điểm yếu mỏng nhất: ${AV[k]} (${k}). Cần súng xuyên từ mức ${k + 1} trở lên để ăn đủ sát thương${m != null && m !== k ? `; bắn thẳng vào thân cần mức ${m + 1}+` : ""}.`));
    if (guns.length) { const l = el("div", "wk2-links"); guns.forEach((w) => { const a = link(href("vu-khi", w), "wk2-mlink wide"); a.append(imgTag(w.img, "", ""), el("span", null, w.name), el("small", null, `${vi(w.slot)} · xuyên ${apOf(w)}${w.stats?.damage ? " · " + nf.format(w.stats.damage) + " sát thương" : ""}`)); l.append(a); }); g.append(l); }
    else g.append(el("p", "wk2-text", "Súng chính và súng phụ đều không xuyên nổi. Mang vũ khí hỗ trợ chống tăng (Recoilless, Quasar, EAT, Spear…) hoặc dùng stratagem tấn công."));
    grid.append(g);
    box.append(grid);
  }

  // ---------- Điều hướng ----------
  async function render() {
    const parts = (location.hash || "").slice(1).split("/");
    if (parts[0] !== "wiki") return;
    const box = $("#wk-body");
    try { await load(); } catch { box.replaceChildren(el("p", "muted", "Không tải được dữ liệu Wiki. Thử tải lại trang.")); return; }
    box.replaceChildren();
    const cat = CATS[parts[1]] ? parts[1] : null;
    if (!cat) renderHome(box);
    else if (!parts[2]) renderList(box, cat);
    else {
      const x = findBy(cat, decodeURIComponent(parts[2]));
      if (!x) { box.append(hero({ cr: [["Wiki", "#wiki"], [CATS[cat].title, href(cat)]], title: "Không tìm thấy", desc: "Món này không có trong dữ liệu (có thể đã đổi tên)." })); }
      else ({ giap: armorDetail, "vu-khi": weaponDetail, stratagem: stratDetail, booster: boosterDetail, dich: enemyPage })[cat](box, x);
    }
    box.classList.remove("wk2-in"); void box.offsetWidth; box.classList.add("wk2-in");
  }

  // Cho tab Quân Trang / Điểm Yếu dùng chung thẻ điểm yếu địch
  window.HD2Wiki = { load, data: () => D, partVi, AV, enemies: () => D.enemies, enemyCard: (name) => { const e = D.enemies.find((x) => x.name === name); return e ? enemyDetail(e, true) : null; } };
  // Cho tab khác mở thẳng một mục Wiki
  window.openWiki = (cat, filter) => { const c = OLD[cat] || cat; if (filter) Object.assign(ls(c), { f: filter, sub: "all", q: "" }); location.hash = "#wiki/" + c; };

  window.addEventListener("hashchange", render);
  render();
})();
