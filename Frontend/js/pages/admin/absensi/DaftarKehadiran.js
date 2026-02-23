import { api } from "../../../api.js";

let attendance = [];
let employees = [];

let period = "daily";
let baseDate = new Date();
let startDate = new Date();
let endDate = new Date();
let selectedEmployee = "all";
let loading = false;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="page space-y-6">

      <!-- HEADER -->
      <div class="header flex justify-between items-center">
        <div>
          <h1 class="text-xl font-semibold">Daftar Kehadiran</h1>
          <p class="text-gray-400">
            Kelola kehadiran karyawan berdasarkan periode waktu
          </p>
        </div>

        <div class="flex gap-2 items-center">
          <select id="employeeFilter" class="input">
            <option value="all">Semua Karyawan</option>
          </select>

          <input type="date" id="dateInput" class="input">
          <button id="exportBtn" class="btn-primary w-full">Export Excel</button>
          <button id="refreshBtn" class="btn-ghost">⟳</button>
        
        </div>
        

      </div>

      <!-- PERIOD TABS -->
      <div class="tabs">
        <button data-period="daily" class="active">Harian</button>
        <button data-period="weekly">Mingguan</button>
        <button data-period="monthly">Bulanan</button>
        <button data-period="yearly">Tahunan</button>
      </div>

      <!-- STATS -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <div class="text-gray-400 text-sm">Total Karyawan</div>
          <div id="totalEmployees" class="text-2xl font-bold">0</div>
        </div>
        <div class="card p-4">
          <div class="text-gray-400 text-sm">Total Hadir</div>
          <div id="totalPresent" class="text-2xl font-bold">0</div>
        </div>
        <div class="card p-4">
          <div class="text-gray-400 text-sm">Tingkat Kehadiran</div>
          <div id="attendanceRate" class="text-2xl font-bold">0%</div>
        </div>
      </div>

      <!-- QUICK CHECKIN -->
      <div class="card p-6">
        <h3 class="font-semibold mb-3">Check-in Cepat (Hari Ini)</h3>
        <div id="quickCheckin" class="flex flex-wrap gap-2"></div>
      </div>

      <!-- TABLE -->
      <div class="card p-6">
        <h3 class="font-semibold mb-1">Riwayat Kehadiran</h3>
        <p id="tablePeriod" class="text-sm text-gray-400 mb-3"></p>
        <div id="tableWrapper"></div>
      </div>

    </div>
  `;

  initDate();
  bindEvents();
  await loadEmployees();
  await loadAttendance();
}

/* ================= INIT ================= */
function initDate() {
  baseDate = new Date();
  document.getElementById("dateInput").valueAsDate = baseDate;
  applyPeriod();
}

/* ================= EVENTS ================= */
function bindEvents() {
  document.getElementById("employeeFilter").onchange = (e) => {
    selectedEmployee = e.target.value;
    loadAttendance();
  };

  document.getElementById("exportBtn").onclick = exportToExcel;

  document.getElementById("dateInput").onchange = (e) => {
    baseDate = new Date(e.target.value);
    applyPeriod();
    loadAttendance();
  };

  document.getElementById("refreshBtn").onclick = loadAttendance;

  document.querySelectorAll("[data-period]").forEach((btn) => {
    btn.onclick = () => {
      document
        .querySelectorAll("[data-period]")
        .forEach((b) => b.classList.remove("active"));

      btn.classList.add("active");
      period = btn.dataset.period;

      applyPeriod();
      loadAttendance();
    };
  });
}

/* ================= PERIOD ================= */
function applyPeriod() {
  const d = new Date(baseDate);

  if (period === "daily") {
    startDate = new Date(d);
    endDate = new Date(d);
  } else if (period === "weekly") {
    const day = d.getDay() || 7;
    startDate = new Date(d);
    startDate.setDate(d.getDate() - day + 1);

    endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
  } else if (period === "monthly") {
    startDate = new Date(d.getFullYear(), d.getMonth(), 1);
    endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  } else if (period === "yearly") {
    startDate = new Date(d.getFullYear(), 0, 1);
    endDate = new Date(d.getFullYear(), 11, 31);
  }
}

/* ================= LOAD EMPLOYEES ================= */
async function loadEmployees() {
  employees = (await api("/api/employees")) || [];

  const select = document.getElementById("employeeFilter");
  select.innerHTML = `<option value="all">Semua Karyawan</option>`;

  employees.forEach((e) => {
    select.innerHTML += `<option value="${e.id}">${e.name}</option>`;
  });

  document.getElementById("totalEmployees").textContent = employees.length;
}

/* ================= LOAD ATTENDANCE ================= */
async function loadAttendance() {
  loading = true;
  renderTable();

  const params = new URLSearchParams({
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
  });

  if (selectedEmployee !== "all") {
    params.append("employee_id", selectedEmployee);
  }

  attendance = await api(`/api/attendance?${params.toString()}`);
  loading = false;

  renderStats();
  renderQuickCheckin();
  renderTable();
}

/* ================= STATS ================= */
function renderStats() {
  const uniquePresent = new Set(attendance.map((a) => a.employee_id)).size;

  document.getElementById("totalPresent").textContent = uniquePresent;
  document.getElementById("attendanceRate").textContent =
    employees.length > 0
      ? `${Math.round((uniquePresent / employees.length) * 100)}%`
      : "0%";
}

/* ================= QUICK CHECKIN ================= */
function renderQuickCheckin() {
  const wrap = document.getElementById("quickCheckin");
  wrap.innerHTML = "";

  const today = formatDate(new Date());

  employees.forEach((emp) => {
    const checkedIn = attendance.some(
      (a) => a.employee_id === emp.id && a.check_in.startsWith(today),
    );

    const btn = document.createElement("button");
    btn.textContent = emp.name;
    btn.className = checkedIn ? "btn-secondary" : "btn-outline";
    btn.disabled = checkedIn;
    btn.onclick = () => checkin(emp.id);

    wrap.appendChild(btn);
  });
}

/* ================= TABLE ================= */
function renderTable() {
  const wrap = document.getElementById("tableWrapper");

  document.getElementById("tablePeriod").textContent =
    `${formatDate(startDate)} – ${formatDate(endDate)}`;

  if (loading) {
    wrap.innerHTML = `<div class="text-gray-400">Loading...</div>`;
    return;
  }

  if (!attendance.length) {
    wrap.innerHTML = `<div class="empty">Tidak ada data kehadiran</div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="w-full text-sm">
      <thead class="border-b text-gray-400">
        <tr>
          <th class="py-2 text-left">Nama</th>
          <th class="py-2 text-left">Jabatan</th>
          <th class="py-2">Masuk</th>
          <th class="py-2">Pulang</th>
          <th class="py-2">Status</th>
          <th class="py-2 text-right">Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${attendance
          .map(
            (a) => `
          <tr class="border-b">
            <td class="py-2">${a.employee_name}</td>
            <td class="py-2 capitalize">${a.role}</td>
            <td class="py-2">${formatTime(a.check_in)}</td>
            <td class="py-2">${a.check_out ? formatTime(a.check_out) : "-"}</td>
            <td class="py-2">${a.check_out ? "Selesai" : "Bekerja"}</td>
            <td class="py-2 text-right">
              ${
                !a.check_out
                  ? `<button class="btn-ghost" onclick="checkout('${a.id}')">
                      Check-out
                    </button>`
                  : ""
              }
            </td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

/* ================= ACTIONS ================= */
window.checkin = async (employeeId) => {
  try {
    await api("/api/attendance/check-in", {
      method: "POST",
      body: JSON.stringify({ employee_id: employeeId }),
    });

    baseDate = new Date();
    period = "daily";

    document.getElementById("dateInput").valueAsDate = baseDate;
    document
      .querySelectorAll("[data-period]")
      .forEach((b) => b.classList.remove("active"));
    document.querySelector('[data-period="daily"]').classList.add("active");

    applyPeriod();
    await loadAttendance();
  } catch (e) {
    alert(e.message || "Gagal check-in");
  }
};

window.checkout = async (id) => {
  await api(`/api/attendance/check-out/${id}`, { method: "POST" });
  loadAttendance();
};

/* ================= UTIL ================= */
function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function formatTime(t) {
  return new Date(t).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function exportToExcel() {
  if (!attendance.length) {
    alert("Tidak ada data kehadiran untuk diekspor");
    return;
  }

  // Load SheetJS jika belum ada
  if (typeof XLSX === "undefined") {
    const script = document.createElement("script");
    script.src =
      "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
    script.onload = () => doExport();
    document.head.appendChild(script);
  } else {
    doExport();
  }

  function doExport() {
    const periodText =
      period === "daily"
        ? "Harian"
        : period === "weekly"
          ? "Mingguan"
          : period === "monthly"
            ? "Bulanan"
            : "Tahunan";

    const meta = [
      { Keterangan: "Periode", Nilai: periodText },
      { Keterangan: "Tanggal Awal", Nilai: formatDate(startDate) },
      { Keterangan: "Tanggal Akhir", Nilai: formatDate(endDate) },
      {
        Keterangan: "Karyawan",
        Nilai:
          selectedEmployee === "all"
            ? "Semua Karyawan"
            : employees.find((e) => e.id == selectedEmployee)?.name || "",
      },
      { Keterangan: "Total Data", Nilai: attendance.length },
    ];

    const rows = attendance.map((a) => ({
      Nama: a.employee_name,
      Jabatan: a.role,
      "Check-in": new Date(a.check_in).toLocaleString("id-ID"),
      "Check-out": a.check_out
        ? new Date(a.check_out).toLocaleString("id-ID")
        : "-",
      Status: a.check_out ? "Selesai" : "Bekerja",
    }));

    const wb = XLSX.utils.book_new();

    /* === SHEET: INFO LAPORAN (LEGA) === */
    const wsMeta = XLSX.utils.json_to_sheet(meta);
    wsMeta["!cols"] = [
      { wch: 30 }, // Keterangan
      { wch: 25 }, // Nilai
    ];
    XLSX.utils.book_append_sheet(wb, wsMeta, "Info Laporan");

    /* === SHEET: DATA KEHADIRAN (LEGA) === */
    const wsData = XLSX.utils.json_to_sheet(rows);
    wsData["!cols"] = [
      { wch: 24 }, // Nama
      { wch: 18 }, // Jabatan
      { wch: 26 }, // Check-in
      { wch: 26 }, // Check-out
      { wch: 16 }, // Status
    ];
    XLSX.utils.book_append_sheet(wb, wsData, "Data Kehadiran");

    const filename = `Kehadiran_${periodText}_${formatDate(
      startDate,
    )}_${formatDate(endDate)}.xlsx`;

    XLSX.writeFile(wb, filename);
  }
}
