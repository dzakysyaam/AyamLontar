/*import { api, clearToken } from "../api.js";
import { requireAuth, getUser } from "../auth.js";

await requireAuth();

const user = await getUser();
document.getElementById("currentUser").textContent = user.username || "User";

let menuItems = [];
let categories = [];
let cart = [];

// Load data
async function loadCategories() {
  try {
    categories = await api("/categories");
    const select = document.getElementById("filterCategory");
    select.innerHTML = '<option value="">Semua Kategori</option>';
    categories.forEach(cat => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      select.appendChild(option);
    });
  } catch (e) {
    console.error("Error loading categories:", e);
  }
}

async function loadMenu() {
  try {
    menuItems = await api("/menu");
    renderMenu();
  } catch (e) {
    console.error("Error loading menu:", e);
    document.getElementById("menuGrid").innerHTML = 
      '<div class="empty">Gagal memuat menu. Silakan refresh halaman.</div>';
  }
}

function renderMenu() {
  const search = document.getElementById("searchMenu").value.toLowerCase();
  const categoryId = document.getElementById("filterCategory").value;
  
  const filtered = menuItems.filter(item => {
    const matchSearch = !search || item.name.toLowerCase().includes(search);
    const matchCategory = !categoryId || item.category_id === categoryId;
    return matchSearch && matchCategory && item.is_active && item.stock > 0;
  });

  const grid = document.getElementById("menuGrid");
  
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty">Tidak ada menu tersedia</div>';
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <button class="menu-card pos-menu-card text-left" data-menu-id="${item.id}">
      <div class="pos-menu-thumb">🍗</div>
      <div class="font-semibold mb-1">${item.name}</div>
      <div class="text-sm text-gray-600 mb-2">${item.category_name || "Tanpa kategori"}</div>
      <div class="flex justify-between items-center">
        <span class="font-bold text-lg text-gray-900">Rp ${formatNumber(item.price)}</span>
        <span class="text-xs text-gray-500">Stok: ${item.stock}</span>
      </div>
    </button>
  `).join("");

  // Add click handlers
  grid.querySelectorAll(".menu-card").forEach(btn => {
    btn.addEventListener("click", () => {
      const menuId = btn.dataset.menuId;
      addToCart(menuId);
    });
  });
}

function addToCart(menuId) {
  const item = menuItems.find(m => m.id === menuId);
  if (!item || item.stock <= 0) return;

  const existing = cart.find(c => c.menu_item_id === menuId);
  if (existing) {
    if (existing.quantity >= item.stock) {
      alert("Stok tidak cukup");
      return;
    }
    existing.quantity++;
  } else {
    cart.push({
      menu_item_id: menuId,
      name: item.name,
      price: item.price,
      quantity: 1,
      stock: item.stock
    });
  }

  updateCart();
}

function removeFromCart(menuId) {
  cart = cart.filter(c => c.menu_item_id !== menuId);
  updateCart();
}

function updateCartQuantity(menuId, delta) {
  const item = cart.find(c => c.menu_item_id === menuId);
  if (!item) return;

  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    removeFromCart(menuId);
    return;
  }
  if (newQty > item.stock) {
    alert("Stok tidak cukup");
    return;
  }

  item.quantity = newQty;
  updateCart();
}

function updateCart() {
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const cartTotalEl = document.getElementById("cartTotal");
  const btnCheckout = document.getElementById("btnCheckout");

  cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cartTotalEl.textContent = `Rp ${formatNumber(total)}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<div class="empty text-center py-8">Keranjang kosong</div>';
    btnCheckout.disabled = true;
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => {
    const subtotal = item.price * item.quantity;
    return `
      <div class="bg-white border rounded-lg p-3">
        <div class="flex justify-between items-start mb-2">
          <div class="flex-1">
            <div class="font-semibold">${item.name}</div>
            <div class="text-sm text-gray-600">Rp ${formatNumber(item.price)} x ${item.quantity}</div>
          </div>
          <div class="font-semibold">Rp ${formatNumber(subtotal)}</div>
        </div>
        <div class="flex items-center gap-2">
          <button 
            class="btn-ghost px-2 py-1 text-sm"
            onclick="window.updateCartQuantity('${item.menu_item_id}', -1)"
          >-</button>
          <span class="text-sm font-medium w-8 text-center">${item.quantity}</span>
          <button 
            class="btn-ghost px-2 py-1 text-sm"
            onclick="window.updateCartQuantity('${item.menu_item_id}', 1)"
          >+</button>
          <button 
            class="btn-ghost px-2 py-1 text-sm text-red-600 ml-auto"
            onclick="window.removeFromCart('${item.menu_item_id}')"
          >Hapus</button>
        </div>
      </div>
    `;
  }).join("");

  btnCheckout.disabled = false;
  updateChangeAmount();
}

function updateChangeAmount() {
  const paymentAmount = parseFloat(document.getElementById("paymentAmount").value) || 0;
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const change = Math.max(0, paymentAmount - total);
  document.getElementById("changeAmount").textContent = `Rp ${formatNumber(change)}`;
}

async function checkout() {
  if (cart.length === 0) return;

  const paymentMethod = document.getElementById("paymentMethod").value;
  const paymentAmount = parseFloat(document.getElementById("paymentAmount").value) || 0;
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (paymentMethod === "cash" && paymentAmount < total) {
    alert("Jumlah pembayaran kurang");
    return;
  }

  const btnCheckout = document.getElementById("btnCheckout");
  btnCheckout.disabled = true;
  btnCheckout.textContent = "Memproses...";

  try {
    const order = await api("/orders", {
      method: "POST",
      body: JSON.stringify({
        items: cart.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity
        })),
        payment_method: paymentMethod,
        payment_amount: paymentMethod === "cash" ? paymentAmount : total
      })
    });

    if (order.export_url) {
      const ok = confirm(`Pesanan berhasil! No. Order: ${order.order_number}\n\nDownload Excel invoice sekarang?`);
      if (ok) window.open(order.export_url, "_blank");
    } else {
      alert(`Pesanan berhasil! No. Order: ${order.order_number}`);
    }
    
    // Reset cart
    cart = [];
    updateCart();
    document.getElementById("paymentAmount").value = "";
    document.getElementById("searchMenu").value = "";
    document.getElementById("filterCategory").value = "";
    renderMenu();
    loadMenu();
refreshShift(); // Reload to update stock

  } catch (e) {
    alert("Gagal memproses pesanan: " + e.message);
  } finally {
    btnCheckout.disabled = false;
    btnCheckout.textContent = "Proses Pembayaran";
  }
}

function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Expose functions to window for onclick handlers
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;

// Event listeners
document.getElementById("searchMenu").addEventListener("input", renderMenu);
    renderCategoryPills();

document.getElementById("filterCategory").addEventListener("change", () => { renderCategoryPills(); renderMenu(); });
document.getElementById("paymentMethod").addEventListener("change", (e) => {
  const cashDiv = document.getElementById("cashPayment");
  cashDiv.style.display = e.target.value === "cash" ? "block" : "none";
  if (e.target.value !== "cash") {
    document.getElementById("paymentAmount").value = "";
  }
  updateChangeAmount();
});
document.getElementById("paymentAmount").addEventListener("input", updateChangeAmount);
document.getElementById("btnCheckout").addEventListener("click", checkout);
document.getElementById("btnLogout").addEventListener("click", () => {
  clearToken();
  window.location.href = "/auth.html";
});

/** ===== Extra UI (ESBPOS-like) ===== 
function updateClock() {
  const el = document.getElementById("clockText");
  if (!el) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  el.textContent = `${hh}:${mm}`;
}

setInterval(updateClock, 1000 * 10);
updateClock();

// Top checkout buttons
const btnCheckoutTop = document.getElementById("btnCheckoutTop");
if (btnCheckoutTop) btnCheckoutTop.addEventListener("click", () => document.getElementById("btnCheckout")?.click());
const btnCheckoutInline = document.getElementById("btnCheckoutInline");
if (btnCheckoutInline) btnCheckoutInline.addEventListener("click", () => document.getElementById("btnCheckout")?.click());

// Clear cart
const btnClearCart = document.getElementById("btnClearCart");
if (btnClearCart) btnClearCart.addEventListener("click", () => {
  cart = [];
  updateCart();
});

// Category pills
function renderCategoryPills() {
  const wrap = document.getElementById("categoryPills");
  if (!wrap) return;

  const current = document.getElementById("filterCategory").value || "";
  const pills = [
    { id: "", name: "All" },
    ...categories.map(c => ({ id: c.id, name: c.name }))
  ];

  wrap.innerHTML = pills.map(p => `
    <button class="pos-pill ${p.id === current ? "is-active" : ""}" data-cid="${p.id}">
      ${p.name}
    </button>
  `).join("");

  wrap.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.cid || "";
      document.getElementById("filterCategory").value = cid;
      renderCategoryPills();
      renderMenu();
    });
  });
}

// Shift control
async function refreshShift() {
  const info = document.getElementById("shiftInfo");
  try {
    const res = await api("/shifts/current");
    const shift = res.shift;
    if (shift) {
      if (info) info.textContent = `Shift: OPEN • ${new Date(shift.opened_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} • Opening Rp ${formatNumber(shift.opening_cash)}`;
    } else {
      if (info) info.textContent = "Shift: - (belum dibuka)";
    }
  } catch {
    if (info) info.textContent = "Shift: -";
  }
}

document.getElementById("btnOpenShift")?.addEventListener("click", async () => {
  const v = prompt("Buka shift - isi uang awal (Rp):", "0");
  if (v === null) return;
  const opening_cash = parseInt(v || "0", 10);
  try {
    await api("/shifts/open", { method: "POST", body: JSON.stringify({ opening_cash }) });
    await refreshShift();
    alert("Shift berhasil dibuka.");
  } catch (e) {
    alert(e.message || "Gagal buka shift");
  }
});

document.getElementById("btnCloseShift")?.addEventListener("click", async () => {
  const v = prompt("Tutup shift - isi uang akhir (Rp):", "0");
  if (v === null) return;
  const closing_cash = parseInt(v || "0", 10);
  try {
    const res = await api("/shifts/close", { method: "POST", body: JSON.stringify({ closing_cash }) });
    await refreshShift();
    alert(`Shift ditutup. Expected Rp ${formatNumber(res.shift.expected_cash || 0)} • Selisih Rp ${formatNumber(res.shift.variance || 0)}`);
  } catch (e) {
    alert(e.message || "Gagal tutup shift");
  }
});

// Realtime (Socket.IO)
try {
  if (window.io) {
    const socket = window.io();
    socket.on("menu.updated", () => loadMenu());
    socket.on("order.created", () => refreshShift());
  }
} catch {}

// Initialize
loadCategories();
loadMenu();
refreshShift(); */
