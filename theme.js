(function () {
  const storageKey = "island-style-cafe-theme";
  const root = document.body;

  const savedTheme = localStorage.getItem(storageKey);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme;

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const button = document.querySelector(".theme-toggle");
    if (!button) return;

    const isDark = theme === "dark";
    button.textContent = isDark ? "☀️" : "🌙";
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  };

  applyTheme(initialTheme);

  const header = document.querySelector(".site-header");
  if (!header) return;

  let button = header.querySelector(".theme-toggle");
  if (!button) {
    button = document.createElement("button");
    button.className = "theme-toggle";
    button.type = "button";
    header.append(button);
  }

  applyTheme(root.dataset.theme);

  button.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(storageKey, nextTheme);
    applyTheme(nextTheme);
  });
})();
