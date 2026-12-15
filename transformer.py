import argparse
import os
import re
import shutil
import subprocess
import hashlib
import json
import requests
from time import perf_counter
from pathlib import Path
from urllib.parse import urljoin, urlsplit, quote
from collections import Counter
from bs4 import BeautifulSoup

TRACKING = re.compile(r'googletagmanager|google-analytics|doubleclick|facebook\.net|hotjar|clarity\.ms|onesignal|activehosted|recaptcha|gstatic\.com/recaptcha|bat\.bing|loader\.form-factory\.u(?:l)?tima\.dev', re.I)
GTM_LOADER = re.compile(r'\(function\s+loadGtmOnce\s*\(\s*\)\s*\{.*?\}\s*\)\s*\(\s*\)\s*;', re.S)
ASSET_URL = re.compile(r'''https?://[^\s"'<>\\]+?\.(?:jpg|jpeg|png|webp|gif|svg|css|js|woff2?)(?:\?[^\s"'<>\\]*)?(?=[\s"'<>\\]|$)''', re.I)


# Navigation aliases for routes whose destination is already downloaded.
NAVIGATION_ALIASES = {
    ('online.formfactory.cz', '/zone'):
        ('online.formfactory.cz', '/Login/SystemLogin'),
    ('online.formfactory.cz', '/buy-membership'):
        ('www.formfactory.cz', '/clenstvi'),
}


