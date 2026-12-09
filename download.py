from pathlib import Path
from urllib.parse import urlparse
from hashlib import sha256
import asyncio
from playwright.async_api import async_playwright

CONCURRENCY = 5
OUTPUT = Path("formfactory")
ASSETS = OUTPUT / "assets"

downloaded = set()

RESOURCE_TYPES = {
    "stylesheet",
    "script",
    "image",
    "font",
    "media"
}

async def save_resource_async(response):
    if response.request.resource_type not in RESOURCE_TYPES:
        return

    if response.status != 200:
        return

    url = response.url
    parsed = urlparse(url)

    file = ASSETS / parsed.netloc / parsed.path.lstrip("/")

    if parsed.query:
        query_hash = sha256(
            parsed.query.encode()
        ).hexdigest()[:12]

        file = file.with_name(
            f"{file.stem}_{query_hash}{file.suffix}"
        )

    if url in downloaded:
        return

    downloaded.add(url)

    try:
        body = await response.body()

        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(body)

        print(f"[ASSET] {file}")

    except Exception as e:
        downloaded.discard(url)
        print(f"[ERROR] {url}: {e}")

async def download_page(browser, semaphore, url):
    async with semaphore:
        page = await browser.new_page()
        tasks = set()

        def on_response(response):
            task = asyncio.create_task(
                save_resource_async(response)
            )

            tasks.add(task)
            task.add_done_callback(tasks.discard)

        page.on("response", on_response)

        try:
            parsed = urlparse(url)
            path = parsed.path.strip("/")
            directory = OUTPUT / parsed.netloc / path

            directory.mkdir(parents=True, exist_ok=True)

            # await page.goto(
            #     url,
            #     wait_until="load",
            #     timeout=60000
            # )

            # await page.wait_for_timeout(2000)

            # html = await page.content()

            response = await page.goto(
                url,
                wait_until="load",
                timeout=60000
            )

            if response is None:
                raise RuntimeError(f"No response received for {url}")

            await page.wait_for_timeout(2000)

            html = await response.text()

            (directory / "index.html").write_text(
                html,
                encoding="utf-8"
            )

            (directory / "page-url.txt").write_text(page.url, encoding="utf-8")

            print(f"[PAGE] {url} -> {page.url}")

        except Exception as e:
            print(f"[ERROR] {url}: {e}")

        finally:
            page.remove_listener("response", on_response)

            if tasks:
                await asyncio.gather(
                    *tasks,
                    return_exceptions=True
                )

            await page.close()


async def download_pages(urls):
    semaphore = asyncio.Semaphore(CONCURRENCY)

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            headless=True
        )

        await asyncio.gather(*[
            download_page(browser, semaphore, url)
            for url in urls
        ])

        await browser.close()
