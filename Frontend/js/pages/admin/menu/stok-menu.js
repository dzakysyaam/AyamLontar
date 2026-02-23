import { api } from "../../../api.js";

let items = [];
let searchText = "";
let editingItem = null;

/* ================= RENDER ================= */
export async function render(container) {
  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex justify-between items-center">
        <h2 class="text-xl font-semibold">Stok Bahan</h2>
        <div>
          <button id="addBtn" class="btn-primary">+ Tambah Bahan</button>
          <button id="exportBtn" class="btn-primary">Export Excel</button>
        </div>
       
      </div>



      <input id="search" class="input" placeholder="Cari bahan..." />

      <div id="table"></div>
    </div>

    <!-- MODAL -->
    <div id="modal" class="fixed inset-0 hidden z-50 flex items-center justify-center bg-black/70">
      <form id="form" class="bg-white rounded-xl p-6 space-y-3 w-full max-w-md">
        <h3 class="font-semibold text-lg" id="modalTitle">Tambah Bahan</h3>

        <input id="name" class="input" placeholder="Nama bahan" required />
        <input id="quantity" type="number" class="input" placeholder="Jumlah" required />

        <select id="unit" class="input">
          <option value="kg">Kg</option>
          <option value="gram">Gram</option>
          <option value="siung">Siung</option>
          <option value="buah">Buah</option>
          <option value="other">Lainnya</option>
        </select>
        <input id="custom_unit" class="input hidden" placeholder="Isi satuan sendiri" />

        <input id="min_stock" type="number" class="input" placeholder="Batas minimum" />

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel" class="btn-ghost">Batal</button>
          <button type="submit" class="btn-primary">Simpan</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById("search").oninput = (e) => {
    searchText = e.target.value;
    renderTable();
  };

  document.getElementById("addBtn").onclick = openAdd;
  // Damassdev
  document.getElementById("exportBtn").onclick = () => {
    exportStockToExcel();
  };

  document.getElementById("cancel").onclick = closeModal;
  document.getElementById("form").onsubmit = submit;

  // 🔒 penting: klik form tidak nutup modal
  document.getElementById("form").onclick = (e) => e.stopPropagation();
  document.getElementById("modal").onclick = closeModal;

  // Damassdev
  const unitEl = document.getElementById("unit");
  const customUnitEl = document.getElementById("custom_unit");

  unitEl.onchange = () => {
    if (unitEl.value === "other") {
      customUnitEl.classList.remove("hidden");
    } else {
      customUnitEl.classList.add("hidden");
      customUnitEl.value = "";
    }
  };

  await load();
}

/* ================= LOAD ================= */
async function load() {
  items = await api("/api/ingredients");
  renderTable();
}

