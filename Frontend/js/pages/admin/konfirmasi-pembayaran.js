import { api } from "../../api.js";
import { customAlert, customConfirm } from "../../utils/dialog.js";

let orders = [];
let loading = false;
let date = new Date();

export async function render(container) {
  container.innerHTML = `
    <div class="page">
      <div class="header">
        <div>
          <h1>Status Transaksi</h1>
          <p>Menampilkan transaksi QRIS dan CASH yang sedang berlangsung</p>
        </div>

        <div class="flex items-center gap-3">
          <input type="date" id="dateInput" class="input" style="width: auto;">
          <button id="refreshBtn" class="btn-primary">Refresh</button>
        </div>
      </div>

      <div id="tableWrapper"></div>
    </div>
  `;

  const dateInput = document.getElementById("dateInput");
  dateInput.valueAsDate = date;

  dateInput.onchange = (e) => {
    date = new Date(e.target.value);
    load(container);
  };

  const refreshBtn = document.getElementById("refreshBtn");
  refreshBtn.onclick = () => load(container);

  await load(container);
}

async function load(container) {
  loading = true;
  renderTable(container);

  const startDate = formatDate(date);
  const endDate = formatDate(date);

  try {
    const allOrders = await api(
      `/api/orders?start_date=${startDate}&end_date=${endDate}&status=pending&limit=500&include_items=true`
    );
    orders = (allOrders || []).filter((order) => {
      const paymentMethod = order.payment_method || "";
      const paymentStatus = order.payment_status || "";
      if (
        paymentMethod === "midtrans" &&
        (paymentStatus === "pending" || !paymentStatus)
      ) {
        return true;
      }
      if (
        paymentMethod === "cash" &&
        (paymentStatus === "pending" || !paymentStatus)
      ) {
        return true;
      }
      if (!paymentMethod || paymentMethod === "") {
        return true;
      }

      return false;
    });

    loading = false;
    renderTable(container);
  } catch (error) {
    console.error("Error loading pending orders:", error);
    await customAlert(
      "Gagal memuat order pending: " + (error.message || "Unknown error"),
      "Error"
    );
    loading = false;
    orders = [];
    renderTable(container);
  }
}

