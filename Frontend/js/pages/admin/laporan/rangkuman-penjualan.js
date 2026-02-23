import { api } from "../../../api.js";
import Chart from "https://esm.sh/chart.js@4.4.1/auto";

/* ================= STATE ================= */
let period = "daily";
let baseDate = new Date();
let startDate = new Date();
let endDate = new Date();

let orders = [];
let totalRevenue = 0;
let totalTransactions = 0;
let chartInstance = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="page space-y-6">

      <!-- HEADER -->
      <div class="header flex justify-between items-center">
        <div>
          <h1 class="text-xl font-semibold">Rangkuman Penjualan</h1>
          <p class="text-gray-400">Pendapatan berdasarkan periode</p>
        </div>

        <div class="flex gap-2 items-center">
          <input type="date" id="dateInput" class="input">
          <button id="exportBtn" class="btn-primary w-full">Export Excel</button>
        </div>
      </div>

      <!-- PERIOD -->
      <div class="tabs">
        <button data-period="daily" class="active">Harian</button>
        <button data-period="weekly">Mingguan</button>
        <button data-period="monthly">Bulanan</button>
        <button data-period="yearly">Tahunan</button>
      </div>

      <!-- STATS -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <div class="text-gray-400 text-sm">Total Pendapatan</div>
          <div id="totalRevenue" class="text-2xl font-bold">Rp 0</div>
        </div>

        <div class="card p-4">
          <div class="text-gray-400 text-sm">Total Transaksi</div>
          <div id="totalTransactions" class="text-2xl font-bold">0</div>
        </div>

        <div class="card p-4">
          <div class="text-gray-400 text-sm">Rata-rata / Transaksi</div>
          <div id="avgRevenue" class="text-2xl font-bold">Rp 0</div>
        </div>
      </div>

      <!-- CHART -->
      <div class="card p-6">
        <h3 id="chartTitle" class="font-semibold mb-4">Grafik Pendapatan</h3>
        <div style="height: 360px">
          <canvas id="chart"></canvas>
        </div>
      </div>

    </div>
  `;

  document.getElementById("dateInput").valueAsDate = baseDate;

  document.getElementById("dateInput").onchange = (e) => {
    baseDate = new Date(e.target.value);
    applyPeriod();
    load();
  };

  document.getElementById("exportBtn").onclick = exportToExcel;

  document.querySelectorAll("[data-period]").forEach((btn) => {
    btn.onclick = () => {
      document
        .querySelectorAll("[data-period]")
        .forEach((b) => b.classList.remove("active"));

      btn.classList.add("active");
      period = btn.dataset.period;

      applyPeriod();
      load();
    };
  });

  applyPeriod();
  await load();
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
async function load() {
  orders = await api(
    `/api/orders?status=completed&start_date=${fmt(startDate)}&end_date=${fmt(endDate)}&limit=500`,
  );

  totalTransactions = orders.length;
  totalRevenue = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);

  renderStats();
  renderChart();
}

/* ================= STATS ================= */
function renderStats() {
  document.getElementById("totalRevenue").textContent = rupiah(totalRevenue);

  document.getElementById("totalTransactions").textContent = totalTransactions;

  document.getElementById("avgRevenue").textContent = totalTransactions
    ? rupiah(totalRevenue / totalTransactions)
    : rupiah(0);
}

/* ================= CHART ================= */
function renderChart() {
  if (chartInstance) chartInstance.destroy();
  const titleEl = document.getElementById("chartTitle");

  if (titleEl) {
    titleEl.textContent =
      period === "daily"
        ? "Pendapatan per Jam"
        : period === "weekly"
          ? "Pendapatan per Hari"
          : period === "monthly"
            ? "Pendapatan per Tanggal"
            : "Pendapatan per Bulan";
  }

  const map = {};
  orders.forEach((o) => {
    const d = new Date(o.created_at);

    const key =
      period === "daily"
        ? `${String(d.getHours()).padStart(2, "0")}:00`
        : period === "weekly"
          ? d.toLocaleDateString("id-ID", { weekday: "short" })
          : period === "monthly"
            ? String(d.getDate()).padStart(2, "0")
            : d.toLocaleDateString("id-ID", { month: "short" });

    map[key] = (map[key] || 0) + Number(o.total_amount || 0);
  });

  chartInstance = new Chart(document.getElementById("chart"), {
    type: period === "daily" ? "line" : "bar",
    data: {
      labels: Object.keys(map),
      datasets: [
        {
          data: Object.values(map),
          backgroundColor: "rgba(56,189,248,.6)",
          borderColor: "rgba(56,189,248,1)",
          fill: period === "daily",
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: { size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.max(...Object.values(map), 0) * 1.2 || 100000,
          ticks: {
            stepSize:
              Math.max(...Object.values(map), 0) < 100000 ? 10000 : 50000,
            callback(value) {
              if (value >= 1_000_000)
                return "Rp " + (value / 1_000_000).toFixed(1) + "M";
              if (value >= 1_000)
                return "Rp " + (value / 1_000).toFixed(0) + "K";
              return "Rp " + value.toLocaleString("id-ID");
            },
            font: { size: 11 },
          },
          grid: {
            color: "rgba(0,0,0,0.05)",
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(ctx) {
              return "Pendapatan: Rp " + ctx.parsed.y.toLocaleString("id-ID");
            },
          },
        },
      },
    },
  });
}

/* ================= EXPORT ================= */
async function exportToExcel() {
  if (!orders.length) return alert("Tidak ada data");

  if (typeof XLSX === "undefined") {
    const s = document.createElement("script");
    s.src = "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
    s.onload = doExport;
    document.head.appendChild(s);
  } else doExport();

  function doExport() {
    const info = [
      { Keterangan: "Periode", Nilai: period.toUpperCase() },
      { Keterangan: "Tanggal Awal", Nilai: fmt(startDate) },
      { Keterangan: "Tanggal Akhir", Nilai: fmt(endDate) },
      { Keterangan: "Total Transaksi", Nilai: totalTransactions },
      { Keterangan: "Total Pendapatan", Nilai: totalRevenue },
      {
        Keterangan: "Rata-rata / Transaksi",
        Nilai: totalTransactions ? totalRevenue / totalTransactions : 0,
      },
    ];

    const rows = orders.map((o) => ({
      Tanggal: new Date(o.created_at).toLocaleString("id-ID"),
      "Order Number": o.order_number,
      Total: o.total_amount,
      Status: o.status,
    }));
    //  Damassdev
    const wb = XLSX.utils.book_new();

    const infoSheet = XLSX.utils.json_to_sheet(info);
    infoSheet["!cols"] = [{ wch: 28 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, infoSheet, "Info");

    const dataSheet = XLSX.utils.json_to_sheet(rows);
    dataSheet["!cols"] = [{ wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, dataSheet, "Data");

    XLSX.writeFile(
      wb,
      `laporan_penjualan_${fmt(startDate)}_sampai_${fmt(endDate)}.xlsx`,
    );
  }
}

/* ================= UTIL ================= */
const fmt = (d) => d.toISOString().split("T")[0];

const rupiah = (v) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(v || 0));
