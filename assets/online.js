// Đếm người đang xem trên header: "37 Helldivers đang truy cập vào hệ thống".
// Mỗi trình duyệt có một mã ngẫu nhiên (không gắn với người dùng), báo danh lên /api/online 45 giây/lần
// khi trang đang hiện; tắt trang hoặc chuyển tab thì báo rời đi để số giảm ngay. Lỗi hoặc quá tải thì dòng đếm tự ẩn.
(() => {
  const box = document.getElementById("online");
  const num = document.getElementById("online-n");
  if (!box || !num || !window.fetch) return;
  const KEY = "hd2vn-online-id";
  let id = "";
  try { id = localStorage.getItem(KEY) || ""; } catch {}
  if (!/^[a-z0-9]{8,32}$/.test(id)) {
    const a = crypto.getRandomValues(new Uint8Array(12));
    id = [...a].map((x) => "abcdefghijklmnopqrstuvwxyz0123456789"[x % 36]).join("");
    try { localStorage.setItem(KEY, id); } catch {}
  }
  const EVERY = 45000;
  let last = 0, timer = null, fails = 0;
  const fmt = new Intl.NumberFormat("vi-VN");

  async function ping() {
    if (document.hidden) return;
    last = Date.now();
    try {
      const r = await fetch("/api/online", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
      if (!r.ok) throw new Error(r.status);
      const { n } = await r.json();
      if (!(n > 0)) throw new Error("bad");
      num.textContent = fmt.format(n);
      box.hidden = false; fails = 0;
    } catch {
      if (++fails >= 2) box.hidden = true;
    }
  }
  function schedule() { clearInterval(timer); timer = setInterval(ping, EVERY); }

  // Báo rời đi ngay khi tắt trang / chuyển tab, để số người giảm liền thay vì chờ hết hạn
  let gone = false;
  function leave() {
    if (gone) return; gone = true;
    const body = JSON.stringify({ id, leave: true });
    if (!(navigator.sendBeacon && navigator.sendBeacon("/api/online", new Blob([body], { type: "application/json" }))))
      fetch("/api/online", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) leave();
    else { gone = false; ping(); }
  });
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", (e) => { if (e.persisted) { gone = false; ping(); } });
  ping(); schedule();
})();
