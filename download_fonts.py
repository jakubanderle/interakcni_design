import re
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit, urljoin

import requests

ROOT = Path('formfactory/assets')
PROVIDERS = {'fonts.bunny.net', 'fonts.googleapis.com'}
FONT_EXT = {'.woff', '.woff2', '.ttf', '.otf', '.eot'}
URL_PATTERN = re.compile(r'''url\(\s*(['"]?)(.*?)\1\s*\)''', re.I)


def asset_path(url):
    parsed = urlsplit(url)
    target = ROOT / parsed.netloc / parsed.path.lstrip('/')
    if parsed.query:
        target = target.with_name(f'{target.stem}_{sha256(parsed.query.encode()).hexdigest()[:12]}{target.suffix}')
    return target


def main():
    seen = set()
    with requests.Session() as session:
        for file in ROOT.rglob('*'):
            if not file.is_file():
                continue
            domain, path = file.relative_to(ROOT).as_posix().split('/', 1)
            provider_css = domain in PROVIDERS and file.name.startswith('css')
            if file.suffix.lower() != '.css' and not provider_css:
                continue
            path = re.sub(r'_[0-9a-f]{12}(?=\.|$)', '', path)
            if provider_css and path in ('css.css', 'css2.css'):
                path = path[:-4]
            origin = f'https://{domain}/{path}'
            for _, raw in URL_PATTERN.findall(file.read_text(encoding='utf-8', errors='replace')):
                url = urljoin(origin, raw.strip())
                parsed = urlsplit(url)
                if parsed.scheme not in ('http', 'https') or Path(parsed.path).suffix.lower() not in FONT_EXT or url in seen:
                    continue
                seen.add(url)
                target = asset_path(url)
                if target.is_file():
                    print(f'[SKIP] {target}')
                    continue
                try:
                    response = session.get(url, timeout=30)
                    response.raise_for_status()
                    if 'text/html' in response.headers.get('Content-Type', '').lower():
                        raise ValueError('Server returned HTML instead of a font')
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(response.content)
                    print(f'[OK] {target}')
                except (requests.RequestException, ValueError, OSError) as exc:
                    print(f'[ERROR] {url}: {exc}')


if __name__ == '__main__':
    main()
