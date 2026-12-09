python ./download_selected.py
python ./download_fonts.py
rm .\offline -r -fo
python ./transformer.py
python ./download_missing_assets.py
rm .\offline -r -fo
python ./transformer.py