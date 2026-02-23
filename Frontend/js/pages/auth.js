window.POS_API_BASE = "http://localhost:5000";

import { api, setToken } from "../api.js";

const app = document.getElementById("app");

// Add 3D / glass styling to the card without changing the HTML structure
const card = document.querySelector(".card");
if (card) card.classList.add("login-card-3d");

app.innerHTML = `
  <div class="login-mascot" id="mascot" aria-hidden="true">
    <div class="mascot-plate">
      <div class="mascot-face">
        <div class="mascot-eye left"><div class="mascot-pupil"></div></div>
        <div class="mascot-eye right"><div class="mascot-pupil"></div></div>
        <div class="mascot-mouth"></div>
      </div>
    </div>
    <div class="mascot-shadow"></div>
  </div>

  <form id="f" class="space-y-3 max-w-sm mx-auto">
    <div class="space-y-1">
      <div class="label">Username</div>
      <input id="u" class="input" placeholder="Masukkan username" required autofocus />
    </div>
    <div class="space-y-1">
      <div class="label">Password</div>
      <div class="pw-wrap">
        <input id="p" class="input pw-input" type="password" placeholder="Masukkan password" required />
        <button id="pwToggle" class="pw-toggle" type="button" aria-label="Lihat password" title="Lihat password">
          <span class="pw-icon" data-state="hide">👁</span>
        </button>
      </div>
    </div>
    <button class="btn-primary w-full" type="submit">Masuk</button>
    <p id="err" class="text-sm text-red-600"></p>
  </form>
`;

// 3D tilt effect disabled untuk border yang stabil

// --- Mascot eyes: open by default, close while typing password ---
const mascot = document.getElementById("mascot");
const uInput = app.querySelector("#u");
const pInput = app.querySelector("#p");
const setSleep = (sleep) => {
  if (!mascot) return;
  mascot.classList.toggle("sleep", !!sleep);
};

// Blink animation when not sleeping
let blinkTimer = null;
const startBlink = () => {
  if (!mascot) return;
  if (blinkTimer) clearInterval(blinkTimer);
  blinkTimer = setInterval(() => {
    if (mascot.classList.contains("sleep")) return;
    mascot.classList.add("blink");
    setTimeout(() => mascot.classList.remove("blink"), 180);
  }, 2600);
};
startBlink();

uInput?.addEventListener("focus", () => setSleep(false));
pInput?.addEventListener("focus", () => setSleep(true));
pInput?.addEventListener("input", () => setSleep(true));
pInput?.addEventListener("blur", () => setSleep(false));

app.querySelector("#f").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = app.querySelector("#err");
  const btn = app.querySelector("button[type='submit']");
  err.textContent = "";

  const identifier = app.querySelector("#u").value.trim();
  const password = app.querySelector("#p").value;

  if (!identifier || !password) {
    err.textContent = "Username dan password wajib diisi";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Memproses...";

  try {
    const result = await api("api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });

    setToken(result.token);
    // Redirect based on role
    try {
      const me = await api("api/auth/me");
      const role = me?.role || "admin";
      // Admin/supervisor -> admin panel; cashier/staff -> cashier panel
      if (role === "cashier" || role === "staff")
        location.href = "/cashier.html";
      else location.href = "/admin.html";
    } catch (_err) {
      location.href = "/admin.html";
    }
  } catch (error) {
    err.textContent =
      error.message || "Login gagal. Periksa username dan password.";
    btn.disabled = false;
    btn.textContent = "Masuk";
  }
});

// Password show/hide toggle
const pwToggle = app.querySelector("#pwToggle");
const pwIcon = app.querySelector(".pw-icon");
pwToggle?.addEventListener("click", () => {
  const isHidden = pInput.type === "password";
  pInput.type = isHidden ? "text" : "password";
  if (pwIcon) pwIcon.textContent = isHidden ? "🙈" : "👁";
  // If user is revealing password, open eyes; if hiding, follow focus state
  if (isHidden) setSleep(false);
  else setSleep(document.activeElement === pInput);
});
