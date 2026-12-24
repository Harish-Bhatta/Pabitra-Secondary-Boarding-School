/* Inside the main site: hide its top and bottom bars while an admin form is open */
(function () {
  var editor = document.getElementById('editor'), top;
  try { top = window.parent !== window && window.parent.document; } catch (e) {}
  if (!editor || !top) return;
  var style = top.createElement('style');
  style.textContent = 'html.adm-form #bdock,html.adm-form #blogo{display:none!important}';
  top.head.appendChild(style);
  function sync() {
    top.documentElement.classList.toggle('adm-form', editor.classList.contains('open') || !!document.getElementById('pkMany'));
  }
  new MutationObserver(sync).observe(editor, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(document.body, { childList: true });
  window.addEventListener('pagehide', function () { top.documentElement.classList.remove('adm-form'); });
  sync();
})();
