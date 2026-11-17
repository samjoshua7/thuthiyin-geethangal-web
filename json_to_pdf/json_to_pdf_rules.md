# JSON to PDF Conversion Rules (`json_to_pdf_rules.md`)

Permanent operating specifications and rendering standards for converting Firebase RTDB JSON export into the printable songbook PDF (`Thuthiyin_Geethangal.pdf`).

---

## 1. Directory Boundary and Containment Rule
- **Strict Isolation**: Everything related to this tool must remain strictly contained within `d:\Git\thuthiyin-geethangal-web\json_to_pdf\`.
- **Zero External Pollution**: Never write scripts, temporary files, downloaded fonts, or output PDFs outside this directory.
- **Repository Independence**: Do not alter web app source code or dependencies in the parent `thuthiyin-geethangal-web` project.

---

## 2. Input Data Parsing & Filtering Rules

1. **Source File**:
   - The primary input file is `thuthiyin-geethangal-2-default-rtdb-export_uKB4mz.json` or `thuthiyin-geethangal-2-default-rtdb-export.json`.
   - The script must automatically detect either filename in `json_to_pdf/`.
2. **Key Filtering**:
   - Parse only the `"songs"` root object.
   - Strictly ignore all other root nodes (e.g., `"sheets"`, `"alertmsg"`, `"dummy"`, `"lastUpdateTimestamp"`, `"maxMalNumber"`, `"maxTamNumber"`).
3. **Numeric Key Sorting**:
   - Keys are zero-padded string numbers (e.g., `"001"`, `"042"`, `"299"`, `"327"`, `"701"`, ..., `"720"`).
   - Songs must be sorted **numerically** (`key=lambda k: int(k) if k.isdigit() else k`), not purely lexicographically.
   - Total canonical song count: 346 songs.
4. **Stanza Sanitization & Whitespace Invariants (Critical)**:
   - In raw JSON exports, stanzas are separated by `\n\n` OR by `\n   \n` (newlines with spaces between them).
   - Splitting must use regex `re.split(r'\n[ \t]*\n+', norm_l)` to prevent merging stanzas into unbreakable monolithic blocks.
   - Any stanza consisting solely of whitespace must be discarded (`if not stripped.strip(): continue`) to prevent invisible stanzas from creating blank pages.
   - The outer boundaries of the lyrics string must be trimmed (`norm_l.strip()`).
5. **Field Extraction**:
   - `Song Number`: The key itself (e.g., `001`).
   - `Title`: Extracted from the `"T"` field.
   - `Lyrics`: Extracted from the `"L"` field.
   - Both `"T"` and `"L"` must be HTML-escaped during rendering to prevent markup injection.

---

## 3. Tamil Unicode Font & Rendering Rules (Critical)

1. **Complex Text Shaping Requirement**:
   - All song titles and lyrics are written in Tamil script.
   - Proper shaping for Tamil vowel signs (கொம்பு `ெ, ே, ை`, துணைக்கால் `ா`, புள்ளி `்`) and conjunct ligatures is non-negotiable. Broken glyphs or detached diacritics are unacceptable.
2. **Rendering Engine**:
   - Use an engine with native **HarfBuzz / Pango** text shaping:
     - **Chromium Headless** (`chrome.exe` / `msedge.exe`) with `--headless=new --print-to-pdf --no-pdf-header-footer` (recommended on Windows: zero C-library/GTK dependencies, 100% native HarfBuzz shaping).
     - **WeasyPrint** (HTML/CSS to PDF via Pango/Cairo) when available. To avoid IDE / Pyrefly `missing-import` errors when WeasyPrint is not installed in the Python environment, WeasyPrint must be loaded dynamically at runtime via `importlib.util.find_spec("weasyprint")`.
3. **Font Strategy**:
   - Self-contained fonts in `fonts/`:
     - `NotoSansTamil-Regular.ttf`
     - `NotoSansTamil-Bold.ttf`
   - Downloaded automatically from Google Fonts if missing.
   - Inlined via Base64 `@font-face` data URIs in HTML to guarantee that rendering engines can access the glyphs without local cross-origin restrictions.
   - Fallback fonts: `'Noto Sans Tamil', 'Nirmala UI', 'Latha', sans-serif`.

---

## 4. Layout, Pagination & Stanza Formatting Rules

1. **Page Setup**:
   - Target format: Standard A4 (`size: A4; margin: 18mm;`).
2. **Front Cover Page (Page 1)**:
   - Standalone A4 portrait cover.
   - Uses `app_logo_1.png` centered. (`app_logo_2.png` is not used on the cover).
   - Ministry details: "இயேசுவே இரட்சகர் ஊழியங்கள், பாளையங்கோட்டை".
   - Clickable "Open App" button linking to `https://thuthiyingeethangal.vercel.app/`.
   - Scannable brand-colored QR code (`app_qr.png`).
   - Configurable YouTube button linking to `https://www.youtube.com/@BroRSelvaraj` (hidden if URL not supplied).
   - Forced page break after (`page-break-after: always; break-after: page;`).
