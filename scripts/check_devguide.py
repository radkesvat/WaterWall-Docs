"""Check developer guide links after an English or bilingual Docusaurus build.

From WaterWall-Docs, run python3 scripts/check_devguide.py PATH_TO_WATERWALL.
The source checkout can be sparse. Only its Git index is read.
"""
import argparse
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urljoin, urlsplit


class Article(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = set()
        self.in_article = False
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article":
            self.in_article = True
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if self.in_article and tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])

    def handle_endtag(self, tag):
        if tag == "article":
            self.in_article = False


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("waterwall", type=Path)
parser.add_argument("--build", type=Path, default=Path("build"))
args = parser.parse_args()
files = subprocess.check_output(["git", "-C", args.waterwall, "ls-files", "-z"])
tracked = {Path(p.decode()) for p in files.split(b"\0") if p}
tracked.update({parent for path in tracked for parent in path.parents})

# Check literal paths, leaving patterns and illustrative file trees alone.
source = re.compile(r"`((?:ww|tunnels|tests|core|\.github)/[\w./ -]+)`"
                    r"|https://github\.com/radkesvat/WaterWall/(?:blob|tree)/main/([^#)\s]+)")
errors = []
guide = Path("docs/05-devguides")
pages = list(guide.rglob("*.mdx"))
article = lru_cache(maxsize=None)(Article)


def check_article(route):
    html = args.build / (route + ".html")
    if not html.is_file():
        errors.append(f"Missing built page {html}")
        return
    for href in article(html).links:
        url = urlsplit(urljoin("/WaterWall-Docs/" + route, href))
        if url.scheme or url.netloc:
            continue
        target = unquote(url.path.removeprefix("/WaterWall-Docs/")).rstrip("/")
        # Locale homepages are directory indexes. Docs use flat HTML files.
        dest = args.build / target / "index.html" if target in ("", "fa") else args.build / (target + ".html")
        if not dest.is_file() or (url.fragment and unquote(url.fragment) not in article(dest).ids):
            errors.append(f"{html} broken link {href}")


has_persian = (args.build / "fa/docs").is_dir()
for page in pages:
    for number, line in enumerate(page.read_text(encoding="utf-8").splitlines(), 1):
        for literal, url in source.findall(line):
            path = Path(literal or unquote(url))
            if path not in tracked:
                errors.append(f"{page}:{number} missing WaterWall path {path}")

    route = "docs/devguides/" + page.relative_to(guide).with_suffix("").as_posix()
    check_article(route)
    if has_persian:
        # A Persian page can link to an English section outside its locale router.
        check_article("fa/" + route)

if not pages:
    parser.error(f"No English guide pages found under {guide}")
if errors:
    raise SystemExit("\n".join(sorted(errors)))
locales = "English and Persian" if has_persian else "English"
print(f"Verified WaterWall source paths and {locales} links for {len(pages)} guide pages.")
