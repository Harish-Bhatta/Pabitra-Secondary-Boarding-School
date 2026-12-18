Pabitra Secondary Boarding School website: a static site (works on GitHub Pages) whose entry point is index.html, which shows the three public pages (home.html, gallery.html, calendar.html) as tabs (switched with the buttons, not by swiping) under one shared header (header.html).
The admin area is admin-login.html and admin-dashboard.html; their layered styles are explained in STYLES.md.
Styles, scripts and shared helpers live in assets/css, assets/js and assets/shared (psbs-header.css styles the header, psbs-pager-child.js connects each page to index.html).
sw.js caches the site for offline use, so change its VERSION line every time you publish an update, otherwise visitors may keep seeing the old files.
Current version: v122.
