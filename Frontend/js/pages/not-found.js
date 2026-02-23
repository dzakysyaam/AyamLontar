export function render(root) {
  root.innerHTML = `
    <div class="bg-white rounded-xl shadow p-6 text-center space-y-2">
      <h1 class="text-3xl font-bold">404</h1>
      <p class="text-gray-600">Oops! Page not found</p>
      <a href="./admin.html" class="text-blue-600 hover:underline">Kembali</a>
    </div>
  `;
}
