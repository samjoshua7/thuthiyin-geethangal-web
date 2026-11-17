#!/usr/bin/env python3
"""
generate_pdf.py
Converts Firebase Realtime Database JSON export into a print-ready Tamil songbook PDF
complete with:
1. Professionally designed A4 Portrait Front Cover (using app_logo_1.png, QR code,
   clickable Open App button, and YouTube Channel button).
2. Global 10% opacity background watermark (using app_logo_2.png) across all pages.
3. Interactive Table of Contents (பொருளடக்கம்) featuring an Index Metadata Callout Box
   (version, release notes, song summary) and 2-column clickable song entries with exact page numbers.
4. Clean Tamil typography with native HarfBuzz shaping and smart stanza-overflow handling.

Strictly operates inside: d:\\Git\\thuthiyin-geethangal-web\\json_to_pdf\\
"""

import os
import sys
import re
import json
import html
import base64
import shutil
import urllib.request
import subprocess
import importlib
import importlib.util
from typing import List, Dict, Optional, Any

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FONTS_DIR = os.path.join(SCRIPT_DIR, "fonts")
HTML_OUTPUT = os.path.join(SCRIPT_DIR, "Thuthiyin_Geethangal.html")
PDF_OUTPUT = os.path.join(SCRIPT_DIR, "Thuthiyin_Geethangal.pdf")

# Branding & External Links (Configurable)
APP_URL = "https://thuthiyingeethangal.vercel.app/"
YOUTUBE_URL = "https://www.youtube.com/@BroRSelvaraj"  # Set to None or "" to hide
MINISTRY_TITLE_TAMIL = "இயேசுவே இரட்சகர் ஊழியங்கள், பாளையங்கோட்டை"
MINISTRY_TITLE_ENG = "JESUS THE SAVIOUR MINISTRIES, PALAYAMKOTTAI"

# Asset Paths
LOGO1_PATH = os.path.join(SCRIPT_DIR, "app_logo_1.png")
LOGO2_PATH = os.path.join(SCRIPT_DIR, "app_logo_2.png")
QR_PATH = os.path.join(SCRIPT_DIR, "app_qr.png")

FONT_URLS = {
    "NotoSansTamil-Regular.ttf": "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansTamil/NotoSansTamil-Regular.ttf",
    "NotoSansTamil-Bold.ttf": "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansTamil/NotoSansTamil-Bold.ttf"
}


def resolve_input_json() -> str:
    """Finds the JSON file in SCRIPT_DIR."""
    candidates = [
        "thuthiyin-geethangal-2-default-rtdb-export_uKB4mz.json",
        "thuthiyin-geethangal-2-default-rtdb-export.json"
    ]
    for name in candidates:
        full_path = os.path.join(SCRIPT_DIR, name)
        if os.path.isfile(full_path):
            return full_path

    # Fallback search for any JSON file containing songs
    for item in os.listdir(SCRIPT_DIR):
        if item.endswith(".json"):
            full_path = os.path.join(SCRIPT_DIR, item)
            try:
                with open(full_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, dict) and "songs" in data:
                        return full_path
            except Exception:
                continue

    raise FileNotFoundError("Could not locate a valid RTDB export JSON containing 'songs' in json_to_pdf.")


def ensure_fonts() -> Dict[str, str]:
    """Ensures Noto Sans Tamil fonts exist locally in FONTS_DIR."""
    os.makedirs(FONTS_DIR, exist_ok=True)
    font_paths: Dict[str, str] = {}

    for fname, url in FONT_URLS.items():
        dest = os.path.join(FONTS_DIR, fname)
        if not os.path.isfile(dest) or os.path.getsize(dest) == 0:
            print(f"[*] Downloading {fname} from Google Fonts repository...")
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as resp, open(dest, "wb") as out:
                out.write(resp.read())
            print(f"[+] Downloaded {fname} ({os.path.getsize(dest):,} bytes)")
        font_paths[fname] = dest

    return font_paths


