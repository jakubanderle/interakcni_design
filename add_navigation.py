from pathlib import Path
import os

root = Path("redesign")
components = root / "components/navigation"

for file in (root / "www.formfactory.cz").rglob("index.html"):
    html = file.read_text(encoding="utf-8")

    if "lang-version-en" not in html:
        continue

    if "navigation/navigation.js" in html:
        continue

    path = Path(
        os.path.relpath(components, file.parent)
    ).as_posix()

    includes = f"""
    <link rel="stylesheet" href="{path}/navigation.css">
    <script defer src="{path}/navigation.js"></script>
    """

    html = html.replace("</head>", includes + "</head>", 1)

    file.write_text(html, encoding="utf-8")
    print(f"[OK] {file}")