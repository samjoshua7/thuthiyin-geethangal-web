# Thuthiyin Geethangal Web App Context

## Document Status

- Purpose: source-of-truth handoff for analyzing and later building a Next.js web/PWA version of the Android application.
- Target hosting: Vercel over HTTPS.
- Target clients: iPhone/iPad Home Screen web app first, with responsive support for Android and desktop browsers.
- Backend: the existing Firebase project and Realtime Database, subject to a security-rules review.
- Current authorization: **analysis and planning only**. This document does not authorize creation of the Next.js project, dependencies, Firebase changes, Vercel deployment, or Git mutations.
- Repository context: `thuthiyin-geethangal-web` is a brand-new, independent web application repository. It is not a subdirectory of the Android project.
- Android repository isolation: The Android project is completely separate and strictly outside this workspace. Agents must not attempt to locate, open, edit, move, synchronize, or run the Android project. Android source code serves as reference material only when explicitly provided by the user.
- Maintainers: Initial analysis transferred from Android-project review; Antigravity independently verified and updated for the independent web repository before implementation.

## 1. Product Goal

Build an installable web application that preserves the essential experience of **Thuthiyin Geethangal**:

- Browse Tamil songs by the catalog's `S` classification.
- Include the exact special classification key `....`.
- Browse Malayalam songs using the legacy `mal` classification.
- Browse all songs.
- Find a song by its number.
- Open a song sheet and then a song from that sheet.
- Read lyrics with adjustable text size.
- Keep the display awake by default while lyrics are open when the browser permits it.
- Add/remove local favorites and sort them.
- Work with the complete installed catalog while offline.
- Let users manually check for newer lyrics data and install a complete catalog update.
- Preserve the last working catalog when an update fails.
- Support light/dark mode and user-selectable color palettes.
- Present a respectful, readable Tamil Christian identity without copying Android layout flaws.
- Be installable from Safari/other supported iOS browsers as a Home Screen web app.

This is a PWA/Home Screen web app, not a native App Store application. On iOS there is no cross-browser JavaScript API that can silently install it. The app may show a custom instructional sheet, but the user must complete **Share -> Add to Home Screen** (or the corresponding browser UI). Do not call an instructional sheet a native install prompt.

## 2. Non-Negotiable Product Invariants

1. The full supported catalog must be usable offline after successful initial synchronization, not only previously viewed songs.
2. Catalog content may update every 2-4 weeks while the deployed web-app code may not change.
3. A catalog version is installed only after all required datasets are fetched, parsed, validated, and durably written.
4. Failed or interrupted updates leave the previous catalog active.
5. Favorites are local durable user state and are never overwritten by catalog synchronization.
6. Song identity is its stable Firebase key/number, not its title.
7. `S` is classification metadata. Do not infer category solely from the first title character.
8. The exact string `....` is a valid legacy category. Do not replace it with a Unicode ellipsis.
9. Lyrics view requests screen wake lock by default when possible and degrades gracefully when unavailable.
10. Blue remains the default color palette unless the user chooses another.
11. The web app must not expose Firebase Admin credentials, service-account keys, private signing material, or unrestricted write access.

## 3. Evidence Sources and Confidence

### Confirmed from repository code

- Android application ID: `com.example.thuthiyingeethangal2`.
- Firebase project ID: `thuthiyin-geethangal-2`.
- Firebase Storage bucket identifier: `thuthiyin-geethangal-2.appspot.com`.
- Database nodes and fields listed below.
- Local preference names and behavior listed below.
- Navigation and features represented by the Android Activities.
- Existing external links.

### Confirmed from the user-provided Firebase screenshot

- Realtime Database hostname: `https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com`.
- Song `299` has `S: "...."`.
- Song records use fields `L`, `S`, and `T`.

### Not confirmed in this repository (Requires verification)

- Current Firebase Realtime Database security rules [Requires verification].
- Whether public unauthenticated reads are intentionally allowed [Requires verification].
- Firebase indexes, especially an index for `songs/T` if title queries remain [Requires verification].
- Exact production record counts and payload sizes [Requires verification].
- Complete set of `S` formats/delimiters across all hymns [Requires verification].
- Exact image host(s), response headers, CORS behavior, URL stability, and permissions for sheet images [Requires verification].
- Whether a Firebase Web App registration already exists under project `thuthiyin-geethangal-2` [Requires verification].
- Whether Firebase App Check is enabled/configured [Requires verification].
- Whether future favorites should sync between browsers/devices. Current product behavior is local-only [Requires verification].

