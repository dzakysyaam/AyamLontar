import { requireAuth, getUserRole } from "../../auth.js";

await requireAuth();

const app = document.getElementById("app");
const title = document.getElementById("pageTitle");

// --- Realtime clock (header) ---
const clockEl = document.getElementById("clock");
function formatClock(d) {
  // WIB style: HH:MM:SS • DD/MM/YYYY
  const pad = (n) => String(n).padStart(2, "0");
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  const dd = pad(d.getDate());
  const mo = pad(d.getMonth() + 1);
  const yy = d.getFullYear();
  return `${hh}:${mm}:${ss} • ${dd}/${mo}/${yy}`;
}
function tick() {
  if (!clockEl) return;
  clockEl.textContent = formatClock(new Date());
}
tick();
setInterval(tick, 1000);

const routes = {
  dashboard: { title: "Dashboard", load: () => import("./dashboard.js") },
  "konfirmasi-pembayaran": {
    title: "Status Transaksi",
    load: () => import("./konfirmasi-pembayaran.js"),
  },
  "menu/kategori": {
    title: "Kategori Menu",
    load: () => import("./menu/kategori.js"),
  },
  "menu/daftar-menu": {
    title: "Daftar Menu",
    load: () => import("./menu/daftar-menu.js"),
  },
  "menu/stok-menu": {
    title: "Stok Menu",
    load: () => import("./menu/stok-menu.js"),
  },
  "laporan/rangkuman-penjualan": {
    title: "Rangkuman Penjualan",
    load: () => import("./laporan/rangkuman-penjualan.js"),
  },
  "laporan/detail-penjualan": {
    title: "Daftar Transaksi",
    load: () => import("./laporan/detail-penjualan.js"),
  },
  "laporan/metode-pembayaran": {
    title: "Metode Pembayaran",
    load: () => import("./laporan/metode-pembayaran.js"),
  },
  "laporan/pembatalan-pesanan": {
    title: "Pembatalan Pesanan",
    load: () => import("./laporan/pembatalan-pesanan.js"),
  },
  "absensi/DaftarKehadiran": {
    title: "Daftar Kehadiran",
    load: () => import("./absensi/DaftarKehadiran.js"),
  },
  "absensi/karyawan": {
    title: "Data Karyawan",
    load: () => import("./absensi/karyawan.js"),
  },
  "Cabang/PendapatanCabang": {
    title: "Pendapatan Cabang",
    load: () => import("./Cabang/PendapatanCabang.js"),
  },
  promosi: { title: "Promosi", load: () => import("./promosi.js") },
  "manage-staff": {
    title: "Kelola Staff",
    load: () => import("./manage-staff.js"),
  },
  settings: { title: "Pengaturan", load: () => import("./settings.js") },
};

async function loadPage(key) {
  const route = routes[key];
  if (!route) return;

  title.textContent = route.title;
  app.innerHTML = "";

  const page = await route.load();
  page.render(app);

  setActiveNav(key);
}

function setActiveNav(key) {
  document.querySelectorAll("[data-page]").forEach((el) => {
    el.classList.toggle("bg-gray-100", el.dataset.page === key);
  });
}

document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-page]");
  if (!link) return;
  loadPage(link.dataset.page);
});

loadPage("dashboard");
