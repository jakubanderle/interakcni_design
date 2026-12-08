"""
pip install requests playwright
python -m playwright install chromium
"""

import requests
import asyncio
import xml.etree.ElementTree as ET

from download import download_pages

NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def get_urls(url):
    response = requests.get(url, timeout=30)
    response.raise_for_status()

    root = ET.fromstring(response.content)

    if root.tag.endswith("sitemapindex"):
        for loc in root.findall("s:sitemap/s:loc", NS):
            yield from get_urls(loc.text)
    else:
        for loc in root.findall("s:url/s:loc", NS):
            yield loc.text


if __name__ == "__main__":
    urls = list(set(get_urls(
        "https://www.formfactory.cz/sitemap_index.xml"
    )))

    filtered = []
    for url in urls:
        if url.find("/en/") >= 0:
            continue
        print(url)
        filtered.append(url)

    print(f"Found {len(filtered)} pages")
    asyncio.run(download_pages(filtered))