3. **Global Copyright Watermark (Every Page)**:
   - `app_logo_2.png` rendered at ~10% opacity (`opacity: 0.09`) in the deepest background layer (`position: fixed; z-index: -100; pointer-events: none;`).
   - Repeats automatically on every page to preserve work and copyright without impeding lyrics readability or text selection.
4. **Table of Contents / Index (பொருளடக்கம்) & Metadata Box**:
   - Spans Pages 2 through 5 directly following the Cover Page.
   - Contains a prominent callout card at the top displaying:
     - Version code (`lastUpdateTimestamp: 55`).
     - Song breakdown: 346 songs (Tamil: 1–327, Malayalam: 701–720).
     - Formatted `alertmsg` release notes bullet list.
   - Formatted in a clean 2-column layout (`column-count: 2; column-gap: 22pt;`).
   - Each entry contains: Song Number (tabular bold `#005E9B`), Song Title, Dot Leaders (`.......`), and exact Page Number.
   - Every entry is an interactive clickable hyperlink (`<a href="#song-{number}">`) jumping directly to the song in all standard PDF readers.
   - Compiled via a 2-pass process: Pass 1 discovers exact destination page numbers from Chromium's `/Dests` PDF mapping; Pass 2 renders the verified page numbers into the Table of Contents.
5. **New Page per Song**:
   - Each song must start on a brand-new page (`page-break-before: always;`).
   - Song 001 cleanly begins on Page 6 immediately following the Index.
3. **Song Header**:
   - Placed at the top of each song.
   - Format: `<Song Number>. <Title>` (e.g., `001. சேனையதிபன் நம் கர்த்தருக்கே`).
   - Fixed bold font size: `15pt`, bold weight, with bottom accent border.
4. **Lyrics Formatting**:
   - In the JSON data, lines and stanzas may be separated by literal `\n` and `\n\n`.
   - Convert `\n\n` into distinct stanza blocks (`<div class="stanza">`).
   - Convert `\n` within stanzas into real line breaks.
   - Preserve all leading spaces and indentation (crucial for chorus and numbered stanzas like `1.`, `2.`) using `white-space: pre-wrap;`.
5. **Fixed Typography**:
   - Lyrics font size: Fixed `12pt`.
   - Line height: `1.5`.
   - Text color: `#222222`.
6. **Smart Stanza Overflow Protection & Blank Page Prevention**:
   - Each stanza must have `break-inside: avoid; page-break-inside: avoid;`.
   - Stanzas must never be split awkwardly across a page break.
   - If an entire song fits on one page, keep it on one page.
   - If a long song exceeds one page, it must flow cleanly onto the subsequent page between stanzas.
   - **Crucial Margin Rule**: The last stanza must suppress bottom margin (`.stanza:last-child { margin-bottom: 0 !important; }`). This prevents trailing margins on near-full pages from spilling over into an empty blank second page.

---

## 5. Execution and Maintenance

- **Primary Script**: `generate_pdf.py`
- **One-Click Runner**: `run.bat`
- **Output Artifacts**:
  - `Thuthiyin_Geethangal.html` (intermediate, inspectable HTML)
  - `Thuthiyin_Geethangal.pdf` (final print-ready PDF)
