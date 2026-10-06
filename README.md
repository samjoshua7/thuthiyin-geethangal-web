# Thuthiyin Geethangal Web (PWA)

<p align="center">
  <img src="public/images/app_title.png" alt="Thuthiyin Geethangal" width="280" />
</p>

<p align="center">
  <strong>A high-performance Progressive Web App (PWA) for Tamil & Malayalam Christian Hymns.</strong><br />
  <em>Faithful, pixel-perfect, offline-first web replica of the native Thuthiyin Geethangal hymnbook application.</em>
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript" alt="TypeScript" /></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps"><img src="https://img.shields.io/badge/PWA-Offline%20Ready-success?style=flat-square&logo=pwa" alt="PWA" /></a>
  <a href="https://vitest.dev/"><img src="https://img.shields.io/badge/Tests-91%20Passed-brightgreen?style=flat-square&logo=vitest" alt="Tests" /></a>
  <a href="https://firebase.google.com/"><img src="https://img.shields.io/badge/Firebase-RTDB%20Sync-orange?style=flat-square&logo=firebase" alt="Firebase" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue?style=flat-square" alt="License" /></a>
</p>

---

## 📖 Overview

**Thuthiyin Geethangal (துதியின் கீதங்கள்)** is a web-native, installable Progressive Web App designed to provide believers with instant, reliable, and completely offline access to hundreds of Tamil and Malayalam Christian hymns.

Engineered with an **iPhone/iPad-first** approach and fully responsive across Android and desktop browsers, this application replicates every screen, layout, button, font treatment, and liturgical interaction of the original Android app with modern web standards and zero backend hosting costs.

---

## ✨ Key Features

### 📴 Full Offline Autonomy
- **Complete Local Catalog**: The entire lyrics database (330+ songs, sheets, and liturgical categorizations) is persisted durably inside the browser's **IndexedDB** on initial sync.
- **Zero-Internet Reading**: Once synchronized, you can read lyrics, browse song sheets, and search hymns without any internet connection.
- **Atomic Catalog Activation**: Remote catalog updates from Firebase RTDB are fetched, validated, and staged in the background; updates are activated atomically without ever corrupting or interrupting the active working catalog.

### 🔍 Comprehensive Hymn Navigation
- **Tamil Alphabet Grid**: Browse hymns classified by their initial Tamil character (`அ`, `ஆ`, `இ`, `ஈ`, ...).
- **Special Category `....`**: Faithful preservation of legacy liturgical hymns (such as Song 299) under the exact Firebase category key `....`.
- **Malayalam Hymns (`mal`)**: Dedicated Malayalam hymn category with proper Malayalam Unicode typography.
- **All Songs Listing**: Full chronological or alphabetical index of hymns with instant sorting.
- **Numeric Search**: Rapid keypad lookup supporting Tamil hymn ranges (`1` to `maxTam`) and Malayalam ranges (`701` to `maxMal`) with automatic numeric padding (`001`, `042`).

### 📖 Distraction-Free Lyrics Reader
- **Screen Wake Lock API**: Automatically keeps your device screen awake while reading lyrics during church services or personal devotions, gracefully re-acquiring lock on tab visibility changes.
- **Adjustable Typography**: Dynamic text-size stepper (12sp to 38sp in 2sp increments) saved instantly to user preferences.
- **Durable Local Favorites**: Save hymns to local favorites with timestamps. Favorites survive catalog migrations and offline cache refreshes.
- **Song Sheets & Track Sequences**: View song sheet artwork and browse ordered song tracks parsed directly from encoded relationship strings.
- **External YouTube Search**: Single-tap action to search for worship video recordings on YouTube.

### 📲 Platform PWA Engine Parity
- **Google Blink (Android / Chrome / Edge)**: Seamless 1-click native install modal powered by the W3C `beforeinstallprompt` API.
- **Apple WebKit (iPhone / iPad Safari)**: Polished, bilingual 3-step visual instruction card (**Share `⎙` → Add to Home Screen `[+]` → Add**) with contextual hints (*bottom toolbar on iPhone, top toolbar on iPad*).
- **Standalone Mode Detection**: Automatically detects when running as an installed Home Screen app (`display-mode: standalone` / `navigator.standalone === true`) and hides install prompts for a clean native app shell.
- **Respectful UX**: Enforces 7-day cooldowns and session suppression after dismissal—never nags users.

### 🎨 Themes & Customization
- **System-Adaptive Light & Dark Modes**: Clean high-contrast typography in both bright sunlight and dark sanctuary environments.
- **4 Liturgical Color Palettes**:
  - 🔵 **Celestial Blue** (`#005E9B` — Default)
  - 🔴 **Royal Maroon** (`#8B0000`)
  - 🟢 **Deep Emerald** (`#005C4B`)
  - 🟣 **Imperial Purple** (`#5E35B1`)

---

