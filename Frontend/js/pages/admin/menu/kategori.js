import { api } from "../../../api.js";
import { customAlert, customConfirm } from "../../../utils/dialog.js";

let categories = [];
let editing = null;

/* ================= RENDER ================= */
export function render(container) {
  container.innerHTML = `
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">Kategori Menu</h1>
          <p class="text-gray-400">
            Kelola kategori untuk menu restoran Anda
          </p>
        </div>

        <button id="btnAdd" class="btn-primary px-5 py-3 rounded-xl">
          + Tambah Kategori
        </button>
      </div>

      <!-- TOTAL CARD -->
      <div class="card p-6">
        <div class="text-gray-400">Total Kategori</div>
        <div id="totalCount" class="text-3xl font-bold">0</div>
        <div id="activeCount" class="text-sm text-gray-500">0 aktif</div>
      </div>

      <!-- TABLE -->
      <div class="card p-6">
        <h3 class="text-xl font-semibold mb-4">Daftar Kategori</h3>
        <div id="tableWrapper"></div>
      </div>
    </div>

    <!-- ===== MODAL ===== -->
    <div id="modal" class="fixed inset-0 z-50 hidden flex items-center justify-center">
      <!-- overlay solid -->
      <div class="absolute inset-0 bg-black/80"></div>

      <!-- modal card -->
      <div class="relative w-full max-w-lg card p-6">
        <div class="flex justify-between items-center mb-4">
          <div>
            <h3 id="modalTitle" class="text-xl font-semibold">
              Tambah Kategori
            </h3>
            <p class="text-gray-400 text-sm">
              Atur informasi kategori menu
            </p>
          </div>
          <button id="closeModal" class="text-gray-400 hover:text-white">✕</button>
        </div>

        <form id="form" class="space-y-4">
          <div>
            <label class="label">Nama Kategori</label>
            <input id="name" class="input" required />
          </div>

          <div>
            <label class="label">Deskripsi</label>
            <textarea id="description" class="input"></textarea>
          </div>

          <div class="flex items-center gap-3">
            <input id="active" type="checkbox" checked />
            <span>Status Aktif</span>
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <button type="button" id="btnCancel" class="btn-ghost">
              Batal
            </button>
            <button type="submit" class="btn-primary">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  bindEvents();
  load();
}

/* ================= EVENTS ================= */
function bindEvents() {
  document.getElementById("btnAdd").addEventListener("click", openAdd);
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("btnCancel").addEventListener("click", closeModal);
  document.getElementById("form").addEventListener("submit", submit);
}

/* ================= LOAD ================= */
async function load() {
  try {
    categories = await api("api/categories");
    renderTable();
  } catch (err) {
    await customAlert("Gagal memuat kategori", "Error");
    console.error(err);
  }
}

/* ================= TABLE ================= */
function renderTable() {
  const wrap = document.getElementById("tableWrapper");
  const total = categories.length;
  const active = categories.filter((c) => c.is_active).length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("activeCount").textContent = `${active} aktif`;

  if (!total) {
    wrap.innerHTML = `
      <div class="text-gray-400 text-center py-10">
        Belum ada kategori
      </div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="w-full text-sm">
      <thead class="text-gray-400 border-b">
        <tr>
          <th class="py-3 text-left">Nama</th>
          <th class="py-3 text-left">Status</th>
          <th class="py-3 text-right">Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${categories
          .map(
            (c) => `
          <tr class="border-b hover:bg-white/5">
            <td class="py-3">${c.name}</td>
            <td class="py-3">
              ${
                c.is_active
                  ? '<span class="text-green-400">Aktif</span>'
                  : '<span class="text-gray-500">Nonaktif</span>'
              }
            </td>
            <td class="py-3 text-right">
              <div style="display: inline-flex; gap: 8px; align-items: center;">
                <button data-id="${
                  c.id
                }" class="btn-edit btn-ghost text-blue-600 text-sm px-2 py-1">
                  Edit
                </button>
                <button data-id="${
                  c.id
                }" class="btn-delete btn-ghost text-sm px-2 py-1 text-red-600">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;

  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.onclick = () => editCategory(btn.dataset.id);
  });

  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.onclick = () => deleteCategory(btn.dataset.id);
  });
}

/* ================= CRUD ================= */
function editCategory(id) {
  editing = categories.find((c) => c.id === id);
  document.getElementById("modalTitle").textContent = "Edit Kategori";
  document.getElementById("name").value = editing.name;
  document.getElementById("description").value = editing.description || "";
  document.getElementById("active").checked = editing.is_active;
  openModal();
}

async function deleteCategory(id) {
  const confirmed = await customConfirm(
    "Hapus kategori ini?",
    "Konfirmasi Hapus"
  );
  if (!confirmed) return;
  await api(`api/categories/${id}`, { method: "DELETE" });
  load();
}

async function submit(e) {
  e.preventDefault();

  const nameEl = document.getElementById("name");
  const descEl = document.getElementById("description");
  const activeEl = document.getElementById("active");

  const name = nameEl.value.trim();
  if (!name) {
    await customAlert("Nama kategori wajib diisi", "Validasi");
    return;
  }

  const payload = {
    name,
    description: descEl.value || null,
    is_active: activeEl.checked,
  };

  if (editing) {
    await api(`api/categories/${editing.id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  } else {
    await api("api/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  closeModal();
  load();
}

/* ================= MODAL ================= */
function openAdd() {
  editing = null;
  document.getElementById("form").reset();
  document.getElementById("active").checked = true;
  document.getElementById("modalTitle").textContent = "Tambah Kategori";
  openModal();
}

function openModal() {
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}
