/* PSBS — site script. Sections run in the original order. */

/* ===== 1. School info (Supabase cache + placeholders) ===== */
/* =====================================================================
   SCHOOL INFO — every school detail comes from Supabase (school_info).
   The last known row is cached locally so repeat visits render instantly.
   ===================================================================== */
(function () {
    'use strict';
    var KEY = 'psbs_school_info_v1', root = document.documentElement, cur = null;
    var STOP = { of: 1, and: 1, the: 1, for: 1, in: 1, at: 1 };
    function str(v) { return v == null ? '' : String(v).trim(); }
    function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }
    function derive(d) {
        var name = str(d.school_name), words = name.split(/\s+/).filter(Boolean);
        var l1 = name, l2 = '';
        if (words.length > 2) { l1 = words.slice(0, -2).join(' '); l2 = words.slice(-2).join(' '); }
        else if (words.length === 2) { l1 = words[0]; l2 = words[1]; }
        var acr = words.filter(function (w) { return !STOP[w.toLowerCase()]; }).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
        if (words.length < 2) acr = name.toUpperCase();
        var addr = str(d.address), parts = addr.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        var city = parts.length > 1 ? parts[1] : (parts[0] || '');
        var locality = parts.length > 1 ? parts.slice(1).join(', ') : addr;
        var year = str(d.established_year);
        var st = num(d.students_count), te = num(d.teachers_count);
        return {
            school_name: name, name: name, motto: str(d.motto), address: addr, phone: str(d.phone), email: str(d.email),
            established_year: year, acronym: acr || name, short_name: words[0] || name, short_title: words[0] ? words[0] + ' School' : name,
            title_l1: l1, title_l2: l2, locality: locality, city: city,
            est_line: year ? 'Estd. ' + year + ' B.S.' : '',
            brand_sub: (year ? 'Est. ' + year + ' B.S.' : '') + (year && city ? ' · ' : '') + city,
            principal_name: str(d.principal_name), principal_message: str(d.principal_message),
            students_count: st ? st.toLocaleString('en-US') : '', teachers_count: te ? te.toLocaleString('en-US') : ''
        };
    }
    function hide(el, on) { el.classList.toggle('si-hide', !!on); }
    function apply(d) {
        var v = derive(d), i, el, k, list, val;
        list = document.querySelectorAll('[data-si-msg]');
        for (i = 0; i < list.length; i++) {
            el = list[i];
            if (!el.hasAttribute('data-si-orig')) el.setAttribute('data-si-orig', el.innerHTML);
            if (v.principal_message) el.textContent = v.principal_message;
            else el.innerHTML = el.getAttribute('data-si-orig');
        }
        list = document.querySelectorAll('[data-si]');
        for (i = 0; i < list.length; i++) {
            el = list[i]; k = el.getAttribute('data-si');
            val = v[k] == null ? '' : v[k];
            if (el.hasAttribute('data-si-fallback')) {
                if (!el.hasAttribute('data-si-orig')) el.setAttribute('data-si-orig', el.textContent);
                if (!val) val = el.getAttribute('data-si-orig');
            }
            el.textContent = val;
            el.setAttribute('data-si-done', '');
            if (el.hasAttribute('data-si-hide-empty')) hide(el, !el.textContent);
        }
        list = document.querySelectorAll('[data-si-href]');
        for (i = 0; i < list.length; i++) {
            el = list[i]; k = el.getAttribute('data-si-href'); var url = '';
            if (k === 'tel' && v.phone) url = 'tel:' + v.phone.replace(/[^\d+]/g, '');
            else if (k === 'mailto' && v.email) url = 'mailto:' + v.email;
            else if (k === 'map' && v.name) url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((v.name + ' ' + v.address).trim());
            if (url) { el.setAttribute('href', url); hide(el, false); } else { el.removeAttribute('href'); hide(el, el.hasAttribute('data-si-hide-empty')); }
        }
        list = document.querySelectorAll('[data-si-alt]');
        for (i = 0; i < list.length; i++) {
            el = list[i]; k = el.getAttribute('data-si-alt');
            if (k === 'principal') { if (!el.hasAttribute('data-si-orig')) el.setAttribute('data-si-orig', el.getAttribute('alt') || ''); el.setAttribute('alt', v.principal_name ? 'Principal ' + v.principal_name : el.getAttribute('data-si-orig')); continue; }
            el.setAttribute('alt', k === 'campus' ? v.name + ' campus view' : v.name + ' Logo');
        }
        list = document.querySelectorAll('[data-si-aria="est"]');
        for (i = 0; i < list.length; i++) list[i].setAttribute('aria-label', v.established_year ? 'Established in ' + v.established_year + ' B.S.' : 'Established');
        list = document.querySelectorAll('[data-si-group]');
        for (i = 0; i < list.length; i++) {
            var kids = list[i].matches('[data-si]') ? [list[i]] : list[i].querySelectorAll('[data-si]'), any = false;
            for (var j = 0; j < kids.length; j++) if (kids[j].textContent.trim()) any = true;
            hide(list[i], !any);
        }
        list = document.querySelectorAll('[data-si-wrap]');
        for (i = 0; i < list.length; i++) hide(list[i], !list[i].querySelector('[data-si-group]:not(.si-hide)'));
        if (v.name) {
            document.title = v.name;
            var desc = v.name + (v.motto ? ' — ' + v.motto : '') + '. Official portal with notices, documents and gallery.';
            var m = { 'meta[name="description"]': desc, 'meta[property="og:title"]': v.name, 'meta[property="og:description"]': desc, 'meta[property="og:image:alt"]': v.name, 'meta[name="twitter:title"]': v.name, 'meta[name="twitter:description"]': desc };
            for (var sel in m) { var t = document.querySelector(sel); if (t) t.setAttribute('content', m[sel]); }
        }
    }
    function reveal() { if (window.__psbsReveal) window.__psbsReveal(); }
    window.SchoolInfo = {
        set: function (d) {
            if (!d) return; cur = d;
            try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { }
            root.classList.remove('si-failed'); apply(d); reveal();
        },
        fail: function () { if (!cur) root.classList.add('si-failed'); reveal(); },
        get: function () { return cur; },
        name: function () { return cur ? str(cur.school_name) : ''; },
        address: function () { return cur ? str(cur.address) : ''; },
        acr: function () { return cur ? derive(cur).acronym : 'School'; }
    };
    try {
        var c = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (c && c.school_name) { cur = c; apply(c); reveal(); }
    } catch (e) { }
})();

/* ===== 2. Supabase client ===== */
const SUPABASE_URL = 'https://ikeexzsjsksyhdfflwqe.supabase.co';
const SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrZWV4enNqc2tzeWhkZmZsd3FlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwNzM0MDAsImV4cCI6MjEwMDY0OTQwMH0.t4AWEhlEiSyxqdtSuDK_5gA6zRv-45UNpFm86WpViWY';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
window.db = supabaseClient;

/* ===== 3. Main application ===== */
// -------------------- CONFIG --------------------
const CONFIG = {
    APP_NAME: 'PSBS Portal',
    MAX_NAME_LENGTH: 50,
    TOAST_DURATION: 3200,
    SWIPE_THRESHOLD: 50,
    PANEL_SWIPE_THRESHOLD: 16,
    GALLERY_BATCH_SIZE: 24,
    THEME_KEY: 'psbs_theme',
    PROFILE_KEY: 'psbs_profile',
    THEME_PRESET_KEY: 'psbs_theme_preset',
    NOTICE_READ_IDS_KEY: 'psbs_notice_read_ids',
    NOTICE_BADGE_SEEN_KEY: 'psbs_notice_badge_seen',
    GALLERY_FAV_KEY: 'psbs_gallery_favorites',
    RIGHT_PANEL_TAB_KEY: 'psbs_right_panel_tab',
    LOGIN_BASE: './',
    LOGIN_STUDENT: 'student-login.html',
    LOGIN_TEACHER: 'teacher-login.html',
    LOGIN_ADMIN: 'admin-login.html',
    CALENDAR_PAGE: 'calendar.html',
};

const CURRENT_BS_YEAR = 2083;

// -------------------- HELPERS --------------------
const Helpers = {
    safeUrl: function (raw) {
        if (!raw) return '';
        try {
            const u = new URL(String(raw).trim(), window.location.href);
            return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '';
        } catch (e) { return ''; }
    },
    sanitize: function (input) {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '/': '&#x2F;' };
        return String(input == null ? '' : input).replace(/[&<>"'/]/g, function (s) { return map[s] || s; });
    },
    initials: function (name) {
        if (!name) return 'U';
        const parts = name.trim().split(' ');
        let init = '';
        for (let i = 0; i < Math.min(parts.length, 2); i++) { init += parts[i].charAt(0).toUpperCase(); }
        return init || 'U';
    },
    colorFromName: function (name) {
        const colors = ['#f39c12', '#06b6d4', '#e85d75', '#4f46e5', '#e74c3c', '#e11d48', '#27ae9e', '#f1c40f'];
        let sum = 0;
        const str = String(name);
        for (let i = 0; i < str.length; i++) { sum += str.charCodeAt(i); }
        return colors[sum % colors.length];
    },
    debounce: function (func, wait) {
        let timeout;
        return function () {
            const context = this, args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(function () { func.apply(context, args); }, wait);
        };
    },
    formatDate: function (dateStr) {
        try {
            const d = new Date(this.parseTs(dateStr));
            if (isNaN(d.getTime())) return dateStr || '';
            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch (e) { return dateStr || ''; }
    },
    // Date-only values ("2026-10-16", or midnight with no zone) are calendar days; zone-less timestamps are UTC.
    isDateOnly: function (v) {
        const s = String(v == null ? '' : v).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(s) || /^\d{4}-\d{2}-\d{2}[T ]00:00(:00(\.0+)?)?$/.test(s);
    },
    parseTs: function (v) {
        if (v == null || v === '') return NaN;
        if (v instanceof Date) return v.getTime();
        let s = String(v).trim();
        if (this.isDateOnly(s)) { const p = s.slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
        if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s) && !/(Z|[+-]\d{2}(:?\d{2})?)$/.test(s)) s = s.replace(' ', 'T') + 'Z';
        return new Date(s).getTime();
    },
    timeAgo: function (dateStr) {
        const then = this.parseTs(dateStr);
        if (isNaN(then)) return '';
        if (this.isDateOnly(dateStr)) {
            const t0 = new Date(); t0.setHours(0, 0, 0, 0);
            const days = Math.round((t0.getTime() - then) / 86400000);
            if (days <= 0) return 'Today';
            if (days === 1) return 'Yesterday';
            if (days < 7) return days + 'd ago';
            return new Date(then).toLocaleDateString();
        }
        const diff = Math.floor((Date.now() - then) / 1000);
        if (diff < 60) return 'just now';
        if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
        if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
        if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
        return new Date(then).toLocaleDateString();
    },
    // "Published" time of a notice: the real created_at timestamp when available, else its date.
    noticeAgo: function (n) { return this.timeAgo(n && (n.created_at || n.date)); },
    formatBytes: function (bytes) {
        const n = Number(bytes);
        if (!n || n <= 0 || isNaN(n)) return '';
        const units = ['B', 'KB', 'MB', 'GB'];
        let i = 0, val = n;
        while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
        return (val >= 10 ? Math.round(val) : val.toFixed(1)) + ' ' + units[i];
    },
    vibrate: function (ms) {
        try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { }
    },
    clamp: function (v, min, max) { return Math.max(min, Math.min(max, v)); },
    toggleDark: function () {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem(CONFIG.THEME_KEY, isDark ? 'dark' : 'light');
        const btn = document.getElementById('headerThemeToggleBtn');
        if (btn) {
            const icon = btn.querySelector('i');
            if (icon) icon.className = isDark ? 'ri-sun-line' : 'ri-moon-line';
        }
        return isDark;
    },
    getTheme: function () { return localStorage.getItem(CONFIG.THEME_KEY) || 'light'; },
    applyTheme: function () {
        const btn = document.getElementById('headerThemeToggleBtn');
        const icon = btn ? btn.querySelector('i') : null;
        if (this.getTheme() === 'dark') {
            document.body.classList.add('dark');
            if (icon) icon.className = 'ri-sun-line';
            return true;
        }
        if (icon) icon.className = 'ri-moon-line';
        return false;
    },
    getThemePreset: function () { return localStorage.getItem(CONFIG.THEME_PRESET_KEY) || 'gold'; },
    setThemePreset: function (preset) {
        document.body.className = document.body.className.split(' ').filter(function (c) {
            return !c.startsWith('theme-');
        }).join(' ');
        if (preset && preset !== 'default') { document.body.classList.add('theme-' + preset); }
        localStorage.setItem(CONFIG.THEME_PRESET_KEY, preset);
        const meta = document.querySelector('meta[name="theme-color"]');
        const colorMap = {
            gold: '#f39c12', cyan: '#06b6d4', coral: '#e85d75', indigo: '#4f46e5',
            red: '#e74c3c', rose: '#e11d48', teal: '#27ae9e', yellow: '#f1c40f'
        };
        if (meta && colorMap[preset]) meta.setAttribute('content', colorMap[preset]);
        return preset;
    },
    sharePage: function () {
        if (navigator.share) {
            navigator.share({
                title: SchoolInfo.acr() + ' Portal',
                text: 'Check out ' + (SchoolInfo.name() || 'our school') + ' portal!',
                url: PSBS_url()
            }).catch(function () { });
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(PSBS_url()).then(function () {
                Toast.show('Link copied to clipboard! 📋', 'success');
            }).catch(function () {
                Toast.show('Share: ' + PSBS_url(), 'info');
            });
        } else {
            Toast.show('Share: ' + PSBS_url(), 'info');
        }
    },
    getSearchData: function () {
        return [
            { id: 'hero', title: 'Home', desc: 'Welcome to the school portal', icon: 'ri-home-5-line' },
            { id: 'about', title: 'About Us', desc: 'Learn more about our school', icon: 'ri-information-line' },
            { id: 'academics', title: 'Academics', desc: 'Our academic programs and curriculum', icon: 'ri-book-open-line' },
            { id: 'faculty', title: 'Faculty', desc: 'Meet our dedicated teachers', icon: 'ri-user-star-line' },
            { id: 'gallery', title: 'Gallery', desc: 'Campus life photos', icon: 'ri-image-line' },
            { id: 'contact', title: 'Contact', desc: 'Get in touch with us', icon: 'ri-phone-line' },
        ];
    },
    getGreeting: function () {
        const h = new Date().getHours();
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        return 'Good Evening';
    },
    log: function (msg) { if ((function(){try{return localStorage.getItem('psbs_debug')==='1'}catch(e){return false}})()) console.log('[' + CONFIG.APP_NAME + '] ' + msg); },
};

// ===== RIPPLE =====
function attachRipple(el, e) {
    if (!el.classList.contains('ripple-host')) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = (e.clientX || (rect.left + rect.width / 2)) - rect.left - size / 2;
    const y = (e.clientY || (rect.top + rect.height / 2)) - rect.top - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    el.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 680);
}

document.addEventListener('pointerdown', function (e) {
    const host = e.target.closest('.ripple-host');
    if (host) attachRipple(host, e);
}, { passive: true });

// ===== TOAST =====
const Toast = {
    _timeout: null, _queue: [], _isShowing: false,
    show: function (message, type, duration) {
        type = type || 'success';
        duration = duration || CONFIG.TOAST_DURATION;
        this._queue.push({ message: message, type: type, duration: duration });
        if (!this._isShowing) this._processQueue();
    },
    _processQueue: function () {
        if (this._queue.length === 0) { this._isShowing = false; return; }
        this._isShowing = true;
        const item = this._queue.shift();
        this._display(item.message, item.type, item.duration);
    },
    _display: function (message, type, duration) {
        const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
        const toastEl = document.getElementById('toast');
        const msgEl = toastEl.querySelector('.toast-message');
        const iconEl = toastEl.querySelector('.toast-icon');
        const closeBtn = toastEl.querySelector('.toast-close');
        msgEl.textContent = message;
        toastEl.className = 'toast toast-' + type;
        if (iconEl) iconEl.textContent = icons[type] || icons.info;
        toastEl.classList.add('active');
        clearTimeout(this._timeout);
        closeBtn.onclick = function () { Toast.hide(); };
        this._timeout = setTimeout(function () {
            toastEl.classList.remove('active');
            setTimeout(function () { Toast._processQueue(); }, 300);
        }, duration);
    },
    hide: function () {
        const toastEl = document.getElementById('toast');
        toastEl.classList.remove('active');
        clearTimeout(this._timeout);
        setTimeout(function () { Toast._processQueue(); }, 300);
    },
    success: function (m) { this.show(m, 'success'); },
    error: function (m) { this.show(m, 'error'); },
    warning: function (m) { this.show(m, 'warning'); },
    info: function (m) { this.show(m, 'info'); }
};

// ===== STATE =====
const State = {
    isSidebarOpen: false, isNoticeOpen: false, isDocumentsOpen: false,
    isDropdownOpen: false, isNameModalOpen: false, isWelcomeOpen: false,
    isEditModalOpen: false, isSearchOpen: false, isThemePresetsOpen: false,
    panelOpen: false,
    touchStartX: 0, touchStartY: 0, touchCurrentX: 0, touchCurrentY: 0,
    isDragging: false, isDraggingSidebar: false, isDraggingRightPanel: false,
    verticalSwipeLock: false,
    touchInsideRightPanel: false,
    profile: null,
    openCount: 0,
    galleryCurrentPage: 0,
    notices: [], faculty: [], galleryImages: [], documents: [],
    docSearchQuery: '', docFilter: 'all',
    schoolInfo: null,
};

const $ = function (s) { return document.querySelector(s); };
const $$ = function (s) { return document.querySelectorAll(s); };

const DOM = {
    nameModal: $('#nameModal'), nameForm: $('#nameForm'),
    userNameInput: $('#userNameInput'), nameError: $('#nameError'),
    welcomeCard: $('#welcomeCard'), welcomeAvatar: $('#welcomeAvatar'),
    welcomeTitle: $('#welcomeTitle'), welcomeMessage: $('#welcomeMessage'),
    welcomeCloseBtn: $('#welcomeCloseBtn'),
    editNameModal: $('#editNameModal'), editNameForm: $('#editNameForm'),
    editNameInput: $('#editNameInput'), editNameError: $('#editNameError'),
    editNameCloseBtn: $('#editNameCloseBtn'), editNameCancelBtn: $('#editNameCancelBtn'),
    editNameSaveBtn: $('#editNameSaveBtn'),
    searchOverlay: $('#searchOverlay'), searchInput: $('#searchInput'),
    searchResults: $('#searchResults'), searchClearBtn: $('#searchClearBtn'),
    header: $('.header'), menuBtn: $('.menu-btn'), noticeBtn: $('.notice-btn'),
    profileBtn: $('#headerProfileBtn'), noticeBadge: $('#noticeBadge'),
    sidebar: $('.sidebar'), sidebarOverlay: $('.sidebar-overlay'), sidebarClose: $('.sidebar-close'),
    rightPanel: $('#rightPanel'), rightPanelClose: $('#rightPanelClose'),
    rightPanelIcon: $('#rightPanelIcon'), rightPanelTitle: $('#rightPanelTitle'),
    rightPanelSubtitle: $('#rightPanelSubtitle'),
    panelSlider: $('#panelSlider'),
    panelViewport: document.querySelector('.panel-viewport'),
    noticeContainer: $('#noticeContainer'),
    documentsContainer: $('#documentsContainer'),
    docSearchInput: $('#docSearchInput'), docFilters: $('#docFilters'),
    docToolbar: $('#docToolbar'), docToolbarScroll: $('#docToolbarScroll'),
    noticeTabBadge: $('#noticeTabBadge'), docTabBadge: $('#docTabBadge'),
    profileDropdown: $('#profileDropdown'), ddAvatarWrap: $('#ddAvatarWrap'),
    ddAvatar: $('#ddAvatar'), ddName: $('#ddName'), ddRole: $('#ddRole'),
    ddEditNameIcon: $('#ddEditNameIcon'), ddLogoutBtn: $('#ddLogoutBtn'),
    galleryGrid: $('#galleryGrid'), galleryPrev: $('#galleryPrev'),
    galleryNext: $('#galleryNext'), galleryPageIndicator: $('#galleryPageIndicator'),
    ddCalendarBtn: $('#ddCalendarBtn'),
    ddAdminLogin: $('#ddAdminLogin'), ddShareBtn: $('#ddShareBtn'),
    avatarUploader: $('#avatarUploader'),
    contactForm: $('#contactForm'), contactName: $('#contactName'),
    contactEmail: $('#contactEmail'), contactMessage: $('#contactMessage'),
    footerYear: $('#footerYear'),
    facultyContainer: $('#facultyContainer'),
    heroMotto: $('#heroMotto'), heroContainer: $('#hero'),
    fabTop: $('#fabTop'),
    themePresetsModal: $('#themePresetsModal'), themePresetsGrid: $('#themePresetsGrid'),
    themePresetsCloseBtn: $('#themePresetsCloseBtn'), themePresetsApplyBtn: $('#themePresetsApplyBtn'),
    sidebarDocumentsBtn: $('#sidebarDocumentsBtn'),
    headerThemePresetsBtn: $('#headerThemePresetsBtn'),
    headerThemeToggleBtn: $('#headerThemeToggleBtn'),
    dragTrail: $('#dragTrail'),
    edgeHintRight: $('#edgeHintRight'),
    edgeHintLeft: $('#edgeHintLeft'),
};

// ============================================================
// TOUCH TRACKING
// ============================================================
(function setupTouchTracking() {
    let hideTimer = null;
    const showTouching = function () {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () {
        }, 700);
    };
    document.addEventListener('touchstart', showTouching, { passive: true });
    document.addEventListener('touchmove', showTouching, { passive: true });
    document.addEventListener('touchend', showTouching, { passive: true });
    document.addEventListener('scroll', function () {
        if (!('ontouchstart' in window)) return;
        showTouching();
    }, { passive: true, capture: true });
})();

// ============================================================
// DRAG TRAIL
// ============================================================
const DragTrail = {
    active: false,
    show: function (x, y) {
        const el = DOM.dragTrail;
        if (!el) return;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        if (!this.active) {
            el.classList.add('active');
            this.active = true;
        }
    },
    hide: function () {
        const el = DOM.dragTrail;
        if (!el) return;
        el.classList.remove('active');
        this.active = false;
    }
};

// ============================================================
// RIGHT PANEL
// ============================================================
const RightPanel = {
    current: null,
    _isOpen: false,

    getLast: function () {
        try {
            const v = localStorage.getItem(CONFIG.RIGHT_PANEL_TAB_KEY);
            return (v === 'documents') ? 'documents' : 'notice';
        } catch (e) { return 'notice'; }
    },
    setLast: function (which) {
        try { localStorage.setItem(CONFIG.RIGHT_PANEL_TAB_KEY, which); } catch (e) { }
    },

    setTab: function (which, animate) {
        which = (which === 'documents') ? 'documents' : 'notice';
        if (this.current === which) return;

        const slider = DOM.panelSlider;

        if (!animate) {
            slider.style.transition = 'none';
        }

        slider.style.transform = '';
        slider.setAttribute('data-active', which);
        DOM.rightPanel.setAttribute('data-active-tab', which);

        if (!animate) {
            /* restore the transition two frames later, no synchronous layout flush */
            requestAnimationFrame(function () { requestAnimationFrame(function () { slider.style.transition = ''; }); });
        }

        if (which === 'notice') {
            DOM.rightPanelIcon.innerHTML = '<i class="ri-notification-3-line"></i>';
            DOM.rightPanelTitle.textContent = 'Notice Board';
            DOM.rightPanelSubtitle.textContent = 'Stay updated';
        } else {
            DOM.rightPanelIcon.innerHTML = '<i class="ri-folder-open-line"></i>';
            const count = (State.documents || []).length;
            DOM.rightPanelSubtitle.textContent = count
                ? count + ' file' + (count === 1 ? '' : 's') + ' available'
                : 'Notes • PDFs • Slides';
            DOM.rightPanelTitle.textContent = 'Documents';
        }

        document.querySelectorAll('.panel-tab').forEach(function (btn) {
            const on = btn.getAttribute('data-panel-tab') === which;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });

        this.current = which;
        this.setLast(which);

        State.isNoticeOpen = (which === 'notice');
        State.isDocumentsOpen = (which === 'documents');

        if (which === 'notice') {
            setTimeout(function () { NoticeManager.markAllAsRead(); }, 700);
        } else if (DOM.docSearchInput) {
            DOM.docSearchInput.blur();
        }

        Helpers.vibrate(8);
    },

    open: function (which) {
        which = (which === 'documents') ? 'documents' : 'notice';

        if (State.isSidebarOpen) closeSidebar();
        if (State.isDropdownOpen) closeProfileDropdown();
        if (State.isEditModalOpen) closeEditNameModal();
        if (State.isSearchOpen) closeSearch();
        if (State.isThemePresetsOpen) closeThemePresets();
        closeAllDocMenus();

        const wasOpen = this._isOpen;

        DOM.rightPanel.classList.add('active');
        DOM.sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        document.body.classList.add('right-panel-active');

        this._isOpen = true;

        this.setTab(which, wasOpen && this.current !== which);

        if (!wasOpen) State.openCount++;
        State.panelOpen = true;

        if (which === 'notice') setTimeout(function () { NoticeManager.markAllAsRead(); }, 700);
    },

    close: function () {
        const wasOpen = this._isOpen;

        DOM.rightPanel.classList.remove('active', 'dragging');
        DOM.sidebarOverlay.classList.remove('active');
        /* keep 'right-panel-active' (paused page animations) until the slide-out ends,
           so no page-wide style recalc lands in the middle of the closing animation */
        clearTimeout(RightPanel._cleanTimer);
        RightPanel._cleanTimer = setTimeout(function () {
            if (!RightPanel._isOpen) document.body.classList.remove('right-panel-active');
        }, 520);

        State.isNoticeOpen = false;
        State.isDocumentsOpen = false;
        State.panelOpen = false;
        this._isOpen = false;
        this.current = null;

        if (DOM.docSearchInput) DOM.docSearchInput.blur();
        closeAllDocMenus();

        if (!State.isSidebarOpen && !State.isDropdownOpen && !State.isEditModalOpen &&
            !State.isSearchOpen && !State.isThemePresetsOpen &&
            !State.isNameModalOpen && !State.isWelcomeOpen) {
            document.body.style.overflow = '';
        }

        if (wasOpen && State.openCount > 0) State.openCount--;
    }
};

