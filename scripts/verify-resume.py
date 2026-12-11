#!/usr/bin/env python3
"""Verify the generated CV with Python stdlib + local Poppler tools.

Usage: python3 scripts/verify-resume.py [resume.pdf] [--check-determinism]
No Python packages, network access, or browser are required.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def normalize(value):
    return re.sub(r"\s+", " ", value).strip()


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", nargs="?", type=Path, default=ROOT / "public/anabelle-handdoek-resume.pdf")
    parser.add_argument("--check-determinism", action="store_true")
    args = parser.parse_args()
    pdf = args.pdf.resolve()
    data = json.loads((ROOT / "src/data/cv.json").read_text())
    info = run("pdfinfo", str(pdf))
    require(re.search(r"^Pages:\s+2$", info, re.M), "CV must have exactly two pages")
    require(re.search(r"^Page size:\s+595\.28 x 841\.89 pts \(A4\)$", info, re.M), "CV must use A4")
    require("Encrypted:       no" in info, "CV must be unencrypted/selectable")
    raw_pages = run("pdftotext", "-layout", str(pdf), "-").split("\f")
    pages = [normalize(page) for page in raw_pages if page.strip()]
    require(len(pages) == 2, "Expected two nonempty selectable-text pages")
    require(all(len(page) > 1000 for page in pages), "Empty or nearly empty page")
    require(normalize(data["profile"]["summary"]) in pages[0], "Current JSON summary missing/stale")
    require("Web/Front-End Architecture & Agentic Engineering" in pages[0], "Headline missing")
    require(data["profile"]["name"] in pages[0], "Identity missing")
    require(data["profile"]["email"] in pages[0], "Email missing")
    require(data["profile"]["location"] in pages[0], "Professional location missing")

    by_id = {entry["id"]: entry for entry in data["experience"]}
    page_ids = [
        ["razorfish-architect", "razorfish-senior-experience", "razorfish-senior-frontend"],
        ["8manos", "la-gente-del-comun", "la-capsula"],
    ]
    for page_no, ids in enumerate(page_ids):
        previous = -1
        for entry_id in ids:
            entry = by_id[entry_id]
            position = pages[page_no].find(normalize(entry["role"]))
            require(position > previous, f"Role absent/out of reading order: {entry_id}")
            previous = position
            require(normalize(entry["period"]) in pages[page_no], f"Period absent: {entry_id}")
            for bullet in entry["bullets"]:
                require(normalize(bullet) in pages[page_no], f"Bullet absent/stale: {entry_id}: {bullet}")
    require(normalize(by_id["la-gente-del-comun"]["note"]) in pages[1], "Concurrent contract context missing")
    for skill in data["skills"]:
        require(normalize(f'{skill["label"]}: ' + " · ".join(skill["items"])) in pages[0], f"Skill row missing: {skill['label']}")
    require(normalize(" · ".join(data["profile"]["languages"])) in pages[0], "Languages missing")
    require(len(data["projects"]) == 3, "Expected three selected projects in shared JSON")
    for project in data["projects"]:
        for key in ["title", "description", "decision"]:
            require(normalize(project[key]) in pages[1], f"Project {key} missing: {project['title']}")
    for recognition in data["recognition"]:
        for key in ["title", "detail"]:
            require(normalize(recognition[key]) in pages[1], f"Recognition {key} missing")

    urls = set(re.findall(r"^\s*\d+\s+Annotation\s+(\S+)$", run("pdfinfo", "-url", str(pdf)), re.M))
    profile = data["profile"]
    expected_urls = {f'mailto:{profile["email"]}', profile["website"], profile["github"], profile["linkedin"]}
    expected_urls.update(project[key] for project in data["projects"] for key in ["href", "repo"])
    expected_urls.update(entry["href"] for entry in data["links"] if entry["label"] == "8manos portfolio")
    expected_urls.update(entry["href"] for entry in data["selectedWork"] if entry["title"] == "Cerosetenta")
    expected_urls.update(entry["source"] for entry in data["recognition"] if entry.get("source"))
    require(expected_urls <= urls, f"Missing link annotations: {sorted(expected_urls - urls)}")

    # Check actual glyph boxes, not estimated paragraph boxes with trailing spaces.
    bbox = ET.fromstring(run("pdftotext", "-bbox", str(pdf), "-"))
    words = [node for node in bbox.iter() if node.tag.rsplit("}", 1)[-1] == "word"]
    require(words, "No selectable words")
    for word in words:
        require(float(word.attrib["xMin"]) >= 41, f"Text outside left margin: {word.text}")
        require(float(word.attrib["xMax"]) <= 555, f"Text outside right margin: {word.text}")
        require(34 <= float(word.attrib["yMin"]) <= 823, f"Text outside page vertically: {word.text}")
        require(float(word.attrib["yMax"]) < 829, f"Text clipped at page bottom: {word.text}")

    # Poppler reports font sizes rounded to whole points. All substantive prose
    # must appear in the >=12pt stream; only metadata/section labels are smaller.
    xml = ET.fromstring(run("pdftohtml", "-xml", "-stdout", "-i", "-zoom", "1", str(pdf)))
    font_sizes = {node.attrib["id"]: float(node.attrib["size"]) for node in xml.iter("fontspec")}
    body = normalize(" ".join("".join(node.itertext()) for node in xml.iter("text") if font_sizes[node.attrib["font"]] >= 12))
    body_prose = [profile["summary"], by_id["la-gente-del-comun"]["note"]]
    body_prose.extend(bullet for entry in data["experience"] for bullet in entry["bullets"])
    body_prose.extend(project[key] for project in data["projects"] for key in ["description", "decision"])
    body_prose.extend(entry[key] for entry in data["recognition"] for key in ["title", "detail"])
    for prose in body_prose:
        require(normalize(prose) in body, f"Prose missing from >=12pt body stream: {prose}")

    deterministic = None
    if args.check_determinism:
        scratch = Path(os.environ.get("TMPDIR", str(Path.home() / ".hermes/cache/scratch")))
        scratch.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix="verify-resume-", dir=scratch) as temporary:
            rebuilt = Path(temporary) / "repeat.pdf"
            run("node", str(ROOT / "scripts/generate-resume.cjs"), "--output", str(rebuilt))
            deterministic = pdf.read_bytes() == rebuilt.read_bytes()
            require(deterministic, "PDF is stale or generation is not byte-for-byte deterministic")
    print(json.dumps({
        "pdf": str(pdf), "pages": len(pages), "format": "A4", "selectable_text": True,
        "characters_per_page": [len(page) for page in pages], "unique_link_targets": len(urls),
        "json_content_and_reading_order": "passed", "body_font_at_least_12pt": "passed",
        "text_bounds": "passed", "byte_identical_rebuild": deterministic,
        "sha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
    }, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (AssertionError, subprocess.CalledProcessError, FileNotFoundError, KeyError) as error:
        print(f"CV verification failed: {error}", file=sys.stderr)
        sys.exit(1)
