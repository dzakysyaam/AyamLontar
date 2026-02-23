import { api } from "../../api.js";

let orders = [];

/* ================== RENDER ================== */
export async function render(el) {
  el.innerHTML = `
    <div class="card p-4">
      <h3 class="text-lg font-semibold mb-3">
        Riwayat Transaksi Hari Ini
      </h3>

      <div id="orderList" class="space-y-2 text-sm">
        Memuat data...
      </div>
    </div>
  `;

  await loadFinishedOrders();
}

/* ================= LOAD DATA ================= */
async function loadFinishedOrders() {
  const listEl = document.getElementById("orderList");

  try {
    const all = await api("/orders");

    // ⏰ TANGGAL HARI INI (LOCAL / WIB)
    const today = getLocalDateString(new Date());

    orders = (all || []).filter(o => {
      if (!(o.is_finished === true || o.status === "cancelled")) return false;
      if (!o.created_at) return false;

      const orderDate = getLocalDateString(new Date(o.created_at));
      return orderDate === today;
    });

    if (orders.length === 0) {
      listEl.innerHTML =
        `<div class="text-gray-400">Belum ada transaksi hari ini</div>`;
      return;
    }

    listEl.innerHTML = orders.map(o => `
      <div class="border rounded-lg p-3">
        <div class="flex justify-between items-start">
          <div>
            <button
              class="font-medium text-blue-600 hover:underline"
              data-id="${o.id}"
            >
              ${o.order_number}
            </button>
            <div class="text-xs text-gray-500">
              ${formatDate(o.created_at)} • ${formatTime(o.created_at)}
            </div>
          </div>

          <div class="text-right text-xs">
            ${formatStatus(o.status)}
          </div>
        </div>

        <div class="mt-2 font-semibold">
          Total: Rp ${format(o.total_amount)}
        </div>
      </div>
    `).join("");

    listEl.querySelectorAll("button[data-id]").forEach(btn => {
      btn.onclick = () => showDetail(btn.dataset.id);
    });

  } catch (e) {
    console.error(e);
    listEl.innerHTML =
      `<div class="text-red-500">Gagal memuat data transaksi</div>`;
  }
}

/* ================= DETAIL MODAL ================= */
async function showDetail(orderId) {
  const o = await api(`/orders/${orderId}`);

  const itemsHtml = (o.items || []).map(i => `
    <div class="flex justify-between">
      <div>${i.menu_name} × ${i.quantity}</div>
      <div>Rp ${format(i.subtotal)}</div>
    </div>
  `).join("");

  await Swal.fire({
    title: o.order_number,
    width: 420,
    html: `
      <div class="text-left text-sm space-y-2">
        <div><b>Tanggal:</b> ${formatDate(o.created_at)}</div>
        <div><b>Waktu:</b> ${formatTime(o.created_at)}</div>
        <div><b>Status:</b> ${formatStatus(o.status, true)}</div>
        <div><b>Metode Bayar:</b> ${formatPayment(o.payment)}</div>
        <hr/>
        <div><b>Tipe Pesanan:</b> ${formatOrderType(o.order_type)}</div>
        <div><b>Nomor Meja:</b> ${formatTable(o.order_type, o.table_number)}</div>
        <hr/>
        <div><b>Item Pesanan:</b></div>
        ${itemsHtml || "<div>-</div>"}
        <hr/>
        <div class="font-semibold">
          Total: Rp ${format(o.total_amount)}
        </div>
      </div>
    `,
    confirmButtonText: "Tutup"
  });
}

/* ================= HELPERS ================= */
function getLocalDateString(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function format(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function formatTime(d) {
  return new Date(d).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatStatus(status, plain = false) {
  if (status === "cancelled") {
    return plain ? "DIBATALKAN" : `<span class="text-red-600 font-semibold">DIBATALKAN</span>`;
  }
  return plain ? "SELESAI" : `<span class="text-green-600 font-semibold">SELESAI</span>`;
}

function formatOrderType(type) {
  if (type === "dine-in") return "Makan di Tempat";
  if (type === "takeaway") return "Dibawa Pulang";
  return "-";
}

function formatTable(type, table) {
  if (type === "dine-in" && table) return `Meja ${table}`;
  return "-";
}

function formatPayment(payment) {
  if (!payment) return "-";

  switch (payment.payment_method) {
    case "cash":
      return "Tunai";
    case "midtrans":
      return "QRIS";
    default:
      return payment.payment_method || "-";
  }
}