// ===== BOTTOM PANEL TAB SWITCHER =====
document.querySelectorAll('.panel-tab').forEach(function (btn, i, arr) {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();

        const target = btn.getAttribute('data-panel-tab');
        if (target !== 'notice' && target !== 'documents') return;

        // Bottom-bar buttons are full panel switchers:
        // open the panel if closed, otherwise switch the visible pane.
        if (!RightPanel._isOpen) {
            RightPanel.open(target);
        } else if (RightPanel.current !== target) {
            RightPanel.setTab(target, true);
        }

        requestAnimationFrame(lockPanelViewport);
        setTimeout(lockPanelViewport, 360);
    });

    btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            const step = e.key === 'ArrowLeft' ? -1 : 1;
            const next = arr[(i + step + arr.length) % arr.length];
            next.focus();
            next.click();
            e.preventDefault();
        }
    });
});

DOM.noticeBtn.addEventListener('click', function () {
    if (RightPanel._isOpen && RightPanel.current === 'notice') {
        RightPanel.close();
    } else {
        RightPanel.open('notice');
    }
});
DOM.rightPanelClose.addEventListener('click', function () { RightPanel.close(); });

DOM.sidebarDocumentsBtn.addEventListener('click', function () {
    closeSidebar();
    setTimeout(function () { RightPanel.open('documents'); }, 120);
});

// ============================================================
// PANEL VIEWPORT LOCK
// ============================================================
function lockPanelViewport() {
    const vp = DOM.panelViewport;
    if (!vp) return;
    if (vp.scrollLeft !== 0) vp.scrollLeft = 0;
    if (vp.scrollTop !== 0) vp.scrollTop = 0;
}
if (DOM.panelViewport) {
    DOM.panelViewport.addEventListener('scroll', lockPanelViewport, { passive: true });
}