function renderTable(container) {
  const wrapper = container.querySelector("#tableWrapper");
  if (!wrapper) return;

  if (loading) {
    wrapper.innerHTML = `
      <div class="loading">Memuat data...</div>
    `;
    return;
  }

  if (orders.length === 0) {
    wrapper.innerHTML = `
      <div class="empty">Tidak ada transaksi yang sedang berlangsung</div>
    `;
    return;
  }

  wrapper.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Order Number</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
          <th>Metode</th>
          <th>Status</th>
          <th>Table</th>
          <th>Type</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map((order) => renderRow(order)).join("")}
      </tbody>
    </table>
  `;
}

function renderRow(order) {
  let customerName = "-";
  let tableNumber = order.table_number || "-";
  let orderType = order.order_type || "-";

  if (order.notes) {
    const customerMatch = order.notes.match(/Customer:\s*(.+?)(?:\n|$)/i);
    if (customerMatch) {
      customerName = customerMatch[1].trim();
    }
  }

  const itemsList =
    order.items && order.items.length > 0
      ? order.items
          .map((i) => {
            const name = i.menu_name || "Menu Item";
            const qty = i.quantity || 0;
            return `${name} x${qty}`;
          })
          .join("<br>")
      : "-";
  const paymentMethod = order.payment_method || "cash";
  const paymentStatus = order.payment_status || "pending";
  const isQRIS = paymentMethod === "midtrans";
  const isCASH = paymentMethod === "cash" || !paymentMethod;
  const statusText = isQRIS
    ? paymentStatus === "pending"
      ? "Menunggu"
      : "Berlangsung"
    : paymentStatus === "pending"
    ? "Menunggu"
    : "Berlangsung";

  const statusColor = paymentStatus === "pending" ? "#f59e0b" : "#3b82f6";
  const statusStyle = `background: ${statusColor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600;`;

  return `
    <tr>
      <td>${formatTime(order.created_at)}</td>
      <td>${order.order_number || "-"}</td>
      <td>${customerName}</td>
      <td style="font-size: 0.875rem;">${itemsList}</td>
      <td style="font-weight: 600;">${formatCurrency(
        order.total_amount || 0
      )}</td>
      <td><strong>${isQRIS ? "QRIS" : "CASH"}</strong></td>
      <td><span style="${statusStyle}">${statusText}</span></td>
      <td>${tableNumber}</td>
      <td>${
        orderType === "dine-in"
          ? "Dine In"
          : orderType === "takeaway"
          ? "Takeaway"
          : orderType
      }</td>
      <td>
        <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
          ${
            isCASH
              ? `
            <button 
              onclick="confirmPayment('${order.id}', ${order.total_amount})" 
              class="btn-primary"
              style="padding: 6px 12px; font-size: 0.875rem;"
            >
              Konfirmasi
            </button>
          `
              : ""
          }
          <button 
            onclick="cancelOrder('${order.id}', '${
    order.order_number || ""
  }', '${paymentMethod}')" 
            class="btn-ghost"
            style="padding: 6px 12px; font-size: 0.875rem; color: #ef4444; border-color: #ef4444;"
          >
            Batal
          </button>
        </div>
      </td>
    </tr>
  `;
}

window.confirmPayment = async function (orderId, totalAmount) {
  let order = null;
  try {
    order = await api(`/api/orders/${orderId}?include_items=true`);
  } catch (error) {
    console.error("Error fetching order details:", error);
    showErrorNotification("Gagal memuat detail pesanan");
    return;
  }

  const itemsSubtotal = order.items
    ? order.items.reduce((sum, item) => sum + (item.subtotal || 0), 0)
    : 0;
  const taxAmount = Math.round(itemsSubtotal * 0.10);
  const calculatedTotal = itemsSubtotal + taxAmount;
  const finalTotal = calculatedTotal || totalAmount;
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.dataset.orderId = orderId;
  modal.dataset.finalTotal = finalTotal;

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 500px; width: 90%;">
      <div class="modal-header">
        <h2>Konfirmasi Pembayaran Cash</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      
      <div class="modal-body" style="max-height: 60vh; overflow-y: auto;">
        <!-- Order Info -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 0.875rem; color: #6b7280; margin-bottom: 4px;">Nomor Pesanan</div>
          <div>${
            order.order_number || "-"
          }</div>
        </div>

        <!-- Order Items -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 0.875rem; color: #6b7280; margin-bottom: 8px; font-weight: 600;">Detail Pesanan</div>
          <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
            ${
              order.items && order.items.length > 0
                ? order.items
                    .map(
                      (item) => `
              <div style="padding: 12px; border-bottom: 1px solid #f3f4f6; display: flex; justify-content: space-between; align-items: center;">
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 4px;">${
                    item.menu_name || "Menu Item"
                  }</div>
                  <div style="font-size: 0.8rem; color: #6b7280;">Qty: ${
                    item.quantity || 0
                  } × ${formatCurrency(item.price || 0)}</div>
                </div>
                <div style="font-weight: 600; color: #059669;">
                  ${formatCurrency(item.subtotal || 0)}
                </div>
              </div>
            `
                    )
                    .join("")
                : '<div style="padding: 12px; text-align: center; color: #6b7280;">Tidak ada item</div>'
            }
          </div>
        </div>

        <!-- Price Breakdown -->
        <div style="padding: 12px; background: #f9fafb; border-radius: 8px; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; color: #6b7280;">
            <span>Subtotal:</span>
            <span>${formatCurrency(itemsSubtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; color: #6b7280;">
            <span>Pajak (PPN 10%):</span>
            <span>${formatCurrency(taxAmount)}</span>
          </div>
          <div style="border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 1.1rem; font-weight: 700; color: #111827;">
            <span>Total:</span>
            <span style="color: #ea580c;">${formatCurrency(finalTotal)}</span>
          </div>
        </div>

        <!-- Payment Input -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 8px; color: #374151;">
            Jumlah Pembayaran
          </label>
          <input 
            type="text" 
            id="paymentAmountInput" 
            class="input" 
            placeholder="Masukkan jumlah pembayaran"
            style="width: 100%; font-size: 1.1rem; font-weight: 600; text-align: right;"
            oninput="updatePaymentAmount(this, ${finalTotal})"
            autofocus
          />
        </div>

        <!-- Payment Summary -->
        <div id="paymentSummary" style="display: none; padding: 12px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem;">
            <span style="color: #166534;">Total:</span>
            <span style="font-weight: 600; color: #166534;">${formatCurrency(
              finalTotal
            )}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem;">
            <span style="color: #166534;">Bayar:</span>
            <span id="payAmountDisplay" style="font-weight: 600; color: #166534;">Rp 0</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.9rem; padding-top: 8px; border-top: 1px solid #86efac;">
            <span style="color: #166534; font-weight: 600;">Kembalian:</span>
            <span id="changeAmountDisplay" style="font-weight: 700; color: #166534; font-size: 1.1rem;">Rp 0</span>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn-ghost" onclick="this.closest('.modal-overlay').remove()">Batal</button>
        <button id="confirmBtn" class="btn-primary" onclick="processPayment('${orderId}', ${finalTotal})" disabled>
          Konfirmasi Pembayaran
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  setTimeout(() => {
    const input = modal.querySelector("#paymentAmountInput");
    if (input) input.focus();
  }, 100);
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };
};

window.updatePaymentAmount = function (input, totalAmount) {
  const value = input.value.replace(/[^\d]/g, "");
  const payAmount = parseFloat(value) || 0;
  const changeAmount = payAmount - totalAmount;

  const summary = document.getElementById("paymentSummary");
  const payDisplay = document.getElementById("payAmountDisplay");
  const changeDisplay = document.getElementById("changeAmountDisplay");
  const confirmBtn = document.getElementById("confirmBtn");

  if (payAmount >= totalAmount) {
    summary.style.display = "block";
    payDisplay.textContent = formatCurrency(payAmount);
    changeDisplay.textContent = formatCurrency(changeAmount);
    confirmBtn.disabled = false;
  } else {
    summary.style.display = "none";
    confirmBtn.disabled = true;
  }
};

function showSuccessNotification(message, orderNumber) {
  const notification = document.createElement("div");
  notification.className = "payment-notification success";
  notification.innerHTML = `
    <div class="notification-content">
      <div class="notification-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="notification-body">
        <div class="notification-title">${message}</div>
        ${
          orderNumber
            ? `<div class="notification-subtitle">Order: ${orderNumber}</div>`
            : ""
        }
      </div>
      <button class="notification-close" onclick="this.closest('.payment-notification').remove()">×</button>
    </div>
  `;
  document.body.appendChild(notification);
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 5000);
}

function showErrorNotification(message) {
  const notification = document.createElement("div");
  notification.className = "payment-notification error";
  notification.innerHTML = `
    <div class="notification-content">
      <div class="notification-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <div class="notification-body">
        <div class="notification-title">${message}</div>
      </div>
      <button class="notification-close" onclick="this.closest('.payment-notification').remove()">×</button>
    </div>
  `;
  document.body.appendChild(notification);
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 5000);
}

window.cancelOrder = async function (orderId, orderNumber, paymentMethod) {
  const methodText = paymentMethod === "midtrans" ? "QRIS" : "CASH";
  const confirmed = await customConfirm(
    `Yakin ingin membatalkan transaksi ${methodText} untuk pesanan ${orderNumber}?`,
    "Konfirmasi Pembatalan"
  );
  if (!confirmed) {
    return;
  }

  try {
    await api(`/api/orders/${orderId}/cancel`, {
      method: "POST",
      body: JSON.stringify({
        reason: `Dibatalkan oleh admin (${methodText})`,
      }),
    });

    showSuccessNotification(
      `Transaksi ${methodText} berhasil dibatalkan`,
      orderNumber
    );
    setTimeout(() => {
      const container = document.getElementById("app");
      load(container);
    }, 1000);
  } catch (error) {
    console.error("Error canceling order:", error);
    showErrorNotification(
      "Gagal membatalkan transaksi: " + (error.message || "Unknown error")
    );
  }
};

window.processPayment = async function (orderId, totalAmount) {
  const input = document.querySelector("#paymentAmountInput");
  if (!input) return;

  const payAmount = parseFloat(input.value.replace(/[^\d]/g, "")) || 0;

  if (isNaN(payAmount) || payAmount < totalAmount) {
    showErrorNotification(
      "Jumlah pembayaran tidak valid atau kurang dari total order"
    );
    return;
  }

  const changeAmount = payAmount - totalAmount;

  try {
    const result = await api(`/api/orders/${orderId}/confirm-cash-payment`, {
      method: "POST",
      body: JSON.stringify({
        payment_amount: payAmount,
        change_amount: changeAmount,
      }),
    });
    const modal = document.querySelector(".modal-overlay");
    if (modal) modal.remove();
    showSuccessNotification(
      "Pembayaran berhasil dikonfirmasi!",
      result?.order_number || ""
    );
    setTimeout(() => {
      const container = document.getElementById("app");
      load(container);
    }, 1000);
  } catch (error) {
    console.error("Error confirming payment:", error);
    showErrorNotification(
      "Gagal mengonfirmasi pembayaran: " + (error.message || "Unknown error")
    );
  }
};

function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatCurrency(v) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(v || 0));
}
