
import argparse
import asyncio
from pathlib import Path
from urllib.parse import urlsplit

from download import download_pages


def load_urls(file: Path) -> list[str]:
    urls = []

    for line in file.read_text(encoding="utf-8").splitlines():
        url = line.strip()

        if not url or url.startswith("#"):
            continue

        parsed = urlsplit(url)

        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            raise ValueError(f"Invalid URL: {url}")

        urls.append(url)

    return list(dict.fromkeys(urls))


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("file", nargs="?", default="urls.txt")
    args = parser.parse_args()

    urls = load_urls(Path(args.file))

    print(f"Downloading {len(urls)} pages...")

    await download_pages(urls)

    print("Download completed.")


if __name__ == "__main__":
    asyncio.run(main())
