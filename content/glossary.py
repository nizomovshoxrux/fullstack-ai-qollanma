"""Tomlardagi lug‘at jadvallari → app/src/lib/glossary.json (matn ichidagi izohlar, qidiruv va #lugat sahifasi uchun)"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
OUT = ROOT.parent / 'app' / 'src' / 'lib' / 'glossary.json'
FILES = [(0, 'tom0/08-ilovalar.md'), (1, 'tom1/14-ilovalar.md'), (2, 'tom2/14-appendix.md'), (3, 'tom3/15-appendix.md'), (4, 'tom4/14-appendix.md'), (5, 'tom5/15-appendix.md'), (6, 'tom6/14-ilovalar.md'), (7, 'tom7/13-ilovalar.md')]

# Matnda belgilanmaydi: kundalik ma’nosi boshqa bo‘lgan so‘zlar (lug‘at sahifasida bor)
QUIET = {'tuzoq', 'poyga', 'qatlam', 'skaner', 'race', 'scanner', 'oqim', 'jarayon', 'signal', 'aniqlik', 'qulaylik', 'bo‘lak', 'sikl', 'agent', 'asbob', 'navbat', 'stek', 'uyum', 'mehnat darajasi', 'layer', 'image', 'index', 'ishdan chiqarish',
         'spetsifikatsiya', 'normalizatsiya', 'normalization', 'baseline, δ', 'claude.md', 'zod', 'konflikt', 'commit', 'branch', 'token', 'vektor', 'skill', 'hook', 'volume', 'effort', 'checkpoint', 'pr',
         'agent, sikl', 'loop', 'tool', 'client', 'klient', 'vector', 'ports & adapters', '95th', 'classifier', 'stack', 'heap', 'queue', 'hash', 'bucket',
         'server', 'teg', 'tag', 'atribut', 'attribute', 'terminal', 'massiv', 'array', 'skript', 'script', 'push', 'pull', 'push, pull', 'merge', 'grid', 'css grid', 'graf', 'graph', 'fokus', 'focus', 'root', 'log', 'router', 'domain', 'port', 'encryption'}
# Faqat o‘z tomida belgilanadi: boshqa tomda shu so‘z boshqa narsani bildiradi
LOCAL = {'cap', 'oldindan to‘ldirish', 'pipe', 'guard', 'provider', 'adapter', 'controller', 'slot', 'props', 'payload', 'proxy', 'drift', 'fork', 'baseline', 'prefiks', 'chunk', 'matcher', 'plugin', 'marketplace', 'eval', 'islands',
         'reactivity', 'computed', 'composable', 'headless', 'klassifikator', 'kaskad', 'interceptor', 'exception filter', 'dynamic module', 'image / layer', 'avtomatik xotira', 'n + 1 (zaxira)', 'stream', 'shell', 'quvur',
         'eval, baholash to‘plami', 'effort', 'checkpoint', 'hexagonal', 'egress', 'provenance', 'nitro', 'narrowing'}

# Bitta tushunchaning ikki yozilishi: izohlar birlashadi, o‘quvchi o‘z tomidagisini ko‘radi
ALIAS = {'idempotent': 'idempotency', 'prompt in’ektsiyasi': 'prompt injection', 'avtomat o‘chirgich': 'circuit breaker', 'eval, baholash to‘plami': 'eval'}


def cells(row):
    return [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', row)[1:-1]]


def plain(s):
    return re.sub(r'[`*]', '', s).strip()


def variants(term, en):
    """Matnda qidiriladigan shakllar: “SLI / SLO” → SLI, SLO; “OIDC (CI)” → OIDC"""
    out = []
    for src in (term, en):
        s = re.sub(r'\([^)]*\)', '', plain(src)).strip()
        for part in re.split(r' / |, ', s):
            part = part.strip()
            if 2 <= len(part) <= 34 and part not in out:
                out.append(part)
    return out


def main():
    G = {}
    for vol, path in FILES:
        text = (ROOT / path).read_text(encoding='utf-8')
        m = re.search(r'^## (?:[A-Z]\. )?(?:Atamalar )?[Ll]ug‘at[^\n]*\n(.*?)(?=^## |\Z)', text, re.S | re.M)
        if not m:
            raise SystemExit(f'{path}: lug‘at bo‘limi topilmadi')
        rows = [r for r in m.group(1).split('\n') if r.startswith('|')][2:]
        for r in rows:
            c = cells(r)
            if len(c) != 4:
                raise SystemExit(f'{path}: lug‘at qatorida 4 ustun bo‘lsin — {r[:80]}')
            t, en, d, ch = c
            chs = [int(x) for x in re.findall(r'\d+', ch)]
            if not chs:
                raise SystemExit(f'{path}: bob raqami yo‘q — {t}')
            k = plain(t).lower()
            if k.startswith('oidc'):
                k = t = 'oidc'  # uch tomda uch xil ishlatiladi — bitta atama, uchta izoh
            own, k = k, ALIAS.get(k, k)
            e = G.setdefault(k, {'t': 'OIDC' if k == 'oidc' else plain(t), 'e': plain(en), 'r': [], 'a': []})
            if own != k:
                e['a'] += [plain(t), plain(en)]
            elif e['a'] and e['t'].lower() in ALIAS:
                e['t'], e['e'] = plain(t), plain(en)
            e['r'].append([vol, chs, d])
    items = []
    for k, e in sorted(G.items(), key=lambda x: x[0].replace('‘', '')):
        if e['e'].lower() == e['t'].lower():
            e['e'] = ''
        v = [x for x in variants(e['t'], '' if ',' in e['e'] and len(e['e']) > 30 else e['e']) + [y for a in e.pop('a') for y in variants(a, '')] if x.lower() not in QUIET]
        v = list(dict.fromkeys(v))
        if k in QUIET:
            v = []
        if v:
            e['k'] = v
        if k in LOCAL:
            e['l'] = 1
        items.append(e)
    OUT.write_text(json.dumps(items, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('glossary.json', len(items), 'atama', round(OUT.stat().st_size / 1024), 'KB')


if __name__ == '__main__':
    main()
