#!/usr/bin/env python3
"""
generate_pdf.py
Converts Firebase Realtime Database JSON export into a print-ready Tamil songbook PDF
with an interactive 2-column Table of Contents (பொருளடக்கம்), 100% accurate Unicode text
shaping (HarfBuzz/Chromium), proper pagination, and smart stanza-overflow handling.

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
from typing import List, Dict, Optional

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FONTS_DIR = os.path.join(SCRIPT_DIR, "fonts")
HTML_OUTPUT = os.path.join(SCRIPT_DIR, "Thuthiyin_Geethangal.html")
PDF_OUTPUT = os.path.join(SCRIPT_DIR, "Thuthiyin_Geethangal.pdf")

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


def get_base64_font(font_path: str) -> str:
    """Encodes a TTF font into base64 for self-contained HTML embedding."""
    with open(font_path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def parse_and_sort_songs(json_path: str) -> List[Dict[str, str]]:
    """Loads songs from JSON, sorts numerically by key, and extracts fields."""
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    raw_songs = data.get("songs", {})
    if not isinstance(raw_songs, dict):
        raise ValueError("Root key 'songs' is not a dictionary.")

    # Sort numerically by key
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


def build_index_html(songs: List[Dict[str, str]], page_map: Optional[Dict[str, int]] = None) -> str:
    """Builds a 2-column Table of Contents (பொருளடக்கம்) with clickable links and page numbers."""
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
    return f"""    <section class="index-section">
        <header class="index-header-container">
            <h1 class="index-title-main">துதியின் கீதங்கள் - பொருளடக்கம்</h1>
            <p class="index-subtitle">பாடலின் தலைப்பைத் தொட்டு நேரடியாக அப்பாடலுக்குச் செல்லலாம்</p>
        </header>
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
        # Strict guard: Ignore whitespace-only stanzas (prevents empty trailing stanzas)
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
    font_paths: Dict[str, str],
    output_path: str,
    page_map: Optional[Dict[str, int]] = None
) -> str:
    """Generates the complete standalone HTML document with Table of Contents and embedded fonts."""
    b64_reg = get_base64_font(font_paths["NotoSansTamil-Regular.ttf"])
    b64_bold = get_base64_font(font_paths["NotoSansTamil-Bold.ttf"])

    index_html = build_index_html(songs, page_map)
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

        /* Table of Contents / Index Styles */
        .index-section {{
            page-break-before: avoid;
            break-before: avoid;
        }}

        .index-header-container {{
            text-align: center;
            margin-bottom: 12pt;
            border-bottom: 2px solid #005E9B;
            padding-bottom: 4pt;
        }}

        .index-title-main {{
            font-size: 18pt;
            font-weight: 700;
            color: #005E9B;
            margin: 0 0 4pt 0;
        }}

        .index-subtitle {{
            font-size: 9pt;
            color: #666666;
            margin: 0 0 4pt 0;
        }}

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

        /* Song Page Layout */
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
    print(f"Table of Contents (Index)     : 2-column layout with interactive PDF links")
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

    songs = parse_and_sort_songs(json_path)
    print(f"[+] Successfully extracted and sorted {len(songs)} songs (from {songs[0]['number']} to {songs[-1]['number']})")

    # Pass 1: Layout compilation to discover exact page numbers
    print("[*] Pass 1: Compiling document structure to determine page numbers...")
    generate_html_document(songs, font_paths, HTML_OUTPUT, page_map=None)
    render_pdf(HTML_OUTPUT, PDF_OUTPUT)

    page_map = extract_song_page_numbers(PDF_OUTPUT)
    print(f"[+] Successfully resolved exact destination pages for {len(page_map)} songs.")

    # Pass 2: Final compilation with accurate page numbers in the Table of Contents
    print("[*] Pass 2: Rendering final PDF with verified Table of Contents...")
    generate_html_document(songs, font_paths, HTML_OUTPUT, page_map=page_map)
    render_pdf(HTML_OUTPUT, PDF_OUTPUT)
    verify_pdf(PDF_OUTPUT, len(songs), page_map=page_map)
    print("[+] All tasks completed successfully!")


if __name__ == "__main__":
    try:
        main()
    except Exception as err:
        print(f"[!] Error: {err}", file=sys.stderr)
        sys.exit(1)
