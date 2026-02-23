import { api } from "../../api.js";

let promotions = [];
let menus = [];
let editing = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold">Promosi</h1>
          <p class="text-gray-400">Kelola diskon menu</p>
        </div>
        <button id="btnAdd" class="btn-primary">+ Tambah Promosi</button>
      </div>

      <!-- STATS -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <div class="text-gray-400">Total Promosi</div>
          <div id="totalPromo" class="text-2xl font-bold">0</div>
        </div>
        <div class="card p-4">
          <div class="text-gray-400">Promosi Aktif</div>
          <div id="activePromo" class="text-2xl font-bold text-green-400">0</div>
        </div>
        <div class="card p-4">
          <div class="text-gray-400">Menu dengan Promo</div>
          <div id="menuPromo" class="text-2xl font-bold">0</div>
        </div>
      </div>

      <!-- TABLE -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold mb-2">Daftar Promosi</h3>
        <div id="table"></div>
      </div>
    </div>

    <!-- MODAL -->
    <div id="modal" class="fixed inset-0 hidden z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/70"></div>

      <form id="form" class="relative card p-6 w-full max-w-lg space-y-4">
        <h3 id="modalTitle" class="text-lg font-semibold">Promosi</h3>

        <div>
          <label class="label">Menu *</label>
          <select id="menu_id" class="input" required></select>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Diskon (%)</label>
            <input id="discount_percentage" type="number" class="input" min="0" max="100" />
          </div>
          <div>
            <label class="label">Diskon (Rp)</label>
            <input id="discount_amount" type="number" class="input" min="0" />
          </div>
        </div>

        <!-- PREVIEW -->
        <div class="card p-3 bg-black/30">
          <div class="text-sm text-gray-400">Preview Harga</div>
          <div id="pricePreview" class="font-semibold">-</div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Tanggal Mulai</label>
            <input id="start_date" type="date" class="input" required />
          </div>
          <div>
            <label class="label">Tanggal Berakhir</label>
            <input id="end_date" type="date" class="input" required />
          </div>
        </div>

        <label class="flex justify-between items-center">
          <span>Status Aktif</span>
          <input id="is_active" type="checkbox" checked />
        </label>

        <div class="flex justify-between pt-2">
          <button type="button" id="btnDelete" class="btn-ghost text-red-400 hidden">
            Hapus
          </button>

          <div class="flex gap-2">
            <button type="button" id="btnCancel" class="btn-ghost">Tutup</button>
            <button class="btn-primary">Simpan</button>
          </div>
        </div>
      </form>
    </div>
  `;

  bindEvents();
  await load();
}

/* ================= EVENTS ================= */
function bindEvents() {
  btnAdd.onclick = openAdd;
  btnCancel.onclick = closeModal;
  btnDelete.onclick = remove;
  form.onsubmit = submit;

  discount_percentage.oninput = () => {
    if (discount_percentage.value) {
      discount_amount.value = "";
      discount_amount.disabled = true;
    } else {
      discount_amount.disabled = false;
    }
    updatePreview();
  };

  discount_amount.oninput = () => {
    if (discount_amount.value) {
      discount_percentage.value = "";
      discount_percentage.disabled = true;
    } else {
      discount_percentage.disabled = false;
    }
    updatePreview();
  };

  menu_id.onchange = updatePreview;
}

/* ================= LOAD ================= */
async function load() {
  [promotions, menus] = await Promise.all([
    api("/api/promotions"),
    api("/api/menu")
  ]);

  renderStats();
  renderMenuOptions();
  renderTable();
}

/* ================= STATS ================= */
function renderStats() {
  totalPromo.textContent = promotions.length;
  const active = promotions.filter(isActive);
  activePromo.textContent = active.length;
  menuPromo.textContent = new Set(active.map(p => p.menu_id)).size;
}

/* ================= TABLE ================= */
function renderTable() {
  if (!promotions.length) {
    table.innerHTML = `<div class="text-gray-400 text-center py-10">Belum ada promosi</div>`;
    return;
  }

  table.innerHTML = `
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b text-gray-400">
          <th class="text-left py-2">Menu</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${promotions.map(p => `
          <tr
            class="border-b hover:bg-white/5 cursor-pointer"
            onclick="openDetail('${p.id}')"
          >
            <td class="text-blue-400 underline">${p.menu_name}</td>
            <td>${statusText(p)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

/* ================= DETAIL ================= */
window.openDetail = (id) => {
  editing = promotions.find(p => p.id === id);
  if (!editing) return;

  menu_id.value = editing.menu_id;

  if (editing.discount_type === "percentage") {
    discount_percentage.value = editing.discount_value;
    discount_amount.value = "";
    discount_amount.disabled = true;
  } else {
    discount_amount.value = editing.discount_value;
    discount_percentage.value = "";
    discount_percentage.disabled = true;
  }

  start_date.value = editing.start_date.slice(0, 10);
  end_date.value = editing.end_date.slice(0, 10);
  is_active.checked = editing.is_active;

  modalTitle.textContent = "Detail Promosi";
  btnDelete.classList.remove("hidden");

  updatePreview();
  openModal();
};

/* ================= FORM ================= */
async function submit(e) {
  e.preventDefault();

  const discount_type = discount_percentage.value
    ? "percentage"
    : "fixed";

  const discount_value = discount_percentage.value || discount_amount.value;

  const payload = {
    menu_id: menu_id.value,
    discount_type,
    discount_value,
    start_date: start_date.value,
    end_date: end_date.value,
    is_active: is_active.checked
  };

  if (editing) {
    await api(`/api/promotions/${editing.id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  } else {
    await api("/api/promotions", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  closeModal();
  load();
}

/* ================= DELETE ================= */
async function remove() {
  if (!editing) return;
  if (!confirm("Hapus promosi ini?")) return;

  await api(`/api/promotions/${editing.id}`, { method: "DELETE" });
  closeModal();
  load();
}

/* ================= UTIL ================= */
function renderMenuOptions() {
  menu_id.innerHTML = `<option value="">Pilih menu</option>`;
  menus.forEach(m => {
    menu_id.innerHTML += `<option value="${m.id}" data-price="${m.price}">
      ${m.name} (${formatRp(m.price)})
    </option>`;
  });
}

function updatePreview() {
  const opt = menu_id.selectedOptions[0];
  if (!opt) return;

  const price = Number(opt.dataset.price || 0);
  let final = price;

  if (discount_percentage.value) {
    final = price - (price * discount_percentage.value / 100);
  } else if (discount_amount.value) {
    final = price - discount_amount.value;
  }

  pricePreview.textContent = `${formatRp(price)} → ${formatRp(Math.max(final, 0))}`;
}

function openAdd() {
  editing = null;
  form.reset();
  btnDelete.classList.add("hidden");
  discount_percentage.disabled = false;
  discount_amount.disabled = false;
  modalTitle.textContent = "Tambah Promosi";
  pricePreview.textContent = "-";
  openModal();
}

function openModal() {
  modal.classList.remove("hidden");
}
function closeModal() {
  modal.classList.add("hidden");
}

function formatRp(n) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(n);
}

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function endOfDay(d) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

function isActive(p) {
  const now = new Date()
  const start = startOfDay(p.start_date)
  const end = endOfDay(p.end_date)

  return p.is_active && now >= start && now <= end
}

function statusText(p) {
  const now = new Date()
  const start = startOfDay(p.start_date)
  const end = endOfDay(p.end_date)

  if (!p.is_active) return "Nonaktif"
  if (now < start) return "Belum Mulai"
  if (now > end) return "Berakhir"

  return "Aktif"
}