// ============================================================
// PANEL SWIPE — finger-following physics
// ============================================================
(function setupPanelSwipe() {
    const el = DOM.rightPanel;
    const slider = DOM.panelSlider;
    if (!el || !slider) return;

    let sx = 0, sy = 0, dx = 0;
    let tracking = false, decided = false, horizontal = false;
    let panelDrag = false;   /* true while the whole panel follows the finger to close */
    let settleTimer = null;
    let _fillRaf = 0, _fillArgs = null;

    function basePercent(which) {
        return which === 'documents' ? '-50%' : '0%';
    }

    function clearSettle() {
        if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
    }

    function resetSlider() {
        clearSettle();
        slider.style.transition = '';
        slider.style.transform = '';
        void slider.offsetWidth;
        slider.style.transition = '';
        lockPanelViewport();
        resetTabFill();
    }

    function tabBtn(which) {
        return document.querySelector('.panel-tab[data-panel-tab="' + which + '"]');
    }

    function resetTabFill() {
        el.classList.remove('tabs-dragging');
        var notice = tabBtn('notice'), docs = tabBtn('documents');
        if (notice) notice.style.removeProperty('--swipe-p');
        if (docs) docs.style.removeProperty('--swipe-p');
        document.querySelectorAll('.panel-tab').forEach(function (btn) {
            var on = btn.getAttribute('data-panel-tab') === (RightPanel.current || 'notice');
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    function updateTabFill(cur, dragDx, limit) {
        if (!limit) return;

        /* Finger-following interpolation: the outgoing tab fades from
           active -> inactive while the incoming tab rises from
           inactive -> active on every touchmove frame. */
        var progress = Helpers.clamp(Math.abs(dragDx) / limit, 0, 1);
        var toward = null;
        if (cur === 'notice' && dragDx < 0) toward = 'documents';
        if (cur === 'documents' && dragDx > 0) toward = 'notice';

        var notice = tabBtn('notice'), docs = tabBtn('documents');
        if (!notice || !docs) return;

        if (!toward) {
            notice.style.setProperty('--swipe-p', cur === 'notice' ? '1' : '0');
            docs.style.setProperty('--swipe-p', cur === 'documents' ? '1' : '0');
            return;
        }

        var curP = 1 - progress;
        var nextP = progress;
        notice.style.setProperty('--swipe-p', (cur === 'notice' ? curP : nextP).toFixed(4));
        docs.style.setProperty('--swipe-p', (cur === 'documents' ? curP : nextP).toFixed(4));

        /* ARIA follows the visual state only at the midpoint; the
           colors themselves remain truly finger-following. */
        var visualNext = progress >= 0.5 ? toward : cur;
        document.querySelectorAll('.panel-tab').forEach(function (btn) {
            var on = btn.getAttribute('data-panel-tab') === visualNext;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    /* Close-by-swipe: the whole card follows the finger.
       Kept deliberately light so it stays at 60fps: one compositor-only transform per
       animation frame, width cached at touch start, no layout reads while moving. */
    let panelW = 360, dragDist = 0, dragRaf = 0;
    function applyPanelDrag() {
        dragRaf = 0;
        const tx = dragDist < 0 ? 0 : (dragDist > panelW ? panelW : dragDist);
        const pr = 1 - tx / panelW;
        el.style.transform = 'translateX(' + tx.toFixed(1) + 'px) scale(' + (0.96 + 0.04 * pr).toFixed(4) + ')';
        if (DOM.sidebarOverlay) DOM.sidebarOverlay.style.opacity = (0.85 * pr).toFixed(3);
    }
    function dragPanel(distance) {
        if (!panelDrag) {
            panelDrag = true;
            el.style.setProperty('transition', 'none', 'important');
            if (DOM.sidebarOverlay) {
                DOM.sidebarOverlay.style.transition = 'none';
                DOM.sidebarOverlay.style.visibility = 'visible';
            }
        }
        dragDist = distance;
        if (!dragRaf) dragRaf = requestAnimationFrame(applyPanelDrag);
    }
    function clearPanelDrag() {
        if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
        panelDrag = false;
        el.style.transition = '';
        el.style.transform = '';
        el.style.opacity = '';
        if (DOM.sidebarOverlay) {
            DOM.sidebarOverlay.style.transition = '';
            DOM.sidebarOverlay.style.opacity = '';
            DOM.sidebarOverlay.style.visibility = '';
        }
    }

    el.addEventListener('touchstart', function (e) {
        if (!RightPanel._isOpen || e.touches.length !== 1) { tracking = false; return; }
        if (e.target.closest('input, textarea, .doc-menu, .doc-menu-btn, .doc-filter, .doc-search-wrap, .doc-toolbar-scroll, .panel-tab')) {
            tracking = false;
            return;
        }
        clearSettle();
        panelW = el.offsetWidth || 360;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        dx = 0;
        tracking = true;
        decided = false;
        horizontal = false;
        window.__swT0 = Date.now();
    }, { passive: true });

    el.addEventListener('touchmove', function (e) {
        if (!tracking) return;
        const t = e.touches[0];
        dx = t.clientX - sx;
        const dy = t.clientY - sy;

        if (!decided) {
            if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
            decided = true;
            horizontal = Math.abs(dx) > Math.abs(dy) * 0.85;
            if (horizontal) slider.style.transition = 'none';
        }
        if (!horizontal) return;

        e.preventDefault();

        const cur = RightPanel.current || 'notice';

        /* Notices pane + swipe right: the whole panel travels with the finger and can be closed */
        if (cur === 'notice' && dx > 0) {
            if (!panelDrag) slider.style.transform = 'translateX(calc(' + basePercent(cur) + ' + 0px))';
            dragPanel(dx);
            return;
        }
        if (panelDrag) clearPanelDrag();

        let d = dx * 1.35;
        if (cur === 'documents' && d < 0) d *= 0.3;   /* gentle rubber-band at the last pane */
        const limit = panelW;
        d = Helpers.clamp(d, -limit, limit);

        slider.style.transform = 'translateX(calc(' + basePercent(cur) + ' + ' + d.toFixed(1) + 'px))';
        /* tab fill updates once per frame; the heavy finger-trail glow is skipped here for smoothness */
        _fillArgs = [cur, dx, limit];
        if (!_fillRaf) _fillRaf = requestAnimationFrame(function () { _fillRaf = 0; if (_fillArgs) updateTabFill(_fillArgs[0], _fillArgs[1], _fillArgs[2]); });
    }, { passive: false });

    function finishDrag() {
        if (_fillRaf) { cancelAnimationFrame(_fillRaf); _fillRaf = 0; }
        tracking = false;
        decided = false;
        horizontal = false;
        dx = 0;
        DragTrail.hide();
    }

    el.addEventListener('touchend', function () {
        if (!tracking) return;
        const wasHorizontal = horizontal;
        const rawDx = dx;
        let totalDx = dx;
        if (Math.abs(totalDx) > 6 && (Date.now() - (window.__swT0 || 0)) < 350) totalDx *= 3; /* quick flick */
        finishDrag();

        if (panelDrag) {
            const flick = (Date.now() - (window.__swT0 || 0)) < 300 && rawDx > 30;
            const shouldClose = rawDx > panelW * 0.28 || flick;
            if (shouldClose) {
                if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
                panelDrag = false;
                el.style.transition = '';                 /* restore the CSS slide transition */
                if (DOM.sidebarOverlay) DOM.sidebarOverlay.style.transition = '';
                void el.offsetWidth;                      /* commit dragged position as start point */
                el.style.transform = '';                  /* ...then slide out from where the finger left it */
                el.style.opacity = '';
                if (DOM.sidebarOverlay) { DOM.sidebarOverlay.style.opacity = ''; DOM.sidebarOverlay.style.visibility = ''; }
                RightPanel.close();
                clearSettle();
                settleTimer = setTimeout(resetSlider, 480);
                return;
            }
            clearPanelDrag();
            resetSlider();
            return;
        }

        if (!wasHorizontal) return;

        const cur = RightPanel.current || 'notice';
        let target = null;

        if (totalDx < 0 && Math.abs(totalDx) >= CONFIG.PANEL_SWIPE_THRESHOLD && cur === 'notice') {
            target = 'documents';
        } else if (totalDx > 0 && totalDx >= CONFIG.PANEL_SWIPE_THRESHOLD && cur === 'documents') {
            target = 'notice';
        }

        if (target && target !== cur) {
            slider.style.transition = '';
            slider.style.transform = '';
            RightPanel.setTab(target, true);
            resetTabFill();
            lockPanelViewport();
            clearSettle();
            settleTimer = setTimeout(function () {
                slider.style.transition = '';
                slider.style.transform = '';
                lockPanelViewport();
                settleTimer = null;
            }, 500);
        } else {
            resetSlider();
        }
    }, { passive: true });

    el.addEventListener('touchcancel', function () {
        if (panelDrag) clearPanelDrag();
        if (!tracking) return;
        finishDrag();
        resetSlider();
    }, { passive: true });
})();

// ===== NOTICE MANAGER =====
const NoticeManager = {
    getReadIds: function () {
        try {
            const data = localStorage.getItem(CONFIG.NOTICE_READ_IDS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) { return []; }
    },
    saveReadIds: function (ids) { localStorage.setItem(CONFIG.NOTICE_READ_IDS_KEY, JSON.stringify(ids)); },
    getUnreadIds: function () {
        const readIds = this.getReadIds();
        const notices = State.notices || [];
        return notices.filter(function (n) { return !readIds.includes(String(n.id)); })
            .map(function (n) { return String(n.id); });
    },
    getUnreadCount: function () { return this.getUnreadIds().length; },
    /* The header badge is shown once per notice: ids announced in an earlier visit are remembered
       in localStorage and stay hidden; ids announced in this visit keep showing until it ends. */
    sessionBadgeIds: new Set(),
    getSeenIds: function () {
        try {
            const data = localStorage.getItem(CONFIG.NOTICE_BADGE_SEEN_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) { return []; }
    },
    getBadgeIds: function () {
        const readIds = this.getReadIds();
        const seen = this.getSeenIds();
        const fresh = [];
        (State.notices || []).forEach((n) => {
            const id = String(n.id);
            if (!readIds.includes(id) && !seen.includes(id) && !this.sessionBadgeIds.has(id)) fresh.push(id);
        });
        if (fresh.length) {
            fresh.forEach((id) => this.sessionBadgeIds.add(id));
            try { localStorage.setItem(CONFIG.NOTICE_BADGE_SEEN_KEY, JSON.stringify(seen.concat(fresh))); } catch (e) { /* storage unavailable */ }
        }
        return Array.from(this.sessionBadgeIds).filter((id) => !readIds.includes(id));
    },
    markAllAsRead: function () {
        const ids = (State.notices || []).map(function (n) { return String(n.id); });
        this.saveReadIds(ids);
        this.updateBadge();
        document.querySelectorAll('.update-card.notice-unread').forEach(function (el) {
            el.classList.remove('notice-unread');
        });
    },
    markNoticeAsRead: function (noticeId) {
        const id = String(noticeId);
        const readIds = this.getReadIds();
        if (!readIds.includes(id)) {
            readIds.push(id);
            this.saveReadIds(readIds);
            this.updateBadge();
            const card = document.querySelector('.update-card[data-notice-id="' + id + '"]');
            if (card) card.classList.remove('notice-unread');
        }
    },
    updateBadge: function () {
        const badge = DOM.noticeBadge;
        const tabBadge = DOM.noticeTabBadge;
        const count = this.getUnreadCount();
        const badgeCount = this.getBadgeIds().length;
        if (badge) {
            if (badgeCount > 0) {
                const label = badgeCount > 99 ? '99+' : String(badgeCount);
                const changed = badge.textContent !== label || badge.classList.contains('hidden-badge');
                badge.textContent = label;
                badge.classList.remove('hidden-badge');
                if (changed) {
                    badge.classList.remove('pop');
                    void badge.offsetWidth;
                    badge.classList.add('pop');
                    setTimeout(function () { badge.classList.remove('pop'); }, 600);
                }
            } else {
                badge.classList.add('hidden-badge');
            }
        }
        if (tabBadge) {
            if (count > 0) {
                tabBadge.textContent = count > 99 ? '99+' : count;
                tabBadge.classList.remove('hidden-badge');
            } else {
                tabBadge.classList.add('hidden-badge');
            }
        }
    }
};

function updateDocTabBadge() {
    const tabBadge = DOM.docTabBadge;
    if (!tabBadge) return;
    const count = (State.documents || []).length;
    if (count > 0) {
        tabBadge.textContent = count > 99 ? '99+' : count;
        tabBadge.classList.remove('hidden-badge');
    } else {
        tabBadge.classList.add('hidden-badge');
    }
}

// ===== SUPABASE DATA =====
async function fetchSchoolInfo() {
    try {
        const { data, error } = await window.db.from('school_info').select('*').eq('id', 1).maybeSingle();
        if (!error && data) {
            State.schoolInfo = data;
            SchoolInfo.set(data);
        } else { SchoolInfo.fail(); }
    } catch (e) { console.warn('school_info fetch failed', e); SchoolInfo.fail(); }
}

async function fetchNotices() {
    try {
        const { data, error } = await window.db.from('notices').select('*').order('date', { ascending: false });
        if (error) throw error;
        State.notices = (data || []).slice().sort(function (a, b) {
            const d = (Helpers.parseTs(b.date) || 0) - (Helpers.parseTs(a.date) || 0);
            return d || ((Helpers.parseTs(b.created_at) || 0) - (Helpers.parseTs(a.created_at) || 0));
        });
        renderNotices(State.notices);
        NoticeManager.updateBadge();
    } catch (e) {
        console.warn('Notices fetch error:', e);
        DOM.noticeContainer.innerHTML =
            '<div class="doc-empty"><span class="doc-empty-icon"><i class="ri-inbox-line" aria-hidden="true"></i></span><h4>Could not load notices</h4><p>Please check your connection and try again.</p></div>';
    }
}

function renderNotices(notices) {
    const container = DOM.noticeContainer;
    if (!notices || notices.length === 0) {
        container.innerHTML =
            '<div class="doc-empty"><span class="doc-empty-icon"><i class="ri-inbox-line" aria-hidden="true"></i></span><h4>No notices available</h4><p>Please check back later.</p></div>';
        return;
    }
    const readIds = NoticeManager.getReadIds();
    const allowedLabels = ['urgent', 'event', 'announcement', 'achievement', 'exam', 'holiday'];
    const labelMap = {
        urgent: '<i class="ri-alarm-warning-fill" aria-hidden="true"></i> URGENT',
        event: '<i class="ri-calendar-event-fill" aria-hidden="true"></i> EVENT',
        announcement: '<i class="ri-megaphone-fill" aria-hidden="true"></i> ANNOUNCEMENT',
        achievement: '<i class="ri-trophy-fill" aria-hidden="true"></i> ACHIEVEMENT',
        exam: '<i class="ri-edit-box-fill" aria-hidden="true"></i> EXAM',
        holiday: '<i class="ri-sun-fill" aria-hidden="true"></i> HOLIDAY'
    };
    let html = '';
    for (let i = 0; i < notices.length; i++) {
        const n = notices[i];
        const id = String(n.id);
        const isUnread = !readIds.includes(id);
        const rawLabel = String(n.label || '').toLowerCase().trim();
        const safeLabel = allowedLabels.indexOf(rawLabel) !== -1 ? rawLabel : 'announcement';
        const labelText = labelMap[safeLabel] || safeLabel.toUpperCase();
        html += '<div class="update-card ' + (isUnread ? 'notice-unread' : '') +
            '" data-notice-id="' + Helpers.sanitize(id) +
            '" style="animation-delay:' + Math.min(i * 50, 350) + 'ms">';
        html += '<span class="update-label ' + safeLabel + '">' + labelText + '</span>';
        html += '<h3>' + Helpers.sanitize(n.title) + '</h3>';
        html += '<p>' + Helpers.sanitize(n.description) + '</p>';
        const ago = Helpers.noticeAgo(n);
        const showAgo = /ago$|^just now$|^yesterday$/i.test(String(ago || '').trim());
        html += '<div class="update-date"><i class="ri-calendar-line" aria-hidden="true"></i> ' + Helpers.formatDate(n.date) + (showAgo ? ' • ' + ago : '') + '</div>';
        html += '</div>';
    }
    container.innerHTML = html;
    container.querySelectorAll('.update-card').forEach(function (card) {
        card.addEventListener('click', function () {
            const id = this.getAttribute('data-notice-id');
            if (id) NoticeManager.markNoticeAsRead(id);
        });
    });
}

// ===== GALLERY: data, grid, featured, filters =====
// Existing query is unchanged (gallery table, ordered by `order`). Optional columns
// (title/caption/category/date/thumbnail) are used only when a record actually has them.
const BATCH_SIZE = Infinity; /* show every photo at once - no paging */
const GX = { all: [], list: [], page: 0, q: '', cat: 'all', status: 'loading', req: 0 };
const gxEl = function (id) { return document.getElementById(id); };
const gxEsc = function (t) { return Helpers.sanitize(t == null ? '' : String(t)); };
const gxReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const GX_SUGGESTIONS = [['radha krishna', '🦚'], ['teachers', '👩‍🏫'], ['picnic', '🧺'], ['kabaddi', '🤼'], ['farewell', '👋'], ['musical chair', '🪑']];
const GX_DEFAULT_SEARCHES = GX_SUGGESTIONS.map(function (x) { return x[0]; });
const GX_RECENT_KEY = 'psbs_gx_recent';
function gxRecentGet() { try { const a = JSON.parse(localStorage.getItem(GX_RECENT_KEY) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(0, 5) : []; } catch (e) { return []; } }
function gxRecentAdd(q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return;
    const a = gxRecentGet().filter(function (x) { return x !== q; }); a.unshift(q);
    try { localStorage.setItem(GX_RECENT_KEY, JSON.stringify(a.slice(0, 5))); } catch (e) { }
}
function gxRecentClear() { try { localStorage.removeItem(GX_RECENT_KEY); } catch (e) { } }
function gxMark(text, toks) {
    text = String(text == null ? '' : text);
    if (!toks || !toks.length) return Helpers.sanitize(text);
    const re = new RegExp('(' + toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return text.split(re).map(function (part, i) { return i % 2 ? '<mark class="sx-mark">' + Helpers.sanitize(part) + '</mark>' : Helpers.sanitize(part); }).join('');
}
const gxPretty = function (t) { return String(t).replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); };
const gxTok = function (q) { return String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); };
const gxHit = function (it, toks) { return toks.every(function (t) { return it.hay.indexOf(t) > -1; }); };

function gxNorm(r) {
    const s = function (ks) { for (let i = 0; i < ks.length; i++) { const v = r[ks[i]]; if (typeof v === 'string' && v.trim()) return v.trim(); } return ''; };
    let date = s(['event_date', 'date', 'taken_at']);
    if (date && !isNaN(Date.parse(date))) date = new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const it = { id: r.id != null ? String(r.id) : '', src: r.image_url, thumb: s(['thumbnail_url', 'thumb_url', 'thumbnail']), title: s(['title', 'name']), caption: s(['caption', 'description']), cat: s(['category', 'event', 'event_name']), date: date };
    it.hay = (it.title + ' ' + it.caption + ' ' + it.cat).toLowerCase();
    return it;
}

async function fetchGallery() {
    const t = ++GX.req;
    if (!GX.all.length) { GX.status = 'loading'; renderGalleryPage(0); }
    try {
        const { data, error } = await window.db.from('gallery').select('*').order('order', { ascending: true });
        if (t !== GX.req) return; // a newer request owns the UI
        if (error) throw error;
        GX.all = (data || []).filter(function (r) { return r && r.image_url; }).map(gxNorm);
        GX.status = 'ready';
    } catch (e) {
        if (t !== GX.req) return;
        console.warn('Gallery fetch error:', e);
        if (!GX.all.length) GX.status = 'error';
    }
    gxTools();
    gxApply(true);
    GXV.sync();
}

function totalPages() { return Math.max(1, Math.ceil(GX.list.length / BATCH_SIZE)); }

function gxApply(keepPage) {
    const q = GX.q.trim().toLowerCase();
    const toks = gxTok(q);
    GX.list = GX.all.filter(function (it) { return (GX.cat === 'all' || it.cat === GX.cat) && (!toks.length || gxHit(it, toks)); });
    State.galleryImages = GX.list.map(function (it) { return it.src; });
    const c = gxEl('gxCount'), n = GX.all.length, m = GX.list.length;
    if (c) c.textContent = (GX.status !== 'ready' || !n) ? '' : (m === n ? n + (n === 1 ? ' photograph' : ' photographs') : m + ' of ' + n + ' photographs');
    gxSyncQuick();
    gxFeatured();
    renderGalleryPage(keepPage ? GX.page : 0);
}

function gxSyncQuick() {
    const q = GX.q.trim().toLowerCase();
    document.querySelectorAll('#gxQuick [data-q]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!q && b.dataset.q === q)); });
    const a = gxEl('gxActive'); if (!a) return;
    if (!q) { a.hidden = true; a.innerHTML = ''; return; }
    a.hidden = false;
    a.innerHTML = '<span>Showing photos for “' + gxEsc(GX.q.trim()) + '”</span><button type="button" class="gx-clear" data-act="clear"><i class="ri-close-line" aria-hidden="true"></i> Clear</button>';
}

function gxTools() {
    const wrap = gxEl('gxTools'); if (!wrap) return;
    const cats = []; GX.all.forEach(function (i) { if (i.cat && cats.indexOf(i.cat) < 0) cats.push(i.cat); });
    const text = GX.all.some(function (i) { return i.hay.trim(); });
    const ch = gxEl('gxChips');
    if (GX.cat !== 'all' && cats.indexOf(GX.cat) < 0) GX.cat = 'all';
    if (ch) {
        ch.hidden = cats.length < 2;
        ch.innerHTML = cats.length < 2 ? '' : ['all'].concat(cats).map(function (c) {
            return '<button type="button" class="gx-chip" data-cat="' + gxEsc(c) + '" aria-pressed="' + (c === GX.cat) + '">' + (c === 'all' ? 'All memories' : gxEsc(c)) + '</button>';
        }).join('');
    }
    wrap.hidden = false;
}

function gxFeatured() {
    const f = gxEl('gxFeatured'); if (!f) return;
    if (GX.status !== 'ready' || !GX.all.length || GX.q || GX.cat !== 'all') { f.hidden = true; f.innerHTML = ''; return; }
    let i = GX.all.findIndex(function (it) { return it.title || it.caption; }); if (i < 0) i = 0;
    const it = GX.all[i], meta = [it.cat, it.date].filter(Boolean).join(' • ');
    f.innerHTML = '<button type="button" class="gx-feat-img is-load" data-i="' + i + '" aria-label="Explore featured memory"><img src="' + gxEsc(it.thumb || it.src) + '" alt="' + gxEsc(it.title || it.caption || 'Featured school photo') + '" decoding="async"></button>' +
        '<div class="gx-feat-txt"><span class="gx-kicker">Featured memory</span><h2>' + gxEsc(it.title || 'A moment worth remembering') + '</h2>' +
        (meta ? '<span class="gx-meta">' + gxEsc(meta) + '</span>' : '') + (it.caption ? '<p>' + gxEsc(it.caption) + '</p>' : '') +
        '<button type="button" class="gx-btn" data-i="' + i + '">Explore Memory <i class="ri-arrow-right-line" aria-hidden="true"></i></button></div>';
    f.hidden = false;
}

function gxState(icon, title, text, act, label) {
    return '<div class="gx-state"><i class="' + icon + '" aria-hidden="true"></i><h3>' + title + '</h3><p>' + text + '</p>' +
        (act ? '<button type="button" class="gx-btn" data-act="' + act + '">' + label + '</button>' : '') + '</div>';
}

function renderGalleryPage(page) {
    const grid = DOM.galleryGrid; if (!grid) return;
    const pager = grid.parentNode.querySelector('.gx-pager'), l = GX.list, tp = totalPages();
    page = Math.min(Math.max(0, page), tp - 1);
    GX.page = State.galleryCurrentPage = page;
    grid.setAttribute('aria-busy', GX.status === 'loading' ? 'true' : 'false');
    if (pager) pager.hidden = true;
    if (GX.status === 'loading') { grid.innerHTML = '<div class="gx-card is-skel" aria-hidden="true"></div>'.repeat(6); return; }
    if (GX.status === 'error') { grid.innerHTML = gxState('ri-wifi-off-line', 'Couldn’t load the gallery', 'Check your connection, then try again.', 'retry', 'Try again'); return; }
    if (!l.length) {
        grid.innerHTML = GX.all.length
            ? gxState('ri-search-line', 'No matching memories found', 'Try a different search or category.', 'clear', 'Clear filters')
            : gxState('ri-image-add-line', 'Memories are on their way', 'New photographs will appear here as soon as they are added.');
        return;
    }
    const s = 0, e = l.length; let h = '';
    for (let i = s; i < e; i++) {
        const it = l[i], sub = [it.cat, it.date].filter(Boolean).join(' • ');
        h += '<button type="button" class="gx-card is-load" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + ' of ' + l.length + (it.title ? ': ' + gxEsc(it.title) : '') + '">' +
            '<img src="' + gxEsc(it.thumb || it.src) + '" alt="' + gxEsc(it.title || it.caption || 'School photo ' + (i + 1)) + '" decoding="async" ' + (i - s < 4 ? 'fetchpriority="high"' : 'loading="lazy"') + '>' +
            ((it.title || sub) ? '<span class="gx-cap">' + gxEsc(it.title) + (sub ? '<small>' + gxEsc(sub) + '</small>' : '') + '</span>' : '') +
            '</button>';
    }
    grid.innerHTML = h;
    if (pager) pager.hidden = tp < 2;
    if (DOM.galleryPrev) DOM.galleryPrev.disabled = page === 0;
    if (DOM.galleryNext) DOM.galleryNext.disabled = page >= tp - 1;
    if (DOM.galleryPageIndicator) DOM.galleryPageIndicator.textContent = (page + 1) + ' / ' + tp;
}

(function gxWire() {
    const root = gxEl('gallery'); if (!root) return;
    document.documentElement.classList.add('js-rv');
    // Image load/error don't bubble: capture them once for grid + featured.
    const imgState = function (e) {
        const c = e.target && e.target.closest && e.target.closest('.gx-card,.gx-feat-img');
        if (!c || e.target.tagName !== 'IMG') return;
        c.classList.remove('is-load'); if (e.type === 'error') c.classList.add('is-err');
    };
    root.addEventListener('load', imgState, true);
    root.addEventListener('error', imgState, true);
    root.addEventListener('click', function (e) {
        const a = e.target.closest('[data-act]');
        if (a) { if (a.dataset.act === 'retry') fetchGallery(); else gxClear(); return; }
        const os = e.target.closest('[data-open-search]');
        if (os) { openSearch(); return; }
        const qb = e.target.closest('[data-q]');
        if (qb) { const v = qb.dataset.q; GX.q = GX.q.trim().toLowerCase() === v ? '' : v; GX.cat = 'all'; gxApply(false); return; }
        const chip = e.target.closest('.gx-chip');
        if (chip) { GX.cat = chip.dataset.cat; root.querySelectorAll('.gx-chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b === chip)); }); gxApply(false); return; }
        const c = e.target.closest('[data-i]');
        if (c && !c.classList.contains('is-skel')) GXV.open(+c.dataset.i, c);
    });
    function gxClear() {
        GX.q = ''; GX.cat = 'all';
        root.querySelectorAll('.gx-chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')); });
        gxApply(false);
    }
    const toGrid = function () { const g = DOM.galleryGrid; if (g) g.scrollIntoView({ block: 'start' }); };
    if (DOM.galleryPrev) DOM.galleryPrev.addEventListener('click', function () { if (GX.page > 0) { renderGalleryPage(GX.page - 1); toGrid(); } });
    if (DOM.galleryNext) DOM.galleryNext.addEventListener('click', function () { if (GX.page < totalPages() - 1) { renderGalleryPage(GX.page + 1); toGrid(); } });
    const back = gxEl('gxBack');
    if (back) back.addEventListener('click', function () { const t = gxEl('gxTitle'); if (t) t.scrollIntoView({ behavior: gxReduce.matches ? 'auto' : 'smooth', block: 'start' }); });
    const rv = document.querySelectorAll('.gx-rv');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .15 });
        rv.forEach(function (n, i) { n.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(n); });
    } else rv.forEach(function (n) { n.classList.add('in'); });
})();

// ===== GALLERY: cinematic viewer =====
const GXV = (function () {
    const $v = gxEl('gxViewer');
    if (!$v) return { open: function () { }, sync: function () { }, isOpen: function () { return false; } };
    const stage = gxEl('gxvStage'), track = gxEl('gxvTrack'), pos = gxEl('gxvPos'), info = gxEl('gxvInfo'), strip = gxEl('gxvStrip'), live = gxEl('gxvLive');
    const bar = gxEl('gxvBar'), backdrop = gxEl('gxvBackdrop');
    const bIn = gxEl('gxvIn') || document.createElement('button'), bOut = gxEl('gxvOut') || document.createElement('button'), bChip = gxEl('gxvZoomChip'), bFull = gxEl('gxvFull'), bClose = gxEl('gxvClose');
    const bFav = gxEl('gxvFav'), bMore = gxEl('gxvMore'), menu = gxEl('gxvMenu');
    const det = gxEl('gxvDetails'), detBody = gxEl('gxvDBody'), detGrab = gxEl('gxvDGrab'), bDetClose = gxEl('gxvDClose');
    const MAX = 6, STEPS = [1, 2, 3, 4, 6], FAV_KEY = CONFIG.GALLERY_FAV_KEY || 'psbs_gallery_favorites';
    const L = function () { return GX.list; }, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
    const canInert = 'inert' in HTMLElement.prototype;
    const setInert = function (el, on) { if (canInert) el.inert = !!on; };

    // ---- the one authoritative viewer state ----
    const S = {
        idx: 0, open: false, closing: false, opener: null, scrollY: 0, pushed: false,
        z: { s: 1, x: 0, y: 0 },          // zoom / pan
        g: null,                          // active gesture (pend | swipe | pan | pinch | dismiss | none)
        controls: true,                   // toolbar + caption + strip visible
        popup: null,                      // null | 'menu' | 'details' — only one at a time
        favs: new Set(),                  // stable keys of favorited photos
        swallow: false,                   // pointer sequence consumed by "tap outside popup"
        lite: false                       // adaptive: lighter blur on low-powered devices
    };
    const ptrs = new Map(), slides = [];
    let settleFn = null, tm = null, ignorePop = false, hideTm = 0, settleTm = 0, tapTm = 0, popTm = 0;
    let lastTap = 0, lastTapX = 0, lastTapY = 0, lastToggle = 0, raf = 0, job = null, sheet = null, sheetRaf = 0;
    let stripList = null, stripLen = -1, stripOn = null;
    let playing = false, playTm = 0;
    const SHOW_MS = 4500, bPlay = gxEl('gxvPlay'), prog = gxEl('gxvProg');
    let wTarget = 1, wRaf = 0, wLast = 1;
    const ready = new Set(), inflight = new Map(), blobs = new Map(), blobPending = new Map(), sizes = new Map(), sizePending = new Map();
    const cur = function () { return L()[S.idx]; };
    const mqSheet = window.matchMedia('(max-width:699.98px)');

    // ---- one rAF slot for continuous gesture rendering ----
    function frame(fn) { job = fn; if (!raf) raf = requestAnimationFrame(function () { raf = 0; const f = job; job = null; if (f) f(); }); }
    function flush() { if (raf) { cancelAnimationFrame(raf); raf = 0; } const f = job; job = null; if (f) f(); }
    function dropFrame() { if (raf) { cancelAnimationFrame(raf); raf = 0; } job = null; }

    // ================= favorites =================
    (function loadFavs() { try { const a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); if (Array.isArray(a)) a.forEach(function (k) { S.favs.add(String(k)); }); } catch (e) { } })();
    function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(S.favs))); } catch (e) { } }
    const favKey = function (it) { return it.id ? 'id:' + it.id : 'src:' + it.src; };
    function favUI(beat) {
        const it = cur(), on = !!it && S.favs.has(favKey(it));
        bFav.classList.toggle('is-fav', on);
        bFav.setAttribute('aria-pressed', String(on));
        bFav.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
        bFav.firstElementChild.className = on ? 'ri-heart-fill' : 'ri-heart-line';
        if (beat && on && !gxReduce.matches) { bFav.classList.remove('beat'); void bFav.offsetWidth; bFav.classList.add('beat'); }
    }
    function toggleFav() {
        const it = cur(); if (!it) return;
        const k = favKey(it), on = !S.favs.has(k);
        if (on) S.favs.add(k); else S.favs.delete(k);
        saveFavs(); favUI(true);
        live.textContent = on ? 'Added to favorites' : 'Removed from favorites';
        if (Helpers.vibrate) Helpers.vibrate(10);
    }
    bFav.addEventListener('animationend', function () { bFav.classList.remove('beat'); }, true);
    window.addEventListener('storage', function (e) {
        if (e.key !== FAV_KEY) return;
        S.favs.clear(); try { JSON.parse(e.newValue || '[]').forEach(function (k) { S.favs.add(String(k)); }); } catch (x) { }
        if (S.open) favUI(false);
    });

    // ================= image loading (deduped) =================
    function whenReady(src) {
        if (ready.has(src)) return Promise.resolve(true);
        let p = inflight.get(src); if (p) return p;
        p = new Promise(function (res) {
            const im = new Image(); im.decoding = 'async';
            im.onload = function () { ready.add(src); inflight.delete(src); res(true); };
            im.onerror = function () { inflight.delete(src); res(false); };
            im.src = src;
        });
        inflight.set(src, p); return p;
    }
    function mkSlide() {
        const e = document.createElement('div'); e.className = 'gxv-slide is-empty';
        e.innerHTML = '<div class="gxv-spin"></div><img alt="" draggable="false" decoding="async"><div class="gxv-fb" hidden><i class="ri-image-2-line" aria-hidden="true"></i><p>This photo could not be loaded.</p><button type="button">Try again</button></div>';
        const s = { el: e, img: e.querySelector('img'), fb: e.querySelector('.gxv-fb'), tok: 0, src: '', cur: '', full: false, fullLoaded: false, thumbFirst: false, to: 0 };
        s.img.addEventListener('load', function () {
            clearTimeout(s.to); e.classList.remove('is-load'); s.fb.hidden = true;
            s.fullLoaded = !!s.src && s.cur === s.src;
            if (s.fullLoaded && s === slides[1] && S.popup === 'details') renderDetails();
        });
        s.img.addEventListener('error', function () {
            if (s.thumbFirst && !s.full) { s.full = true; s.cur = s.src; s.img.src = s.src; return; }
            clearTimeout(s.to); e.classList.remove('is-load'); s.fb.hidden = false;
        });
        s.fb.querySelector('button').addEventListener('click', function () { ready.delete(s.src); load(s, L()[S.idx + slides.indexOf(s) - 1]); });
        return s;
    }
    function load(s, it) {
        const tok = ++s.tok; clearTimeout(s.to); s.src = it ? it.src : ''; s.full = false; s.fullLoaded = false; s.thumbFirst = false;
        s.fb.hidden = true; s.img.style.transform = ''; s.el.classList.toggle('is-empty', !it);
        if (!it) { s.cur = ''; s.el.classList.remove('is-load'); s.img.removeAttribute('src'); return; }
        s.el.classList.add('is-load'); s.img.alt = it.title || it.caption || 'School photo';
        const first = (it.thumb && !ready.has(it.src)) ? it.thumb : it.src;
        s.thumbFirst = first !== it.src; s.cur = first; s.img.src = first;
        if (s.thumbFirst) whenReady(it.src).then(function (ok) { if (ok && tok === s.tok) { s.full = true; s.cur = it.src; s.img.src = it.src; } });
        s.to = setTimeout(function () { if (tok === s.tok && s.el.classList.contains('is-load')) { s.el.classList.remove('is-load'); s.fb.hidden = false; } }, 25000);
    }
    for (let k = 0; k < 3; k++) { const s = mkSlide(); slides.push(s); track.appendChild(s.el); }
    const fill = function () { const l = L(); for (let k = 0; k < 3; k++) load(slides[k], l[S.idx + k - 1]); preloadFar(); };
    function preloadFar() { // warm the next photos beyond the three live slides, once each
        const l = L(); [S.idx + 2, S.idx - 2].forEach(function (i) { if (l[i]) whenReady(l[i].src); });
    }

    // ================= thumbnails (built once, only the active mark moves) =================
    function buildStrip() {
        const l = L(); if (stripList === l && stripLen === l.length) return;
        stripList = l; stripLen = l.length; stripOn = null; let h = '';
        for (let i = 0; i < l.length; i++) h += '<button type="button" tabindex="-1" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + '"><img src="' + gxEsc(l[i].thumb || l[i].src) + '" alt="" loading="lazy" decoding="async"></button>';
        strip.innerHTML = h;
    }
    function markStrip(smooth) {
        if (stripOn) { stripOn.classList.remove('on'); stripOn.removeAttribute('aria-current'); stripOn.tabIndex = -1; }
        stripOn = strip.children[S.idx] || null;
        if (stripOn) { stripOn.classList.add('on'); stripOn.setAttribute('aria-current', 'true'); stripOn.tabIndex = 0; }
        centerStrip(smooth);
    }
    function centerStrip(smooth) {
        if (!stripOn || !strip.clientWidth) return;
        const left = stripOn.offsetLeft - (strip.clientWidth - stripOn.offsetWidth) / 2;
        strip.scrollTo({ left: left, behavior: smooth && !gxReduce.matches ? 'smooth' : 'auto' });
    }

    function ui(smooth) {
        const l = L(), it = l[S.idx]; if (!it) return;
        if (playing) schedule();
        pos.textContent = (S.idx + 1) + ' / ' + l.length; pos.setAttribute('aria-label', 'Photo ' + (S.idx + 1) + ' of ' + l.length);
        const meta = [it.cat, it.date].filter(Boolean).join(' • ');
        info.hidden = !(it.title || it.caption || meta);
        info.innerHTML = (it.title ? '<h2>' + gxEsc(it.title) + '</h2>' : '') + (meta ? '<p class="m">' + gxEsc(meta) + '</p>' : '') + (it.caption ? '<p>' + gxEsc(it.caption) + '</p>' : '');
        live.textContent = 'Photo ' + (S.idx + 1) + ' of ' + l.length + (it.title ? ': ' + it.title : '');
        favUI(false); buildStrip(); markStrip(!!smooth); zoomUI();
        if (S.popup === 'details') renderDetails();
    }

    // ================= zoom =================
    // Zoom rules: buttons / keys jump between fixed steps (Fit, 2x, 3x, 4x, 6x); double-tap toggles Fit <-> 2.5x at the tapped point;
    // pinch and wheel are free but snap back to Fit if released near it; the centre chip shows the level and returns to Fit.
    // While zoomed the caption and thumbnails are hidden; let the photo use their space too, so no blank band is left under it.
    let bandTm = 0;
    function bandFill(on) {
        if (on === !!S.band) return; S.band = on;
        const vr = $v.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        stage.style.transition = 'margin-bottom .32s cubic-bezier(.25,.8,.3,1)';
        stage.style.marginBottom = on ? (-Math.max(0, Math.round(vr.bottom - sr.bottom))) + 'px' : '';
        clearTimeout(bandTm);
        bandTm = setTimeout(function () { stage.style.transition = ''; if (S.open && S.z.s > 1) { clampZ(); applyZ(true); } }, 360);
    }
    function zoomUI() {
        const z = S.z.s, pct = z <= 1.001 ? 'Fit' : (Math.round(z * 10) / 10) + '\u00d7';
        bIn.disabled = z >= MAX - .001; bOut.disabled = z <= 1.001;
        if (bChip) { bChip.textContent = pct; bChip.setAttribute('aria-label', z <= 1.001 ? 'Fit to screen' : 'Zoom ' + pct + ', tap to fit'); bChip.classList.toggle('on', z > 1.001); }
        stage.classList.toggle('zoomed', z > 1); $v.classList.toggle('is-zoomed', z > 1); bandFill(z > 1.001);
    }
    function stepZoom(dir) {
        const z = S.z.s; let t = z;
        if (dir > 0) { for (let i = 0; i < STEPS.length; i++) if (STEPS[i] > z + .05) { t = STEPS[i]; break; } if (t === z) t = MAX; }
        else { for (let i = STEPS.length - 1; i >= 0; i--) if (STEPS[i] < z - .05) { t = STEPS[i]; break; } if (t === z) t = 1; }
        const c = center(); zoomAt(t, c[0], c[1], true);
    }
    function applyZ(anim) {
        const im = slides[1].img, z = S.z;
        im.style.setProperty('transition', anim && !gxReduce.matches ? 'transform .42s cubic-bezier(.22,1,.36,1)' : 'none', 'important');
        im.style.transform = (z.s === 1 && !z.x && !z.y) ? '' : 'translate3d(' + z.x + 'px,' + z.y + 'px,0) scale(' + z.s + ')';
        zoomUI();
    }
    // Pan rules: the photo can never be dragged off the screen. Limits come from the picture that is actually visible
    // (the <img> frame is larger than a letter-boxed photo). While a finger is down the edge gives a little (soft); on release it springs back.
    function clampZ(soft) {
        const im = slides[1].img, r = stage.getBoundingClientRect(), z = S.z;
        const bw = im.clientWidth || r.width, bh = im.clientHeight || r.height, nw = im.naturalWidth || bw, nh = im.naturalHeight || bh;
        const f = Math.min(bw / nw, bh / nh), dw = nw * f, dh = nh * f;
        const mx = Math.max(0, (dw * z.s - r.width) / 2), my = Math.max(0, (dh * z.s - r.height) / 2);
        const fit = function (v, m) { const c = clamp(v, -m, m), over = v - c; return soft ? c + Math.sign(over) * Math.min(56, Math.abs(over) * .22) : c; };
        z.x = fit(z.x, mx); z.y = fit(z.y, my);
    }
    function zoomAt(s2, cx, cy, anim) {
        const z = S.z; s2 = clamp(s2, 1, MAX);
        const r = stage.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2), k = s2 / z.s;
        z.x = px - (px - z.x) * k; z.y = py - (py - z.y) * k; z.s = s2;
        if (s2 === 1) { z.x = 0; z.y = 0; }
        clampZ(); applyZ(anim);
    }
    const center = function () { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    function resetZoom(anim) { S.z = { s: 1, x: 0, y: 0 }; applyZ(anim); }
    function toggleZoom(x, y) { lastToggle = performance.now(); if (S.z.s > 1) resetZoom(true); else zoomAt(2.5, x, y, true); }
    function settleZoom() { const z = S.z; if (z.s < 1.12) { z.s = 1; z.x = z.y = 0; } clampZ(); applyZ(true); }

    // ================= navigation =================
    function settle() { if (settleFn) { const f = settleFn; settleFn = null; f(); } }
    function snap() { track.style.transition = gxReduce.matches ? 'none' : 'transform .26s ' + 'cubic-bezier(.22,1,.36,1)'; track.style.transform = ''; markStrip(true); }
    track.addEventListener('transitionend', function (e) { if (e.target === track) track.style.willChange = ''; });
    const gapPx = function () { return parseFloat(getComputedStyle($v).getPropertyValue('--gx-gap')) || 0; };
    function go(d, fromDx) {
        settle(); closePopup();
        const l = L(), n = S.idx + d;
        if (n < 0 || n >= l.length) { snap(); return false; }
        resetZoom(false); S.idx = n; ui(true);
        const step = stage.clientWidth + gapPx(), left = fromDx == null ? 1 : clamp(1 - Math.abs(fromDx) / step, .1, 1), dur = gxReduce.matches ? 0 : Math.round(190 + 130 * left); // finishes sooner when you've already dragged most of the way
        const fin = function () {
            clearTimeout(tm); settleFn = null; track.style.transition = 'none'; track.style.transform = ''; track.style.willChange = '';
            if (d > 0) { track.appendChild(slides[0].el); slides.push(slides.shift()); load(slides[2], L()[S.idx + 1]); }
            else { track.insertBefore(slides[2].el, slides[0].el); slides.unshift(slides.pop()); load(slides[0], L()[S.idx - 1]); }
            preloadFar();
        };
        if (!dur) { fin(); return true; }
        settleFn = fin; tm = setTimeout(settle, dur + 40);
        track.style.willChange = 'transform';
        track.style.transition = 'transform ' + dur + 'ms cubic-bezier(.22,1,.36,1)'; track.style.transform = 'translate3d(' + (-d * step) + 'px,0,0)';
        return true;
    }
    function jump(i) {
        if (i === S.idx) return;
        if (Math.abs(i - S.idx) === 1) { go(i - S.idx); return; }
        settle(); closePopup(); resetZoom(false); S.idx = i; fill(); ui(true);
    }

    // ================= toolbar visibility (tap-to-toggle immersive mode) =================
    function setControls(on) {
        if (S.controls === on) return;
        S.controls = on; $v.classList.toggle('ui-off', !on);
        setInert(bar, !on); setInert(strip, !on);
        if (!on) { closePopup(); if (bar.contains(document.activeElement)) document.activeElement.blur(); }
    }

    // ================= popup controller (menu | details) =================
    function setPopup(name, byKey) {
        if (S.popup === name) return;
        const prev = S.popup, prevEl = prev === 'menu' ? menu : prev === 'details' ? det : null;
        const hadFocus = !!prevEl && prevEl.contains(document.activeElement);
        S.popup = name;
        menu.classList.toggle('on', name === 'menu'); setInert(menu, name !== 'menu');
        det.classList.toggle('on', name === 'details'); setInert(det, name !== 'details');
        bMore.setAttribute('aria-expanded', String(name === 'menu'));
        if (name === 'menu') { const it = cur(); if (it && navigator.share && navigator.canShare) getBlob(it).catch(function () { }); if (byKey) { const f = menu.querySelector('.gxv-mi'); if (f) f.focus({ preventScroll: true }); } }
        if (name === 'details') { if (S.z.s > 1) resetZoom(false); renderDetails(); if (hadFocus || byKey) bDetClose.focus({ preventScroll: true }); }
        layoutDetails();
        if (!name && hadFocus) bMore.focus({ preventScroll: true });
    }
    const closePopup = function () { setPopup(null); };
    const togglePopup = function (n, byKey) { setPopup(S.popup === n ? null : n, byKey); };

    // ---- on phones the photo slides up and shrinks to fit above the details sheet ----
    function calcShift() { // where the photo must end up so it sits centered above the sheet
        const sh = stage.offsetHeight, ih = slides[1].img.offsetHeight || 1, vh = $v.clientHeight;
        const top = bar.getBoundingClientRect().bottom + 6, sheetTop = vh - det.offsetHeight;
        const rh = Math.max(80, sheetTop - 10 - top), c = top + rh / 2;
        return { ty: c - sh / 2, sc: Math.min(1, rh / ih) };
    }
    function layoutDetails() {
        const on = S.popup === 'details' && mqSheet.matches;
        const was = $v.classList.contains('details-shift');
        $v.classList.toggle('details-shift', on);
        if (!on) {
            if (was && !S.closing && !S.g) {
                $v.classList.add('sync-sheet'); stage.style.transform = '';
                clearTimeout(settleTm); settleTm = setTimeout(function () { $v.classList.remove('sync-sheet'); }, gxReduce.matches ? 0 : 420);
            }
            return;
        }
        const f = calcShift(), sc = f.sc, ty = f.ty; S.shift = f; // width only changes if the photo is too tall to fit
        det.classList.toggle('scrolls', detBody.scrollHeight > detBody.clientHeight + 1);
        stage.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')';
    }
    function releaseSheet() { // hand a finger-dragged sheet back to the CSS states
        if (!det.classList.contains('dragging') || sheet) return;
        det.classList.remove('dragging'); void det.offsetWidth;
        det.style.transform = ''; det.style.visibility = ''; det.style.opacity = '';
    }

    // ---- details content (never invented: unknown values say so) ----
    const EXT = /\.(jpe?g|png|gif|webp|avif|bmp|svg|heic|heif|tiff?)$/i;
    function urlName(src) { try { return decodeURIComponent(new URL(src, location.href).pathname.split('/').pop() || ''); } catch (e) { return ''; } }
    function row(icon, label, val, muted) { return '<div class="gxv-d-row"><i class="' + icon + '" aria-hidden="true"></i><div><dt>' + label + '</dt><dd' + (muted ? ' class="muted"' : '') + '>' + gxEsc(val) + '</dd></div></div>'; }
    function renderDetails() {
        const it = cur(); if (!it) return;
        const file = urlName(it.src), sz = sizes.get(it.src), s1 = slides[1];
        let h = row('ri-image-line', 'Name', it.title || file || 'Untitled photo');
        if (sz) h += row('ri-database-2-line', 'Size', Helpers.formatBytes(sz));
        else if (sz === null) h += row('ri-database-2-line', 'Size', 'Unavailable', true);
        else { h += row('ri-database-2-line', 'Size', 'Checking…', true); fetchSize(it).then(function () { if (S.popup === 'details' && cur() === it) renderDetails(); }); }
        const m = EXT.exec(file), fmt = m ? m[1].toUpperCase().replace('JPEG', 'JPG') : '';
        if (s1 && s1.fullLoaded && s1.src === it.src && s1.img.naturalWidth) h += row('ri-aspect-ratio-line', 'Dimensions', s1.img.naturalWidth + ' × ' + s1.img.naturalHeight + (fmt ? ' · ' + fmt : ''));
        h += it.caption ? row('ri-chat-quote-line', 'Caption', it.caption) : row('ri-chat-quote-line', 'Caption', 'No caption added', true);
        const meta = [it.cat, it.date].filter(Boolean).join(' • ');
        if (meta) h += row('ri-calendar-event-line', 'Album', meta);
        detBody.innerHTML = h;
        det.classList.toggle('scrolls', detBody.scrollHeight > detBody.clientHeight + 1);
        if (S.popup === 'details') layoutDetails();
    }
    function fetchSize(it) {
        const src = it.src; if (sizes.has(src)) return Promise.resolve();
        if (sizePending.has(src)) return sizePending.get(src);
        const p = (async function () {
            let n = 0; const b = blobs.get(src); if (b) n = b.size;
            if (!n) { try { const r = await fetch(src, { method: 'HEAD', mode: 'cors', credentials: 'omit' }); if (r.ok) n = +r.headers.get('content-length') || 0; } catch (e) { } }
            if (!n) { try { const pe = performance.getEntriesByName(src); for (let i = pe.length - 1; i >= 0 && !n; i--) n = pe[i].encodedBodySize || 0; } catch (e) { } }
            sizes.set(src, n > 0 ? n : null);
        })().then(function () { sizePending.delete(src); }, function () { sizePending.delete(src); sizes.set(src, null); });
        sizePending.set(src, p); return p;
    }

    // ================= save / share =================
    function getBlob(it) {
        const src = it.src;
        if (blobs.has(src)) { const b = blobs.get(src); blobs.delete(src); blobs.set(src, b); return Promise.resolve(b); }
        if (blobPending.has(src)) return blobPending.get(src);
        const p = fetch(src, { mode: 'cors', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); }).then(function (b) {
            blobs.set(src, b); while (blobs.size > 3) blobs.delete(blobs.keys().next().value); blobPending.delete(src); return b;
        }, function (e) { blobPending.delete(src); throw e; });
        blobPending.set(src, p); return p;
    }
    const TYPE_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/bmp': 'bmp' };
    function saveName(it, blob) {
        let n = urlName(it.src).replace(/[\\/:*?"<>|]+/g, '_').trim();
        if (!n) n = 'psbs-photo-' + (S.idx + 1);
        if (!EXT.test(n)) n += '.' + ((blob && TYPE_EXT[blob.type]) || 'jpg');
        return n;
    }
    function clickLink(href, name, newTab) {
        const a = document.createElement('a'); a.href = href; a.download = name; a.rel = 'noopener'; if (newTab) a.target = '_blank'; a.style.display = 'none';
        document.body.appendChild(a); a.click(); a.remove();
    }
    async function saveImage() {
        const it = cur(); if (!it) return;
        if (navigator.onLine === false) { Toast.show('You appear to be offline. Try saving again when connected.', 'error'); return; }
        try {
            const blob = await getBlob(it), url = URL.createObjectURL(blob);
            clickLink(url, saveName(it, blob), false); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            Toast.show('Image saved to your downloads', 'success', 2400);
        } catch (err) {
            // Cross-origin file without CORS headers: hand the original to the browser instead of failing silently.
            try { clickLink(it.src, saveName(it, null), true); Toast.show('Opened the original image. Press and hold it to save.', 'info'); }
            catch (e2) { Toast.show('Couldn’t save this image. Please try again.', 'error'); }
        }
    }
    async function copyLink(url) {
        try { await navigator.clipboard.writeText(url); return true; } catch (e) { }
        try { const t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
    }
    async function shareImage() {
        const it = cur(); if (!it) return;
        const base = { title: it.title || 'School photo', text: it.caption || '' };
        if (navigator.share) {
            try {
                if (navigator.canShare) {
                    const blob = await Promise.race([getBlob(it), new Promise(function (r) { setTimeout(function () { r(null); }, 4000); })]);
                    if (blob) {
                        const file = new File([blob], saveName(it, blob), { type: blob.type || 'image/jpeg' });
                        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: base.title, text: base.text }); return; }
                    }
                }
            } catch (e) { if (e && e.name === 'AbortError') return; }
            try { await navigator.share({ title: base.title, text: base.text, url: it.src }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
        }
        if (await copyLink(it.src)) Toast.show('Image link copied', 'success', 2200);
        else Toast.show('Sharing isn’t available here.', 'error');
    }

    // ================= visuals =================
    function resetVisuals() {
        $v.classList.remove('is-dragging', 'is-settling', 'is-closing', 'swipe-out', 'ui-off', 'sheet-drag', 'details-shift', 'sync-sheet');
        stage.style.transition = ''; stage.style.transform = ''; stage.style.opacity = ''; stage.style.marginBottom = ''; S.band = false; backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
        track.style.transition = 'none'; track.style.transform = ''; track.style.willChange = '';
        S.controls = true; setInert(bar, false); setInert(strip, false);
    }
    function renderDismiss() {
        const g = S.g; if (!g || g.mode !== 'dismiss') return;
        if (g.dy < 0 && !mqSheet.matches) return; // PC: swiping up does nothing (details live in the ⋮ menu)
        const p = clamp(Math.abs(g.dy) / (g.H * .5), 0, 1);
        if (g.dy < 0) { // swipe up
            backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
            if (mqSheet.matches) {
                // one progress value drives both, so photo and card arrive at their resting places at the same instant
                if (!g.f) { renderDetails(); g.f = calcShift(); g.sh = det.offsetHeight || 1; } // fill the card first so its real height is known
                const k = clamp(-g.dy / g.sh, 0, 1);
                stage.style.transform = 'translate3d(' + (g.dx * (1 - k)).toFixed(1) + 'px,' + (g.f.ty * k).toFixed(1) + 'px,0) scale(' + (1 + (g.f.sc - 1) * k).toFixed(4) + ')';
                det.classList.add('dragging'); det.style.visibility = 'visible'; det.style.opacity = '1';
                det.style.transform = 'translate3d(0,' + (g.sh * (1 - k)).toFixed(1) + 'px,0)'; g.sheetOn = true;
            } else stage.style.transform = 'translate3d(' + g.dx + 'px,' + g.dy + 'px,0)';
            return;
        }
        if (g.sheetOn) { g.sheetOn = false; det.style.transform = ''; det.style.visibility = ''; det.style.opacity = ''; det.classList.remove('dragging'); }
        stage.style.transform = 'translate3d(' + g.dx + 'px,' + g.dy + 'px,0) scale(' + (1 - p * .26).toFixed(4) + ')';
        backdrop.style.opacity = (1 - p * .92).toFixed(3);
        $v.style.setProperty('--gxv-p', p.toFixed(3));
    }
    function settleBack(up) {
        $v.classList.remove('is-dragging'); $v.classList.add('is-settling'); if (up) $v.classList.add('sync-sheet'); releaseSheet();
        stage.style.transform = ''; backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
        clearTimeout(settleTm); settleTm = setTimeout(function () { $v.classList.remove('is-settling', 'sync-sheet'); }, gxReduce.matches ? 0 : 500);
    }
    function renderSwipe() {
        const g = S.g; if (!g || g.mode !== 'swipe') return;
        const l = L(), dx = g.dx, edge = (dx > 0 && S.idx <= 0) || (dx < 0 && S.idx >= l.length - 1), e = edge ? dx * .3 : dx;
        track.style.transform = 'translate3d(' + e + 'px,0,0)';
        if (g.sb != null) strip.scrollLeft = g.sb - (clamp(e, -g.W, g.W) / g.W) * g.pitch; // thumbnails glide with the photo
    }

    // ================= gestures (pointer events; stage has touch-action:none) =================
    const rel = function (x, y) { const c = center(); return [x - c[0], y - c[1]]; };
    // A tap outside an open popup only dismisses it — it never starts a gesture or toggles controls.
    $v.addEventListener('pointerdown', function (e) {
        S.swallow = false; if (!S.popup) return;
        if (e.target.closest('#gxvMenu,#gxvDetails,#gxvMore')) return;
        const hitStage = !!e.target.closest('#gxvStage');
        closePopup(); if (hitStage) S.swallow = true;
    }, true);
    stage.addEventListener('pointerdown', function (e) {
        if (S.swallow || S.closing || !S.open) return;
        if ((e.pointerType === 'mouse' && e.button > 0) || e.target.closest('button,a')) return;
        settle(); try { stage.setPointerCapture(e.pointerId); } catch (x) { }
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ptrs.size === 1) { const t = performance.now(); S.g = { mode: 'pend', x0: e.clientX, y0: e.clientY, t0: t, dx: 0, dy: 0, ly: e.clientY, lt: t, vy: 0 }; track.style.transition = 'none'; }
        else if (ptrs.size === 2) {
            if (S.g && S.g.mode === 'dismiss') { dropFrame(); S.g = null; settleBack(); }
            clearTimeout(tapTm); track.style.transform = '';
            const p = Array.from(ptrs.values());
            S.g = { mode: 'pinch', d0: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, s0: S.z.s, tx0: S.z.x, ty0: S.z.y, m0: rel((p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2) };
        }
    });
    stage.addEventListener('pointermove', function (e) {
        const p = ptrs.get(e.pointerId), g = S.g; if (!p || !g) return;
        p.x = e.clientX; p.y = e.clientY;
        if (g.mode === 'pinch' && ptrs.size >= 2) {
            const q = Array.from(ptrs.values()), d = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), s = clamp(g.s0 * d / g.d0, 1, MAX), m = rel((q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2);
            S.z.s = s; S.z.x = m[0] - (g.m0[0] - g.tx0) * (s / g.s0); S.z.y = m[1] - (g.m0[1] - g.ty0) * (s / g.s0);
            frame(function () { clampZ(); applyZ(false); }); return;
        }
        if (ptrs.size > 1) return;
        const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
        if (g.mode === 'pend') {
            if (Math.hypot(dx, dy) < 8) return;
            clearTimeout(tapTm); lastTap = 0;
            if (S.z.s > 1) g.mode = 'pan';
            else if (Math.abs(dx) > Math.abs(dy)) g.mode = 'swipe';
            else { g.mode = 'dismiss'; g.x0 = e.clientX; g.y0 = e.clientY; g.H = stage.clientHeight || window.innerHeight; $v.classList.add('is-dragging'); return; }
            g.zx = S.z.x; g.zy = S.z.y;
            if (g.mode === 'swipe') {
                g.W = stage.clientWidth || 1; track.style.willChange = 'transform';
                const b1 = strip.children[1], b0 = strip.children[0];
                g.sb = strip.clientWidth ? strip.scrollLeft : null; g.pitch = (b1 && b0 ? b1.offsetLeft - b0.offsetLeft : 76) || 76;
            }
        }
        if (g.mode === 'swipe') { g.dx = dx; frame(renderSwipe); }
        else if (g.mode === 'pan') { S.z.x = g.zx + dx; S.z.y = g.zy + dy; frame(function () { clampZ(true); applyZ(false); }); }
        else if (g.mode === 'dismiss') {
            g.dx = dx; g.dy = dy; const t = performance.now(), dt = t - g.lt;
            if (dt > 0) { g.vy = g.vy * .6 + ((e.clientY - g.ly) / dt) * .4; g.ly = e.clientY; g.lt = t; }
            frame(renderDismiss);
        }
    });
    function up(e, cancel) {
        if (!ptrs.has(e.pointerId)) return;
        ptrs.delete(e.pointerId);
        const g = S.g; if (!g) return;
        if (ptrs.size) { if (g.mode === 'pinch') { g.mode = 'none'; settleZoom(); } return; }
        dropFrame(); S.g = null;
        if (g.mode === 'swipe') {
            const adx = Math.abs(g.dx), v = adx / Math.max(1, performance.now() - g.t0), W = stage.clientWidth;
            if (!cancel && (adx > Math.min(90, W * .2) || (v > .45 && adx > 28))) go(g.dx < 0 ? 1 : -1, g.dx); else snap();
        } else if (g.mode === 'dismiss') {
            const dy = g.dy, v = g.vy, adx = Math.abs(dy);
            const far = adx > Math.min(140, g.H * .2, g.sh ? g.sh * .4 : 1e9), fast = Math.abs(v) > .55 && adx > 24 && Math.sign(v) === Math.sign(dy), back = Math.abs(v) > .4 && Math.sign(v) !== Math.sign(dy);
            if (!cancel && !back && (far || fast) && !(dy < 0 && !mqSheet.matches)) {
                if (dy < 0) { // swipe up → Image Details (photo slides up to sit above the card)
                    $v.classList.remove('is-dragging'); releaseSheet(); backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
                    setPopup('details');
                } else close(false, 1, g.dx, g.dy, g.vy); // swipe down → close, carrying the finger's speed on downward
            } else settleBack(dy < 0 && mqSheet.matches);
        } else if (g.mode === 'pan') { clampZ(); applyZ(true); }
        else if (g.mode === 'pinch') settleZoom();
        else if (g.mode === 'pend' && !cancel && e.pointerType !== 'mouse') {
            const now = performance.now();
            if (now - lastTap < 320 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 32) { lastTap = 0; clearTimeout(tapTm); toggleZoom(e.clientX, e.clientY); }
            else {
                lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY; clearTimeout(tapTm);
                tapTm = setTimeout(function () { if (S.open && !S.closing) setControls(!S.controls); }, 300);
                if (S.tapStoppedPlay) { S.tapStoppedPlay = false; clearTimeout(tapTm); }   /* this tap only paused the slideshow – leave the buttons showing */ // waits briefly so a double-tap can still zoom
            }
        }
    }
    stage.addEventListener('pointerup', function (e) { up(e, false); });
    stage.addEventListener('pointercancel', function (e) { up(e, true); });
    stage.addEventListener('dblclick', function (e) { if (performance.now() - lastToggle > 400 && !e.target.closest('button,a')) toggleZoom(e.clientX, e.clientY); });
    // Mouse wheel / trackpad: smooth zoom in & out, always balanced around the centre of the photo.
    function wheelStep() {
        wRaf = 0;
        if (!S.open || S.closing || S.z.s !== wLast) return;          // closed, or something else changed the zoom
        const c = center(), diff = wTarget - S.z.s;
        if (Math.abs(diff) < .003 || gxReduce.matches) zoomAt(wTarget, c[0], c[1], false);
        else { zoomAt(S.z.s + diff * .2, c[0], c[1], false); wRaf = requestAnimationFrame(wheelStep); }
        wLast = S.z.s;
    }
    stage.addEventListener('wheel', function (e) {
        if (!S.open || S.closing) return;
        e.preventDefault();
        if (S.g) return;                                               // a drag / pinch owns the photo right now
        const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 120 : e.deltaY;
        const base = wRaf ? wTarget : S.z.s;
        wTarget = clamp(base * Math.exp(-dy * (e.ctrlKey ? .01 : .0016)), 1, MAX);
        if (!wRaf) { wLast = S.z.s; wRaf = requestAnimationFrame(wheelStep); }
    }, { passive: false });
    // Keep viewer swipes from also driving the page-level sidebar / panel gestures.
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) { $v.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });

    // ---- details bottom-sheet: swipe down anywhere on the card to dismiss (finger-following) ----
    function sheetStart(id, y) { sheet = { id: id, y0: y, dy: 0, vy: 0, ly: y, lt: performance.now() }; det.classList.add('dragging'); $v.classList.add('sheet-drag'); }
    function sheetMove(y) {
        if (!sheet) return;
        const raw = y - sheet.y0; sheet.dy = raw < 0 ? raw * .15 : raw;
        const t = performance.now(), dt = t - sheet.lt; if (dt > 0) { sheet.vy = sheet.vy * .6 + ((y - sheet.ly) / dt) * .4; sheet.ly = y; sheet.lt = t; }
        if (!sheetRaf) sheetRaf = requestAnimationFrame(function () {
            sheetRaf = 0; if (!sheet) return;
            det.style.transform = 'translate3d(0,' + sheet.dy + 'px,0)';
            if (S.shift) { const k = clamp(sheet.dy / (det.offsetHeight || 1), 0, 1); stage.style.transform = 'translate3d(0,' + (S.shift.ty * (1 - k)).toFixed(1) + 'px,0) scale(' + (S.shift.sc + (1 - S.shift.sc) * k).toFixed(4) + ')'; } // photo eases back to center with the card
        });
    }
    function sheetEnd(cancel) {
        if (!sheet) return;
        if (sheetRaf) { cancelAnimationFrame(sheetRaf); sheetRaf = 0; }
        const s0 = sheet; sheet = null;
        det.style.transform = 'translate3d(0,' + s0.dy + 'px,0)'; det.classList.remove('dragging'); $v.classList.remove('sheet-drag'); void det.offsetWidth;
        det.style.transform = '';
        if (!cancel && (s0.dy > 90 || (s0.vy > .5 && s0.dy > 20))) closePopup(); else layoutDetails();
    }
    det.addEventListener('pointerdown', function (e) {
        if (!mqSheet.matches || e.target.closest('button') || (e.pointerType === 'mouse' && e.button > 0)) return;
        if (det.classList.contains('scrolls') && e.target.closest('#gxvDBody')) return; // long content: scrolling wins; pull-down at the top is handled below
        try { det.setPointerCapture(e.pointerId); } catch (x) { }
        sheetStart(e.pointerId, e.clientY);
    });
    det.addEventListener('pointermove', function (e) { if (sheet && sheet.id === e.pointerId) sheetMove(e.clientY); });
    det.addEventListener('pointerup', function (e) { if (sheet && sheet.id === e.pointerId) sheetEnd(false); });
    det.addEventListener('pointercancel', function (e) { if (sheet && sheet.id === e.pointerId) sheetEnd(true); });
    let tY = 0, tDrag = false;
    detBody.addEventListener('touchstart', function (e) { tY = e.touches[0].clientY; tDrag = false; }, { passive: true });
    detBody.addEventListener('touchmove', function (e) {
        if (!mqSheet.matches) return;
        const y = e.touches[0].clientY;
        if (!tDrag && detBody.scrollTop <= 0 && y - tY > 6) { tDrag = true; sheetStart('touch', y); }
        if (tDrag) { e.preventDefault(); sheetMove(y); }
    }, { passive: false });
    detBody.addEventListener('touchend', function () { if (tDrag) { tDrag = false; sheetEnd(false); } });
    detBody.addEventListener('touchcancel', function () { if (tDrag) { tDrag = false; sheetEnd(true); } });

    // ================= controls =================
    bIn.addEventListener('click', function () { stepZoom(1); });
    bOut.addEventListener('click', function () { stepZoom(-1); });
    if (bChip) bChip.addEventListener('click', function () { resetZoom(true); });
    bClose.addEventListener('click', function () { close(false); });
    bFav.addEventListener('click', function () { closePopup(); toggleFav(); });
    // ---- slideshow ----
    function schedule() {
        clearTimeout(playTm); if (!playing) return;
        $v.classList.remove('is-playing'); void $v.offsetWidth; $v.classList.add('is-playing');
        prog.style.setProperty('--dur', SHOW_MS + 'ms');
        playTm = setTimeout(tick, SHOW_MS);
    }
    function tick() {
        if (!playing || !S.open) return;
        if (S.popup || S.z.s > 1.02 || (S.g && S.g !== 'none')) { schedule(); return; }
        if (S.idx >= L().length - 1) jump(0); else go(1);
    }
    // Keep the screen awake while the slideshow plays (the browser's Screen Wake Lock). It is released the moment the slideshow
    // stops or the viewer closes, and asked for again if the tab comes back to the foreground (the browser drops it when hidden).
    let wake = null, wakeWant = false;
    function keepAwake(on) {
        wakeWant = !!on;
        if (!('wakeLock' in navigator)) return;
        if (on) {
            if (wake) return;
            navigator.wakeLock.request('screen').then(function (l) {
                if (!wakeWant) { l.release().catch(function () { }); return; }
                wake = l; l.addEventListener('release', function () { if (wake === l) wake = null; });
            }).catch(function () { });
        } else if (wake) { const l = wake; wake = null; l.release().catch(function () { }); }
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && wakeWant && !wake) keepAwake(true); });
    function setPlay(on) {
        if (on === playing) return; playing = !!on; clearTimeout(playTm); keepAwake(playing);
        bPlay.setAttribute('aria-pressed', String(playing));
        bPlay.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Start slideshow');
        bPlay.firstElementChild.className = playing ? 'ri-pause-fill' : 'ri-play-fill';
        $v.classList.toggle('is-playing', playing);
        if (playing) { closePopup(); resetZoom(true); schedule(); } 
        live.textContent = playing ? 'Slideshow started' : 'Slideshow paused';
    }
    bPlay.addEventListener('click', function () { setPlay(!playing); });
    stage.addEventListener('pointerdown', function () { S.tapStoppedPlay = false; if (playing) { S.tapStoppedPlay = true; setPlay(false); setControls(true); } }, true);
    strip.addEventListener('pointerdown', function () { if (playing) schedule(); }, true);
    bMore.addEventListener('click', function () { togglePopup('menu'); });
    bDetClose.addEventListener('click', closePopup);
    menu.addEventListener('click', function (e) {
        const b = e.target.closest('[data-act]'); if (!b) return;
        const act = b.dataset.act;
        if (act === 'details') { setPopup('details'); return; }
        closePopup();
        if (act === 'save') saveImage(); else if (act === 'share') shareImage();
        else if (act === 'open') { const it = cur(); if (it) window.open(it.src, '_blank', 'noopener,noreferrer'); }
        else if (act === 'copy') {
            const it = cur(); if (!it) return;
            let u = it.src; try { u = new URL(it.src, location.href).href; } catch (x) { }
            const done = function (ok) { try { Toast.show(ok ? 'Image link copied' : 'Could not copy link', ok ? 'success' : 'info'); } catch (x) { } live.textContent = ok ? 'Image link copied' : 'Could not copy link'; };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { done(true); }, function () { done(false); }); else done(false);
        }
    });
    strip.addEventListener('click', function (e) { const b = e.target.closest('button[data-i]'); if (b) jump(+b.dataset.i); });
    const fsOK = document.fullscreenEnabled && $v.requestFullscreen;
    bFull.hidden = !fsOK; // omitted where the browser has no fullscreen support
    if (fsOK) {
        bFull.addEventListener('click', function () { closePopup(); if (document.fullscreenElement) document.exitFullscreen(); else $v.requestFullscreen().catch(function () { }); });
        document.addEventListener('fullscreenchange', function () { bFull.firstElementChild.className = document.fullscreenElement ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'; });
    }

    function onKey(e) {
        const k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (S.popup) closePopup(); else close(false); return; }
        if (!S.controls) setControls(true);
        if (S.popup === 'menu' && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End')) {
            e.preventDefault();
            const items = Array.prototype.slice.call(menu.querySelectorAll('.gxv-mi')), i = items.indexOf(document.activeElement);
            const n = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : (i + (k === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
            items[n].focus({ preventScroll: true }); return;
        }
        if ((k === ' ' || k === 'k') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); setPlay(!playing); return; }
        if (k === 'f' && !e.ctrlKey && !e.metaKey) { toggleFav(); return; }
        if (k === 'i' && !e.ctrlKey && !e.metaKey) { setPopup(S.popup === 'details' ? null : 'details', true); return; }
        if (k === 'ArrowRight') { e.preventDefault(); go(1); }
        else if (k === 'ArrowLeft') { e.preventDefault(); go(-1); }
        else if (k === '+' || k === '=') stepZoom(1);
        else if (k === '-' || k === '_') stepZoom(-1);
        else if (k === '0') resetZoom(true);
        else if (k === 'Tab') {
            const f = Array.prototype.filter.call($v.querySelectorAll('button:not([disabled]),a[href]'), function (n) { return n.getClientRects().length && !n.closest('[inert]'); });
            if (!f.length) return;
            const a = document.activeElement, first = f[0], last = f[f.length - 1];
            if (!$v.contains(a)) { e.preventDefault(); first.focus(); }
            else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
        }
    }
    const onResize = function () { clampZ(); applyZ(false); centerStrip(false); layoutDetails(); };

    // ================= open / close =================
    // Maps the photo as it sits in the viewer onto a thumbnail tile: where the tile's centre is and how much smaller the photo must be.
    function flyTo(el) {
        if (!el || !el.getBoundingClientRect) return null;
        const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
        if (r.width < 8 || r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return null;
        const im = el.tagName === 'IMG' ? el : el.querySelector && el.querySelector('img');
        const ratio = (im && im.naturalWidth && im.naturalHeight) ? im.naturalWidth / im.naturalHeight : 1.5;
        const dw = Math.min(s.width, s.height * ratio), dh = dw / ratio;
        return { fx: (r.left + r.width / 2) - (s.left + s.width / 2), fy: (r.top + r.height / 2) - (s.top + s.height / 2), fs: Math.max(r.width / dw, r.height / dh) };
    }
    function openV(i, from) {
        const l = L(); if (!l.length || S.open) return;
        clearTimeout(hideTm); runRelease(); S.closing = false; resetVisuals();
        S.idx = clamp(i, 0, l.length - 1); S.opener = from || document.activeElement; S.open = true; S.popup = null; S.swallow = false;
        S.scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        S.lite = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
        $v.classList.toggle('lite', S.lite);
        menu.classList.remove('on'); det.classList.remove('on'); det.style.transform = ''; setInert(menu, true); setInert(det, true); bMore.setAttribute('aria-expanded', 'false');
        $v.hidden = false;
        document.documentElement.classList.add('gx-lock');
        const app = gxEl('app'); if (app && 'inert' in app) app.inert = true;
        if (from) { const r = from.getBoundingClientRect(), s = stage.getBoundingClientRect(); stage.style.setProperty('--ox', (r.left + r.width / 2 - s.left) + 'px'); stage.style.setProperty('--oy', (r.top + r.height / 2 - s.top) + 'px'); }
        S.z = { s: 1, x: 0, y: 0 };
        stage.classList.remove('fly');
        fill(); ui(false);
        if (!gxReduce.matches) { stage.classList.add('pop'); clearTimeout(popTm); popTm = setTimeout(function () { stage.classList.remove('pop'); }, 560); }
        void $v.offsetWidth; $v.classList.add('is-open');
        document.addEventListener('keydown', onKey); window.addEventListener('resize', onResize);
        history.pushState({ gxv: 1 }, ''); S.pushed = true;
        bClose.focus({ preventScroll: true });
    }
    // dir: -1 swiped up, +1 swiped down, undefined = button / Escape / history back
    function close(fromPop, dir, dx, dy, vy) {
        if (!S.open) return;
        let swipe = dy > 0 ? { dx: dx || 0, dy: dy, vy: vy || 0 } : null;
        if (swipe) { const cs0 = getComputedStyle(stage).transform, m0 = cs0 && cs0 !== 'none' ? cs0.match(/matrix\(([^)]+)\)/) : null; if (m0) { const v = m0[1].split(',').map(Number); swipe.x = v[4]; swipe.y = v[5]; swipe.s = v[0]; } else { swipe.x = swipe.dx; swipe.y = swipe.dy; swipe.s = 1; } }   // closing from a swipe-down: keep going down
        S.open = false; S.closing = true; settle(); dropFrame(); ptrs.clear(); S.g = null;
        clearTimeout(tapTm); clearTimeout(settleTm); clearTimeout(popTm); stage.classList.remove('pop');
        if (sheetRaf) { cancelAnimationFrame(sheetRaf); sheetRaf = 0; } sheet = null; det.classList.remove('dragging'); det.style.transform = '';
        closePopup(); setPlay(false);
        const tile = DOM.galleryGrid && DOM.galleryGrid.querySelector('[data-i="' + S.idx + '"]');
        const back = !gxReduce.matches ? flyTo(tile) : null;
        if (S.z.s > 1) resetZoom(false);
        $v.classList.remove('is-dragging', 'is-settling'); $v.classList.add('is-closing'); $v.classList.remove('fly-back'); $v.classList.toggle('swipe-out', !!swipe);
        // every exit (swipe up/down, back arrow, browser back, Escape): glide to center and pinch in (shrink) fast while fading
        // a swipe carries on in the direction it was going (slightly further down, fading); every other exit slides down a little
        if (swipe && !gxReduce.matches) {
            // Seamless fling: no pause after the finger lifts. The photo leaves at the speed the finger had (an ease-out curve whose
            // opening slope equals that speed) and fades at the same moment, one continuous motion.
            const T = 225, v0 = Math.min(2.6, Math.max(.7, swipe.vy)), D = Math.min(300, Math.max(90, v0 * T / 3)), t0 = performance.now();
            const shrink = Math.min(.66, Math.max(.16, .16 + Math.max(0, swipe.vy) * .3));   // the faster the swipe, the smaller the photo gets as it leaves
            stage.style.transition = 'none';
            (function fling(now) {
                const t = Math.min(1, (now - t0) / T), e = 1 - Math.pow(1 - t, 3), f = Math.min(1, t / .88);
                stage.style.transform = 'translate3d(' + swipe.x.toFixed(1) + 'px,' + (swipe.y + D * e).toFixed(1) + 'px,0) scale(' + (swipe.s * (1 - shrink * e)).toFixed(4) + ')';
                stage.style.opacity = (1 - f * f * (3 - 2 * f)).toFixed(3);
                if (t < 1 && S.closing) requestAnimationFrame(fling);
            })(t0);
            backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
        } else {
            stage.style.transform = 'translate3d(0,76px,0) scale(.55)';
            stage.style.opacity = '0'; backdrop.style.opacity = ''; $v.style.removeProperty('--gxv-p');
        }
        $v.classList.remove('is-open');
        document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize);
        if (document.fullscreenElement) document.exitFullscreen().catch(function () { });
        // The heavy page work (unlock scrolling, history step, restoring scroll position, focus) waits until the exit animation is over,
        // so the very first frames after a swipe are never blocked – that stall was the 'pause' after lifting the finger.
        relFn = function () {
            document.documentElement.classList.remove('gx-lock');
            const app = gxEl('app'); if (app && 'inert' in app) app.inert = false;
            if (S.pushed) { S.pushed = false; if (!fromPop) { ignorePop = true; history.back(); } }
            // Restore the gallery exactly as it was; only follow the photo if it lives on another page.
            const page = 0, moved = page !== GX.page && GX.status === 'ready';
            if (moved) renderGalleryPage(page);
            else window.scrollTo({ top: S.scrollY, left: 0, behavior: 'instant' });
            const card = DOM.galleryGrid && DOM.galleryGrid.querySelector('[data-i="' + S.idx + '"]');
            const tgt = card || (S.opener && document.contains(S.opener) ? S.opener : null);
            if (tgt) tgt.focus({ preventScroll: !moved });
        };
        if (gxReduce.matches) runRelease();
        hideTm = setTimeout(function () { runRelease(); finishClose(); }, gxReduce.matches ? 0 : (swipe ? 250 : 205));
    }
    let relFn = null;
    function runRelease() { if (relFn) { const f = relFn; relFn = null; f(); } }
    function finishClose() {
        if (S.open) return;
        S.closing = false; $v.hidden = true; stage.style.transformOrigin = ''; resetVisuals();
        slides.forEach(function (s) { load(s, null); });
        ready.clear(); inflight.clear(); blobs.clear(); stripList = null; stripLen = -1; stripOn = null; strip.innerHTML = ''; detBody.innerHTML = '';
    }
    window.addEventListener('popstate', function () {
        if (ignorePop) { ignorePop = false; return; }
        if (!S.open) return;
        if (S.popup) { closePopup(); history.pushState({ gxv: 1 }, ''); S.pushed = true; return; } // Back closes the popup first
        S.pushed = false; close(true);
    });
    function sync() { // called after data refresh (realtime/retry): keep the same photo or close
        if (!S.open) return;
        const cur0 = slides[1].src, n = L().findIndex(function (it) { return it.src === cur0; });
        if (n < 0) { close(false); return; }
        settle(); S.idx = n; fill(); ui(false); layoutDetails();
    }
    return { open: openV, sync: sync, isOpen: function () { return S.open; } };
})();


