import { api } from "../../api.js";
import { customAlert, customConfirm } from "../../utils/dialog.js";

let staff = [];
let employees = [];
let editingId = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="space-y-6">

      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold">Kelola Akun Staff</h1>
          <p class="text-gray-400">Buat dan kelola akun login staff</p>
        </div>
        <button id="btnAdd" class="btn-primary">+ Tambah Staff</button>
      </div>

      <div class="card p-6">
        <h3 class="text-lg font-semibold mb-3">Daftar Staff</h3>
        <div id="table"></div>
      </div>
    </div>

    <!-- MODAL -->
    <div id="modal" class="fixed inset-0 hidden z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/70"></div>

      <form id="form" class="relative card p-6 w-full max-w-md space-y-4">
        <h3 id="modalTitle" class="text-lg font-semibold">Tambah Staff</h3>

        <div>
          <label class="label">Karyawan</label>
          <select id="employee_id" class="input"></select>
        </div>

        <div>
          <label class="label">Role</label>
          <select id="role" class="input">
            <option value="cashier">Kasir</option>
            <option value="staff">Staff</option>
            <option value="supervisor">Supervisor</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div id="pwdWrap">
          <label class="label">Password (min 8 karakter)</label>
          <input id="password" type="password" class="input" minlength="8" />
        </div>

        <label class="flex items-center gap-2">
          <input type="checkbox" id="is_active" checked />
          Akun Aktif
        </label>

        <div class="flex justify-end gap-2">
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
}

/* ================= LOAD ================= */
async function load() {
  try {
    [staff, employees] = await Promise.all([
      api("/api/users"),
      api("/api/employees"),
    ]);

    renderEmployeeOptions();
    renderTable();
  } catch (err) {
    console.error("Error loading staff data:", err);
    const tableEl = document.getElementById("table");
    if (tableEl) {
      tableEl.innerHTML = `<div class="empty">Gagal memuat data: ${
        err.message || "Unknown error"
      }</div>`;
    }
  }
}

/* ================= EMPLOYEE SELECT ================= */
function renderEmployeeOptions() {
  const employeeIdEl = document.getElementById("employee_id");
  employeeIdEl.innerHTML = `<option value="">-- Pilih Karyawan --</option>`;

  const used = new Set(staff.map((s) => s.employee_id));

  employees.forEach((e) => {
    if (!used.has(e.id)) {
      employeeIdEl.innerHTML += `
        <option value="${e.id}">
          ${e.name} (${e.employee_id})
        </option>
      `;
    }
  });
}

/* ================= TABLE ================= */
function renderTable() {
  const tableEl = document.getElementById("table");
  if (!staff.length) {
    tableEl.innerHTML = `
      <div class="text-center py-10 text-gray-400">
        Belum ada staff terdaftar
      </div>`;
    return;
  }

  tableEl.innerHTML = `
    <table class="w-full text-sm">
      <thead>
        <tr>
          <th>Nama</th>
          <th>Username</th>
          <th>Role</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${staff
          .map(
            (s) => `
          <tr>
            <td>${s.employee_name || "-"}</td>
            <td>${s.username}</td>
            <td>${s.role}</td>
            <td>${s.is_active ? "Aktif" : "Nonaktif"}</td>
            <td class="text-right">
              <div style="display: inline-flex; gap: 8px; align-items: center;">
                <button class="btn-ghost text-blue-600" onclick="editStaff('${
                  s.id
                }')">
                  Edit
                </button>
                <button class="btn-ghost text-red-600" onclick="deleteStaff('${
                  s.id
                }')">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>`;
}

/* ================= SUBMIT ================= */
async function submit(e) {
  e.preventDefault();

  const roleEl = document.getElementById("role");
  const isActiveEl = document.getElementById("is_active");
  const employeeIdEl = document.getElementById("employee_id");
  const passwordEl = document.getElementById("password");

  const payload = {
    role: roleEl.value,
    is_active: isActiveEl.checked,
  };

  // 🔒 hanya saat tambah
  if (!editingId) {
    if (!employeeIdEl.value) {
      await customAlert("Pilih karyawan", "Validasi");
      return;
    }
    if (!passwordEl.value || passwordEl.value.length < 8) {
      await customAlert("Password minimal 8 karakter", "Validasi");
      return;
    }
    payload.employee_id = employeeIdEl.value;
    payload.password = passwordEl.value;
  }

  try {
    if (editingId) {
      await api(`/api/users/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      await api("/api/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    closeModal();
    await load();
  } catch (err) {
    console.error("Error creating/updating staff:", err);
    await customAlert(err.message || "Gagal menyimpan staff", "Error");
  }
}

/* ================= CRUD ================= */
window.editStaff = (id) => {
  const s = staff.find((x) => x.id === id);
  if (!s) return;

  const modalEl = document.getElementById("modal");
  const modalTitleEl = document.getElementById("modalTitle");
  const employeeIdEl = document.getElementById("employee_id");
  const roleEl = document.getElementById("role");
  const isActiveEl = document.getElementById("is_active");
  const pwdWrapEl = document.getElementById("pwdWrap");

  editingId = id;
  modalTitleEl.textContent = "Edit Staff";

  employeeIdEl.innerHTML = `
    <option value="${s.employee_id}">
      ${s.employee_name} (${s.username})
    </option>`;
  employeeIdEl.disabled = true;

  roleEl.value = s.role;
  isActiveEl.checked = s.is_active;

  pwdWrapEl.style.display = "none";
  modalEl.classList.remove("hidden");
};

window.deleteStaff = async (id) => {
  const confirmed = await customConfirm(
    "Hapus akun staff ini?",
    "Konfirmasi Hapus"
  );
  if (!confirmed) return;
  try {
    await api(`/api/users/${id}`, { method: "DELETE" });
    await load();
  } catch (err) {
    await customAlert(err.message || "Gagal menghapus staff", "Error");
  }
};

/* ================= MODAL ================= */
function openAdd() {
  const formEl = document.getElementById("form");
  const employeeIdEl = document.getElementById("employee_id");
  const pwdWrapEl = document.getElementById("pwdWrap");
  const modalTitleEl = document.getElementById("modalTitle");
  const modalEl = document.getElementById("modal");

  editingId = null;
  formEl.reset();
  employeeIdEl.disabled = false;
  pwdWrapEl.style.display = "block";
  modalTitleEl.textContent = "Tambah Staff";
  modalEl.classList.remove("hidden");
}

function closeModal() {
  const modalEl = document.getElementById("modal");
  modalEl.classList.add("hidden");
}
