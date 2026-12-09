import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit
import requests

EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif', '.ico', '.css', '.js', '.mjs', '.woff', '.woff2', '.ttf', '.otf', '.eot'}


def download(url, root):
    u = urlsplit(url)
    target = root / 'assets' / u.netloc / u.path.lstrip('/')
    if u.query:
        target = target.with_name(f'{target.stem}_{sha256(u.query.encode()).hexdigest()[:12]}{target.suffix}')
    if not target.resolve().is_relative_to((root / 'assets').resolve()):
        return 'skipped', url
    if target.is_file():
        return 'existing', url
    try:
        with requests.get(url, timeout=(10, 40), headers={'User-Agent': 'Mozilla/5.0'}, stream=True) as response:
            response.raise_for_status()
            if 'text/html' in response.headers.get('Content-Type', '').lower():
                raise ValueError('Server returned HTML instead of an asset')
            target.parent.mkdir(parents=True, exist_ok=True)
            temp = target.with_name(target.name + '.part')
            try:
                with temp.open('wb') as f:
                    for chunk in response.iter_content(65536):
                        f.write(chunk)
                temp.replace(target)
            finally:
                temp.unlink(missing_ok=True)
        return 'downloaded', url
    except Exception as e:
        return 'error', f'{url}: {e}'


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--source', default='formfactory')
    p.add_argument('--report', default='offline/offline-report.json')
    p.add_argument('--workers', type=int, default=8)
    a = p.parse_args()
    root = Path(a.source).resolve()
    if not root.is_dir():
        p.error('Source directory does not exist')
    report = json.loads(Path(a.report).read_text(encoding='utf-8'))
    urls = set()
    for url in report['unresolved']:
        u = urlsplit(url)
        if u.scheme in ('http', 'https') and u.hostname in ('www.formfactory.cz', 'formfactory.cz', 'online.formfactory.cz', 'fonts.bunny.net', 'static.bs.efitness.com.pl') and Path(u.path).suffix.lower() in EXTENSIONS:
            urls.add(u._replace(fragment='').geturl())
    print(f'Found {len(urls)} asset URLs')
    from collections import Counter
    counts = Counter()
    with ThreadPoolExecutor(max_workers=a.workers) as pool:
        for status, detail in pool.map(lambda url: download(url, root), sorted(urls)):
            counts[status] += 1
            print(f'[{status.upper()}] {detail}')
    print(dict(counts))


if __name__ == '__main__':
    main()
