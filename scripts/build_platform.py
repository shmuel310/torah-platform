#!/usr/bin/env python3
"""
Phase 1 ETL Pipeline: Unified Torah Study Platform
Extracts 54 Parashot from torah-commentary, merges CUV Torah + 613 Mitzvot + Narratives
from torah-explorer, and outputs lazy-loaded JSON shards + relational cross-index + search index.
"""

import os
import re
import json
import shutil
import zipfile
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
WORK = Path("/working_dir/c_dc01f940b9a4330d")
COMM_ZIP = WORK / "user_uploaded_files/ttl=63d/user_uploaded/torah-commentary"
EXPL_ZIP = WORK / "user_uploaded_files/ttl=63d/user_uploaded/torah-explorer"

BOOK_MAP = {
    "Gen": {"code": "GEN", "cuv": "gn", "en": "Genesis", "zh": "創世記", "aliases": ["gen", "genesis"]},
    "Exo": {"code": "EXO", "cuv": "ex", "en": "Exodus", "zh": "出埃及記", "aliases": ["exo", "exod", "exodus"]},
    "Lev": {"code": "LEV", "cuv": "lv", "en": "Leviticus", "zh": "利未記", "aliases": ["lev", "leviticus"]},
    "Num": {"code": "NUM", "cuv": "nm", "en": "Numbers", "zh": "民數記", "aliases": ["num", "numbers"]},
    "Deu": {"code": "DEU", "cuv": "dt", "en": "Deuteronomy", "zh": "申命記", "aliases": ["deu", "deut", "deuteronomy"]},
}

BOOK_BY_PARASHAH = (
    ["Gen"] * 12 + ["Exo"] * 11 + ["Lev"] * 10 + ["Num"] * 10 + ["Deu"] * 11
)


def clean_cuv(text: str) -> str:
    """Remove inter-CJK-character spacing typical of raw CUV exports while preserving punctuation."""
    if not text:
        return ""
    # Remove spaces between CJK characters and CJK punctuation
    cleaned = re.sub(r"(?<=[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])\s+(?=[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])", "", text.strip())
    return cleaned


def parse_js_const(js_text: str, var_name: str):
    """Extract a JS const array/object literal as Python data via node-like or JSON parsing."""
    m = re.search(rf"const\s+{var_name}\s*=\s*", js_text)
    if not m:
        raise ValueError(f"Could not find const {var_name}")
    body = js_text[m.end():].strip()
    if body.endswith(";"):
        body = body[:-1].strip()
    # Try direct JSON first
    try:
        return json.loads(body)
    except json.JSONDecodeError:
        # Use node to safely serialize JS literal to JSON
        import subprocess
        out = subprocess.check_output(
            ["node", "-e", f"{js_text}\nconsole.log(JSON.stringify({var_name}));"],
            text=True,
        )
        return json.loads(out)


def parse_range_start(meta_text: str):
    """Parse start chapter & verse from hebrew-meta like 'Genesis 1:1–2:3' or 'Num 1:1–54'."""
    m = re.search(r"(\d+):(\d+)", meta_text or "")
    if m:
        return int(m.group(1)), int(m.group(2))
    return 1, 1


def parse_ref_verses(book_code: str, ref_str: str):
    """Expand a ref string like '20:2', '12:1-20', '20:2-3, 5', '1:1-2:3' into list of BOOK:CH:VS keys (capped sensibly)."""
    if not ref_str:
        return []
    keys = []
    # Normalize dashes
    s = ref_str.replace("–", "-").replace("—", "-")
    # Strip leading book name if present
    s = re.sub(r"^[A-Za-z\s\.]+(?=\d)", "", s).strip()
    cur_ch = None
    for part in re.split(r"[;,]", s):
        part = part.strip()
        if not part:
            continue
        # Range across chapters: ch1:v1-ch2:v2
        m_cross = re.match(r"^(\d+):(\d+)\s*-\s*(\d+):(\d+)$", part)
        if m_cross:
            c1, v1, c2, v2 = map(int, m_cross.groups())
            cur_ch = c1
            keys.append(f"{book_code}:{c1}:{v1}")
            # Add up to 12 verses from c1 for indexing
            for v in range(v1 + 1, min(v1 + 15, 70)):
                keys.append(f"{book_code}:{c1}:{v}")
            keys.append(f"{book_code}:{c2}:{v2}")
            cur_ch = c2
            continue
        # Same chapter range: ch:v1-v2
        m_same = re.match(r"^(\d+):(\d+)\s*-\s*(\d+)$", part)
        if m_same:
            c1, v1, v2 = map(int, m_same.groups())
            cur_ch = c1
            for v in range(v1, min(v2 + 1, v1 + 80)):
                keys.append(f"{book_code}:{c1}:{v}")
            continue
        # Single verse: ch:v
        m_one = re.match(r"^(\d+):(\d+)$", part)
        if m_one:
            c1, v1 = map(int, m_one.groups())
            cur_ch = c1
            keys.append(f"{book_code}:{c1}:{v1}")
            continue
        # Bare verse or verse range using cur_ch
        if cur_ch is not None:
            m_bv = re.match(r"^(\d+)(?:\s*-\s*(\d+))?$", part)
            if m_bv:
                v1 = int(m_bv.group(1))
                v2 = int(m_bv.group(2)) if m_bv.group(2) else v1
                for v in range(v1, min(v2 + 1, v1 + 60)):
                    keys.append(f"{book_code}:{cur_ch}:{v}")
    return keys


