# Frontend - AyamLoncat POS

Frontend aplikasi POS menggunakan vanilla JavaScript dan Tailwind CSS.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build CSS:
```bash
npm run build:css
```

3. Watch CSS (development):
```bash
npm run watch:css
```

4. Serve (optional, jika tidak menggunakan backend):
```bash
npm run dev
```

## Struktur

- `js/` - JavaScript modules
  - `api.js` - API client
  - `auth.js` - Authentication utilities
  - `pages/` - Page components
  - `layout/` - Layout components
- `css/` - Custom CSS
- `tailwind/` - Tailwind configuration
- `*.html` - HTML pages

## Development

Frontend di-serve oleh backend secara otomatis. Untuk development, jalankan backend dan frontend akan tersedia di `http://localhost:3000`.

