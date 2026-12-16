"""Build Noël Studio using the Python standard library. No network requests."""

import argparse
import base64
import gzip
import html
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
INDEX = ROOT / "index.html"


def read(path):
    return path.read_text(encoding="utf-8")


def embedded(name):
    return base64.b64encode((SRC / "inline" / name).read_bytes()).decode("ascii")


def scripts(bundle, modules):
    # Each block shares a JS scope. The card writer copies only the core block.
    return "".join(read(SRC / bundle / (name + ".js")) for name in modules)


def render():
    bundles = json.loads(read(SRC / "bundles.json"))
    css = read(SRC / "styles.css")
    for font in ("Vibes", "Caveat"):
        css = css.replace("@@" + font + "@@", embedded(font + ".woff2"))

    media = {
        name: "data:image/webp;base64," + embedded(name + ".webp")
        for name in ("winter", "stickers")
    }
    notices = "".join(read(SRC / "notices.html").splitlines())
    notices = re.sub(
        r"@@([a-zA-Z0-9/.-]+\.txt)@@",
        lambda m: html.escape(read(ROOT / m.group(1))),
        notices,
    )
    blocks = {
        "CSS": css,
        "NOTICES": notices,
        "MEDIA": json.dumps(media, separators=(",", ":")),
        "MUXER": read(ROOT / "vendor" / "mp4-muxer.js"),
        "CORE": scripts("core", bundles["core"]),
        "EDITOR": scripts("editor", bundles["editor"]),
    }
    page = read(SRC / "index.html")
    for key, value in blocks.items():
        marker = "@@" + key + "@@"
        if page.count(marker) != 1:
            raise ValueError("Expected one placeholder for " + key)
        page = page.replace(marker, value)
    if re.search(r"@@[\w./-]+@@", page):
        raise ValueError("Unresolved template placeholder")
    return page.encode("utf-8")


def asset_names():
    # Explicit list keeps unrelated local files out of the release ZIP.
    names = ["noel.svg", "handModel.bin", "cutModel.bin", "vision.json"]
    names.extend("music-" + song + ".mp3" for song in ("cafe", "sleigh", "tides", "waltz", "window"))
    names.extend("type-" + face + ".woff2" for face in ("Butter", "Cang", "Happy", "Mang", "Marker", "Shan"))
    for kind in range(4):
        for palette in ("blush", "candy", "classic", "frost", "jade", "moon"):
            names.append(f"thumb-{kind}{palette}.webp")
    for group, count in (("bg", 3), ("cover", 4), ("kind", 4), ("song", 6)):
        names.extend(f"thumb-{group}{i}.webp" for i in range(count))
    return sorted(names)


def check_assets(names):
    for name in names:
        path = ASSETS / name
        if path.is_symlink() or not path.is_file() or path.stat().st_size == 0:
            raise ValueError("Missing or invalid asset: " + name)
    for model in ("handModel.bin", "cutModel.bin"):
        gzip.decompress((ASSETS / model).read_bytes())
    vision = json.loads(read(ASSETS / "vision.json"))
    for name in ("vision.js", "vision.mjs", "vision.wasm"):
        decoded = gzip.decompress(base64.b64decode(vision[name], validate=True))
        if name == "vision.wasm" and not decoded.startswith(b"\x00asm"):
            raise ValueError("Invalid vision.wasm")


def package(page, names):
    out = ROOT / "dist" / "noel-studio.zip"
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("index.html", page)
        for name in names:
            archive.write(ASSETS / name, "assets/" + name)
    print("Created", out.relative_to(ROOT))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the committed build without writing it")
    parser.add_argument("--zip", action="store_true", help="Package only the public website in dist/")
    args = parser.parse_args()
    page = render()
    files = asset_names()
    check_assets(files)
    if args.check:
        if not INDEX.exists() or page != INDEX.read_bytes():
            raise SystemExit("index.html is out of date. Run python scripts/build.py")
        print("Verified index.html and", len(files), "assets")
    else:
        INDEX.write_bytes(page)
        print("Built index.html")
    if args.zip:
        package(page, files)


if __name__ == "__main__":
    main()
