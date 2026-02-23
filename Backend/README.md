# Backend API - AyamLoncat POS

Backend API untuk sistem POS menggunakan Node.js, Express, dan PostgreSQL.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` ke `.env`:
```bash
cp .env.example .env
```

3. Edit `.env` dengan konfigurasi database Anda (Supabase atau lokal)

4. Setup database schema:
```bash
# Menggunakan psql
psql -h <host> -U <user> -d <database> -f src/sql/schema.sql
```

5. Jalankan server:
```bash
# Development (dengan nodemon)
npm run dev

# Production
npm start
```

## Environment Variables

Lihat `.env.example` untuk daftar lengkap environment variables yang diperlukan.

## API Documentation

Lihat README.md di root project untuk dokumentasi API endpoints.

