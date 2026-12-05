PSBS site – structure
  *.html            page markup only (boot veil + theme-init stay inline on purpose)
  assets/css/       per-page stylesheets in the original cascade order; adjacent patch layers are merged into *-bundle-N.css (each layer is marked by a "/* ===== name ===== */" header)
  assets/js/        per-page scripts, in the original execution order
  assets/shared/    blocks that were identical on several pages (edit once)
Keep the folder layout when uploading; the HTML links to assets/ by relative path.
To change one page's look, edit its file in assets/css/. Patch layers are still
separate files (psbs-*.css), so each can be reviewed and merged away individually.

No autofill: assets/shared/no-autofill.js (loaded first in every page) sets autocomplete=off on all forms and fields, including ones created later.

Menu performance: assets/shared/menu-perf.css (loaded last) + tab-glider fix in each page script.

Gallery viewer: assets/css/gallery-viewer.css (design) + zoom rules in assets/js/gallery-site-script.js.

Style clean-up: 255 always-overridden dashboard rules removed (see STYLES.md).

Calendar: Jump to date sheet + Holidays only filter (calendar-calendar-script.js, calendar-actions.css).

Calendar: day buttons "Add to calendar" and "Share" removed; Jump sheet uses styled Nepali/English pickers.

Calendar: removed the four info cards and the Jump-to-date option; month picker groups months by year (4 per row).

OFFLINE MODE (public pages: index, gallery, calendar)
  Files: sw.js (site root!), manifest.webmanifest, icon-512.png, icon-maskable-512.png, assets/shared/offline.js
  - Works on the live site when it is served over HTTPS. Upload sw.js next to index.html.
  - The pages, styles and scripts are stored on the phone on the first visit; every successful Supabase read
    (notices, calendar, school info, faculty, gallery) is saved and used when the internet is gone.
  - The admin pages are never stored and are online-only.
  - When you publish a new version of the site, change VERSION at the top of sw.js so visitors receive it.
  - On localhost offline mode is OFF (so your edits are never hidden by a saved copy). To test it locally,
    run  localStorage.psbs_sw_dev='1'  in the browser console and reload; set it to '0' (or clear it) to switch off again.

SWIPE PAGES (Home <-> Gallery <-> Calendar)
  index.html is now the swipe shell: it holds home.html, gallery.html and calendar.html side by side in a native scroll-snap pager
  (same mechanism as the admin quick-action cards), preloaded so swiping never reloads. Edit the real pages in home.html / gallery.html / calendar.html.
  - assets/shared/psbs-pager-child.js (loaded first in each of the three pages): opens the shell when a page is visited alone, turns links
    between the three pages into slides, sends admin/login links to the full window, tells the shell when a menu/panel/popup is open
    (the pager then ignores sideways drags) and keeps dark mode + colour theme identical on all pages.
  - Swipe-to-open for the menu and the Notices panel was removed (they open from their buttons). Swiping them closed still works.
  - To open one page alone for debugging add ?standalone=1, e.g. gallery.html?standalone=1
  - New page address forms: index.html (Home), index.html#gallery, index.html#calendar. Change VERSION in sw.js on every publish.

SHARED HEADER (one real header, never moves sideways)
  - header.html is the one header. index.html shows it above the sliding pages, so page swiping cannot move it. It is a live copy of the
    visible page's own header; taps are passed to that page's real buttons (menu, search, notices, profile, theme). The profile menu still drops
    from the page itself. Each page's own header is invisible while the shared one is shown, and appears again only while that page's
    menu / panel / popup is open (the shared header hides then).
  - Scrolling up/down moves the header by exactly the distance the page moves and it stays wherever the scroll stops (no timers).
    The old delayed hide/show (class "header-hidden") was removed from the three page scripts and CSS.
  - A sideways drag that starts on the header also changes the page. The page-dots indicator was removed.
  - To change the header design edit the Home header in home.html / index-site-styles.css; header.html copies it automatically.

NO NAME PROMPT: the first-visit name modal, the welcome card and the Logout menu item were removed from home/gallery/calendar (HTML, JS and CSS). Every visitor starts as "Guest"; the name can still be changed with "Edit name" in the profile menu.

PULL TO REFRESH (soft): assets/shared/psbs-pager-child.js no longer reloads the window. It calls window.PSBS_softRefresh() (defined at the bottom of each page script), which re-reads notices, school info (+ faculty on Home, gallery on Gallery, calendar on Calendar). Each fetcher skips the redraw when the data is unchanged (PSBS_same), so only new content updates; the header is never touched and the spinner slides out from under it. Offline: it keeps the saved content and shows a short notice. If a page has no PSBS_softRefresh, the old full reload is used as a fallback.
Main menu (hamburger button, sidebar and its links) removed from Home, Gallery and Calendar; scripts keep inert stand-ins so nothing else breaks. Bump VERSION in sw.js on publish.

