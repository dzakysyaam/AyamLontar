import { api } from "../../../api.js";

let menuItems = [];
let categories = [];
let editingItem = null;

export async function render(container) {
  container.innerHTML = `
    <div class="page">
      <div class="header">
        <h2 class="text-xl font-semibold">Daftar Menu</h2>
        <button id="addBtn" class="btn-primary">+ Tambah Menu</button>
      </div>

      <div class="toolbar">
        <input 
          id="search" 
          class="input" 
          placeholder="Cari menu..." 
          style="max-width: 300px;"
        />
        <select id="categoryFilter" class="input" style="max-width: 200px;">
          <option value="">Semua Kategori</option>
        </select>
      </div>

      <div id="menuTable"></div>
    </div>

    <!-- Modal -->
    <div id="modal" class="modal hidden">
      <div class="modal-card">
        <h3 class="font-semibold text-lg mb-4">${
          editingItem ? "Edit" : "Tambah"
        } Menu</h3>
        <form id="form">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2 space-y-2">
              <label class="label">Nama Menu *</label>
              <input id="name" class="input" placeholder="Nama menu" required />
            </div>
            <div class="space-y-2">
              <label class="label">Gambar Menu</label>
              <input id="image" type="file" class="input" accept=".jpg,.jpeg,.png,.svg,image/*" />
            </div>
          </div>
          <div id="imagePreview" class="hidden">
            <img id="imagePreviewImg" alt="Preview" class="w-28 h-28 rounded-xl object-cover border" />
            <div class="text-xs text-gray-500 mt-1">Preview gambar menu</div>
          </div>
          <div class="space-y-2">
            <label class="label">Kategori</label>
            <select id="category" class="input">
              <option value="">Tanpa Kategori</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="label">Harga *</label>
            <input id="price" type="number" class="input" placeholder="0" min="0" required />
          </div>
          <div class="space-y-2">
            <label class="label">Stok *</label>
            <input id="stock" type="number" class="input" placeholder="0" min="0" required />
          </div>
          <div class="space-y-2">
            <label class="label">Deskripsi</label>
            <textarea id="description" class="input" rows="3" placeholder="Deskripsi menu"></textarea>
          </div>
          <div class="space-y-2">
            <label class="flex items-center gap-2">
              <input type="checkbox" id="active" checked />
              <span class="label">Aktif</span>
            </label>
          </div>
          <div class="actions">
            <button type="button" id="cancel" class="btn-ghost">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById("search").addEventListener("input", renderTable);
  document
    .getElementById("categoryFilter")
    .addEventListener("change", renderTable);
  document.getElementById("addBtn").addEventListener("click", openAdd);
  document.getElementById("cancel").addEventListener("click", closeModal);
  document.getElementById("form").addEventListener("submit", submit);
  document.getElementById("image")?.addEventListener("change", onImageChange);

  await loadData();
}

async function loadData() {
  try {
    [menuItems, categories] = await Promise.all([
      api("api/menu"),
      api("api/categories"),
    ]);

    const categoryFilter = document.getElementById("categoryFilter");
    const categorySelect = document.getElementById("category");

    categoryFilter.innerHTML = '<option value="">Semua Kategori</option>';
    categorySelect.innerHTML = '<option value="">Tanpa Kategori</option>';

    categories.forEach((cat) => {
      const opt1 = document.createElement("option");
      opt1.value = cat.id;
      opt1.textContent = cat.name;
      categoryFilter.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = cat.id;
      opt2.textContent = cat.name;
      categorySelect.appendChild(opt2);
    });

    renderTable();
  } catch (e) {
    console.error("Error loading data:", e);
    document.getElementById("menuTable").innerHTML =
      '<div class="empty">Gagal memuat data. Silakan refresh halaman.</div>';
  }
}

function renderTable() {
  const search = document.getElementById("search").value.toLowerCase();
  const categoryId = document.getElementById("categoryFilter").value;

  const filtered = menuItems.filter((item) => {
    const matchSearch = !search || item.name.toLowerCase().includes(search);
    const matchCat = !categoryId || item.category_id === categoryId;
    return matchSearch && matchCat;
  });

  const table = document.getElementById("menuTable");

  if (filtered.length === 0) {
    table.innerHTML = '<div class="empty">Tidak ada menu</div>';
    return;
  }

  table.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Foto</th>
          <th>Nama</th>
          <th>Kategori</th>
          <th>Harga</th>
          <th>Stok</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map(
            (item) => `
          <tr>
            <td>
              ${
                item.image_url
                  ? `<img src="${
                      item.image_url.startsWith("http")
                        ? item.image_url
                        : "http://localhost:5000" + item.image_url
                    }" class="w-10 h-10 max-w-10 max-h-10 rounded-lg object-cover border" style="width: 40px; height: 40px; object-fit: cover;" alt="${
                      item.name
                    }" />`
                  : `<div class="w-10 h-10 rounded-lg border bg-gray-50"></div>`
              }
            </td>
            <td class="font-semibold">${item.name}</td>
            <td>${item.category_name || "-"}</td>
            <td>Rp ${formatNumber(item.price)}</td>
            <td>${item.stock}</td>
            <td>
              <span class="px-2 py-1 rounded text-xs ${
                item.is_active
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800"
              }">
                ${item.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </td>
            <td>
              <button onclick="window.editMenu('${
                item.id
              }')" class="btn-ghost text-blue-600 text-sm px-2 py-1">Edit</button>
              <button onclick="window.deleteMenu('${
                item.id
              }')" class="btn-ghost text-sm px-2 py-1 text-red-600">Hapus</button>
            </td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

