# ⚡ Quick Start - 5 Menit Setup

## Untuk Supabase (Paling Mudah)

### 1. Buat Supabase Project
- Buka https://supabase.com
- Buat project baru
- **SIMPAN PASSWORD DATABASE!**

### 2. Copy Connection Info
Dari Supabase Dashboard → Settings → Database:
- Host: `db.xxxxx.supabase.co`
- Password: (yang Anda buat)

### 3. Setup Backend
```bash
cd POS/Backend
npm install
copy .env.example .env
```

Edit `.env`, isi:
```env
JWT_SECRET=buat-random-string-32-karakter
SETUP_KEY=setup123
PGHOST=db.xxxxx.supabase.co
PGPASSWORD=password-supabase-anda
```

### 4. Initialize Database
```bash
npm run init-db
```

### 5. Setup Frontend
```bash
cd ../Frontend
npm install
npm run build:css
```

### 6. Run
```bash
cd ../Backend
npm run dev
```

### 7. Setup Admin
- Buka: http://localhost:3000/setup
- Masukkan SETUP_KEY dari `.env`
- Buat admin account

### 8. Login
- Buka: http://localhost:3000/auth
- Login dengan admin yang baru dibuat

**Selesai! 🎉**

---

## Untuk PostgreSQL Lokal

### 1. Install PostgreSQL
- Download dari postgresql.org
- Install dengan default settings
- **INGAT PASSWORD POSTGRES!**

### 2. Buat Database
Buka pgAdmin atau psql:
```sql
CREATE DATABASE ayamloncat_pos;
```

### 3. Setup Backend
```bash
cd POS/Backend
npm install
copy .env.example .env
```

Edit `.env`:
```env
JWT_SECRET=buat-random-string-32-karakter
SETUP_KEY=setup123
PGHOST=localhost
PGDATABASE=ayamloncat_pos
PGPASSWORD=password-postgres-anda
```

### 4-8. Sama seperti Supabase di atas

---

## Troubleshooting Cepat

**Error database?**
- ✅ Cek password di `.env` benar
- ✅ Pastikan PostgreSQL/Supabase running

**Error module not found?**
- ✅ Jalankan `npm install` di Backend dan Frontend

**CSS tidak muncul?**
- ✅ Jalankan `npm run build:css` di Frontend

**Port 3000 sudah digunakan?**
- ✅ Ganti PORT di `.env` ke 3001

