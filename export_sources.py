from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path("formfactory")
OUTPUT = Path("formfactory-sources.zip")

EXTENSIONS = {
    ".html",
    ".htm",
    ".css",
    ".js",
    ".mjs",
    ".json",
    ".php",
    ".xml"
}


def format_size(size):
    for unit in ("B", "KB", "MB", "GB"):
        if size < 1024:
            return f"{size:.2f} {unit}"

        size /= 1024

    return f"{size:.2f} TB"


def export_sources():
    if not ROOT.is_dir():
        raise FileNotFoundError(ROOT)

    included = 0
    skipped = 0
    included_size = 0
    skipped_size = 0

    with ZipFile(
        OUTPUT,
        "w",
        compression=ZIP_DEFLATED,
        compresslevel=9
    ) as archive:

        for file in ROOT.rglob("*"):
            if not file.is_file():
                continue

            size = file.stat().st_size
            relative = file.relative_to(ROOT)

            if file.suffix.lower() not in EXTENSIONS:
                skipped += 1
                skipped_size += size
                continue

            archive.write(file, relative)

            included += 1
            included_size += size

            print(f"[EXPORT] {relative}")

    print()
    print("=" * 50)
    print(f"Included files: {included}")
    print(f"Included size:  {format_size(included_size)}")
    print(f"Skipped files:  {skipped}")
    print(f"Skipped size:   {format_size(skipped_size)}")
    print(f"Archive size:   {format_size(OUTPUT.stat().st_size)}")
    print(f"Output:         {OUTPUT.resolve()}")
    print("=" * 50)


if __name__ == "__main__":
    export_sources()