## 🛠️ Architecture & Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | [Next.js 14 (App Router)](https://nextjs.org/) | Static Site Generation (SSG), React Server Components, and client hydration |
| **Language** | [TypeScript 5.5](https://www.typescriptlang.org/) | Strict type safety across database schemas, models, and UI props |
| **Local Database** | [IndexedDB via `idb`](https://github.com/jakearchibald/idb) | Durable local stores (`songs`, `sheets`, `catalog_meta`, `favorites`, `preferences`) |
| **Offline Engine** | Custom Service Worker (`public/sw.js`) | Pre-caches app shell HTML, Next.js RSC payloads (`?_rsc`), images, and offline fallback |
| **Remote Database** | [Firebase Web SDK 10 (Client)](https://firebase.google.com/) | Read-only synchronization with Firebase Realtime Database |
| **Styling** | Vanilla CSS + CSS Custom Properties | Lightweight, zero-runtime styling with responsive safe-area insets (`env(safe-area-inset-*)`) |
| **Testing** | [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/) | 91 automated unit, integration, atomicity, and component tests |

---

## 📁 Repository Structure

```
thuthiyin-geethangal-web/
├── app/                              # Next.js App Router routes & pages
│   ├── contents/                     # Tamil & Malayalam category index
│   ├── diagnostics/                  # Storage & catalog diagnostic tools
│   ├── favorites/                    # User favorites list with sorting
│   ├── info/                         # App version, lyrics version & notice
│   ├── search/                       # Fast numeric song lookup
│   ├── settings/                     # Dark mode & color palette picker
│   ├── sheets/                       # Song sheet gallery & track viewer
│   ├── songs/                        # Filtered hymn lists & dynamic reader
│   ├── layout.tsx                    # Root layout, manifest & viewport insets
│   └── page.tsx                      # Main home dashboard & action grid
├── components/                       # Modular UI components
│   ├── catalog/                      # Sync status indicators & welcome modals
│   ├── dialogs/                      # Update notices & recovery dialogs
│   ├── home/                         # Home action grid & bottom bar
│   ├── icons/                        # Handcrafted SVG icons & drawables
│   ├── providers/                    # ModalCoordinator & ThemeProvider
│   ├── pwa/                          # PWA InstallSheet & bilingual step cards
│   └── shell/                        # Headers, back buttons & navigation bars
├── lib/                              # Core business logic & repositories
│   ├── catalog/                      # IndexedDB schema, atomic staging & queries
│   ├── constants/                    # Immutable Tamil/English strings & constants
│   ├── favorites/                    # Favorites storage repository
│   ├── firebase/                     # Typed client-side Firebase RTDB adapter
│   ├── preferences/                  # Theme & text-size preference manager
│   └── pwa/                          # Environment detection, wake lock & install state
├── public/                           # Static assets, PWA manifest & service worker
│   ├── icons/                        # Web app manifest icons (192px, 512px, apple-touch)
│   ├── images/                       # App title artwork & theme backgrounds
│   ├── manifest.json                 # W3C Web App Manifest
│   └── sw.js                         # Application shell & RSC service worker
├── styles/                           # Global stylesheets & design tokens
│   ├── globals.css                   # Responsive layout, iOS sheets & animations
│   └── themes.css                    # Color tokens for light/dark & 4 palettes
└── tests/                            # Automated test suite (Vitest)
    ├── component/                    # React Testing Library dialog tests
    ├── integration/                  # IndexedDB & live Firebase read tests
    └── unit/                         # Parser, atomicity & PWA environment tests
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher

### 1. Clone the Repository
```bash
git clone https://github.com/samjoshua7/thuthiyin-geethangal-web.git
cd thuthiyin-geethangal-web
```

### 2. Environment Configuration
Create a `.env.local` file in the repository root by copying the template:

```bash
cp .env.example .env.local
```

Populate `.env.local` with your Firebase Web client configuration:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-web-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

> **Note**: Firebase access is strictly read-only and client-side. Never commit private service-account keys or `.env.local` files to Git.

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Local Development Server

#### Option A: Using the Windows Batch Launcher
Double-click or run:
```cmd
start_all.bat
```

#### Option B: Using the Command Line
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Validation

The codebase maintains a strict test suite covering environment detection, IndexedDB atomicity, data parsing, and rendered components:

```bash
# Run all automated tests with Vitest
npm test

# Run tests in watch mode
npm run test:watch

# Validate TypeScript types
npx tsc --noEmit

# Run ESLint validation
npm run lint

# Build production bundle and static pages
npm run build
```

---

## 📱 Installing on Devices

### iPhone & iPad (Safari)
1. Open the application in **Safari**.
2. Tap the **Share** button (`⎙`) in the toolbar (*bottom on iPhone, top on iPad*).
3. Scroll down and tap **"Add to Home Screen"** (`முகப்புத் திரையில் சேர்க்க`).
4. Tap **Add** in the top-right corner.
5. Launch the app directly from your Home Screen for a full-screen, native experience without Safari browser bars.

### Android (Chrome / Edge)
1. Open the application in **Chrome**.
2. Tap the **Install App** button in the top action bar (or choose **Install app** from the Chrome menu).
3. Confirm installation in the native system prompt.

---

## 🔒 Privacy & Security

- **Zero User Tracking**: No analytics trackers, behavioral profiling, or advertising SDKs.
- **Local Storage Only**: Personal favorites and font-size preferences remain exclusively on your device inside IndexedDB.
- **Client-First Security**: No Firebase Admin SDK, server secrets, or private signing material are present in client bundles.
- **Read-Only Data Access**: Synchronization with Firebase Realtime Database is strictly unauthenticated and read-only.

---

## 📄 License

This project is licensed under the **Apache License 2.0**. See the [LICENSE](LICENSE) file for complete details.

---

<p align="center">
  <em>Dedicated to the glory of God and the blessing of worshippers worldwide.</em>
</p>