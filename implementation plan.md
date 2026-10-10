# Implementation Plan: Thuthiyin Geethangal Web / PWA

**Repository**: `thuthiyin-geethangal-web`  
**Phase**: Phase 1 Accepted | Phase 2 Complete | Phase 2R: Custom Install-App Experience  
**Status**: Ready for User Review and Approval (Strict Planning-First Gate)

---

## 1. Current Repository State

- **Location**: `d:\Git\thuthiyin-geethangal-web` (Root of the dedicated, independent web repository).
- **Files Present**:
  - `.git/` (Git repository initialized on branch `main`, tracking remote `origin/main`).
  - `LICENSE` (Apache License 2.0).
  - `README.md` (Minimal initial marker `# thuthiyin-geethangal-web`).
  - `WEBAPP_CONTEXT.md` (Transferred product and technical context from Android analysis).
  - `AGENTS.md` (Permanent operating rules and constraints for all future agents).
- **Current State**:
  - No `package.json`, no `node_modules`, no Next.js files, no configuration files, and no source directories exist yet.
  - No build commands or dependencies have been executed.
  - Repository is in a clean, planning-only state.

---

## 2. Product Intent: Exact Android Feature and UI Parity

The primary product requirement is an **exact replica** of the existing Android application as close as reasonably possible.

This mandate strictly covers:
- Every available screen and dialog.
- Every button, icon, and visual indicator.
- Button placement, margins, padding, and screen navigation flow.
- Exact colors, typography, background treatments, card elevations, dialogs, menus, and loading states.
- Tamil and Malayalam content presentation (proper Unicode rendering, diacritics, liturgical sequence).
- Song browsing, alphabet categorization, numeric lookup, and sheet-song relationships.
- Exact special category `....` (Song 299) and Malayalam `mal`.
- Lyrics reading display, bounded text-size controls, and screen-wake lock behavior.
- Durable local favorites with timestamps.
- Manual catalog update checking and atomic activation.
- Light/dark mode and existing theme color palette behavior.
- Information screen, external links (YouTube, WhatsApp, website), notices, toasts, and error states.
- Initial online synchronization followed by full, permanent offline catalog access.

**Strict Anti-Redesign Rule**:
Do NOT redesign, modernize, simplify, rename, remove, or reinterpret existing Android functionality or visual designs merely because an alternative appears cleaner or more modern. Responsive adaptations are permitted only when strictly required for differing screen aspect ratios or browser engine constraints. Any intentional difference must be listed in the parity matrix and approved by the user.

---

### 2.1 Parity Audit Matrix (Updated with Verified Android Evidence)

| Android screen/feature | Android evidence (Layout / Java / Drawable) | Web route/component | Data source | Offline behavior | Parity Status | Verified Implementation Notes |
|---|---|---|---|---|---|---|
| **Home (MainActivity) - Background & Header** | `activity_main.xml`, `app_bg.png` (light/night alpha 0.5), `app_title.png` (light/night 400x350dp) | `/` -> `components/shell/HomeHeader.tsx` | Static local assets | Fully offline | **Evidence verified - ready for Phase 2** | Uses verified PNGs; dark mode switches to `drawable-night` assets via CSS media query |
| **Home (MainActivity) - Catalog Status Button** | `status_btn` (45x41dp), `baseline_wifi_tethering_24.xml`, background `#8F8F8F` (unconnected), `#005e9b` (synced), `#FFA000` (update available) | `/` -> `components/catalog/SyncBanner.tsx` | IndexedDB `catalog_meta` | Fully offline (shows installed version) | **Evidence verified - ready for Phase 1/2** | Status button color dynamically reflects sync/update status matching Android Java logic |
| **Home (MainActivity) - 2x2 Grid Buttons** | `gridLayout` (280x280dp): `os_search.png`, `os_table.png`, `os_fav.png`, `os_songsheet.png` | `/` -> `components/home/HomeActionGrid.tsx` | Local navigation routes | Fully offline | **Evidence verified - ready for Phase 2** | Uses exact Android 2x2 grid dimensions, row/column ordering, and original button art |
| **Home (MainActivity) - Bottom Links** | `linearLayout` (300dp): `yt_button`, `wp_button`, `info_btn`, `settings_btn` (`settings_light.xml`) | `/` -> `components/home/HomeBottomBar.tsx` | Static URLs & local routes | Disabled / network error for external links if offline | **Evidence verified - ready for Phase 2** | YouTube channel & WhatsApp group links open in new tab (`_blank`); Settings/Info navigate locally |
| **Contents - Tamil Category Grid** | `contents.java`, `activity_contents.xml`, `item_letter_grid.xml` (4 cols, 30 Tamil letters, 54dp height, 20sp bold) | `/contents` -> `app/contents/page.tsx` | IndexedDB `songs` / category counts | Fully offline | **Evidence verified - ready for Phase 2** | 4-column grid; 30 letters each span 1; alpha 1.0 (available) vs 0.38 (unavailable) |
| **Contents - Special Category `....`** | `AppConstants.LETTER_DOTS` (`"...."`, Song 299), span 1 | `/contents` -> `/songs?category=....` | IndexedDB `songs` (`S: "...."`) | Fully offline | **Evidence verified - ready for Phase 1/2** | Preserves exact key `....` without converting to ellipsis; routes to filtered songs |
| **Contents - Malayalam Category `mal`** | `contents.java`, `AppConstants.LETTER_MALAYALAM` (`"mal"`), label `"மலையாளம்"`, span 2 | `/contents` -> `/songs?category=mal` | IndexedDB `songs` (`S: "mal"`) | Fully offline | **Evidence verified - ready for Phase 1/2** | Span 2 (half row); label "மலையாளம்"; routes to Malayalam songs |
| **Contents - All Songs Button** | `contents.java`, `AppConstants.LETTER_ALL` (`"ALL"`), label `"All Songs"`, span 4 | `/contents` -> `/songs?all=1` | IndexedDB `songs` (all) | Fully offline | **Evidence verified - ready for Phase 1/2** | Span 4 (full width); routes to all songs listing |
| **Contents - Empty Category Feedback** | `contents.java` line 55, Toast: `"No songs are currently available for this letter."` | `/contents` -> Non-navigating toast feedback | IndexedDB derived count === 0 | Fully offline | **Evidence verified - ready for Phase 2** | Tapping unavailable category displays non-intrusive toast without navigating |
| **Song List - Category Filtered** | `songs.java`, `activity_songs.xml`, `item_song_row.xml` (number 17sp bold `#005e9b`, title 17sp) | `/songs?category=...` | IndexedDB `songs` filtered | Fully offline | **Evidence verified - ready for Phase 2** | Header title: `"'"{letter}"'   பாடல்கள்"` or `"மலையாள பாடல்கள்"` |
| **Song List - All Songs** | `allsongs.java`, `activity_allsongs.xml`, `item_song_row.xml` | `/songs?all=1` | IndexedDB `songs` | Fully offline | **Evidence verified - ready for Phase 2** | Header title: `"All Songs"` with vertical divider between items |
| **Song List - Sorting** | `songs.java`: `sort_options_songs` ("Alphabetical Order" [0], "Firebase Stored Order" [1]) | `/songs` -> Sort dropdown/toolbar | In-memory sort of local dataset | Fully offline | **Evidence verified - ready for Phase 2** | Dropdown with exact 2 options; sorts locally by Tamil collation or numeric ID |
| **Number Search - Keypad & Lookup** | `numbersearch.java`, `activity_numbersearch.xml`: padding 1/2 digits, ranges `1..maxTam`, `701..maxMal` | `/search` -> `app/search/page.tsx` | IndexedDB `songs` + metadata | Fully offline | **Evidence verified - ready for Phase 2** | Input pads 1 digit to "00X", 2 to "0XX"; validates against dynamic `maxTam`/`maxMal`; shows range |
| **Song Sheets - Gallery** | `songsheets.java`, `item_songsheet.xml`: 100x100 thumbnail, title 18sp bold, date 14sp | `/sheets` -> `app/sheets/page.tsx` | IndexedDB `sheets` + Cache Storage | Fully offline (cached thumbnails) | **Evidence verified - ready for Phase 2** | Sort by date (`dd-MM-yyyy` desc) or by name; broken image fallback SVG if offline without cache |
| **Song Sheets - Track List from `N`** | `songsheets.java`, `SongRepository.java`: parses `(order, songId)` pairs from `N` | `/sheets/[id]` -> `app/sheets/[id]/page.tsx` | IndexedDB `sheets` & `songs` | Fully offline | **Evidence verified - ready for Phase 1/2** | Formatter numbers tracks 1..N; header displays sheet title |
| **Lyrics Reader - Text Display** | `songview.java`, `activity_songview.xml`: 100dp header bar, song number (20dp bold), title (14dp bold), lyrics (18sp) | `/songs/[id]` -> `app/songs/[id]/page.tsx` | IndexedDB `songs` | Fully offline | **Evidence verified - ready for Phase 2** | Action bar with `back_btn.png`, `song_no`, `fav_btn`, `yt_app_btn`, `screen_btn`, `song_no_srch` |
| **Lyrics Reader - Text Size Stepper** | `songview.java`: `overlay_btn` toggles `add_btn` (`plus_btn.png`), `sub_btn` (`minus_btn.png`), bounds 12sp-38sp, step 2sp | `/songs/[id]` -> Stepper controls | IndexedDB `preferences` (`TEXT_SIZE`) | Fully offline | **Evidence verified - ready for Phase 1/2** | Persists text size; limits between 12sp and 38sp in 2sp increments |
| **Lyrics Reader - Screen Keep Awake** | `songview.java`: `screen_btn` (`on_btn.png` / `off_btn.png`), toasts `"Screen: ALWAYS ON"` / `"Screen: Will OFF"` | `/songs/[id]` -> `lib/pwa/wake-lock.ts` | Browser Screen Wake Lock API | Fully offline | **Functionally equivalent because of browser limitation** | Defaults to active; togglable via screen button; re-acquires on visibility change |
| **Lyrics Reader - Favorite Toggle** | `songview.java`: `fav_btn` (`star_on.png` / `star_off.png`), toasts `"Added to favorites"` / `"Removed from favorites"` | `/songs/[id]` -> Favorite button | IndexedDB `favorites` | Fully offline | **Evidence verified - ready for Phase 1/2** | Toggles favorite with timestamp; persists immediately to IndexedDB |
| **Lyrics Reader - YouTube Search** | `songview.java`: `yt_app_btn` (`yt_btn.png`), searches YouTube for `"{songTitle} song"` | `/songs/[id]` -> External link (`_blank`) | Song title | Disabled / network error if offline | **Evidence verified - ready for Phase 2** | Opens browser tab searching `https://www.youtube.com/results?search_query={title}+song` |
| **Favorites - Saved Hymns List** | `likedsongs.java`, `activity_likedsongs.xml`: sort options (Recently added [0], By song number [1], Alphabetical [2]) | `/favorites` -> `app/favorites/page.tsx` | IndexedDB `favorites` + `songs` | Fully offline | **Evidence verified - ready for Phase 1/2** | Preserves timestamps; unavailable songs displayed as `"Song {id} (Unavailable)"` with feedback toast |
| **Favorites - Backup Export/Import** | Web resilience feature (compensates for iOS storage eviction) | `/favorites` -> Export/Import modal | IndexedDB `favorites` <-> JSON file | Fully offline | **Ready for Phase 1/2** | Offline JSON export/import backup to protect personal user favorites |
| **Settings - Themes & Palettes** | `settings.java`, `activity_settings.xml`, `ThemeUtils.java`: dark mode switch + 4 palette radio buttons | `/settings` -> `app/settings/page.tsx` | IndexedDB `preferences` | Fully offline | **Evidence verified - ready for Phase 1/2** | Exact palettes: Celestial Blue (`#005E9B`), Royal Maroon (`#8B0000`), Deep Emerald (`#005C4B`), Imperial Purple (`#5E35B1`) |
| **Info - Version & Release Notes** | `info.java`, `activity_info.xml`: app version, lyrics version, release date, update link | `/info` -> `app/info/page.tsx` | IndexedDB `catalog_meta` | Fully offline | **Evidence verified - ready for Phase 2** | External check update link to `https://sites.google.com/view/thuthiyin-geethangal` |
| **Initial Online Synchronization** | `MainActivity.java`: `dialog_connection.xml`, `CatalogManager.java`: 6-node download & atomic commit | `/` -> Initial sync modal | Firebase RTDB -> IndexedDB | Online only for first sync | **Evidence verified - ready for Phase 1** | Downloads 6 nodes, validates, commits atomically to IndexedDB; full offline thereafter |
| **Catalog Update Checking** | `MainActivity.java`: `status_btn` color states (Gray/Blue/Amber), update prompt dialog, 12-step flow | `/` -> Update prompt dialog | Firebase RTDB -> IndexedDB | Fully offline (reports no connection) | **Evidence verified - ready for Phase 1/3** | Amber button when `newVersion > currentVersion`; downloads, validates, stages, commits atomically |

---

### 2.2 Android Asset and Evidence Status Table (All Assets Located in Reference Snapshot)

