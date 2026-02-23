const path = require("path");
const fs = require("fs");
const multer = require("multer");

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/svg+xml",
]);

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function makeUploader(folder) {
  const uploadDir = path.join(__dirname, "../../uploads", folder);
  ensureDir(uploadDir);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase() || ".bin";
      const safeExt = ext.length <= 10 ? ext : ".bin";
      const base = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      cb(null, `${base}${safeExt}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      const err = new Error("Format gambar tidak didukung. Gunakan JPG/PNG/JPEG/SVG.");
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  });
}

module.exports = { makeUploader };
