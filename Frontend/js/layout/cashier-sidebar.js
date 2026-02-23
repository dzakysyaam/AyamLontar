import { signOut, getUser } from "../auth.js";

/* ================= DATE & TIME ================= */
function formatDate(d) {
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  }); 
}

function formatTime(d) {
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function startDateTime() {
  const dateHeader = document.getElementById("currentDateHeader");
  const datePage   = document.getElementById("currentDatePage");
  const timeEl     = document.getElementById("currentTime");

  const tick = () => {
    const now = new Date();
    if (dateHeader) dateHeader.textContent = formatDate(now);
    if (datePage)   datePage.textContent   = formatDate(now);
    if (timeEl)     timeEl.textContent     = formatTime(now);
  };

  tick();
  setInterval(tick, 1000);
}

/* ================= MAIN ================= */
document.addEventListener("DOMContentLoaded", async () => {
  const header  = document.getElementById("cashierHeader");
  const sidebar = document.getElementById("cashierSidebar");
  const app     = document.getElementById("app");

  if (!header || !sidebar || !app) {
    console.error("Layout missing");
    return;
  }

  const user = await getUser();
  let sidebarOpen = true;

  /* ===== HEADER ===== */
  header.innerHTML = `
    <div class="h-full px-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button
          id="btnToggleSidebar"
          class="p-2 rounded hover:bg-gray-100 text-lg"
        >☰</button>

        <div class="leading-tight">
          <div class="font-bold text-lg">AyamLoncat POS</div>
          <div id="currentDateHeader" class="text-xs text-gray-500"></div>
        </div>
      </div>

      <div class="flex items-center gap-4 text-sm">
        <div class="text-right">
          <div class="font-medium">${user.username}</div>
          <div id="currentTime" class="text-xs text-gray-500"></div>
        </div>

        <button id="btnLogout" class="btn-ghost text-red-600">
          Keluar
        </button>
      </div>
    </div>
  `;

  document.getElementById("btnLogout").onclick = async () => {
    await signOut();
    location.href = "/auth.html";
  };

  /* ===== SIDEBAR ===== */
  sidebar.innerHTML = `
    <nav class="p-3 space-y-1 text-sm">
      <button data-page="pos" class="nav-item w-full text-left px-3 py-2 rounded hover:bg-gray-100">POS</button>
      <button data-page="orders" class="nav-item w-full text-left px-3 py-2 rounded hover:bg-gray-100">Transaksi</button>
      <button data-page="payment" class="nav-item w-full text-left px-3 py-2 rounded hover:bg-gray-100">Pesanan</button>
      <!-- <button data-page="shift" class="nav-item w-full text-left px-3 py-2 rounded hover:bg-gray-100">Shift Kasir</button> -->
    </nav>
  `;

  /* ===== PAGE TITLE (DINAMIS) ===== */
  app.insertAdjacentHTML(
    "afterbegin",
    `
    <div class="mb-4">
      <h1 id="pageTitle" class="text-xl font-semibold">POS</h1>
      <div id="currentDatePage" class="text-sm text-gray-500"></div>
    </div>
    `
  );

  /* ===== TOGGLE SIDEBAR ===== */
  document.getElementById("btnToggleSidebar").onclick = () => {
    sidebarOpen = !sidebarOpen;
    sidebar.classList.toggle("hidden", !sidebarOpen);
  };

  startDateTime();
});
