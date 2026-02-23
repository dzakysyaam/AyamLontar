import { api } from "../../../api.js";
import Chart from "https://esm.sh/chart.js@4.4.1/auto";

let date = new Date();
let period = "daily";
let loading = true;

let rows = [];
let grouped = {};
let totalTx = 0;
let totalAmount = 0;

let chartInstance = null;

export async function render(container) {
  container.innerHTML = `
    <div class="page">
      <div class="header">
        <div>
          <h1>Metode Pembayaran</h1>
          <p>Distribusi transaksi berdasarkan metode pembayaran</p>
        </div>

        <div class="toolbar">
          <select id="periodSelect" class="input" style="width:auto">
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly" selected>Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>

          <input type="date" id="dateInput" class="input" style="width:auto" />
          <button id="refreshBtn" class="btn-ghost">Refresh</button>
          <button id="exportBtn" class="btn-primary">Export Excel</button>
        </div>
      </div>

      <div class="stats">
        <div class="stat">
          <small style="margin-right: 5px;">Total Transaksi</small>
          <strong id="totalTx">0</strong>
        </div>
        <div class="stat">
          <small style="margin-right: 5px;">Total Nominal</small>
          <strong id="totalAmount">Rp 0</strong>
        </div>
        <div class="stat">
          <small style="margin-right: 5px;">Metode Terbanyak</small>
          <strong id="topMethod">-</strong>
        </div>
      </div>

      <div class="card p-4">
        <h3 class="font-semibold mb-4">Grafik Metode Pembayaran</h3>
        <div style="display: flex; justify-content: center; align-items: center; max-width: 400px; margin: 0 auto;">
          <canvas id="chart" style="max-height: 250px;"></canvas>
        </div>
      </div>

      <div class="card p-4">
        <h3 class="font-semibold mb-2">Detail</h3>
        <div id="tableWrapper"></div>
      </div>
    </div>
  `;

  const dateInput = container.querySelector("#dateInput");
  const periodSelect = container.querySelector("#periodSelect");
  const refreshBtn = container.querySelector("#refreshBtn");
  const exportBtn = container.querySelector("#exportBtn");

  dateInput.valueAsDate = date;
  periodSelect.value = period;

  periodSelect.onchange = () => {
    period = periodSelect.value;
    load(container);
  };

  dateInput.onchange = () => {
    date = new Date(dateInput.value);
    load(container);
  };

  refreshBtn.onclick = () => load(container);
  exportBtn.onclick = () => exportToExcel(container);

  await load(container);
}

async function load(container) {
  loading = true;
  renderTable(container);

  const { start, end } = rangeByPeriod(date, period);
  const startDate = start.split("T")[0];
  const endDate = end.split("T")[0];

  try {
    const data = await api(
      `/api/orders/payment-report?start_date=${startDate}&end_date=${endDate}`,
    );

    rows = data || [];
    totalTx = rows.length;
    totalAmount = rows.reduce(
      (s, r) => s + Number(r.total_amount || r.payment_amount || 0),
      0,
    );

    grouped = group(rows);
    loading = false;

    renderStats(container);
    renderChart(container);
    renderTable(container);
  } catch (error) {
    console.error("Error loading payment report:", error);
    alert(
      "Gagal memuat metode pembayaran: " + (error.message || "Unknown error"),
    );
    loading = false;
    renderTable(container);
  }
}

function group(list) {
  const map = {};
  list.forEach((r) => {
    const m = (r.payment_method || "unknown").toLowerCase();
    if (!map[m]) map[m] = { count: 0, amount: 0 };
    map[m].count += 1;
    map[m].amount += Number(r.total_amount || r.payment_amount || 0);
  });
  return map;
}

function renderStats(container) {
  const totalTxEl = container.querySelector("#totalTx");
  const totalAmountEl = container.querySelector("#totalAmount");
  const topMethodEl = container.querySelector("#topMethod");

  totalTxEl.textContent = totalTx;
  totalAmountEl.textContent = formatCurrency(totalAmount);

  const entries = Object.entries(grouped);
  if (entries.length === 0) {
    topMethodEl.textContent = "-";
    return;
  }
  entries.sort((a, b) => b[1].count - a[1].count);
  topMethodEl.textContent = `${pretty(a0(entries[0][0]))} (${
    entries[0][1].count
  })`;
}

function renderChart(container) {
  const canvas = container.querySelector("#chart");
  const labels = Object.keys(grouped).map(pretty);
  const values = Object.values(grouped).map((v) => v.count);

  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          label: "Transaksi",
          data: values,
          backgroundColor: [
            "rgba(234, 88, 12, 0.8)",
            "rgba(59, 130, 246, 0.8)",
            "rgba(16, 185, 129, 0.8)",
            "rgba(139, 92, 246, 0.8)",
            "rgba(236, 72, 153, 0.8)",
          ],
          borderWidth: 2,
          borderColor: "#fff",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1.5,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            padding: 12,
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const label = context.label || "";
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage =
                total > 0 ? ((value / total) * 100).toFixed(1) : 0;
              return `${label}: ${value} (${percentage}%)`;
            },
          },
        },
      },
    },
  });
}

