import { api } from "../../../api.js";
import { customAlert } from "../../../utils/dialog.js";

/* ================= STATE ================= */
let period = "daily";
let baseDate = new Date();
let startDate = new Date();
let endDate = new Date();

let transactions = [];
let loading = true;
let tableWrapper = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="page">

      <div class="header">
        <div>
          <h1>Daftar Seluruh Transaksi</h1>
        </div>

        <div class="toolbar">
          <input type="date" id="dateInput" class="input" style="width:auto">
          <button id="refreshBtn" class="btn-ghost">Refresh</button>
          <button id="exportBtn" class="btn-primary">Export Excel</button>
        </div>
      </div>

      <!-- TAB PERIODE -->
      <div class="tabs" style="margin-bottom:12px">
        <button data-period="daily" class="active">Harian</button>
        <button data-period="weekly">Mingguan</button>
        <button data-period="monthly">Bulanan</button>
        <button data-period="yearly">Tahunan</button>
      </div>

      <div id="tableWrapper"></div>

    </div>
  `;

  tableWrapper = container.querySelector("#tableWrapper");

  const dateInput = container.querySelector("#dateInput");
  const refreshBtn = container.querySelector("#refreshBtn");
  const exportBtn = container.querySelector("#exportBtn");

  dateInput.valueAsDate = baseDate;

  dateInput.onchange = (e) => {
    baseDate = new Date(e.target.value);
    applyPeriod();
    load(container);
  };

  refreshBtn.onclick = () => load(container);
  exportBtn.onclick = exportToExcel;

  container.querySelectorAll("[data-period]").forEach((btn) => {
    btn.onclick = () => {
      container
        .querySelectorAll("[data-period]")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      period = btn.dataset.period;
      applyPeriod();
      load(container);
    };
  });

  applyPeriod();
  await load(container);
}

/* ================= PERIOD ================= */
function applyPeriod() {
  const d = new Date(baseDate);

  if (period === "daily") {
    startDate = new Date(d);
    endDate = new Date(d);
  } else if (period === "weekly") {
    const day = d.getDay() || 7;
    startDate = new Date(d);
    startDate.setDate(d.getDate() - day + 1);
    endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
  } else if (period === "monthly") {
    startDate = new Date(d.getFullYear(), d.getMonth(), 1);
    endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  } else if (period === "yearly") {
    startDate = new Date(d.getFullYear(), 0, 1);
    endDate = new Date(d.getFullYear(), 11, 31);
  }
}

/* ================= LOAD ================= */
async function load(container) {
  loading = true;
  renderTable(container);

  try {
    let allOrders = [];
    let offset = 0;
    const limit = 500;
    let hasMore = true;

    while (hasMore) {
      const data = await api(
        `/api/orders?start_date=${formatDate(startDate)}&end_date=${formatDate(
          endDate,
        )}&limit=${limit}&offset=${offset}&include_items=true`,
      );

      if (!data || data.length === 0) {
        hasMore = false;
      } else {
        allOrders = allOrders.concat(data);
        offset += limit;
        if (data.length < limit) hasMore = false;
      }
    }

    transactions = allOrders;
  } catch (e) {
    await customAlert("Gagal memuat daftar transaksi", "Error");
    transactions = [];
  }

  loading = false;
  renderTable(container);
}

/* ================= TABLE ================= */
function renderTable(container) {
  const wrapper = container
    ? container.querySelector("#tableWrapper")
    : tableWrapper;

  if (loading) {
    wrapper.innerHTML = `<div class="loading">Loading...</div>`;
    return;
  }

  if (!transactions.length) {
    wrapper.innerHTML = `<div class="empty">Tidak ada transaksi</div>`;
    return;
  }

  wrapper.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Order Number</th>
          <th>Kasir</th>
          <th>Item</th>
          <th>Metode Pembayaran</th>
          <th>Status</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${transactions.map(renderRow).join("")}
      </tbody>
    </table>
  `;
}

function renderRow(t) {
  const items =
    (t.items || []).map((i) => `${i.menu_name} x${i.quantity}`).join("<br>") ||
    "-";

  const statusColor = getStatusColor(t.status);

  return `
    <tr>
      <td>${formatTime(t.created_at)}</td>
      <td>${t.order_number || "-"}</td>
      <td>${t.full_name || t.username || "-"}</td>
      <td>${items}</td>
      <td><strong>${prettyPaymentMethod(t.payment_method)}</strong></td>
      <td>
        <span style="
          background:${statusColor};
          color:#fff;
          padding:2px 8px;
          border-radius:4px;
          font-size:0.75rem">
          ${prettyStatus(t.status)}
        </span>
      </td>
      <td style="font-weight:600">${formatCurrency(t.total_amount)}</td>
    </tr>
  `;
}

/* ================= EXPORT ================= */
async function exportToExcel() {
  if (!transactions.length) {
    await customAlert("Tidak ada data untuk diekspor", "Info");
    return;
  }

  if (typeof XLSX === "undefined") {
    const s = document.createElement("script");
    s.src = "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
    s.onload = doExport;
    document.head.appendChild(s);
  } else doExport();

  function doExport() {
  const rows = transactions.map((t) => ({
    Waktu: formatTime(t.created_at),
    Order: t.order_number,
    Kasir: t.full_name || t.username || "-",
    Item: (t.items || [])
      .map((i) => `${i.menu_name} x${i.quantity}`)
      .join(", "),
    Pembayaran: prettyPaymentMethod(t.payment_method),
    Status: prettyStatus(t.status),
    Total: t.total_amount,
  }));

  const wb = XLSX.utils.book_new();

  const sheet = XLSX.utils.json_to_sheet(rows);

  // Damassdev
  sheet["!cols"] = [
    { wch: 20 }, // Waktu
    { wch: 20 }, // Order
    { wch: 18 }, // Kasir
    { wch: 40 }, // Item (paling panjang)
    { wch: 20 }, // Pembayaran
    { wch: 15 }, // Status
    { wch: 18 }, // Total
  ];

  XLSX.utils.book_append_sheet(wb, sheet, "Data");

  XLSX.writeFile(
    wb,
    `Daftar_Transaksi_${formatDate(startDate)}_sampai_${formatDate(
      endDate
    )}.xlsx`
  );
}

}

/* ================= UTIL ================= */
function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function formatTime(t) {
  return new Date(t).toLocaleString("id-ID");
}

function formatCurrency(v) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(v || 0));
}

function prettyPaymentMethod(m) {
  return m === "midtrans" ? "QRIS" : m?.toUpperCase() || "-";
}

function prettyStatus(s) {
  const map = {
    pending: "Menunggu",
    completed: "Selesai",
    cancelled: "Dibatalkan",
  };
  return map[s] || s;
}

function getStatusColor(s) {
  const map = {
    pending: "#f59e0b",
    completed: "#10b981",
    cancelled: "#ef4444",
  };
  return map[s] || "#6b7280";
}