// ============================================================
// DOCUMENTS
// ============================================================
const FILE_TYPES = {
    pdf: { cls: 'pdf', label: 'PDF' },
    doc: { cls: 'doc', label: 'DOC' }, docx: { cls: 'doc', label: 'DOC' },
    ppt: { cls: 'ppt', label: 'PPT' }, pptx: { cls: 'ppt', label: 'PPT' },
    txt: { cls: 'other', label: 'TXT' },
    zip: { cls: 'zip', label: 'ZIP' }, rar: { cls: 'zip', label: 'RAR' },
    png: { cls: 'img', label: 'IMG' }, jpg: { cls: 'img', label: 'IMG' },
    jpeg: { cls: 'img', label: 'IMG' }, webp: { cls: 'img', label: 'IMG' }
};

function getDocExtension(doc) {
    let ext = String(doc.file_type || '').toLowerCase().replace(/^\./, '').trim();
    if (!ext && doc.file_url) {
        const clean = String(doc.file_url).split('?')[0];
        const parts = clean.split('.');
        if (parts.length > 1) ext = parts.pop().toLowerCase();
    }
    return ext;
}

function getDocTypeInfo(ext) {
    const key = ext === 'docx' ? 'doc' : ext === 'pptx' ? 'ppt' : ext === 'xlsx' ? 'xls' : ext;
    const map = FILE_TYPES[ext] || FILE_TYPES[key];
    return map || { cls: 'other', label: (ext || 'FILE').toUpperCase().slice(0, 4) };
}