def extract_commentary_parashah(html_text: str, pid: int, slug: str, book_key: str, cuv_book: list):
    """Extract normalized JSON for a single Parashah HTML file."""
    soup = BeautifulSoup(html_text, "html.parser")
    book_code = BOOK_MAP[book_key]["code"]

    # Hero metadata
    h1 = soup.find("h1")
    title_en = h1.get_text(" ", strip=True) if h1 else f"Parashah {pid}"
    he_title_el = soup.find(class_=re.compile(r"hero-he|he-title|parashah-he"))
    title_he = he_title_el.get_text(" ", strip=True) if he_title_el else ""

    # Hero deck / lead paragraph
    lead_el = soup.find(class_=re.compile(r"hero-lead|hero-sub|lead|deck"))
    hero_summary = lead_el.get_text(" ", strip=True) if lead_el else ""

    # Intro section (before #p1)
    intro_html = ""
    intro_split = soup.find("div", class_="intro-split")
    if intro_split:
        intro_html = str(intro_split)

    # Parts (#p1, #p2, ...)
    parts = []
    verse_keys_in_parashah = []
    hw_count = 0
    cuv_matched = 0

    for sec in soup.find_all("section", class_="sec"):
        sid = sec.get("id", "")
        if not re.match(r"^p\d+$", sid):
            continue
        h2 = sec.find("h2")
        part_title = h2.get_text(" ", strip=True) if h2 else sid.upper()

        hb = sec.find("div", class_="hebrew-block")
        meta_el = hb.find("p", class_="hebrew-meta") if hb else None
        meta_text = meta_el.get_text(" ", strip=True) if meta_el else ""
        ref_match = re.search(r"·\s*(.+)$", meta_text)
        part_ref = ref_match.group(1).strip() if ref_match else ""

        cur_ch, expected_first_v = parse_range_start(part_ref or meta_text)
        prev_v = 0

        verses = []
        if hb:
            for row in hb.find_all("div", class_="il-row"):
                p_he = row.find("p", class_="il-he")
                p_en = row.find("p", class_="il-en")
                p_note = row.find("p", class_="il-note")

                vnum_el = p_he.find("span", class_="vnum") if p_he else None
                vnum_str = vnum_el.get_text(strip=True) if vnum_el else ""
                # Handle chapter:verse format if present (e.g. "2:1")
                if ":" in vnum_str:
                    c_s, v_s = vnum_str.split(":", 1)
                    cur_ch = int(re.sub(r"\D", "", c_s) or cur_ch)
                    v_int = int(re.sub(r"\D", "", v_s) or 1)
                else:
                    v_int = int(re.sub(r"\D", "", vnum_str) or (prev_v + 1))
                    if prev_v > 0 and v_int < prev_v and v_int <= 2:
                        cur_ch += 1
                prev_v = v_int

                vkey = f"{book_code}:{cur_ch}:{v_int}"
                verse_keys_in_parashah.append(vkey)

                # Count .hw tokens
                if p_he:
                    hw_count += len(p_he.find_all("span", class_="hw"))
                    # Remove vnum from heHtml so renderer can place badge cleanly
                    if vnum_el:
                        vnum_el.extract()
                    he_inner = p_he.decode_contents().strip()
                else:
                    he_inner = ""

                jps_text = p_en.get_text(" ", strip=True) if p_en else ""
                # Strip leading verse number from JPS if duplicated
                jps_text = re.sub(rf"^{v_int}\s+", "", jps_text)
                note_text = p_note.get_text(" ", strip=True) if p_note else ""

                # Lookup CUV
                cuv_text = ""
                if cuv_book and 1 <= cur_ch <= len(cuv_book):
                    ch_arr = cuv_book[cur_ch - 1]
                    if 1 <= v_int <= len(ch_arr):
                        cuv_text = clean_cuv(ch_arr[v_int - 1])
                        cuv_matched += 1

                verses.append({
                    "key": vkey,
                    "ch": cur_ch,
                    "vs": v_int,
                    "heHtml": he_inner,
                    "jps": jps_text,
                    "cuv": cuv_text,
                    "note": note_text,
                })

        # Extract commentary exposition & marginalia (normalized across split vs layout)
        comm_container = sec.find("div", class_="commentary-layout") or sec.find("div", class_="commentary-split")
        exposition = []
        marginalia_html = ""
        if comm_container:
            main_div = comm_container.find("div", class_="commentary-main")
            if not main_div:
                # In Gen-Lev (.commentary-split), first non-aside div child is main exposition
                for ch_el in comm_container.find_all(recursive=False):
                    if ch_el.name == "div":
                        main_div = ch_el
                        break
            if main_div:
                cur_block = None
                for el in main_div.find_all(recursive=False):
                    if el.name == "h3":
                        vref_el = el.find("span", class_="vref")
                        vref_txt = vref_el.get_text(strip=True) if vref_el else ""
                        if vref_el:
                            vref_el.extract()
                        heading_txt = el.get_text(" ", strip=True)
                        cur_block = {
                            "vref": vref_txt,
                            "verseKeys": parse_ref_verses(book_code, vref_txt),
                            "heading": heading_txt,
                            "html": "",
                        }
                        exposition.append(cur_block)
                    else:
                        if cur_block is None:
                            cur_block = {"vref": "", "verseKeys": [], "heading": "", "html": ""}
                            exposition.append(cur_block)
                        cur_block["html"] += str(el)

            aside = comm_container.find("aside", class_="marginalia")
            if aside:
                marginalia_html = aside.decode_contents().strip()

        parts.append({
            "id": sid,
            "title": part_title,
            "ref": part_ref,
            "verses": verses,
            "exposition": exposition,
            "marginaliaHtml": marginalia_html,
        })

    # Bibliography / Sources section
    bib_sec = soup.find("section", id="sources")
    bibliography_html = bib_sec.decode_contents().strip() if bib_sec else ""

    return {
        "id": pid,
        "slug": slug,
        "book": book_key,
        "bookCode": book_code,
        "title_en": title_en,
        "title_he": title_he,
        "heroSummary": hero_summary,
        "introHtml": intro_html,
        "parts": parts,
        "bibliographyHtml": bibliography_html,
        "stats": {
            "verses": len(verse_keys_in_parashah),
            "words": hw_count,
            "cuvMatched": cuv_matched,
        },
    }, verse_keys_in_parashah


