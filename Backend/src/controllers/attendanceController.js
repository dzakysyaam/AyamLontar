const svc = require("../services/attendanceService");

async function list(req, res) {
  try {
    const { start_date, end_date, employee_id } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({ message: "start_date dan end_date wajib" });
    }

    const rows = await svc.listByPeriod(
      start_date,
      end_date,
      employee_id
    );

    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}



async function checkIn(req, res) {
  try {
    const row = await svc.checkIn(req.body.employee_id);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Gagal check-in"
    });
  }
}

async function checkOut(req, res) {
  try {
    const row = await svc.checkOut(req.params.id);
    res.json(row);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = { list, checkIn, checkOut };