Agents must verify unknowns read-only and must not change production Firebase configuration without a separate approved plan.

## 4. Firebase Realtime Database Contract

### Base URL

`https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com`

This hostname is a public project endpoint, not an authorization secret. Access is governed by Firebase rules/authentication.

### Root nodes

| Path | Type | Purpose | Required offline? |
|---|---|---|---|
| `/songs` | object keyed by song ID | Full lyrics catalog | Yes |
| `/sheets` | object keyed by sheet ID | Song-sheet metadata/order/image URL | Yes, except remote image bytes require separate caching |
| `/lastUpdateTimestamp` | integer/long | Catalog version marker | Yes |
| `/alertmsg` | string | Release/update notes; may contain escaped `\\n` | Yes |
| `/maxTamNumber` | integer/long | Highest advertised Tamil number | Yes |
| `/maxMalNumber` | integer/long | Highest advertised Malayalam number | Yes |

### Song shape

Firebase path: `/songs/{songId}`

```ts
type FirebaseSongRecord = {
  T?: string; // display title
  L?: string; // lyrics, with possible literal "\\n" sequences
  S?: string; // category/classification metadata
};

type Song = {
  id: string;                 // normalized stable key, commonly 3 digits
  title: string;
  lyrics: string;             // literal "\\n" converted to line breaks once
  startingCategoriesRaw: string;
  categories: string[];       // produced by a verified parser
};
```

Requirements:

- Preserve the Firebase key as the canonical song ID.
- Numeric input such as `1` becomes `001`; `42` becomes `042`; already longer/non-numeric IDs must not be corrupted.
- Missing title/lyrics/category must not crash rendering.
- Do not use title as identity; duplicate titles are possible.
- Verify the real `S` delimiter rules before implementing `categories`. Current Android history used substring matching, but that can produce false matches.
- Treat `....` and `mal` as semantic keys, not visual punctuation/language detection.

### Song-sheet shape

Firebase path: `/sheets/{sheetId}`

```ts
type FirebaseSongSheetRecord = {
  T?: string; // sheet title
  D?: string; // published date, currently parsed as dd-MM-yyyy
  I?: string; // remote image URL
  N?: string; // encoded ordered entries, e.g. "(1,5),(2,25)"
};

type SongSheet = {
  id: string;
  title: string;
  publishedDateRaw: string;
  publishedDate: string | null; // normalized ISO representation when valid
  imageUrl: string | null;
  entries: Array<{ order: number; songId: string }>;
};
```

`N` parsing rules currently inferred from Android:

1. Trim whitespace.
2. Remove one leading `(` and trailing `)` when both exist.
3. Split pairs by `),(`.
4. Split each pair by comma.
5. Parse the first value as integer order.
6. Normalize the second value as the song ID.
7. Ignore or report malformed pairs without failing the whole sheet.
8. Sort results by numeric `order`.
9. Keep a missing-song placeholder instead of silently reassigning order.

This string format is legacy and fragile. The web app must remain compatible. A normalized Firebase schema would require a separate Android/web-compatible migration plan.

### Metadata types

```ts
type CatalogMetadata = {
  version: number;           // sourced from lastUpdateTimestamp; name is historical
  alertMessage: string;
  maxTamilNumber: number;
  maxMalayalamNumber: number;
};
```

Do not assume `lastUpdateTimestamp` is a Unix timestamp; Android compares it numerically as a monotonically increasing catalog version.

### Read endpoints / SDK references

These are logical REST equivalents for documentation. Prefer the modular Firebase Web SDK unless a deliberate server endpoint is approved.

