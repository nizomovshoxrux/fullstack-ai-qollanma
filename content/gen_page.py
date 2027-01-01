"""Build the artifact page (content-only HTML) from the Vite build + a local test copy."""
import re, json, shutil, pathlib
ROOT = pathlib.Path(__file__).parent
DIST = ROOT.parent / 'app' / 'dist'
OUT = ROOT.parent / 'out'
# the host rejects literal U+FFFD; inside JS strings the escape is equivalent
for f in (DIST / 'assets').glob('*.js'):
    t = f.read_text(encoding='utf-8')
    if '\ufffd' in t:
        f.write_text(t.replace('\ufffd', '\\uFFFD'), encoding='utf-8')
idx = (DIST / 'index.html').read_text()
js = re.search(r'src="\./(assets/index-[\w-]+\.js)"', idx).group(1)
css = re.search(r'href="\./(assets/style-[\w-]+\.css)"', idx).group(1)
css_text = (DIST / css).read_text()
# sonlar qo‘lda yozilmaydi: kontent va simulyatsiyalar ro‘yxatidan hisoblanadi
_V = [json.loads(f.read_text(encoding='utf-8')) for f in [ROOT.parent / 'app' / 'public' / 'content.json', *sorted((ROOT.parent / 'app' / 'public').glob('content-t*.json'))]]
N = dict(tom=len(_V), bob=sum(len(v['chapters']) for v in _V), mashq=sum(len(v['exercises']) for v in _V), sim=len(re.findall(r"^  \{ id: '", (ROOT.parent / 'app' / 'src' / 'sim' / 'registry.js').read_text(encoding='utf-8'), re.M)))
page = f'''<title>Qo‘llanma</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Full-stack + AI qo‘llanma: {N['tom']} tom, {N['bob']} bob, {N['mashq']} mashq va {N['sim']} interaktiv simulyatsiya — hammasi brauzerning o‘zida.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Onest:wght@100..900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
{css_text}
</style>
<div id="app"></div>
<script type="module" src="{js}"></script>
'''
(OUT / 'frontend-qollanma.html').write_text(page)
# Artifact faqat ma’lum turlarni beradi (.data va .gz yo‘q). PGlite fayllarini (fsBundle, kengaytmalar)
# ikkilik .wasm turi ostida nomlaymiz va JS’dagi havolalarni yangilaymiz — fetch() uchun MIME ahamiyatsiz.
for f in sorted((DIST / 'assets').iterdir()):
    if f.suffix in ('.data', '.gz'):
        new = f.with_name(f.name + '.wasm')
        f.rename(new)
        for js in (DIST / 'assets').glob('*.js'):
            s = js.read_text(encoding='utf-8')
            if f.name in s:
                js.write_text(re.sub(re.escape(f.name) + r'(?!\.wasm)', new.name, s), encoding='utf-8')
# Artifact matn faylida boshqaruv belgilarini (NUL, ESC…) qabul qilmaydi; Vite 8 minifikatori esa satrdagi \0 va \x1b ni
# xom bayt qilib yozadi. Ular faqat satr ichida uchraydi, shuning uchun qochirilgan ko‘rinishi (\xNN) — aynan o‘sha qiymat.
for f in (DIST / 'assets').glob('*.js'):
    b = f.read_bytes()
    q = re.sub(rb'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', lambda m: b'\\x%02x' % m.group(0)[0], b)
    if q != b:
        f.write_bytes(q)
files = {}
for f in sorted((DIST / 'assets').glob('*.js')):
    files['assets/' + f.name] = str(f)
for f in sorted((DIST / 'assets').glob('*.wasm')):
    files['assets/' + f.name] = str(f)
for cj in sorted(p for g in ('content*.json', 'specs-t*.json') for p in (ROOT.parent / 'app' / 'public').glob(g)):
    files[cj.name] = str(cj)
# 3D sahna va panel qurilmalari: shakl, suratlar
for d in ('film', 'obj', 'qurilma'):
    for f in sorted((ROOT.parent / 'app' / 'public' / d).iterdir()):
        files[f'{d}/{f.name}'] = str(f)
(OUT / 'files.json').write_text(json.dumps(files, indent=1))
# local test copy wrapped like the host skeleton
T = OUT / 'test'
if T.exists(): shutil.rmtree(T)
(T / 'assets').mkdir(parents=True)
for k, v in files.items():
    (T / k).parent.mkdir(parents=True, exist_ok=True); shutil.copy(v, T / k)
(T / 'index.html').write_text('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>' + page + '</body></html>')
print('page', len(page) // 1024, 'KB; files', len(files), sum(pathlib.Path(v).stat().st_size for v in files.values()) // 1024, 'KB')
