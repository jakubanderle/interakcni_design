# interaktivni_design

https://jakubanderle.github.io/interakcni_design/offline/

Celej web je v adresari `offline`. Ten staci zazipovat a odeslat nebo nevim...

Instalace:

```bash
pip install requests beautifulsoup4 playwright
python -m playwright install chromium
```

Stažení dat:

```bash
python scraper.py
```

Transformace:

```bash
python transformer.py formfactory offline
```