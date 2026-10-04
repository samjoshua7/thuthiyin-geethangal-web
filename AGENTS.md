# AGENTS.md

Permanent Operating Instructions for All Future Coding Agents in `thuthiyin-geethangal-web`

---

## 1. Repository Identity and Scope

- **Repository**: `thuthiyin-geethangal-web` is a standalone, independent web application repository exclusively for the Next.js web/PWA version of **Thuthiyin Geethangal**.
- **Root Context**: The repository root is the web application root. Never create a `web/` subdirectory.
- **Android Repository Isolation**: The original Android project is completely separate and strictly outside this workspace. Never attempt to locate, open, edit, move, synchronize, or execute Android project code. Android source code is reference material only when the user explicitly provides it.
- **Application Nature**: This project is a Progressive Web App (PWA) / Home Screen web app designed for iPhone/iPad first, with responsive support for Android and desktop browsers. It is **not** a native App Store application.

---

## 2. Ownership and Approval Rules

1. **User Authority**: The user owns all product, architectural, Firebase, deployment, source-control, and release decisions.
2. **Mandatory Written Plans**: Every material feature, bug fix, architectural refactor, dependency addition/removal, database migration, Firebase configuration change, or deployment requires an actual written plan in `implementation plan.md`.
3. **Explicit Prior Approval**: The written plan must be presented to the user and explicitly approved before any implementation begins. Planning and implementation must **never** be mixed together in the same step.
4. **Walkthrough and Stop**: After completing an approved implementation phase, provide a complete, transparent walkthrough of what was done, and immediately stop for user verification.
5. **No Auto-Progression**: Never automatically proceed to the next phase without explicit user direction and approval.

---

## 3. Git Safety Rules

1. **Strictly Prohibited Git Mutations**:
   - **NEVER** push, pull, fetch, commit, merge, rebase, reset, restore, clean, change branches, create branches, delete branches, stage files, or rewrite Git history unless the user explicitly requests that exact action.
2. **Permitted Git Actions**:
   - Only read-only Git inspection is permitted (e.g., `git status`, `git log -n 5`, `git diff` for review).
3. **Preserve All Work**:
   - Preserve all existing user and agent files/changes. Never overwrite or delete unrelated work.
4. **Secret Protection**:
   - Never stage or commit environment files (`.env`, `.env.local`, `.env.production`), generated credentials, service-account keys, or private signing keys to Git.

---

## 4. Firebase Safety Rules

1. **Shared Production Resource**: The web app uses the existing Firebase project (`thuthiyin-geethangal-2`) and Realtime Database (`https://thuthiyin-geethangal-2-default-rtdb.firebaseio.com`).
2. **No Production Modifications Without Separate Plan**:
   - Do **NOT** modify production Firebase data, schema, indexes, security rules, authentication settings, App Check configurations, credentials, or registered applications without an explicit, separately approved plan.
3. **Read-Only Investigation**: Initial investigation and verification of Firebase must be strictly read-only.
4. **Client-First / No Admin SDK in Browser**:
   - Never use the Firebase Admin SDK or service-account credentials in client-side / browser code.
   - Never expose private keys, service-account JSON files, signing material, or sensitive secrets in code, logs, or client bundles.
5. **Safe Environment Configuration**:
   - Firebase Web configuration values must be supplied exclusively through environment variables (`NEXT_PUBLIC_FIREBASE_*`) with a safe `.env.example` containing placeholders only.
   - Never request that credentials be pasted into chat, and never place real Firebase credentials in committed documentation.
6. **Security Rules Are Mandatory**:
   - Do not assume that a visible Firebase Web API key provides database authorization. Firebase Realtime Database Security Rules remain mandatory.
7. **Honesty About Verification**:
   - Never claim production rules, indexes, or live data schemas have been verified unless they were actually directly inspected via verified evidence.

---

## 5. Deployment Safety Rules

1. **No Unauthorized Deployments**:
   - Do not connect to Vercel, create Vercel resources/projects, configure production domains, or deploy preview or production builds without explicit user approval.
2. **Build Success ≠ Deployment Authorization**:
   - A successful local compilation or test run does not authorize deploying or publishing.
3. **DNS and Public Assets**:
   - Never publish the web app or alter DNS records.

