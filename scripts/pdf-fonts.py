"""Makes the small TrueType fonts that the PDF embeds, from the web fonts already used (SIL Open Font License).
Run from the project folder: python scripts/pdf-fonts.py  (needs fonttools and brotli)"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

JAKARTA = 'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
SERIF = 'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2'
for name, path, weight in [('text', JAKARTA, 400), ('bold', JAKARTA, 700), ('serif', SERIF, None)]:
    font = TTFont(path)
    if weight: font = instantiateVariableFont(font, {'wght': weight})
    for table in ('GSUB', 'GPOS', 'GDEF', 'STAT', 'MVAR', 'HVAR', 'DSIG'):
        if table in font: del font[table]
    font.flavor = None
    font.save(f'src/report/{name}.ttf')
    print(name, len(font.getBestCmap()), 'characters')
