const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const exportRoutes = require("./routes/exportRoutes");
const ingredientRoutes = require("./routes/ingredientRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const promotionRoutes = require("./routes/promotionRoutes");
const userRoutes = require("./routes/userRoutes");
const paymentRoutes = require("./routes/paymentRoutes");



const app = express();

app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/exports", express.static(path.join(__dirname, "../exports")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/shifts", shiftRoutes);
app.use("/api/exports", exportRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payment", paymentRoutes);

const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';

if (frontendUrl === backendUrl) {
  console.warn('WARNING: FRONTEND_URL sama dengan BACKEND_URL! Ini akan menyebabkan redirect loop.');
  console.warn('Pastikan FRONTEND_URL berbeda dari BACKEND_URL di .env file');
}

app.get('/order/success', (req, res) => {
  if (frontendUrl !== backendUrl) {
    const queryString = new URLSearchParams(req.query).toString();
    const redirectUrl = `${frontendUrl}/order/success${queryString ? `?${queryString}` : ''}`;
    console.log('Redirecting to frontend:', redirectUrl);
    return res.redirect(redirectUrl);
  } else {
    console.error('ERROR: Redirect loop detected! FRONTEND_URL harus berbeda dari BACKEND_URL');
    return res.status(500).json({
      error: 'Configuration error',
      message: 'FRONTEND_URL tidak boleh sama dengan BACKEND_URL. Silakan set FRONTEND_URL di .env file ke http://localhost:8080'
    });
  }
});

app.get('/order/failed', (req, res) => {
  if (frontendUrl !== backendUrl) {
    const queryString = new URLSearchParams(req.query).toString();
    const redirectUrl = `${frontendUrl}/order/failed${queryString ? `?${queryString}` : ''}`;
    console.log('Redirecting to frontend failed page:', redirectUrl);
    return res.redirect(redirectUrl);
  } else {
    console.error('ERROR: Redirect loop detected! FRONTEND_URL harus berbeda dari BACKEND_URL');
    return res.status(500).json({
      error: 'Configuration error',
      message: 'FRONTEND_URL tidak boleh sama dengan BACKEND_URL. Silakan set FRONTEND_URL di .env file ke http://localhost:8080'
    });
  }
});

app.get('/order/checkout', (req, res) => {
  if (frontendUrl !== backendUrl) {
    const queryString = new URLSearchParams(req.query).toString();
    const redirectUrl = `${frontendUrl}/order/checkout${queryString ? `?${queryString}` : ''}`;
    console.log('Redirecting to frontend:', redirectUrl);
    return res.redirect(redirectUrl);
  } else {
    console.error('ERROR: Redirect loop detected! FRONTEND_URL harus berbeda dari BACKEND_URL');
    return res.status(500).json({
      error: 'Configuration error',
      message: 'FRONTEND_URL tidak boleh sama dengan BACKEND_URL. Silakan set FRONTEND_URL di .env file ke http://localhost:8080'
    });
  }
});

module.exports = app;