function renderTable(container) {
  const wrap = container.querySelector("#tableWrapper");
  if (loading) {
    wrap.innerHTML = `<div class="loading">Loading...</div>`;
    return;
  }

  const entries = Object.entries(grouped);
  if (entries.length === 0) {
    wrap.innerHTML = `<div class="empty">Tidak ada transaksi pada periode ini</div>`;
    return;
  }

  entries.sort((a, b) => b[1].count - a[1].count);

  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Metode</th>
          <th>Jumlah Transaksi</th>
          <th>Total Nominal</th>
          <th>Rata-rata</th>
        </tr>
      </thead>
      <tbody>
        ${entries
          .map(
            ([k, v]) => `
          <tr>
            <td>${pretty(k)}</td>
            <td>${v.count}</td>
            <td>${formatCurrency(v.amount)}</td>
            <td>${formatCurrency(v.count ? v.amount / v.count : 0)}</td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function rangeByPeriod(baseDate, p) {
  const d = new Date(baseDate);
  let startDate, endDate;

  if (p === "daily") {
    startDate = new Date(d.setHours(0, 0, 0, 0));
    endDate = new Date(d.setHours(23, 59, 59, 999));
  } else if (p === "weekly") {
    const dd = new Date(d);
    const day = dd.getDay() || 7;
    startDate = new Date(dd.setDate(dd.getDate() - day + 1));
    startDate.setHours(0, 0, 0, 0);
    endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);
  } else if (p === "monthly") {
    startDate = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
    endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
  } else {
    startDate = new Date(d.getFullYear(), 0, 1, 0, 0, 0, 0);
    endDate = new Date(d.getFullYear(), 11, 31, 23, 59, 59, 999);
  }

  return { start: startDate.toISOString(), end: endDate.toISOString() };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value || 0));
}

function pretty(k) {
  const map = {
    cash: "Cash",
    midtrans: "QRIS",
  };
  return map[k] || k.toUpperCase();
}

function a0(x) {
  return x;
}

async function exportToExcel(container) {
  if (rows.length === 0) {
    alert("Tidak ada data untuk diekspor");
    return;
  }

  if (typeof XLSX === "undefined") {
    const script = document.createElement("script");
    script.src =
      "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
    script.onload = () => performExport();
    document.head.appendChild(script);
  } else {
    performExport();
  }

  function performExport() {
    const summaryData = [
      { Metrik: "Total Transaksi", Nilai: totalTx },
      { Metrik: "Total Nominal", Nilai: totalAmount },
    ];

    const entries = Object.entries(grouped);
    entries.sort((a, b) => b[1].count - a[1].count);

    if (entries.length > 0) {
      summaryData.push({
        Metrik: "Metode Terbanyak",
        Nilai: `${pretty(entries[0][0])} (${entries[0][1].count})`,
      });
    }

    const cashData = grouped.cash || { count: 0, amount: 0 };
    const qrisData = grouped.midtrans || { count: 0, amount: 0 };

    summaryData.push(
      { Metrik: "Total Transaksi Cash", Nilai: cashData.count },
      { Metrik: "Total Transaksi QRIS", Nilai: qrisData.count },
    );

    const detailData = entries.map(([k, v]) => ({
      Metode: pretty(k),
      "Jumlah Transaksi": v.count,
      "Total Nominal": v.amount,
      "Rata-rata": v.count ? v.amount / v.count : 0,
    }));

    const transactionData = rows.map((r) => ({
      "Order Number": r.order_number || "-",
      "Metode Pembayaran": pretty(
        (r.payment_method || "unknown").toLowerCase(),
      ),
      "Total Nominal": r.total_amount || r.payment_amount || 0,
      Tanggal: r.created_at
        ? new Date(r.created_at).toLocaleString("id-ID")
        : "-",
    }));

    const wb = XLSX.utils.book_new();

    /* === SHEET: RANGKUMAN === */
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    wsSummary["!cols"] = [
      { wch: 30 }, // Metrik
      { wch: 22 }, // Nilai
    ];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Rangkuman");

    /* === SHEET: DETAIL METODE === */
    const wsDetail = XLSX.utils.json_to_sheet(detailData);
    wsDetail["!cols"] = [
      { wch: 20 }, // Metode
      { wch: 22 }, // Jumlah Transaksi
      { wch: 22 }, // Total Nominal
      { wch: 20 }, // Rata-rata
    ];
    XLSX.utils.book_append_sheet(wb, wsDetail, "Detail Metode");

    /* === SHEET: DETAIL TRANSAKSI === */
    const wsTransactions = XLSX.utils.json_to_sheet(transactionData);
    wsTransactions["!cols"] = [
      { wch: 22 }, // Order Number
      { wch: 24 }, // Metode Pembayaran
      { wch: 22 }, // Total Nominal
      { wch: 26 }, // Tanggal
    ];
    XLSX.utils.book_append_sheet(wb, wsTransactions, "Detail Transaksi");

    const periodText =
      period === "daily"
        ? "Harian"
        : period === "weekly"
          ? "Mingguan"
          : period === "monthly"
            ? "Bulanan"
            : "Tahunan";

    const { start } = rangeByPeriod(date, period);
    const startDate = start.split("T")[0].replace(/-/g, "_");

    const filename = `Metode_Pembayaran_${periodText}_${startDate}.xlsx`;
    XLSX.writeFile(wb, filename);
  }
}
