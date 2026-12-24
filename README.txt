Pabitra Secondary Boarding School - website
============================================

A static site (no build step) that works as an installable web app. Data comes from Supabase.

HOW THE PUBLIC SITE IS PUT TOGETHER
  index.html     the app shell: top name capsule (phones), bottom tab bar, and a swipeable
                 pager that shows the three pages below as iframes (order: gallery, home, calendar).
  header.html    the shared header, shown as an iframe on big screens.
  home.html      Home  (styles: index-site-styles.css, index-extras.css, home-widen.css)
  gallery.html   Gallery + photo viewer (gallery-site-styles.css, gallery-viewer.css)
  calendar.html  Calendar (calendar-site-styles.css, calendar-bundle.css, calendar-actions.css)
  admin-login.html / admin-dashboard.html   the admin panel (separate styles and scripts, see STYLES.md)
  sw.js          service worker (offline cache). manifest.webmanifest + icon-*.png = install info.

HOW THE PAGES TALK TO EACH OTHER
  - Pages call window.PSBS_nav(url) to switch page, and window.PSBS_playGallery() to open the Gallery
    and start the slideshow (it uses PSBS_SHELL.playGallery in index.html).
  - The Gallery page exposes window.psbsGalleryPlay(): opens the viewer at the last photo seen
    (localStorage key psbs_gx_last, first photo if none) and starts the same player as the viewer's
    play button. The dock's right button is Play on the Gallery page (hold = search),
    Search on Home, Today on Calendar.

FOLDERS
  assets/css/     page-specific stylesheets
  assets/shared/  files used by several pages (header, performance, pager, offline, ...)
  assets/js/      page-specific scripts

WHEN YOU CHANGE A FILE
  1. If it is a public page, stylesheet or script: raise VERSION at the top of sw.js
     (otherwise returning visitors keep the old cached copy).
  2. If a stylesheet link has ?v=NN in an .html file, raise that number too.
  3. Admin files are not cached by the service worker.
  4. A new public file that should work offline must be added to the list in sw.js.

KEEPING IT TIDY (what the last clean-up checked)
  - a CSS rule is "unused" only if its class/id appears in no .html and no .js file, and is not
    built at run time (for example "toast-" + type). Everything else was left alone.
  - the toast-info / toast-warning rules are kept on purpose (class names are built in code).
  - see STYLES.md for the admin style layers and the clean-up log.
