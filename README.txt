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
  Files: sw.js (site root!), manifest.webmanifest, icon-*.png, apple-touch-icon.png, assets/shared/offline.js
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

HEADER (v26, supersedes all earlier header notes): the header is constant. Logo + "Pabitra" on the left, profile button on the right; it never hides, follows the scroll or slides sideways. assets/shared/psbs-header.css (linked last in every page and in header.html) is the one place to style it. The shell (index.html) always shows the shared header; each page's own header stays invisible (its profile menu still drops from it) and steps in only while one of that page's popups/viewer is open. The "Viewer" tag is back in the profile menu (#ddRole).
LOADING (v26): the shell re-loads a page whose styles/scripts did not arrive (twice at most, plus a 10 s watchdog). sw.js now serves css/js from the copy stored for the current VERSION (no half-old, half-new pages) - bump VERSION on every publish.
