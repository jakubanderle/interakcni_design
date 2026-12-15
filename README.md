# interaktivni_design

https://jakubanderle.github.io/interakcni_design/offline/

Celej web je v adresari `offline`. Ten staci zazipovat a odeslat nebo nevim...

Instalace:

```bash
pip install requests beautifulsoup4 playwright
python -m playwright install chromium
npm.cmd install --save-dev esbuild
npm.cmd install leaflet
```

Stažení dat:

```bash
python scraper.py # cela stranka
python download_selected.py # stranky vylistovane v urls.txt (nebo souboru predany v arg)
```

```bash
# stazeni dodatecnych dat ze stranek
python download_fonts.py

# potreba pouze v pripade, ze se pouziva download_selected.py
# a musi se poustet az po transformer.py
python download_missing_assets.py 
```

Transformace:

```bash
# input ./formfactory
# output ./offline - nesmi existovat
python transformer.py
```

## Kosik

Pro funkcni kosik je potreba do stazenych souboru pridat:

- `kosik.formfactory.cz\koupit\registrace\index.html`
- `kosik.formfactory.cz\koupit\registrace\page-url.txt`

Obsah `index.html` ziskat z devtools (je tam nejakej check a neda se to stahnout automaticky)
a obsah `page-url.txt`:

```
https://kosik.formfactory.cz/koupit/2678/100039/registrace
```

A potom presunout

- `kosik.formfactory.cz\koupit\2678\100039\index.html`
- `kosik.formfactory.cz\koupit\2678\100039\page-url.txt`

do: `kosik.formfactory.cz\koupit\*`