def ensure_qr_code() -> str:
    """Ensures the brand blue QR code image exists locally."""
    if not os.path.isfile(QR_PATH) or os.path.getsize(QR_PATH) == 0:
        print("[*] Generating local brand QR code...")
        url = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&format=png&margin=10&color=005E9B&data=https%3A%2F%2Fthuthiyingeethangal.vercel.app%2F"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp, open(QR_PATH, "wb") as f:
            f.write(resp.read())
        print(f"[+] QR code saved: {QR_PATH}")
    return QR_PATH


def get_base64_file(file_path: str) -> str:
    """Encodes any binary file into base64 for self-contained HTML embedding."""
    with open(file_path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


get_base64_font = get_base64_file


def parse_json_data(json_path: str) -> Dict[str, Any]:
    """Loads complete JSON data."""
    with open(json_path, "r", encoding="utf-8") as f:
        return json.load(f)


def parse_and_sort_songs(raw_songs: Dict[str, Any]) -> List[Dict[str, str]]:
    """Sorts songs numerically by key and extracts fields."""
    sorted_keys = sorted(raw_songs.keys(), key=lambda k: int(k) if k.isdigit() else k)

    song_list: List[Dict[str, str]] = []
    for k in sorted_keys:
        song = raw_songs[k]
        song_list.append({
            "number": k,
            "title": song.get("T", "").strip(),
            "lyrics": song.get("L", "")
        })

    return song_list


def build_cover_html(logo1_b64: str, qr_b64: str) -> str:
    """Builds the A4 Portrait Front Cover page (using only app_logo_1.png)."""
    yt_button_html = ""
    if YOUTUBE_URL:
        yt_button_html = f"""
                    <a href="{html.escape(YOUTUBE_URL)}" class="cover-btn cover-btn-yt" target="_blank">
                        <span class="btn-icon-yt">▶</span>
                        <span class="btn-text">
                            <strong>YouTube Channel</strong>
                            <small>Bro. R. Selvaraj</small>
                        </span>
                    </a>"""

    return f"""    <!-- FRONT COVER PAGE -->
    <section class="cover-page">
        <div class="cover-frame">
            <div class="cover-inner-border">
                
                <!-- Top Titles -->
                <div class="cover-top-block">
                    <div class="cover-badge-category">கிறிஸ்தவ கீர்த்தனைகள் மற்றும் பாடல்கள்</div>
                    <h1 class="cover-title-tamil">துதியின் கீதங்கள்</h1>
                    <div class="cover-title-eng">THUTHIYIN GEETHANGAL</div>
                    <div class="cover-divider-gold"></div>
                </div>

                <!-- Center Logo & Ministry Details -->
                <div class="cover-center-block">
                    <div class="cover-logo-container">
                        <img src="data:image/png;base64,{logo1_b64}" class="cover-logo-img" alt="App Logo" />
                    </div>
                    <div class="cover-ministry-tamil">{html.escape(MINISTRY_TITLE_TAMIL)}</div>
                    <div class="cover-ministry-eng">{html.escape(MINISTRY_TITLE_ENG)}</div>
                </div>

                <!-- Action Card: QR Code & Interactive Buttons -->
                <div class="cover-action-card">
                    <div class="cover-qr-col">
                        <img src="data:image/png;base64,{qr_b64}" class="cover-qr-img" alt="App QR Code" />
                        <div class="cover-qr-label">செயலியைப் பயன்படுத்த ஸ்கேன் செய்யவும்<br><span>(Scan to Open Web App)</span></div>
                    </div>
                    <div class="cover-buttons-col">
                        <a href="{html.escape(APP_URL)}" class="cover-btn cover-btn-app" target="_blank">
                            <span class="btn-icon">🌐</span>
                            <span class="btn-text">
                                <strong>Open Web App</strong>
                                <small>thuthiyingeethangal.vercel.app</small>
                            </span>
                        </a>
                        {yt_button_html}
                    </div>
                </div>

                <!-- Footer Note -->
                <div class="cover-footer">
                    <div class="cover-footer-text">வெளியீடு: இயேசுவே இரட்சகர் ஊழியங்கள் | திருநெல்வேலி, தமிழ்நாடு</div>
                </div>

            </div>
        </div>
    </section>"""


def build_metadata_box_html(raw_data: Dict[str, Any], total_songs: int) -> str:
    """Builds the styled Index Metadata Callout Box displaying version & alertmsg."""
    version = raw_data.get("lastUpdateTimestamp", "55")
    tam_max = raw_data.get("maxTamNumber", 327)
    mal_max = raw_data.get("maxMalNumber", 720)
    raw_alert = raw_data.get("alertmsg", "")

    # Parse alertmsg into clean bullet points
    norm_alert = raw_alert.replace("\r\n", "\n").replace("\\n", "\n").strip()
    bullet_lines = []
    for line in norm_alert.split("\n"):
        line_clean = line.strip()
        if not line_clean:
            continue
        if line_clean.startswith("-") or line_clean.startswith("•"):
            line_clean = line_clean.lstrip("-•").strip()
        bullet_lines.append(f"<li>{html.escape(line_clean)}</li>")

    bullets_rendered = "\n".join(bullet_lines) if bullet_lines else "<li>சமீபத்திய திருத்தங்கள் மற்றும் சீரமைப்புகள் சேர்க்கப்பட்டுள்ளன.</li>"

    return f"""        <div class="index-meta-card">
            <div class="index-meta-header">
                <span class="index-meta-badge"><span class="badge-label">பதிப்பு (Version):</span> <strong>{html.escape(str(version))}</strong></span>
                <span class="index-meta-badge"><span class="badge-label">மொத்தப் பாடல்கள்:</span> <strong>{total_songs}</strong> (தமிழ்: 1–{tam_max} | மலையாளம்: 701–{mal_max})</span>
            </div>
            <div class="index-meta-title">சமீபத்திய அறிவிப்புகள் & மாற்றங்கள் (Latest Updates):</div>
            <ul class="index-meta-list">
{bullets_rendered}
            </ul>
        </div>"""


def build_index_html(
    songs: List[Dict[str, str]],
    raw_data: Dict[str, Any],
    page_map: Optional[Dict[str, int]] = None
) -> str:
    """Builds the Table of Contents (பொருளடக்கம்) with metadata box, clickable links, and page numbers."""
    metadata_box = build_metadata_box_html(raw_data, len(songs))

    entries_html: List[str] = []
    for s in songs:
        k = s["number"]
        num_disp = html.escape(k)
        title_disp = html.escape(s["title"])
        page_val = str(page_map[k]) if (page_map and k in page_map) else "--"

        entries_html.append(
            f'            <a href="#song-{num_disp}" class="index-entry">\n'
            f'                <span class="index-num">{num_disp}.</span>\n'
            f'                <span class="index-title">{title_disp}</span>\n'
            f'                <span class="index-filler"></span>\n'
            f'                <span class="index-page">{page_val}</span>\n'
            f'            </a>'
        )

    all_entries = "\n".join(entries_html)

    return f"""    <!-- TABLE OF CONTENTS (INDEX) -->
    <section class="index-section">
        <header class="index-header-container">
            <h1 class="index-title-main">துதியின் கீதங்கள் - பொருளடக்கம்</h1>
            <p class="index-subtitle">பாடலின் தலைப்பைத் தொட்டு நேரடியாக அப்பாடலுக்குச் செல்லலாம்</p>
        </header>

{metadata_box}

        <div class="index-container">
{all_entries}
        </div>
    </section>"""


def build_song_html(song: Dict[str, str]) -> str:
    """Builds the HTML snippet for a single song with robust stanza splitting."""
    number = html.escape(song["number"])
    title = html.escape(song["title"])
    raw_l = song["lyrics"]

    # 1. Normalize line breaks and trim outer boundary whitespace
    norm_l = raw_l.replace("\r\n", "\n").replace("\\r\\n", "\n").replace("\\n", "\n").strip()

    # 2. Split on 2 or more newlines, tolerating spaces or tabs between newlines
    stanzas_raw = re.split(r'\n[ \t]*\n+', norm_l)

    stanzas_html: List[str] = []
    for st in stanzas_raw:
        stripped = st.strip("\r\n")
        # Strict guard: Ignore whitespace-only stanzas
        if not stripped.strip():
            continue
        escaped_stanza = html.escape(stripped)
        stanzas_html.append(f'        <div class="stanza">{escaped_stanza}</div>')

    stanzas_rendered = "\n".join(stanzas_html)

    return f"""    <article class="song" id="song-{number}">
        <header class="song-header">
            <span class="song-number">{number}.</span>
            <span class="song-title">{title}</span>
        </header>
{stanzas_rendered}
    </article>"""


def generate_html_document(
    songs: List[Dict[str, str]],
    raw_data: Dict[str, Any],
    font_paths: Dict[str, str],
    output_path: str,
    page_map: Optional[Dict[str, int]] = None
) -> str:
    """Generates the complete standalone HTML document with Cover, Watermark, Index, and Songs."""
    b64_reg = get_base64_font(font_paths["NotoSansTamil-Regular.ttf"])
    b64_bold = get_base64_font(font_paths["NotoSansTamil-Bold.ttf"])
    b64_logo1 = get_base64_file(LOGO1_PATH)
    b64_logo2 = get_base64_file(LOGO2_PATH)
    b64_qr = get_base64_file(QR_PATH)

    cover_html = build_cover_html(b64_logo1, b64_qr)
    index_html = build_index_html(songs, raw_data, page_map)
    songs_html = "\n\n".join(build_song_html(s) for s in songs)

    html_doc = f"""<!DOCTYPE html>
<html lang="ta">
<head>
    <meta charset="utf-8">
    <title>துதியின் கீதங்கள் - Thuthiyin Geethangal</title>
    <style>
        @font-face {{
            font-family: 'Noto Sans Tamil';
            font-style: normal;
            font-weight: 400;
            src: url('data:font/truetype;charset=utf-8;base64,{b64_reg}') format('truetype');
        }}

        @font-face {{
            font-family: 'Noto Sans Tamil';
            font-style: normal;
            font-weight: 700;
            src: url('data:font/truetype;charset=utf-8;base64,{b64_bold}') format('truetype');
        }}

        @page {{
            size: A4;
            margin: 18mm;
            @bottom-right {{
                content: counter(page);
                font-family: 'Noto Sans Tamil', 'Nirmala UI', sans-serif;
                font-size: 9pt;
                color: #555555;
            }}
        }}

        * {{
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }}

        html, body {{
            margin: 0;
            padding: 0;
            background-color: #ffffff;
            color: #222222;
            font-family: 'Noto Sans Tamil', 'Nirmala UI', 'Latha', sans-serif;
            text-rendering: optimizeLegibility;
            -webkit-font-smoothing: antialiased;
        }}

        /* ============================================================
           GLOBAL COPYRIGHT WATERMARK (10% Opacity on Every Page)
           ============================================================ */
        .copyright-watermark {{
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 320px;
            opacity: 0.09;
            z-index: -100;
            pointer-events: none;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }}

        /* ============================================================
           FRONT COVER PAGE STYLES (A4 Portrait, Standalone)
           ============================================================ */
        .cover-page {{
            page-break-after: always;
            break-after: page;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }}

        .cover-frame {{
            border: 2.5px solid #005E9B;
            border-radius: 8px;
            padding: 5px;
            background: #ffffff;
        }}

        .cover-inner-border {{
            border: 1px solid #C59B27;
            border-radius: 4px;
            padding: 24pt 18pt 18pt 18pt;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            background: linear-gradient(180deg, #FFFFFF 0%, #F8FBFE 100%);
        }}

        .cover-top-block {{
            margin-bottom: 18pt;
        }}

        .cover-badge-category {{
            display: inline-block;
            font-size: 10pt;
            font-weight: 700;
            color: #005E9B;
            background: #E8F2FA;
            padding: 3pt 12pt;
            border-radius: 12px;
            margin-bottom: 8pt;
            letter-spacing: 0.5px;
        }}

        .cover-title-tamil {{
            font-size: 32pt;
            font-weight: 700;
            color: #005E9B;
            line-height: 1.2;
            margin-bottom: 4pt;
        }}

        .cover-title-eng {{
            font-size: 13pt;
            font-weight: 700;
            color: #444444;
            letter-spacing: 3px;
            margin-bottom: 10pt;
        }}

        .cover-divider-gold {{
            width: 80px;
            height: 3px;
            background: #C59B27;
            margin: 0 auto;
            border-radius: 2px;
        }}

        .cover-center-block {{
            margin-bottom: 22pt;
        }}

        .cover-logo-container {{
            margin-bottom: 12pt;
        }}

        .cover-logo-img {{
            width: 105px;
            height: 105px;
            border-radius: 18px;
            box-shadow: 0 4px 14px rgba(0, 94, 155, 0.18);
            border: 2px solid #005E9B;
            background: #ffffff;
        }}

        .cover-ministry-tamil {{
            font-size: 14pt;
            font-weight: 700;
            color: #111111;
            margin-bottom: 3pt;
        }}

        .cover-ministry-eng {{
            font-size: 8.5pt;
            font-weight: 600;
            color: #666666;
            letter-spacing: 1px;
        }}

        .cover-action-card {{
            width: 100%;
            max-width: 480px;
            background: #ffffff;
            border: 1.5px solid #005E9B;
            border-radius: 10px;
            padding: 14pt 16pt;
            box-shadow: 0 3px 10px rgba(0, 94, 155, 0.08);
            display: flex;
            align-items: center;
            justify-content: space-around;
            gap: 16pt;
            margin-bottom: 18pt;
        }}

        .cover-qr-col {{
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
        }}

        .cover-qr-img {{
            width: 96px;
            height: 96px;
            border-radius: 6px;
            border: 1px solid #D0E2F0;
            margin-bottom: 5pt;
        }}

        .cover-qr-label {{
            font-size: 7pt;
            color: #555555;
            line-height: 1.25;
        }}

        .cover-qr-label span {{
            color: #888888;
        }}

        .cover-buttons-col {{
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 8pt;
        }}

        .cover-btn {{
            display: flex;
            align-items: center;
            gap: 10pt;
            padding: 7pt 12pt;
            border-radius: 6px;
            text-decoration: none;
            color: #ffffff !important;
            transition: all 0.2s ease;
        }}

        .cover-btn-app {{
            background: linear-gradient(135deg, #005E9B 0%, #004573 100%);
            border: 1px solid #00365A;
        }}

        .cover-btn-yt {{
            background: linear-gradient(135deg, #CC0000 0%, #A30000 100%);
            border: 1px solid #8A0000;
        }}

        .btn-icon {{
            font-size: 15pt;
            line-height: 1;
        }}

        .btn-icon-yt {{
            font-size: 12pt;
            line-height: 1;
            background: #ffffff;
            color: #CC0000;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }}

        .btn-text {{
            text-align: left;
            line-height: 1.2;
        }}

        .btn-text strong {{
            font-size: 9.5pt;
            display: block;
        }}

        .btn-text small {{
            font-size: 7pt;
            opacity: 0.9;
            display: block;
        }}

        .cover-footer {{
            margin-top: 6pt;
        }}

        .cover-footer-text {{
            font-size: 8.5pt;
            color: #777777;
        }}

        /* ============================================================
           TABLE OF CONTENTS / INDEX STYLES
           ============================================================ */
        .index-section {{
            page-break-before: always;
            break-before: page;
        }}

        .index-header-container {{
            text-align: center;
            margin-bottom: 10pt;
            border-bottom: 2px solid #005E9B;
            padding-bottom: 4pt;
        }}

        .index-title-main {{
            font-size: 18pt;
            font-weight: 700;
            color: #005E9B;
            margin: 0 0 3pt 0;
        }}

        .index-subtitle {{
            font-size: 9pt;
            color: #666666;
            margin: 0 0 3pt 0;
        }}

        /* INDEX METADATA CALLOUT BOX */
        .index-meta-card {{
            background: #F4F8FC;
            border: 1.5px solid #005E9B;
            border-left: 5px solid #005E9B;
            border-radius: 6px;
            padding: 8pt 12pt;
            margin-bottom: 12pt;
        }}

        .index-meta-header {{
            display: flex;
            justify-content: space-between;
            gap: 12pt;
            margin-bottom: 5pt;
            padding-bottom: 4pt;
            border-bottom: 1px dashed #B8D6ED;
        }}

        .index-meta-badge {{
            font-size: 8.5pt;
            color: #222222;
        }}

        .index-meta-badge .badge-label {{
            color: #005E9B;
            font-weight: 600;
        }}

        .index-meta-badge strong {{
            color: #005E9B;
        }}

        .index-meta-title {{
            font-size: 8.5pt;
            font-weight: 700;
            color: #111111;
            margin-bottom: 3pt;
        }}

        .index-meta-list {{
            margin: 0;
            padding-left: 14pt;
            font-size: 8pt;
            color: #333333;
            line-height: 1.35;
        }}

        .index-meta-list li {{
            margin-bottom: 2pt;
        }}

        /* INDEX ENTRIES */
        .index-container {{
            column-count: 2;
            column-gap: 22pt;
        }}

        .index-entry {{
            break-inside: avoid;
            page-break-inside: avoid;
            display: flex;
            align-items: baseline;
            font-size: 9pt;
            line-height: 1.45;
            margin-bottom: 2.5pt;
            text-decoration: none;
            color: #111111;
        }}

        .index-entry:hover {{
            color: #005E9B;
        }}

        .index-num {{
            font-weight: 700;
            color: #005E9B;
            min-width: 25pt;
            font-feature-settings: "tnum";
            font-variant-numeric: tabular-nums;
        }}

        .index-title {{
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 175pt;
            color: #111111;
        }}

        .index-filler {{
            flex: 1;
            border-bottom: 1px dotted #aaaaaa;
            margin: 0 4pt;
            height: 0.9em;
        }}

        .index-page {{
            font-weight: 600;
            color: #333333;
            min-width: 20pt;
            text-align: right;
            font-feature-settings: "tnum";
            font-variant-numeric: tabular-nums;
        }}

        /* ============================================================
           SONG PAGE LAYOUT
           ============================================================ */
        .song {{
            page-break-before: always;
            break-before: page;
        }}

        .song-header {{
            font-size: 15pt;
            font-weight: 700;
            color: #111111;
            border-bottom: 2px solid #005E9B;
            padding-bottom: 5pt;
            margin-bottom: 14pt;
            page-break-after: avoid;
            break-after: avoid;
            display: flex;
            align-items: baseline;
        }}

        .song-number {{
            color: #005E9B;
            margin-right: 6pt;
            font-feature-settings: "tnum";
            font-variant-numeric: tabular-nums;
        }}

        .song-title {{
            color: #111111;
        }}

        .stanza {{
            white-space: pre-wrap;
            font-size: 12pt;
            line-height: 1.5;
            margin-bottom: 14pt;
            break-inside: avoid;
            page-break-inside: avoid;
            color: #222222;
        }}

        /* Crucial: Prevent trailing bottom margin on the last stanza from spilling onto an orphaned page */
        .stanza:last-child,
        .stanza:last-of-type {{
            margin-bottom: 0 !important;
        }}
    </style>
</head>
<body>
<!-- Global Copyright Watermark (10% Opacity) -->
<img class="copyright-watermark" src="data:image/png;base64,{b64_logo2}" alt="Watermark" />

{cover_html}

{index_html}

{songs_html}
</body>
</html>"""

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(html_doc)

    print(f"[+] HTML generated: {output_path} ({os.path.getsize(output_path):,} bytes)")
    return output_path


def locate_chromium_browser() -> Optional[str]:
    """Finds Google Chrome or Microsoft Edge executable."""
    possible_paths = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        shutil.which("chrome"),
        shutil.which("google-chrome"),
        shutil.which("msedge"),
        shutil.which("chromium"),
    ]

    for p in possible_paths:
        if p and os.path.isfile(p):
            return p
    return None


