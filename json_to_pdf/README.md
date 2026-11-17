# Thuthiyin Geethangal - JSON to PDF Songbook Converter

This folder contains a dedicated, self-contained pipeline to convert the Firebase Realtime Database JSON export into a print-ready Tamil songbook PDF (`Thuthiyin_Geethangal.pdf`).

---

## Folder Structure

```
d:\Git\thuthiyin-geethangal-web\json_to_pdf\
├── thuthiyin-geethangal-2-default-rtdb-export.json   <- Input Firebase RTDB JSON export
├── generate_pdf.py                                  <- Main Python generation script
├── run.bat                                          <- Double-clickable Windows runner
├── json_to_pdf_rules.md                             <- Permanent rules and specifications
├── README.md                                        <- Instructions for users and future agents
├── fonts/                                           <- Auto-downloaded Noto Sans Tamil fonts
│   ├── NotoSansTamil-Regular.ttf
│   └── NotoSansTamil-Bold.ttf
├── Thuthiyin_Geethangal.html                        <- Standalone generated HTML
└── Thuthiyin_Geethangal.pdf                         <- Final formatted output PDF
```

---

## How to Run

### Method 1: Double-Click (Easiest)
Simply double-click `run.bat` inside this folder. A command window will open, generate the PDF, display the summary, and pause.

### Method 2: Command Line
Open a terminal in this folder and run:
```bash
python generate_pdf.py
```

---

## Requirements

1. **Python 3.8+** (with standard library only; no pip packages required).
2. **Google Chrome** or **Microsoft Edge** (already installed on Windows). Chrome / Edge headless provides native HarfBuzz complex text shaping for flawless Tamil script rendering (vowel signs, kombu, pulli, and ligatures).
3. Internet connection on the first run only (to download `NotoSansTamil-Regular.ttf` and `NotoSansTamil-Bold.ttf` from Google Fonts). Once downloaded into `fonts/`, it runs completely offline.

---

## Key Features

- **Professional A4 Portrait Front Cover (Page 1)**:
  - Features `app_logo_1.png` centered with blue `#005E9B` branding and liturgical framing.
  - Ministry title: "இயேசுவே இரட்சகர் ஊழியங்கள், பாளையங்கோட்டை".
  - Clickable "Open App" button linking to `https://thuthiyingeethangal.vercel.app/`.
  - Scannable brand-colored QR code (`app_qr.png`).
  - Clickable YouTube Channel button linking to `https://www.youtube.com/@BroRSelvaraj`.
- **Global Copyright Watermark (Every Page)**:
  - `app_logo_2.png` embedded at ~10% opacity in the background layer across all pages to preserve work and copyright.
- **Index Metadata Callout Box (Page 2)**:
  - Prominent card displaying Version `55`, song count breakdown, and formatted release notes from `alertmsg`.
- **Interactive Table of Contents (பொருளடக்கம்)**:
  - 2-column clean Index spanning pages 2 to 5 with dot leaders and exact page numbers for all 346 songs.
  - Interactive PDF hyperlinks: tap any song title or page number to jump directly to that song page!
  - Automated 2-pass compilation resolves 100% accurate page numbers via Chromium `/Dests` mapping.
- **Strict Containment**: Everything stays strictly inside `json_to_pdf/`. Nothing touches or modifies the rest of the web app repository.
- **Accurate Tamil Typography**: Embedding Noto Sans Tamil (Regular & Bold) with HarfBuzz rendering avoids broken or detached glyphs.
- **Smart Pagination**:
  - Each song starts on a new page (Song 001 begins on Page 6).
  - Stanzas are protected from breaking mid-verse across pages (`break-inside: avoid`).
  - Songs that exceed a page overflow naturally between stanzas.
  - Zero empty or blank pages across all 374 pages.
  - Fixed 15pt bold header and 12pt / 1.5 line height lyrics with preserved indentation for chorus and numbered stanzas.
