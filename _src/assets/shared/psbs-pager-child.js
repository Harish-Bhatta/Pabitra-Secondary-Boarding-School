/* PSBS pager – child side.
   Runs inside notice.html / home.html / gallery.html / calendar.html when they are shown by the swipe shell (index.html).
   - opened on its own (not inside the shell)  -> goes to the shell, so every visit is the connected app
   - links to Home / Gallery / Calendar        -> slide the shell to that page, no reload
   - links to admin / login / outside pages    -> open in the whole window, not inside the small frame
   - tells the shell when a menu, panel, popup or viewer is open, so a sideways drag there never moves the page
   - keeps dark mode and the colour theme the same on all three pages
   Add ?standalone=1 to a page address to open it alone (for editing/debugging). */
(function () {
  var PAGES = { 'notice.html': 'notice', 'index.html': 'home', 'home.html': 'home', '': 'home', 'gallery.html': 'gallery', 'calendar.html': 'calendar' };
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
  /* true when two pieces of data are identical: a soft refresh then leaves the screen alone (no re-render, no blink) */
  window.PSBS_same = function (a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } };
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

  /* ---- Notices is its own swipe page now: the bell, and every other "open notices" action, slides to it ---- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.notice-btn') : null;
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (me === 'notice') { try { window.scrollTo({ top: 0, behavior: 'smooth' }); setHy(0); } catch (x) { } }
    else shell.go('notice');
  }, true);
  window.addEventListener('load', function () {
    try { if (typeof RightPanel !== 'undefined' && RightPanel) RightPanel.open = function () { if (me !== 'notice') shell.go('notice'); }; } catch (e) { }
  });
  /* reading notices on one page clears the unread dots / bell count on the others */
  window.addEventListener('storage', function (e) {
    if (e.key !== 'psbs_notice_read_ids') return;
    try { if (typeof NoticeManager !== 'undefined') NoticeManager.updateBadge(); } catch (x) { }
  });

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
  var BODY = ['sidebar-active', 'right-panel-active', 'modal-active', 'sheet-open', 'body-scroll-locked', 'is-dragging'];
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
    if (document.body.classList.contains('dropdown-active')) setHy(0);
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

  /* ---- header ----
     The header never moves sideways; the shell slides the one shared copy up/down with the scroll (hdrScroll)
     (the shell shows one shared copy above the sliding pages; psbs-header.css styles both). Nothing here moves it any more. */
  var css = document.createElement('style');
  css.id = 'psbs-shared-header';
  css.textContent = 'html body .header{transform:none!important;position:fixed!important;top:0!important}' +
    'html.psbs-moving *,html.psbs-moving *::before,html.psbs-moving *::after,html.psbs-off *,html.psbs-off *::before,html.psbs-off *::after{animation-play-state:paused!important}';
  (document.head || document.documentElement).appendChild(css);
  window.PSBS_closeDropdown = function () { try { if (document.body.classList.contains('dropdown-active') && typeof closeProfileDropdown === 'function') closeProfileDropdown(); } catch (e) { } };

  var lastY = 0, hdrEl = null, lastScrollT = 0;
  function scrollY() { return Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0); }
  function measure() {
    hdrEl = hdrEl || document.querySelector('.header');
    if (hdrEl) { try { shell.hdrH(Math.ceil(hdrEl.offsetHeight) + 10); } catch (e) { } }
  }
  function setHy() { }
  window.PSBS_hy = function () { return 0; };
  window.PSBS_showHeader = function () { };
  /* one update per animation frame (never per scroll event): read the position, pass it on, no layout reads, no timers */
  /* the scroll range is measured at most every 300 ms (reading scrollHeight on every frame forces layout) */
  var mxV = 0, mxT = 0;
  function maxY() {
    var n = performance.now();
    if (n - mxT > 300) { mxT = n; var de = document.documentElement; mxV = Math.max(0, (de.scrollHeight || 0) - (window.innerHeight || de.clientHeight || 0)); }
    return mxV;
  }
  var sRaf = 0;
  function flushScroll() {
    sRaf = 0;
    /* only real scrolling counts: iOS rubber-band at the top / bottom (and the bounce back) must not move the header */
    var y = Math.min(scrollY(), maxY());
    if (y === lastY) return; lastY = y;
    try { shell.hdrScroll(me, y); shell.vscroll(me); } catch (e) { }
  }
  /* ONE scroll listener per page: header sync + every registered job run once per frame (and not at all while the page is off-screen) */
  var scrollSubs = [];
  window.PSBS_onScroll = function (fn) { if (typeof fn === 'function') scrollSubs.push(fn); };
  function scrollFrame() {
    flushScroll();
    if (document.documentElement.classList.contains('psbs-off')) return;
    for (var i = 0; i < scrollSubs.length; i++) { try { scrollSubs[i](); } catch (e) { } }
  }
  window.addEventListener('scroll', function () { if (!sRaf) sRaf = requestAnimationFrame(scrollFrame); }, { passive: true });

  /* ---- while this page is scrolling up/down, a sideways swipe must not change the page ----
     A touch that starts while the page is still gliding, or that moves up/down, keeps sideways paging off until the touch
     ends and the scroll has stopped. Afterwards swiping changes the page again. */
  var vt = null;
  function vHold(v) { try { shell.vhold(me, v); } catch (e) { } }
  document.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1) return;
    var t = e.touches[0];
    vt = { x: t.clientX, y: t.clientY, held: false, decided: false };
    if (performance.now() - lastScrollT < 150) { vt.held = true; vHold(true); }
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', function (e) {
    if (!vt || vt.decided || !e.touches || !e.touches.length) return;
    var t = e.touches[0], dx = Math.abs(t.clientX - vt.x), dyy = Math.abs(t.clientY - vt.y);
    if (Math.max(dx, dyy) < 8) return;
    vt.decided = true;
    if (dyy > dx && !vt.held) { vt.held = true; vHold(true); }
  }, { passive: true, capture: true });
  function vEnd() { if (vt && vt.held) vHold(false); vt = null; }
  document.addEventListener('touchend', vEnd, { passive: true, capture: true });
  document.addEventListener('touchcancel', vEnd, { passive: true, capture: true });
  window.addEventListener('resize', measure);
  /* the shell asks this when a page becomes the visible one */
  window.PSBS_scrollY = function () { lastY = scrollY(); return lastY; };

  /* ---- pull down from the very top of the page to refresh ----
     Works on Home, Gallery and Calendar. It only starts when the page is already at the top, nothing (menu, panel,
     popup, viewer, search) is open, and the drag is mostly downward - sideways swipes still change the page. */
  (function () {
    var TH = 56, MAXP = 84, st = null, pull = 0, busy = false, ind = null, icon = null;
    function mk() {
      if (ind) return ind;
      var s = document.createElement('style');
      s.textContent = '#psbsPtr{position:fixed;left:50%;top:0;width:40px;height:40px;margin-left:-20px;border-radius:50%;display:grid;place-items:center;' +
        'background:#fff;color:var(--primary,#f39c12);box-shadow:0 6px 18px rgba(0,0,0,.18);z-index:1;pointer-events:none;opacity:0;font-size:22px;will-change:transform,opacity}' +
        '#psbsPtr.snap{transition:transform .25s cubic-bezier(.22,1,.36,1),opacity .2s ease}' +
        '#psbsPtr i{display:block;line-height:1}#psbsPtr.spin i{animation:psbsPtrSpin .7s linear infinite}@keyframes psbsPtrSpin{to{transform:rotate(360deg)}}';
      document.head.appendChild(s);
      ind = document.createElement('div'); ind.id = 'psbsPtr'; ind.setAttribute('aria-hidden', 'true');
      ind.innerHTML = '<i class="ri-refresh-line"></i>'; icon = ind.firstChild;
      document.body.appendChild(ind); return ind;
    }
    function top0() { var h = document.querySelector('.header'); return (h && h.offsetHeight) || 56; }
    function draw(p, snap) {
      var el = mk(); el.classList.toggle('snap', !!snap);
      try { var hz = parseInt(getComputedStyle(document.querySelector('.header')).zIndex, 10); el.style.zIndex = isNaN(hz) ? 1 : Math.max(0, hz - 1); } catch (e) { }
      el.style.opacity = Math.min(1, p / TH).toFixed(2);
      el.style.transform = 'translate3d(0,' + (top0() - 40 + p).toFixed(1) + 'px,0)';
      if (!busy) icon.style.transform = 'rotate(' + Math.round(p * 5) + 'deg)';
    }
    function stop() {
      document.removeEventListener('touchmove', move, { passive: false });
      st = null;
    }
    function move(e) {
      if (!st || busy) return;
      var t = e.touches && e.touches[0]; if (!t) return;
      var dx = t.clientX - st.x, dy = t.clientY - st.y;
      if (!st.on) {
        if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) { stop(); return; }   /* sideways: the pager's job */
        if (dy < -6) { stop(); return; }                                             /* upward: normal scroll */
        if (dy > 8 && dy > Math.abs(dx) * 1.2 && scrollY() <= 0) st.on = true; else return;
      }
      if (scrollY() > 0) { draw(0, true); stop(); return; }
      pull = Math.min(MAXP, Math.max(0, (dy - 8) * 0.55));
      if (e.cancelable) e.preventDefault();
      draw(pull, false);
    }
    function refresh() {
      busy = true; mk().classList.add('spin'); draw(TH, true);
      /* soft refresh: only the content under the header is re-fetched; no page reload, so nothing blinks */
      if (typeof window.PSBS_softRefresh !== 'function') {
        setTimeout(function () { try { window.top.location.reload(); } catch (e) { location.reload(); } }, 350);
        return;
      }
      var t0 = Date.now(), finished = false;
      function done() {
        if (finished) return; finished = true;
        var wait = Math.max(0, 700 - (Date.now() - t0));      /* keep the spinner visible long enough to read as a refresh */
        setTimeout(function () {
          ind.classList.remove('spin'); draw(0, true); pull = 0;
          setTimeout(function () { busy = false; }, 260);
        }, wait);
      }
      var cap = setTimeout(done, 8000);                        /* never leave the spinner stuck */
      var run; try { run = window.PSBS_softRefresh(); } catch (e) { run = null; }
      Promise.resolve(run).catch(function () { }).then(function () { clearTimeout(cap); done(); });
    }
    document.addEventListener('touchstart', function (e) {
      if (busy || !e.touches || e.touches.length !== 1) return;
      try { if (shell.current() !== me) return; } catch (x) { return; }
      if (scrollY() > 0 || locked() || document.body.classList.contains('dropdown-active')) return;
      var tg = e.target && e.target.closest ? e.target.closest('input,textarea,select,[contenteditable="true"]') : null;
      if (tg) return;
      st = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false }; pull = 0;
      document.addEventListener('touchmove', move, { passive: false });
    }, { passive: true });
    function end() {
      var go = st && st.on && pull >= TH;
      document.removeEventListener('touchmove', move, { passive: false });
      if (st && st.on) { if (go) refresh(); else draw(0, true); }
      st = null;
    }
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  })();

  /* ---- slight elastic stretch at the very end of the page ----
     Left on the first page (Notices), right on the last (Calendar), top and bottom on every page. It only starts when that
     edge has really been reached; the stretch is a small damped copy of the drag (max ~14px) and springs back on release. */
  (function () {
    var MAXS = 14, g = null, raf = 0, ox = 0, oy = 0, held = false;
    function damp(r) { return MAXS * (1 - Math.exp(-Math.max(0, r) / 160)); }
    function apply() {
      raf = 0; if (!held) return;
      try { shell.stretch(me, ox, oy, false); } catch (e) { }
    }
    function release() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (held) { held = false; ox = oy = 0; try { shell.stretch(me, 0, 0, true); } catch (e) { } }
      g = null;
    }
    function edges() { var y = scrollY(), max = maxY(); return { top: y <= 0, bottom: y >= max - 1 }; }
    /* a sideways drag that starts on something that swipes or scrolls sideways itself (the calendar's month swiper, a wide table or
       a carousel) belongs to that thing: it never stretches the page */
    function sideways(el) {
      for (var n = el; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
        if (n.id === 'gridSwipeContainer' || (n.matches && n.matches('[data-swipe],.swipe-x,.table-wrap'))) return true;
        var cs = null;
        if (n.scrollWidth > n.clientWidth + 2) { cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowX)) return true; }
      }
      return false;
    }
    document.addEventListener('touchstart', function (e) {
      g = null;
      if (!e.touches || e.touches.length !== 1) return;
      try { if (shell.current() !== me) return; } catch (x) { return; }
      if (locked() || document.body.classList.contains('dropdown-active')) return;
      var t = e.touches[0];
      g = { x: t.clientX, y: t.clientY, ay: 0, edge: null, axis: '', noX: sideways(e.target) };
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
      if (!g || !e.touches || !e.touches.length) return;
      if (document.body.classList.contains('is-dragging')) { if (held) { ox = oy = 0; apply(); } return; }   /* something on the page is being dragged (month swipe) */
      var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
      if (!g.axis) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return; g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
      var nx = 0, ny = 0;
      if (g.axis === 'x') {
        /* the pager cannot move further: Notices has nothing to its left, Calendar nothing to its right */
        var first = me === 'notice', last = me === 'calendar';
        if (g.noX) { /* handled by the element itself */ }
        else if (first && dx > 0) nx = damp(dx); else if (last && dx < 0) nx = -damp(-dx);
      } else {
        /* measured from the moment the page ran out (start of the drag, or when scrolling reached the end) */
        var yy = scrollY(); if (yy > 2 && yy < maxY() - 3 && !held && !g.edge) return;   /* mid-page: nothing to do, nothing to measure */
        var ed = edges(), key = (ed.top ? 't' : '') + (ed.bottom ? 'b' : '');
        if (key !== g.edge) { g.edge = key; g.ay = t.clientY; }
        if (key) {
          var r = t.clientY - g.ay;
          if (ed.top && r > 0) ny = damp(r);
          else if (ed.bottom && r < 0) ny = -damp(-r);
        }
      }
      if (nx === 0 && ny === 0) { if (held) { ox = oy = 0; apply(); } return; }
      held = true; ox = nx; oy = ny;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true, capture: true });
    document.addEventListener('touchend', release, { passive: true, capture: true });
    document.addEventListener('touchcancel', release, { passive: true, capture: true });
  })();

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