| Operation | REST-equivalent read |
|---|---|
| Read catalog version | `GET /lastUpdateTimestamp.json` |
| Read release message | `GET /alertmsg.json` |
| Read Tamil maximum | `GET /maxTamNumber.json` |
| Read Malayalam maximum | `GET /maxMalNumber.json` |
| Download full songs dataset | `GET /songs.json` |
| Read one song | `GET /songs/{songId}.json` |
| Download all sheets | `GET /sheets.json` |
| Read one sheet | `GET /sheets/{sheetId}.json` |

Do not send writes from the public web client for the current read-only product. Do not embed Firebase Admin SDK credentials in Next.js client bundles or source control.

### Legacy query to avoid as primary navigation

Android contains a fallback equivalent to:

```text
/songs orderByChild("T").equalTo(title).limitToFirst(1)
```

This is ambiguous when titles duplicate and may require `.indexOn: ["T"]`. Web routes must carry the stable song ID instead.

## 5. Firebase Web Configuration and Security Boundary

1. Register a **Web App** in the existing Firebase project; do not reuse the Android app registration as if it were a web registration.
2. Store the web client configuration in Vercel environment variables such as:

```text
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_DATABASE_URL
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
```

Firebase client configuration identifies the project and is delivered to browsers; it is not an Admin secret. Security must come from Firebase rules, optional Authentication/App Check, and least privilege.

3. Never place a service-account JSON or Admin private key in `NEXT_PUBLIC_*` variables.
4. Confirm security rules before launch. Desired minimum is read-only public access to only the required published catalog if unauthenticated users are intended, and no public writes. If current rules allow public writes, stop and propose a safe rules migration compatible with Android.
5. Consider Firebase App Check for abuse reduction, but plan Android and web rollout together so enforcement does not break the released APK.
6. Use the Firebase Local Emulator Suite for development/tests. Tests must not mutate production.
7. Restrict the web API key to appropriate APIs/domains in Google Cloud where compatible, but do not confuse API-key restrictions with database authorization.

## 6. Recommended Next.js Architecture

### Framework baseline

- Next.js App Router with TypeScript.
- Vercel deployment using HTTPS and a custom domain when available.
- React Server Components for static/public shell where useful.
- Client Components for IndexedDB, favorites, install UI, wake lock, and Firebase browser calls.
- Strict schema validation at the Firebase-to-domain boundary (for example, Zod), selected only after dependency approval.
- No Firebase Admin SDK is required for a read-only client-first version.

### Suggested project structure

```text
app/
  layout.tsx
  page.tsx
  manifest.ts
  offline/page.tsx
  contents/page.tsx
  songs/page.tsx
  songs/[id]/page.tsx
  search/page.tsx
  sheets/page.tsx
  sheets/[id]/page.tsx
  favorites/page.tsx
  settings/page.tsx
  info/page.tsx
components/
  shell/
  catalog/
  pwa/
  songs/
  sheets/
  settings/
  ui/
lib/
  firebase/client.ts
  catalog/schema.ts
  catalog/parser.ts
  catalog/storage.ts
  catalog/sync-machine.ts
  favorites/storage.ts
  preferences/storage.ts
  pwa/display-mode.ts
  pwa/wake-lock.ts
public/
  icons/
  sw.js
tests/
```

Repository structure confirmation: This repository `thuthiyin-geethangal-web` is the dedicated web application root. No `web/` subdirectory will be created. The web application files live directly at repository root.

### Route contract

| Route | Android analogue | Behavior |
|---|---|---|
| `/` | `MainActivity` | Home, sync status, manual update, main navigation, external links |
| `/contents` | `contents` | Data-driven Tamil/Malayalam/special category grid |
| `/songs?category={key}&sort={alpha|number}` | `songs` | Category song list |
| `/songs?all=1&sort={alpha|number}` | `allsongs` | Complete song list |
| `/songs/{id}` | `songview` | Lyrics reader and controls |
| `/search` | `numbersearch` | Numeric search and overview |
| `/sheets` | `songsheets` | Sheet list, date/name sorting, images |
| `/sheets/{id}` | sheet branch of `songs` | Ordered songs for a sheet |
| `/favorites` | `likedsongs` | Local favorites and sorting |
| `/settings` | `settings` | palette, light/dark preference, future options |
| `/info` | `info` | app/catalog version and external website |
| `/offline` | none | optional shell fallback when no catalog exists |

