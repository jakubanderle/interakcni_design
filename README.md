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