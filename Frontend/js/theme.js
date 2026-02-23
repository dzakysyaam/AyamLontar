(function () {
  const root = document.documentElement;
  const KEY = "theme";
  const ICON_DARK = "/assets/icons/moon.png";
  const ICON_LIGHT = "/assets/icons/sun.png";

  function apply(theme) {
    const isDark = theme === "dark";
    root.classList.toggle("dark", isDark);
    localStorage.setItem(KEY, theme);

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const img = btn.querySelector("img");
      if (img) img.src = isDark ? ICON_LIGHT : ICON_DARK;

      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("title", isDark ? "Light mode" : "Dark mode");
    });
  }

  const saved = localStorage.getItem(KEY);
  apply(saved === "dark" ? "dark" : "light");

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    const nowDark = root.classList.contains("dark");
    apply(nowDark ? "light" : "dark");
  });
})();