Prefer clean path/query encoding. The category `....` must be URL-encoded by the router rather than manually concatenated into unsafe URLs.

## 7. Web Offline Architecture

### Critical platform difference

Firebase Realtime Database's Web APIs do **not** persist database data across browser sessions. Android's `setPersistenceEnabled(true)` behavior cannot be copied to the web.

Therefore use two distinct offline layers:

1. **Service worker / Cache Storage** for application shell, fonts, icons, static assets, and intentionally cached sheet images.
2. **IndexedDB** as the durable, versioned source of truth for songs, sheets, metadata, indexes, and favorites/preferences where appropriate.

### Suggested IndexedDB logical stores

```text
catalogMeta       key: "active" -> { activeVersion, installedAt, schemaVersion }
catalogVersions   key: version  -> metadata/status
songs             compound key: [catalogVersion, songId]
sheets            compound key: [catalogVersion, sheetId]
categoryIndex     compound key: [catalogVersion, category] -> song IDs/count
favorites         key: songId -> { addedAt }
preferences       key: name -> value
syncState         key: "catalog" -> resumable/error metadata (never treated as active)
```

Exact stores may be simplified, but catalog activation must be atomic. Favorites and preferences must not be inside a catalog-version store that is deleted during updates.

### Initial synchronization state machine

```text
NO_CATALOG
  -> user starts/accepts initial sync
SYNCING_TO_STAGING
  -> validate all required nodes and relationships
VALIDATING
  -> one IndexedDB transaction writes version and changes activeVersion
ACTIVE(version)

Any failure before activation -> NO_CATALOG with retry; never claim offline-ready.
```

### Update state machine

```text
ACTIVE(vN)
  -> explicit server version check
UP_TO_DATE(vN)
  OR UPDATE_AVAILABLE(vN -> vN+1)
  -> user accepts
SYNCING_STAGING(vN+1) while vN remains readable
  -> VALIDATING(vN+1)
  -> atomic activation
ACTIVE(vN+1)

Any failure -> ACTIVE(vN) + retryable error
```

### Validation before activation

- Version is a finite nonnegative integer and is newer when performing an update.
- Songs object exists and is non-empty.
- Every accepted song has a non-empty stable key.
- Required record values are of expected primitive types or normalized safely.
- Sheets object may be empty only if the product explicitly permits it.
- Sheet `N` parsing completes; malformed entries are reported.
- Referenced song IDs are either present or become explicit unavailable placeholders.
- Metadata nodes have valid values or approved defaults.
- Serialized/IndexedDB writes succeed and can be read back before activation.

### Manual and automatic version checks

- The home hotspot-style sync/status action performs a user-triggered server attempt.
- A normal launch may perform a quiet check when online, but must immediately render the active local catalog first.
- “Up to date” means a successful server comparison, not merely a cached version read.
- Offline means “cannot verify now”; it does not mean the installed catalog is stale or unusable.
- Web-app code version and lyrics-catalog version are separate concepts and must have separate update UI.

## 8. PWA and iPhone Installation

### Required manifest

Use `app/manifest.ts` or `app/manifest.json` with at least:

```ts
{
  id: '/',
  name: 'Thuthiyin Geethangal',
  short_name: 'Geethangal',
  description: 'Tamil and Malayalam Christian song lyrics',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#F7FDFF',
  theme_color: '#005E9B',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}
```

Also supply suitable Apple touch icons and metadata. Reuse the brand only after checking asset quality/cropping.

### iOS install guidance

- Detect installed/standalone mode with `window.matchMedia('(display-mode: standalone)')` and, as a compatibility aid, `navigator.standalone` where available.
- On iOS when not installed, show a custom, dismissible instructional bottom sheet explaining Share -> Add to Home Screen.
- Do not rely on `beforeinstallprompt`; it does not work on Safari iOS.
- Never repeatedly nag. Store dismissal/last-shown time locally and show only after meaningful engagement.
- Do not promise that JavaScript can trigger installation.
- Test the exact steps on the user's current iPhone/iOS version because Apple UI wording can vary.

### Service worker rules

