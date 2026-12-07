// Paste inside <head> as an INLINE <script> BEFORE your CSS/JS bundle.
// Prevents the flash of the wrong theme. Stored values: "light" | "dark" | "system".
(function () {
  try {
    var pref = localStorage.getItem('theme') || 'system';
    var d = localStorage.getItem('density');
    if (pref === 'light' || pref === 'dark') document.documentElement.setAttribute('data-theme', pref);
    else document.documentElement.setAttribute('data-theme',
      matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    if (d) document.documentElement.setAttribute('data-density', d);
  } catch (e) {}
})();
