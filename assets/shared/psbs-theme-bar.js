/* Phone top bar follows the chosen theme */
(function () {
  /* The one list of themes: picker names and colours */
  var T = window.PSBS_THEMES = [
    { id: 'gold', label: 'Gold', color: '#f39c12' },
    { id: 'cyan', label: 'Peach', color: '#ff9a76' },
    { id: 'coral', label: 'Coral', color: '#e85d75' },
    { id: 'indigo', label: 'Mauve', color: '#c68bc0' },
    { id: 'red', label: 'Red', color: '#e74c3c' },
    { id: 'rose', label: 'Rose', color: '#e11d48' },
    { id: 'teal', label: 'Blush pink', color: '#f48fb1' },
    { id: 'yellow', label: 'Yellow', color: '#f1c40f' }
  ];
  var C = {};
  T.forEach(function (t) { C[t.id] = t.color; });
  function paint() {
    var p = 'gold';
    try { p = localStorage.getItem('psbs_theme_preset') || 'gold'; } catch (e) {}
    var h = C[p];
    if (h) {
      var st = document.documentElement.style;
      st.setProperty('--bp', h);
      st.setProperty('--dot-on', h);
      st.setProperty('--bprgb', [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(','));
    }
    var m = document.querySelector('meta[name="theme-color"]');
    var c = C[p] || '#ffffff';
    if (m && m.content !== c) m.content = c;
  }
  paint();
  window.addEventListener('storage', paint);
  window.addEventListener('pageshow', paint);
  document.addEventListener('DOMContentLoaded', function () {
    paint();
    new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  });
})();