function getFilterBucket(ext) {
    if (ext === 'pdf') return 'pdf';
    if (ext === 'doc' || ext === 'docx') return 'doc';
    // PPT/PPTX and other office/data files are grouped under "Other".
    return 'other';
}

async function fetchDocuments() {
    try {
        const { data, error } = await window.db.from('documents').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        State.documents = data || [];
        renderDocuments(State.documents);
        updateDocTabBadge();
        if (RightPanel.current === 'documents' && DOM.rightPanelSubtitle) {
            const count = State.documents.length;
            DOM.rightPanelSubtitle.textContent = count
                ? count + ' file' + (count === 1 ? '' : 's') + ' available'
                : 'Notes • PDFs • Slides';
        }
    } catch (e) {
        console.warn('Documents fetch error:', e);
        State.documents = [];
        renderDocuments([]);
        updateDocTabBadge();
        DOM.documentsContainer.innerHTML =
            '<div class="doc-empty">' +
            '<span class="doc-empty-icon">⚠️</span>' +
            '<h4>Unable to load documents</h4>' +
            '<p>Please check your connection and try again.</p>' +
            '</div>';
    }
}

function renderDocuments(list) {
    const container = DOM.documentsContainer;
    const query = State.docSearchQuery.trim().toLowerCase();
    const filter = State.docFilter;

    const filtered = (list || []).filter(function (d) {
        const ext = getDocExtension(d);
        if (filter !== 'all' && getFilterBucket(ext) !== filter) return false;
        if (!query) return true;
        const hay = ((d.title || '') + ' ' + (d.subject || '') + ' ' + (d.description || '') + ' ' + ext).toLowerCase();
        return hay.indexOf(query) !== -1;
    });

    if (RightPanel.current === 'documents' && DOM.rightPanelSubtitle) {
        DOM.rightPanelSubtitle.textContent = filtered.length
            ? filtered.length + ' file' + (filtered.length === 1 ? '' : 's') + ' available'
            : 'Notes • PDFs • Slides';
    }

    if (!filtered.length) {
        const isFiltering = query || filter !== 'all';
        container.innerHTML =
            '<div class="doc-empty">' +
            '<span class="doc-empty-icon"><i class="' + (isFiltering ? 'ri-search-line' : 'ri-folder-open-line') + '" aria-hidden="true"></i></span>' +
            '<h4>' + (isFiltering ? 'No matching documents' : 'No documents yet') + '</h4>' +
            '<p>' + (isFiltering ? 'Try a different search or filter.' : 'Files uploaded by the school will appear here.') + '</p>' +
            '</div>';
        return;
    }

    let html = '';
    for (let i = 0; i < filtered.length; i++) {
        const d = filtered[i];
        const ext = getDocExtension(d);
        const info = getDocTypeInfo(ext);
        const title = d.title || (d.file_url ? decodeURIComponent(String(d.file_url).split('/').pop()) : 'Document');
        const size = Helpers.formatBytes(d.file_size);
        const date = d.created_at ? Helpers.formatDate(d.created_at) : (d.date ? Helpers.formatDate(d.date) : '');

        const key = docKey(d);
        const isDownloaded = Downloads.has(key);

        html += '<div class="doc-card' + (isDownloaded ? ' doc-downloaded' : '') +
            '" data-doc-index="' + i + '" data-doc-key="' + Helpers.sanitize(key) +
            '" style="animation-delay:' + Math.min(i * 50, 350) + 'ms">';
        html += '  <div class="doc-file-icon ' + info.cls + '" aria-hidden="true">' + info.label + '</div>';
        html += '  <div class="doc-info">';
        html += '    <h4 title="' + Helpers.sanitize(title) + '">' + Helpers.sanitize(title) + '</h4>';
        html += '    <div class="doc-meta">';
        if (size) { html += '<span>' + size + '</span><span class="dot"></span>'; }
        if (date) { html += '<span>' + date + '</span>'; }
        if (!size && !date) { html += '<span>Tap to open</span>'; }
        if (isDownloaded) {
            html += '<span class="downloaded-tag"><i class="ri-checkbox-circle-fill"></i> Saved</span>';
        }
        html += '    </div>';
        if (d.subject) html += '<span class="doc-subject-tag">' + Helpers.sanitize(d.subject) + '</span>';
        html += '  </div>';
        html += '  <div class="doc-actions">';
        html += '    <div class="doc-menu-wrap" data-doc-menu>';
        html += '      <button class="doc-menu-btn" type="button" aria-label="More options" aria-haspopup="true" aria-expanded="false"><i class="ri-more-2-fill"></i></button>';
        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }
    container.innerHTML = html;

    container.querySelectorAll('.doc-card').forEach(function (card) {
        const idx = parseInt(card.getAttribute('data-doc-index'), 10);
        const doc = filtered[idx];
        if (!doc) return;

        card.addEventListener('click', function (e) {
            if (e.target.closest('.doc-menu-wrap')) return;
            handleDocumentTap(doc);
        });

        const menuBtn = card.querySelector('.doc-menu-btn');
        if (menuBtn) {
            menuBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                openDocMenu(menuBtn, doc);
            });
        }
    });
}

/* ============================================================
   FLOATING DOCUMENT MENU
   ============================================================ */
let currentDocMenuEl = null;
let currentDocMenuCard = null;

function openDocMenu(btn, doc) {
    const wasOpen = btn.getAttribute('aria-expanded') === 'true';
    closeAllDocMenus();
    if (wasOpen) return;

    const menu = document.createElement('div');
    menu.className = 'doc-menu open';
    menu.setAttribute('role', 'menu');
    menu.innerHTML =
        '<button class="doc-menu-item" type="button" data-action="view" role="menuitem">' +
        '  <i class="ri-eye-line"></i> View' +
        '</button>' +
        '<button class="doc-menu-item" type="button" data-action="download" role="menuitem">' +
        '  <i class="ri-download-2-line"></i> Download' +
        '</button>';

    document.body.appendChild(menu);

    const btnRect = btn.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const menuW = menuRect.width || 165;
    const menuH = menuRect.height || 88;
    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = btnRect.right - menuW;
    if (left < margin) left = margin;
    if (left + menuW > vw - margin) left = vw - menuW - margin;

    let top = btnRect.bottom + 6;
    if (top + menuH > vh - margin) {
        top = btnRect.top - menuH - 6;
    }
    if (top < margin) top = margin;

    menu.style.top = top + 'px';
    menu.style.left = left + 'px';

    const card = btn.closest('.doc-card');
    if (card) card.classList.add('menu-active');
    btn.setAttribute('aria-expanded', 'true');

    menu.querySelector('.doc-menu-item[data-action="view"]').addEventListener('click', function (e) {
        e.stopPropagation();
        closeAllDocMenus();
        viewDocument(doc);
    });
    menu.querySelector('.doc-menu-item[data-action="download"]').addEventListener('click', function (e) {
        e.stopPropagation();
        closeAllDocMenus();
        downloadDocument(doc).then(function (ok) {
            if (ok) {
                Downloads.add(docKey(doc));
                markCardAsDownloaded(docKey(doc));
            }
        });
    });

    currentDocMenuEl = menu;
    currentDocMenuCard = card;
}

function closeAllDocMenus() {
    document.querySelectorAll('.doc-menu').forEach(function (m) { m.remove(); });
    document.querySelectorAll('.doc-card.menu-active').forEach(function (c) {
        c.classList.remove('menu-active');
    });
    document.querySelectorAll('.doc-menu-btn[aria-expanded="true"]').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
    });
    currentDocMenuEl = null;
    currentDocMenuCard = null;
}

if (DOM.documentsContainer) {
    DOM.documentsContainer.addEventListener('scroll', closeAllDocMenus, { passive: true });
}
window.addEventListener('resize', closeAllDocMenus, { passive: true });

/* ============================================================
   DOWNLOADS REGISTRY
   ============================================================ */
const Downloads = {
    _key: function () {
        const p = Profile.get();
        const id = (p && p.created) ? p.created : 'guest';
        return 'psbs_downloads_' + id;
    },
    get: function () {
        try {
            const raw = localStorage.getItem(this._key());
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    },
    has: function (id) { return this.get().indexOf(String(id)) !== -1; },
    add: function (id) {
        const sid = String(id);
        const list = this.get();
        if (list.indexOf(sid) !== -1) return;
        list.push(sid);
        try { localStorage.setItem(this._key(), JSON.stringify(list)); } catch (e) { }
    },
    clear: function () { try { localStorage.removeItem(this._key()); } catch (e) { } }
};

function docKey(doc) {
    return String(doc.id != null ? doc.id : (doc.file_url || ''));
}

function markCardAsDownloaded(key) {
    DOM.documentsContainer.querySelectorAll('.doc-card').forEach(function (card) {
        if (card.getAttribute('data-doc-key') !== key) return;
        card.classList.add('doc-downloaded');
        const meta = card.querySelector('.doc-meta');
        if (meta && !meta.querySelector('.downloaded-tag')) {
            const tag = document.createElement('span');
            tag.className = 'downloaded-tag';
            tag.innerHTML = '<i class="ri-checkbox-circle-fill"></i> Saved';
            meta.appendChild(tag);
        }
    });
}

function viewDocument(doc) {
    const url = Helpers.safeUrl(doc.file_url);
    if (!url) { Toast.error('File link is not available or is invalid.'); return; }
    const ext = getDocExtension(doc);
    const officeExts = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
    const imageExts = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];

    if (officeExts.indexOf(ext) !== -1) {
        const viewerUrl = 'https://docs.google.com/viewer?url=' + encodeURIComponent(url) + '&embedded=true';
        Toast.info('📄 Opening preview...');
        const win = window.open(viewerUrl, '_blank', 'noopener,noreferrer');
        if (!win) Toast.warning('Popup blocked. Please allow popups to preview files.');
    } else if (imageExts.indexOf(ext) !== -1) {
        window.open(url, '_blank', 'noopener');
    } else {
        Toast.info('📂 Opening file...');
        const win = window.open(url, '_blank', 'noopener,noreferrer');
        if (!win) Toast.warning('Popup blocked. Please allow popups to view files.');
    }
}

function handleDocumentTap(doc) {
    viewDocument(doc);
}

async function downloadDocument(doc, opts) {
    opts = opts || {};
    const url = Helpers.safeUrl(doc.file_url);
    if (!url) { Toast.error('File link is not available or is invalid.'); return false; }

    const rawName = doc.title ||
        decodeURIComponent(String(url).split('/').pop().split('?')[0]) || 'document';
    const ext = getDocExtension(doc);
    const filename = /\.[a-z0-9]{2,5}$/i.test(rawName) ? rawName : (rawName + (ext ? '.' + ext : ''));

    if (!opts.silent) Toast.info('⏳ Preparing download...');

    try {
        const res = await fetch(url, { mode: 'cors' });
        if (!res.ok) throw new Error('Network response was not ok');
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 15000);
        if (!opts.silent) Toast.success('📥 Downloaded: ' + filename);
        return true;
    } catch (err) {
        console.warn('Blob download failed, falling back to direct link:', err);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (!opts.silent) Toast.info('📂 Opening file for download...');
        return true;
    }
}

if (DOM.docSearchInput) {
    DOM.docSearchInput.addEventListener('input', Helpers.debounce(function () {
        State.docSearchQuery = this.value || '';
        renderDocuments(State.documents);
    }, 200));
    DOM.docSearchInput.addEventListener('focus', function () {
        setTimeout(function () { DOM.docSearchInput.select(); }, 50);
    });
}

function scrollToolbarChipIntoView(btn) {
    const scroller = DOM.docToolbarScroll;
    if (!scroller || !btn) return;
    const target = btn.offsetLeft - (scroller.clientWidth - btn.offsetWidth) / 2;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const left = Math.max(0, Math.min(target, max));
    try {
        scroller.scrollTo({ left: left, behavior: 'smooth' });
    } catch (e) {
        scroller.scrollLeft = left;
    }
}

