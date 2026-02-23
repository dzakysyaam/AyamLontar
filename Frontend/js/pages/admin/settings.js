import { getUser } from "../../auth.js";
import { api } from "../../api.js";

export async function render(container) {
  const user = await getUser();

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Pengaturan</h1>
        <p class="text-sm text-gray-600 mt-1">Kelola pengaturan akun dan sistem Anda</p>
      </div>

      <!-- Profil Akun -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Profil Akun</h2>
            <p class="text-sm text-gray-600 mt-1">Informasi akun dan identitas Anda</p>
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">Username</label>
              <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                ${user.username || user.email || "-"}
              </div>
            </div>
            <div>
              <label class="label">Role</label>
              <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 capitalize">
                ${user.role || "-"}
              </div>
            </div>
          </div>

          <div>
            <label class="label">ID Pengguna</label>
            <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-mono text-sm">
              ${user.id || "-"}
            </div>
          </div>

          ${
            user.employee_name
              ? `
          <div>
            <label class="label">Nama Karyawan</label>
            <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
              ${user.employee_name}
            </div>
          </div>
          `
              : ""
          }
        </div>
      </div>

      <!-- Ubah Password -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Keamanan</h2>
            <p class="text-sm text-gray-600 mt-1">Ubah password untuk meningkatkan keamanan akun</p>
          </div>
        </div>

        <form id="passwordForm" class="space-y-4">
          <div>
            <label class="label">Password Lama</label>
            <input id="oldPassword" type="password" class="input" placeholder="Masukkan password lama" />
          </div>
          <div>
            <label class="label">Password Baru</label>
            <input id="newPassword" type="password" class="input" placeholder="Minimal 8 karakter" minlength="8" />
          </div>
          <div>
            <label class="label">Konfirmasi Password Baru</label>
            <input id="confirmPassword" type="password" class="input" placeholder="Ulangi password baru" minlength="8" />
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary">Ubah Password</button>
          </div>
        </form>
      </div>

      <!-- Informasi Sistem -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Informasi Sistem</h2>
            <p class="text-sm text-gray-600 mt-1">Detail tentang sistem POS</p>
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">Nama Aplikasi</label>
              <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                AyamLoncat POS
              </div>
            </div>
            <div>
              <label class="label">Versi</label>
              <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                1.0.0
              </div>
            </div>
          </div>

          <div>
            <label class="label">Deskripsi</label>
            <div class="mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm">
              Sistem Point of Sale untuk restoran AyamLoncat dengan fitur lengkap untuk mengelola menu, stok, transaksi, dan laporan.
            </div>
          </div>
        </div>
      </div>

    </div>
  `;

  // Password form handler
  document
    .getElementById("passwordForm")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const oldPassword = document.getElementById("oldPassword").value;
      const newPassword = document.getElementById("newPassword").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      if (!oldPassword || !newPassword || !confirmPassword) {
        alert("Semua field wajib diisi");
        return;
      }

      if (newPassword.length < 8) {
        alert("Password baru minimal 8 karakter");
        return;
      }

      if (newPassword !== confirmPassword) {
        alert("Password baru dan konfirmasi tidak cocok");
        return;
      }

      try {
        // Note: Backend endpoint untuk ubah password perlu diimplementasikan
        alert("Fitur ubah password sedang dalam pengembangan");
        // await api('/api/users/change-password', {
        //   method: 'POST',
        //   body: JSON.stringify({ oldPassword, newPassword })
        // })
        // alert('Password berhasil diubah')
        // document.getElementById('passwordForm').reset()
      } catch (err) {
        alert(err.message || "Gagal mengubah password");
      }
    });

}
