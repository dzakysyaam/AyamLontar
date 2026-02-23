import { api } from "../../api.js";
import { customAlert } from "../../utils/dialog.js";

let chart = null;

export async function render(app) {
  app.innerHTML = `
    <div class="space-y-6">

      <!-- ===== STAT CARDS ===== -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        ${statSkeleton()}
        ${statSkeleton()}
        ${statSkeleton()}
        ${statSkeleton()}

      </div>

      <!-- ===== CHART + PAYMENT ===== -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- CHART -->
        <div class="lg:col-span-2 card p-6 skeleton" style="height:340px"></div>

        <!-- PAYMENT -->
        <div class="card p-6 skeleton" style="height:340px"></div>

      </div>
    </div>
  `;

  await loadData(app);
}

/* ================= DATA ================= */

async function loadData(app) {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  // Calculate week start (7 days ago)
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6); // 7 hari termasuk hari ini
  weekStart.setHours(0, 0, 0, 0);
  const weekStartStr = weekStart.toISOString().split("T")[0];

  // Calculate month start
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthStartStr = monthStart.toISOString().split("T")[0];

  try {
    // Fetch data untuk hari ini, minggu ini, dan bulan ini
    // Untuk chart, ambil semua orders (tidak hanya completed) untuk melihat semua transaksi
    const [todaySummary, weekSummary, monthSummary, weekOrders] =
      await Promise.all([
        api(`/api/orders/summary?start_date=${todayStr}&end_date=${todayStr}`),
        api(
          `/api/orders/summary?start_date=${weekStartStr}&end_date=${todayStr}`
        ),
        api(
          `/api/orders/summary?start_date=${monthStartStr}&end_date=${todayStr}`
        ),
        api(
          `/api/orders?start_date=${weekStartStr}&end_date=${todayStr}&limit=1000`
        ), // Ambil semua orders, tidak hanya completed
      ]);

    /* Replace skeleton with real UI */
    app.innerHTML = `
      <div class="space-y-6">

        <!-- ===== STAT CARDS ===== -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style="gap: 24px;">

          ${statCard(
            "Pendapatan Hari Ini",
            "todayRevenue",
            "💲",
            "text-emerald-400"
          )}
          ${statCard("Transaksi Hari Ini", "todayTx", "🧾", "text-green-400")}
          ${statCard(
            "Pendapatan Minggu Ini",
            "weekRevenue",
            "📈",
            "text-yellow-400"
          )}
          ${statCard(
            "Pendapatan Bulan Ini",
            "monthRevenue",
            "👥",
            "text-red-400"
          )}

        </div>

        <!-- ===== CHART + PAYMENT ===== -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <!-- CHART -->
          <div class="lg:col-span-2 card p-6 mb-5">
            <h3 class="text-xl font-semibold text-gray-900">Pendapatan Minggu Ini</h3>
            <p class="text-sm text-gray-700 mb-4">
              Grafik pendapatan harian selama seminggu terakhir
            </p>
            <div style="position: relative; height: 300px;">
              <canvas id="weeklyChart"></canvas>
            </div>
          </div>

          <!-- PAYMENT -->
          <div class="card p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-5">Metode Pembayaran</h3>
            <div class="space-y-4 text-lg text-gray-900">
              <div class="flex justify-between items-center">
                <span class="flex items-center gap-2">💵 Cash</span>
                <strong id="payCash">Rp 0</strong>
              </div>
              <div class="flex justify-between items-center">
                <span class="flex items-center gap-2">🔳 QRIS</span>
                <strong id="payQris">Rp 0</strong>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    // Set stat cards dengan data yang benar
    setText("todayRevenue", rupiah(todaySummary.total_revenue || 0));
    setText("todayTx", todaySummary.total_orders || 0);
    setText("weekRevenue", rupiah(weekSummary.total_revenue || 0));
    setText("monthRevenue", rupiah(monthSummary.total_revenue || 0));

    renderPayments(todaySummary.payment_methods || []);

    // Debug: log data untuk melihat apa yang diterima
    console.log("Week Orders:", weekOrders);
    console.log("Week Orders Count:", weekOrders?.length || 0);
    if (weekOrders && weekOrders.length > 0) {
      console.log("Sample Order:", weekOrders[0]);
    }

    renderChart(weekOrders || []);
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    console.error("Error details:", error);
    await customAlert(
      "Gagal memuat data dashboard: " + (error.message || "Unknown error"),
      "Error"
    );
  }
}

/* ================= CHART ================= */

function renderChart(weekOrders = []) {
  const ctx = document.getElementById("weeklyChart");
  if (!ctx) return;

  // Check if Chart.js is available (loaded via CDN in admin.html as window.Chart)
  if (!window.Chart) {
    console.error(
      "Chart.js is not loaded. Please check if Chart.js CDN is included in admin.html"
    );
    return;
  }

  if (chart) {
    chart.destroy();
    chart = null;
  }

  // Group orders by day of week untuk 7 hari terakhir
  const today = new Date();
  const weekData = {};

  // Initialize 7 hari terakhir dengan 0
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dayKey = date.toISOString().split("T")[0];
    const dayLabel = date.toLocaleDateString("id-ID", { weekday: "short" });
    weekData[dayKey] = { label: dayLabel, revenue: 0 };
  }

  // Sum revenue per day (hanya untuk completed orders)
  if (weekOrders && weekOrders.length > 0) {
    console.log(`Processing ${weekOrders.length} orders for chart`);
    let completedCount = 0;

    weekOrders.forEach((order) => {
      // Hanya hitung revenue untuk completed orders
      if (order.status === "completed") {
        completedCount++;
        const orderDate = new Date(order.created_at);
        orderDate.setHours(0, 0, 0, 0);
        const dayKey = orderDate.toISOString().split("T")[0];

        if (weekData[dayKey]) {
          // Use payment_amount if available (includes tax), otherwise use total_amount
          const amount = order.payment_amount || order.total_amount || 0;
          const revenueAmount = Number(amount) || 0;
          weekData[dayKey].revenue += revenueAmount;
        } else {
          console.warn(
            `Order date ${dayKey} not in week range (order: ${order.order_number})`
          );
        }
      }
    });

    console.log(
      `Found ${completedCount} completed orders out of ${weekOrders.length} total orders`
    );
  } else {
    console.warn("No orders found for the week. Chart will show empty.");
  }

  // Prepare chart data (sorted by date)
  const sortedKeys = Object.keys(weekData).sort();
  const labels = sortedKeys.map((key) => weekData[key].label);
  const revenues = sortedKeys.map((key) => weekData[key].revenue);

  // Debug: log chart data
  console.log("Chart Labels:", labels);
  console.log("Chart Revenues:", revenues);
  console.log("Week Data:", weekData);

  // Calculate max for better scale
  const maxRevenue = Math.max(...revenues, 0);
  const suggestedMax = maxRevenue > 0 ? Math.ceil(maxRevenue * 1.2) : 100000;
  const minStep = suggestedMax < 100000 ? 10000 : 50000;

  // Jika semua data 0, set suggestedMax ke nilai minimum agar chart terlihat
  if (maxRevenue === 0) {
    console.warn("No revenue data found for the week. Chart will show empty.");
  }

  chart = new window.Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Pendapatan",
          data: revenues,
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56,189,248,.18)",
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: "#38bdf8",
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          padding: 12,
          titleFont: {
            size: 13,
            weight: "bold",
          },
          bodyFont: {
            size: 12,
          },
          callbacks: {
            label: (ctx) => `Pendapatan: ${rupiah(ctx.parsed.y)}`,
            title: (context) => context[0].label,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              size: 11,
            },
          },
        },
        y: {
          beginAtZero: true,
          suggestedMin: 0,
          suggestedMax: suggestedMax,
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            stepSize: minStep,
            callback: function (value) {
              // Format dengan K untuk ribuan, M untuk jutaan
              if (value >= 1000000) {
                return "Rp " + (value / 1000000).toFixed(1) + "M";
              } else if (value >= 1000) {
                return "Rp " + (value / 1000).toFixed(0) + "K";
              }
              return "Rp " + value.toLocaleString("id-ID");
            },
            font: {
              size: 11,
            },
            padding: 8,
          },
        },
      },
    },
  });
}

/* ================= PAYMENTS ================= */

function renderPayments(rows) {
  let cash = 0,
    qris = 0;
  rows.forEach((r) => {
    const method = (r.payment_method || "").toLowerCase();
    const amount = Number(r.total || 0);

    if (method === "cash") cash = amount;
    else if (method === "midtrans") qris = amount;
  });
  setText("payCash", rupiah(cash));
  setText("payQris", rupiah(qris));
}

/* ================= UI HELPERS ================= */

function statCard(title, id, icon, color) {
  return `
    <div class="card p-6 flex justify-between items-center" style="gap: 16px;">
      <div style="flex: 1;">
        <div class="text-gray-700" style="font-size: 0.875rem; margin-bottom: 8px;">${title}</div>
        <div id="${id}" class="text-3xl font-bold mt-2 text-gray-900" style="margin-bottom: 8px;">Rp 0</div>
        <div class="text-sm text-green-400 mt-1">
          ↑ dari periode sebelumnya
        </div>
      </div>
      <div class="text-3xl ${color} stat-icon" style="flex-shrink: 0;">${icon}</div>
    </div>
  `;
}

function statSkeleton() {
  return `
    <div class="card p-6 space-y-3 skeleton">
      <div class="skeleton-text w-40"></div>
      <div class="skeleton-value"></div>
      <div class="skeleton-text w-32"></div>
    </div>
  `;
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function rupiah(v = 0) {
  return "Rp " + Number(v).toLocaleString("id-ID");
}
