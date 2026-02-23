import { api } from "../../api.js";

let selectedOrder = null;

/* ================== RENDER ================== */
export async function render(el) {
  el.innerHTML = `
    <div class="grid grid-cols-2 gap-4">
      <div class="card p-4">
        <h3 class="text-lg font-semibold mb-3">Order Dibayar</h3>
        <div id="paymentList" class="space-y-2 text-sm">Memuat data...</div>
      </div>

      <div class="card p-4">
        <h3 class="text-lg font-semibold mb-3">Detail Pembayaran</h3>
        <div id="paymentDetail" class="text-sm text-gray-600">
          Pilih pesanan untuk diproses
        </div>
      </div>
    </div>
  `;

  await loadPaidOrders();
}

/* ================= LOAD LIST ================= */
async function loadPaidOrders() {
  const listEl = document.getElementById("paymentList");
  listEl.innerHTML = "Memuat data...";

  try {
    const all = await api("/orders?status=completed");

    const orders = (all || []).filter(o => o.is_finished === false);

    if (!orders.length) {
      listEl.innerHTML =
        `<div class="text-gray-400">Tidak ada pesanan menunggu</div>`;
      return;
    }

    listEl.innerHTML = orders.map(o => `
      <button
        class="w-full text-left border rounded-lg p-3 hover:bg-gray-50"
        data-id="${o.id}"
      >
        <div class="flex justify-between">
          <div>
            <div class="font-medium text-blue-600">${o.order_number}</div>
            <div class="text-xs text-gray-500">${formatTime(o.created_at)}</div>
            <div class="text-xs text-gray-600">
              ${formatOrderType(o)}
            </div>
          </div>
          <div class="text-right text-xs">
            <div>${displayPaymentMethod(o.payment_method)}</div>
            <div class="text-green-600 font-semibold">LUNAS</div>
          </div>
        </div>
      </button>
    `).join("");

    listEl.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => loadDetail(btn.dataset.id);
    });

  } catch (e) {
    console.error(e);
    listEl.innerHTML =
      `<div class="text-red-500">Gagal memuat data pembayaran</div>`;
  }
}

/* ================= LOAD DETAIL ================= */
async function loadDetail(orderId) {
  const detailEl = document.getElementById("paymentDetail");
  detailEl.textContent = "Memuat detail...";

  try {
    selectedOrder = await api(`/orders/${orderId}`);

    const subtotal = selectedOrder.total_amount / 1.1;
    const tax = selectedOrder.total_amount - subtotal;

    const isCash = selectedOrder.payment?.payment_method === "cash";

    const roundedTotal = isCash
      ? Math.ceil(selectedOrder.total_amount / 500) * 500
      : selectedOrder.total_amount;

    const rounding = roundedTotal - selectedOrder.total_amount;

    detailEl.innerHTML = `
      <div class="space-y-3">
        <div>
          <div class="font-semibold">${selectedOrder.order_number}</div>
          <div class="text-xs text-gray-500">
            ${new Date(selectedOrder.created_at).toLocaleString("id-ID")}
          </div>
          <div class="text-xs text-gray-600 mt-1">
            ${formatOrderType(selectedOrder)}
          </div>
        </div>

        <div class="border-t pt-2 space-y-1">
          ${selectedOrder.items.map(i => `
            <div class="flex justify-between">
              <div>${i.menu_name} × ${i.quantity}</div>
              <div>Rp ${format(i.subtotal)}</div>
            </div>
          `).join("")}
        </div>

        <div class="border-t pt-2 space-y-1 text-sm">
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span>Rp ${format(Math.round(subtotal))}</span>
          </div>
          <div class="flex justify-between">
            <span>Pajak 10%</span>
            <span>Rp ${format(Math.round(tax))}</span>
          </div>
          <div class="flex justify-between">
            <span>Pembulatan</span>
            <span>Rp ${format(rounding)}</span>
          </div>
        </div>

        <div class="border-t pt-2 flex justify-between font-semibold">
          <span>Total</span>
          <span>Rp ${format(roundedTotal)}</span>
        </div>

        <div class="flex gap-2 pt-3">
          <button id="btnPrint" class="btn-ghost flex-1">Cetak Struk</button>
          <button id="btnDone" class="btn-primary flex-1">Selesai</button>
        </div>
      </div>
    `;

    document.getElementById("btnPrint").onclick = () =>
      printReceipt(selectedOrder, roundedTotal, rounding, subtotal, tax);

    document.getElementById("btnDone").onclick = markOrderDone;

  } catch (e) {
    console.error(e);
    detailEl.innerHTML =
      `<div class="text-red-500">Gagal memuat detail</div>`;
  }
}

/* ================= ACTION ================= */
async function markOrderDone() {
  if (!selectedOrder) return;

  await api(`/orders/${selectedOrder.id}/mark-done`, { method: "PATCH" });

  Swal.fire("Selesai", "Pesanan telah diselesaikan", "success");

  selectedOrder = null;
  document.getElementById("paymentDetail").textContent =
    "Pilih pesanan untuk diproses";

  await loadPaidOrders();
}

/* ================= PRINT ================= */
function printReceipt(order, total, rounding, subtotal, tax) {
  const win = window.open("", "_blank", "width=300");

  win.document.write(`
    <html>
    <body style="font-family:monospace;font-size:12px;padding:10px">
      <div style="text-align:center"><b>Ayam Loncat</b></div>
      <p>
        Order: ${order.order_number}<br/>
        ${formatOrderType(order)}<br/>
        ${new Date(order.created_at).toLocaleString("id-ID")}
      </p>
      <hr/>
      ${order.items.map(i => `
        <div>
          ${i.menu_name} x${i.quantity}
          <span style="float:right">Rp ${format(i.subtotal)}</span>
        </div>
      `).join("")}
      <hr/>
      <div>Subtotal: Rp ${format(Math.round(subtotal))}</div>
      <div>Pajak 10%: Rp ${format(Math.round(tax))}</div>
      <div>Pembulatan: Rp ${format(rounding)}</div>
      <div><b>Total: Rp ${format(total)}</b></div>
      <hr/>
      <div style="text-align:center">Terima kasih 🙏</div>
      <script>
        window.print();
        window.onafterprint = () => window.close();
      </script>
    </body>
    </html>
  `);

  win.document.close();
}

/* ================= HELPERS ================= */
function formatOrderType(order) {
  const type = order.order_type;
  const table = order.table_number;

  if (!type) return "-";

  if (type === "dine-in") {
    return `Makan di Tempat${table ? ` • Meja ${table}` : ""}`;
  }

  if (type === "takeaway") {
    return "Dibawa Pulang";
  }

  return type;
}

function displayPaymentMethod(method) {
  if (method === "cash") return "CASH";
  return "QRIS";
}

function format(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

function formatTime(d) {
  return new Date(d).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  });
}
