/* import { supabase } from '../../supabase.js'

let branches = []
let items = []
let selectedBranchId = ''
let editingId = null

export async function render(container) {
  container.innerHTML = `
    <h1>Stok Bahan Cabang</h1>

    <div class="toolbar">
      <select id="branchSelect">
        <option value="">Pilih Cabang</option>
      </select>
      <button id="addBtn" disabled>Tambah Bahan</button>
    </div>

    <table>
      <thead>
        <tr>
          <th>Nama</th>
          <th>Qty</th>
          <th>Satuan</th>
          <th>Minimum</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody id="body"></tbody>
    </table>

    <div id="modal" class="hidden">
      <form id="form">
        <input id="name" placeholder="Nama bahan" required>
        <input id="qty" type="number" placeholder="Jumlah" required>
        <input id="unit" placeholder="Satuan" required>
        <input id="min" type="number" placeholder="Stok minimum">

        <div class="actions">
          <button>Simpan</button>
          <button type="button" id="cancelBtn">Batal</button>
        </div>
      </form>
    </div>
  `

  branchSelect.onchange = e => {
    selectedBranchId = e.target.value
    addBtn.disabled = !selectedBranchId
    load()
  }

  addBtn.onclick = openAdd
  cancelBtn.onclick = closeModal
  form.onsubmit = submit

  await loadBranches()
}

/* ================= LOAD DATA ================= 
async function loadBranches() {
  const { data } = await supabase
    .from('branches')
    .select('*')
    .eq('is_active', true)

  branches = data || []
  branches.forEach(b => {
    branchSelect.innerHTML += `<option value="${b.id}">${b.name}</option>`
  })
}

async function load() {
  if (!selectedBranchId) {
    body.innerHTML = ''
    return
  }

  const { data } = await supabase
    .from('ingredients')
    .select('*')
    .eq('branch_id', selectedBranchId)
    .order('name')

  items = data || []
  renderTable()
}

/* ================= RENDER ================= 
function renderTable() {
  body.innerHTML = ''

  items.forEach(i => {
    const low = i.quantity <= (i.min_stock || 0)

    body.innerHTML += `
      <tr>
        <td>${i.name}</td>
        <td>${i.quantity}</td>
        <td>${i.unit}</td>
        <td>${i.min_stock || 0}</td>
        <td>${low ? '⚠️ Menipis' : 'OK'}</td>
        <td>
          <button onclick="editItem('${i.id}')">Edit</button>
          <button onclick="deleteItem('${i.id}')">Hapus</button>
        </td>
      </tr>
    `
  })
}

/* ================= CRUD ================= 
window.editItem = id => {
  const i = items.find(x => x.id === id)
  editingId = id

  name.value = i.name
  qty.value = i.quantity
  unit.value = i.unit
  min.value = i.min_stock || 0

  openModal()
}

window.deleteItem = async id => {
  if (!confirm('Hapus bahan ini?')) return
  await supabase.from('ingredients').delete().eq('id', id)
  load()
}

function openAdd() {
  editingId = null
  form.reset()
  openModal()
}

function openModal() {
  modal.classList.remove('hidden')
}

function closeModal() {
  modal.classList.add('hidden')
}

async function submit(e) {
  e.preventDefault()

  const payload = {
    name: name.value,
    quantity: Number(qty.value),
    unit: unit.value,
    min_stock: Number(min.value || 0),
    branch_id: selectedBranchId
  }

  editingId
    ? await supabase.from('ingredients').update(payload).eq('id', editingId)
    : await supabase.from('ingredients').insert(payload)

  closeModal()
  load()
}
*/