---

## 6. Product Invariants

1. **Full Offline Availability**:
   - The complete supported lyrics catalog must remain fully usable offline after a successful initial synchronization—not just previously viewed songs.
2. **Durable Local Storage (IndexedDB)**:
   - Browser-session Firebase caching alone is insufficient (Firebase Web RTDB does not persist across browser restarts like Android's disk cache).
   - Catalog data must be stored durably in IndexedDB with an explicit, approved versioned schema.
3. **Atomic Catalog Installation**:
   - Catalog installation must be versioned and atomic.
   - A catalog version is activated only after all required datasets (songs, sheets, metadata) are fetched, parsed, validated, and durably written.
4. **Preserve Last Working Catalog**:
   - A failed or interrupted catalog update must leave the previous working catalog active, usable, and uncorrupted.
   - Metadata-only fetching must never be reported as a completed catalog update.
5. **Favorites Durability**:
   - Favorites are local, durable user data. They must **never** be deleted or corrupted by catalog updates, application updates, cache flushes, service worker lifecycle events, or schema migrations.
   - Missing songs in a new catalog version must be presented as unavailable placeholders, never silently deleted from favorites.
6. **Canonical Song Identity**:
   - Stable song IDs (the Firebase key/number, e.g., `001`, `042`, `299`) are the canonical identity—not song titles.
7. **Classification Keys**:
   - Preserve the exact special Firebase category key `....`. Do not convert it to an ellipsis or Unicode character.
   - Preserve the legacy Malayalam category key `mal`.
8. **Song-Sheet Relationships**:
   - Song-sheet relationships and ordering parsed from `N` (e.g., `(1,5),(2,25)`) must be preserved exactly as defined.
9. **Screen Wake Lock Lifecycle**:
   - The lyrics reading view must request a screen wake lock by default when supported, and re-acquire it after browser visibility changes (e.g., tab switching or unlocking).
   - Wake lock failure must fail silently and gracefully—it must never block or degrade lyrics display.
10. **Visual Identity**:
    - Default visual identity is blue, white, and black (`#005E9B` theme base), with clean light and dark modes and optional approved palettes.
11. **Non-Negotiable Quality Baseline**:
    - Accessibility (WCAG compliant touch targets, ARIA states, screen reader support), proper Tamil and Malayalam Unicode rendering, responsive mobile/tablet/desktop layouts, and iPhone safe-area insets (`env(safe-area-inset-*)`) are baseline requirements, not optional polish.

---

## 7. iPhone and PWA Honesty

1. **No Silent Installation on iOS**:
   - Never claim that JavaScript or browser APIs can silently install the application on iOS/iPadOS Safari.
2. **Instructional UI Only**:
   - The custom "Install App" UI must be educational and instructional (guiding the user to tap **Share → Add to Home Screen**).
   - Never refer to an instructional modal as a "native install prompt".
3. **Platform Adaptation**:
   - On supported non-iOS browsers (Chromium/Android), `beforeinstallprompt` may be captured and triggered where available.
4. **Display Mode Awareness**:
   - The app must detect and distinguish browser mode from standalone/installed mode (`display-mode: standalone` / `navigator.standalone`).
5. **Respectful UX**:
   - Installation guides must be easily dismissible and must not repeatedly nag or annoy users.
6. **Device Verification**:
   - Testing must be performed on physical iPhones/iPads; desktop emulation alone is insufficient to verify iOS WebKit PWA behaviors, safe areas, touch targets, and wake locks.

---

## 8. Engineering and Architectural Expectations

1. **Tech Stack**:
   - Current stable Next.js with App Router and TypeScript.
   - Maintainable Vanilla CSS or CSS Modules with CSS custom properties for theming. Avoid heavy CSS utility frameworks unless explicitly requested and approved.
2. **Minimal and Maintainable Architecture**:
   - Prefer clean, straightforward patterns over over-engineered abstractions.
   - Do **NOT** introduce Redux, custom backend servers, user authentication systems, server databases, Firebase Admin, push notification daemons, or large UI widget suites unless specifically justified and approved.
3. **Decoupled Layers**:
   - Keep Firebase access behind a typed data repository layer (`lib/firebase/`).
   - Keep IndexedDB access, catalog staging, and atomic activation behind a dedicated storage repository (`lib/catalog/`).
   - Keep user preferences and favorites in separate, dedicated IndexedDB stores (`lib/favorites/`, `lib/preferences/`).
4. **Decoupled Versions**:
   - Application code versions (service worker / deployment release) and lyrics catalog versions (`lastUpdateTimestamp`) are completely independent and must have separate update lifecycles and UI indicators.
5. **Runtime Data Validation**:
   - Treat all remote data (Firebase records, image URLs, encoded sheet strings) as untrusted input.
   - Validate data shapes at runtime (using lightweight schema validation like Zod or custom type guards) before committing to local durable storage.
6. **Safety Against Injection**:
   - Never render lyrics, titles, or Firebase alert messages as raw HTML (`dangerouslySetInnerHTML`). Always render through React text interpolation.
7. **Empirical Optimization**:
   - Any claim of performance improvement must be backed by measurements or verifiable evidence.
   - Distinguish network transfer sizes, IndexedDB read latency, service-worker cache hits, image cache hits, and React re-render cycles.
8. **State Completeness**:
   - Every view and data flow must explicitly handle: loading, empty, offline, unavailable, retry, and corrupted-data states.
9. **Verification Hierarchy**:
   - Automated tests and clean builds are mandatory, but do not replace manual desktop browser verification and physical iPhone device testing.

---

## 9. Android Feature and UI Parity Rules

1. **Exact Replica Objective**:
   - The web application must be as close as reasonably possible to an exact replica of the existing Android application.
   - This encompasses: every screen, every button, icons, button placement, navigation, existing colors, typography, backgrounds, spacing, cards, dialogs, menus, loading states, Tamil/Malayalam presentation, song browsing/sorting, numeric search, category browsing, special `....` and `mal` behavior, song sheets and ordered song relationships, lyrics display, text-size controls, favorites with timestamps, manual data update checking, dark/light theme behavior, external links, notices, toasts, error states, and initial online sync with complete offline access.
2. **No Unilateral Redesigns**:
   - Never redesign, modernize, simplify, rename, remove, or reinterpret existing functionality merely because another design appears cleaner or more modern.
   - Responsive adaptations are allowed only when necessary for differing screen sizes or browser constraints. Any intentional visual or behavioral difference must be explicitly documented in the parity matrix and approved by the user.
3. **Parity Audit Maintenance**:
   - Maintain the Parity Matrix across all phases. A feature is not complete merely because a similarly named web page exists.
   - When evidence is missing, mark the item as "Requires user evidence"; never invent behavior.
   - Report status as: *Exact parity achieved*, *Functionally equivalent because of browser limitation*, *Deliberately different with user approval*, *Blocked pending Android evidence or asset*, or *Not yet implemented*.

---

## 10. Android Asset Request Protocol

1. **Strict Asset Boundary**:
   - The Android repository is completely separate and outside the workspace. Never attempt to edit or modify it.
   - Never download substitute icons, stock images, fonts, or illustrations from the internet.
   - Never use AI-generated substitute images or approximate visual assets.
2. **Structured Asset Request**:
   - When an Android asset (app icon, launcher icons, background images, vector drawables, fonts, color values, dimensions, XML layouts, screenshots, strings) is needed, stop and submit a formal request with:
     1. Asset or information required
     2. Why it is required
     3. Expected Android source path, if known
     4. Required destination inside this web repository
     5. Whether it should be copied directly, converted, or recreated
     6. Any licensing or format concern
   - The user or Codex will inspect the Android repository and safely transfer the approved assets without modifying the Android project.

---

## 11. Local Application Only (No Deployment)

1. **Local Scope**:
   - The authorized scope is local application development, testing, and production compilation.
   - Permitted: Next.js scaffolding, approved dependency installation, creating source files/tests, local development server (`localhost`), unit/integration tests, production build (`npm run build`), and localhost PWA testing.
2. **Deployment Prohibition**:
   - Absolutely no Vercel project creation, connection, or preview/production deployment.
   - No DNS, domain, or hosting configuration.
   - A successful local production build is the sole delivery milestone; deployment is a separate future phase requiring explicit approval.