def main():
    print("🚀 Running Unified Torah Platform ETL Pipeline...")
    (ROOT / "data/commentary").mkdir(parents=True, exist_ok=True)
    (ROOT / "js/views").mkdir(parents=True, exist_ok=True)
    (ROOT / "js/components").mkdir(parents=True, exist_ok=True)
    (ROOT / "css").mkdir(parents=True, exist_ok=True)

    # 1. Load Explorer data & copy original data/views for zero-regression compatibility
    with zipfile.ZipFile(EXPL_ZIP) as ze:
        eprefix = ze.namelist()[0]
        # Copy explorer data/*.js and js/views/*.js
        for name in ze.namelist():
            rel = name[len(eprefix):]
            if not rel or name.endswith("/"):
                continue
            if rel.startswith("data/") or rel.startswith("js/views/"):
                target = ROOT / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(ze.read(name))

        parashot_js = ze.read(eprefix + "data/parashot.js").decode("utf-8")
        commandments_js = ze.read(eprefix + "data/commandments.js").decode("utf-8")
        narratives_js = ze.read(eprefix + "data/narratives.js").decode("utf-8")
        categories_js = ze.read(eprefix + "data/categories.js").decode("utf-8")
        cuv_raw = json.loads(ze.read(eprefix + "scripts/raw/cuv_torah.json").decode("utf-8"))

    parashot = parse_js_const(parashot_js, "PARASHOT")
    commandments = parse_js_const(commandments_js, "COMMANDMENTS")
    narratives = parse_js_const(narratives_js, "NARRATIVES")
    categories = parse_js_const(categories_js, "MT_CATEGORIES")

    cuv_by_abbrev = {b["abbrev"]: b["chapters"] for b in cuv_raw}

    # 2. Extract Shabbat schedule from commentary/index.html
    shabbat_by_slug = {}
    he_by_slug = {}
    with zipfile.ZipFile(COMM_ZIP) as zc:
        cprefix = zc.namelist()[0]
        idx_html = zc.read(cprefix + "index.html").decode("utf-8")
        for m in re.finditer(r'\{date:\s*"([^"]+)",\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*ref:\s*"([^"]+)",\s*he:\s*"([^"]+)"\}', idx_html):
            dt, sl, nm, rf, he = m.groups()
            shabbat_by_slug[sl] = dt
            he_by_slug[sl] = he

        # 3. Extract all 54 Parashot HTML files
        html_entries = sorted(
            [n for n in zc.namelist() if re.match(r"^\d\d-[a-z-]+\.html$", n[len(cprefix):])]
        )
        assert len(html_entries) == 54, f"Expected 54 Parashot, got {len(html_entries)}"

        verse_to_parashah = {}
        parashah_meta = []
        search_items = []
        totals = {"verses": 0, "words": 0, "cuv": 0}

        for entry in html_entries:
            fname = entry[len(cprefix):]
            pid = int(fname[:2])
            slug = fname.replace(".html", "")
            book_key = BOOK_BY_PARASHAH[pid - 1]
            cuv_book = cuv_by_abbrev.get(BOOK_MAP[book_key]["cuv"], [])
            p_exp = parashot[pid - 1]

            html_text = zc.read(entry).decode("utf-8")
            pdata, vkeys = extract_commentary_parashah(html_text, pid, slug, book_key, cuv_book)

            pdata["name_en"] = p_exp["name"]
            pdata["name_zh"] = p_exp["name_zh"]
            pdata["name_he"] = he_by_slug.get(fname, pdata["title_he"])
            pdata["range"] = p_exp["range"]
            pdata["range_zh"] = p_exp["range_zh"]
            pdata["commandments"] = p_exp.get("commandments", [])
            pdata["shabbatDate"] = shabbat_by_slug.get(fname, "")

            # Save shard data/commentary/01.json .. 54.json
            shard_path = ROOT / "data/commentary" / f"{pid:02d}.json"
            shard_path.write_text(json.dumps(pdata, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

            for vk in vkeys:
                verse_to_parashah[vk] = pid

            totals["verses"] += pdata["stats"]["verses"]
            totals["words"] += pdata["stats"]["words"]
            totals["cuv"] += pdata["stats"]["cuvMatched"]

            parashah_meta.append({
                "id": pid,
                "slug": slug,
                "book": book_key,
                "name_en": p_exp["name"],
                "name_zh": p_exp["name_zh"],
                "name_he": pdata["name_he"],
                "range": p_exp["range"],
                "range_zh": p_exp["range_zh"],
                "shabbatDate": pdata["shabbatDate"],
                "verses": pdata["stats"]["verses"],
                "words": pdata["stats"]["words"],
                "mitzvahCount": len(p_exp.get("commandments", [])),
                "commandments": p_exp.get("commandments", []),
                "parts": [{"id": pt["id"], "title": pt["title"], "ref": pt["ref"]} for pt in pdata["parts"]],
            })

            search_items.append({
                "t": "parashah",
                "id": pid,
                "book": book_key,
                "en": f"Parashat {p_exp['name']} ({BOOK_MAP[book_key]['en']} {p_exp['range']})",
                "zh": f"{p_exp['name_zh']} ({p_exp['range_zh']})",
                "he": pdata["name_he"],
            })

    # 4. Build relational cross-index: verse ↔ mitzvot ↔ narratives ↔ parashot
    verse_to_cmds = {}
    cmd_to_parashah = {}

    for cmd in commandments:
        cid = cmd["id"]
        # Collect all verse keys from cmd.books and cmd.ref
        vkeys = []
        if cmd.get("books"):
            for bk, ref_val in cmd["books"].items():
                if ref_val and bk in BOOK_MAP:
                    vkeys.extend(parse_ref_verses(BOOK_MAP[bk]["code"], str(ref_val)))
        if not vkeys and cmd.get("ref"):
            bk = cmd.get("book")
            if bk in BOOK_MAP:
                vkeys.extend(parse_ref_verses(BOOK_MAP[bk]["code"], cmd["ref"]))

        # Deduplicate preserving order
        seen = set()
        uniq_vkeys = []
        for vk in vkeys:
            if vk not in seen:
                seen.add(vk)
                uniq_vkeys.append(vk)

        primary_pid = None
        primary_vk = uniq_vkeys[0] if uniq_vkeys else None
        for vk in uniq_vkeys:
            verse_to_cmds.setdefault(vk, []).append(cid)
            if primary_pid is None and vk in verse_to_parashah:
                primary_pid = verse_to_parashah[vk]
                primary_vk = vk

        # Fallback: lookup via parashot[].commandments
        if primary_pid is None:
            for pm in parashah_meta:
                if cid in pm["commandments"]:
                    primary_pid = pm["id"]
                    break

        cmd_to_parashah[str(cid)] = {
            "parashahId": primary_pid,
            "verseKey": primary_vk,
            "verseKeys": uniq_vkeys[:6],
        }

        search_items.append({
            "t": "cmd",
            "id": cid,
            "book": cmd.get("book", ""),
            "pol": cmd.get("polarity", "P"),
            "en": f"#{cid} {cmd.get('title_en', '')} ({cmd.get('ref', '')})",
            "zh": f"#{cid} {cmd.get('title_zh', '')} ({cmd.get('ref_zh', '')})",
            "pid": primary_pid,
            "vk": primary_vk,
        })

    verse_to_narratives = {}
    nar_to_parashah = {}
    for nar in narratives:
        nid = nar["id"]
        vkeys = []
        if nar.get("books"):
            for bk, ref_val in nar["books"].items():
                if ref_val and bk in BOOK_MAP:
                    vkeys.extend(parse_ref_verses(BOOK_MAP[bk]["code"], str(ref_val)))
        primary_pid = None
        primary_vk = vkeys[0] if vkeys else None
        for vk in vkeys:
            if vk in verse_to_parashah:
                verse_to_narratives.setdefault(vk, []).append(nid)
                if primary_pid is None:
                    primary_pid = verse_to_parashah[vk]
                    primary_vk = vk
        nar_to_parashah[nid] = {"parashahId": primary_pid, "verseKey": primary_vk}

        search_items.append({
            "t": "nar",
            "id": nid,
            "book": next((k for k, v in (nar.get("books") or {}).items() if v), ""),
            "en": f"{nar.get('title_en', '')}",
            "zh": f"{nar.get('title_zh', '')}",
            "pid": primary_pid,
            "vk": primary_vk,
        })

    cross_index = {
        "parashahMeta": parashah_meta,
        "verseToParashah": verse_to_parashah,
        "verseToCmds": verse_to_cmds,
        "verseToNarratives": verse_to_narratives,
        "cmdToParashah": cmd_to_parashah,
        "narToParashah": nar_to_parashah,
        "totals": {
            "parashot": 54,
            "verses": totals["verses"],
            "words": totals["words"],
            "cuvMatched": totals["cuv"],
            "commandments": len(commandments),
            "narratives": len(narratives),
            "cmdsLinkedToParashah": sum(1 for v in cmd_to_parashah.values() if v["parashahId"]),
        },
    }

    (ROOT / "data/cross-index.json").write_text(
        json.dumps(cross_index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (ROOT / "data/search-index.json").write_text(
        json.dumps(search_items, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )

    print("✅ ETL Complete! Parity Audit:")
    print(json.dumps(cross_index["totals"], indent=2))
    # Print shard size stats
    shard_sizes = [p.stat().st_size for p in (ROOT / "data/commentary").glob("*.json")]
    print(f"📦 54 Commentary Shards: total={sum(shard_sizes)/1024/1024:.2f} MB, avg={sum(shard_sizes)/len(shard_sizes)/1024:.1f} KB, max={max(shard_sizes)/1024:.1f} KB")
    print(f"📦 cross-index.json: {(ROOT/'data/cross-index.json').stat().st_size/1024:.1f} KB")
    print(f"📦 search-index.json: {(ROOT/'data/search-index.json').stat().st_size/1024:.1f} KB")


if __name__ == "__main__":
    main()