- Serve over HTTPS.
- Cache a minimal offline shell and required static assets.
- Use versioned cache names and remove obsolete caches only after the new worker activates safely.
- Set the service-worker script itself to revalidate/no-cache so updates are discoverable.
- Never cache Firebase version-check responses with a stale-first strategy.
- Avoid caching error responses.
- Provide a recoverable offline route.
- Display an “app update available” action when a new service worker is waiting; do not force-refresh while lyrics are being read.

## 9. Feature Behavior Mapping

### Home

- Brand/logo/title.
- Actions: Contents, number search, favorites, song sheets.
- Secondary: YouTube channel, WhatsApp group, information, settings.
- Catalog status control equivalent to Android `status_btn`:
  - unknown/checking;
  - full catalog installed with version;
  - update available;
  - syncing/validating;
  - offline/cannot verify;
  - failed/retry.
- First use blocks catalog-dependent flows until the initial complete catalog succeeds, but must explain why and allow retry.

Existing external destinations:

- YouTube: `https://www.youtube.com/@brorselvaraj?sub_confirmation=1`
- WhatsApp: `https://chat.whatsapp.com/KrdO9ckv89zByIBzK7pphd`
- Information/update website: `https://sites.google.com/view/thuthiyingeethangal`

Confirm these links with the user before launch rather than assuming they remain permanent.

### Contents/category grid

- Tamil visual order currently intended:
  `அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ....`
- Malayalam key: `mal` with Tamil display label `மலையாளம்`.
- All Songs key: `ALL`.
- Derive counts/availability from the active IndexedDB catalog once, not network calls per button.
- An unavailable category appears gray/unavailable and does not navigate.
- If the user expects a toast on an unavailable control, do not use a natively disabled button that cannot receive clicks. Use an accessible `aria-disabled="true"` control whose handler announces the reason and prevents navigation.
- Special `....` is selectable when count > 0.

### Song lists

- Use typed songs, stable IDs, virtualized rendering only if measured list size requires it.
- Sorting:
  - Alphabetical by title.
  - “Firebase stored order” is interpreted by current Android changes as numeric song ID order; verify this with the user.
- Sheet lists preserve sheet entry order, not title order.
- Always render loading/empty/error states distinctly.

### Number search

- Trim input.
- Accept numeric IDs and normalize to at least three digits.
- Existing ranges are Tamil `1..maxTamNumber` and Malayalam `701..maxMalNumber`.
- Range checks are not sufficient proof that a song exists; verify against the active catalog map before navigation.
- Display the catalog's maximum numbers as helpful information, not as the only validity source.

### Lyrics reader

- Route by stable ID.
- Show ID, title, and lyrics.
- Convert stored literal `\\n` once.
- Provide favorite toggle.
- Provide bounded font size controls and persist the setting.
- Optional pinch scaling must not clip text or fight scrolling; buttons are the reliable accessible baseline.
- Provide YouTube search using a properly URL-encoded query like `{title} song`.
- Keep display awake by default:
  - feature-detect `navigator.wakeLock`;
  - request a `screen` lock when the lyrics view becomes visible/active;
  - release when leaving or when the user disables it;
  - reacquire after `visibilitychange` because locks can be released by the browser;
  - show the true state;
  - degrade gracefully when unsupported/denied/power-limited.

### Favorites

- Current Android semantics are local-only IDs with `addedAt` timestamps.
- Web v1 should use a dedicated IndexedDB store, not Firebase writes and not catalog-version storage.
- Sort options: recently added descending, song number, alphabetical title.
- Missing song after a catalog update remains as an unavailable favorite; do not silently delete it.
- Web favorites cannot automatically import Android SharedPreferences or sync between Apple devices without an explicit export/import or authenticated cloud-sync feature.
- Future cloud favorites require Authentication, a new per-user schema, privacy policy, migration, and separate approval.

### Song sheets and images

- Sort sheets by parsed date newest-first or title.
- Cache metadata in IndexedDB with the catalog.
- Images require their own loading/caching strategy.
- Start with responsive thumbnails, placeholder, success, and error/retry states.
- Determine host/CORS/cache headers and URL stability.
- If direct cross-origin image caching is reliable, use a bounded Cache Storage runtime policy.
- If it is not, propose a same-origin Vercel image/proxy or migrated stable thumbnail URLs, considering Vercel/Firebase bandwidth and security.
- Do not cache unbounded original-resolution images.
- Use `next/image` only after configuring allowed remote patterns and confirming how optimized images behave offline.

