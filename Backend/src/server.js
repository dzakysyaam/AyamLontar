const path = require("path");
const http = require("http");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../.env") });
const { Server } = require("socket.io");
const app = require("./app");
const realtime = require("./utils/realtime");
const frontendDir = path.resolve(__dirname, process.env.FRONTEND_DIR || "../../Frontend");
app.use(require("express").static(frontendDir));
app.get("/", (req, res) => res.sendFile(path.join(frontendDir, "index.html")));
app.get("/auth", (req, res) => res.sendFile(path.join(frontendDir, "auth.html")));
app.get("/setup", (req, res) => res.sendFile(path.join(frontendDir, "setup-accounts.html")));
app.get("/admin", (req, res) => res.sendFile(path.join(frontendDir, "admin.html")));
app.get("/cashier", (req, res) => res.sendFile(path.join(frontendDir, "cashier.html")));
app.get("/favicon.ico", (req, res) => res.status(204).end());

const port = parseInt(process.env.PORT || "5000", 10);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

realtime.setIO(io);

io.on("connection", (socket) => {
  socket.emit("hello", { ok: true });
});

server.listen(port, () => console.log(`Running http://localhost:${port}`));