def main():
    started = perf_counter()
    def log(message):
        print(f'[{perf_counter() - started:8.2f}s] {message}', flush=True)

    parser = argparse.ArgumentParser()
    parser.add_argument('--no-redirect-check', action='store_true')
    parser.add_argument('--refresh-redirects', action='store_true', help='Ignore existing redirect cache')
    parser.add_argument('source', nargs='?', default='formfactory')
    parser.add_argument('output', nargs='?', default='offline')
    args = parser.parse_args()
    src = Path(args.source).resolve()
    out = Path(args.output).resolve()
    if not src.is_dir() or out.exists() or src in out.parents:
        raise SystemExit('Source must exist; output must be a new directory outside source.')
    log('[COPY] Copying source files...')
    shutil.copytree(src, out, ignore=shutil.ignore_patterns(
        'www.youtube.com', 'www.youtube-nocookie.com',
        'www.googletagmanager.com', 'loader.form-factory.utima.dev',
        'loader.form-factory.ultima.dev'))
    log('[INDEX] Indexing fonts and pages...')
    missing = Counter()
    stats = Counter()
    aliases = {}
    for f in (f for domain in ('fonts.bunny.net', 'fonts.googleapis.com')
              for f in (out / 'assets' / domain).rglob('css*')):
        if f.is_file() and not f.suffix:
            target = f.with_name(f.name + '.css')
            if not target.exists():
                f.rename(target)
            aliases[f] = target

    pages = {}
    for page_file in sorted(out.glob('*/**/index.html')):
        parts = page_file.relative_to(out).parts
        if parts[0] == 'assets':
            continue
        path = '/' + '/'.join(parts[1:-1])
        pages[(parts[0].lower(), path.rstrip('/'))] = page_file
        metadata = page_file.with_name('page-url.txt')
        if metadata.is_file():
            effective = urlsplit(metadata.read_text(encoding='utf-8').strip())
            pages.setdefault((effective.netloc.lower(), effective.path.rstrip('/')), page_file)

    cache_file = src / 'redirects.json'
    redirects = json.loads(cache_file.read_text(encoding='utf-8')) if cache_file.exists() and not args.refresh_redirects else {}
    allowed = {host for host, _ in pages}
    session = requests.Session()
    attempted = set()

    def resolve_redirect(u):
        key = u._replace(query='', fragment='').geturl()
        if key in redirects:
            return redirects[key]
        if args.no_redirect_check or u.scheme not in ('http', 'https') or u.netloc.lower() not in allowed:
            return None
        if key in attempted:
            return None
        attempted.add(key)
        redirects[key] = None
        current = key
        try:
            for _ in range(8):
                log(f'[REDIRECT] {current}')
                stats['redirect_requests'] += 1
                with session.head(current, allow_redirects=False, timeout=5) as response:
                    location = response.headers.get('Location')
                    if response.status_code not in (301, 302, 303, 307, 308) or not location:
                        if response.status_code < 400:
                            redirects[key] = current
                        elif response.status_code not in (404, 410):
                            redirects.pop(key, None)
                        return redirects.get(key)
                    current = urljoin(current, location)
                    parsed = urlsplit(current)
                    if parsed.scheme not in ('http', 'https') or parsed.netloc.lower() not in allowed:
                        return None
                    if (parsed.netloc.lower(), parsed.path.rstrip('/')) in pages:
                        redirects[key] = current
                        return current
        except requests.RequestException:
            stats['redirect_check_errors'] += 1
            redirects.pop(key, None)  # Retry transient failures on a future run.
        return None

    def local(raw, origin, file, nav=False):
        if not raw or raw.startswith(('#', 'data:', 'blob:', 'mailto:', 'tel:', 'javascript:')):
            return raw
        u = urlsplit(urljoin(origin, raw))
        path = u.path.lstrip('/')
        target = None

        if nav and u.netloc.lower() == 'kosik.formfactory.cz':
            match = re.fullmatch(r'/koupit/(\d+)/(\d+)/?', u.path)

            if match:
                club_id, membership_id = match.groups()

                cart = out / 'kosik.formfactory.cz' / 'koupit' / 'index.html'

                if cart.is_file():
                    relative = quote(
                        os.path.relpath(cart, file.parent).replace(os.sep, '/'),
                        safe='/._-'
                    )

                    stats['checkout_links'] += 1

                    return (
                        f'{relative}?clubId={club_id}'
                        f'&membershipId={membership_id}'
                    )
        if nav:
            target = pages.get((u.netloc.lower(), u.path.rstrip('/')))
            if target is None:
                alias = NAVIGATION_ALIASES.get((u.netloc.lower(), u.path.rstrip('/')))
                if alias is not None:
                    target = pages.get(alias)
                    if target is not None:
                        stats['navigation_aliases'] += 1
            if target is None and u.netloc.lower() == 'formfactory.cz':
                target = pages.get(('www.formfactory.cz', u.path.rstrip('/')))
        if nav and target is None:
            redirected = resolve_redirect(u)
            if redirected:
                destination = urlsplit(redirected)
                target = pages.get((destination.netloc.lower(), destination.path.rstrip('/')))
                if target is not None:
                    stats['navigation_redirects'] += 1
        if target is None:
            t = out / 'assets' / u.netloc / path
            if u.query:
                t = t.with_name(t.stem + '_' + hashlib.sha256(u.query.encode()).hexdigest()[:12] + t.suffix)
            t = aliases.get(t, t)
            if t.is_file():
                target = t
            elif re.search(r'\.(jpg|jpeg|png|webp|gif)$', path, re.I):
                stem = re.sub(r'-\d+x\d+$', '', t.stem)
                candidates = [x for x in t.parent.glob(stem + '*' + t.suffix)
                              if x.is_file() and re.fullmatch(re.escape(stem) + r'(?:-\d+x\d+)?', x.stem)]
                if candidates:
                    target = max(candidates, key=lambda x: x.stat().st_size)
                    stats['image_fallback'] += 1
        if target is None:
            missing[u.geturl()] += 1
            return '#' if nav else raw
        return quote(os.path.relpath(target, file.parent).replace(os.sep, '/'), safe='/._-') + ('#' + u.fragment if u.fragment else '')

    def css(s, origin, file):
        s = re.sub(r'''url\(\s*(['"]?)(.*?)\1\s*\)''', lambda m: 'url("' + local(m[2], origin, file) + '")', s, flags=re.I)
        return re.sub(r'''(@import\s+)(['"])(.*?)\2''', lambda m: m[1] + '"' + local(m[3], origin, file) + '"', s, flags=re.I)

    log('[BUILD] Bundling mocks...')
    api = out / 'offline-api.js'
    mocks = Path(__file__).resolve().parent / 'mocks'
    npx = shutil.which('npx.cmd' if os.name == 'nt' else 'npx')
    if not npx:
        raise SystemExit('Node.js and npm are required to bundle mocks.')
    subprocess.run([npx, '--no-install', 'esbuild', str(mocks / 'offline-api.js'),
                    '--bundle', '--format=iife', '--platform=browser',
                    '--loader:.png=dataurl',
                    '--outfile=' + str(api)], check=True, cwd=mocks.parent)

    log('[JS] Removing tracking loaders...')
    for f in out.rglob('cookieconsent-config*.js'):
        content = f.read_text(encoding='utf-8', errors='replace')
        content, count = GTM_LOADER.subn('', content)
        if count:
            f.write_text(content, encoding='utf-8')
            stats['gtm_loaders_removed'] += count
        elif 'loadGtmOnce' in content:
            stats['gtm_loader_unmatched'] += 1

    log('[CSS] Processing stylesheets...')
    for f in out.rglob('*.css'):
        parts = f.relative_to(out).as_posix().split('/', 2)
        if len(parts) == 3 and parts[0] == 'assets':
            path = re.sub(r'_[0-9a-f]{12}(?=\.[^.]+$)', '', parts[2])
            if parts[1] in ('fonts.bunny.net', 'fonts.googleapis.com') and path in ('css.css', 'css2.css'):
                path = path[:-4]
            f.write_text(css(f.read_text(encoding='utf-8', errors='replace'), 'https://' + parts[1] + '/' + path, f), encoding='utf-8')
            stats['css'] += 1

    html_files = sorted(f for f in out.rglob('*.html')
                        if len(f.relative_to(out).parts) >= 2
                        and f.relative_to(out).parts[0] != 'assets')
    log(f'[HTML] Processing {len(html_files)} pages...')
    for i, f in enumerate(html_files, 1):
        log(f'[HTML {i}/{len(html_files)}] {f.relative_to(out)}')
        rel = f.relative_to(out).as_posix()
        parts = f.relative_to(out).parts
        if len(parts) < 2 or parts[0] == 'assets':
            continue
        metadata = f.with_name('page-url.txt')
        origin = ('https://' + rel.removesuffix('index.html'))
        if metadata.is_file():
            origin = metadata.read_text(encoding='utf-8').strip()
        soup = BeautifulSoup(f.read_text(encoding='utf-8', errors='replace'), 'html.parser')
        if not soup.head:
            continue
        base_tag = soup.find('base', href=True)
        if base_tag:
            origin = urljoin(origin, base_tag['href'])
        for tag in list(soup.find_all(True)):
            if tag.name is None:
                continue
            if tag.name == 'base' or (tag.name == 'meta' and str(tag.get('http-equiv', '')).lower() in ('content-security-policy', 'refresh')):
                tag.decompose()
                continue
            if tag.name == 'script' and tag.get('type') not in ('importmap', 'application/json', 'application/ld+json'):
                content = str(tag.string or '') if not tag.get('src') else ''
                if TRACKING.search(str(tag.get('src', ''))) or TRACKING.search(content):
                    tag.decompose()
                    stats['tracking_scripts_removed'] += 1
                    continue
            if tag.name == 'iframe' and any(TRACKING.search(str(tag.get(attr, ''))) for attr in ('src', 'data-original-src', 'data-src')):
                tag.decompose()
                stats['tracking_iframes_removed'] += 1
                continue
            if tag.name == 'script' and tag.get('type') == 'importmap' and tag.string:
                try:
                    mapping = json.loads(str(tag.string))
                    for entries in [mapping.get('imports', {}), *mapping.get('scopes', {}).values()]:
                        for key, value in entries.items():
                            if isinstance(value, str):
                                rewritten = local(value, origin, f)
                                if rewritten != value and not rewritten.startswith(('.', '/', 'http')):
                                    rewritten = './' + rewritten
                                entries[key] = rewritten
                    tag.string.replace_with(json.dumps(mapping, ensure_ascii=False))
                    stats['importmap'] += 1
                except (ValueError, TypeError):
                    stats['invalid_importmap'] += 1
            for attr in ('src', 'href', 'poster', 'data-src', 'data-lazy-src', 'data-original', 'data-background', 'data-bg'):
                if tag.has_attr(attr):
                    raw = tag[attr]
                    nav = tag.name == 'a' and attr == 'href'
                    rewritten = local(raw, origin, f, nav)
                    if nav and rewritten == '#' and raw and not raw.startswith('#'):
                        tag['data-original-href'] = urljoin(origin, raw)
                        stats['unresolved_navigation'] += 1
                    tag[attr] = rewritten
            for attr in ('srcset', 'data-srcset', 'data-lazy-srcset'):
                if tag.has_attr(attr) and 'data:' not in tag[attr]:
                    tag[attr] = ', '.join(' '.join([local(bits[0], origin, f), *bits[1:]]) for item in tag[attr].split(',') if (bits := item.split()))
            if tag.has_attr('style'):
                tag['style'] = css(tag['style'], origin, f)
            if tag.name == 'style' and tag.string:
                tag.string.replace_with(css(str(tag.string), origin, f))
            if tag.name == 'script' and not tag.get('src') and tag.get('type') != 'importmap' and tag.string:
                tag.string.replace_with(ASSET_URL.sub(lambda m: local(m.group(0), origin, f), str(tag.string)))
            if tag.name == 'form':
                tag['data-original-action'] = tag.get('action', '')
            if tag.name == 'iframe':
                tag['data-original-src'] = tag.get('src', '')
                tag['src'] = 'about:blank'
        # Replace the remote Maps loader with the already bundled adapter.
        for inline in soup.find_all('script', src=False):
            code = str(inline.string or '')
            if '__formFactoryMapsReady' not in code:
                continue
            code, count = re.subn(
                r'const script = document\.createElement\(["\']script["\']\);\s*script\.src = `https://maps\.googleapis\.com/maps/api/js[^`]*`;.*?document\.head\.appendChild\(script\);',
                'window[callbackName]();', code, flags=re.S)
            if not count:
                raise RuntimeError(f'Google Maps loader not matched: {f}')
            code = re.sub(r'const GOOGLE_MAPS_API_KEY = [^;]+;', 'const GOOGLE_MAPS_API_KEY = "leaflet";', code)
            inline.string.replace_with(code)
            stats['leaflet_maps'] += count
        leaflet_css = api.with_suffix('.css')
        if leaflet_css.is_file():
            soup.head.append(soup.new_tag('link', rel='stylesheet', href=os.path.relpath(leaflet_css, f.parent).replace(os.sep, '/')))
        origin_script = soup.new_tag('script')
        origin_script.string = 'window.OFFLINE_ORIGIN = ' + json.dumps(origin).replace('<', '\\\\u003c') + ';'
        script = soup.new_tag('script', src=os.path.relpath(api, f.parent).replace(os.sep, '/'))
        soup.head.insert(0, script)
        soup.head.insert(0, origin_script)
        meta = soup.new_tag('meta')
        meta['http-equiv'] = 'Content-Security-Policy'
        meta['content'] = (
            "default-src 'self' file: data: blob:; "
            "script-src 'self' file: 'unsafe-inline' 'unsafe-eval' blob: "
                "https://*.googleapis.com https://*.gstatic.com; "
            "style-src 'self' file: 'unsafe-inline' "
                "https://fonts.googleapis.com; "
            "img-src 'self' file: data: blob: "
                "https://*.googleapis.com https://*.gstatic.com "
                "https://*.google.com https://basemaps.cartocdn.com; "
            "font-src 'self' file: data: https://fonts.gstatic.com; "
            "connect-src https://*.googleapis.com "
                "https://*.gstatic.com https://*.google.com; "
            "worker-src 'self' blob:; "
            "form-action 'none'; "
            "frame-src 'none'; "
            "object-src 'none'; "
            "base-uri 'none'"
        )
        soup.head.insert(0, meta)
        f.write_text(str(soup), encoding='utf-8')
        stats['html'] += 1
    log('[REPORT] Saving reports...')
    (out / 'offline-report.json').write_text(json.dumps({'processed': dict(stats), 'unresolved': dict(missing.most_common())}, ensure_ascii=False, indent=2), encoding='utf-8')
    cache_file.write_text(json.dumps(redirects, ensure_ascii=False, indent=2), encoding='utf-8')
    session.close()
    log(f'[DONE] {stats}; Unresolved URLs: {len(missing)}')


if __name__ == '__main__':
    main()