### Settings/theme

- Preferences:
  - light/dark mode;
  - palette: blue default, with current unapproved Android candidates maroon, emerald, purple;
  - lyrics font size;
  - install-tip dismissal.
- Use semantic CSS custom properties rather than hard-coded component colors.
- Palette and light/dark are independent dimensions.
- Set `color-scheme`, `<meta name="theme-color">`, and manifest/theme behavior consistently.
- Respect `prefers-color-scheme` only if no explicit choice exists, or preserve the Android behavior of blue/light default after user confirmation.
- Validate contrast, focus states, unavailable states, dialogs, and iOS safe areas.

## 10. Local State and Android-to-Web Mapping

| Android storage | Key | Web analogue | Notes |
|---|---|---|---|
| `MyPrefs` | `isFirstVisit` | IndexedDB/catalog presence | Prefer derived state over a loose boolean |
| `MyPrefs` | `isConnectedToFirebase` | none/connection status | Do not persist as truth |
| `MyPrefs` | `lastUpdateCheck` | active catalog version | Store transactionally with active catalog |
| `MyPrefs` | `darkMode` | preferences | Preserve explicit user choice |
| `MyPrefs` | `theme_palette` | preferences | Blue default |
| `MyPrefs` | `TEXT_SIZE` | preferences | Bounded CSS/rem value |
| `favorites` | `favorite_songs` | favorites store | Stable song IDs |
| `favorites` | `timestamp_{songId}` | `addedAt` | Used for recent sorting |

There is no automatic bridge from Android SharedPreferences to Safari IndexedDB. Treat the web app as a new local installation unless an explicit export/import feature is later approved.

## 11. Performance Expectations

- Initial full catalog download happens once per installed catalog version, not on every route.
- Route transitions and searches read IndexedDB/in-memory indexes.
- Manual check downloads only version metadata first; full data downloads only after a newer version is confirmed and accepted.
- Deduplicate concurrent sync attempts across tabs using Web Locks API where available plus an IndexedDB lease fallback.
- Use `BroadcastChannel` or storage events to notify other tabs after catalog activation.
- Avoid a permanent root Realtime Database listener.
- Measure payload size, parse time, IndexedDB transaction time, cold-start time, repeat-start time, search latency, image cache hit rate, and storage usage.
- Do not claim “batched” when issuing one request per record.
- Consider gzip/Brotli transport and a versioned prebuilt catalog artifact only as a future optimization requiring Android compatibility and an approved publishing pipeline.

## 12. Accessibility and Responsive Requirements

- Tamil and Malayalam Unicode must render correctly without legacy mojibake fonts.
- Use responsive typography and spacing; no fixed phone-only canvas.
- Support iPhone safe-area insets with `env(safe-area-inset-*)`.
- Minimum practical touch targets, visible keyboard focus, semantic headings, labels, and status announcements.
- Use `aria-live` for sync/update status without excessive announcements.
- Unavailable categories use both visual and semantic state, not color alone.
- Lyrics controls are keyboard and screen-reader accessible.
- Test portrait/landscape, compact iPhone, large iPhone, iPad, large text, reduced motion, and light/dark modes.

## 13. Error and Empty-State Contract

- No installed catalog: explain that first online sync is required; provide retry.
- Offline with active catalog: use catalog normally and say only that update status cannot be checked.
- Version check failed: keep catalog, show non-destructive retry.
- Full update failed: keep old catalog active; never update active version.
- Malformed song: skip or show safe placeholder and record validation issue.
- Missing favorite: keep ID and mark unavailable.
- Empty category: unavailable grid state and explanatory message.
- Missing sheet image: stable placeholder; sheet remains usable.
- Storage quota failure: preserve active catalog, explain insufficient storage, and offer safe cache cleanup that never deletes favorites first.
- Service-worker update: defer activation/reload until the user accepts and no catalog transaction is running.

## 14. Security, Privacy, and Cost Checklist

