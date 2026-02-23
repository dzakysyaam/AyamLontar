# 🚀 Panduan Setup POS System - Step by Step

## Prerequisites (Yang Diperlukan)

1. **Node.js** (v14 atau lebih baru) - [Download](https://nodejs.org/)
2. **PostgreSQL** atau **Supabase Account**
3. **Code Editor** (VS Code recommended)

---

## Opsi 1: Menggunakan Supabase (Recommended - Lebih Mudah)

### Step 1: Buat Project di Supabase

1. Buka [https://supabase.com](https://supabase.com)
2. Sign up / Login
3. Klik "New Project"
4. Isi:
   - **Name**: ayamloncat-pos (atau nama lain)
   - **Database Password**: Buat password yang kuat (SIMPAN PASSWORD INI!)
   - **Region**: Pilih yang terdekat (Singapore recommended)
5. Klik "Create new project"
6. Tunggu sampai project selesai dibuat (sekitar 2 menit)

### Step 2: Dapatkan Database Connection Info

1. Di Supabase dashboard, klik **Settings** (icon gear) di sidebar kiri
2. Klik **Database**
3. Scroll ke bagian **Connection string**
4. Pilih tab **URI**
5. Copy connection string, contoh:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
6. Atau ambil info terpisah:
   - **Host**: `db.xxxxx.supabase.co` (dari connection string)
   - **Port**: `5432`
   - **Database**: `postgres`
   - **User**: `postgres`
   - **Password**: Password yang Anda buat di step 1

### Step 3: Setup Backend

1. Buka terminal/command prompt
2. Masuk ke folder Backend:
   ```bash
   cd POS/Backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Buat file `.env`:
   ```bash
   # Windows (PowerShell)
   copy .env.example .env
   
   # Windows (CMD)
   copy .env.example .env
   
   # Mac/Linux
   cp .env.example .env
   ```

5. Edit file `.env` dengan text editor (VS Code, Notepad++, dll):
   ```env
   PORT=3000
   FRONTEND_DIR=../../Frontend
   JWT_SECRET=your-super-secret-jwt-key-minimal-32-karakter-random
   SETUP_KEY=your-setup-key-untuk-buat-admin-pertama
   
   # Database Supabase
   PGHOST=db.xxxxx.supabase.co
   PGPORT=5432
   PGDATABASE=postgres
   PGUSER=postgres
   PGPASSWORD=your-supabase-password
   ```

   **PENTING**: 
   - Ganti `PGHOST` dengan host dari Supabase
   - Ganti `PGPASSWORD` dengan password Supabase Anda
   - Buat `JWT_SECRET` yang random (bisa pakai: `openssl rand -base64 32` atau random string)
   - Buat `SETUP_KEY` yang mudah diingat (untuk setup admin pertama)

### Step 4: Initialize Database

1. Masih di folder `POS/Backend`, jalankan:
   ```bash
   npm run init-db
   ```

2. Jika berhasil, akan muncul:
   ```
   ✅ Database schema initialized successfully!
   ```

3. Jika error, cek:
   - Apakah password di `.env` benar?
   - Apakah Supabase project sudah aktif?
   - Apakah internet connection OK?

### Step 5: Setup Frontend

1. Buka terminal baru (atau tab baru)
2. Masuk ke folder Frontend:
   ```bash
   cd POS/Frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build CSS:
   ```bash
   npm run build:css
   ```

### Step 6: Jalankan Aplikasi

1. Di terminal Backend, jalankan:
   ```bash
   cd POS/Backend
   npm run dev
   ```

2. Akan muncul:
   ```
   Running http://localhost:3000
   ```

3. Buka browser, akses: **http://localhost:3000**

### Step 7: Setup Admin Pertama Kali

1. Di browser, akses: **http://localhost:3000/setup**
2. Isi form:
   - **Setup Key**: Masukkan `SETUP_KEY` dari file `.env`
   - **Username Admin**: Contoh `admin`
   - **Password**: Minimal 6 karakter
   - **Konfirmasi Password**: Ulangi password
3. Klik "Buat Akun Admin"
4. Jika berhasil, akan redirect ke halaman login

### Step 8: Login & Gunakan

1. Di browser, akses: **http://localhost:3000/auth**
2. Login dengan username dan password yang baru dibuat
3. Setelah login, akan masuk ke Admin Panel
4. Untuk Cashier, akses: **http://localhost:3000/cashier**

---

## Opsi 2: Menggunakan PostgreSQL Lokal

### Step 1: Install PostgreSQL

1. Download PostgreSQL: [https://www.postgresql.org/download/](https://www.postgresql.org/download/)
2. Install dengan default settings
3. **PENTING**: Ingat password untuk user `postgres` yang Anda buat saat install

### Step 2: Buat Database

**Opsi A: Menggunakan pgAdmin (GUI)**
1. Buka **pgAdmin** (terinstall bersama PostgreSQL)
2. Connect ke server (masukkan password postgres)
3. Klik kanan **Databases** → **Create** → **Database**
4. Name: `ayamloncat_pos`
5. Klik **Save**

**Opsi B: Menggunakan Command Line**
1. Buka terminal/command prompt
2. Jalankan:
   ```bash
   psql -U postgres
   ```
3. Masukkan password postgres
4. Di psql prompt, ketik:
   ```sql
   CREATE DATABASE ayamloncat_pos;
   \q
   ```

### Step 3: Setup Backend

1. Masuk ke folder Backend:
   ```bash
   cd POS/Backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Buat file `.env`:
   ```bash
   copy .env.example .env
   ```

4. Edit file `.env`:
   ```env
   PORT=5000
   FRONTEND_DIR=../../Frontend
   JWT_SECRET=your-super-secret-jwt-key-minimal-32-karakter-random
   SETUP_KEY=your-setup-key-untuk-buat-admin-pertama
   
   # Database Lokal
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=ayamloncat_pos
   PGUSER=postgres
   PGPASSWORD=your-postgres-password
   ```

### Step 4-8: Sama seperti Opsi 1 (Supabase)

Ikuti Step 4-8 dari panduan Supabase di atas.

---

## Troubleshooting

### Error: "Cannot connect to database"
- ✅ Pastikan PostgreSQL/Supabase sudah running
- ✅ Cek password di `.env` sudah benar
- ✅ Cek host, port, database name sudah benar
- ✅ Untuk Supabase: Pastikan project sudah aktif

### Error: "relation does not exist"
- ✅ Pastikan sudah jalankan `npm run init-db`
- ✅ Cek apakah schema.sql sudah dijalankan

### Error: "JWT_SECRET is required"
- ✅ Pastikan file `.env` sudah dibuat
- ✅ Pastikan `JWT_SECRET` sudah diisi di `.env`

### Error: "Cannot find module"
- ✅ Jalankan `npm install` di folder Backend dan Frontend
- ✅ Pastikan Node.js sudah terinstall

### Port 3000 sudah digunakan
- ✅ Ganti `PORT` di `.env` ke port lain (contoh: 5001)
- ✅ Atau tutup aplikasi lain yang menggunakan port 3000

### Frontend CSS tidak muncul
- ✅ Jalankan `npm run build:css` di folder Frontend
- ✅ Atau jalankan `npm run watch:css` untuk auto-rebuild

---

## Checklist Setup

- [ ] Node.js terinstall
- [ ] PostgreSQL/Supabase sudah setup
- [ ] File `.env` sudah dibuat di `POS/Backend`
- [ ] Database connection info sudah diisi di `.env`
- [ ] `npm install` sudah dijalankan (Backend & Frontend)
- [ ] `npm run init-db` sudah dijalankan
- [ ] `npm run build:css` sudah dijalankan (Frontend)
- [ ] Backend server sudah running (`npm run dev`)
- [ ] Admin account sudah dibuat di `/setup`
- [ ] Bisa login di `/auth`
- [ ] Bisa akses `/admin` dan `/cashier`

---

## Quick Start Commands

```bash
# 1. Setup Backend
cd POS/Backend
npm install
copy .env.example .env
# Edit .env dengan database info
npm run init-db

# 2. Setup Frontend
cd ../Frontend
npm install
npm run build:css

# 3. Run Backend
cd ../Backend
npm run dev

# 4. Buka browser: http://localhost:3000/setup
```

---

## Next Steps Setelah Setup

1. **Tambah Kategori Menu**: Admin Panel → Menu → Kategori
2. **Tambah Menu**: Admin Panel → Menu → Daftar Menu
3. **Test Cashier**: Akses `/cashier` dan coba buat order
4. **Lihat Laporan**: Admin Panel → Dashboard

---

## Butuh Bantuan?

Jika masih ada masalah, cek:
- File `POS/README.md` untuk dokumentasi lengkap
- File `POS/CHANGELOG.md` untuk daftar perubahan
- Console browser (F12) untuk error frontend
- Terminal backend untuk error server

