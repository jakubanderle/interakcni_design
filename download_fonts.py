import re
import requests

from pathlib import Path
from urllib.parse import urlparse, urljoin

ROOT = Path("formfactory/assets")
FONT_ROOT = ROOT / "fonts.bunny.net"

URL_PATTERN = re.compile(
    r'url\(\s*[\'"]?([^\'")]+)[\'"]?\s*\)'
)

session = requests.Session()

downloaded = set()

for css_file in FONT_ROOT.glob("css*"):
    content = css_file.read_text(encoding="utf-8")

    for raw_url in URL_PATTERN.findall(content):
        if raw_url.startswith(("data:", "blob:")):
            continue

        url = urljoin("https://fonts.bunny.net/css", raw_url)

        if url in downloaded:
            continue

        downloaded.add(url)

        parsed = urlparse(url)

        target = (
            ROOT
            / parsed.netloc
            / parsed.path.lstrip("/")
        )

        if target.exists():
            print(f"[SKIP] {target.name}")
            continue

        try:
            response = session.get(url, timeout=30)
            response.raise_for_status()

            target.parent.mkdir(
                parents=True,
                exist_ok=True
            )

            target.write_bytes(response.content)

            print(f"[OK] {target.name}")

        except requests.RequestException as e:
            print(f"[ERROR] {url}: {e}")