if (DOM.docFilters) {
    DOM.docFilters.addEventListener('click', function (e) {
        const btn = e.target.closest('.doc-filter');
        if (!btn) return;
        DOM.docFilters.querySelectorAll('.doc-filter').forEach(function (b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
        State.docFilter = btn.getAttribute('data-filter') || 'all';
        renderDocuments(State.documents);
        scrollToolbarChipIntoView(btn);
        lockPanelViewport();
    });
}

// ===== REALTIME =====
let realtimeStarted = false;
function setupRealtime() {
    if (realtimeStarted) return;
    realtimeStarted = true;
    window.db.channel('notices_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'notices' }, function () { fetchNotices(); })
        .subscribe();
    window.db.channel('gallery_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery' }, function () { fetchGallery(); })
        .subscribe();
    window.db.channel('documents_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, function () { fetchDocuments(); })
        .subscribe();
    window.db.channel('school_info_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'school_info' }, function () { fetchSchoolInfo(); })
        .subscribe();
}

// ===== PROFILE =====
const Profile = {
    get: function () {
        if (State.profile) return State.profile;
        try {
            const data = localStorage.getItem(CONFIG.PROFILE_KEY);
            State.profile = data ? JSON.parse(data) : null;
            return State.profile;
        } catch (e) { return null; }
    },
    save: function (name, avatar, role) {
        const existing = this.get() || {};
        State.profile = {
            name: name || 'Guest',
            role: role || existing.role || 'Viewer',
            avatar: avatar !== undefined ? avatar : (existing.avatar || null),
            created: existing.created || Date.now(),
            lastLogin: Date.now(),
            visits: existing.visits || 1
        };
        try {
            localStorage.setItem(CONFIG.PROFILE_KEY, JSON.stringify(State.profile));
        } catch (e) {
            console.warn('Could not save profile (storage full?):', e);
            Toast.warning('Storage is full — profile photo not saved.');
        }
        this.updateUI();
        return State.profile;
    },
    updateAvatar: function (avatar) {
        const p = this.get() || { name: 'Guest', role: 'Viewer' };
        p.avatar = avatar;
        this.save(p.name, avatar, p.role);
    },
    updateName: function (name) {
        const p = this.get() || { role: 'Viewer' };
        p.name = name;
        this.save(name, p.avatar, p.role);
    },
    clear: function () {
        localStorage.removeItem(CONFIG.PROFILE_KEY);
        State.profile = null;
        this.updateUI();
    },
    updateUI: function () {
        const p = this.get();
        const profileBtn = DOM.profileBtn;
        const ddName = DOM.ddName, ddRole = DOM.ddRole, ddAvatar = DOM.ddAvatar;
        if (p && p.name) {
            profileBtn.innerHTML = '';
            profileBtn.style.backgroundImage = '';
            profileBtn.style.backgroundColor = '';
            if (p.avatar) {
                profileBtn.style.backgroundImage = 'url(' + p.avatar + ')';
                profileBtn.style.backgroundSize = 'cover';
                profileBtn.style.backgroundPosition = 'center';
            } else {
                profileBtn.textContent = Helpers.initials(p.name);
                profileBtn.style.backgroundColor = Helpers.colorFromName(p.name);
            }
            ddName.textContent = Helpers.sanitize(p.name);
            ddRole.textContent = p.role || 'Viewer';
            if (p.avatar) {
                ddAvatar.style.backgroundImage = 'url(' + p.avatar + ')';
                ddAvatar.style.backgroundSize = 'cover';
                ddAvatar.style.backgroundPosition = 'center';
                ddAvatar.textContent = '';
            } else {
                ddAvatar.textContent = Helpers.initials(p.name);
                ddAvatar.style.backgroundColor = Helpers.colorFromName(p.name);
                ddAvatar.style.backgroundImage = '';
            }
        } else {
            profileBtn.innerHTML = '<i class="ri-user-3-line" aria-hidden="true"></i>';
            profileBtn.style.backgroundImage = '';
            profileBtn.style.backgroundColor = '';
            ddName.textContent = 'Guest';
            ddRole.textContent = 'Viewer';
            ddAvatar.textContent = 'G';
            ddAvatar.style.backgroundColor = '#f39c12';
            ddAvatar.style.backgroundImage = '';
        }
        profileBtn.setAttribute('aria-expanded',
            String(DOM.profileDropdown.classList.contains('active')));
    }
};

// ===== VALIDATORS =====
const Validators = {
    name: function (value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Name is required';
        if (trimmed.length < 2) return 'Name must be at least 2 characters';
        if (trimmed.length > CONFIG.MAX_NAME_LENGTH) return 'Name is too long (max 50)';
        if (!/^[a-zA-Z\s\-']+$/.test(trimmed)) return 'Name contains invalid characters';
        return null;
    },
    email: function (value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Please enter a valid email address';
        return null;
    },
    message: function (value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Message is required';
        if (trimmed.length < 10) return 'Message must be at least 10 characters';
        if (trimmed.length > 1000) return 'Message is too long (max 1000)';
        return null;
    }
};

// ===== NAME MODAL =====
function openNameModal() {
    DOM.nameModal.classList.add('active');
    State.isNameModalOpen = true;
    State.panelOpen = true;
    State.openCount++;
    document.body.classList.add('modal-active');
    DOM.nameError.textContent = '';
    setTimeout(function () { DOM.userNameInput.focus(); }, 400);
}

function closeNameModal() {
    DOM.nameModal.classList.remove('active');
    State.isNameModalOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('modal-active');
    if (State.openCount > 0) State.openCount--;
}

DOM.nameForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = DOM.userNameInput.value.trim();
    const err = Validators.name(name);
    if (err) {
        DOM.nameError.textContent = err;
        DOM.userNameInput.setAttribute('aria-invalid', 'true');
        return;
    }
    DOM.userNameInput.setAttribute('aria-invalid', 'false');
    Profile.save(name);
    closeNameModal();
    setTimeout(function () { showWelcomeCard(name); }, 300);
});

DOM.userNameInput.addEventListener('input', function () {
    DOM.nameError.textContent = '';
    DOM.userNameInput.setAttribute('aria-invalid', 'false');
});

// ===== WELCOME CARD =====
function showWelcomeCard(name) {
    const greeting = Helpers.getGreeting();
    DOM.welcomeTitle.textContent = greeting + ', ' + Helpers.sanitize(name) + '! 👋';
    DOM.welcomeAvatar.textContent = Helpers.initials(name);
    DOM.welcomeAvatar.style.backgroundColor = Helpers.colorFromName(name);
    const messages = [
        "We're thrilled to have you at " + SchoolInfo.acr() + " Portal! 🎉",
        "Your journey to excellence starts here! 🌟",
        "Together we learn, grow, and achieve! 📚",
        "Welcome to the " + SchoolInfo.acr() + " family! 💙",
        "Great things await you at " + SchoolInfo.acr() + "! 🏆",
        "🌸 Radhe Radhe! May you shine bright! 💝",
        "Every day is a new opportunity to learn! 🌈",
        "You are now part of something extraordinary! ✨",
        "The future belongs to those who prepare today. 💪",
        "Stay curious, stay inspired! 🔥"
    ];
    DOM.welcomeMessage.textContent = messages[Math.floor(Math.random() * messages.length)];
    DOM.welcomeCard.classList.add('active');
    State.isWelcomeOpen = true;
    State.panelOpen = true;
    State.openCount++;
    document.body.classList.add('welcome-active');
    setTimeout(function () { if (State.isWelcomeOpen) closeWelcomeCard(); }, 6000);
}

function closeWelcomeCard() {
    DOM.welcomeCard.classList.remove('active');
    State.isWelcomeOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('welcome-active');
    if (State.openCount > 0) State.openCount--;
}
DOM.welcomeCloseBtn.addEventListener('click', closeWelcomeCard);

// ===== EDIT NAME MODAL =====
function openEditNameModal() {
    const p = Profile.get();
    DOM.editNameInput.value = p ? p.name || '' : '';
    DOM.editNameError.textContent = '';
    DOM.editNameModal.classList.add('active');
    State.isEditModalOpen = true;
    State.panelOpen = true;
    State.openCount++;
    document.body.classList.add('modal-active');
    setTimeout(function () { DOM.editNameInput.focus(); }, 300);
}

function closeEditNameModal() {
    DOM.editNameModal.classList.remove('active');
    State.isEditModalOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('modal-active');
    if (State.openCount > 0) State.openCount--;
}

DOM.editNameForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = DOM.editNameInput.value.trim();
    const err = Validators.name(name);
    if (err) {
        DOM.editNameError.textContent = err;
        DOM.editNameInput.setAttribute('aria-invalid', 'true');
        return;
    }
    DOM.editNameInput.setAttribute('aria-invalid', 'false');
    const saveBtn = DOM.editNameSaveBtn;
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="ri-loader-4-line" aria-hidden="true"></i> Saving...';
    saveBtn.disabled = true;
    setTimeout(function () {
        Profile.updateName(name);
        closeEditNameModal();
        Toast.success('Name updated successfully! 🎉');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }, 450);
});
DOM.editNameCloseBtn.addEventListener('click', closeEditNameModal);
DOM.editNameCancelBtn.addEventListener('click', closeEditNameModal);
DOM.editNameModal.addEventListener('click', function (e) {
    if (e.target === DOM.editNameModal) closeEditNameModal();
});

DOM.ddEditNameIcon.addEventListener('click', function (e) {
    e.stopPropagation();
    closeProfileDropdown();
    openEditNameModal();
});

// ===== DOCUMENTS TOOLBAR: same delayed hide/show as the header =====
(function () {
    const body = document.getElementById('documentsContainer');
    const bar = DOM.docToolbar;
    if (!body || !bar) return;
    let timer = null, last = 0;
    body.addEventListener('scroll', function () {
        const current = Math.max(0, body.scrollTop);
        clearTimeout(timer);
        timer = setTimeout(function () {
            const focused = DOM.docSearchInput && document.activeElement === DOM.docSearchInput;
            if (current <= 80 || focused) bar.classList.remove('is-hidden');
            else if (current > last + 10) bar.classList.add('is-hidden');
            else if (current < last - 10) bar.classList.remove('is-hidden');
            last = current;
        }, 120);
    }, { passive: true });
})();

// ===== SEARCH =====
function sxChips(list, recent) {
    return '<div class="sq-chips">' + list.map(function (x, i) {
        const q = Array.isArray(x) ? x[0] : x, ico = recent ? '<i class="ri-time-line" aria-hidden="true"></i>' : (Array.isArray(x) ? x[1] : '🔍');
        return '<button type="button" class="sq-chip" style="--i:' + i + '" data-q="' + gxEsc(q) + '"><span class="sq-ico" aria-hidden="true">' + ico + '</span>' + gxEsc(gxPretty(q)) + '</button>';
    }).join('') + '</div>';
}
function searchHome() {
    const rec = gxRecentGet();
    DOM.searchResults.scrollTop = 0;
    DOM.searchResults.innerHTML =
        (rec.length ? '<div class="sx-sec"><h3><i class="ri-time-line" aria-hidden="true"></i>Recent</h3><button type="button" class="sx-link" data-clear-recent="1">Clear</button></div>' + sxChips(rec, true) : '') +
        '<div class="sx-sec"><h3><i class="ri-fire-line" aria-hidden="true"></i>Popular searches</h3></div>' + sxChips(GX_SUGGESTIONS, false);
}
function openSearch() {
    if (State.isSearchOpen) return;
    window.clearTimeout(DOM.searchOverlay._closeAnimationTimer);
    DOM.searchOverlay.classList.remove('is-closing');
    void DOM.searchOverlay.offsetWidth;
    DOM.searchOverlay.classList.add('active');
    State.isSearchOpen = true;
    State.panelOpen = true;
    State.openCount++;
    document.body.classList.add('modal-active', 'search-open');
    DOM.searchInput.value = GX.q || '';
    performSearch(DOM.searchInput.value);
    var isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    window.clearTimeout(DOM.searchOverlay._focusTimer);
    DOM.searchOverlay._focusTimer = window.setTimeout(function () {
        if (!State.isSearchOpen) return;
        try { DOM.searchInput.focus({ preventScroll: true }); } catch (e) { DOM.searchInput.focus(); }
        DOM.searchInput.select();
    }, isTouch ? 360 : 120);
}

function closeSearch() {
    var overlay = DOM.searchOverlay;
    if (!overlay.classList.contains('active') && !overlay.classList.contains('is-closing')) return;
    window.clearTimeout(overlay._focusTimer);
    try { DOM.searchInput.blur(); } catch (e) {}
    overlay.classList.add('is-closing');
    void overlay.offsetWidth;
    overlay.classList.remove('active');
    State.isSearchOpen = false;
    State.panelOpen = false;
    if (State.openCount > 0) State.openCount--;
    window.clearTimeout(overlay._closeAnimationTimer);
    overlay._closeAnimationTimer = window.setTimeout(function () {
        overlay.classList.remove('is-closing');
        document.body.classList.remove('modal-active', 'search-open');
        if (DOM.searchInput) DOM.searchInput.value = '';
    }, 340);
}

DOM.searchOverlay.addEventListener('click', function (e) {
    if (e.target === DOM.searchOverlay) closeSearch();
});

const gxHitHTML = function (it, k, toks, i) {
    const meta = [it.cat, it.date].filter(Boolean).join(' • ');
    return '<div class="search-result-item" role="button" tabindex="0" data-k="' + k + '" style="--i:' + Math.min(i || 0, 8) + '">' +
        '<span class="sri-thumb"><img src="' + gxEsc(it.thumb || it.src) + '" alt="" loading="lazy" decoding="async"></span>' +
        '<div class="sri-text"><h4>' + gxMark(it.caption || it.title || 'School photo', toks) + '</h4>' + (meta ? '<p>' + gxEsc(meta) + '</p>' : '') + '</div>' +
        '<i class="ri-arrow-right-s-line sri-go" aria-hidden="true"></i></div>';
};
function performSearch(query) {
    const q = String(query || '').trim(), box = DOM.searchResults;
    if (!q) { searchHome(); return; }
    if (GX.status === 'loading') { box.innerHTML = '<div class="sx-skel" aria-hidden="true"></div>' + '<div class="sx-skel" aria-hidden="true"></div>' + '<div class="sx-skel" aria-hidden="true"></div>'; return; }
    const toks = gxTok(q), hits = [];
    GX.all.forEach(function (it, k) { if (gxHit(it, toks)) hits.push([it, k]); });
    box.scrollTop = 0;
    if (!hits.length) {
        box.innerHTML = '<div class="sx-empty"><span class="sx-empty-ico"><i class="ri-emotion-sad-line" aria-hidden="true"></i></span><h3>No photos found</h3><p>Nothing matches “' + gxEsc(q) + '”. Try another word, or pick one of these.</p></div>' +
            '<div class="sx-sec"><h3><i class="ri-fire-line" aria-hidden="true"></i>Try these</h3></div>' + sxChips(GX_SUGGESTIONS.slice(0, 6), false);
        return;
    }
    box.innerHTML = '<div class="sx-resbar"><span><b>' + hits.length + '</b> ' + (hits.length === 1 ? 'photo' : 'photos') + ' found</span>' +
        '<button type="button" class="sq-all" data-all="1">View all in gallery <i class="ri-arrow-right-line" aria-hidden="true"></i></button></div>' +
        hits.slice(0, 30).map(function (h, i) { return gxHitHTML(h[0], h[1], toks, i); }).join('');
}
// Apply a caption search to the gallery grid itself and bring the grid into view.
function applyGallerySearch(q) {
    q = String(q || '').trim(); gxRecentAdd(q);
    closeSearch();
    setTimeout(function () {
        GX.q = q; GX.cat = 'all'; gxApply(false);
        const t = gxEl('gxTools'); if (t) t.scrollIntoView({ behavior: gxReduce.matches ? 'auto' : 'smooth', block: 'start' });
    }, 160);
}
// Open one search hit in the photo viewer (the viewer then pages through the matching photos).
function openSearchHit(k) {
    const it = GX.all[k]; if (!it) return;
    const q = DOM.searchInput.value.trim(); gxRecentAdd(q);
    closeSearch();
    setTimeout(function () {
        GX.q = q; GX.cat = 'all'; gxApply(false);
        const i = GX.list.indexOf(it); if (i < 0) return;
        GXV.open(i, DOM.galleryGrid ? DOM.galleryGrid.querySelector('[data-i="' + i + '"]') : null);
    }, 160);
}
DOM.searchResults.addEventListener('click', function (e) {
    if (e.target.closest('[data-clear-recent]')) { gxRecentClear(); searchHome(); return; }
    const chip = e.target.closest('.sq-chip');
    if (chip) { applyGallerySearch(chip.dataset.q); return; }
    if (e.target.closest('.sq-all')) { applyGallerySearch(DOM.searchInput.value); return; }
    const r = e.target.closest('.search-result-item[data-k]');
    if (r) openSearchHit(+r.dataset.k);
});
DOM.searchResults.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const r = e.target.closest('.search-result-item[data-k]');
    if (r) { e.preventDefault(); r.click(); }
});
DOM.searchInput.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const v = DOM.searchInput.value.trim();
    if (v) { DOM.searchInput.blur(); applyGallerySearch(v); }
});
DOM.searchInput.addEventListener('input', function () { performSearch(this.value); });
function clearSearchInput(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!DOM.searchInput) return;
    DOM.searchInput.value = '';
    searchHome();
    DOM.searchInput.focus({ preventScroll: true });
}
if (DOM.searchClearBtn) {
    /* The X closes the entire search card/overlay. Capture the interaction
       before any overlay/document handler can interfere with it. */
    var closeSearchFromButton = function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        if (!State.isSearchOpen) return;
        closeSearch();
    };
    DOM.searchClearBtn.addEventListener('pointerdown', closeSearchFromButton, true);
    DOM.searchClearBtn.addEventListener('touchstart', closeSearchFromButton, { capture: true, passive: false });
    DOM.searchClearBtn.addEventListener('click', closeSearchFromButton, true);
}


// ===== SIDEBAR =====
function openSidebar() {
    if (State.panelOpen && !State.isSidebarOpen) return;
    closeAllPanels(['sidebar']);
    DOM.sidebar.classList.add('active');
    DOM.sidebarOverlay.classList.add('active');
    DOM.menuBtn.setAttribute('aria-expanded', 'true');
    State.isSidebarOpen = true;
    State.panelOpen = true;
    State.openCount++;
    // keep the slide free of layout work: lock page scroll only once the slide has finished
    document.body.classList.add('sidebar-active');
    setTimeout(function () { if (State.isSidebarOpen) document.body.style.overflow = 'hidden'; }, 480);
}

function closeSidebar() {
    DOM.sidebar.classList.remove('active');
    if (!DOM.rightPanel.classList.contains('active')) {
        DOM.sidebarOverlay.classList.remove('active');
        if (!State.isDropdownOpen && !State.isEditModalOpen && !State.isSearchOpen &&
            !State.isThemePresetsOpen &&
            !State.isNameModalOpen && !State.isWelcomeOpen) {
            document.body.style.overflow = '';
        }
    }
    DOM.menuBtn.setAttribute('aria-expanded', 'false');
    State.isSidebarOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('sidebar-active');
    if (State.openCount > 0) State.openCount--;
}

DOM.menuBtn.addEventListener('click', function () {
    State.isSidebarOpen ? closeSidebar() : openSidebar();
});
DOM.sidebarClose.addEventListener('click', closeSidebar);
DOM.sidebarOverlay.addEventListener('click', closeAllPanels);

document.querySelectorAll('.sidebar-links a[data-section]').forEach(function (link) {
    link.addEventListener('click', function () { setTimeout(closeSidebar, 80); });
});
document.querySelectorAll('.sidebar .social-link, .sidebar .action-pill-btn').forEach(function (link) {
    link.addEventListener('click', function () { setTimeout(closeSidebar, 100); });
});

// ===== PROFILE DROPDOWN =====
function toggleProfileDropdown(e) {
    e.stopPropagation();
    if (State.panelOpen && !State.isDropdownOpen) return;
    const isOpen = DOM.profileDropdown.classList.contains('active');
    if (!isOpen) {
        closeAllPanels(['dropdown']);
        DOM.profileDropdown.classList.add('active');
        DOM.profileBtn.setAttribute('aria-expanded', 'true');
        State.isDropdownOpen = true;
        State.panelOpen = true;
        State.openCount++;
        document.body.classList.add('dropdown-active');
    } else { closeProfileDropdown(); }
}

function closeProfileDropdown() {
    DOM.profileDropdown.classList.remove('active');
    DOM.profileBtn.setAttribute('aria-expanded', 'false');
    State.isDropdownOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('dropdown-active');
    if (!State.isSidebarOpen && !State.isNoticeOpen && !State.isDocumentsOpen &&
        !State.isEditModalOpen && !State.isNameModalOpen && !State.isWelcomeOpen &&
        !State.isSearchOpen && !State.isThemePresetsOpen) {
        document.body.style.overflow = '';
    }
    if (State.openCount > 0) State.openCount--;
}

DOM.profileBtn.addEventListener('click', toggleProfileDropdown);
// First outside interaction closes the dropdown; scrolling is allowed on the next gesture.
var headerProfileOutsideTap = false;
var headerProfileTouchPending = false;
var headerProfileBlockTouchGesture = false;
document.addEventListener('pointerdown', function (e) {
    if (!State.isDropdownOpen) return;
    if (e.pointerType === 'touch') { headerProfileTouchPending = !DOM.profileDropdown.contains(e.target); return; }
    if (DOM.profileDropdown.contains(e.target) || DOM.profileBtn.contains(e.target)) return;
    headerProfileOutsideTap = true;
    setTimeout(function () { headerProfileOutsideTap = false; }, 700);
    e.preventDefault();
    closeProfileDropdown();
}, true);
document.addEventListener('touchmove', function (e) {
    if (!headerProfileTouchPending || !State.isDropdownOpen) return;
    headerProfileTouchPending = false;
    closeProfileDropdown();   // close first, and let the same swipe keep scrolling the page
}, { capture: true, passive: true });
document.addEventListener('touchend', function (e) {
    if (headerProfileTouchPending && State.isDropdownOpen) {
        // a plain tap outside: close it and swallow the click so nothing behind reacts
        headerProfileOutsideTap = true;
        setTimeout(function () { headerProfileOutsideTap = false; }, 700);
        if (e.cancelable) e.preventDefault();
        closeProfileDropdown();
    }
    headerProfileTouchPending = false;
    headerProfileBlockTouchGesture = false;
}, { capture: true, passive: false });
document.addEventListener('click', function (e) {
    if (headerProfileOutsideTap) {
        headerProfileOutsideTap = false;
        e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    if (DOM.profileDropdown && !DOM.profileDropdown.contains(e.target) && !DOM.profileBtn.contains(e.target)) {
        if (State.isDropdownOpen) { e.preventDefault(); closeProfileDropdown(); }
    }
    if (!e.target.closest('.doc-menu') && !e.target.closest('.doc-menu-btn')) closeAllDocMenus();
}, true);
document.addEventListener('wheel', function (e) {
    if (State.isDropdownOpen && !DOM.profileDropdown.contains(e.target)) closeProfileDropdown();
}, { capture: true, passive: true });
window.addEventListener('scroll', function () {
    if (State.isDropdownOpen) closeProfileDropdown();
}, { passive: true });

// ===== PROFILE ACTIONS =====
DOM.ddAvatarWrap.addEventListener('click', function (e) {
    e.stopPropagation();
    DOM.avatarUploader.click();
});

DOM.avatarUploader.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
        Toast.error('Image must be less than 15MB');
        DOM.avatarUploader.value = '';
        return;
    }
    if (!file.type.startsWith('image/')) {
        Toast.error('Please select an image file');
        DOM.avatarUploader.value = '';
        return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
            const size = 256;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const min = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
            let out;
            try { out = canvas.toDataURL('image/jpeg', 0.82); }
            catch (err) { out = ev.target.result; }
            Profile.updateAvatar(out);
            Toast.success('Profile photo updated! 📸');
            DOM.avatarUploader.value = '';
            closeProfileDropdown();
        };
        img.onerror = function () {
            Profile.updateAvatar(ev.target.result);
            Toast.success('Profile photo updated! 📸');
            DOM.avatarUploader.value = '';
            closeProfileDropdown();
        };
        img.src = ev.target.result;
    };
    reader.onerror = function () {
        Toast.error('Failed to load image');
        DOM.avatarUploader.value = '';
    };
    reader.readAsDataURL(file);
});

DOM.ddLogoutBtn.addEventListener('click', function () {
    Profile.clear();
    Toast.info('Logged out successfully');
    closeProfileDropdown();
    setTimeout(openNameModal, 500);
});
DOM.ddAdminLogin.addEventListener('click', function (e) {
    // The menu closing triggers a history step back (layer sync); pause it so it cannot cancel this navigation.
    window.__psbsLeaving = true;
    setTimeout(function () { window.__psbsLeaving = false; }, 5000);
    // Native link: the browser itself opens the page, so nothing else can swallow the tap.
    try { closeProfileDropdown(); } catch (err) { /* never let the menu stop the navigation */ }
    // A stored token is only a convenience; admin-dashboard.html validates it with Supabase.
    let adminToken = null;
    try { adminToken = localStorage.getItem('psbs_admin_session_token') || sessionStorage.getItem('psbs_admin_session_token'); } catch (err) { }
    DOM.ddAdminLogin.setAttribute('href', adminToken ? 'admin-dashboard.html' : CONFIG.LOGIN_ADMIN);
});
(function () {
    var qcAdmin = document.getElementById('qcAdminCard');
    if (!qcAdmin) return;
    qcAdmin.addEventListener('click', function (e) {
        e.preventDefault();
        var adminToken = localStorage.getItem('psbs_admin_session_token') || sessionStorage.getItem('psbs_admin_session_token');
        PSBS_nav(adminToken ? 'admin-dashboard.html' : CONFIG.LOGIN_ADMIN);
    });
})();
DOM.ddCalendarBtn.addEventListener('click', function (e) {
    e.preventDefault();
    closeProfileDropdown();
    PSBS_nav(CONFIG.CALENDAR_PAGE);
});

// ===== PROFILE DROPDOWN ACTIONS =====
DOM.ddShareBtn.addEventListener('click', function () {
    Helpers.sharePage();
    closeProfileDropdown();
});

// ===== THEME CONTROLS =====
DOM.headerThemePresetsBtn.addEventListener('click', openThemePresets);
DOM.headerThemeToggleBtn.addEventListener('click', function () {
    const isDark = Helpers.toggleDark();
    Toast.info(isDark ? '🌙 Dark mode enabled' : '☀️ Light mode enabled');
});

// ===== THEME PRESETS =====
const themePresets = [
    { id: 'gold', label: 'Gold', color: '#f39c12' },
    { id: 'cyan', label: 'Cyan', color: '#06b6d4' },
    { id: 'coral', label: 'Coral', color: '#e85d75' },
    { id: 'indigo', label: 'Indigo', color: '#4f46e5' },
    { id: 'red', label: 'Red', color: '#e74c3c' },
    { id: 'rose', label: 'Rose', color: '#e11d48' },
    { id: 'teal', label: 'Teal', color: '#27ae9e' },
    { id: 'yellow', label: 'Yellow', color: '#f1c40f' },
];

let selectedThemePreset = Helpers.getThemePreset();

function renderThemePresets() {
    const grid = DOM.themePresetsGrid;
    let html = '';
    for (let i = 0; i < themePresets.length; i++) {
        const t = themePresets[i];
        const active = t.id === selectedThemePreset ? 'active-theme' : '';
        html += '<div class="theme-option ' + active + '" data-theme-id="' + t.id + '" style="animation: fadeUp 0.4s ' + (i * 35) + 'ms both cubic-bezier(0.16,1,0.3,1);">';
        html += '<div class="theme-swatch" style="background:' + t.color + ';"></div>';
        html += '<div class="theme-name">' + t.label + '</div>';
        html += '<div class="theme-check"><i class="ri-check-line"></i></div>';
        html += '</div>';
    }
    grid.innerHTML = html;
    grid.querySelectorAll('.theme-option').forEach(function (el) {
        el.addEventListener('click', function () {
            grid.querySelectorAll('.theme-option').forEach(function (c) {
                c.classList.remove('active-theme');
            });
            el.classList.add('active-theme');
            selectedThemePreset = el.getAttribute('data-theme-id');
        });
    });
}

function openThemePresets() {
    if (State.panelOpen && !State.isThemePresetsOpen) return;
    closeAllPanels(['themePresets']);
    renderThemePresets();
    DOM.themePresetsModal.classList.add('active');
    State.isThemePresetsOpen = true;
    State.panelOpen = true;
    State.openCount++;
    document.body.classList.add('modal-active');
}

function closeThemePresets() {
    DOM.themePresetsModal.classList.remove('active');
    State.isThemePresetsOpen = false;
    State.panelOpen = false;
    document.body.classList.remove('modal-active');
    if (State.openCount > 0) State.openCount--;
}

DOM.themePresetsCloseBtn.addEventListener('click', closeThemePresets);
DOM.themePresetsModal.addEventListener('click', function (e) {
    if (e.target === DOM.themePresetsModal) closeThemePresets();
});

DOM.themePresetsApplyBtn.addEventListener('click', function () {
    if (!selectedThemePreset) { Toast.warning('Please select a theme first.'); return; }
    Helpers.setThemePreset(selectedThemePreset);
    const found = themePresets.find(function (p) { return p.id === selectedThemePreset; });
    Toast.success('🎨 Theme applied: ' + (found ? found.label : selectedThemePreset));
    closeThemePresets();
});

// ===== HEADER SCROLL =====
let headerScrollTimer = null;
let headerLastScrollTop = 0;

const handleHeaderScroll = function () {
    const current = window.pageYOffset || document.documentElement.scrollTop;
    if (DOM.fabTop) {
        DOM.fabTop.classList.toggle('show', current > 400);
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        DOM.fabTop.style.setProperty('--scroll-pct', Math.min(100, Math.round((current / maxScroll) * 100)));
    }

    /* header follows the finger live: see assets/shared/psbs-pager-child.js (the old delayed hide/show toggle was removed) */
};

window.addEventListener('scroll', handleHeaderScroll, { passive: true });

// ===== CLOSE ALL PANELS =====
function closeAllPanels(exclude) {
    exclude = Array.isArray(exclude) ? exclude : [];
    if (exclude.indexOf('dropdown') === -1) closeProfileDropdown();
    if (exclude.indexOf('sidebar') === -1) closeSidebar();
    if (exclude.indexOf('rightpanel') === -1) RightPanel.close();
    if (exclude.indexOf('edit') === -1) closeEditNameModal();
    if (exclude.indexOf('search') === -1) closeSearch();
    if (exclude.indexOf('themePresets') === -1) closeThemePresets();
    closeAllDocMenus();

    if (!DOM.sidebar.classList.contains('active') &&
        !DOM.rightPanel.classList.contains('active')) {
        DOM.sidebarOverlay.classList.remove('active');
    }

    if (!State.isSidebarOpen && !State.isNoticeOpen &&
        !State.isDocumentsOpen && !State.isDropdownOpen && !State.isEditModalOpen &&
        !State.isNameModalOpen && !State.isWelcomeOpen && !State.isSearchOpen &&
        !State.isThemePresetsOpen) {
        document.body.style.overflow = '';
        document.body.classList.remove('modal-active', 'sidebar-active', 'right-panel-active',
            'dropdown-active', 'welcome-active');
    }
}

