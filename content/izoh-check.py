"""Kod izohi (`::: izoh`) dagi har bir kod bo‘lagi yuqoridagi kodda haqiqatan bormi — bosilganda o‘sha joy bo‘yaladi."""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parent
bad = n = blocks = 0
for f in sorted(ROOT.glob('tom*/*.md')):
    code, src = [], f.read_text(encoding='utf-8')
    for m in re.finditer(r'^```[^\n]*\n(.*?)^```[ \t]*$|^::: izoh[^\n]*\n(.*?)^:::[ \t]*$', src, re.S | re.M):
        if m.group(1) is not None:
            code = (code if src[code_end:m.start()].strip() in ('', ':::', '::: col') and code else []) + [m.group(1)] if code else [m.group(1)]
            code_end = m.end()
            continue
        blocks += 1
        text = '\n'.join(code)
        for ln in m.group(2).split('\n'):
            if not (ln.startswith('`') and ' :: ' in ln):
                continue
            for a, b in re.findall(r'`` ?(.+?) ?``|`([^`]+)`', ln.split(' :: ', 1)[0]):
                n += 1
                k = (a or b).split('…')[0].strip()
                if k and k not in text:
                    bad += 1
                    print(f'{f.parent.name}/{f.name}: kodda yo‘q — {a or b}')
print(f'kod izohi: {blocks} blok, {n} bo‘lak, topilmagan {bad}')
sys.exit(1 if bad else 0)