- Verify Firebase rules and write denial.
- Never ship Admin credentials.
- Sanitize/escape all Firebase strings through normal React rendering; do not use `dangerouslySetInnerHTML` for alert messages or lyrics.
- Permit image hosts narrowly in CSP and Next.js remote patterns.
- Add CSP, `X-Content-Type-Options`, `Referrer-Policy`, and frame protections suitable for Vercel/Next.js.
- Avoid logging lyrics, full Firebase snapshots, URLs containing sensitive tokens, or user favorites.
- Review analytics/telemetry before adding any; obtain user approval and provide privacy disclosure.
- Estimate Realtime Database egress for full-catalog updates and Vercel image optimization bandwidth.
- Rate-limit or cache any same-origin server proxy.
- Keep external links safe with `rel="noopener noreferrer"` when opening new tabs.

## 15. Testing Matrix

### Pure/unit tests

- Song ID normalization.
- Lyrics newline conversion.
- `S` parsing/matching including every Tamil key, `mal`, exact `....`, multiple values, empty/malformed input.
- Sheet `N` parsing, ordering, duplicates, invalid pairs, and missing songs.
- Catalog schema validation.
- Version comparison.
- Update state reducer/state machine.
- Favorites preservation and sorting.
- Theme preference resolution.

### IndexedDB integration tests

- Initial sync and active-version commit.
- Interrupted staging write leaves no new active version.
- Validation failure leaves old catalog readable.
- Upgrade vN -> vN+1 is atomic.
- Favorites survive catalog store replacement.
- Quota/error behavior.
- Multi-tab sync coordination.

### Firebase emulator tests

- Read every required node.
- Missing/invalid metadata.
- Full catalog parse.
- New version available/up-to-date.
- Read allowed and writes denied according to proposed rules.
- Never point automated tests at production.

### PWA tests

- Manifest validity and icons.
- Service worker install/update/offline shell.
- iOS custom installation instructions and dismissal.
- Standalone detection.
- App-code update prompt separate from catalog update.
- Cache cleanup keeps IndexedDB catalog/favorites.

### Physical Apple-device verification

1. Open the Vercel production/preview HTTPS URL on the target iPhone.
2. Complete clean initial sync and verify every category, All Songs, search, sheets, and favorites.
3. Add to Home Screen using the shown instructions.
4. Launch from the icon and confirm standalone/app-like mode, icon, title, splash/background, and safe areas.
5. Enable airplane mode, fully close, relaunch from Home Screen, and verify complete catalog access.
6. Open `....` and verify song `299` appears if present in the installed dataset.
7. Verify empty categories are unavailable with an explanation.
8. Add favorites, close/reopen, update catalog, update web app, and confirm favorites remain.
9. Simulate a newer catalog, interrupt download, relaunch offline, and verify old catalog still works.
10. Retry, complete update, and verify new lyrics/version.
11. Verify sheet images on first visit, second visit, process restart, offline revisit, slow network, and broken URL.
12. Verify light/dark and every approved palette across all routes.
13. Verify lyrics screen wake lock status; background/foreground the app and confirm reacquisition where supported.
14. Verify font resizing, large system text, VoiceOver, keyboard navigation on iPad, and rotation.

## 16. Delivery Phases and Approval Gates

### Web Phase 0 - Independent audit and specification approval

- Antigravity verifies this document against available evidence and read-only Firebase contracts.
- Record corrections/unknowns in this document.
- Repository location resolved: `thuthiyin-geethangal-web` is the independent, dedicated web application repository; root is the web application root.
- Decide client-direct Firebase versus an approved read-only server/catalog distribution layer.
- Stop for user approval.

### Web Phase 1 - Offline data foundation

- Scaffold only after approval.
- Firebase Web registration/configuration.
- Schemas/parsers.
- IndexedDB repository.
- Initial sync/update state machine.
- Emulator tests.
- Minimal diagnostic UI, not full design.
- Stop for user verification.

### Web Phase 2 - Core feature parity

- Home, contents, lists, search, lyrics, sheets, favorites.
- No visual polish beyond usable accessible layouts.
- Stop for functional verification.

### Web Phase 3 - PWA/iPhone installation and offline shell

