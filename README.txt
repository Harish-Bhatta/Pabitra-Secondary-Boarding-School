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
    (notices, calendar, school info, documents, faculty, gallery) is saved and used when the internet is gone.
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
  - Swipe-to-open for the menu and the Notices/Documents panel was removed (they open from their buttons). Swiping them closed still works.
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
