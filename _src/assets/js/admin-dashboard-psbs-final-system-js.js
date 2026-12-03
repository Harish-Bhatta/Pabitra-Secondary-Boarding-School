(function () {
    // Pause decorative infinite animations while the tab is hidden (saves battery/CPU).
    var root = document.documentElement;
    function sync() { root.classList.toggle('psbs-idle', document.hidden); }
    document.addEventListener('visibilitychange', sync, { passive: true });
    sync();
    // Keep aria-selected / aria-current in step with the visual active state.
    function syncAria() {
        document.querySelectorAll('.sidebar-links a[data-section]').forEach(function (a) {
            if (a.classList.contains('active')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
    }
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.sidebar-links a')) requestAnimationFrame(syncAria);
    }, { passive: true });
    syncAria();
})();