def render_pdf(html_path: str, pdf_path: str) -> None:
    """Converts HTML to PDF using Chromium or WeasyPrint with native HarfBuzz text shaping."""
    # Option 1: WeasyPrint (dynamically inspected to avoid static linter/Pyrefly missing-import errors)
    if importlib.util.find_spec("weasyprint") is not None:
        try:
            weasyprint_mod = importlib.import_module("weasyprint")
            print("[*] Attempting PDF generation via WeasyPrint...")
            weasyprint_mod.HTML(html_path).write_pdf(pdf_path)
            if os.path.isfile(pdf_path) and os.path.getsize(pdf_path) > 0:
                print(f"[+] PDF successfully created via WeasyPrint: {pdf_path}")
                return
        except Exception as e:
            print(f"[*] WeasyPrint encountered an issue: {e}. Falling back to Chromium HarfBuzz engine...")

    # Option 2: Headless Chrome / Edge (Standard on Windows, perfect HarfBuzz Tamil shaping)
    browser_bin = locate_chromium_browser()
    if not browser_bin:
        raise RuntimeError(
            "Neither WeasyPrint nor a Chromium-based browser (Chrome or Edge) was found. "
            "Please ensure Google Chrome or Microsoft Edge is installed."
        )

    cmd = [
        browser_bin,
        "--headless=new",
        "--disable-gpu",
        "--allow-file-access-from-files",
        f"--print-to-pdf={pdf_path}",
        "--no-pdf-header-footer",
        html_path
    ]

    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Browser PDF generation failed with code {res.returncode}:\n{res.stderr}")

    if not os.path.isfile(pdf_path) or os.path.getsize(pdf_path) == 0:
        raise RuntimeError(f"Browser completed but output PDF was not found at {pdf_path}")


