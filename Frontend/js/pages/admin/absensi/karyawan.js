import { api } from "../../../api.js";
import { customAlert, customConfirm } from "../../../utils/dialog.js";

let employees = [];
let editing = null;
let searchText = "";

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-semibold">Data Karyawan</h1>
          <p class="text-gray-400">Kelola data karyawan restoran</p>
        </div>
        <button id="btnAdd" class="btn-primary">+ Tambah Karyawan</button>
      </div>

      <!-- STATS -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <div>Total Karyawan</div>
          <div id="totalCount" class="text-2xl font-bold">0</div>
        </div>
        <div class="card p-4">
          <div>Karyawan Aktif</div>
          <div id="activeCount" class="text-2xl font-bold text-green-500">0</div>
        </div>
        <div class="card p-4">
          <div>Jabatan</div>
          <div id="roleCount" class="text-2xl font-bold">0</div>
        </div>
      </div>

      <!-- SEARCH -->
      <input id="search" class="input max-w-md" placeholder="Cari nama atau ID karyawan..." />

      <!-- TABLE -->
      <div class="card p-4">
        <div id="table"></div>
      </div>
    </div>

    <!-- MODAL -->
    <div id="modal" class="fixed inset-0 hidden z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/70"></div>

      <form id="form" class="relative card p-6 w-full max-w-md space-y-3">
        <h3 id="modalTitle" class="text-lg font-semibold">Tambah Karyawan</h3>

        <input id="employee_id" class="input" placeholder="ID Karyawan (otomatis jika kosong)" />
        <input id="name" class="input" placeholder="Nama Lengkap *" required />

        <select id="role" class="input" required>
          <option value="">Pilih Jabatan</option>
          <option value="kasir">Kasir</option>
          <option value="waiters">Waiters</option>
          <option value="koki">Koki</option>
          <option value="other">Lainnya</option>
        </select>
        <input id="custom_role" class="input hidden" placeholder="Isi role sendiri" />

        <input id="phone" class="input" placeholder="No. Telepon" />

        <label class="flex justify-between items-center">
          <span>Status Aktif</span>
          <input id="active" type="checkbox" checked />
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="btnCancel" class="btn-ghost">Batal</button>
          <button class="btn-primary">Simpan</button>
        </div>
      </form>
    </div>
  `;

  bindEvents();
  await load();
}

/* ================= EVENTS ================= */
function bindEvents() {
  document.getElementById("btnAdd").onclick = openAdd;
  document.getElementById("btnCancel").onclick = closeModal;
  document.getElementById("form").onsubmit = submit;

  document.getElementById("search").oninput = (e) => {
    searchText = e.target.value;
    renderTable();
  };
  role.onchange = () => {
    //Damassdev
    if (role.value === "other") {
      custom_role.classList.remove("hidden");
    } else {
      custom_role.classList.add("hidden");
      custom_role.value = "";
    }
  };
}

/* ================= LOAD ================= */
async function load() {
  employees = await api("/api/employees");
  renderStats();
  renderTable();
}

/* ================= STATS ================= */
function renderStats() {
  document.getElementById("totalCount").textContent = employees.length;
  document.getElementById("activeCount").textContent = employees.filter(
    (e) => e.is_active,
  ).length;

  const roles = new Set(employees.map((e) => e.role));
  document.getElementById("roleCount").textContent = roles.size;
}

/* ================= TABLE ================= */
function renderTable() {
  const table = document.getElementById("table");

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchText.toLowerCase()) ||
      e.employee_id.toLowerCase().includes(searchText.toLowerCase()),
  );

  if (!filtered.length) {
    table.innerHTML = `<div class="text-center py-10 text-gray-400">Belum ada data karyawan</div>`;
    return;
  }

  table.innerHTML = `
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b">
          <th class="text-left py-2">ID</th>
          <th class="text-left">Nama</th>
          <th class="text-left">Jabatan</th>
          <th class="text-left">Status</th>
          <th class="text-right">Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map(
            (e) => `
          <tr class="border-b hover:bg-white/5">
            <td class="font-mono">${e.employee_id}</td>
            <td>${e.name}</td>
            <td class="capitalize">${e.role}</td>
            <td>
              ${
                e.is_active
                  ? '<span class="text-green-400">Aktif</span>'
                  : '<span class="text-gray-400">Nonaktif</span>'
              }
            </td>
            <td class="text-right">
              <div style="display: inline-flex; gap: 8px; align-items: center;">
                <button class="btn-ghost text-blue-600" onclick="window.editEmployee('${
                  e.id
                }')">
                  Edit
                </button>
                <button class="btn-ghost text-red-600" onclick="window.deleteEmployee('${
                  e.id
                }')">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

/* ================= CRUD ================= */
window.editEmployee = (id) => {
  const emp = employees.find((e) => e.id === id);
  if (!emp) return;

  editing = emp;

  // ambil element DOM (BUKAN value)
  const employeeIdEl = document.getElementById("employee_id");
  const nameEl = document.getElementById("name");
  const roleEl = document.getElementById("role");
  const phoneEl = document.getElementById("phone");
  const activeEl = document.getElementById("active");

  // isi value
  if (employeeIdEl) employeeIdEl.value = emp.employee_id || "";
  if (nameEl) nameEl.value = emp.name || "";
  if (roleEl) roleEl.value = emp.role || "";
  if (phoneEl) phoneEl.value = emp.phone || "";
  if (activeEl) activeEl.checked = emp.is_active ?? true;

  const defaultRoles = ["kasir", "waiters", "koki"]; //Damassdev

  const roleValue = (emp.role || "").toLowerCase(); //Damassdev

  if (defaultRoles.includes(roleValue)) {
    role.value = roleValue;
    custom_role.classList.add("hidden");
    custom_role.value = "";
  } else {
    role.value = "other";
    custom_role.classList.remove("hidden");
    custom_role.value = emp.role;
  }

  document.getElementById("modalTitle").textContent = "Edit Karyawan";
  openModal();
};

window.deleteEmployee = async (id) => {
  const confirmed = await customConfirm(
    "Hapus karyawan ini?",
    "Konfirmasi Hapus",
  );
  if (!confirmed) return;
  await api(`/api/employees/${id}`, { method: "DELETE" });
  load();
};

async function submit(e) {
  e.preventDefault();

  const employeeIdEl = document.getElementById("employee_id");
  const nameEl = document.getElementById("name");
  const roleEl = document.getElementById("role");
  const phoneEl = document.getElementById("phone");
  const activeEl = document.getElementById("active");

  const name = nameEl.value.trim();
  const roleValue =
    roleEl.value === "other"
      ? custom_role.value.trim() //Damassdev
      : roleEl.value;

  if (!name) {
    await customAlert("Nama karyawan wajib diisi", "Validasi");
    return;
  }

  if (!roleValue) {
    await customAlert("Jabatan wajib diisi", "Validasi");
    return;
  }

  const payload = {
    employee_id: employeeIdEl.value.trim() || null,
    name,
    role: roleValue,
    phone: phoneEl.value.trim() || null,
    is_active: activeEl.checked,
  };

  try {
    if (editing) {
      await api(`/api/employees/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      await api("/api/employees", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    closeModal();
    load();
  } catch (err) {
    await customAlert(err.message || "Gagal menyimpan karyawan", "Error");
  }
}

/* ================= MODAL ================= */
function openAdd() {
  editing = null;
  form.reset();
  employee_id.disabled = false;
  active.checked = true;
  custom_role.classList.add("hidden"); //Damassdev
  modalTitle.textContent = "Tambah Karyawan";
  openModal();
}

function openModal() {
  modal.classList.remove("hidden");
}
function closeModal() {
  modal.classList.add("hidden");
}

/* ================= UTIL ================= */
function generateId() {
  return "EMP" + Date.now().toString().slice(-6);
}
