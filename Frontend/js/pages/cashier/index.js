import { requireAuth } from "../../auth.js";

await requireAuth();

/* =========================
   WAIT FOR ELEMENT HELPER
========================= */
function waitForElement(selector, timeout = 3000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    const check = () => {
      const el = document.querySelector(selector);
      if (el) return resolve(el);

      if (Date.now() - start > timeout) {
        return reject(new Error(`Element ${selector} not found`));
      }

      requestAnimationFrame(check);
    };

    check();
  });
}

/* =========================
   INIT ROUTER (SAFE)
========================= */
const app = document.getElementById("app");

// ⛔ JANGAN ambil pageTitle dulu
let title = null;

const routes = {
  pos: {
    title: "POS",
    load: () => import("./pos.js")
  },
  orders: {
    title: "Pesanan",
    load: () => import("./orders.js")
  },
  payment: {
    title: "Pembayaran",
    load: () => import("./payment.js")
  },
  shift: {
    title: "Shift Kasir",
    load: () => import("./shift.js")
  }
};

async function loadPage(key) {
  const route = routes[key];
  if (!route) return;

  // ⛔ Pastikan pageTitle SUDAH ADA
  if (!title) {
    title = await waitForElement("#pageTitle");
  }

  title.textContent = route.title;
  app.innerHTML = "";

  const page = await route.load();
  if (page.render) {
    await page.render(app);
  }

  setActive(key);
}

function setActive(key) {
  document.querySelectorAll("[data-page]").forEach(el => {
    el.classList.toggle("bg-gray-100", el.dataset.page === key);
  });
}

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-page]");
  if (!btn) return;
  loadPage(btn.dataset.page);
});

/* =========================
   START
========================= */
loadPage("pos");
