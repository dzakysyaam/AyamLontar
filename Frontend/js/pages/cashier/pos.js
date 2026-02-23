import { api } from "../../api.js";

let selectedOrder = null;

/* ================== RENDER ================== */
export async function render(el) {
  el.innerHTML = `
    <div class="grid grid-cols-2 gap-4">
      <div class="card p-4">
        <h3 class="text-lg font-semibold mb-2">Cash Order</h3>
        <div id="orderList" class="space-y-2 text-sm">
          <div class="text-gray-500">Memuat pesanan...</div>
        </div>
      </div>

      <div class="card p-4">
        <h3 class="text-lg font-semibold mb-2">Pembayaran</h3>

        <div id="orderDetail" class="mb-3 text-sm text-gray-600">
          Pilih pesanan cash terlebih dahulu
        </div>

        <div class="space-y-1 mb-2 text-sm">
          <div>Subtotal: <b id="subtotal">Rp 0</b></div>
          <div>Pajak 10%: <b id="tax">Rp 0</b></div>
          <div>Pembulatan: <b id="rounding">Rp 0</b></div>
          <div class="text-base mt-1">
            Total: <b id="total">Rp 0</b>
          </div>
        </div>

        <input id="received" type="number" class="input w-full mb-2"
          placeholder="Uang diterima" disabled />

        <div class="mb-3">
          Kembalian: <b id="change">Rp 0</b>
        </div>

        <button id="pay" class="btn-primary w-full" disabled>Bayar</button>
      </div>
    </div>
  `;

  loadCashOrders();
  document.getElementById("received").oninput = updateChange;
  document.getElementById("pay").onclick = confirmPayment;
}

/* ================== LOAD CASH ORDERS ================== */
async function loadCashOrders() {
  const list = document.getElementById("orderList");
  const orders = await api("/orders?status=pending&payment_method=cash");

  if (!orders.length) {
    list.innerHTML = `<div class="text-gray-500">Tidak ada pesanan cash</div>`;
    return;
  }

  list.innerHTML = orders.map(o => `
    <button class="border rounded p-2 w-full text-left hover:bg-gray-50"
      data-id="${o.id}">
      <div class="font-medium">${o.order_number}</div>
      <div class="text-xs text-gray-500">${format(o.total_amount)}</div>
    </button>
  `).join("");

  list.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => loadOrderDetail(btn.dataset.id);
  });
}

/* ================== LOAD DETAIL ================== */
async function loadOrderDetail(orderId) {
  const res = await api(`/orders/${orderId}`);

  const total = res.total_amount; // SUDAH termasuk pajak
  const tax = Math.round(total / 11);
  const subtotal = total - tax;

  const roundedTotal = roundCash(total);
  const roundingDiff = roundedTotal - total;

  selectedOrder = { ...res, subtotal, tax, roundedTotal, roundingDiff };

  document.getElementById("orderDetail").innerHTML = `
    ${res.items.map(i => `
      <div class="flex justify-between">
        <span>${i.menu_name} x${i.quantity}</span>
        <span>${format(i.subtotal)}</span>
      </div>
    `).join("")}
  `;

  document.getElementById("subtotal").textContent = format(subtotal);
  document.getElementById("tax").textContent = format(tax);
  document.getElementById("rounding").textContent = format(roundingDiff);
  document.getElementById("total").textContent = format(roundedTotal);

  document.getElementById("received").disabled = false;
  document.getElementById("pay").disabled = false;
  document.getElementById("received").value = "";
  updateChange();
}

/* ================== CHANGE ================== */
function updateChange() {
  if (!selectedOrder) return;
  const received = Number(document.getElementById("received").value || 0);
  document.getElementById("change").textContent =
    format(received - selectedOrder.roundedTotal);
}

/* ================== PAYMENT ================== */
async function confirmPayment() {
  const received = Number(document.getElementById("received").value || 0);
  if (received < selectedOrder.roundedTotal) {
    Swal.fire("Uang kurang", "Jumlah tidak mencukupi", "warning");
    return;
  }

  await api(`/orders/${selectedOrder.id}/confirm-cash-payment`, {
    method: "POST",
    body: JSON.stringify({
      payment_amount: received,
      change_amount: received - selectedOrder.roundedTotal
    })
  });

  printReceipt(selectedOrder, received);
  resetUI();
  loadCashOrders();
}

/* ================== PRINT ================== */
function printReceipt(order, received) {
  const win = window.open("", "_blank", "width=300");

  win.document.write(`
    <body style="font-family:monospace;font-size:12px">
      <b>Ayam Loncat</b><br/>
      ${order.order_number}
      <hr/>
      ${order.items.map(i => `
        ${i.menu_name} x${i.quantity}
        <span style="float:right">${format(i.subtotal)}</span><br/>
      `).join("")}
      <hr/>
      Subtotal: ${format(order.subtotal)}<br/>
      Pajak 10%: ${format(order.tax)}<br/>
      Pembulatan: ${format(order.roundingDiff)}<br/>
      <b>Total: ${format(order.roundedTotal)}</b><br/>
      Diterima: ${format(received)}<br/>
      Kembalian: ${format(received - order.roundedTotal)}
      <hr/>Terima kasih 🙏
      <script>window.print();window.onafterprint=()=>window.close();</script>
    </body>
  `);
}

/* ================== HELPERS ================== */
function roundCash(n) {
  const mod = n % 500;
  if (mod === 0) return n;
  return n + (500 - mod);
}

function resetUI() {
  selectedOrder = null;
  ["subtotal", "tax", "rounding", "total", "change"].forEach(id =>
    document.getElementById(id).textContent = format(0)
  );
  document.getElementById("orderDetail").textContent =
    "Pilih pesanan cash terlebih dahulu";
  document.getElementById("received").value = "";
  document.getElementById("received").disabled = true;
  document.getElementById("pay").disabled = true;
}

function format(n) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR"
  }).format(n || 0);
}
