import { api } from '../api.js';

const app = document.getElementById('app');

app.innerHTML = `
  <form id="setupForm" class="space-y-4">
    <div class="space-y-1">
      <label class="label">Setup Key</label>
      <input 
        id="setupKey" 
        class="input" 
        placeholder="Masukkan setup key dari .env" 
        required 
        autofocus
      />
      <div class="text-xs text-gray-500">Setup key ada di file .env backend (SETUP_KEY)</div>
    </div>

    <div class="space-y-1">
      <label class="label">Username Admin</label>
      <input 
        id="username" 
        class="input" 
        placeholder="Masukkan username" 
        value="admin"
        required
      />
    </div>

    <div class="space-y-1">
      <label class="label">Password</label>
      <input 
        id="password" 
        type="password" 
        class="input" 
        placeholder="Minimal 6 karakter" 
        required
      />
    </div>

    <div class="space-y-1">
      <label class="label">Konfirmasi Password</label>
      <input 
        id="confirmPassword" 
        type="password" 
        class="input" 
        placeholder="Ulangi password" 
        required
      />
    </div>

    <button type="submit" class="btn-primary w-full">
      Buat Akun Admin
    </button>

    <p id="error" class="text-sm text-red-600"></p>
    <p id="success" class="text-sm text-green-600"></p>
  </form>
`;

const form = document.getElementById('setupForm');
const errorEl = document.getElementById('error');
const successEl = document.getElementById('success');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorEl.textContent = '';
  successEl.textContent = '';

  const setupKey = document.getElementById('setupKey').value.trim();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (!setupKey) {
    errorEl.textContent = 'Setup key wajib diisi';
    return;
  }

  if (!username) {
    errorEl.textContent = 'Username wajib diisi';
    return;
  }

  if (password.length < 6) {
    errorEl.textContent = 'Password minimal 6 karakter';
    return;
  }

  if (password !== confirmPassword) {
    errorEl.textContent = 'Password tidak cocok';
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  try {
    await api('/auth/setup', {
      method: 'POST',
      body: JSON.stringify({
        setupKey,
        username,
        password
      })
    });

    successEl.textContent = 'Admin berhasil dibuat! Redirecting...';
    setTimeout(() => {
      window.location.href = '/auth.html';
    }, 2000);
  } catch (error) {
    errorEl.textContent = error.message || 'Gagal membuat admin';
    btn.disabled = false;
    btn.textContent = 'Buat Akun Admin';
  }
});
