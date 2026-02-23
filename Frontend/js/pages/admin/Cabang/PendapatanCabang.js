/* import { supabase } from '../../supabase.js'

let branches = []
let selectedBranch = 'all'
let selectedPeriod = 'monthly'
let selectedDate = new Date()

let groupedRevenue = {}
let totalRevenue = 0
let totalTransactions = 0

export async function render(container) {
  container.innerHTML = `
    <h1>Pendapatan Cabang</h1>

    <div class="toolbar">
      <select id="branchSelect">
        <option value="all">Semua Cabang</option>
      </select>

      <select id="periodSelect">
        <option value="daily">Harian</option>
        <option value="weekly">Mingguan</option>
        <option value="monthly" selected>Bulanan</option>
        <option value="yearly">Tahunan</option>
      </select>

      <input type="date" id="dateInput">
      <button id="refreshBtn">Refresh</button>
    </div>

    <div class="stats">
      <div>
        <strong>Total Pendapatan</strong><br>
        <span id="totalRevenue">Rp 0</span>
      </div>
      <div>
        <strong>Total Transaksi</strong><br>
        <span id="totalTransactions">0</span>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Periode</th>
          <th>Pendapatan</th>
        </tr>
      </thead>
      <tbody id="revenueBody"></tbody>
    </table>
  `

  dateInput.valueAsDate = selectedDate

  branchSelect.onchange = e => {
    selectedBranch = e.target.value
    loadRevenue()
  }

  periodSelect.onchange = e => {
    selectedPeriod = e.target.value
    loadRevenue()
  }

  dateInput.onchange = e => {
    selectedDate = new Date(e.target.value)
    loadRevenue()
  }

  refreshBtn.onclick = loadRevenue

  await loadBranches()
  await loadRevenue()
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

async function loadRevenue() {
  let startDate, endDate
  const d = new Date(selectedDate)

  if (selectedPeriod === 'daily') {
    startDate = new Date(d.setHours(0, 0, 0, 0))
    endDate = new Date(d.setHours(23, 59, 59, 999))
  }

  if (selectedPeriod === 'weekly') {
    const day = d.getDay() || 7
    startDate = new Date(d.setDate(d.getDate() - day + 1))
    endDate = new Date(d.setDate(startDate.getDate() + 6))
  }

  if (selectedPeriod === 'monthly') {
    startDate = new Date(d.getFullYear(), d.getMonth(), 1)
    endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  }

  if (selectedPeriod === 'yearly') {
    startDate = new Date(d.getFullYear(), 0, 1)
    endDate = new Date(d.getFullYear(), 11, 31)
  }

  let query = supabase
    .from('transactions')
    .select('total, created_at, branch_id')
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
    .eq('status', 'completed')

  if (selectedBranch !== 'all') {
    query = query.eq('branch_id', selectedBranch)
  }

  const { data, error } = await query
  if (error) {
    alert('Gagal memuat pendapatan')
    return
  }

  groupedRevenue = {}
  totalRevenue = 0
  totalTransactions = data.length

  data.forEach(t => {
    totalRevenue += Number(t.total)
    const key = groupKey(t.created_at)
    groupedRevenue[key] = (groupedRevenue[key] || 0) + Number(t.total)
  })

  renderTable()
}

/* ================= RENDER ================= 
function renderTable() {
  revenueBody.innerHTML = ''

  totalRevenueEl.textContent = formatCurrency(totalRevenue)
  totalTransactionsEl.textContent = totalTransactions

  Object.keys(groupedRevenue).forEach(key => {
    revenueBody.innerHTML += `
      <tr>
        <td>${key}</td>
        <td>${formatCurrency(groupedRevenue[key])}</td>
      </tr>
    `
  })
}

/* ================= UTIL ================= 
function groupKey(dateStr) {
  const d = new Date(dateStr)

  if (selectedPeriod === 'yearly') {
    return d.toLocaleString('id-ID', { month: 'short' })
  }

  if (selectedPeriod === 'monthly') {
    return d.getDate().toString()
  }

  if (selectedPeriod === 'weekly') {
    return d.toLocaleDateString('id-ID', { weekday: 'short' })
  }

  return d.getHours() + ':00'
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value)
}

const totalRevenueEl = document.getElementById('totalRevenue')
const totalTransactionsEl = document.getElementById('totalTransactions')
*/