// ===== BACK BUTTON =====
// Every open overlay owns one history entry (pushed right after the user's tap, so Android Chrome honours it).
// Back closes the top-most overlay; closing with ✕ / outside tap quietly removes that entry again.
(function () {
    var depth = 0, ignore = false, timer = 0, ignoreTimer = 0;
    function fabEl() { return document.querySelector('.doc-search-fab'); }
    var layers = [
        { open: function () { return !!(window.__sbPm && window.__sbPm.isOpen()); }, close: function () { window.__sbPm.close(); } },
        { open: function () { return State.isThemePresetsOpen; }, close: function () { closeThemePresets(); } },
        { open: function () { return State.isSearchOpen; }, close: function () { closeSearch(); } },
        { open: function () { var f = fabEl(); return !!(f && f.classList.contains('expanded')); },
          close: function () { var f = fabEl(); if (f) f.classList.remove('expanded'); if (DOM.docSearchInput) DOM.docSearchInput.blur(); } },
        { open: function () { return State.isWelcomeOpen; }, close: function () { closeWelcomeCard(); } },
        { open: function () { return State.isEditModalOpen; }, close: function () { closeEditNameModal(); } },
        { open: function () { return State.isNameModalOpen; }, close: function () { closeNameModal(); } },
        { open: function () { return RightPanel._isOpen; }, close: function () { RightPanel.close(); } },
        { open: function () { return State.isSidebarOpen; }, close: function () { closeSidebar(); } },
        { open: function () { return State.isDropdownOpen; }, close: function () { closeProfileDropdown(); } }
    ];
    function openNow() {
        var n = 0;
        for (var i = 0; i < layers.length; i++) { try { if (layers[i].open()) n++; } catch (e) {} }
        return n;
    }
    function sync() {
        if (window.__psbsLeaving) return;   /* never step history back while a link is navigating away */
        var n = openNow();
        if (n > depth) {
            while (depth < n) { depth++; history.pushState({ psbsLayer: depth }, ''); }
        } else if (n < depth) {
            var d = depth - n;
            depth = n;
            ignore = true;
            clearTimeout(ignoreTimer);
            ignoreTimer = setTimeout(function () { ignore = false; }, 600);
            history.go(-d);
        }
    }
    function schedule() { clearTimeout(timer); var so = document.getElementById('searchOverlay'); timer = setTimeout(sync, so && (so.classList.contains('active') || so.classList.contains('is-closing')) ? 420 : 0); }
    window.addEventListener('popstate', function () {
        if (ignore) { ignore = false; clearTimeout(ignoreTimer); return; }
        if (depth > 0) depth--;
        for (var i = 0; i < layers.length; i++) {
            try { if (layers[i].open()) { layers[i].close(); break; } } catch (e) {}
        }
        schedule();
    });
    new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    ['pointerup', 'touchend', 'click', 'keyup'].forEach(function (ev) {
        document.addEventListener(ev, function () { setTimeout(sync, 80); setTimeout(sync, 380); }, true);
    });
})();

// ============================================================
// OUTER SWIPE GESTURES
// ============================================================
const Gestures = {
    init: function () {
        document.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
        document.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
        document.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: true });
        document.addEventListener('touchcancel', this.onTouchEnd.bind(this), { passive: true });
    },
    _computeEdgeHint: function () {
        return; /* edge hints are hidden; skip the needless style work on every touch */
        if (!DOM.edgeHintRight || !DOM.edgeHintLeft) return;
        const rightOpen = DOM.rightPanel.classList.contains('active');
        const sidebarOpen = DOM.sidebar.classList.contains('active');
        DOM.edgeHintRight.classList.toggle('show', !rightOpen);
        DOM.edgeHintLeft.classList.toggle('show', !sidebarOpen && !rightOpen);
    },
    onTouchStart: function (e) {
        this._computeEdgeHint();
        if (State.isSearchOpen) return;
        const touch = e.touches[0];
        State.touchStartX = touch.clientX;
        State.touchStartY = touch.clientY;
        State.touchCurrentX = State.touchStartX;
        State.touchCurrentY = State.touchStartY;
        State.isDragging = false;
        State.isDraggingSidebar = false;
        State.isDraggingRightPanel = false;
        State.verticalSwipeLock = false;
        State.touchStartT = Date.now();
        State.noSwipe = !!(e.target.closest && e.target.closest('input,textarea,select,iframe,.doc-toolbar-scroll,[data-no-swipe]'));
        var inPanel = !!(DOM.rightPanel && DOM.rightPanel.contains(e.target) && DOM.rightPanel.classList.contains('active'));
        if (!State.noSwipe && !inPanel) {
            for (var n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
                if (n.scrollWidth > n.clientWidth + 4) {
                    var ox = getComputedStyle(n).overflowX;
                    if (ox === 'auto' || ox === 'scroll') { State.noSwipe = true; break; }
                }
            }
        }
        State.touchInsideRightPanel = !!(DOM.rightPanel && DOM.rightPanel.contains(e.target) &&
            DOM.rightPanel.classList.contains('active'));
    },
    onTouchMove: function (e) {
        if (State.isSearchOpen) return;
        if (State.touchInsideRightPanel) return;

        const touch = e.touches[0];
        State.touchCurrentX = touch.clientX;
        State.touchCurrentY = touch.clientY;
        const deltaX = State.touchCurrentX - State.touchStartX;
        const deltaY = State.touchCurrentY - State.touchStartY;
        if (!State.isDragging && Math.abs(deltaY) > Math.abs(deltaX) * 0.7 && Math.abs(deltaY) > 6) { State.verticalSwipeLock = true; return; }
        if (State.verticalSwipeLock) return;

        const isSidebarOpen = DOM.sidebar.classList.contains('active');
        const isRightOpen = DOM.rightPanel.classList.contains('active');

        if (!State.isDragging && Math.abs(deltaX) > 10) {
            State.isDragging = true;
                                /* swipe-to-open menu / notices removed: they open from their buttons; the pages themselves swipe now */
            if (isSidebarOpen && deltaX < 0) State.isDraggingSidebar = true;
            else if (isRightOpen && deltaX > 0) State.isDraggingRightPanel = true;
            else return;
        }

        if (State.isDraggingSidebar && DOM.sidebar) {
            e.preventDefault();
            const W = DOM.sidebar.offsetWidth || 300;
            const base = isSidebarOpen ? 0 : -W;
            const tx = Helpers.clamp(base + deltaX, -W, 0);
            const p = 1 - (Math.abs(tx) / W);
            DOM.sidebar.style.setProperty('transition', 'none', 'important');
            DOM.sidebar.style.transform = 'translateX(' + tx + 'px) scale(' + (0.96 + 0.04 * p).toFixed(4) + ')';
            DOM.sidebar.style.opacity = String(0.4 + 0.6 * p);
            DOM.sidebar.style.borderRadius = '0 ' + (18 * p).toFixed(2) + 'px ' + (18 * p).toFixed(2) + 'px 0';
            DOM.sidebarOverlay.style.opacity = String(0.85 * p);
            DOM.sidebarOverlay.style.visibility = 'visible';
        }

        if (State.isDraggingRightPanel && DOM.rightPanel) {
            e.preventDefault();
            const W = DOM.rightPanel.offsetWidth || 300;
            const base = isRightOpen ? 0 : W;
            const tx = Helpers.clamp(base + deltaX, 0, W);
            const p = 1 - (tx / W);
            DOM.rightPanel.style.setProperty('transition', 'none', 'important');
            DOM.rightPanel.style.transform = 'translateX(' + tx + 'px) scale(' + (0.96 + 0.04 * p).toFixed(4) + ')';
            DOM.sidebarOverlay.style.opacity = String(0.85 * p);
            DOM.sidebarOverlay.style.visibility = 'visible';
        }

        if (State.isDragging) {
            DragTrail.show(State.touchCurrentX, State.touchCurrentY);
        }
    },
    onTouchEnd: function () {
        const deltaX = State.touchCurrentX - State.touchStartX;
        const threshold = CONFIG.SWIPE_THRESHOLD;

        const isSidebarOpen = DOM.sidebar.classList.contains('active');
        const isRightOpen = DOM.rightPanel.classList.contains('active');

        const wasDraggingSidebar = State.isDraggingSidebar;
        const wasDraggingRightPanel = State.isDraggingRightPanel;
        const verticalLock = State.verticalSwipeLock;

        if (DOM.sidebar) {
            DOM.sidebar.style.transition = '';
            DOM.sidebar.style.transform = '';
            DOM.sidebar.style.opacity = '';
            DOM.sidebar.style.borderRadius = '';
        }
        if (DOM.rightPanel) {
            DOM.rightPanel.classList.remove('dragging');
            DOM.rightPanel.style.transition = '';
            DOM.rightPanel.style.transform = '';
            DOM.rightPanel.style.opacity = '';
        }
        if (DOM.sidebarOverlay) {
            DOM.sidebarOverlay.style.opacity = '';
            DOM.sidebarOverlay.style.visibility = '';
        }
        DragTrail.hide();

        State.isDragging = false;
        State.isDraggingSidebar = false;
        State.isDraggingRightPanel = false;
        State.verticalSwipeLock = false;
        State.noSwipe = false;
        State.touchInsideRightPanel = false;

        if (verticalLock) return;
        var quick = (Date.now() - (State.touchStartT || 0)) < 260 && Math.abs(deltaX) > 16;
        if (Math.abs(deltaX) <= Math.min(threshold, 32) && !quick) return;

        if (wasDraggingSidebar) {
            if (!isSidebarOpen && deltaX > 0) openSidebar();
            else if (isSidebarOpen && deltaX < 0) closeSidebar();
        }
        if (wasDraggingRightPanel) {
            if (!isRightOpen && deltaX < 0) RightPanel.open(RightPanel.getLast());
            else if (isRightOpen && deltaX > 0) RightPanel.close();
        }
    }
};
Gestures.init();

setTimeout(function () {
    Gestures._computeEdgeHint();
    setTimeout(function () {
        if (DOM.edgeHintRight) DOM.edgeHintRight.classList.remove('show');
        if (DOM.edgeHintLeft) DOM.edgeHintLeft.classList.remove('show');
    }, 2600);
}, 1200);

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        State.isSearchOpen ? closeSearch() : openSearch();
        return;
    }
    if (e.key === 'Escape') {
        if (document.querySelector('.doc-menu')) { closeAllDocMenus(); return; }
        if (State.isEditModalOpen) closeEditNameModal();
        else if (State.isWelcomeOpen) closeWelcomeCard();
        else if (State.isDropdownOpen) closeProfileDropdown();
        else if (RightPanel._isOpen) RightPanel.close();
        else if (State.isSidebarOpen) closeSidebar();
        else if (State.isNameModalOpen) closeNameModal();
        else if (State.isSearchOpen) closeSearch();
        else if (State.isThemePresetsOpen) closeThemePresets();
        else closeAllPanels();
    }
    if (e.altKey && e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const links = $$('.sidebar-links a[data-section]');
        if (links[idx]) {
            links[idx].click();
            const id = links[idx].getAttribute('data-section');
            const target = document.getElementById(id);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                closeAllPanels();
            }
        }
    }
});

// ===== SECTION ANIMATIONS =====
if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
        for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) entries[i].target.classList.add('visible');
        }
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.section').forEach(function (s) { sectionObserver.observe(s); });
}

// ===== SCROLL SPY =====
const navLinks = $$('.sidebar-links a[data-section]');
const sections = [];
navLinks.forEach(function (link) {
    const sectionId = link.getAttribute('data-section');
    const el = document.getElementById(sectionId);
    if (el) sections.push({ id: sectionId, element: el, link: link });
});

// ---- Own PC scroll indicator: a right-edge dot rail synced to sections ----
var pcScrollDotsEl = null, pcScrollDotButtons = [];
(function buildPcScrollDots() {
    if (!sections.length) return;
    pcScrollDotsEl = document.createElement('nav');
    pcScrollDotsEl.id = 'pcScrollDots';
    pcScrollDotsEl.setAttribute('aria-label', 'Page section indicator');
    pcScrollDotsEl.innerHTML = sections.map(function (s) {
        var label = (s.link.querySelector('.nav-title') || {}).textContent || s.id;
        return '<button type="button" class="psd-dot" data-id="' + s.id + '" data-label="' + label + '" aria-label="Go to ' + label + '"></button>';
    }).join('');
    document.body.appendChild(pcScrollDotsEl);
    pcScrollDotButtons = Array.prototype.slice.call(pcScrollDotsEl.querySelectorAll('.psd-dot'));
    pcScrollDotsEl.addEventListener('click', function (e) {
        const btn = e.target.closest('.psd-dot');
        if (!btn) return;
        const el = document.getElementById(btn.getAttribute('data-id'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
})();

var lastActiveSectionId = null;
function updateActiveSection() {
    const pos = (window.pageYOffset || document.documentElement.scrollTop) + (window.innerHeight * 0.35);
    const atBottom = (window.innerHeight + window.pageYOffset) >=
        document.documentElement.scrollHeight - 50;
    let active = null;
    if (atBottom && sections.length) active = sections[sections.length - 1];
    else {
        for (let i = 0; i < sections.length; i++) {
            if (pos >= sections[i].element.offsetTop - 50) active = sections[i];
        }
    }
    if (!active && sections.length) active = sections[0];
    for (let i = 0; i < sections.length; i++) {
        sections[i].link.classList.toggle('active', active && sections[i].id === active.id);
    }
    if (pcScrollDotButtons.length) {
        pcScrollDotButtons.forEach(function (dot) {
            dot.classList.toggle('active', !!active && dot.getAttribute('data-id') === active.id);
        });
    }
    // 19. Keep the sidebar's own scroll position following the highlighted link,
    // so the active item never drifts out of view as the page section changes.
    if (active && active.id !== lastActiveSectionId) {
        lastActiveSectionId = active.id;
        if (active.link && typeof active.link.scrollIntoView === 'function') {
            active.link.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
    }
}
window.addEventListener('scroll', Helpers.debounce(updateActiveSection, 50), { passive: true });
window.addEventListener('resize', Helpers.debounce(updateActiveSection, 100), { passive: true });
setTimeout(updateActiveSection, 100);

// ===== FAB =====
DOM.fabTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== FOOTER YEAR =====
if (DOM.footerYear) DOM.footerYear.textContent = new Date().getFullYear();

// ===== INIT =====
// 11. Discourage password-manager / autofill suggestion bars on every text field,
// including ones rendered later (faculty search, contact form, etc.).
function hardenInputsAgainstAutofill(root) {
    (root || document).querySelectorAll('input, textarea').forEach(function (el) {
        if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'file' || el.type === 'submit') return;
        el.setAttribute('autocomplete', 'off');
        el.setAttribute('autocorrect', 'off');
        el.setAttribute('autocapitalize', 'off');
        el.setAttribute('spellcheck', 'false');
        el.setAttribute('aria-autocomplete', 'none');
        el.setAttribute('data-autofill', 'off');
        el.setAttribute('data-lpignore', 'true');
        el.setAttribute('data-1p-ignore', 'true');
        el.setAttribute('data-bwignore', 'true');
        el.setAttribute('data-form-type', el.getAttribute('data-form-type') || 'other');
    });
}
hardenInputsAgainstAutofill(document);
document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches('input, textarea')) return;
    if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'file' || el.type === 'submit') return;
    el.setAttribute('autocomplete', 'off');
    el.setAttribute('autocorrect', 'off');
    el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false');
    el.setAttribute('aria-autocomplete', 'none');
});

async function init() {
    Helpers.applyTheme();
    Helpers.setThemePreset(Helpers.getThemePreset());
    Profile.updateUI();

    RightPanel.current = null;
    const lastTab = RightPanel.getLast();
    DOM.panelSlider.setAttribute('data-active', lastTab);
    DOM.rightPanel.setAttribute('data-active-tab', lastTab);
    DOM.panelSlider.style.transform = '';
    lockPanelViewport();

    await Promise.all([
        fetchSchoolInfo(),
        fetchNotices(),
        fetchGallery(),
        fetchDocuments()
    ]);

    updateDocTabBadge();

    const profile = Profile.get();
    if (!profile || !profile.name) {
        /* three pages are alive at once: only the page you are looking at asks for the name */
        PSBS_whenActive(function () { var q = Profile.get(); if (!q || !q.name) openNameModal(); }, 600);
    } else if (PSBS_once('welcome-back')) {
        setTimeout(function () {
            Toast.info('👋 Welcome back, ' + profile.name + '!');
        }, 1000);
    }

    setupRealtime();
    NoticeManager.updateBadge();
    updateActiveSection();

    Helpers.log('🌸 Radhe Radhe! PSBS Portal ready.');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

/* ===== 4. Enhancement layer ===== */
try {
    /* =====================================================================
       PSBS ENHANCEMENT LAYER (progressive — the page works without it)
       ===================================================================== */
    (function () {
        'use strict';
        var d = document;
        function $(s, r) { return (r || d).querySelector(s); }
        function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
        function esc(t) { return Helpers.sanitize(t); }
        function safe(fn) { try { return fn(); } catch (e) { if (window.console) console.warn('[PSBS+]', e); } }

        /* ---------- 1. Scroll progress + header shadow (one rAF-throttled listener) ---------- */
        var bar = $('#scrollProgress'), hdr = $('.header'), ticking = false;
        function onScroll() {
            ticking = false;
            var h = d.documentElement;
            var y = window.pageYOffset || h.scrollTop;
            var max = h.scrollHeight - h.clientHeight;
            if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
            if (hdr) hdr.classList.toggle('is-scrolled', y > 8);
        }
        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
        }, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        onScroll();

        /* ---------- 2. Quick actions (hero, quick cards, ticker, footer, sidebar, header) ---------- */
        var actions = {
            notices: function () { RightPanel.open('notice'); },
            documents: function () { RightPanel.open('documents'); },
            search: function () { openSearch(); }
        };
        function afterSidebar(fn) {
            if (State.isSidebarOpen) { closeSidebar(); setTimeout(fn, 160); } else { fn(); }
        }
        d.addEventListener('click', function (e) {
            var qa = e.target.closest('[data-qa]');
            if (qa) {
                var f = actions[qa.getAttribute('data-qa')];
                if (f) { e.preventDefault(); safe(f); }
                return;
            }
            var sq = e.target.closest('[data-sq]');
            if (sq) {
                var g = actions[sq.getAttribute('data-sq')];
                if (g) { e.preventDefault(); afterSidebar(function () { safe(g); }); }
            }
        });
        var hs = $('#headerSearchBtn');
        if (hs) hs.addEventListener('click', function () { State.isSearchOpen ? closeSearch() : openSearch(); });
        if (typeof window.renderDocuments === 'function') {
            var _rd = window.renderDocuments;
            window.renderDocuments = function () {
                var r = _rd.apply(this, arguments);
                safe(function () {
                    var n = (State.documents || []).length, s = $('#qcDocSub');
                    if (s) s.textContent = n ? n + (n === 1 ? ' file' : ' files') : 'Notes & files';
                });
                return r;
            };
        }
        var nb = $('#noticeBadge'), qb = $('#qcNoticeBadge');
        function syncBadge() {
            if (!nb || !qb) return;
            var t = nb.textContent.trim();
            qb.hidden = nb.classList.contains('hidden-badge') || !t || t === '0';
            qb.textContent = t;
        }
        if (nb && window.MutationObserver) {
            new MutationObserver(syncBadge).observe(nb, { attributes: true, childList: true, characterData: true, subtree: true });
        }
        syncBadge();

    })();
} catch (err) {
    console.warn('[psbs] section 4 failed:', err);
}

/* ===== 6. Keyboard-aware layout ===== */
try {
    (function(){
      var vv=window.visualViewport, root=document.documentElement;
      function upd(){
        if(!vv) return;
        var kb=Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        root.style.setProperty('--kb', (kb>80?kb:0)+'px');
      }
      if(vv){ vv.addEventListener('resize',upd); vv.addEventListener('scroll',upd); upd(); }
      function isField(t){ return t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.type!=='file'; }
      document.addEventListener('focusin',function(e){
        var t=e.target; if(!isField(t)) return;
        [150,350,600].forEach(function(d){
          setTimeout(function(){
            if(document.activeElement===t) t.scrollIntoView({block:'center',behavior:'smooth'});
          },d);
        });
      });
      document.addEventListener('focusout',function(){ setTimeout(upd,100); });
    })();
} catch (err) {
    console.warn('[psbs] section 6 failed:', err);
}

/* ===== 8. Tab glider ===== */
try {
    (function(){
      var bar=document.querySelector('.right-panel .panel-tabbar'); if(!bar)return;
      var panel=document.getElementById('rightPanel'), slider=document.getElementById('panelSlider');
      var nTab=bar.querySelector('[data-panel-tab="notice"]'), dTab=bar.querySelector('[data-panel-tab="documents"]');
      if(!nTab||!dTab)return;
      var g=document.createElement('span'); g.className='tab-glider'; g.setAttribute('aria-hidden','true'); bar.insertBefore(g,bar.firstChild);
      var dragP=null, last='', geo=null;
      if(window.ResizeObserver){var ro=new ResizeObserver(function(){last='';geo=null;}); ro.observe(bar); ro.observe(nTab); ro.observe(dTab);}
      function curP(){
        if(dragP!==null)return dragP;
        var v=parseFloat(dTab.style.getPropertyValue('--swipe-p'));
        if(!isNaN(v))return v;
        return dTab.classList.contains('active')?1:0;
      }
      function paint(){
        if(last===''||!geo){geo={nl:nTab.offsetLeft,dl:dTab.offsetLeft,nw:nTab.offsetWidth,dw:dTab.offsetWidth};}
        var p=curP(), x=geo.nl+(geo.dl-geo.nl)*p, w=geo.nw+(geo.dw-geo.nw)*p;
        var key=x.toFixed(1)+'|'+w.toFixed(1);
        if(key!==last&&w>0){last=key;g.style.width=w+'px';g.style.transform='translateX('+x+'px)';}
      }
      /* the highlight only needs updating while the panel is open: no always-running frame loop, no layout reads when closed */
      var gliding=false;
      function loop(){ if(panel&&panel.classList.contains('active')||dragP!==null){ paint(); requestAnimationFrame(loop); } else gliding=false; }
      function kick(){ if(!gliding){ gliding=true; requestAnimationFrame(loop); } }
      window.addEventListener('resize',function(){ last=''; geo=null; if(panel&&panel.classList.contains('active')) paint(); });   /* no layout reads while the panel is closed */
      if(panel)new MutationObserver(function(){ last=''; geo=null; if(panel.classList.contains('active')){ paint(); kick(); } }).observe(panel,{attributes:true,attributeFilter:['class']});
      if(panel&&panel.classList.contains('active')) kick();
      paint();

      // finger-drag the highlight across the dock
      var down=false,moved=false,sx=0,suppress=false;
      var startP=0,travel=60,lastX=0,t0=0,tgtP=0,raf=0;
      function tick(){
        raf=0; if(!down||!moved)return;
        var cur=dragP===null?startP:dragP; cur+= (tgtP-cur)*0.2; if(Math.abs(tgtP-cur)<0.002)cur=tgtP;
        dragP=cur; tint(cur);
        if(slider)slider.style.transform='translateX('+(-50*cur).toFixed(2)+'%)';
        paint();
        if(cur!==tgtP) raf=requestAnimationFrame(tick);
      }
      function pFromX(cx){
        return Math.max(0,Math.min(1,startP+(cx-sx)/travel));
      }
      function tint(p){nTab.style.setProperty('--swipe-p',(1-p).toFixed(3));dTab.style.setProperty('--swipe-p',p.toFixed(3));}
      bar.addEventListener('pointerdown',function(e){
        if(e.pointerType==='mouse'&&e.button!==0)return;
        down=true;moved=false;sx=lastX=e.clientX;t0=Date.now();startP=curP();
        var ra=nTab.getBoundingClientRect(), rb=dTab.getBoundingClientRect();
        travel=Math.max(40,((rb.left+rb.width/2)-(ra.left+ra.width/2))*0.75); tgtP=startP; raf=0; /* short travel = faster switching */
        try{bar.setPointerCapture(e.pointerId);}catch(_){}
      });
      bar.addEventListener('pointermove',function(e){
        if(!down)return;
        if(!moved&&Math.abs(e.clientX-sx)<2)return;
        if(!moved){moved=true;bar.classList.add('is-dragging');if(slider)slider.style.transition='none';}
        lastX=e.clientX;tgtP=pFromX(e.clientX); if(dragP===null)dragP=startP;
        if(!raf)raf=requestAnimationFrame(tick);
      });
      function end(e){
        if(!down)return;down=false;
        if(!moved)return;
        var p=dragP===null?curP():dragP, target=p>0.5?'documents':'notice';
        var dir0=lastX-sx; if(Math.abs(dir0)>=5){ target=dir0>0?'documents':'notice'; }
        var fdx=lastX-sx; if(Date.now()-t0<450&&Math.abs(fdx)>=4) target=fdx>0?'documents':'notice'; /* quick flick, same direction the highlight moves */
        if(raf){cancelAnimationFrame(raf);raf=0;}
        suppress=true;setTimeout(function(){suppress=false;},400);
        dragP=null;bar.classList.remove('is-dragging');
        nTab.style.removeProperty('--swipe-p');dTab.style.removeProperty('--swipe-p');
        if(slider){slider.style.transition='';slider.style.transform='';}
        var btn=target==='documents'?dTab:nTab;
        if(!btn.classList.contains('active')){suppress=false;btn.click();suppress=true;}
        last='';paint();
      }
      bar.addEventListener('pointerup',end);
      bar.addEventListener('pointercancel',end);
      bar.addEventListener('click',function(e){if(suppress){e.stopPropagation();e.preventDefault();}},true);
    })();
} catch (err) {
    console.warn('[psbs] section 8 failed:', err);
}

