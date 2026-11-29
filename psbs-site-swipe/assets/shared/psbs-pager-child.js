/* PSBS pager – child side.
   Runs inside home.html / gallery.html / calendar.html when they are shown by the swipe shell (index.html).
   - opened on its own (not inside the shell)  -> goes to the shell, so every visit is the connected app
   - links to Home / Gallery / Calendar        -> slide the shell to that page, no reload
   - links to admin / login / outside pages    -> open in the whole window, not inside the small frame
   - tells the shell when a menu, panel, popup or viewer is open, so a sideways drag there never moves the page
   - keeps dark mode and the colour theme the same on all three pages
   Add ?standalone=1 to a page address to open it alone (for editing/debugging). */
(function () {
  var PAGES = { 'index.html': 'home', 'home.html': 'home', '': 'home', 'gallery.html': 'gallery', 'calendar.html': 'calendar' };
  var here = (location.pathname.split('/').pop() || '');
  var me = PAGES[here === 'index.html' ? 'home.html' : here] || 'home';
  var framed = false, shell = null;
  try { framed = window.parent !== window && !!window.parent.PSBS_SHELL; shell = framed ? window.parent.PSBS_SHELL : null; } catch (e) { framed = false; }

  /* opened directly: show it inside the shell instead */
  if (!framed && window === window.top && !/[?&]standalone=1/.test(location.search)) {
    var base = location.pathname.replace(/[^/]*$/, '');
    var h = me === 'home' ? '' : '#' + me;
    location.replace(base + 'index.html' + h);
    return;
  }

  function pageOf(u) {
    if (u.origin !== location.origin) return null;
    var f = u.pathname.split('/').pop() || '';
    return Object.prototype.hasOwnProperty.call(PAGES, f) ? PAGES[f] : null;
  }

  /* leave the frame: used for admin, login and every normal address */
  window.PSBS_nav = function (url) {
    var u; try { u = new URL(String(url), location.href); } catch (e) { return; }
    var p = pageOf(u);
    if (p && shell) { shell.go(p, u.hash); return; }
    try { (framed ? window.top : window).location.href = u.href; } catch (e) { location.href = u.href; }
  };
  /* three pages are alive at once: run first-visit prompts only on the page you are looking at, and once per visit */
  var pending = [];
  window.PSBS_whenActive = function (fn, delay) {
    setTimeout(function () { if (!framed || shell.current() === me) fn(); else pending.push(fn); }, delay || 0);
  };
  window.PSBS_activated = function () { var q = pending.splice(0); q.forEach(function (f) { try { f(); } catch (e) { } }); };
  var onceKeys = {};
  window.PSBS_once = function (k) { if (framed && shell.once) return shell.once(k); if (onceKeys[k]) return false; return (onceKeys[k] = true); };
  /* the address people should share (the shell address, not the frame) */
  window.PSBS_url = function () { try { return window.top.location.href; } catch (e) { return location.href; } };

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !framed) return;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(javascript|mailto|tel|sms|blob|data):/i.test(raw)) return;
    if (a.hasAttribute('download') || (a.target && a.target !== '_self' && a.target !== '_top')) return;
    var u; try { u = new URL(raw, location.href); } catch (x) { return; }
    var p = pageOf(u);
    if (p) {
      e.preventDefault();
      /* same page + only a #hash -> let the page scroll by itself */
      if (p === me && u.hash) { var t = u.hash.length > 1 && document.getElementById(decodeURIComponent(u.hash.slice(1))); if (t) t.scrollIntoView({ behavior: 'smooth' }); return; }
      shell.go(p, u.hash);
      return;
    }
    e.preventDefault();
    try { window.top.location.href = u.href; } catch (x) { location.href = u.href; }
  }, true);

  if (!framed) return;

  /* when you slide to another page, this one puts its menu / panels / search away so it is clean when you come back */
  window.PSBS_leave = function () {
    try {
      var b = document.body;
      if (b.classList.contains('sidebar-active') && typeof closeSidebar === 'function') closeSidebar();
      if (b.classList.contains('right-panel-active') && typeof RightPanel !== 'undefined' && RightPanel.close) RightPanel.close();
      var so = document.getElementById('searchOverlay');
      if (so && so.classList.contains('active') && typeof closeSearch === 'function') closeSearch();
      var dd = document.querySelector('.profile-dropdown.active, .profile-dropdown.open');
      if (dd && typeof closeProfileDropdown === 'function') closeProfileDropdown();
    } catch (e) { }
  };

  /* ---- tell the shell when something is open on top of the page ---- */
  var BODY = ['sidebar-active', 'right-panel-active', 'modal-active', 'welcome-active', 'sheet-open', 'body-scroll-locked', 'is-dragging'];
  var last = null;
  function locked() {
    var b = document.body, h = document.documentElement;
    if (!b) return false;
    for (var i = 0; i < BODY.length; i++) if (b.classList.contains(BODY[i])) return true;
    if (h.classList.contains('gx-lock')) return true;
    var s = document.getElementById('searchOverlay');
    if (s && s.classList.contains('active')) return true;
    return false;
  }
  function pushLock() {
    if (document.body.classList.contains('dropdown-active')) { try { shell.reveal(); } catch (e) { } }
    var v = locked(); if (v !== last) { last = v; document.documentElement.classList.toggle('psbs-hdr-live', v); try { shell.lock(me, v); } catch (e) { } } }

  /* ---- same dark mode / colour theme on every page ---- */
  var applying = false, sig = '';
  function themeSig() {
    var b = document.body; if (!b) return '';
    var t = (b.className.match(/\btheme-[\w-]+/g) || []).join(' ');
    return (b.classList.contains('dark') ? 'dark' : 'light') + '|' + t;
  }
  function pushTheme() {
    if (applying) return;
    var s = themeSig(); if (s === sig) return; sig = s;
    try { shell.theme(me, s); } catch (e) { }
  }
  window.PSBS_applyTheme = function (s) {
    var b = document.body; if (!b || s === sig) return;
    applying = true; sig = s;
    var parts = s.split('|'), dark = parts[0] === 'dark', th = (parts[1] || '').split(' ').filter(Boolean);
    b.classList.toggle('dark', dark);
    (b.className.match(/\btheme-[\w-]+/g) || []).forEach(function (c) { if (th.indexOf(c) < 0) b.classList.remove(c); });
    th.forEach(function (c) { b.classList.add(c); });
    var ic = document.querySelector('#headerThemeToggleBtn i'); if (ic) ic.className = dark ? 'ri-sun-line' : 'ri-moon-line';
    setTimeout(function () { applying = false; }, 0);
  };

  /* ---- ONE shared header ----
     The header is pinned to the screen while the pages slide (each page shows its own copy only over its own part of the
     screen, so together they look like a single header), and it follows the finger live while you scroll:
     it moves exactly as far as the page moves, in both directions, and stays wherever you let go. No timers, no snapping. */
  var css = document.createElement('style');
  css.id = 'psbs-shared-header';
  /* the page's own header only follows the finger vertically; sideways it is never moved */
  css.textContent = 'html body .header{transform:translate3d(0,var(--hy,0px),0)!important;' +
    'transition:box-shadow .3s ease,background .3s ease!important;will-change:transform}' +
    /* the shared header in the shell replaces this one, so it is invisible here (its profile menu still drops from it) –
       unless one of this page's own menus / panels is open, then it is shown exactly as before */
    'html.psbs-shared-hdr:not(.psbs-hdr-live) body .header{background:transparent!important;box-shadow:none!important;border-color:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    'html.psbs-shared-hdr:not(.psbs-hdr-live) body .header::before,html.psbs-shared-hdr:not(.psbs-hdr-live) body .header::after{display:none!important}' +
    'html.psbs-shared-hdr:not(.psbs-hdr-live) body .header :is(.menu-btn,.logo,.brand-text,.header-theme-presets-btn,.header-search-btn,.header-theme-toggle-btn,.notice-wrap,.profile-btn){visibility:hidden!important}';
  (document.head || document.documentElement).appendChild(css);
  window.PSBS_closeDropdown = function () { try { if (document.body.classList.contains('dropdown-active') && typeof closeProfileDropdown === 'function') closeProfileDropdown(); } catch (e) { } };

  var lastY = 0, hdrEl = null;
  function scrollY() { return Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0); }
  function measure() {
    hdrEl = hdrEl || document.querySelector('.header');
    if (hdrEl) { try { shell.hdrH(Math.ceil(hdrEl.offsetHeight) + 10); } catch (e) { } }
  }
  window.addEventListener('scroll', function () {
    var y = scrollY(), dy = y - lastY; lastY = y;
    if (dy || y <= 0) { try { shell.hdr(me, dy, y); } catch (e) { } }
  }, { passive: true });
  window.addEventListener('resize', measure);
  /* the shell asks this when a page becomes the visible one */
  window.PSBS_scrollY = function () { lastY = scrollY(); return lastY; };

  function boot() {
    var obs = new MutationObserver(function () { pushLock(); pushTheme(); });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    var s = document.getElementById('searchOverlay'); if (s) obs.observe(s, { attributes: true, attributeFilter: ['class'] });
    pushLock(); pushTheme(); measure(); lastY = scrollY();
    try { shell.ready(me); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  /* the page keeps booting after DOMContentLoaded (scripts build the UI), so look once more */
  window.addEventListener('load', function () { pushLock(); pushTheme(); setTimeout(function () { pushLock(); pushTheme(); }, 600); });
})();
