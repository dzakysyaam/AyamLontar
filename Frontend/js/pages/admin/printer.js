/* import { supabase } from '../../api.js'

let transactions = []
let selected = null

export async function render(container) {
  container.innerHTML = `
    <h1>Printer / Struk</h1>

    <select id="selectTx"></select>
    <button id="printBtn">Cetak</button>

    <div id="preview"></div>
  `

  selectTx.onchange = e => loadDetail(e.target.value)
  printBtn.onclick = print

  await loadList()
}

async function loadList() {
  const { data } = await supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20)

  transactions = data || []
  selectTx.innerHTML = transactions.map(t =>
    `<option value="${t.id}">${t.transaction_number}</option>`
  ).join('')

  if (transactions[0]) loadDetail(transactions[0].id)
}

async function loadDetail(id) {
  const { data } = await supabase.from('transactions').select('*').eq('id', id).single()
  selected = data
  preview.innerHTML = `
    <pre>${JSON.stringify(selected, null, 2)}</pre>
  `
}

function print() {
  const w = window.open('', '_blank')
  w.document.write(preview.innerHTML)
  w.print()
} */