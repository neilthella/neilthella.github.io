// Theme switcher: "wrench" (default), "light" or "box". Loaded in <head> so the
// saved theme is applied before first paint (no flash). The switch itself is
// built in nav.js; styling is driven by the html[data-theme] attribute.
(function () {
  var KEY = "theme";
  var THEMES = ["wrench", "box", "light"];
  var root = document.documentElement;

  function saved() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function apply(theme) {
    if (theme === "box" || theme === "wrench") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme"); // light mode is the unthemed base
  }

  window.getTheme = function () {
    var t = root.getAttribute("data-theme");
    return t === "box" || t === "wrench" ? t : "light";
  };

  window.setTheme = function (theme) {
    if (THEMES.indexOf(theme) < 0) theme = "light";
    apply(theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {}
    var opts = document.querySelectorAll(".ts-opt");
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute("aria-pressed", opts[i].getAttribute("data-theme-value") === theme ? "true" : "false");
    }
  };

  var initial = saved();
  apply(THEMES.indexOf(initial) < 0 ? "wrench" : initial);
})();

// On the GitHub Pages copy, move visitors to neilthella.com when that server is online.
// If the check fails (server off, no network), they simply stay here.
(function () {
  if (location.hostname !== "neilthella.github.io") return;
  fetch("https://neilthella.com/ping", { cache: "no-store" }).then(function (response) {
    if (response.status !== 204) return;
    var page = location.pathname.replace(/^\/+/, "");
    location.replace("https://neilthella.com/portfolio/" + page + location.search + location.hash);
  }).catch(function () {});
})();
