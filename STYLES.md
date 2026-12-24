# Dashboard styles – map

The dashboard look is built in layers. Later layers win over earlier ones, so **order matters**. Every layer is marked in the CSS with a header comment `/* ===== name ===== */`.

| File | What it is |
|---|---|
| `admin-dashboard-site-styles.css` | the base stylesheet (layout, components, dark mode) |
| `admin-dashboard-bundle-1.css` | the design layers, merged in their original order (table below) |
| `admin-dashboard-bundle-2.css` | late overview/hero touches |
| `shared/psbs-nav-unify.css` | sidebar/menu behaviour shared with the public pages |
| `shared/menu-perf.css` | menu performance |
| `admin-no-menu.css`, `admin-header-same.css` | small admin-only header/menu tweaks |
| `admin-polish.css` | **last layer**: depth, focus rings, serif headings, record/quick cards, editor, dark mode (loaded after everything else) |

## Layers inside `admin-dashboard-bundle-1.css` (in order)

| # | Layer | Rules | Size | Mostly targets |
|---|---|---|---|---|
| 1 | `psbs-smooth` | 2 | 1 KB | `#main-content`, `.footer`, `.dp-pop` |
| 2 | `psbs-sb-profile` | 1 | 1 KB | `#sidebar`, `.sb-profile-wrap` |
| 3 | `psbs-rp-sync` | 268 | 42 KB | `.doc-toolbar-inner`, `.panel-tabbar`, `.doc-filters` |
| 4 | `psbs-menu-sync` | 87 | 12 KB | `#sidebar`, `.nav-link`, `.sb-pmenu-list`, `.sb-profile` |
| 5 | `psbs-refresh` | 29 | 3 KB | `#actionMenu`, `.am-item`, `.profile-dropdown`, `.dd-switch` |
| 6 | `psbs-form-fix` | 7 | 1 KB | `#editor`, `.form-field`, `.pk`, `.fx-invalid` |
| 7 | `psbs-dd-sync` | 20 | 2 KB | `.profile-dropdown`, `.pk-preview`, `.pk-ph` |
| 8 | `psbs-search-sync` | 51 | 11 KB | `#searchOverlay`, `.search-input-wrap`, `.search-results`, `.search-box` |
| 9 | `psbs-overview-compact` | 1 | 1 KB |  |
| 10 | `psbs-overview-v2` | 10 | 1 KB | `#view-overview`, `.quick-card`, `#quickCards`, `.hero-v3` |
| 11 | `psbs-avatar-fix` | 5 | 1 KB | `.header`, `.profile-btn`, `.dropdown-avatar`, `.dropdown-avatar-wrap` |
| 12 | `psbs-ux-fixes` | 10 | 1 KB | `#view-collection`, `.search-wrap`, `.sw-clear` |
| 13 | `psbs-single-border` | 18 | 3 KB | `#editor`, `.btn`, `.form-field`, `.field` |
| 14 | `psbs-overview-polish` | 11 | 1 KB | `#view-overview`, `.hero-v3`, `.quick-notice-card`, `.quick-card` |
| 15 | `psbs-hero-beauty` | 10 | 1 KB | `#view-overview`, `.hero-v3`, `.hv-school-txt`, `.hv3-aurora` |
| 16 | `psbs-hero-calm` | 3 | 1 KB | `#view-overview`, `.hero-v3`, `.pill` |
| 17 | `psbs-hero-light` | 23 | 3 KB | `#view-overview`, `.hero-admin`, `.pill`, `.hv-school-txt` |
| 18 | `psbs-hero-theme` | 21 | 3 KB | `#view-overview`, `.hero-admin`, `.hv-school-txt`, `.pill` |
| 19 | `psbs-hero-dark-vibrant` | 16 | 2 KB | `#view-overview`, `.hero-admin`, `.pill`, `.hv-school-txt` |

## How to change something safely

1. Find the screen element in the browser (long-press → inspect) and note its class or id.
2. Search the layers for that name; the **last** layer that styles it is the one that wins.
3. Make the change in that last layer (or add a short rule at the very end of `admin-dashboard-bundle-2.css`).
4. Check light mode, dark mode and a phone width.

## Why the layers were not merged

Each layer overrides earlier ones with different selectors and `!important`. Removing or merging a layer changes how the dashboard looks.
In testing, removing any one of the layers changed at least one screen. Rules that look "unused" are mostly hover, focus, dark-mode, dialog and date-picker states, so they must not be deleted by an automatic tool.
Two kinds of rule have been removed, both only after testing:
1. rules whose class or id names exist nowhere in the HTML or scripts;
2. **255 rules that were always overridden** – they matched elements but never won a single declaration on any of 60 screens and states (every list, editor, menu, dialog, sidebar and search, in light and dark mode, at phone and desktop width). Removing them changed the computed style of 0 of about 45,000 elements per run, and hover/focus looked the same.
A backup of the version before this clean-up is `psbs-site-before-style-cleanup.zip`.

## Clean-up log (dead / duplicate code)

Checked in a real browser: every page, phone + desktop width, light + dark, before vs after - 1,520 elements compared, 0 real style differences (only the admin login clock/greeting text changes with the time), no new console errors or failed requests.

Removed:
- 138 CSS rules (about 15 KB) whose class/id exists in no page or script (old sidebar branding, `qn-*`, `muhurta-box`, `footer-quote`, profile-dropdown role row, `detail-actions`, `gx-close`, `gx-eyebrow`, `cta-row`/`btn-glass` after the Home buttons were removed, a leftover `gxv-edge`), plus 21 dead entries inside selector lists and 2 unused `@keyframes` (`psbsSk`, `calFadeUp`).
- Unused code in scripts: `pkList`, `pkSize`, `pkDir`, `escapeHTML`, `hints`, `tableNames`, `currentAvatarUrl` (admin), `SPACER` (calendar), and the unused fly-to-thumbnail measurement `flyTo` (gallery viewer).
- `admin-dashboard-psbs-doc-rename.js` - loaded by nothing, and needed variables that do not exist anywhere.

Merged:
- 7 small admin helper scripts -> `admin-dashboard-extras.js` (same order, each in its own try/catch).
- `calendar-bundle-1.css` + `calendar-bundle-2.css` -> `calendar-bundle.css`.
- `gallery-psbs-nav-unify.css` was a copy of `shared/psbs-nav-unify.css` plus 4 gallery rules; the gallery page now uses the shared file and the 4 rules sit at the top of `gallery-viewer.css`.

Kept on purpose: the admin style layers above (see "Why the layers were not merged"), `toast-info` / `toast-warning` rules (class names are built at run time).
