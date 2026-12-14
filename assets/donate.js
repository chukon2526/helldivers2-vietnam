// Nút Ủng hộ/Donate: chạy riêng, không phụ thuộc các phần khác của trang
(() => {
  const open = () => { const d = document.getElementById("donate"); if (!d) return; if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); };
  const close = () => { const d = document.getElementById("donate"); if (d) d.close ? d.close() : d.removeAttribute("open"); };
  document.addEventListener("click", (e) => {
    if (e.target.closest(".donate-btn")) { e.preventDefault(); open(); return; }
    if (e.target.closest("#donate-close") || e.target.id === "donate") close();
  });
})();