/* ===== 9. Premium menu ===== */
try {
    (function(){
      var $=function(i){return document.getElementById(i)};
      function sync(){
        var n=$('ddName'),r=$('ddRole'),a=$('ddAvatar');
        if(n&&$('sbName'))$('sbName').textContent=n.textContent;
        if(r&&$('sbRole'))$('sbRole').textContent=r.textContent;
        if(a&&$('sbAvatar')){ var sa=$('sbAvatar'), bi=a.style.backgroundImage, im=a.querySelector('img'), u=(bi&&bi!=='none')?bi:((im&&im.src)?'url("'+im.src+'")':'');
          if(u){ sa.textContent=''; sa.style.setProperty('background-image',u,'important'); sa.style.setProperty('background-size','cover','important'); sa.style.setProperty('background-position','center','important'); }
          else { ['background-image','background-size','background-position'].forEach(function(p){sa.style.removeProperty(p);}); sa.innerHTML=a.innerHTML; } }
        var dark=document.body.classList.contains('dark'), sw=$('sbDarkBtn');
        if(sw)sw.setAttribute('aria-checked',dark?'true':'false');
      }
      function closeThen(fn){
        var c=document.querySelector('.sidebar-close'); if(c)c.click();
        setTimeout(fn,260);
      }
      document.addEventListener('DOMContentLoaded',function(){
        sync();
        var mo=new MutationObserver(sync);
        ['ddName','ddRole','ddAvatar'].forEach(function(i){var e=$(i);if(e)mo.observe(e,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style']});});
        mo.observe(document.body,{attributes:true,attributeFilter:['class']});
        /* profile card now opens the in-menu popover (section 23) */
        var t=$('sbThemesBtn'); if(t)t.addEventListener('click',function(){closeThen(function(){var e=$('headerThemePresetsBtn'); if(e)e.click();});});
        var d=$('sbDarkBtn'); if(d)d.addEventListener('click',function(){var e=$('headerThemeToggleBtn'); if(e)e.click(); setTimeout(sync,50);});
      });
    })();
} catch (err) {
    console.warn('[psbs] section 9 failed:', err);
}

/* ===== 10. Panel sync ===== */
try {
    (function(){
      var panel=document.getElementById('rightPanel'); if(!panel)return;
      var src=panel.querySelector('.panel-header-source');
      var t=panel.querySelector('[data-docs-title]'), p=panel.querySelector('[data-docs-sub]');
      if(!src||!t||!p)return;
      var st=src.querySelector('#rightPanelSubtitle');
      function sync(){
        if(panel.getAttribute('data-active-tab')==='documents' && st && st.textContent) p.textContent=st.textContent;
      }
      new MutationObserver(sync).observe(src,{childList:true,characterData:true,subtree:true});
      new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['data-active-tab']});
    })();
} catch (err) {
    console.warn('[psbs] section 10 failed:', err);
}

/* ===== 11. Filter glider ===== */
try {
    (function(){
      var wrap=document.getElementById('docFilters'); if(!wrap)return;
      var g=document.createElement('span'); g.className='filter-glider'; g.setAttribute('aria-hidden','true'); wrap.insertBefore(g,wrap.firstChild);
      function btns(){return [].slice.call(wrap.querySelectorAll('.doc-filter'));}
      function activeBtn(){return wrap.querySelector('.doc-filter.active')||btns()[0];}
      function place(b){ if(!b||!b.offsetWidth)return; g.style.width=b.offsetWidth+'px'; g.style.transform='translateX('+b.offsetLeft+'px)'; }
      function sync(){ if(!dragging) place(activeBtn()); }
      var dragging=false,moved=false,sx=0,startX=0,curX=0,tgtX=0,raf=0,suppress=false,pickBtn=null;
      new MutationObserver(sync).observe(wrap,{subtree:true,attributes:true,attributeFilter:['class']});
      if(window.ResizeObserver) new ResizeObserver(sync).observe(wrap);
      window.addEventListener('resize',sync); setTimeout(sync,0); setTimeout(sync,400);
      function nearest(x){ var bs=btns(),best=bs[0],bd=1e9; bs.forEach(function(b){var d=Math.abs(b.offsetLeft+b.offsetWidth/2-x); if(d<bd){bd=d;best=b;}}); return best; }
      function tick(){
        raf=0; if(!dragging||!moved)return;
        curX+=(tgtX-curX)*0.25; if(Math.abs(tgtX-curX)<0.4)curX=tgtX;
        g.style.transform='translateX('+curX.toFixed(1)+'px)';
        if(curX!==tgtX) raf=requestAnimationFrame(tick);
      }
      wrap.addEventListener('pointerdown',function(e){
        if(e.pointerType==='mouse'&&e.button!==0)return;
        var a=activeBtn(); if(!a)return;
        dragging=true;moved=false;sx=e.clientX;startX=a.offsetLeft;curX=startX;tgtX=startX;wrap._pid=e.pointerId;
      });
      wrap.addEventListener('pointermove',function(e){
        if(!dragging)return;
        if(!moved&&Math.abs(e.clientX-sx)<3)return;
        if(!moved){moved=true;wrap.classList.add('is-dragging');try{wrap.setPointerCapture(wrap._pid);}catch(_){}}
        var bs=btns(),first=bs[0],last=bs[bs.length-1],w=g.offsetWidth;
        tgtX=Math.max(first.offsetLeft,Math.min(last.offsetLeft+last.offsetWidth-w,startX+(e.clientX-sx)));
        var nb=nearest(tgtX+w/2);
        if(nb!==pickBtn){ if(pickBtn)pickBtn.classList.remove('pick'); pickBtn=nb; nb.classList.add('pick'); }
        if(!raf)raf=requestAnimationFrame(tick);
      });
      function end(){
        if(!dragging)return; dragging=false;
        if(raf){cancelAnimationFrame(raf);raf=0;}
        if(!moved)return;
        suppress=true;setTimeout(function(){suppress=false;},350);
        wrap.classList.remove('is-dragging');
        var target=pickBtn||activeBtn(); if(pickBtn){pickBtn.classList.remove('pick');pickBtn=null;}
        if(target&&!target.classList.contains('active')){suppress=false;target.click();suppress=true;}
        place(target);
      }
      wrap.addEventListener('pointerup',end); wrap.addEventListener('pointercancel',end);
      wrap.addEventListener('click',function(e){if(suppress){e.stopPropagation();e.preventDefault();}},true);
    })();
} catch (err) {
    console.warn('[psbs] section 11 failed:', err);
}

/* ===== 12. Docs search FAB ===== */
try {
    (function(){
      var panel=document.getElementById('rightPanel'); if(!panel)return;
      var wrap=panel.querySelector('.doc-search-wrap'), input=document.getElementById('docSearchInput');
      if(!wrap||!input)return;
      var fab=document.createElement('div'); fab.className='doc-search-fab';
      var btn=document.createElement('button'); btn.type='button'; btn.className='dsf-btn'; btn.setAttribute('aria-label','Search documents'); btn.innerHTML='<i class="ri-search-2-line" aria-hidden="true"></i>';
      fab.appendChild(btn); fab.appendChild(wrap);
      var hdr=panel.querySelector('.panel-pane[data-pane="documents"] .panel-scroll-header')||panel; hdr.style.position='relative'; hdr.appendChild(fab);   /* moves the existing search box, so its logic is unchanged */
      function open(){ fab.classList.add('expanded'); setTimeout(function(){try{input.focus({preventScroll:true});}catch(_){input.focus();}},180); }
      btn.addEventListener('click',open);
      function clearClose(){
        if(input.value){ input.value=''; input.dispatchEvent(new Event('input',{bubbles:true})); }
        fab.classList.remove('expanded');
      }
      /* keyboard closes (input loses focus) -> search clears and closes */
      input.addEventListener('blur',function(){
        setTimeout(function(){ if(document.activeElement!==input && fab.classList.contains('expanded')) clearClose(); },150);
      });
      /* Android: hiding the keyboard with Back doesn't always blur, so watch the viewport too */
      if(window.visualViewport){
        var baseH=window.visualViewport.height;
        window.visualViewport.addEventListener('resize',function(){
          var h=window.visualViewport.height;
          if(h>baseH)baseH=h;
          if(fab.classList.contains('expanded') && document.activeElement===input && h>=baseH-40 && input._kbWasOpen){ input._kbWasOpen=false; input.blur(); }
          else if(h<baseH-120){ input._kbWasOpen=true; }
        });
      }
      /* while search is open, the cross closes the search first (not the whole panel) */
      var cross=document.getElementById('rightPanelClose'), swallow=false;
      if(cross){
        ['pointerdown','touchstart','mousedown'].forEach(function(ev){
          cross.addEventListener(ev,function(){ if(fab.classList.contains('expanded')){ swallow=true; setTimeout(function(){swallow=false;},700); } },true);
        });
        cross.addEventListener('click',function(e){
          if(swallow||fab.classList.contains('expanded')){ e.stopImmediatePropagation(); e.preventDefault(); swallow=false; clearClose(); try{input.blur();}catch(_){} }
        },true);
      }
      new MutationObserver(function(){ if(panel.getAttribute('data-active-tab')!=='documents'){ input.blur(); fab.classList.remove('expanded'); } else if(input.value.trim()){ fab.classList.add('expanded'); } })
        .observe(panel,{attributes:true,attributeFilter:['data-active-tab']});
    })();
} catch (err) {
    console.warn('[psbs] section 12 failed:', err);
}

/* ===== 13. Scrolling panel headers ===== */
try {
    (function(){
      /* sidebar: put the existing ✕ back inside the scrolling header */
      var sb=document.querySelector('.sidebar'), sbClose=sb&&sb.querySelector('.sidebar-close'), sbHead=sb&&sb.querySelector('.sidebar-header');
      if(sbClose&&sbHead) sbHead.appendChild(sbClose);
      /* right panel: docs header gets the real ✕, notices header gets a twin that triggers it */
      var panel=document.getElementById('rightPanel'); if(!panel)return;
      var real=document.getElementById('rightPanelClose');
      var heads=panel.querySelectorAll('.panel-pane>.panel-scroll-header');
      var nHead=heads[0], dHead=heads[1];
      if(real&&dHead) dHead.appendChild(real);
      if(real&&nHead){
        var twin=document.createElement('button'); twin.type='button'; twin.className='notice-close'; twin.setAttribute('aria-label','Close panel');
        twin.innerHTML='<i class="ri-close-large-line" aria-hidden="true"></i>';
        twin.addEventListener('click',function(){ real.click(); });
        nHead.appendChild(twin);
      }
    })();
} catch (err) {
    console.warn('[psbs] section 13 failed:', err);
}

/* ===== 15. Final system layer ===== */
try {
    (function () {
        // Pause decorative infinite animations while the tab is hidden (saves battery/CPU).
        var root = document.documentElement;
        function sync() { root.classList.toggle('psbs-idle', document.hidden); }
        document.addEventListener('visibilitychange', sync, { passive: true });
        sync();
        // Keep aria-selected / aria-current in step with the visual active state.
        function syncAria() {
            document.querySelectorAll('.doc-filter').forEach(function (b) {
                b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
            });
            document.querySelectorAll('.sidebar-links a[data-section]').forEach(function (a) {
                if (a.classList.contains('active')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            });
        }
        var filters = document.getElementById('docFilters');
        if (filters) filters.addEventListener('click', function () { requestAnimationFrame(syncAria); });
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('.sidebar-links a')) requestAnimationFrame(syncAria);
        }, { passive: true });
        syncAria();
        // Keep the first document clear of the floating search card, whatever its height.
        var tb = document.getElementById('docToolbar');
        if (tb) {
            var setPad = function () {
                var h = tb.offsetHeight;
                if (h > 0) root.style.setProperty('--doc-toolbar-pad', (h - 16) + 'px');
            };
            setPad();
            if (window.ResizeObserver) new ResizeObserver(setPad).observe(tb);
            window.addEventListener('resize', setPad, { passive: true });
        }
    })();
} catch (err) {
    console.warn('[psbs] section 15 failed:', err);
}

/* ===== 16. Performance layer ===== */
try {
    (function(){
      var h=document.documentElement;
      try{
        var c=navigator.connection||{};
        var weak=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||c.saveData||/(^|-)2g$/.test(c.effectiveType||'');
        if(weak)h.classList.add('psbs-lite');
      }catch(e){}
      document.addEventListener('visibilitychange',function(){h.classList.toggle('psbs-tab-hidden',document.hidden);});
      function init(){
        if(!('IntersectionObserver' in window))return;
        var bg=document.querySelector('.hero-premium-bg');
        var hero=bg&&(bg.closest('section')||bg.parentElement);
        if(!hero)return;
        new IntersectionObserver(function(en){
          hero.classList.toggle('psbs-offscreen',!en[0].isIntersecting);
        },{rootMargin:'80px'}).observe(hero);
      }
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
    })();
} catch (err) {
    console.warn('[psbs] section 16 failed:', err);
}

/* ===== 17. Panels polish ===== */
try {
    (function(){
      var fab=document.querySelector('.doc-search-fab'); if(!fab)return;
      var btn=fab.querySelector('.dsf-btn'), input=document.getElementById('docSearchInput');
      if(btn){
        btn.setAttribute('aria-expanded','false');
        btn.setAttribute('aria-controls','docSearchInput');
        new MutationObserver(function(){
          btn.setAttribute('aria-expanded',fab.classList.contains('expanded')?'true':'false');
        }).observe(fab,{attributes:true,attributeFilter:['class']});
      }
      /* Esc inside the search box clears and collapses it, without closing the whole panel */
      if(input) input.addEventListener('keydown',function(e){
        if(e.key==='Escape'){ e.stopPropagation(); input.blur(); }
      });
    })();
} catch (err) {
    console.warn('[psbs] section 17 failed:', err);
}

/* ===== 18. Pinned close button ===== */
try {
    (function(){
      var panel=document.getElementById('rightPanel'), real=document.getElementById('rightPanelClose');
      if(!panel||!real)return;
      /* put the real ✕ back on the panel itself and drop the scrolling twin (it only forwarded clicks to the real one) */
      panel.querySelectorAll('.panel-scroll-header>.notice-close').forEach(function(b){ if(b!==real) b.remove(); });
      if(real.parentNode!==panel){
        var vp=panel.querySelector('.panel-viewport');
        panel.insertBefore(real,vp||panel.firstChild);
      }
      /* mark the filter pill as "stuck" once it reaches the top, so CSS can make room for the ✕ beside it */
      var pane=panel.querySelector('.panel-pane[data-pane="documents"]'), tb=pane&&pane.querySelector(':scope>.doc-toolbar');
      if(!pane||!tb)return;
      var mark=document.createElement('div'); mark.setAttribute('aria-hidden','true'); mark.style.cssText='height:0;margin:0;padding:0;pointer-events:none';
      pane.insertBefore(mark,tb);
      var raf=0;
      function check(){
        raf=0;
        var lim=parseFloat(getComputedStyle(tb).top)||0;
        var stuck=mark.getBoundingClientRect().top-pane.getBoundingClientRect().top<=lim+0.5;
        if(stuck!==tb.classList.contains('psbs-stuck')) tb.classList.toggle('psbs-stuck',stuck);
      }
      pane.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(check); },{passive:true});
      window.addEventListener('resize',check,{passive:true});
      check();
    })();
} catch (err) {
    console.warn('[psbs] section 18 failed:', err);
}

/* ===== 20. Image fallbacks ===== */
try {
    /* If an image file can't be loaded (e.g. the HTML was opened alone from a file manager, so logo.png / school.jpg / principal.jpg
       aren't next to it), swap in a tidy placeholder instead of showing broken-image alt text. Working images are never touched. */
    (function(){
      function svg(inner,vb){ return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'">'+inner+'</svg>'); }
      var LOGO=svg('<circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="88" fill="#c0272d"/><circle cx="100" cy="100" r="70" fill="#fff"/><path d="M100 48l44 76H56z" fill="none" stroke="#1b7a3a" stroke-width="6"/><path d="M100 152l-44-76h88z" fill="none" stroke="#1b7a3a" stroke-width="6"/><text x="100" y="112" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="#c0272d">PSBS</text>','0 0 200 200');
      var CAMPUS=svg('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdebc8"/><stop offset="1" stop-color="#f6c76b"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><rect x="170" y="150" width="260" height="170" rx="6" fill="#fff" opacity=".9"/><rect x="150" y="130" width="300" height="30" rx="6" fill="#d68910"/><rect x="270" y="220" width="60" height="100" fill="#d68910" opacity=".8"/><rect x="195" y="190" width="48" height="48" rx="4" fill="#f6c76b"/><rect x="357" y="190" width="48" height="48" rx="4" fill="#f6c76b"/>','0 0 600 400');
      var PERSON=svg('<rect width="150" height="150" fill="#fdebc8"/><circle cx="75" cy="58" r="26" fill="#d68910" opacity=".85"/><path d="M24 150c4-34 26-52 51-52s47 18 51 52z" fill="#d68910" opacity=".85"/>','0 0 150 150');
      function pick(img){
        var a=(img.getAttribute('alt')||'').toLowerCase(), c=img.className||'';
        if(/logo/.test(a)||/logo/.test(c)||a==='') return LOGO;
        if(/campus|school/.test(a)) return CAMPUS;
        if(/principal|teacher|faculty|staff/.test(a)) return PERSON;
        return CAMPUS;
      }
      function fix(img){
        if(!img||img.tagName!=='IMG'||img.getAttribute('data-psbs-fb'))return;
        if((img.currentSrc||img.src||'').indexOf('data:')===0)return;
        if(!img.getAttribute('data-retry') && /\/storage\/v1\/object\/public\//.test(img.src)){ img.setAttribute('data-retry','1'); img.src=img.src.split('?')[0]+'?r='+Date.now(); return; }
        var loc=img.getAttribute('data-local');
        if(loc&&!img.getAttribute('data-local-tried')){ img.setAttribute('data-local-tried','1'); img.src=loc; return; }
        img.setAttribute('data-psbs-fb','1');
        img.removeAttribute('srcset'); img.removeAttribute('loading');
        img.src=pick(img);
      }
      document.addEventListener('error',function(e){ fix(e.target); },true);   /* image errors don't bubble, so listen in the capture phase */
      function sweep(){ var l=document.images; for(var i=0;i<l.length;i++){ if(l[i].complete&&l[i].naturalWidth===0&&l[i].getAttribute('src')) fix(l[i]); } }
      window.addEventListener('load',sweep); setTimeout(sweep,1500);
    })();
} catch (err) {
    console.warn('[psbs] section 20 failed:', err);
}

/* ===== 21. Smooth reveal ===== */
try {
    (function () {
      if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.reveal').forEach(function (el) {
          el.classList.add('is-visible');
        });
        return;
      }
      var revealItems = document.querySelectorAll('.reveal:not(.is-visible)');
      if (!revealItems.length) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      revealItems.forEach(function (el) { observer.observe(el); });
    })();
} catch (err) {
    console.warn('[psbs] section 21 failed:', err);
}
    
/* ===== 22. Edit-name modal: live avatar preview + counter ===== */
try {
    (function () {
      var modal = document.getElementById('editNameModal'), input = document.getElementById('editNameInput');
      var av = document.getElementById('enAvatar'), cnt = document.getElementById('enCount');
      if (!modal || !input || !av) return;
      function paint() {
        var v = input.value.trim(), p = Profile.get() || {};
        cnt.textContent = input.value.length + '/50';
        if (p.avatar) { av.style.backgroundImage = 'url(' + p.avatar + ')'; av.textContent = ''; }
        else {
          av.style.backgroundImage = '';
          av.textContent = Helpers.initials(v || p.name || 'Guest');
          av.style.background = v ? Helpers.colorFromName(v) : '';
        }
      }
      input.addEventListener('input', function () {
        paint(); av.classList.add('pop'); setTimeout(function () { av.classList.remove('pop'); }, 160);
      });
      new MutationObserver(function () { if (modal.classList.contains('active')) setTimeout(paint, 0); })
        .observe(modal, { attributes: true, attributeFilter: ['class'] });
    })();
} catch (err) {
    console.warn('[psbs] section 22 failed:', err);
}

/* ===== 23. In-menu profile popover ===== */
try {
    (function () {
      var $ = function (i) { return document.getElementById(i); };
      var card = $('sbProfileCard'), menu = $('sbProfileMenu'), sb = document.querySelector('.sidebar');
      if (!card || !menu || !sb) return;
      function fill() {
        var a = $('sbpAvatar'), src = $('sbAvatar'), p = (typeof Profile !== 'undefined' && Profile.get()) || {};
        $('sbpName').textContent = ($('sbName') || {}).textContent || 'Guest';
        $('sbpRole').textContent = ($('sbRole') || {}).textContent || 'Viewer';
        if (p.avatar) { a.style.backgroundImage = 'url(' + p.avatar + ')'; a.textContent = ''; }
        else { a.style.backgroundImage = ''; a.textContent = src ? src.textContent : 'G'; }
      }
      var menuCloseTimer = null;
      function open() {
        if (menuCloseTimer) { clearTimeout(menuCloseTimer); menuCloseTimer = null; }
        fill(); menu.hidden = false; menu.classList.remove('is-leaving');
        menu.classList.remove('is-entering'); void menu.offsetWidth; menu.classList.add('is-entering');
        card.setAttribute('aria-expanded', 'true');
        setTimeout(function () { menu.classList.remove('is-entering'); }, 650);
        setTimeout(function () { document.dispatchEvent(new Event('keyup')); }, 0);
        setTimeout(function () { if (isOpen()) menu.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
      }
      function close() {
        var was = !menu.hidden;
        if (!was) return;
        if (menuCloseTimer) clearTimeout(menuCloseTimer);
        menu.classList.remove('is-entering'); menu.classList.add('is-leaving');
        card.setAttribute('aria-expanded', 'false');
        menuCloseTimer = setTimeout(function () {
          menu.hidden = true; menu.classList.remove('is-leaving'); menuCloseTimer = null;
        }, 240);
        setTimeout(function () { document.dispatchEvent(new Event('keyup')); }, 0);
      }
      function isOpen() { return !menu.hidden && !menu.classList.contains('is-leaving'); }
      card.addEventListener('click', function (e) { e.stopPropagation(); isOpen() ? close() : open(); });
      var outsideTap = false, touchPending = false, blockTouchGesture = false;
      function outside(e) { return isOpen() && !menu.contains(e.target) && !card.contains(e.target); }
      // First outside gesture dismisses the popover and is blocked; a later gesture can scroll.
      document.addEventListener('pointerdown', function (e) {
        if (!isOpen()) return;
        if (e.pointerType === 'touch') { touchPending = !menu.contains(e.target) && !card.contains(e.target); return; }
        if (!outside(e)) return;
        outsideTap = true;
        setTimeout(function () { outsideTap = false; }, 700);
        e.preventDefault(); close();
      }, true);
      document.addEventListener('touchmove', function (e) {
        if (!touchPending || !isOpen()) return;
        touchPending = false;
        close();   // close first, and let the same swipe keep scrolling the menu
      }, { capture: true, passive: true });
      document.addEventListener('touchend', function (e) {
        if (touchPending && isOpen()) {
          outsideTap = true; setTimeout(function () { outsideTap = false; }, 700);
          if (e.cancelable) e.preventDefault();
          close();
        }
        touchPending = false; blockTouchGesture = false;
      }, { capture: true, passive: false });
      document.addEventListener('click', function (e) {
        if (outsideTap) {
          outsideTap = false; e.preventDefault(); e.stopImmediatePropagation(); return;
        }
        if (outside(e)) { outsideTap = true; close(); e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      document.addEventListener('wheel', function (e) {
        if (isOpen() && !menu.contains(e.target)) close();
      }, { capture: true, passive: true });
      var sbScrollEl = sb.querySelector('.sidebar-scroll');
      if (sbScrollEl) sbScrollEl.addEventListener('scroll', function () { if (isOpen()) close(); }, { passive: true });
      window.addEventListener('blur', close);
      window.__sbPm = { isOpen: isOpen, close: close };
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); } }, true);
      new MutationObserver(function () { if (!sb.classList.contains('active') && isOpen()) close(); })
        .observe(sb, { attributes: true, attributeFilter: ['class'] });
      function afterClose(fn) {
        close();
        var narrow = !window.matchMedia('(min-width:1200px)').matches;
        if (narrow) { closeSidebar(); setTimeout(fn, 260); } else fn();
      }
      menu.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pm]'); if (!b) return;
        var k = b.getAttribute('data-pm');
        if (k === 'photo') { close(); $('avatarUploader').click(); }
        else if (k === 'name') afterClose(openEditNameModal);
        else if (k === 'admin') afterClose(function () { $('ddAdminLogin').click(); });
        else if (k === 'logout') afterClose(function () { $('ddLogoutBtn').click(); });
      });
    })();
} catch (err) {
    console.warn('[psbs] section 23 failed:', err);
}


/* ===== swipe pages: name / photo / logout done on one page shows on the others at once ===== */
try {
    window.addEventListener('storage', function (e) {
        if (e.key !== CONFIG.PROFILE_KEY) return;
        State.profile = null;
        Profile.updateUI();
        var q = Profile.get();
        if (q && q.name && State.isNameModalOpen) closeNameModal();
    });
} catch (err) { console.warn('[psbs] profile sync failed:', err); }
