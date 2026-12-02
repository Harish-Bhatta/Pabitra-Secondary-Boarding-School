/* PSBS — Notices page (notice.html).
   All notice loading / rendering / realtime / badge logic comes from calendar-site-script.js (same code the old panel used).
   This file only adds what a page needs that a panel did not:
   - the notices count as "read" a moment after the page is shown (the panel did this when it opened),
   - and again if new notices arrive while the page is on screen. */
(function () {
    'use strict';
    var T = 0, mo = null;
    function active() { try { return window.parent === window || window.parent.PSBS_SHELL.current() === 'notice'; } catch (e) { return true; } }
    function mark() {
        clearTimeout(T);
        T = setTimeout(function () {
            try { if (active() && typeof NoticeManager !== 'undefined' && (State.notices || []).length) NoticeManager.markAllAsRead(); } catch (e) { }
        }, 700);
    }
    var prev = window.PSBS_activated;
    window.PSBS_activated = function () { try { prev && prev(); } catch (e) { } mark(); };
    function watch() {
        var box = document.getElementById('noticeContainer');
        if (!box || mo) return;
        mo = new MutationObserver(mark);
        mo.observe(box, { childList: true });
        mark();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