/* ================= TABLE ================= */
function renderTable() {
  const table = document.getElementById("table");

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  if (!filtered.length) {
    table.innerHTML = `<div class="text-gray-400 text-center py-6">Tidak ada data</div>`;
    return;
  }

  table.innerHTML = `
    <table class="w-full text-sm">
      <thead>
        <tr>
          <th>Nama</th>
          <th>Qty</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map((i) => {
            let warn = "OK";
            const q = Number(i.quantity);
            // Logicnya aneh dibawah ini
            // if (i.unit === "kg" && q < 2) warn = "⚠ Menipis";
            // if (i.unit === "gram" && q < 200) warn = "⚠ Menipis";
            // if (i.unit === "siung" && q < 2) warn = "⚠ Menipis";
            // if (i.unit === "buah" && q < 10) warn = "⚠ Menipis";

            // // Damassdev
            // // if (i.min_stock != null && q < Number(i.min_stock)) warn = "⚠ Menipis";
            // if (i.unit == "other" && q < 5) warn = "⚠ Menipis";
            const min = Number(i.min_stock ?? 0);
            if (min > 0 && q <= min) warn = "⚠ Menipis";

            return `
            <tr>
              <td>${i.name}</td>
              <td>${i.quantity} ${i.unit}</td>
              <td>${warn}</td>
              <td class="space-x-2">
                <button class="btn-ghost text-blue-600" onclick="window.editStock('${i.id}')">Edit</button>
                <button class="btn-ghost text-red-600" onclick="window.deleteStock('${i.id}')">Hapus</button>
              </td>
            </tr>
          `;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

/* ================= ACTIONS ================= */
window.plusStock = async (id) => {
  const qty = Number(prompt("Tambah stok sebanyak:"));
  if (!qty) return;

  await api(`/api/ingredients/${id}/add`, {
    method: "PUT",
    body: JSON.stringify({ quantity: qty }),
  });
  load();
};

window.minusStock = async (id) => {
  const qty = Number(prompt("Kurangi stok sebanyak:"));
  if (!qty) return;

  await api(`/api/ingredients/${id}/subtract`, {
    method: "PUT",
    body: JSON.stringify({ quantity: qty }),
  });
  load();
};

window.editStock = (id) => {
  editingItem = items.find((i) => i.id === id);
  if (!editingItem) return;

  document.getElementById("modalTitle").textContent = "Edit Bahan";
  document.getElementById("name").value = editingItem.name;
  document.getElementById("quantity").value = editingItem.quantity;
  document.getElementById("min_stock").value = editingItem.min_stock || "";

  const unitEl = document.getElementById("unit");
  const customUnitEl = document.getElementById("custom_unit");

  const defaultUnits = ["kg", "gram", "siung", "buah"];

  if (defaultUnits.includes(editingItem.unit)) {
    unitEl.value = editingItem.unit;
    customUnitEl.classList.add("hidden");
    customUnitEl.value = "";
  } else {
    unitEl.value = "other";
    customUnitEl.classList.remove("hidden");
    customUnitEl.value = editingItem.unit;
  }

  openModal();
};

window.deleteStock = async (id) => {
  if (!confirm("Hapus bahan ini?")) return;
  await api(`/api/ingredients/${id}`, { method: "DELETE" });
  load();
};

/* ================= SUBMIT ================= */
async function submit(e) {
  e.preventDefault();

  const nameEl = document.getElementById("name");
  const qtyEl = document.getElementById("quantity");
  const unitEl = document.getElementById("unit");
  const minEl = document.getElementById("min_stock");
  const customUnitEl = document.getElementById("custom_unit");
  // Damassdev
  const unit =
    unitEl.value === "other" ? customUnitEl.value.trim() : unitEl.value;

  if (!unit) {
    alert("Satuan wajib diisi");
    return;
  }

  if (!nameEl || !qtyEl || !unitEl) {
    alert("Form tidak lengkap");
    return;
  }

  const name = nameEl.value.trim();
  if (!name) {
    alert("Nama bahan wajib diisi");
    return;
  }

  const payload = {
    name,
    quantity: Number(qtyEl.value) || 0,
    unit,
    min_stock: minEl?.value ? Number(minEl.value) : null,
  };

  if (editingItem) {
    await api(`/api/ingredients/${editingItem.id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  } else {
    await api("/api/ingredients", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  closeModal();
  await load();
}

/* ================= MODAL ================= */
function openAdd() {
  editingItem = null;
  document.getElementById("form").reset();
  document.getElementById("modalTitle").textContent = "Tambah Bahan";
  openModal();
}

function openModal() {
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

// Damassdev
async function exportStockToExcel() {
  if (!items || items.length === 0) {
    alert("Tidak ada data stok untuk diekspor");
    return;
  }

  // load SheetJS kalau belum ada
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
    const data = items.map((i) => ({
      "Nama Bahan": i.name,
      "Jumlah Stok": i.quantity,
      Satuan: i.unit,
      "Minimum Stok": i.min_stock ?? "",
    }));

    const ws = XLSX.utils.json_to_sheet(data);

    // Damassdev
    ws["!cols"] = [
      { wch: 30 }, // Nama Bahan
      { wch: 18 }, // Jumlah Stok
      { wch: 15 }, // Satuan
      { wch: 18 }, // Minimum Stok
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stok Bahan");

    const filename = `Stok_Bahan_${new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, "_")}.xlsx`;

    XLSX.writeFile(wb, filename);
  }
}
