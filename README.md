#  AyamLoncat POS System

> Full-featured Point of Sale (POS) system for restaurant management.  
> Built with Node.js, PostgreSQL, and Tailwind CSS.

---

##  Overview

AyamLoncat POS adalah sistem kasir dan manajemen restoran yang mencakup:
- Transaksi kasir
- Manajemen menu & kategori
- Monitoring penjualan
- Laporan & analitik
- Role-based authentication

Dirancang untuk mendukung operasional restoran secara efisien dan scalable.

---

##  Key Features

- 🧾 Cashier Interface (POS)
- 📊 Admin Dashboard
- 🍽️ Menu & Category Management
- 📦 Order Tracking System
- 💳 Multiple Payment Methods (Cash, Card, QRIS, Transfer)
- 📈 Sales Reports & Summary
- 🔐 JWT Authentication (Role-based Access)
- 🗄️ PostgreSQL Database

---

##  Tech Stack

### Backend
- Node.js + Express
- PostgreSQL (Supabase compatible)
- JWT Authentication
- bcryptjs

### Frontend
- Vanilla JavaScript (ES6 Modules)
- Tailwind CSS
- Responsive UI Design

---

##  Project Structure
POS/
├── Backend/
│ ├── src/
│ │ ├── config/
│ │ ├── controllers/
│ │ ├── middleware/
│ │ ├── routes/
│ │ ├── services/
│ │ ├── sql/
│ │ ├── utils/
│ │ ├── app.js
│ │ └── server.js
│ └── package.json
│
└── Frontend/
├── js/
├── css/
├── tailwind/
└── *.html
