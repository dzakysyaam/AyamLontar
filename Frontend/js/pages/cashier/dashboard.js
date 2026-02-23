export async function render(container) {
  container.innerHTML = `
    <div class="space-y-4">
      <h1 class="text-xl font-bold">Dashboard Kasir</h1>

      <div class="grid grid-cols-2 gap-4">
      <!-- orders.js -->
        <button data-page="orders" class="card p-4 text-center">
          Transaksi
        </button>
      <!-- payment.js -->
        <button data-page="payment" class="card p-4 text-center">
          Pesanan
        </button>
        <!-- <button data-page="shift" class="card p-4 text-center col-span-2">
          Shift Kasir
        </button> -->
      </div>
    </div>
  `;
}