- Manifest, icons, service worker, install education, wake lock, app-update UX.
- Stop for physical iPhone verification.

### Web Phase 4 - Theme, image performance, accessibility, polish

- Approved visual system and palettes.
- Image caching strategy based on measured hosts/headers.
- Accessibility/responsive completion.
- Stop for visual/device approval.

### Web Phase 5 - Security and production release

- Rules/App Check decision, CSP/security headers, cost review, performance budgets.
- Vercel production deployment only after explicit approval.
- No Git push/commit or deployment without explicit user instruction.

## 17. Antigravity Operating Guidelines

Antigravity must adhere to the permanent rules in `AGENTS.md` and the following constraints:

1. Read `AGENTS.md`, `implementation plan.md`, and this entire file.
2. The Android repository is strictly outside this workspace. Never attempt to locate, open, edit, move, synchronize, or run the Android project. Android source code is reference material only when the user explicitly provides it.
3. Treat unknown or unverified Firebase configurations (security rules, exact payload size, App Check) as requiring verification; never guess.
4. Keep all permanent agent rules in `AGENTS.md` and detailed phase-by-phase plans in `implementation plan.md`.
5. Do not scaffold Next.js, install packages, create a Firebase Web App, edit Firebase rules/data, create Vercel resources, deploy, or execute mutating Git commands before explicit user approval.

## 18. Open Decisions for the User

Antigravity recommends defaults, but the user approves:

1. **Repository Structure**: Resolved—`thuthiyin-geethangal-web` is the standalone repository with the web application at the root (no `web/` subfolder).
2. **Exact Palette Names/Colors**: Default blue approved; secondary palettes (maroon, emerald, purple) to be reviewed.
3. **Favorites Storage Scope**: Local-only IndexedDB storage for v1 (confirmed).
4. **Push Notifications**: Excluded from v1 scope to avoid unnecessary backend complexity.
5. **Update Check Behavior**: Silent check on launch with visual badge indicator when an update is available (recommended).
6. **Update Mandate**: Allow continued use of last working catalog; updates are non-destructive and opt-in (recommended).

## 19. Official Platform References

- Next.js PWA guide: https://nextjs.org/docs/app/guides/progressive-web-apps
- Firebase Realtime Database Web reads/offline limitation: https://firebase.google.com/docs/database/web/read-and-write
- Firebase Realtime Database structure guidance: https://firebase.google.com/docs/database/web/structure-data
- Firebase Emulator Suite introduction: https://firebase.google.com/docs/emulator-suite
- Vercel Next.js deployment: https://vercel.com/docs/frameworks/full-stack/nextjs
- Apple/WebKit Home Screen web-app behavior: https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- Apple user instructions for adding a website as an app: https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios

## 20. Definition of Ready to Build

Implementation may begin only when all are true:

- Antigravity's independent verification is recorded.
- Firebase rules/read access and web registration approach are understood.
- Actual catalog size and `S` formats are measured or safely bounded.
- IndexedDB atomic-update design is approved.
- Repository location is confirmed (standalone root).
- Route map and architecture plan are approved.
- iOS installation limitations are acknowledged.
- Phase-specific user approval is explicit.

## 21. Antigravity Verification Notes

1. **Repository Scope & Independence**:
   - Verified that `thuthiyin-geethangal-web` is an independent repository.
   - Removed all inherited references to an internal `web/` subdirectory. The root of this repository is the root of the web application.
   - Established that the Android project is outside this workspace and will not be touched or inspected directly.
2. **Facts vs. Assumptions Requiring Verification**:
   - Confirmed facts (endpoints, node names `/songs`, `/sheets`, fields `T`, `L`, `S`, `D`, `I`, `N`, special category `....`) are preserved as baseline contracts.
   - Unconfirmed production characteristics (security rules, App Check, exact record counts, sheet image CORS headers) are explicitly tagged as `[Requires verification]`.
3. **Governance & Planning Artifacts**:
   - Root-level `AGENTS.md` created with permanent rules on approval gates, Git safety, Firebase safety, deployment safety, product invariants, iPhone/PWA honesty, and engineering expectations.
   - Root-level `implementation plan.md` created detailing the complete 28-section technical plan for Phase 0 and Phase 1.