window.editMenu = (id) => {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  editingItem = item;
  document.querySelector("#modal h3").textContent = "Edit Menu";
  document.getElementById("name").value = item.name;
  document.getElementById("price").value = item.price;
  document.getElementById("stock").value = item.stock;
  document.getElementById("description").value = item.description || "";
  document.getElementById("category").value = item.category_id || "";
  document.getElementById("active").checked = item.is_active;
  resetImageInput(item.image_url);
  openModal();
};

window.deleteMenu = async (id) => {
  if (!confirm("Hapus menu ini?")) return;

  try {
    await api(`api/menu/${id}`, { method: "DELETE" });
    await loadData();
  } catch (e) {
    alert("Gagal menghapus menu: " + e.message);
  }
};

function openAdd() {
  editingItem = null;
  document.querySelector("#modal h3").textContent = "Tambah Menu";
  document.getElementById("form").reset();
  document.getElementById("active").checked = true;
  resetImageInput(null);
  openModal();
}

async function submit(e) {
  e.preventDefault();

  const fd = new FormData();
  fd.append("name", document.getElementById("name").value.trim());
  fd.append(
    "price",
    String(parseInt(document.getElementById("price").value) || 0)
  );
  fd.append(
    "stock",
    String(parseInt(document.getElementById("stock").value) || 0)
  );
  fd.append(
    "description",
    document.getElementById("description").value.trim() || ""
  );
  fd.append("category_id", document.getElementById("category").value || "");
  fd.append(
    "is_active",
    document.getElementById("active").checked ? "true" : "false"
  );

  const file = document.getElementById("image")?.files?.[0];
  if (file) fd.append("image", file);

  try {
    if (editingItem) {
      await api(`api/menu/${editingItem.id}`, {
        method: "PUT",
        body: fd,
      });
    } else {
      await api("api/menu", {
        method: "POST",
        body: fd,
      });
    }

    closeModal();
    await loadData();
  } catch (e) {
    alert("Gagal menyimpan menu: " + e.message);
  }
}

function onImageChange() {
  const file = document.getElementById("image")?.files?.[0];
  if (!file) return resetImageInput(editingItem?.image_url || null);
  const url = URL.createObjectURL(file);
  const wrap = document.getElementById("imagePreview");
  const img = document.getElementById("imagePreviewImg");
  if (img) img.src = url;
  wrap?.classList.remove("hidden");
}

function resetImageInput(existingUrl) {
  const input = document.getElementById("image");
  if (input) input.value = "";
  const wrap = document.getElementById("imagePreview");
  const img = document.getElementById("imagePreviewImg");
  if (existingUrl) {
    const fullUrl = existingUrl.startsWith("http")
      ? existingUrl
      : "http://localhost:5000" + existingUrl;
    if (img) img.src = fullUrl;
    wrap?.classList.remove("hidden");
  } else {
    wrap?.classList.add("hidden");
    if (img) img.removeAttribute("src");
  }
}

function openModal() {
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
