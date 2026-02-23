import { api } from "../../../api.js";
import { customAlert } from "../../../utils/dialog.js";

/* ================= STATE ================= */
let period = "daily";
let baseDate = new Date();
let startDate = new Date();
let endDate = new Date();

let data = [];
let loading = true;
let tableWrapper = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="page">

      <div class="header">
        <div>
          <h1>Pembatalan Pesanan</h1>
          <p>Daftar transaksi yang dibatalkan</p>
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
    const orders = await api(
      `/api/orders?start_date=${formatDate(
        startDate,
      )}&end_date=${formatDate(endDate)}&status=cancelled&limit=500`,
    );

    data = (orders || []).map((order) => {
      let reason = "-";
      if (order.notes) {
        const m = order.notes.match(/\[DIBATALKAN[:\s]*(.+?)\]/i);
        if (m && m[1]) reason = m[1].trim();
      }

      return {
        ...order,
        cancel_reason: reason,
        employee: order.full_name || order.username || "-",
        total: order.total_amount || 0,
      };
    });
  } catch (e) {
    await customAlert("Gagal memuat pembatalan pesanan", "Error");
    data = [];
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

  if (!data.length) {
    wrapper.innerHTML = `<div class="empty">Tidak ada pembatalan pesanan</div>`;
    return;
  }

  wrapper.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Order Number</th>
          <th>Kasir</th>
          <th>Alasan</th>
          <th>Status</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${data.map(renderRow).join("")}
      </tbody>
    </table>
  `;
}

function renderRow(d) {
  return `
    <tr>
      <td>${formatTime(d.created_at)}</td>
      <td>${d.order_number || "-"}</td>
      <td>${d.employee}</td>
      <td>${d.cancel_reason}</td>
      <td>
        <span style="
          background:#ef4444;
          color:white;
          padding:2px 8px;
          border-radius:4px;
          font-size:0.75rem">
          Dibatalkan
        </span>
      </td>
      <td style="font-weight:600">${formatCurrency(d.total)}</td>
    </tr>
  `;
}

/* ================= EXPORT EXCEL ================= */
async function exportToExcel() {
  if (!data.length) {
    await customAlert("Tidak ada data untuk diekspor", "Info");
    return;
  }

  if (typeof XLSX === "undefined") {
    const script = document.createElement("script");
    script.src =
      "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
    script.onload = () => doExport();
    document.head.appendChild(script);
  } else {
    doExport();
  }

  function doExport() {
    const periodText =
      period === "daily"
        ? "Harian"
        : period === "weekly"
          ? "Mingguan"
          : period === "monthly"
            ? "Bulanan"
            : "Tahunan";

    const meta = [
      { Keterangan: "Periode", Nilai: periodText },
      { Keterangan: "Tanggal Awal", Nilai: formatDate(startDate) },
      { Keterangan: "Tanggal Akhir", Nilai: formatDate(endDate) },
      { Keterangan: "Total Pembatalan", Nilai: data.length },
    ];

    const rows = data.map((d) => ({
      Waktu: formatTime(d.created_at),
      "Order Number": d.order_number,
      Kasir: d.employee,
      Alasan: d.cancel_reason,
      Status: "Dibatalkan",
      Total: d.total,
    }));

    const wb = XLSX.utils.book_new();

    // Damassdev
    const wsMeta = XLSX.utils.json_to_sheet(meta);
    wsMeta["!cols"] = [
      { wch: 30 }, // Keterangan
      { wch: 22 }, // Nilai
    ];

    const wsData = XLSX.utils.json_to_sheet(rows);
    wsData["!cols"] = [
      { wch: 20 }, // Waktu
      { wch: 22 }, // Order Number
      { wch: 18 }, // Kasir
      { wch: 40 }, // Alasan (panjang)
      { wch: 16 }, // Status
      { wch: 18 }, // Total
    ];

    XLSX.utils.book_append_sheet(wb, wsMeta, "Info Laporan");
    XLSX.utils.book_append_sheet(wb, wsData, "Pembatalan Pesanan");

    const filename = `Pembatalan_${periodText}_${formatDate(
      startDate,
    )}_sampai_${formatDate(endDate)}.xlsx`;

    XLSX.writeFile(wb, filename);
  }
}

/* ================= UTIL ================= */
function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function formatTime(datetime) {
  return new Date(datetime).toLocaleString("id-ID");
}

function formatCurrency(v) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(v || 0));
}