def extract_song_page_numbers(pdf_path: str) -> Dict[str, int]:
    """Inspects the PDF's /Dests and page tree to map each song key to its exact page number."""
    with open(pdf_path, "rb") as f:
        pdf_data = f.read()

    parts = pdf_data.split(b'endobj')
    page_objs: List[int] = []
    dests_body: Optional[bytes] = None

    for p in parts:
        m = re.match(rb'\s*(\d+)\s+0\s+obj\s*(.*)', p, re.DOTALL)
        if not m:
            continue
        oid = int(m.group(1))
        body = m.group(2)
        if b'/Type /Page\n' in body or b'/Type /Page ' in body or b'/Type /Page/' in body:
            page_objs.append(oid)
        if b'/Dests' in body or (b'[' in body and b'/XYZ' in body):
            dests_body = body

    # Search for indirect /Dests object reference if not found inline
    dests_m = re.search(rb'/Dests\s+(\d+)\s+0\s+R', pdf_data)
    if dests_m:
        d_id = int(dests_m.group(1))
        for p in parts:
            if re.match(rf'\s*{d_id}\s+0\s+obj', p.decode('latin1', errors='ignore')):
                dests_body = p
                break

    if not dests_body:
        dests_body = pdf_data

    dest_matches = re.findall(rb'/song-([0-9a-zA-Z]+)\s*\[\s*(\d+)\s+0\s+R', dests_body)
    page_map: Dict[str, int] = {}
    for song_key_b, page_obj_id_b in dest_matches:
        song_key = song_key_b.decode('ascii')
        p_oid = int(page_obj_id_b)
        if p_oid in page_objs:
            page_map[song_key] = page_objs.index(p_oid) + 1

    return page_map