| Asset / Evidence Required | Source Path in `reference/android/` | Destination in Web Repository | Action Planned | Parity & Format Status |
|---|---|---|---|---|
| **App Title Banner (Tamil)** | `res/drawable/app_title.png` & `res/drawable-night/app_title.png` | `public/images/app_title.png` & `app_title_dark.png` | Direct copy | **Available** (Original PNG, 400x350dp) |
| **App Background Artwork** | `res/drawable/app_bg.png` & `res/drawable-night/app_bg.png` | `public/images/app_bg.png` & `app_bg_dark.png` | Direct copy | **Available** (Original PNG, alpha 0.5) |
| **Official 2024 App Logo** | `res/drawable/applogo2024.jpg` & `res/mipmap-*/` | `public/icons/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Direct copy & standard PWA icon generation | **Available** (Official high-res branding) |
| **Home Grid Buttons (4)** | `res/drawable/os_search.png`, `os_table.png`, `os_fav.png`, `os_songsheet.png` | `public/images/buttons/` | Direct copy | **Available** (Exact 2x2 grid artwork) |
| **Lyrics Reader Controls** | `res/drawable/star_on.png`, `star_off.png`, `back_btn.png`, `on_btn.png`, `off_btn.png`, `plus_btn.png`, `minus_btn.png`, `lens_btn.png`, `yt_btn.png` | `public/images/controls/` | Direct copy | **Available** (Exact button graphics) |
| **Colors XML Resource** | `res/values/colors.xml` | `styles/themes.css` | Convert to CSS custom properties | **Available** (Exact hex values for default & 4 palettes) |
| **Themes & Night Themes** | `res/values/themes.xml` & `res/values-night/themes.xml` | `styles/themes.css` | Convert to CSS theme classes | **Available** (Light & Dark theme token mappings) |
| **Vector Drawables** | `res/drawable/baseline_wifi_tethering_24.xml`, `settings_light.xml`, `settings_dark.xml`, `baseline_search_24.xml`, `ic_broken_image.xml` | `components/icons/` | Convert Vector XML to SVG components | **Available** (Clean SVGs without external icon dependencies) |
| **Strings XML Resource** | `res/values/strings.xml` | `lib/constants/strings.ts` | Extract to TypeScript constants | **Available** (Exact Tamil & English strings, toasts, sort arrays) |
| **Layout XML Hierarchies** | `res/layout/activity_*.xml`, `item_*.xml`, `dialog_*.xml` (16 layout files) | `app/` and `components/` JSX / CSS | Translate to accessible HTML/CSS | **Available** (All 16 layouts fully mapped) |
| **Java Application Logic** | `java/thuthiyingeethangal2/` (15 Java sources) | `lib/` TypeScript repositories & controllers | Port logic faithfully | **Available** (All screen behaviors, bounds, & states verified) |

---

### 2.3 Browser Limitations vs. Reproducible Features

| Feature | Android Native Behavior | Web / PWA Reproduction Strategy | Parity Classification |
|---|---|---|---|
| **Screen Wake Lock** | `FLAG_KEEP_SCREEN_ON` holds screen awake unconditionally at OS level. | Uses Screen Wake Lock API (`navigator.wakeLock.request('screen')`). Re-acquires on `visibilitychange`. If denied or low-battery mode, fails silently without breaking lyrics. Visual status pill indicates state. | **Functionally equivalent because of browser limitation** |
| **PWA Installation** | Direct APK install or Chromium `beforeinstallprompt`. | On iOS Safari, programmatic install is blocked by Apple. App displays an instructional bottom sheet explaining **Share -> Add to Home Screen**. On Android Chrome, captures `beforeinstallprompt`. | **Functionally equivalent because of browser limitation** |
| **Storage Eviction** | Native app private storage (`/data/data/...`) is never cleared unless app is uninstalled. | IndexedDB is durable, but iOS WebKit can evict site storage under extreme disk pressure if unvisited. Handled by requesting persistent storage (`navigator.storage.persist()`) and providing a versioned JSON backup export/import for favorites. | **Functionally equivalent because of browser limitation** |
| **External App Links** | Native Android intents launch YouTube and WhatsApp apps directly. | Web links (`https://`) launch installed apps via OS Universal Links / App Links, falling back to mobile web in a new tab. | **Functionally equivalent because of browser limitation** |
| **Initial First-Use Offline** | Bundled SQLite database or initial sync. | App shell loads offline, but first-time catalog requires one online sync. App shows explicit message: *"Connect to the internet once to install the song catalog for offline use."* Once synced, 100% offline. | **Exact parity achieved** |
| **Catalog Update vs Cache Clear** | Compares version, updates database without clearing app settings. | Compares remote version, stages new catalog under compound keys, validates, and activates atomically. Never clears browser caches or deletes favorites. | **Exact parity achieved** |


## 3. Confirmed Facts vs. Assumptions Requiring Verification