DOCUMENTS FEATURE REMOVED: the Documents panel/tab, its search + filters, its CSS and JS were removed from Home, Gallery, Calendar and the Admin dashboard (sidebar link, quick-add card, panel tab, editor form, realtime listener). The Notices panel is now a single pane. Bump VERSION in sw.js on publish (done: v13).

NO SCROLLBARS: assets/shared/no-scrollbar.css (linked last in every page, incl. admin) hides all side scroll indicators; scrolling still works. VERSION in sw.js bumped to v14.

SWIPE vs SCROLL: while a page is scrolling up/down (finger or momentum, or a touch that starts during momentum / moves vertically) sideways paging is switched off (#pager.vlock in index.html; vscroll/vhold in PSBS_SHELL; touch tracking in psbs-pager-child.js). Once the scroll stops, swiping changes pages again. VERSION v15.

NOTICES AS A SWIPE PAGE (Notice <-> Home <-> Gallery <-> Calendar): the Notice Board is no longer a slide-in panel. notice.html is a fourth page in the swipe shell, placed to the left of Home (Home is still the page that opens first). It reuses calendar-site-script.js for all notice loading/rendering/realtime/badge logic; assets/css/notice-page.css lays the old panel out as a normal scrolling page and assets/js/notice-page.js marks notices read while the page is shown. The bell button (and any other "open notices" action) slides to the Notice page (psbs-pager-child.js). Address: index.html#notice. The old panel markup is still inside home/gallery/calendar.html but is no longer reachable. VERSION v16.
Header bell/notice icon hidden (assets/shared/no-notice-icon.css, linked in all pages + header.html). VERSION v17.
Notice page swipe fix: notice-page.css overrides the old panel's touch-action: pan-y; heading icon hidden. VERSION v18.
Clean-up pass: removed a stray CSS fragment in calendar-actions.css (it swallowed the next rule), removed an empty script in index.html, notice.html is a region not a modal dialog. VERSION v19.

HEADER NOW SCROLLS NATIVELY (v20): each page's own header is position:absolute at the top of its page (psbs-pager-child.js), so the browser itself moves it exactly with the finger, up and down, and it stays wherever scrolling stops. The shared header in index.html is only shown (and the page headers hidden, class html.psbs-swiping) while pages slide sideways, so the header still never travels sideways. The old script-driven header following (shell.hdr / --hy) was removed; the SHARED HEADER notes above about following the scroll are superseded.

HEADER (v21): each page moves its own header inside the page (psbs-pager-child.js): it follows the finger by exactly the scrolled distance, hides on the way down, comes straight back on any upward scroll from anywhere on the page, and stays where the finger stops. The shared header in index.html is only shown while pages slide sideways (it copies the page's current offset via PSBS_hy). Supersedes the v20 note.

HEADER (v22, supersedes v20/v21 notes): the header is moved by the browser's own scrolling so it keeps exactly the page's pace. psbs-pager-child.js only switches its mode at direction changes: shown = position:fixed; first move down = pinned to the page where it was (absolute) and scrolls away with it; first move up = parked just above the screen and pulled in with the page from anywhere, stopping where the finger stops; fully shown = fixed again. Shared header in index.html is still only shown while pages slide sideways (offset from PSBS_hy).

HEADER (v28): logo + "Pabitra" left, profile right. The shared header in index.html slides up while scrolling down and returns when scrolling up (hdrScroll in the shell), so it never glitches while swiping between pages. Style it in assets/shared/psbs-header.css. The "Viewer" tag is in the profile menu (#ddRole).
LOADING (v26): the shell re-loads a page whose styles/scripts did not arrive (twice at most, plus a 10 s watchdog). sw.js now serves css/js from the copy stored for the current VERSION (no half-old, half-new pages) - bump VERSION on every publish.

ADMIN: refresh buttons removed from every section; pull down from the top refreshes the current section (assets/js/admin-pull-refresh.js).
ADMIN: swipe between sections REMOVED (admin-swipe-pages.js + its CSS deleted). Sections open from the Overview cards/menu like before; device Back from any section returns to Overview (popstate handler in admin-dashboard-script-18.js), then Exit/Stay card. loadRecords keeps a per-collection cache so sections open without a blank flash.
HEADER (v54): the shared header follows the page exactly and stays where scrolling stops (the old snap-to-hidden/shown after 140 ms was removed in hScroll, index.html).
NET NOTICE (v55): offline.js shows English 'You are offline' / 'Back online' pills that hide after 3.5 s; on reconnect each page runs PSBS_softRefresh() at once so notices update instantly.
HEADER (v56): exact collapsing-header rule in hScroll (index.html): moves by the page's distance, comes back on any upward scroll, never more hidden than scrolled (exact at the top), stays where scrolling stops; scroll range is clamped in psbs-pager-child.js (no rubber-band moves).
NET NOTICE (v57): the offline / back-online pill is drawn once by the shell (offline.js now also loaded in index.html); pages only refresh their own content.
EDGE STRETCH (v58): a slight elastic stretch (max 14px, the page itself stretches, no gap) at the left of Notices, right of Calendar and top/bottom of every page: child touch logic in psbs-pager-child.js, frame movement in PSBS_SHELL.stretch (index.html).
SMOOTH (v61): page change work (header copy, leave/activate, aria) runs after the strip settles; animations in all pages rest while swiping and in off-screen pages always (html.psbs-moving / psbs-off); scroll range measured every 300 ms instead of per frame; stretch exits early mid-page.
ADMIN = SITE FEATURES: compact public-style header (psbs-header.css + admin-header-same.css), header scroll rule identical to the pages (assets/js/admin-header-scroll.js), pull-down refresh + slight top/bottom stretch (admin-pull-refresh.js), English offline/back-online notice with instant refresh (admin-net-notice.js).
PERFORMANCE (v63): assets/shared/psbs-perf.css (linked last in home, gallery, calendar, notice, header) removes backdrop blur from the header and scrolling cards, blur filters from the nebula orbs and hero glows, big card shadows, and most will-change. Icon font and the Calendar/Notice extra fonts load without blocking the first paint. psbs-pager-child.js now owns the ONE scroll listener per page (window.PSBS_onScroll(fn)); the section-highlight work uses it and does nothing while the page is off-screen. sw.js opens the saved page at once on repeat visits and refreshes it in the background.
LEAN CLEANUP (v75): the unused _src/ folder (stale, never served) and the icon-192.png / apple-touch-icon.png copies were removed; the manifest and iPhone icon now use icon-512.png. Dead CSS selectors/rules, overridden duplicate declarations, unused @keyframes/custom properties and 10 unused JS functions were removed; admin scripts were whitespace-minified. Public page CSS/JS in assets/ are the working source files (minified, names unchanged).
SHELL LOADING (v64): index.html now starts only Home first. The other three pages start 250 ms after Home has loaded (2.5 s on weak phones / data saver). A real swipe (more than 8 px) still loads them at once. Before, the initial scroll to Home started all four at once.
SIDEBAR (v67): on screens 1000 px and wider, index.html shows a left sidebar (logo, Home, Notices, Gallery, Calendar, Admin) and the pages use all the remaining width; the page header there keeps only the profile button (psbs-perf.css). Under 1000 px nothing changes: full-width swipe pages. Sidebar markup is <aside id="side"> and its CSS is the @media (min-width:1000px) block in index.html; --side-w sets its width. This replaces the earlier centred-column idea.

BIG SCREENS (1000 px and wider): there is NO sidebar. The header is full width and shows the page names next to the icons (Notice, Home, Gallery, Calendar; CSS at the end of header.html). The pages are full width so hero backgrounds reach both edges, and each page keeps its own side spacing. The old 280 px desktop "rail" offset inside the pages is switched off (:root{--rail:0px!important} at the end of index/gallery/calendar-site-styles.css). Under 1000 px nothing changes (icons only).

NATIVE OVERSCROLL (v82): the hard-coded elastic edge stretch (EDGE STRETCH v58) was removed: touch tracking in psbs-pager-child.js, PSBS_SHELL.stretch in index.html and the matching block in admin-pull-refresh.js (admin pull-down refresh itself is kept). Pages now use the browser's default scrolling/overscroll, so there is no per-touchmove JavaScript transform on the page frames. Supersedes the v58 note.


HEADER NAME (v84): school name in the header uses var(--primary) and Fraunces (end of assets/shared/psbs-header.css); name-growth breakpoints widened slightly for the wider serif.

NATIVE HEADER (v86, supersedes the v22/v28/v54/v56 header notes and the v83/v85 notes): each page's own header now scrolls with the page, moved by the browser itself, so it can never lag. psbs-pager-child.js only acts when the scroll direction changes: shown = position:fixed; first move down = pinned to the page where it was (position:absolute, --psbs-top) so it scrolls away with the page; first move up = parked just above the screen and pulled in with the page from anywhere, stopping where the finger stops; fully shown (or at the very top) = fixed again. The shared header in index.html is shown ONLY while pages slide sideways (class on #hdr, html.psbs-swiping on the pages): it stands at the page's current offset (window.PSBS_hy()), so the header never travels sideways, and the page's own header takes over again at the same spot when the slide ends. Month drag / photo viewer locks no longer touch the header. VERSION v86.

HEADER HOLD (v87): the shared header now takes over the moment a finger touches the page (psbs-pager-child.js touchstart -> PSBS_SHELL.hold), before any sideways movement can start, so the page's own header never slides with the pages. It is handed back to the page's native header as soon as the gesture is clearly vertical, and 380 ms after the finger lifts (so taps on header buttons still reach the page's real buttons). It also stays on while the strip is moving, as in v86.

ACTIVE ICON (v88): the highlighted page icon in the shared header now switches when a swipe is 35% of the way to the next page (setActive in index.html; it switches back if you drag back) and immediately when an icon is tapped, instead of after the strip settles. Its colour fade is 90 ms (end of assets/shared/psbs-header.css).

ADMIN STAYS SIGNED IN (v89): the admin session token is now always kept in localStorage on login (before, an unticked "Remember me" used sessionStorage, which the installed app clears every time it closes; the box now only remembers the e-mail), and the browser is asked for persistent storage. The dashboard (admin-dashboard-script-17.js) no longer deletes the token when the session check fails because of the network (offline, dropped connection, app resumed): it shows "Can't reach the server" with a Try again button and continues by itself when the connection returns. The token is only removed when the server itself rejects it (session ended / logged out). The login page forwards straight to the dashboard when a token is already saved (add ?relogin=1 to the login address to see the form anyway).

PC HEADER (v90): the desktop (>=768px) header rules — logo, school name, labelled page buttons — only existed in header.html (the shared header). Since v86 the page's own header is what you normally see, so on PC it showed the mobile layout (no logo/name, unlabelled round buttons). The same rules are now injected into every public page by psbs-pager-child.js (raised specificity so the page stylesheet cannot override them).

HEADER BLUR (v91): the header is a light frosted glass again — 86% surface colour with a soft blur (14px) of whatever scrolls under it (psbs-pager-child.js; the shared header in header.html uses the same colour so the swap during swipes is invisible). Skipped on devices running in lite mode (html.psbs-lite). Change the 86% / 14px values to make it more or less blurry.

ADMIN HEADER = PUBLIC HEADER (v92): the admin header now behaves and looks like the public one. assets/js/admin-header-scroll.js was rewritten: no more script-driven --hy transform (which trailed the page); the header scrolls natively with the page using the same fixed / pinned / parked states (class psbs-habs, --psbs-top), and stays put while the profile menu is open. assets/css/admin-header-same.css adds the same frosted glass (86% + 14px blur) as the public pages; the school name already shares the primary-colour Fraunces style from psbs-header.css. The admin keeps its own buttons (theme presets, theme toggle, profile).

ADMIN: NO DARK MODE (v93): dark mode was removed from the admin panel (dashboard + login): the toggle buttons (#headerThemeToggleBtn, #themeToggle), the theme logic in admin-dashboard-script-17.js / admin-login-script-4.js / the shell bridge, the net-notice dark style, and every body.dark rule in admin-dashboard-site-styles.css, admin-dashboard-bundle-1/2.css and admin-login-bundle-1.css (about 85 rules). The admin always renders light, even if 'dark' is saved by the public site. Colour presets (gold, teal, ...) are untouched. The public pages keep their own dark mode.

NO HEADER SHADOW (v94): the shadow under the header (base shadow and the extra one added while scrolling, .is-scrolled) is removed on every page, the shared header and the admin (end of assets/shared/psbs-header.css). The 1px hairline border under the header is unchanged.

GALLERY VIEWER (v95): (1) on desktop the caption now sits in the top button row, centred between the left and right buttons (gallery-viewer.css) instead of in its own band above the picture; only the title shows there. (2) When zoomed the picture now fills the whole screen: the viewer already stretched the image area over the thumbnail strip at the bottom, it now also stretches over the top band (bandFill in gallery-site-script.js: stage margin-top). (3) Swipe-to-close then tap: during the 0.25 s closing animation the page was inert and the closing overlay swallowed taps; the page now becomes tappable the moment closing starts, and re-opening during a close reuses the same history entry (no back()+pushState race).

GUEST AVATAR = APP ICON (v97): first-time visitors (profile name "Guest", no photo) now get the app icon (icon-512.png) as their profile picture instead of the letter "G" — header profile button, profile dropdown, edit-name card and the sidebar profile card (index/gallery/calendar-site-script.js, updateUI / paint / fill). The static page markup already contains the icon, so there is no glyph -> "G" -> icon change while the app opens. People with a name keep their initials, people with a photo keep their photo. The school seal logo (header, hero, footer, favicon) is back to the Supabase image — the v96 change that replaced it by the book icon was reverted.

VIEWER CAPTION FALLBACK (v98): in the desktop caption pill (top button row) a photo without a title showed an empty circle, because only the title was shown there. Now the pill shows the title, else the category / date line, else the description, and is hidden when there is nothing (gallery-viewer.css, :has(h2)).