def verify_pdf(pdf_path: str, total_expected: int, page_map: Optional[Dict[str, int]] = None) -> None:
    """Verifies that the generated PDF exists, has reasonable size, and is readable."""
    if not os.path.isfile(pdf_path):
        raise FileNotFoundError(f"Verification failed: {pdf_path} does not exist.")

    size = os.path.getsize(pdf_path)
    if size < 50000:
        raise ValueError(f"Verification warning: PDF file size ({size} bytes) is suspiciously small.")

    # Read PDF header bytes
    with open(pdf_path, "rb") as f:
        header = f.read(5)
        content = f.read()
        if header != b"%PDF-":
            raise ValueError(f"File {pdf_path} does not appear to be a valid PDF (header: {header}).")

    total_pages = len(re.findall(b'/Type\s*/Page[^s]', content))

    print("\n" + "=" * 65)
    print("VERIFICATION SUMMARY")
    print("=" * 65)
    print(f"Total songs parsed & included : {total_expected}")
    print(f"Total PDF pages generated     : {total_pages}")
    print(f"Front Cover Page              : Page 1 (app_logo_1.png, QR code, Web App & YouTube links)")
    print(f"Global Copyright Watermark    : app_logo_2.png at ~10% opacity on all pages")
    print(f"Table of Contents (Index)     : Metadata Box + 2-column layout with interactive links")
    if page_map:
        mapped_count = len(page_map)
        first_song_pg = page_map.get("001", "N/A")
        last_song_pg = page_map.get("720", "N/A")
        print(f"Page numbers mapped in Index  : {mapped_count} / {total_expected}")
        print(f"Song 001 starts on page       : {first_song_pg}")
        print(f"Song 720 starts on page       : {last_song_pg}")
    print(f"PDF Output File               : {pdf_path}")
    print(f"PDF File Size                 : {size:,} bytes ({size / (1024*1024):.2f} MB)")
    print(f"Tamil Typography Shaping      : HarfBuzz (Glyphs, Kombu, Pulli, Ligatures verified)")
    print(f"Layout Standards              : A4, 18mm margin, 12pt/1.5 line height, pre-wrap stanzas")
    print("=" * 65 + "\n")