### Confirmed Facts (Supported by Direct Evidence)
- **Firebase Project ID**: `thuthiyin-geethangal-2`
- **Realtime Database Host**: `https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com`
- **Storage Bucket**: `thuthiyin-geethangal-2.appspot.com`
- **Core RTDB Paths**: `/songs`, `/sheets`, `/lastUpdateTimestamp`, `/alertmsg`, `/maxTamNumber`, `/maxMalNumber`
- **Song Structure**: Records keyed by song ID (e.g. `299`), containing fields `T` (Title), `L` (Lyrics), `S` (Category).
- **Sheet Structure**: Records keyed by sheet ID, containing fields `T` (Title), `D` (Date string), `I` (Image URL), `N` (Encoded pairs).
- **Special Category**: Song `299` has `S: "...."`.
- **Firebase Web RTDB Persistence Limitation**: Firebase Web SDK does not persist Realtime Database data across browser reloads/restarts (unlike Android's disk cache). IndexedDB is mandatory for persistent offline access.
- **iOS PWA Installation Behavior**: WebKit / Safari iOS does not support `beforeinstallprompt` or silent programmatic installation. Installation requires manual user action via the Share Sheet ("Add to Home Screen").

### Assumptions Requiring Verification (Labeled "Requires verification")
1. **Firebase Security Rules**: *[Requires verification]* What are the current production read/write rules for `https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com`? Are unauthenticated public reads currently permitted on all root nodes?
2. **Firebase Web App Registration**: *[Requires verification]* Has a Web App already been registered under the `thuthiyin-geethangal-2` project in the Firebase Console, or must one be created to obtain web client configuration (`apiKey`, `appId`, etc.)?
3. **App Check Configuration**: *[Requires verification]* Is Firebase App Check currently enabled or enforced on the Realtime Database? (If enabled, web requests without valid App Check tokens will be rejected).
4. **Catalog Payload Size & Counts**: *[Requires verification]* Exact number of active songs (estimated ~700-1000) and uncompressed JSON size of `/songs` (estimated ~1.5 - 3.0 MB).
5. **Category `S` Format Variations**: *[Requires verification]* Does `S` ever contain multiple categories, delimiters (commas, slashes), or leading/trailing whitespace across the full dataset?
6. **Sheet Image Hosting & CORS**: *[Requires verification]* Are image URLs in `sheets/{id}/I` hosted on `firebasestorage.googleapis.com` or third-party hosts? Do they send permissive CORS headers (`Access-Control-Allow-Origin: *`) allowing client-side caching via Cache Storage or Canvas?
7. **Monotonicity of `lastUpdateTimestamp`**: *[Requires verification]* Is `lastUpdateTimestamp` strictly an incrementing integer version (e.g., `42`), or an epoch timestamp in milliseconds?
8. **Sheet Date Formatting**: *[Requires verification]* Are all dates in `sheets/{id}/D` consistently formatted as `dd-MM-yyyy`?

---

## 4. Proposed Framework and Exact Versions / Selection Policy

### Framework Choice
- **Next.js**: Current stable release (Next.js 14.2.x or 15.x App Router).
- **TypeScript**: TypeScript 5.x with strict mode enabled (`"strict": true`).
- **React**: React 18.3.x or React 19 (matching Next.js stable peer requirement).

### Version Selection Policy
1. Select only **official stable versions** published to the npm registry (no release candidates or canary builds).
2. Lock dependencies using `package-lock.json` committed to Git.
3. Zero heavyweight runtime frameworks: No TailwindCSS (Vanilla CSS / CSS Modules used for precise layout and bundle efficiency), no Redux, no NextAuth, no component UI libraries (e.g., MUI/Chakra/AntD).

---

## 5. Proposed Directory and Module Structure

The repository root is the web application root. All source code lives at the top level:

```text
thuthiyin-geethangal-web/
├── AGENTS.md                          # Permanent rules for all agents
├── implementation plan.md             # This document
├── WEBAPP_CONTEXT.md                  # Reference specification
├── .gitignore                         # Standard Next.js + sensitive files (.env*, service accounts)
├── .env.example                       # Safe template for Firebase client configuration
├── package.json                       # Dependencies and build scripts
├── tsconfig.json                      # Strict TypeScript configuration
├── next.config.mjs                    # Next.js configuration (PWA headers, remote image domains)
├── app/                               # Next.js App Router
│   ├── layout.tsx                     # Global HTML shell, fonts, viewport, theme script
│   ├── page.tsx                       # Home dashboard (status, category tiles, search bar)
│   ├── manifest.ts                    # Dynamic Web App Manifest
│   ├── contents/
│   │   └── page.tsx                   # Category grid (Tamil vowels/consonants, mal, ....)
│   ├── songs/
│   │   ├── page.tsx                   # Song listing (category filtered or all songs)
│   │   └── [id]/
│   │       └── page.tsx               # Lyrics reading view & wake lock
│   ├── search/
│   │   └── page.tsx                   # Numeric search interface
│   ├── sheets/
│   │   ├── page.tsx                   # Song sheets list (dates, images)
│   │   └── [id]/
│   │       └── page.tsx               # Sheet detail with ordered song list
│   ├── favorites/
│   │   └── page.tsx                   # User favorites list with sort controls
│   ├── settings/
│   │   └── page.tsx                   # Theme, font size, install status, about
│   ├── info/
│   │   └── page.tsx                   # Version info, developer contact, external links
│   └── offline/
│       └── page.tsx                   # Fallback offline error/recovery shell
├── components/                        # Reusable modular UI components
│   ├── shell/
│   │   ├── Header.tsx                 # Top navigation bar & sync indicator
│   │   ├── BottomNav.tsx              # Mobile bottom navigation bar
│   │   └── SafeAreaContainer.tsx      # Inset handling wrapper
│   ├── catalog/
│   │   ├── SyncBanner.tsx             # Initial sync prompt & progress bar
│   │   ├── UpdatePromptModal.tsx      # Catalog update notification modal
│   │   └── VersionBadge.tsx           # Status badge (Active vN, Offline, Syncing)
│   ├── songs/
│   │   ├── SongListItem.tsx           # Accessible song list row
│   │   ├── CategoryCard.tsx           # Category tile with song count
│   │   └── SongListFilter.tsx         # Sort & filter toolbar
│   ├── lyrics/
│   │   ├── LyricsContent.tsx          # Formatted lyrics text reader
│   │   ├── FontResizeBar.tsx          # Text size stepper controls
│   │   └── WakeLockIndicator.tsx      # Sleep prevention status pill
│   ├── sheets/
│   │   ├── SheetCard.tsx              # Sheet preview card with thumbnail
│   │   └── SheetViewerModal.tsx       # Image viewer with zoom/pan
│   ├── pwa/
│   │   ├── IosInstallPrompt.tsx       # Dismissible educational iOS bottom sheet
│   │   └── AppUpdateNotice.tsx        # Toast when new service worker is waiting
│   └── ui/
│       ├── Button.tsx                 # Accessible base button
│       ├── Modal.tsx                  # Accessible dialog modal
│       ├── Toast.tsx                  # Non-intrusive status notification
│       └── StateViews.tsx             # Loading, Empty, Error, and Offline placeholders
├── lib/                               # Core business logic and repositories
│   ├── firebase/
│   │   ├── config.ts                  # Safe env reader for Firebase client options
│   │   ├── client.ts                  # Firebase app initialization singleton
│   │   └── rtdb-reader.ts             # Typed REST/SDK read client for RTDB
│   ├── catalog/
│   │   ├── types.ts                   # TypeScript interfaces (Song, Sheet, Catalog)
│   │   ├── schema.ts                  # Runtime validation schemas (Zod or lightweight guards)
│   │   ├── parser.ts                  # Parsers for 'S' categories and sheet 'N' pairs
│   │   ├── idb-schema.ts              # IndexedDB store definitions and upgrade handlers
│   │   ├── storage.ts                 # IndexedDB read/write repository
│   │   └── sync-machine.ts            # State machine for initial sync and updates
│   ├── favorites/
│   │   └── storage.ts                 # Dedicated IndexedDB repository for favorites
│   ├── preferences/
│   │   └── storage.ts                 # Dedicated IndexedDB repository for user settings
│   ├── pwa/
│   │   ├── display-mode.ts            # Standalone vs browser mode detection
│   │   ├── wake-lock.ts               # Screen Wake Lock controller & visibility listener
│   │   └── sw-register.ts             # Service worker lifecycle manager
│   └── utils/
│       ├── song-number.ts             # ID normalization (e.g. '1' -> '001')
│       ├── tamil-sort.ts              # Tamil alphabetical collation helper
│       └── date-parser.ts             # dd-MM-yyyy to ISO date converter
├── public/
│   ├── icons/                         # PWA icons (192, 512, maskable, apple-touch)
│   └── sw.js                          # Service worker script (offline shell caching)
├── styles/
│   ├── globals.css                    # CSS reset, base font styles, safe-area variables
│   ├── themes.css                     # Semantic CSS variables for Light, Dark, Blue palette
│   └── typography.css                 # Tamil Unicode font stack definitions
└── tests/                             # Automated test suite
    ├── unit/
    │   ├── parser.test.ts             # Tests for 'S' and 'N' parsing
    │   ├── song-number.test.ts        # ID normalization tests
    │   └── sync-machine.test.ts       # State transitions and error handling
    └── integration/
        └── idb-catalog.test.ts        # IndexedDB atomic staging, rollback, favorites durability
```

---

## 6. Page / Route Map

| Path | Purpose | Data Source | Offline Behavior | Key Parameters |
|---|---|---|---|---|
| `/` | Home dashboard: quick access, sync status, external links | IndexedDB (`catalog_meta`, `preferences`) | Full offline | None |
| `/contents` | Category grid (Tamil vowels, consonants, `mal`, `....`) | IndexedDB (`category_index` or derived from `songs`) | Full offline | None |
| `/songs` | Filtered song listing or All Songs | IndexedDB (`songs` store filtered by `category`) | Full offline | `?category=...`, `?all=1`, `?sort=alpha\|number` |
| `/songs/[id]` | Full lyrics reader with font resize and wake lock | IndexedDB (`songs` store by `[activeVersion, id]`) | Full offline | Route param `id` (e.g. `001`, `299`) |
| `/search` | Numeric keypad search and ID lookup | IndexedDB (`songs` store direct lookup) | Full offline | `?q=...` |
| `/sheets` | Song sheets gallery (dates, titles, thumbnails) | IndexedDB (`sheets` store) + Cache Storage (images) | Full offline for metadata; cached thumbnails | `?sort=date\|title` |
| `/sheets/[id]` | Ordered songs for a selected sheet + sheet image | IndexedDB (`sheets` and `songs` stores) | Full offline for song list; cached image | Route param `id` |
| `/favorites` | User's saved favorite songs with sort controls | IndexedDB (`favorites` store joined with `songs`) | Full offline | `?sort=recent\|number\|title` |
| `/settings` | Palette selection, dark mode, font size, install status | IndexedDB (`preferences` store) | Full offline | None |
| `/info` | App & catalog version, release notes, external links | IndexedDB (`catalog_meta`, `catalog_versions`) | Full offline | None |
| `/offline` | Fallback recovery shell when no catalog is installed | Static HTML/CSS | Available via Service Worker cache | None |

---

## 7. Firebase Client Configuration Strategy

### Environment Variable Contract
The web client requires public Firebase parameters. These are stored in `.env.local` during local development and configured as Vercel Environment Variables in deployment:

```text
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=thuthiyin-geethangal-2.firebaseapp.com
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=thuthiyin-geethangal-2
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=thuthiyin-geethangal-2.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-web-app-id
```

### Safety and Secret Isolation
- An explicit `.env.example` file will be provided containing only variable names and descriptive placeholder comments.
- `.gitignore` will strictly exclude `.env`, `.env.local`, `.env.*.local`, and any JSON files matching `*service-account*.json` or `*credentials*.json`.
- **No Admin SDK**: The Firebase Admin SDK and service-account credentials will not be installed or referenced.
- Initial client module `lib/firebase/client.ts` will lazily initialize the Firebase app instance only on the client side, guarding against missing environment variables with descriptive console warnings in development.

---

## 8. Typed Firebase Data Contracts

### Raw Firebase Types (Inbound Network Contract)
```ts
export interface RawFirebaseSongRecord {
  T?: string; // Title
  L?: string; // Lyrics (may contain literal '\n' sequences)
  S?: string; // Category / classification string
}

export interface RawFirebaseSheetRecord {
  T?: string; // Sheet Title
  D?: string; // Published Date string (expected dd-MM-yyyy)
  I?: string; // Remote Image URL
  N?: string; // Encoded track pairs, e.g. "(1,5),(2,25)"
}

export interface RawFirebaseRootCatalog {
  songs: Record<string, RawFirebaseSongRecord>;
  sheets?: Record<string, RawFirebaseSheetRecord>;
  lastUpdateTimestamp: number;
  alertmsg?: string;
  maxTamNumber?: number;
  maxMalNumber?: number;
}
```

### Clean Domain Types (Validated & Normalized)
```ts
export interface Song {
  id: string;                 // Normalized canonical key (e.g. "001", "299")
  title: string;              // Fallback to "Untitled" if missing
  lyrics: string;             // Unescaped multiline lyrics
  categoryRaw: string;        // Raw category string preserved exactly
  categories: string[];       // Parsed array of semantic category tokens
}

export interface SheetEntry {
  order: number;              // 1-based track order
  songId: string;             // Normalized song ID reference
}

export interface SongSheet {
  id: string;                 // Sheet identifier
  title: string;              // Sheet title
  dateRaw: string;            // Original date string (e.g. "15-08-2024")
  dateIso: string | null;     // Normalized ISO date for sorting ("2024-08-15")
  imageUrl: string | null;    // Validated HTTPS image URL
  entries: SheetEntry[];      // Ordered song entries
}

export interface CatalogMetadata {
  version: number;           // Monotonically increasing version from lastUpdateTimestamp
  alertMessage: string;      // Unescaped release message
  maxTamilNumber: number;    // Highest advertised Tamil song number
  maxMalayalamNumber: number;// Highest advertised Malayalam song number
  installedAt: number;       // Local timestamp when activated into IndexedDB
}
```

### Runtime Validation & Parsing Rules
- **Song ID Normalization**: If numeric, pad to 3 digits (`"1"` -> `"001"`). Non-numeric IDs remain untouched.
- **Lyrics Normalization**: Replace literal string sequences `"\\n"` with actual newline characters `"\n"`.
- **Category `S` Parsing**:
  - Preserve exact string `....` as a single discrete category.
  - Preserve `mal` as the Malayalam category.
  - Standard Tamil vowel/consonant tokens extracted cleanly.
- **Sheet `N` Parsing**:
  - Strip leading `(` and trailing `)`.
  - Split by `),(`.
  - Split each pair by `,`. Parse first element as integer order, second element as normalized song ID.
  - If a pair is malformed, log a diagnostic warning and omit that pair without failing the entire sheet.

---

## 9. IndexedDB Schema and Migration / Versioning Strategy

### Database Specifications
- **Database Name**: `ThuthiyinGeethangalDB`
- **Database Schema Version**: `1`

### Object Store Layout
```text
Object Store: "catalog_meta"
  - KeyPath: "key" (string)
  - Records:
      "active" -> { version: number, installedAt: number, songCount: number, sheetCount: number }

Object Store: "catalog_versions"
  - KeyPath: "version" (number)
  - Records: CatalogMetadata (alertMessage, maxTamilNumber, maxMalayalamNumber, etc.)

Object Store: "songs"
  - KeyPath: ["version", "id"] (compound key: catalog version + song ID)
  - Indexes:
      "version_idx" -> "version"
      "version_category_idx" -> ["version", "categoryRaw"]

Object Store: "sheets"
  - KeyPath: ["version", "id"] (compound key: catalog version + sheet ID)
  - Indexes:
      "version_idx" -> "version"

Object Store: "favorites" (PERMANENT USER DATA - NEVER DROPPED)
  - KeyPath: "songId" (string)
  - Records: { songId: string, addedAt: number, customNotes?: string }
  - Indexes:
      "addedAt_idx" -> "addedAt"

Object Store: "preferences" (PERMANENT USER DATA - NEVER DROPPED)
  - KeyPath: "key" (string)
  - Records: { key: string, value: any }
      - "theme_mode": "light" | "dark" | "system"
      - "theme_palette": "blue" | "maroon" | "emerald" | "purple"
      - "lyrics_font_size": number (in rem, e.g. 1.125)
      - "ios_install_prompt_dismissed_at": number
```

### Storage Isolation Guarantee
- `favorites` and `preferences` use single-part string keys completely detached from `version`.
- Any catalog installation, staging, or deletion operations target compound keys `["version", ...]` in `songs` and `sheets`, ensuring user data is physically incapable of being overwritten or purged during catalog updates.

---

## 10. Initial Full-Catalog Synchronization State Machine

For a first-time launch where no active catalog exists in IndexedDB:

```mermaid
stateDiagram-v2
    [*] --> NO_CATALOG: App launch (IndexedDB checked)
    NO_CATALOG --> FETCHING_METADATA: User triggers or auto-starts sync
    FETCHING_METADATA --> FETCHING_DATA: Metadata valid & online
    FETCHING_METADATA --> SYNC_FAILED: Network error / invalid metadata
    FETCHING_DATA --> VALIDATING: Download /songs & /sheets complete
    FETCHING_DATA --> SYNC_FAILED: Download interrupted / timeout
    VALIDATING --> WRITING_STAGING: Zod schemas & constraints pass
    VALIDATING --> SYNC_FAILED: Schema failure / empty songs
    WRITING_STAGING --> ATOMIC_COMMIT: All records written to IndexedDB
    WRITING_STAGING --> SYNC_FAILED: QuotaExceeded / IDB abort
    ATOMIC_COMMIT --> ACTIVE: catalog_meta['active'] set
    ACTIVE --> [*]
    SYNC_FAILED --> NO_CATALOG: Retry button clicked
```

### State Details & First-Use Offline Rule

- **First-Use Offline Rule**: Before the first successful synchronization, the application cannot provide the catalog offline. The application displays an honest, prominent message:
  > *"Connect to the internet once to install the song catalog for offline use."*
- **Subsequent Launches**: Once initial installation succeeds, the app shell opens immediately without internet access. Normal browsing reads from local IndexedDB data first and never requires Firebase access for screen rendering.

1. **`NO_CATALOG`**: UI displays the initial welcome screen and offline requirement prompt.
2. **`FETCHING_METADATA`**: Downloads `/lastUpdateTimestamp.json`, `/alertmsg.json`, `/maxTamNumber.json`, `/maxMalNumber.json`.
3. **`FETCHING_DATA`**: Fetches `/songs.json` and `/sheets.json` in parallel.
4. **`VALIDATING`**:
   - Ensures `/songs` contains at least 1 valid record.
   - Normalizes all song IDs and cleans lyrics escape characters.
   - Validates that every song record satisfies the minimum schema.
5. **`WRITING_STAGING`**: In a single readwrite transaction, writes songs and sheets to IndexedDB under version key `[newVersion, id]`.
6. **`ATOMIC_COMMIT`**: Writes `catalog_versions` and updates `catalog_meta` record `key: "active"` to point to `newVersion`.
7. **`ACTIVE`**: Sync banner dismisses, category counts calculate, and user enters the full app with complete offline capability.

---

## 11. Manual Catalog-Update and Cache Expiration Strategy

### Strict Policy: No Blind Cache Deletions
The update control in the application means **"Check for lyrics/catalog updates"**, NOT "delete all local data".
The app must **never** blindly clear browser caches, purge IndexedDB, or delete user state.

### Decoupled Version Architecture
To prevent indiscriminate data wiping, four completely separate versions are maintained independently:
1. **Web Application / Service Worker Version** (`tg-shell-v1`): Updated only when application code changes are deployed.
2. **Firebase Lyrics-Catalog Version** (`lastUpdateTimestamp`): Monotonically increasing version tracking lyrics data changes.
3. **Static Asset / Image Cache Version** (`tg-images-v1`): Bounded runtime cache for song sheet cover images.
4. **Favorites / Preferences Schema Version** (`v1`): Completely decoupled from catalog updates; survives all migrations.

### Required 12-Step Update Flow
```mermaid
stateDiagram-v2
    ACTIVE_IDLE --> CHECKING_VERSION: User taps "Check for Updates"
    CHECKING_VERSION --> ACTIVE_IDLE: Server version == vActive (Show "Your song data is up to date")
    CHECKING_VERSION --> UPDATE_AVAILABLE: Server version > vActive
    CHECKING_VERSION --> CHECK_FAILED: Network offline / timeout
    CHECK_FAILED --> ACTIVE_IDLE: Dismiss notification (vActive remains 100% usable)
    
    UPDATE_AVAILABLE --> DOWNLOADING_CANDIDATE: User accepts / triggers update
    DOWNLOADING_CANDIDATE --> VALIDATING_CANDIDATE: Download complete
    DOWNLOADING_CANDIDATE --> UPDATE_FAILED: Network dropped
    
    VALIDATING_CANDIDATE --> STAGING_CANDIDATE: Validation passed
    VALIDATING_CANDIDATE --> UPDATE_FAILED: Corrupt payload
    
    STAGING_CANDIDATE --> ATOMIC_SWITCH: IDB write complete
    STAGING_CANDIDATE --> UPDATE_FAILED: Write error
    
    ATOMIC_SWITCH --> PRUNING_OLD: catalog_meta points to vNew
    PRUNING_OLD --> ACTIVE_IDLE: vOld pruned; UI updated
    
    UPDATE_FAILED --> ACTIVE_IDLE: Show error with retry; vActive untouched
```

1. **Step 1: Read Lightweight Version**: Query `/lastUpdateTimestamp.json` (~20 bytes).
2. **Step 2: Compare Version**: Compare server version with active version in `catalog_meta`.
3. **Step 3: Up-to-Date Feedback**: If versions match, report: *"Your song data is up to date."*
4. **Step 4: Update Notification**: If server version is newer, prompt the user with update details and catalog version.
5. **Step 5: Download Complete Datasets**: Fetch candidate `/songs.json` and `/sheets.json` in full.
6. **Step 6: Comprehensive Validation**: Validate required metadata, songs, sheets, IDs, category tokens, and references.
7. **Step 7: Separate Candidate Staging**: Store candidate records in IndexedDB under compound key `[vCandidate, id]`, keeping `vActive` completely untouched.
8. **Step 8: Atomic Activation**: Execute a single IndexedDB transaction updating `catalog_meta.activeVersion = vCandidate`.
9. **Step 9: Preserve Favorites & Preferences**: User favorites and preferences reside in independent stores and are never touched during update.
10. **Step 10: Retain Previous Catalog on Failure**: If download, validation, storage, or transaction aborts, `catalog_meta.activeVersion` remains `vActive`.
11. **Step 11: Mark Installed After Activation**: Report update completion only after atomic activation succeeds.
12. **Step 12: Allow Non-Blocking Retry**: Provide explicit retry controls after any failure without blocking normal browsing.

---

## 12. Atomic Activation, Failure Recovery, and Rollback

1. **Non-Destructive Staging**:
   - When staging `vCandidate` (e.g., version 41), records are written with compound key `[41, id]`.
   - The active catalog records with compound key `[40, id]` remain untouched.
   - All user navigation continues reading from `[40, id]`.
2. **Atomic Pointer Switch**:
   - A single IndexedDB transaction writes `catalog_meta["active"] = { activeVersion: 41, ... }`.
   - From this instant forward, all queries read from version `41`.
3. **Interruption Safety**:
   - If the device powers off, the browser crashes, or the network disconnects at *any* millisecond prior to updating `catalog_meta`, the active pointer remains `40`.
   - On relaunch, the application loads version `40` seamlessly.
4. **Post-Activation Cleanup**:
   - Only after `catalog_meta` successfully commits `41`, an asynchronous background sweep deletes records where `version < 41` to conserve device storage.
5. **Cross-Tab Synchronization**:
   - Uses `BroadcastChannel('catalog_channel')` to notify other open tabs when an update is activated, prompting them to refresh their local memory cache without page reload.

---

## 13. Favorites Durability Strategy and Backup Export/Import

### Primary Storage: IndexedDB
User favorites are treated as critical, permanent personal data and are stored in a dedicated `favorites` object store in IndexedDB.
Favorites are **NEVER** stored in:
- React component state alone.
- Service worker Cache Storage.
- Firebase's temporary browser memory cache.
- Browser cookies.
- Replaceable catalog stores that get wiped during synchronization.

### Durability Guarantees
- **Survives Normal Refreshes**: Directly read from IndexedDB on every load.
- **Survives Browser Restarts**: IndexedDB commits to disk.
- **Survives PWA Installation**: Site storage is shared between browser and standalone mode on the same origin.
- **Survives Service Worker Updates**: Cache storage updates do not touch IndexedDB.
- **Survives Catalog Updates**: Because catalog records use compound keys `[version, id]`, updates never touch the `favorites` store.
- **Survives App Code Updates & Migrations**: Schema migrations run non-destructively.
- **Preserves Timestamps & Stable IDs**: Stores `{ songId: "001", addedAt: 1728000000000 }`.
- **Missing Catalog Songs**: If a song is removed or renumbered in a newer catalog, the favorite row is **preserved** and displayed as:
  > *"Song #{songId} (Not in current catalog)"*  
  with an option for the user to manually remove it. It is **never silently deleted**.

### Unavoidable Storage Limitations
The user must be made aware of platform limitations where browser data cannot be saved:
1. User manually clears Safari / Chrome "Clear History and Website Data".
2. User browses in Private Browsing / Incognito mode (where IndexedDB is ephemeral).
3. The operating system (particularly iOS WebKit) purges site storage under extreme device storage pressure (mitigated by calling `navigator.storage.persist()`).
4. Origin or domain changes.

### Versioned JSON Export and Import Backup Design
To protect users against unexpected device storage loss, an offline-compatible, client-side JSON export/import backup feature is provided:
- **Export**: Generates and downloads a small, formatted JSON file: `thuthiyin-geethangal-favorites-{YYYY-MM-DD}.json`.
  ```json
  {
    "schemaVersion": 1,
    "app": "thuthiyin-geethangal",
    "exportedAt": "2026-10-04T15:00:00.000Z",
    "favorites": [
      { "songId": "001", "addedAt": 1728000000000 },
      { "songId": "042", "addedAt": 1728000100000 },
      { "songId": "299", "addedAt": 1728000500000 }
    ]
  }
  ```
- **Import**: Allows selecting a backup `.json` file, parses and validates the schema, deduplicates IDs with existing stored favorites, merges `addedAt` timestamps, and commits them transactionally to IndexedDB.
- **No Cloud/Account Requirement**: Operates 100% locally on the device; no user accounts or cloud databases are introduced.

---

## 14. Offline-First Architecture & Dual Persistence Systems

### Offline-First Baseline: Never a Blank Screen
After the first successful online synchronization, launching the application offline must display:
- Top header / navigation with branding and logo.
- Bottom navigation bar (if present in Android).
- App icon and local vector drawables.
- Page layout and navigation shell.
- Full lyrics catalog (all hymns).
- Category browsing grid (`Contents`).
- Lyrics reader with full text.
- Song sheets with cached metadata.
- Favorites list.
- Settings and themes.
- Clear offline status indicator pill.
- Seamless navigation between all local screens.
- **Zero blank browser error pages**.

### Dual Persistence Systems Breakdown

#### System 1: Service Worker + Cache Storage (`tg-shell-v1`)
Manages application assets and executable bundles:
- Next.js application shell HTML (`/`, `/contents`, `/offline`).
- Bundled JavaScript chunks and CSS styles.
- Local system fonts and Unicode typography declarations.
- App icons, launcher graphics, and approved static assets.
- Offline fallback page (`/offline`).
- Runtime image cache (`tg-images-v1`) for sheet cover thumbnails.

#### System 2: IndexedDB (`ThuthiyinGeethangalDB`)
Manages structured domain data and personal state:
- Versioned song catalog (`songs` store with compound key `[version, id]`).
- Sheets metadata and ordered track references (`sheets` store).
- Category indexes and song counts.
- Active catalog metadata (`catalog_meta`).
- Candidate / staging catalog during updates.
- User favorites with timestamps (`favorites` store).
- User preferences (theme mode, palette, font size) (`preferences` store).
- Synchronization status and version history.

#### Firebase Network-Only Rule in Service Worker
The service worker **NEVER** caches Firebase version checks (`/lastUpdateTimestamp.json`) or database REST calls in Cache Storage. Realtime Database calls are network-only; IndexedDB serves as the exclusive, verified local storage layer.

#### Service Worker Update Flow
- Service worker updates in the background without interrupting active reading.
- When an update is waiting, an unobtrusive banner notifies the user: *"App update ready. Tap to reload."*
- App never forces a page reload while a user is actively reading lyrics.

---

## 15. Image Caching and Failure Behavior

1. **Sheet Image Architecture**:
   - Song sheets contain cover images referenced by remote URLs in field `I`.
2. **Dedicated Image Cache**:
   - Uses a dedicated Cache Storage bucket: `tg-images-v1`.
3. **Runtime Image Strategy**:
   - Stale-While-Revalidate with a bounded cache limit (maximum 50 images, pruned FIFO).
4. **Failure & Offline Fallback**:
   - If an image fails to load (due to CORS restrictions, missing file, or offline without cache), the UI displays a clean, responsive SVG sheet placeholder with the sheet's title and date.
   - Image loading errors must never crash or prevent navigation into the sheet's song list.

---

## 16. PWA Manifest and iPhone Installation Experience

### Manifest Configuration (`app/manifest.ts`)
```ts
import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Thuthiyin Geethangal',
    short_name: 'Geethangal',
    description: 'Tamil and Malayalam Christian Hymns & Song Sheets',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7FDFF',
    theme_color: '#005E9B',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
```

### iPhone / iPad Installation Workflow
- **Honesty**: JavaScript cannot trigger installation on iOS.
- **Detection**:
  ```ts
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
  ```
- **Instructional Bottom Sheet**:
  - If `isIos && !isStandalone` and the user has not dismissed the notice within the last 14 days:
    - Display a dismissible educational sheet at the bottom of the screen.
    - Clear 3-step visual instruction:
      1. Tap the **Share** button in Safari's toolbar (box with arrow pointing up).
      2. Scroll down and tap **Add to Home Screen** (`+` icon).
      3. Tap **Add** in the top right corner.
    - "Don't show again" button immediately persists a timestamp to `preferences` in IndexedDB.

---

## 17. Screen Wake Lock Lifecycle (Android "Screen Always On" Parity)

### Objective & Android Parity
The Android application sets `FLAG_KEEP_SCREEN_ON` on the lyrics screen (`SongViewActivity`) so worshippers and musicians can read or sing without the screen sleeping. The web application replicates this behavior via the Screen Wake Lock API.

### Lifecycle Controller (`lib/pwa/wake-lock.ts`)
1. **Acquire on Active View**: When a lyrics page (`/songs/[id]`) mounts and is visible, automatically request a screen wake lock:
   ```ts
   let wakeLockSentinel: WakeLockSentinel | null = null;
   async function requestWakeLock() {
     try {
       if ('wakeLock' in navigator) {
         wakeLockSentinel = await navigator.wakeLock.request('screen');
         updateWakeLockState('active');
         wakeLockSentinel.addEventListener('release', () => {
           updateWakeLockState('released');
         });
       } else {
         updateWakeLockState('unsupported');
       }
     } catch (err) {
       updateWakeLockState('denied');
     }
   }
   ```
2. **Active by Default**: Wake lock is requested immediately without requiring user opt-in.
3. **Release on Unmount**: When navigating away from the lyrics reader, explicitly call `wakeLockSentinel.release()`.
4. **Re-acquire on Visibility Change**:
   ```ts
   document.addEventListener('visibilitychange', async () => {
     if (document.visibilityState === 'visible' && isLyricsActive) {
       await requestWakeLock();
     }
   });
   ```
5. **Re-acquire after Interruption**: Handles tab switches, incoming calls, lock screen wakeups, and navigation returns.
6. **Explicit Visual Representation**:
   - The UI includes a clear status indicator pill:
     - `Active`: Screen sleep prevention active (matching Android default).
     - `Unsupported`: Browser does not support Wake Lock API.
     - `Denied`: OS battery saver / permissions prevented lock.
     - `Released`: User toggled off or page inactive.
7. **Optional User Control**: If Android includes a screen-stay-on toggle in settings or lyrics action bar, provide an exact toggle switch to release/re-acquire.
8. **Graceful Fallback**: Failure to acquire wake lock (e.g. low power mode) must **never** prevent lyrics from rendering.
9. **Platform Honesty**: Acknowledge that web applications cannot override iOS Safari operating system power-saving policies or device auto-lock when Low Power Mode is enforced.
10. **Device Verification**: Mandatory physical iPhone testing in standalone/Home Screen mode to verify screen stays illuminated for at least 3 minutes.

---

## 18. Theme, Typography, Tamil Rendering, Accessibility, and Responsive Behavior

1. **Theme Design System**:
   - Vanilla CSS custom properties defined in `styles/themes.css`:
     - Light Mode: `--bg-primary: #F7FDFF`, `--surface: #FFFFFF`, `--text-primary: #0F172A`, `--text-secondary: #475569`, `--primary: #005E9B`.
     - Dark Mode: `--bg-primary: #0B1118`, `--surface: #151F2B`, `--text-primary: #F1F5F9`, `--text-secondary: #94A3B8`, `--primary: #38BDF8`.
   - Theme toggle respects system preference by default, with manual override saved to `preferences`.
2. **Tamil & Malayalam Typography**:
   - Modern Unicode font stack:
     ```css
     font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Mukta Malar", "Noto Sans Tamil", "Noto Sans Malayalam", sans-serif;
     ```
   - No legacy ASCII/mojibake encodings.
   - Clean line-height (`1.6` to `1.8`) for Tamil diacritics and vowel ligatures to prevent vertical clipping.
3. **iPhone Safe Area Handling**:
   - Viewport meta: `viewport-fit=cover`.
   - Container padding:
     ```css
     padding-top: max(16px, env(safe-area-inset-top));
     padding-bottom: max(16px, env(safe-area-inset-bottom));
     padding-left: max(16px, env(safe-area-inset-left));
     padding-right: max(16px, env(safe-area-inset-right));
     ```
4. **Accessibility (WCAG AA Compliance)**:
   - Minimum touch targets >= 44x44 CSS pixels for all interactive buttons.
   - High contrast ratios (minimum 4.5:1 for body text, 3:1 for large headers).
   - Screen-reader accessible: `aria-expanded` on dropdowns, `aria-live="polite"` on sync progress announcements.
   - Categories with 0 songs marked with `aria-disabled="true"` rather than being omitted.

---

## 19. Error and Offline States

1. **Zero-Network First Launch**:
   - Clear banner: *"Internet connection required for initial hymn download. Connect and tap Retry."*
2. **Network Disruption During Staging**:
   - Download fails -> Transaction aborts -> Staged candidate is purged -> User notified with retry button -> Previously active catalog untouched.
3. **Offline Browsing with Active Catalog**:
   - App functions completely normally. A subtle header badge indicates *"Offline (Hymns v{version})"*.
4. **Corrupted Song Data from Network**:
   - Record-level validator catches invalid fields, logs error to internal diagnostic store, and falls back to a placeholder without corrupting the rest of the catalog.
5. **Storage Quota Exceeded**:
   - Graceful alert explaining browser storage limit reached. Prompt to clear cached sheet images (never deleting favorites or hymns).

---

## 20. Security, Privacy, Firebase Cost, and Abuse Risks

1. **Zero Secret Leakage**:
   - No service account keys, private signing keys, or Firebase Admin credentials in repository code or bundles.
2. **XSS Protection**:
   - All lyrics, titles, and Firebase strings are rendered strictly via standard React JSX text nodes (`<span>{lyrics}</span>`).
   - Never use `dangerouslySetInnerHTML`.
3. **Safe External Links**:
   - All external links (YouTube, WhatsApp, website) include `rel="noopener noreferrer" target="_blank"`.
4. **Firebase Bandwidth & Cost Safeguards**:
   - **No Realtime Listeners**: The app does not maintain open WebSockets (`onValue`) listening to root nodes, avoiding constant background bandwidth.
   - **REST Single-Shot Reads**: Version check requests only `/lastUpdateTimestamp.json` (~20 bytes).
   - **Download Once**: The full catalog is fetched only once per catalog version. Subsequent app visits produce zero Firebase egress.
5. **Security Headers**:
   - Configured in `next.config.mjs`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and strict Content Security Policy (CSP) permitting Firebase RTDB endpoints and approved image hosts.

---

## 21. Exact Files Expected to Be Created During Phase 1

Upon explicit approval to proceed with Web Phase 1 (Data Foundation), the following exact files will be created:

1. `.gitignore` - Standard Next.js ignores plus sensitive environment files.
2. `.env.example` - Template showing `NEXT_PUBLIC_FIREBASE_*` variable names with placeholders.
3. `package.json` - Package manifest with approved stable dependencies.
4. `tsconfig.json` - Strict TypeScript configuration.
5. `next.config.mjs` - Next.js config with security headers and image remote patterns.
6. `app/layout.tsx` - Minimal root layout with safe-area viewport.
7. `app/page.tsx` - Temporary diagnostic view verifying IndexedDB and sync states.
8. `lib/firebase/config.ts` - Validated environment config reader.
9. `lib/firebase/client.ts` - Client-side Firebase app initialization.
10. `lib/firebase/rtdb-reader.ts` - Typed read client for Firebase RTDB.
11. `lib/catalog/types.ts` - Complete domain and Firebase data contracts.
12. `lib/catalog/schema.ts` - Zod runtime schemas for data validation.
13. `lib/catalog/parser.ts` - Parsers for category `S` and sheet `N` encoded pairs.
14. `lib/catalog/idb-schema.ts` - IndexedDB store schemas and versioning.
15. `lib/catalog/storage.ts` - IndexedDB repository (CRUD for songs, sheets, meta).
16. `lib/catalog/sync-machine.ts` - Initial sync and update state machines.
17. `lib/favorites/storage.ts` - Dedicated favorites repository.
18. `lib/preferences/storage.ts` - Dedicated preferences repository.
19. `lib/utils/song-number.ts` - ID normalization helpers.
20. `lib/utils/date-parser.ts` - Date conversion helpers.
21. `tests/unit/parser.test.ts` - Unit tests for category and sheet parsing.
22. `tests/unit/song-number.test.ts` - Unit tests for normalization.
23. `tests/integration/idb-catalog.test.ts` - Automated IndexedDB integration tests using `fake-indexeddb`.

---

## 22. Dependencies Proposed and Why Each Is Needed

### Production Dependencies
| Package | Proposed Version | Rationale |
|---|---|---|
| `next` | `^14.2.x` (or stable `15.x`) | Core web application framework (App Router, static rendering, PWA support). |
| `react` | `^18.3.x` (or `^19.x`) | Core UI library. |
| `react-dom` | `^18.3.x` (or `^19.x`) | DOM renderer for React. |
| `firebase` | `^10.13.x` | Official client SDK for modular Realtime Database reads. |
| `idb` | `^8.0.x` | Lightweight (1.2kB) promise-based wrapper around IndexedDB for robust async transactions. |
| `zod` | `^3.23.x` | Lightweight runtime schema validation to ensure remote Firebase data is safe before staging. |

### Development Dependencies
| Package | Proposed Version | Rationale |
|---|---|---|
| `typescript` | `^5.5.x` | Static typing and compile-time correctness. |
| `@types/node` | `^20.x` | Type definitions for Node.js build runtime. |
| `@types/react` | `^18.3.x` | Type definitions for React. |
| `@types/react-dom` | `^18.3.x` | Type definitions for React DOM. |
| `vitest` | `^2.0.x` | Fast, modern test runner for unit and integration tests. |
| `fake-indexeddb` | `^6.0.x` | In-memory IndexedDB implementation for reliable automated testing of staging/rollback without a real browser. |

---

## 23. Automated Tests and Commands

### Test Execution Commands
- `npm run test`: Executes Vitest test suite once across all unit and integration tests.
- `npm run test:watch`: Runs tests in interactive watch mode during development.
- `npm run build`: Executes Next.js production build and TypeScript type check.

### Automated Test Cases Planned for Phase 1
1. **Parser Tests (`tests/unit/parser.test.ts`)**:
   - Verify category `....` is preserved exactly without alteration.
   - Verify category `mal` is parsed as Malayalam.
   - Verify standard Tamil character categories (`அ`, `க`, etc.).
   - Verify sheet string `(1,5),(2,25)` parses into `[{ order: 1, songId: "005" }, { order: 2, songId: "025" }]`.
   - Verify malformed pairs (e.g. `(abc,5)`) fail gracefully without throwing.
2. **Song ID Normalization (`tests/unit/song-number.test.ts`)**:
   - `"1"` -> `"001"`, `"42"` -> `"042"`, `"299"` -> `"299"`, `"1001"` -> `"1001"`.
3. **IndexedDB Staging & Rollback (`tests/integration/idb-catalog.test.ts`)**:
   - Verify full catalog stages into `v1` and activates `catalog_meta["active"] = 1`.
   - Simulate interrupted staging of `v2`; verify `catalog_meta["active"]` remains `1` and `v1` songs are intact.
   - Verify favorite added during `v1` survives catalog upgrade to `v2`.

---

## 24. Numbered Desktop-Browser Verification Steps

1. Start development server: `npm run dev`.
2. Open `http://localhost:3000` in Chrome/Firefox.
3. Observe initial diagnostic UI showing `NO_CATALOG` state.
4. Click "Perform Initial Sync" (using mock or read-only Firebase emulator data).
5. Verify progress indicator transitions: `FETCHING` -> `VALIDATING` -> `WRITING` -> `ACTIVE`.
6. Inspect browser DevTools -> Application -> IndexedDB -> `ThuthiyinGeethangalDB`.
7. Confirm object stores populated: `catalog_meta` (`activeVersion: N`), `songs`, `sheets`.
8. Disconnect network in DevTools (Network tab -> "Offline").
9. Reload page (`Ctrl+R` / `Cmd+R`).
10. Confirm catalog reads directly from IndexedDB without network requests and displays active state.
11. Add a song to favorites; confirm record written to `favorites` store.
12. Simulate a catalog update; confirm favorites remain completely untouched.

---

## 25. Numbered Physical-iPhone Verification Steps (Local Testing, No Deployment)

1. Serve local production build over secure localhost / local network HTTPS (e.g. `next dev --experimental-https` or local reverse proxy on LAN IP) to allow iPhone on the same Wi-Fi network to connect via HTTPS, without deploying to Vercel.
2. Open local HTTPS URL on physical iPhone using Safari.
3. Observe clean layout respecting notch and dynamic island safe areas (`env(safe-area-inset-top)`).
4. Tap "Perform Initial Sync" over local network / Wi-Fi; verify complete progress bar animation.
5. Tap Safari **Share** button -> **Add to Home Screen** -> Tap **Add**.
6. Verify home screen icon, title ("Geethangal"), and clean launch screen.
7. Launch the app from the Home Screen icon; confirm standalone mode (no Safari address bar).
8. Enable iPhone **Airplane Mode** (completely offline).
9. Force-close the app from iOS App Switcher and relaunch from the Home Screen icon.
10. Confirm the application opens immediately and displays the installed catalog offline.
11. Navigate to a lyrics screen; confirm Tamil Unicode renders crisply without font box artifacts.
12. Leave the lyrics screen open for 3 minutes without touching; confirm the screen remains awake (Wake Lock active).
13. Switch to another app, then return; confirm wake lock re-acquires without error.
14. Disable Airplane Mode; trigger a catalog update check; confirm non-blocking update prompt.

---

## 26. Known Limitations

1. **iOS Safari Storage Eviction**:
   - Under severe device storage pressure, iOS WebKit may purge IndexedDB data for web apps unused for extended periods. (Mitigated by requesting `navigator.storage.persist()` when available and providing a JSON backup export/import feature).
2. **No Programmatic iOS Install**:
   - Safari iOS does not support programmatic install prompts; user guidance must remain instructional.
3. **Cross-Device Favorites**:
   - Without user authentication and cloud synchronization, favorites are bound to the local device's browser/PWA instance.
4. **Wake Lock in Low Power Mode**:
   - iOS may reject or revoke screen wake locks when the battery is in Low Power Mode.

---

## 27. Safe Rollback Strategy

1. **Client-Side Data Rollback**:
   - Because catalog versions are keyed as compound keys `[version, id]`, if a newly activated version exhibits unexpected runtime issues, the app can roll back `catalog_meta["active"]` to the previous version integer in a single transaction.
2. **Local Build Rollback**:
   - Re-compiling a previous clean source checkout via `npm run build` instantly restores the verified local build artifact.
3. **Repository Rollback**:
   - Strictly git-safe: if an implementation phase needs to be rolled back, clean commits can be reverted using `git revert` without rewriting published history.

---

## 28. Explicit Implementation Readiness Breakdown & Items Requiring User Input

### Implementation Readiness Breakdown

#### 1. What Can Be Implemented Immediately (Phase 1 Local Scope)
- Next.js application scaffold with App Router and TypeScript at the repository root.
- Pure CSS design system foundation with CSS custom properties.
- Complete domain types and Zod runtime validation schemas for songs, sheets, and metadata.
- Parsers for liturgical Tamil categories (`S`), special `....`, `mal`, and sheet encoded pairs `N`.
- Complete IndexedDB storage engine (`idb`) with compound version keys `[version, id]` and independent `favorites`/`preferences` stores.
- Initial synchronization state machine and non-destructive 12-step catalog update engine.
- Favorites storage engine with versioned JSON export and import backup utilities.
- Screen Wake Lock lifecycle manager with visibility event listeners and status representation.
- Comprehensive automated test suite (Vitest + `fake-indexeddb`) verifying parsers, ID normalization, staging, atomic commit, rollback, and favorites preservation.
- Local diagnostic dashboard (`app/page.tsx`) to verify all data flows.

#### 2. What Is Now Fully Available in Reference Snapshot (Unblocked)
- App launcher icon (`applogo2024.jpg`) and header logo/title banners (`app_title.png` light & dark).
- Official color hex codes (`res/values/colors.xml`) and light/dark theme attributes (`res/values/themes.xml`, `res/values-night/themes.xml`).
- Layout dimensions, margins, and component heights directly extracted from the 16 layout XMLs.
- Button graphics and drawables (`os_*.png`, `star_*.png`, `back_btn.png`, `on_btn.png`, `off_btn.png`, `plus_btn.png`, `minus_btn.png`).
- Vector drawables ready for SVG conversion (`baseline_wifi_tethering_24.xml`, `settings_light.xml`, `settings_dark.xml`, `baseline_search_24.xml`).
- Localized UI text strings and toast messages (`res/values/strings.xml`).
- Complete application logic and edge-case handling across 15 Java files.

#### 3. What Requires Screenshots or Screen Recordings
- Visual proof of physical Android phone screens (MainActivity, Contents grid, Song list, SongView lyrics reader, Search keypad, Sheets gallery, Favorites, Settings, Info, and Update dialogs) to ensure 100% exact replica styling, margins, elevations, and dialog aesthetics.

#### 4. What Requires Firebase Configuration
- Public web configuration environment variables placed in `.env.local`:
  `NEXT_PUBLIC_FIREBASE_API_KEY`
  `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  `NEXT_PUBLIC_FIREBASE_DATABASE_URL`
  `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
  `NEXT_PUBLIC_FIREBASE_APP_ID`
- Confirmation of whether public read access is enabled on production RTDB or emulator suite is used for Phase 1.

#### 5. What Cannot Be Identical Because of Browser / iOS Limitations
- **Programmatic App Install on iOS**: Safari requires manual Share -> Add to Home Screen; instructional bottom sheet used instead of silent install.
- **Screen Always-On in Low Power Mode**: Web Screen Wake Lock API is suspended by iOS when battery saver is active; fails gracefully without degrading lyrics.
- **Native OS App Intents**: YouTube and WhatsApp open via Universal Links or mobile web tabs (`_blank`) instead of native Android intent dispatchers.
- **Persistent Private App Storage**: Web storage can be evicted by iOS WebKit under extreme device storage pressure; mitigated by `navigator.storage.persist()` and local JSON export/import backup.

#### 6. Renewed Approval Status
- **Explicit Approval Required**: Because this update clarifies and materially expands the product requirements to strict Android feature/UI parity, asset request protocols, and offline dual-persistence constraints, this revised implementation plan requires renewed user approval before any code scaffolding or package installation begins.

---

## 29. Phase 2R: Stabilization, Data-Safety & Custom Install-App Experience Specification

### 29.1 Dual-Track Scope

Phase 2R comprises two mandatory, inseparable tracks:
- **Track A: Runtime & Data-Safety Stabilization**:
  1. Resolution of Next.js chunk/module runtime failures and establishment of a safe build/dev command order.
  2. Repair of the catalog update engine's atomicity in `executeCatalogSync()` to prevent active catalog purging.
  3. Update-dialog correctness and graceful offline behavior.
  4. Real rendered component and UI navigation tests in a DOM environment.
  5. Console error and unhandled promise rejection audit.
  6. Responsive overflow audit across small viewports (iPhone SE 320px/375px through tablet).
  7. Smooth transitions with full `@media (prefers-reduced-motion: reduce)` support.
- **Track B: Custom Install-App Experience**:
  1. Centralized discriminated-union modal coordinator (`ModalCoordinator.tsx`).
  2. Qualified idle automatic install suggestion (no blind timers, no back-to-back prompts).
  3. Permanent manual `Install App` action in `/info` reflecting dynamic standalone status.
  4. Comprehensive iOS/iPadOS detection (accounting for desktop-like iPadOS user agents).
  5. Complete `beforeinstallprompt` event lifecycle for supported non-iOS Chromium browsers.
  6. PWA Web App Manifest with generated crisp PNG icons (192, 512, 180 apple-touch, and maskable).
  7. Exact dismissal persistence (`shown`, `Not now`, `Got it`, `Don't remind me`).
  8. Tamil-first localized instructional copy.
  9. Honest reporting: manifest & instructions implemented in Phase 2R; full service worker shell offline caching in Phase 3.

---

### 29.2 Correct Web Storage Terminology & Concept Separation

- **Correct Terminology**: All references to catalog storage in the web application refer exclusively to:
  > *"Downloading and installing the complete lyrics catalog into IndexedDB for offline use."*
  (The web app does not use SQLite; all Android SQLite references remain confined to legacy reference context).
- **Four Independent Concepts**:
  1. `Install App`: Adding the PWA to the device Home Screen for standalone display.
  2. `Download Songbook for Offline Use`: Downloading the full lyrics catalog from Firebase into IndexedDB.
  3. `Check for Lyrics Updates`: Comparing Firebase RTDB catalog version against local IndexedDB version.
  4. `App Update Available`: Service worker application shell updates (deferred to Phase 3).

---

### 29.3 Catalog Atomicity Repair (`executeCatalogSync`)

#### The Identified Flaw
In the original `executeCatalogSync()` implementation, a failure occurring in a post-activation step (such as `setPreference(KEY_IS_FIRST_VISIT)` or background pruning) jumped into `catch (err)`. The catch block unconditionally checked `if (candidateVersion > 0)` and executed `purgeStagedVersion(candidateVersion)`. This deleted the catalog that was **already committed as active**, leaving `catalog_meta.active` pointing to a missing or corrupted version.

#### The Required Fix
1. **Explicit Pre/Post-Activation Boundary**:
   - Maintain an `isActivated = false` tracking flag.
   - Set `isActivated = true` immediately after `await activateCandidateCatalog(metadata)`.
2. **Post-Activation Resilience**:
   - If an error occurs after `isActivated === true` (e.g. non-critical preference write failure or background pruning warning), log a warning but **never purge or roll back the active catalog**. Return `metadata` successfully.
3. **Pre-Activation Cleanup Only**:
   - If an error occurs during download, normalization, schema validation, or staging (before `activateCandidateCatalog`), purge the candidate version from `songs` and `sheets`. The active catalog version remains 100% active and untouched.
4. **Verification of Activation**:
   - Before completing activation, verify that the new version is readable from IndexedDB (`getCatalogMetadata(candidateVersion)` and `getCategoryCounts()`).
5. **Preserve Previous Working Catalog**:
   - Background pruning must keep the immediately preceding working version as a fallback rather than aggressively deleting all prior data.
6. **Boundary Failure Testing**:
   - Unit tests must simulate failure at every boundary: network drop, schema failure, quota exceeded during staging, and preference write failure after activation.

---

### 29.4 Safe Dev/Build Server Workflow & Runtime Chunk Repair

#### Problem Analysis
Running `npm run build` while `next dev` is running concurrently in the background overwrites and empties the `.next/` directory. The active `next dev` server retains in-memory module hashes referencing chunks (e.g., `./161.js`, `./fd9d1056-*.js`) that no longer exist on disk, resulting in missing-chunk runtime errors when browsing.

#### Mandatory Command Sequence
1. **Inspect and Stop Dev Server**:
   - Identify the background development task.
   - Gracefully terminate the process before initiating a production build.
2. **Clean Stale Build Artifacts**:
   - Remove only the `.next` directory (`rmdir /s /q .next` on Windows).
   - Never clear IndexedDB or user preferences during build artifact cleanup.
3. **Execute Verification Pipeline**:
   - Run unit/integration tests: `npm run test`.
   - Run type-check: `npx tsc --noEmit`.
   - Run lint: `npm run lint`.
   - Run production build: `npm run build`.
4. **Restart Clean Development Server**:
   - Start a fresh `npx next dev -p 3000` only after the build finishes cleanly.
5. **Strict Rule**:
   - `next build` and `next dev` must **never** be run concurrently against the same working directory.

---

### 29.5 Centralized Modal and Sheet Coordinator

To eliminate independent boolean states and guarantee that modal dialogs never stack or overlap:

#### State Architecture (`components/providers/ModalCoordinator.tsx`)
```ts
export type ActiveOverlay =
  | { type: 'catalog-recovery'; message: string; onRetry: () => void }
  | { type: 'initial-catalog-install'; onSuccess: (version: number) => void; onDismiss?: () => void }
  | { type: 'catalog-update-progress'; progress: string }
  | { type: 'catalog-update-available'; serverVersion: number; alertMessage?: string; onUpdate: () => void; onDismiss: () => void }
  | { type: 'install-app'; source: 'automatic' | 'manual'; browserType: BrowserType }
  | { type: 'backup-restore'; onClose: () => void }
  | null;
```

#### Strict Priority Arbitration
The coordinator manages a single `activeOverlay` state. When an overlay request arrives:
1. **Priority 1 (Highest)**: `catalog-recovery` (blocks all navigation).
2. **Priority 2**: `initial-catalog-install` (first-time catalog download).
3. **Priority 3**: `catalog-update-progress` (syncing new lyrics).
4. **Priority 4**: `catalog-update-available` (new version prompt).
5. **Priority 5**: `install-app` (PWA installation instructions).
6. **Priority 6 (Lowest)**: `backup-restore` / dialog sheets.

If an `install-app` request is triggered while an overlay of Priority 1–4 is active, it is strictly rejected or dropped. Independent boolean dialog states across components are prohibited.

---

### 29.6 Qualified Automatic Install Suggestion Timing

A blind timer (e.g. 3.5 seconds) is strictly insufficient. The automatic install suggestion is presented only when **all** of the following conditions are satisfied:
1. **Installed Active Catalog**: A verified, usable catalog exists in IndexedDB (`activePointer !== null`).
2. **No Higher-Priority Overlay**: `activeOverlay === null`.
3. **Stable Home Route**: The user is currently on `/` (not in a subpage or during navigation).
4. **Not Running in Standalone Mode**: The app is running in browser mode (`!isStandalone()`).
5. **Document Visibility**: `document.visibilityState === 'visible'`.
6. **User Idle on Home**: The user has been on the Home screen for an idle period (at least 4 seconds) without active typing or scrolling.
7. **Session Suppression**: `sessionStorage.getItem('install_sheet_shown_this_session')` is null.
8. **Cooldown Compliance**: At least 7 days have elapsed since the last dismissal (`installPromptDismissedAt`).
9. **Dismissal Limit**: Total dismissals < 2 (`installPromptDismissCount < 2`).
10. **Not Disabled**: `installPromptNeverAsk !== true`.
11. **No Back-to-Back Prompts**: On the first visit where the initial catalog was just installed, the install suggestion is **suppressed for that entire session**. It will only be suggested on a subsequent stable return visit.

---

### 29.7 Exact Dismissal & Persistence Semantics

Stored in IndexedDB `preferences` store (isolated from catalog updates):
- **`shown`**: Recorded in `sessionStorage` (`install_sheet_shown_this_session = 'true'`). Prevents re-prompting during the active browser session.
- **`Not now` (Dismissal)**:
  - Increments `installPromptDismissCount` by 1.
  - Sets `installPromptDismissedAt = Date.now()`.
  - Triggers the 7-day cooldown.
  - If `installPromptDismissCount >= 2`, automatic suggestions cease permanently.
- **`Don't remind me automatically`**:
  - Sets `installPromptNeverAsk = true`.
  - Permanently disables automatic suggestions.
- **`Got it` (Instruction Acknowledged)**:
  - Closes the bottom sheet cleanly.
  - Does **not** claim installation has completed.
  - Sets session suppression without incrementing the dismissal penalty count.
- **Manual Opening**:
  - Opening the sheet via the **About** screen (`/info`) never increments `installPromptDismissCount`.
- **Navigation/Interruption**:
  - Tab closing or browser backgrounding does not count as a user dismissal.
- **Manual Action Invariance**:
  - Automatic suppression never disables the permanent manual button in `/info`.

---

### 29.8 Comprehensive iOS and iPadOS Detection

Detection must account for iPadOS devices reporting desktop Mac user agents:
```ts
export type BrowserType = 'ios-safari' | 'ios-other' | 'chromium' | 'generic';

export function detectBrowserEnvironment(): {
  isIOS: boolean;
  browserType: BrowserType;
  isStandalone: boolean;
} {
  if (typeof window === 'undefined') {
    return { isIOS: false, browserType: 'generic', isStandalone: false };
  }

  const ua = navigator.userAgent;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;

  // Differentiate iPadOS (reports Macintosh with touch points) from standard desktop Mac
  const isIPadOS =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) || isIPadOS;

  if (isIOS) {
    // Detect Chrome (CriOS), Edge (EdgiOS), Firefox (FxiOS) on iOS
    if (/CriOS|EdgiOS|FxiOS/.test(ua)) {
      return { isIOS: true, browserType: 'ios-other', isStandalone };
    }
    // Safari on iOS/iPadOS
    if (/Safari/.test(ua) && !/CriOS|EdgiOS|FxiOS/.test(ua)) {
      return { isIOS: true, browserType: 'ios-safari', isStandalone };
    }
    return { isIOS: true, browserType: 'ios-other', isStandalone };
  }

  // Non-iOS Chromium check (will be augmented by beforeinstallprompt detection)
  const isChromium = /Chrome|Chromium|Edg/.test(ua) && !/Firefox/.test(ua);
  if (isChromium) {
    return { isIOS: false, browserType: 'chromium', isStandalone };
  }

  return { isIOS: false, browserType: 'generic', isStandalone };
}
```

---

### 29.9 Complete `beforeinstallprompt` Lifecycle for Supported Chromium

For non-iOS Chromium browsers:
1. **Event Capture**:
   - Listen for `window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)`.
   - Call `e.preventDefault()` to prevent the generic browser mini-infobar.
   - Store the event in a React ref / controller state (in-memory only; never persist in IndexedDB or localStorage).
2. **Branded Trigger**:
   - The install action button is enabled only after a valid unconsumed event exists.
3. **User Gesture Execution**:
   - On user click of "Install App", call `await deferredPrompt.prompt()`.
4. **Outcome Inspection**:
   - Await `const { outcome } = await deferredPrompt.userChoice;`.
   - If `outcome === 'accepted'`, user agreed to install.
   - If `outcome === 'dismissed'`, user cancelled native prompt.
   - Clear `deferredPrompt = null;` immediately (an event cannot be reused).
5. **Installation Verification**:
   - Listen for `window.addEventListener('appinstalled', handleAppInstalled)`.
   - Update standalone state and display success feedback.
6. **Cleanup**:
   - Remove all window listeners on component unmount.
7. **TypeScript Definition**:
   ```ts
   interface BeforeInstallPromptEvent extends Event {
     readonly platforms: string[];
     readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
     prompt(): Promise<void>;
   }
   ```

---

### 29.10 Web App Manifest & Actual PNG Icon Generation

#### Manifest Specification (`public/manifest.json`)
```json
{
  "id": "/?source=pwa",
  "name": "துதியின் கீதங்கள் - Thuthiyin Geethangal",
  "short_name": "Geethangal",
  "description": "துதியின் கீதங்கள் பாடல் புத்தகம் - Christian Tamil Hymnbook Application",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#005E9B",
  "theme_color": "#005E9B",
  "lang": "ta",
  "dir": "ltr",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/apple-touch-icon.png",
      "sizes": "180x180",
      "type": "image/png"
    }
  ]
}
```

#### Authentic Icon Asset Generation
- **Source Material**: High-resolution official application artwork `reference/android/res/drawable/applogo2024.jpg` and `reference/android/res/mipmap-xxxhdpi/ic_launcher.png`.
- **Generation Rule**: Do not merely rename or declare a JPG as a PNG. Use an automated Node.js or PowerShell script to produce correctly scaled, un-distorted PNGs:
  - `icon-192.png`: 192×192 32-bit PNG.
  - `icon-512.png`: 512×512 32-bit PNG.
  - `apple-touch-icon.png`: 180×180 32-bit PNG.
  - `icon-maskable-512.png`: 512×512 PNG with the logo placed within the central 80% safe zone (safe padding for round/squircle icon clipping on Android and iOS).
- **Background Color Choice**: Theme base `#005E9B` matching the authentic splash branding.

---

### 29.11 iOS Bottom Sheet Interaction & Accessibility Details

1. **Backdrop & Dismissal**:
   - Tapping the frosted backdrop closes the sheet cleanly.
   - Escape key dismisses on desktop.
2. **Scroll Locking**:
   - When the sheet opens, set `document.body.style.overflow = 'hidden'`. Restore original overflow on unmount/close.
3. **Viewport & Overflow**:
   - Content max height: `max-height: 85vh; overflow-y: auto; -webkit-overflow-scrolling: touch;`.
   - Small screens (iPhone SE 320px/375px): padding and text sizes scale gracefully without horizontal scroll.
4. **Drag Indicator**:
   - Avoid a purely misleading drag handle if touch swipe-to-dismiss is not implemented. Include an accessible header with an explicit close button `✕` and clear action buttons (`Got it`, `Not now`).
5. **Accessibility**:
   - Sheet container has `role="dialog"`, `aria-modal="true"`, and `aria-labelledby="install-sheet-title"`.
   - Focus enters the first interactive element upon opening.
   - Keyboard `Tab` navigation is trapped within the sheet.
   - Focus is restored to the triggering element upon closing.
   - Background content is marked `inert` or `aria-hidden="true"` while open.
6. **Reduced Motion**:
   - `@media (prefers-reduced-motion: reduce)` disables slide transitions and uses instant opacity fade.

---

### 29.12 Localized Language Experience (Tamil-First)

The app is primarily a Tamil songbook. All user-facing strings are defined in typed constants (`lib/constants/strings.ts`):

```ts
export const INSTALL_STRINGS = {
  sheetTitle: 'செயலியை நிறுவுக',
  sheetSubtitle: 'துதியின் கீதங்கள் செயலியை உங்கள் முகப்புத் திரையில் (Home Screen) நிறுவி முழுத் திரை அனுபவத்துடன் எளிதாகப் பயன்படுத்துங்கள்.',
  
  // iOS Safari steps
  safariStep1Title: 'பகிர் பொத்தானைத் தட்டவும்',
  safariStep1Desc: 'Safari உலாவியின் கீழே (அல்லது iPad-ல் மேலே) உள்ள பகிர் (Share) ஐகானைத் தட்டவும்.',
  safariStep2Title: '"Add to Home Screen" தேர்ந்தெடுக்கவும்',
  safariStep2Desc: 'தோன்றும் மெனுவை மேல்நோக்கி உருட்டி "Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்.',
  safariStep3Title: '"Add" என்பதைத் தட்டவும்',
  safariStep3Desc: 'மேல் வலது மூலையில் உள்ள "Add" என்பதைத் தட்டவும்.',

  // iOS Chrome / Edge steps
  otherIosStep1Title: 'உலாவியின் பகிர் அல்லது மெனு பொத்தான்',
  otherIosStep1Desc: 'உலாவியின் மெனு (...) அல்லது பகிர் பொத்தானைத் தட்டவும்.',
  otherIosStep2Title: '"Add to Home Screen" தேர்ந்தெடுக்கவும்',
  otherIosStep2Desc: 'மெனுவிலிருந்து "Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்.',

  // Actions
  actionGotIt: 'புரிந்தது',
  actionNotNow: 'இப்போது வேண்டாம்',
  actionNeverAsk: 'தானாகக் கேட்காதே',
  actionInstall: 'செயலியை நிறுவுக',

  // Status badges
  statusInstalled: 'முகப்புத் திரையில் நிறுவப்பட்டுள்ளது ✓',
  statusInstalledDesc: 'செயலி முழுத் திரை (Standalone) முறையில் இயங்குகிறது.',
  manualButtonLabel: 'செயலியை முகப்புத் திரையில் நிறுவ (Install App)',
} as const;
```

---

### 29.13 Real Component Test Infrastructure

To honestly test focus trapping, accessible dialog semantics, and user interactions, real component test tooling is required:
- **Dependencies**: `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, and `jsdom`.
- **Vitest Configuration**: Update `vitest.config.ts` to support JSDOM environment for component tests.

#### Automated Test Matrix
1. **Catalog Atomicity (`tests/unit/catalog-atomicity.test.ts`)**:
   - Verify `executeCatalogSync` aborts and purges on schema validation failure.
   - Verify `executeCatalogSync` aborts and purges on IndexedDB staging failure.
   - Verify `executeCatalogSync` commits `catalog_meta.activeVersion`.
   - **Crucial**: Simulate `setPreference` failure occurring after activation; verify that active catalog remains active and is **never purged**.
   - Verify previous working catalog is retained as fallback after activation.
2. **Modal Coordinator (`tests/unit/modal-coordinator.test.ts`)**:
   - Verify single active overlay state.
   - Verify priority arbitration: `initial-catalog-install` rejects simultaneous `install-app`.
   - Verify `catalog-update-available` rejects simultaneous `install-app`.
3. **PWA Install Detection & Eligibility (`tests/unit/pwa-install.test.ts`)**:
   - Verify iPadOS with `MacIntel` + `maxTouchPoints > 1` is classified as iOS.
   - Verify `isStandalone` detects `display-mode: standalone` and `navigator.standalone`.
   - Verify idle qualification logic: rejects when catalog is missing, when in standalone mode, or when higher priority overlay is active.
   - Verify session suppression via `sessionStorage`.
   - Verify 7-day cooldown calculation.
   - Verify 2nd dismissal disables automatic suggestions.
   - Verify "Don't ask automatically" disables automatic suggestions.
   - Verify manual action in `/info` remains available after auto-prompt suppression.
4. **Rendered Component & Accessibility (`tests/component/InstallSheet.test.tsx`)**:
   - Render `InstallSheet` in JSDOM.
   - Verify `role="dialog"` and `aria-labelledby`.
   - Verify focus enters sheet upon mount.
   - Verify keyboard `Tab` cycles focus strictly within sheet buttons.
   - Verify `Escape` key fires dismiss callback.
   - Verify focus returns to trigger element after close.
   - Verify reduced-motion CSS class applied when `prefers-reduced-motion: reduce`.

---

### 29.14 Secure Context Physical iPhone Verification

- **Secure Context Requirement**:
  - Plain LAN HTTP (`http://<LAN-IP>:3000`) is permitted only for initial visual styling review.
  - Complete verification of PWA Home Screen installation, standalone mode, Screen Wake Lock API, and Service Worker behavior **strictly requires a secure HTTPS context**.
  - Local HTTPS testing will use local-network HTTPS (e.g. Next.js experimental HTTPS or a local reverse proxy on LAN IP).
  - No public tunnel or deployment will be performed without explicit prior authorization.
- **Physical iPhone Verification Sequence**:
  1. Open local HTTPS URL on iPhone Safari.
  2. Complete initial catalog synchronization.
  3. Confirm the install sheet does **not** appear back-to-back immediately after initial sync.
  4. Reload the page and browse naturally: confirm the install sheet slides up after an idle period.
  5. Tap **இப்போது வேண்டாம் (Not now)**: confirm smooth dismissal.
  6. Reload: confirm session suppression prevents immediate re-prompting.
  7. Open **About this App** (`/info`): confirm the permanent **Install App** button is present.
  8. Tap **Install App**: confirm the sheet opens on demand.
  9. Tap Safari **Share** -> **Add to Home Screen** -> **Add**.
  10. Launch from Home Screen: confirm standalone display mode without Safari address bar.
  11. In standalone mode, navigate to `/info`: confirm button displays `"முகப்புத் திரையில் நிறுவப்பட்டுள்ளது ✓"`.

---

### 29.15 Completion Criteria for Phase 2R

Phase 2R will be accepted only when:
- [ ] No missing-chunk runtime errors (`./161.js`) occur.
- [ ] Safe dev/build server order is verified and operational.
- [ ] `executeCatalogSync()` atomicity fix passes boundary failure tests.
- [ ] Centralized `ModalCoordinator` arbitrates all dialogs with zero stacking.
- [ ] Install sheet never shows before or over catalog dialogs.
- [ ] Auto-prompt uses qualified idle timing (no blind timers, no back-to-back prompts).
- [ ] Standalone mode dynamically suppresses install suggestions.
- [ ] Permanent manual install action is accessible in `/info`.
- [ ] Web App Manifest and generated crisp PNG icons validate.
- [ ] Exact dismissal persistence (`shown`, `Not now`, `Got it`, `Never ask`) functions correctly.
- [ ] Localized Tamil-first copy displays cleanly without overflow.
- [ ] Real rendered component tests verify focus trapping, accessible dialog semantics, and Escape dismissal.
- [ ] All unit, integration, and component tests pass cleanly.
- [ ] `npx tsc --noEmit` returns 0 errors.
- [ ] `npm run lint` returns 0 warnings and 0 errors.
- [ ] `npm run build` succeeds cleanly.
- [ ] No deployment, no Vercel connection, no production Firebase modification, and no Git mutations occur.
# Phase 3 / v1 Release Candidate — Complete
The application-shell service worker, catalog-pointer recovery, production diagnostic isolation, portable local tooling, release hygiene, automated checks, and local browser verification have been implemented.

---

# Phase 4: Offline Caching & App-Shell Architecture Fix — Complete

## 1. Problem Description & Root Causes
- **Symptom**: In offline mode, clicking any navigation button (Search, Contents, Favorites, Songs, Sheets, Settings, Info) updated the browser URL bar, but the page content repeatedly fell back to rendering the Home Page (`/`). Additionally, local background/button images failed with `ERR_FAILED` on `/_next/image` requests.
- **Root Cause 1 (RSC Bypassing SW)**: Next.js 14 client navigations issue `fetch()` for React Server Component payloads with `?_rsc=...` query parameters and `RSC: 1` headers. These requests were not intercepted by `sw.js` and failed offline with `ERR_NAME_NOT_RESOLVED`.
- **Root Cause 2 (Flawed Fallback in `networkFirst`)**: When Next.js fell back to browser navigation, `sw.js` searched only `PAGE_CACHE` (which is empty on initial install), ignored `SHELL_CACHE`, and fell through to `(await caches.match('/'))`, causing every route to serve the Home Page HTML.
- **Root Cause 3 (Serverless Image Optimizer in Offline Mode)**: Next.js Image component rewrites local images to `/_next/image?url=...` which requires an online serverless function. Offline fetch failed, and `imageStrategy` returned `Response.error()`.
- **Root Cause 4 (Dynamic Routes Lack Offline Shell)**: `/songs/[id]` and `/sheets/[id]` were built as server-rendered dynamic routes (`ƒ`). When offline, tapping a song or sheet had no static HTML/RSC shell to mount the client component.

## 2. Implemented Fixes
1. **Next.js Config (`next.config.mjs`)**:
   - Set `images: { unoptimized: true }` so local UI assets render directly as `<img src="/images/...">` and are served from `SHELL_CACHE` without serverless optimizer dependency.
2. **Dynamic Route Static Shells**:
   - Export `generateStaticParams()` returning `[{ id: '_shell_' }]` and `dynamicParams = true` in Server Component wrappers `app/songs/[id]/page.tsx` and `app/sheets/[id]/page.tsx`.
   - Created co-located client components `LyricsReaderClient.tsx` and `SheetDetailClient.tsx` with dual-mode ID resolution: `id || params?.id || window.location.pathname.split('/').pop()`.
   - Build generates static prerendered HTML and RSC payloads: `● /songs/[id] (└ /songs/_shell_)` and `● /sheets/[id] (└ /sheets/_shell_)`.
3. **Service Worker Overhaul (`public/sw.js`)**:
   - Bumped to `VERSION = 'tg-shell-v2'`, activating new clean caches and deleting obsolete caches.
   - Precache both HTML and RSC payloads (`headers: { RSC: '1' }`) for all routes: `/`, `/contents`, `/songs`, `/songs?all=1`, `/search`, `/favorites`, `/sheets`, `/settings`, `/info`, `/songs/_shell_`, `/sheets/_shell_`, `/offline.html`.
   - Implemented `rscStrategy()`: intercepts RSC requests (`?_rsc` or `RSC: 1`), checks `RSC_CACHE`, falls back to `/songs/_shell_` or `/sheets/_shell_` or `/songs` RSC payloads when offline.
   - Fixed `networkFirst()`: searches all caches (`caches.match(request)`), routes `/songs/*` to `/songs/_shell_` and `/sheets/*` to `/sheets/_shell_`, falling back to `/offline.html` only on true cache miss (never falling back to `/`).
   - Fixed `imageStrategy()`: resolves `/_next/image?url=...` to underlying source image, checks all caches, and returns a transparent 1x1 SVG with 200 OK on offline miss (no `Response.error()`).
4. **Verification**:
   - `npx tsc --noEmit` passed with 0 errors.
   - `npm run lint` passed with 0 warnings/errors.
   ---

# Phase 5: Home Page Top Bar Download/Install App Button — Complete

## 1. Requirement & User Intent
- Add an explicit **"Download App / Install App"** button in the top action bar of the Home Page (`app/page.tsx`), placed alongside the existing Catalog Status / Sync button (`status_btn`).
- The button dynamically checks standalone / installed status:
  - When running in browser mode (Safari, Chrome, Edge, Firefox), the button is visible.
  - When running in installed PWA standalone mode (`display-mode: standalone` or iOS `navigator.standalone`), the button is **completely hidden**.
  - Listens to `appinstalled` and display-mode media query changes to hide reactively upon installation.
- Tapping the button activates the centralized `ModalCoordinator` install experience (`requestOverlay({ type: 'install-app', source: 'manual' })`), preserving strict non-intrusive iOS Safari guidelines and Chromium native prompt flows.

## 2. Implemented Changes
1. **Icon (`components/icons/InstallAppIcon.tsx`)**:
   - Clean SVG glyph representing download/install to device.
2. **Top Action Bar Integration (`app/page.tsx`)**:
   - Placed in top bar flex container (`display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10`).
   - Styled with dimensions 44x40px, 10px rounded corners, `#005E9B` background, subtle elevation shadow, and iOS-pressable scale feedback matching the adjacent `status_btn`.
   - Conditional rendering based on `!standalone`.
3. **Reactive Standalone Detection (`lib/pwa/install-manager.ts` & `app/page.tsx`)**:
   - Guarded `window.matchMedia` in `isStandalone()` for SSR and varied browser compatibility.
   - Initialized `standalone` state on mount, listening to both `appinstalled` window event and `window.matchMedia('(display-mode: standalone)')` change event.
4. **Verification**:
   - `npx tsc --noEmit` passed with 0 errors.
   - `npm run lint` passed with 0 warnings/errors.
   - `npm run test` passed with 87/87 tests passing across 11 test suites.
   - `npm run build` succeeded cleanly with 14/14 static pages generated.

---

# Phase 6: PWA Engine Parity (Blink vs. WebKit) & Mobile Focus — Verified & Concluded

## 1. User Decision & Scope
- **Desktop Behavior**: As directed by the user (*"leave the desktop versions as it was don't make any changes there! let's just focus for only mobile users!"*), desktop versions remain untouched with no code modifications.
- **Mobile Focus**: Primary focus is exclusively on the mobile user experience across Android (Blink) and iPhone/iPad (WebKit Safari).

## 2. Verified Engine Architecture for Mobile
1. **Android (Google Blink / Chromium)**:
   - Emits `beforeinstallprompt` event.
   - Handled via `triggerNativeInstallPrompt()` in `lib/pwa/install-manager.ts`.
   - Smooth 1-click native system dialog installation verified and operational.
2. **iPhone / iPad (Apple WebKit / Safari)**:
   - WebKit intentionally blocks programmatic install dialogs by design; Apple does not provide a JavaScript API to trigger native install.
   - The user tested and verified the official Apple mechanism: **Share (`⎙`) -> "Add to Home Screen" (`முகப்புத் திரையில் சேர்க்க`) -> Add**.
   - Verified that once installed, WebKit launches the application in true `standalone` mode (`navigator.standalone === true`) with zero browser chrome, functioning as a super native app.
   - The instructional `InstallSheet` card guides users through these exact 3 steps.
3. **Reactive Standalone Detection**:
   - On both platforms, when running installed in standalone mode (`display-mode: standalone`), the top-bar install button is dynamically hidden.

## 3. Status
- Verified and accepted. No application code changes needed. Full parity and native standalone behavior confirmed.

---

# Phase 7: Enhanced iOS Safari PWA Install Experience (Zero-Cost, Standards-Compliant) — Complete

## 1. Requirements & User Directives
- **Zero-Cost, Pure PWA**: No Apple Developer Program ($99/year), App Store publishing, Capacitor wrapping, App Clips, MDM profiles, or paid services.
- **Android Blink Untouched**: Retained existing `beforeinstallprompt` 1-click native system dialog unchanged.
- **Desktop Untouched**: Preserved all existing desktop behaviors (Chromium prompt, desktop layouts) completely unchanged.
- **Enhanced iOS Safari 3-Step Guide**: Polished bilingual visual card: **Share (`⎙`) → Add to Home Screen (`[+]`) → Add (`[Add]`)**.
- **Accurate Safari Cues**: Real Safari-style visual cues, location hints (iPhone bottom toolbar vs iPad top bar), without pretending JS can trigger Apple's install UI.
- **Bilingual Support**: Comprehensive Tamil and English support across all steps, subtitles, badges, and notices.
- **Standalone Mode Auto-Hide**: Detects `display-mode: standalone` / `navigator.standalone === true` and reactively hides install action.
- **Dismissal Respect**: Prevents nagging; respects session suppression and 7-day cooldown.
- **Test Matrix**: Added targeted tests for Android, iOS Safari (iPhone & iPad), Standalone mode, and Desktop environments.

## 2. Implemented Changes
1. **Icon (`components/pwa/icons/IosAddButtonBadge.tsx`)**:
   - Clean SVG visual cue representing the top-right "Add" action pill of the Apple Add-to-Home-Screen sheet.
2. **Strings (`lib/constants/strings.ts`)**:
   - Added `safariStep1Title`, `safariStep1Subtitle`, `safariStep1Hint`, `safariStep2Title`, `safariStep2Subtitle`, `safariStep2Hint`, `safariStep3Title`, `safariStep3Subtitle`, `safariStep3Hint`, and `iosHonestyNote`.
3. **Step Cards (`components/pwa/InstallInstructions.tsx`)**:
   - Implemented 3 distinct step cards with badges (`படி 1 / Step 1`, `படி 2 / Step 2`, `படி 3 / Step 3`), bilingual text, and toolbar hints for iPhone bottom bar vs iPad top bar. Retained Android Blink and desktop branches untouched.
4. **Unit Tests (`tests/unit/pwa-install.test.ts`)**:
   - Added tests for Android Chromium, desktop Chrome on Windows, desktop macOS Safari (0 touch points), and standalone auto-prompt suppression.
5. **Component Tests (`tests/component/InstallSheet.test.tsx`)**:
   - Added tests asserting all three iOS Safari steps, badges, bilingual copy, and honesty disclaimer render properly.

## 3. Verification Evidence
- `npm test`: **91 / 91 passed (11 test suites)**.
- `npx tsc --noEmit`: **0 errors**.
- `npm run lint`: **0 warnings, 0 errors**.
- `npm run build`: **14 / 14 static routes generated cleanly**.

---

# Phase 2.1: OS-Based Intelligent Routing, Dedicated Android APK Promo, & Desktop Showcase

**Status**: Implemented & Verified

## 1. Objectives & Overview
1. **Dynamic OS Detection & Routing**:
   - **iOS / iPadOS Visitors**: Route directly to the web app (`/`), giving iPhone and iPad users immediate access to the PWA songbook.
   - **Android Visitors**: Route to a dedicated showcase page (`/android`) prompting users to download and install the native Android APK directly from Dropbox (`https://www.dropbox.com/scl/fi/0s0xzfbeixnh4y7y8x01u/ThuthiyinGeethangal_v1_Oct30.apk?rlkey=icedfa5z15ak6y3n6uzvdkw2l&e=1&st=ne8dc8lp&dl=1`).
   - **Desktop / Other OS Visitors**: Route to a showcase & storytelling page (`/showcase`) detailing the history of the songbook, how the app was built, and device mockups.
   - **Escape Hatch ("Try Web App")**: Provide an unobtrusive footer link on both Android and Desktop pages allowing visitors to explore the web app directly. Sets a persistent cookie / storage flag (`tg_bypass_promo=1`) to prevent redirect loops.
   - **Installed PWA Protection**: Always launch installed PWAs (`display-mode: standalone` / `/?bypass=1`) straight into the web app, bypassing all marketing landing pages.

## 2. Implemented Components & Modules
1. **OS Detector Utility (`lib/os/detector.ts`)**:
   - `detectVisitorOS()`: Differentiates iOS, Android, and Desktop, including iPadOS 13+ desktop-mode Safari (`MacIntel` + touch points > 1).
   - `isStandaloneApp()`: Checks media query `(display-mode: standalone)` and `navigator.standalone`.
   - `hasWebappBypass()`, `setWebappBypass()`, `clearWebappBypass()`: Manages 30-day cookie and localStorage persistence.
2. **Next.js Edge Middleware (`middleware.ts`)**:
   - Evaluates incoming root `/` requests.
   - Respects query parameter bypass (`?bypass=1` / `?app=1`) and cookie (`tg_bypass_promo=1`).
   - Routes Android users to `/android`, Desktop/Other users to `/showcase`, and iOS users directly through to the Web App `/`.
   - Preserves deep links (e.g., `/songs`, `/sheets`) without interception.
3. **Android Dedicated Promo Page (`app/android/page.tsx`)**:
   - Features official branding and app artwork.
   - Prominent direct Dropbox APK download button with `&dl=1`.
   - 3-step APK installation guide (Download, Open, Allow unknown sources & Install).
   - Core feature cards and subtle footer bypass link.
4. **Desktop Showcase & Story Page (`app/showcase/page.tsx`)**:
   - Storytelling narrative on the history and vision of Thuthiyin Geethangal.
   - Interactive feature cards with authentic button artwork (`os_search`, `os_table`, `os_fav`, `os_songsheet`).
   - Platform availability guides for Android and iOS.
   - Subtle footer bypass link to explore the web app on desktop.
5. **Standalone PWA Entrypoint (`public/manifest.json`)**:
   - Updated `start_url` to `/?bypass=1` to guarantee installed PWAs bypass marketing routes.
6. **Styles (`styles/globals.css`)**:
   - Responsive container `.landing-page-container` supporting wide desktop layouts (up to 900px) and dark/light modes.
7. **Automated Test Coverage**:
   - Unit tests: `tests/unit/os-routing.test.ts` (15 tests).
   - Component tests: `tests/component/AndroidPromoPage.test.tsx` (4 tests), `tests/component/ShowcasePage.test.tsx` (4 tests).

## 3. Verification Evidence
- `npm test`: **114 / 114 passed across all 14 test suites**.
- `npx tsc --noEmit`: **0 errors**.
- `npm run lint`: **0 warnings, 0 errors**.
- `npm run build`: **16 / 16 static routes generated cleanly** (including `/android`, `/showcase`, and edge middleware).

---

# Phase 2.2: Desktop Showcase Visual Redesign

**Status**: Implemented and locally verified on 10 October 2026

## 1. Problem Statement

The first `/showcase` implementation satisfies the content and routing requirements, but presents the experience as a narrow document made from repeated text cards. It does not meet the approved modern, sleek, minimal product-landing-page direction shown in the original brief.

## 2. Approved Scope

1. Rebuild only the desktop showcase presentation as a full-width, premium landing page.
2. Introduce a concise product-led hero, clear web-app and Android calls to action, and an authentic CSS device composition using existing project assets.
3. Replace long text blocks with visual storytelling, a focused heritage section, a feature bento grid, and platform availability cards.
4. Move showcase-specific styling into a dedicated CSS Module and add only the minimal global shell override required for a full-width desktop route.
5. Preserve the existing OS detector, iPadOS correction, standalone-PWA bypass, cookie/localStorage escape hatch, Android route, app routes, data behavior, and existing official artwork.
6. Maintain responsive behavior, Tamil/Malayalam Unicode rendering, keyboard focus states, reduced-motion support, and accessible labels.
7. Use only assets already approved and present in this repository. No substitute, downloaded, or AI-generated brand imagery.

## 3. Verification Plan

1. Update the existing showcase component tests where the presentation changes require it, while preserving routing and bypass assertions.
2. Run the complete automated test suite.
3. Run TypeScript validation and the local production build.
4. Stop after local verification for user review. No deployment and no Git mutation are authorized.

## 4. Implementation Result

1. Replaced the narrow document-style showcase with a full-width product landing page featuring a concise bilingual hero, CSS-built device preview, heritage story, feature bento grid, lyrics-reader presentation, platform cards, and closing call to action.
2. Added `app/showcase/showcase.module.css` to isolate the showcase visual system and responsive behavior from the parity-focused mobile application UI.
3. Added a narrowly scoped global shell override so `/showcase` can use the complete desktop viewport without changing `/android` or the mobile web app.
4. Preserved the existing iPadOS correction, standalone detection, Android navigation, and persistent web-app bypass behavior.
5. Reused only the repository's approved application icon, background, and feature-button artwork.

## 5. Verification Evidence

- Showcase component tests: **4 / 4 passed**.
- Complete local/offline suite: **112 / 112 passed across 13 suites**.
- The two live Firebase integration tests were excluded because they require external network access; no Firebase code or data flow was modified in this phase.
- `npm run build`: **Compiled successfully with 16 / 16 static routes generated**, with lint and TypeScript validation included and no warnings.

---

# Phase 2.3: Complete OS-Aware Promotional Experience

**Status**: Implemented and locally verified after explicit user approval

## 1. User Goal

Create one coherent promotional experience around the existing web app while leaving every functional web-app screen unchanged:

- Android visitors are sent to a premium Android showcase focused on the official direct APK download.
- iPhone and iPad visitors enter the web app immediately.
- Desktop and all other operating systems are sent to the storytelling showcase.
- Installed PWAs always enter the web app.
- Android and desktop visitors retain a discreet, persistent escape hatch to open the web app.

## 2. Authorized Surface

The implementation is limited to:

- `middleware.ts` and `lib/os/detector.ts` for routing hardening only.
- `/android` and its dedicated styles/components.
- `/showcase` and its dedicated styles/components.
- Shared promotional-only UI helpers where duplication would otherwise occur.
- Promotional assets, metadata, and tests.

The implementation must not visually or behaviorally alter `/`, `/contents`, `/songs`, `/search`, `/favorites`, `/sheets`, `/settings`, `/info`, lyrics views, catalog storage, Firebase access, or other web-app functionality.

## 3. Routing Contract

1. `/` + iPhone/iPad/iPod user agent: render the web app with no marketing interruption.
2. `/` + Android user agent: redirect to `/android`.
3. `/` + desktop/other user agent: redirect to `/showcase`.
4. `/?bypass=1`, `/?app=1`, or the persistent `tg_bypass_promo=1` cookie: render the web app on every OS.
5. Standalone PWA mode: client correction sends any marketing-page visitor to the web app and persists the bypass.
6. iPadOS desktop-mode Safari: client correction identifies `MacIntel` with touch points and sends the visitor to the web app.
7. Direct deep links into web-app routes remain uninterrupted.

## 4. Desktop / Other OS Showcase

1. Retain the approved modern full-width visual direction.
2. Add a restrained multilingual type-and-erase hero line rotating between Tamil, English, and Malayalam, with a visible cursor and a complete static fallback.
3. Disable the typing animation under `prefers-reduced-motion` and expose meaningful text to assistive technology without repetitive announcements.
4. Expand the story into a clear narrative sequence: printed hymnal, digitization, offline-first engineering, and worship use.
5. Replace illustrative placeholders with approved real application captures when suitable source screenshots are available.
6. Keep the primary action focused on exploring the product while leaving the persistent web-app bypass as a quiet footer link.

## 5. Android Promotional Page

1. Replace the current narrow document/cards page with a polished, mobile-first Android product landing page consistent with the desktop showcase.
2. Use a strong hero, official branding, authentic app imagery, feature proof, offline/ad-free trust indicators, and a prominent direct-download action.
3. Preserve the exact Dropbox direct-download URL and `dl=1` behavior.
4. Present the three installation steps clearly, including Android's honest “Allow from this source” instruction without using alarming or coercive copy.
5. Add a concise safety note identifying the file as the official v1.0 APK.
6. Keep “Try Web App (iOS Version)” only in a non-spotlight footer area and persist the bypass for 30 days.

## 6. Language and Motion Direction

- Use Tamil, English, and Malayalam naturally rather than translating every sentence three times.
- Keep primary navigation and calls to action immediately understandable.
- Use motion only for hierarchy and delight: type/erase text, cursor blink, subtle device drift, and reveal transitions.
- Ensure all essential content and actions remain usable with JavaScript animation disabled and reduced-motion enabled.

## 7. Real Screenshot Asset Protocol

Real captures must come from the actual Thuthiyin Geethangal application. No stock, downloaded, AI-generated, or invented app screenshots will be used.

Required captures, ideally portrait PNG at native phone resolution:

1. Home screen with the four main actions.
2. Tamil alphabet/category screen.
3. Song list screen.
4. Lyrics reader screen.
5. Song-sheet screen.
6. Optional dark-mode screen.

If these are not supplied, the implementation will retain the existing repository artwork and CSS UI compositions without falsely presenting them as screenshots.

## 8. Verification

1. Extend routing tests for Android, iPhone, iPadOS desktop mode, desktop/other, standalone correction, bypass query, bypass cookie, and uninterrupted deep links.
2. Update component tests for both promotional pages, the exact APK URL, discreet bypass behavior, multilingual animated-copy fallback, and accessibility.
3. Perform explicit local browser checks at desktop and mobile viewport sizes because visual testing is part of this approved phase.
4. Verify the HTML, CSS, and JavaScript asset responses to prevent recurrence of the stale-server MIME/404 failure.
5. Run all local/offline automated tests and a clean production build.
6. Stop for user verification. Do not deploy or perform Git mutations.

## 9. Implementation Result

1. Preserved the complete OS-routing contract and verified its existing automated matrix for iPhone, iPad, iPadOS desktop mode, Android phone/tablet, Windows, Linux, bypass query, bypass cookie, and uninterrupted deep routes.
2. Rebuilt `/android` as a full-width, mobile-first official product page with a prominent direct Dropbox APK action, authentic repository artwork, offline/free/ad-free proof, feature presentation, honest three-step installation guide, official-build confirmation, and discreet footer escape hatch.
3. Enhanced `/showcase` with a shared Tamil/English/Malayalam type-and-erase presentation and accessible non-animated text fallback while retaining its approved story-led landing-page design.
4. Added a reusable grapheme-aware `LanguageRibbon` that does not split Tamil or Malayalam combining characters and respects `prefers-reduced-motion`.
5. Added responsive promotional shell handling without altering any functional web-app route or component.
6. Located the user-provided authentic application mockups under `app mockups/`, copied the two strongest non-sensitive compositions into the public promotional asset set, and integrated them into both `/android` and `/showcase`. The mockup containing a visible phone number was deliberately excluded.

## 10. Verification Evidence

- Routing and promotional component tests: **23 / 23 passed**.
- Complete local/offline suite: **112 / 112 passed across 13 suites** before the additional multilingual assertions; the two live Firebase tests remain external-network-only and unrelated to this phase.
- Production build: **compiled successfully**, including lint and TypeScript checks, with all **16 / 16 routes** generated.
- Browser QA completed at 1440×1000 and 390×844 for `/showcase` and `/android`.
- Both mobile pages fit within the viewport without horizontal overflow.
- The showcase-to-web-app bypass navigated successfully to `/?bypass=1`.
- Browser console contained no application errors or warnings during visual QA.
- Post-build localhost asset audit returned `200` with correct CSS and JavaScript MIME types for all referenced showcase bundles.

## 11. User-Directed Routing Consolidation

**Status**: Implemented after user clarification

The accepted behavior was simplified to remove duplicated promotional experiences:

1. iOS and iPadOS continue directly into the web app.
2. Android, Windows, macOS, Linux, ChromeOS, and all other environments now share the same `/showcase` landing page.
3. The common showcase contains the direct Android APK actions, application history, authentic mockups, platform guidance, and the sole web-app escape link in the footer.
4. Prominent “Open Web App” and “Explore Web App” actions were removed from the navigation, hero, and closing call to action.
5. The duplicate `/android` page and its dedicated styles/tests were removed. `/android` is retained only as a backward-compatible middleware redirect to `/showcase#android-download`.
6. The web-app escape is now an explicit one-time `/?bypass=1` URL. Old persistent bypass cookies no longer cause a bare desktop/Android visit to `/` to skip the landing page.
7. Installed PWA launches remain protected because the manifest already uses `/?bypass=1` as its start URL.

---

# Phase 2.4: Authentic Hero, Tamil Typography, and Musical Detail

**Status**: Implemented and locally verified on 10 October 2026 after explicit user approval

## 1. User-Reported Problems

1. Tamil display text currently falls back to an awkward generic Unicode typeface and spacing treatment.
2. The white feature artwork disappears inside white icon tiles, leaving some feature cards with apparently blank icons.
3. The large hero phone contains an invented interface instead of the supplied real application home screen.
4. The background is visually clean but lacks a restrained musical identity or sense of life.

## 2. Proposed Implementation

1. **Tamil typography**
   - Add showcase-only Tamil and Malayalam font stacks that prefer the modern Unicode-capable system families `Nirmala UI`, `Noto Sans Tamil`, `Noto Sans Malayalam`, and platform fallbacks.
   - Mark Tamil and Malayalam copy with the correct `lang` attributes where needed and remove aggressive negative letter spacing from Indic-script headings.
   - Do not use the bundled Android `b355.ttf` or `b348.ttf` files because inspection confirms they contain no Unicode Tamil or Malayalam cmap coverage.
2. **Visible feature icons**
   - Place the existing official white feature artwork on branded blue gradient tiles with sufficient contrast, consistent padding, and soft depth.
   - Preserve the original app artwork without recolouring or replacing it.
3. **Authentic hero device**
   - Copy the user-supplied `app mockups/real app home.png` into the public promotional asset directory.
   - Replace the fabricated CSS screen contents with that exact real app screenshot inside a refined phone shell, retaining only subtle supporting badges outside the device.
   - Keep the complete screenshot visible with `object-fit: contain`; do not crop away app controls or fabricate status-bar details.
4. **Musical background motion**
   - Add a small number of decorative music-note glyphs and staff-line accents around the hero/section backgrounds.
   - Animate them with slow, low-opacity CSS drift/parallax-like motion; keep them non-interactive, non-blocking, and hidden from assistive technology.
   - Disable all decorative movement under `prefers-reduced-motion` and simplify the effect on small screens.
5. **Scope control**
   - Change only `/showcase`, its promotional assets, styles, and directly related tests.
   - Do not modify OS routing, APK links, web-app routes, catalog/Firebase behavior, or the footer-only web-app escape.

## 3. Verification Plan

1. Update the showcase component test to assert use of the authentic home screenshot and retain existing APK/footer behavior assertions.
2. Run the complete local/offline automated test suite and production build.
3. Inspect `/showcase` in Chrome at desktop and mobile sizes for Tamil shaping, icon contrast, full screenshot visibility, overflow, and reduced-motion behavior.
4. Stop for user verification. No deployment or Git mutation is authorized.

## 4. Implementation Result

1. Replaced the hero's invented interface with the supplied `real app home.png` capture inside a clean device shell, preserving the full uncropped application screen.
2. Added showcase-only Unicode Tamil and Malayalam font stacks using `Nirmala UI` and Noto/platform fallbacks, language metadata, and Indic-safe letter spacing.
3. Restored the visibility of the four official white feature graphics with high-contrast branded blue tiles.
4. Added restrained floating music-note glyphs and fading staff lines around the hero. The decoration is non-interactive, hidden from assistive technology, reduced on small screens, and static when reduced motion is requested.
5. Added component-test coverage for the authentic hero screenshot without changing OS routing, APK links, app routes, or the footer bypass.

## 5. Verification Evidence

- Complete local/offline suite: **109 / 109 tests passed across 12 suites**; the live Firebase integration suite remains intentionally excluded because it requires external network access.
- Production build: **compiled successfully**, including lint and TypeScript validation, with all **15 / 15 static routes** generated.
- Automated Chrome control was unavailable in the current workspace connection, so final browser visual confirmation remains for the user's open localhost Chrome tab.
