// Theme: light / dark. Loaded in <head> of every page, BEFORE the stylesheet,
// so the saved theme is on <html> before anything is painted (no flash).
// Until the user chooses a theme the OS setting is followed (live). After a
// choice, the saved value in localStorage wins.
(() => {
  const KEY = "theme";
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const saved = () => {
    try {
      const value = localStorage.getItem(KEY);

      return value === "dark" || value === "light" ? value : null;
    } catch {
      return null; // storage blocked (private mode): fall back to the OS setting
    }
  };

  const current = () => saved() || (media.matches ? "dark" : "light");

  const apply = (theme) => {
    root.setAttribute("data-theme", theme);

    // colour of the browser's own bar on phones
    let meta = document.querySelector('meta[name="theme-color"]');

    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }

    meta.content = theme === "dark" ? "#0b2158" : "#061a4a";
  };

  apply(current());

  // no saved choice: keep following the OS setting
  const follow = () => {
    if (!saved()) {
      apply(current());
    }
  };

  if (media.addEventListener) {
    media.addEventListener("change", follow);
  } else if (media.addListener) {
    media.addListener(follow); // older Safari
  }

  window.NIITTheme = {
    get: current,
    isDark: () => current() === "dark",
    set(theme) {
      try {
        localStorage.setItem(KEY, theme);
      } catch {
        // not saved, still applied for this page
      }

      // fade colours for a moment while switching (not on page load)
      root.classList.add("theme-transition");
      apply(theme);
      window.setTimeout(() => root.classList.remove("theme-transition"), 250);
      document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
    },
    toggle() {
      this.set(current() === "dark" ? "light" : "dark");
    },
  };
})();