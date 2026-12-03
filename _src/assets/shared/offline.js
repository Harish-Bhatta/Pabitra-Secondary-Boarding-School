/* PSBS – offline mode (public pages). Registers the service worker and shows a small status pill when the
   site is running from saved data. The admin pages do not load this file. */
(function () {
  'use strict';
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var devOn = false; try { devOn = localStorage.getItem('psbs_sw_dev') === '1'; } catch (e) { }
  // on the live (https) site offline mode is always on; on localhost it is off unless switched on, so editing files never meets a stale cache
  var secure = location.protocol === 'https:' || (isLocal && devOn);
  var bar = null, mode = '', hideTm = 0;
  /* The pages (Home, Gallery, Calendar, Notices) live in frames that slide sideways. The notice is drawn ONCE, by the shell (index.html),
     above the pages like the header, so it never slides away with a page and never shows twice. The pages only refresh their own content. */
  var framed = false; try { framed = window.parent !== window && !!window.parent.PSBS_SHELL; } catch (e) { framed = false; }

  function css() {
    if (document.getElementById('psbsNetCss')) return;
    var s = document.createElement('style'); s.id = 'psbsNetCss';
    s.textContent =
      '.psbs-net{position:fixed;left:14px;right:14px;margin:0 auto;width:max-content;top:calc(env(safe-area-inset-top,0px) + 68px);z-index:9400;max-width:calc(100% - 28px);display:flex;align-items:center;gap:10px;' +
      'padding:9px 14px;border-radius:16px;font:600 .82rem/1.35 Mukta,"Noto Sans Devanagari",Poppins,system-ui,sans-serif;color:#4a2c0e;' +
      'background:linear-gradient(180deg,#fff,#fff0d6);box-shadow:0 12px 22px -10px rgba(160,90,10,.65),0 2px 5px rgba(160,90,10,.14),inset 0 1px 0 #fff;' +
      'transform:translateY(-12px);opacity:0;pointer-events:none;transition:opacity .28s ease,transform .34s cubic-bezier(.25,.8,.3,1)}' +
      '.psbs-net.show{opacity:1;transform:none;pointer-events:auto}' +
      '.psbs-net i{width:9px;height:9px;border-radius:50%;flex:none;background:#e8453c;box-shadow:0 0 0 4px rgba(232,69,60,.18)}' +
      '.psbs-net.on i{background:#2fa66a;box-shadow:0 0 0 4px rgba(47,166,106,.2)}' +
      '.psbs-net small{display:block;font-weight:500;font-size:.72rem;opacity:.7}' +
      '.psbs-net button{border:0;border-radius:11px;padding:7px 12px;font:inherit;font-weight:800;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;' +
      'background:linear-gradient(180deg,#ffc94f,#f39c12);box-shadow:0 8px 14px -8px rgba(243,156,18,.9),inset 0 1px 0 rgba(255,255,255,.6)}' +
      'body.dark .psbs-net,.dark .psbs-net{color:#ffe6bd;background:linear-gradient(180deg,#46341f,#33261a);box-shadow:0 12px 22px -10px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,236,200,.14)}' +
      '@media (prefers-reduced-motion:reduce){.psbs-net{transition:opacity .01s}}';
    document.head.appendChild(s);
  }
  function stamp(ts) {
    try { return new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function ensure() {
    if (bar) return bar; css();
    bar = document.createElement('div'); bar.className = 'psbs-net'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite');
    document.body.appendChild(bar); return bar;
  }
  var wasOffline = false, toldOffline = false;
  function show(kind, cachedAt) {
    if (framed) return;
    var el = ensure(); clearTimeout(hideTm);
    if (kind === 'offline') {
      el.className = 'psbs-net show';
      el.innerHTML = '<i></i><span>You are offline \u00b7 showing saved content' + (cachedAt ? '<small>Last updated: ' + stamp(cachedAt) + '</small>' : '') + '</span>';
    } else if (kind === 'back') {
      el.className = 'psbs-net show on';
      el.innerHTML = '<i></i><span>Back online \u00b7 updating\u2026</span>';
    }
    mode = kind;
    hideTm = setTimeout(hide, 3500);                     /* the notice goes away by itself after a few seconds */
  }
  function hide() { if (bar) bar.classList.remove('show'); mode = ''; }
  function goOffline() { wasOffline = true; if (!toldOffline) { toldOffline = true; show('offline'); } }
  function goOnline() {
    toldOffline = false;
    if (!wasOffline) return; wasOffline = false;
    show('back');
    /* fresh notices straight away: soft refresh (no reload, no blink); a full reload only if the page has no soft refresh */
    try { if (typeof window.PSBS_softRefresh === 'function') window.PSBS_softRefresh(); } catch (e) { }
  }

  window.addEventListener('offline', goOffline);
  window.addEventListener('online', goOnline);
  if (!navigator.onLine) { if (document.body) goOffline(); else document.addEventListener('DOMContentLoaded', goOffline); }

  if (isLocal && !devOn && 'serviceWorker' in navigator) {   // clean up any copy saved earlier while developing
    navigator.serviceWorker.getRegistrations().then(function (list) { list.forEach(function (r) { r.unregister(); }); }).catch(function () { });
    if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf('psbs-') === 0) caches.delete(k); }); }).catch(function () { });
  }
  if (secure && !framed && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data; if (!framed && d && d.type === 'psbs-offline-data' && !toldOffline) { wasOffline = true; toldOffline = true; show('offline', d.cachedAt); }
    });
    window.addEventListener('load', function () {
      setTimeout(function () {
        navigator.serviceWorker.register('sw.js').then(function (reg) { try { reg.update(); } catch (e) { } }).catch(function () { });
      }, 800);
    });
  }
  window.PSBSOffline = { isOffline: function () { return !navigator.onLine; } };
})();
