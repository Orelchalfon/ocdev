// A file of its own, not inline: the security policy in _headers allows no inline scripts.
// Applies the saved theme and language before first paint.
// Keep in step with ThemeContext.tsx and LanguageContext.tsx.
(function () {
  try {
    var root = document.documentElement;
    var saved = localStorage.getItem("language");
    var hebrew = saved ? saved === "he" : navigator.language.toLowerCase().indexOf("he") === 0;
    if (localStorage.getItem("theme") === "dark") root.classList.add("dark");
    if (!hebrew) return;
    root.lang = "he";
    root.dir = "rtl";
    var font = document.createElement("link");
    font.rel = "preload";
    font.as = "font";
    font.type = "font/woff2";
    font.crossOrigin = "";
    font.href = "/fonts/rubik-hebrew.woff2";
    document.head.appendChild(font);
  } catch (e) {}
})();
