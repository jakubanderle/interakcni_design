from pathlib import Path
import os
import re
root = Path(__file__).resolve().parent
for file in root.glob('*.formfactory.cz/calendar/index.html'):
    html = file.read_text(encoding='utf-8')
    if 'components/calendar/calendar.js' in html:
        continue
    if not re.search(r'</head\s*>', html, re.I):
        print('Přeskočeno:', file); continue
    prefix = os.path.relpath(root / 'components/calendar', file.parent).replace(os.sep, '/')
    tags = f'<link rel="stylesheet" href="{prefix}/calendar.css">\n<script defer src="{prefix}/calendar.js"></script>\n'
    html = re.sub(r'</head\s*>', lambda m: tags + m.group(), html, count=1, flags=re.I)
    file.write_text(html, encoding='utf-8')
    print('Upraveno:', file.relative_to(root))