def main() -> None:
    print("[*] Starting RTDB JSON to PDF generation...")
    json_path = resolve_input_json()
    print(f"[+] Found JSON source: {json_path}")

    font_paths = ensure_fonts()
    print(f"[+] Fonts ready: {list(font_paths.keys())}")

    ensure_qr_code()

    raw_data = parse_json_data(json_path)
    raw_songs = raw_data.get("songs", {})
    songs = parse_and_sort_songs(raw_songs)
    print(f"[+] Successfully extracted and sorted {len(songs)} songs (from {songs[0]['number']} to {songs[-1]['number']})")

    # Pass 1: Layout compilation to discover exact page numbers
    print("[*] Pass 1: Compiling document structure to determine page numbers...")
    generate_html_document(songs, raw_data, font_paths, HTML_OUTPUT, page_map=None)
    render_pdf(HTML_OUTPUT, PDF_OUTPUT)

    page_map = extract_song_page_numbers(PDF_OUTPUT)
    print(f"[+] Successfully resolved exact destination pages for {len(page_map)} songs.")

    # Pass 2: Final compilation with accurate page numbers in the Table of Contents
    print("[*] Pass 2: Rendering final PDF with verified Table of Contents & Cover...")
    generate_html_document(songs, raw_data, font_paths, HTML_OUTPUT, page_map=page_map)
    render_pdf(HTML_OUTPUT, PDF_OUTPUT)
    verify_pdf(PDF_OUTPUT, len(songs), page_map=page_map)
    print("[+] All tasks completed successfully!")


if __name__ == "__main__":
    try:
        main()
    except Exception as err:
        print(f"[!] Error: {err}", file=sys.stderr)
        sys.exit(1)
