import { signOut, getUserRole } from "../auth.js";

function openSidebar() {
  document.getElementById("sidebar")?.classList.remove("-translate-x-full");
  document.getElementById("overlay")?.classList.remove("hidden");
}
function closeSidebar() {
  document.getElementById("sidebar")?.classList.add("-translate-x-full");
  document.getElementById("overlay")?.classList.add("hidden");
}

function bindGroups() {
  document.querySelectorAll("[data-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.toggle;
      const grp = document.getElementById(`grp-${key}`);
      if (!grp) return;
      grp.classList.toggle("hidden");
    });
  });
}

async function applyRoleVisibility() {
  const role = await getUserRole();
  if (role !== "admin") {
    // sembunyikan menu admin-only
    const adminOnlyPages = ["manage-staff", "settings"];
    document.querySelectorAll("[data-page]").forEach(a => {
      if (adminOnlyPages.includes(a.dataset.page)) a.classList.add("hidden");
    });
  }
}

document.getElementById("btnOpen")?.addEventListener("click", openSidebar);
document.getElementById("overlay")?.addEventListener("click", closeSidebar);

document.getElementById("btnLogout")?.addEventListener("click", async () => {
  await signOut();
  window.location.href = "/auth.html";
});

document.addEventListener("click", (e) => {
  const el = e.target.closest(".nav, .subnav");
  if (!el) return;
  el.blur();
});

bindGroups();
applyRoleVisibility();