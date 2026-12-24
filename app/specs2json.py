"""specs*.txt → public/specs-t0.json … specs-t6.json (har tom alohida: ilova faqat ochilgan tomnikini yuklaydi)"""
import re, json, pathlib
root = pathlib.Path(__file__).parent
# specs.txt (1–2-tomlar) + specs-t3.txt, … — har tom o‘z faylida
# birinchi '===' gacha bo‘lgan matn — izoh: har fayl alohida bo‘linadi, aks holda u oldingi faylning oxirgi yechimiga qo‘shilib ketadi
blocks = [b for f in [root / 'specs.txt', *sorted(root.glob('specs-*.txt'))] for b in re.split(r'^=== ', f.read_text(encoding='utf-8'), flags=re.M)[1:]]
# ---- savol-mashq (mode: quiz) ----
# --- pick | many | order | line | fill bo‘limlari; variant va izoh orasida ' :: ' turadi
#   pick/many: '+ to‘g‘ri', '- xato'; umumiy variantlar bo‘lsa (opts: a | b) — '= to‘g‘ri', '~ xato' (izohi bilan)
#   order: '1. qadam' (bir xil raqam — o‘rni almashishi mumkin); line: kod + '+ 3' / '- 2'; fill: '= namuna', '* /shart/', '- /taqiq/', '+ /yetarli/'
#   '! matn' — to‘g‘ri javobdan keyin chiqadigan izoh
def quiz(sp, secs):
    opts = [o.strip() for o in sp.pop('opts', '').split(' | ') if o.strip()]
    qs = sp['qs'] = []
    err = lambda m: SystemExit(f"{sp['id']}: {m}")
    for sec in secs:
        name, _, body = sec.partition('\n')
        name = name.strip()
        if name in ('intro', 'note'):
            sp[name] = body.strip()
            continue
        if name not in ('pick', 'many', 'order', 'line', 'fill'):
            raise err(f'noma’lum bo‘lim: {name}')
        q = {'k': name}
        m = re.search(r'^```(\w*)\n(.*?)^```\n?', body, flags=re.M | re.S)
        if m:
            q['lang'], q['code'] = m[1] or 'js', m[2].rstrip('\n')
            body = body[:m.start()] + body[m.end():]
        text, items = [], []
        for ln in body.strip('\n').split('\n'):
            t = ln[:1]
            if t in '+-=~!*' and t and ln[1:2] == ' ':
                items.append((t, ln[2:].strip()))
            elif name == 'order' and re.match(r'\d+\. ', ln):
                n, _, rest = ln.partition('. ')
                items.append((int(n), rest.strip()))
            elif items:
                raise err(f'tushunarsiz qator: {ln!r}')
            else:
                text.append(ln)
        q['q'] = '\n'.join(text).strip()
        split = lambda v: [x.strip() for x in v.split(' :: ', 1)] + ([''] if ' :: ' not in v else [])
        opt = lambda t, w, ok: {'t': t, **({'w': w} if w else {}), **({'ok': 1} if ok else {})}
        note = [v for t, v in items if t == '!']
        if note:
            q['n'] = ' '.join(note)
        items = [(t, v) for t, v in items if t != '!']
        if name == 'fill':
            for t, v in items:
                if t == '=':
                    q['a'] = v
                    continue
                r = re.match(r'/(.*)/([a-z]*)(?:\s+::\s+(.*))?$', v)
                if not r:
                    raise err(f'regex emas: {v}')
                q.setdefault({'*': 'need', '-': 'bad', '+': 'any'}[t], []).append([r[1], r[2], r[3] or ''])
            if ' :: ' in q['q']:
                q['q'], q['ph'] = split(q['q'])
        elif name == 'line':
            q['o'] = [{'l': int(split(v)[0]), **({'w': split(v)[1]} if split(v)[1] else {}), **({'ok': 1} if t == '+' else {})} for t, v in items]
        elif name == 'order':
            q['o'] = [{**opt(*split(v), False), 'r': t} for t, v in items]
        elif any(t in '+-' for t, _ in items):
            q['o'] = [opt(*split(v), t == '+') for t, v in items]
        else:
            if not opts:
                raise err('opts yo‘q')
            by = {split(v)[0]: (split(v)[1], t == '=') for t, v in items}
            for k in by:
                if k not in opts:
                    raise err(f'{k!r} opts ichida yo‘q')
            q['o'] = [opt(o, *by.get(o, ('', False))) for o in opts]
            q['fix'] = 1
        qs.append(q)


specs = {}
for b in blocks:
    head, *secs = re.split(r'^--- ', b, flags=re.M)
    lines = head.strip().split('\n')
    sid = lines[0].strip()
    sp = {'id': sid}
    for ln in lines[1:]:
        k, _, v = ln.partition(':')
        v = v.strip()
        if k == 'libs': sp['libs'] = [x.strip() for x in v.split(',') if x.strip()]
        elif k == 'preview': sp['preview'] = v == 'yes'
        elif k == 'minTests': sp['minTests'] = int(v)
        else: sp[k.strip()] = v
    if sp.get('mode') == 'quiz':
        quiz(sp, secs)
        if sid in specs:
            raise SystemExit(f'takroriy spec: {sid}')
        specs[sid] = sp
        continue
    for sec in secs:
        name, _, body = sec.partition('\n')
        body = body.rstrip('\n') + '\n'
        body = re.sub(r'\n+$', '\n', body)
        if name.startswith('mutant:'):
            sp.setdefault('mutants', []).append({'name': name[7:].strip(), 'code': body})
        else:
            sp[name.strip()] = body.strip('\n') if name.strip() == 'note' else body
    if sid in specs:
        raise SystemExit(f'takroriy spec: {sid}')
    specs[sid] = sp

# umumiy bo‘laklar: '=== @nom' bloki (--- body), ishlatilishi: alohida qatorda '@include nom'
snips = {k[1:]: v.get('body', '') for k, v in specs.items() if k.startswith('@')}
# bo‘laklar ichidagi @include’lar ham (masalan, tf3 → tf1)
for _ in range(5):
    for k, v in snips.items():
        snips[k] = re.sub(r'^@include\s+([\w-]+)\s*$', lambda m: snips[m.group(1)].rstrip('\n'), v, flags=re.M)
specs = {k: v for k, v in specs.items() if not k.startswith('@')}
inc = re.compile(r'^@include\s+([\w-]+)\s*$', re.M)
for sp in specs.values():
    for k, v in list(sp.items()):
        if isinstance(v, str) and '@include' in v:
            sp[k] = inc.sub(lambda m: snips[m.group(1)].rstrip('\n'), v)
vols = {}
for sid, sp in specs.items():
    vols.setdefault(int(sid[1:sid.index(':')]) if sid[0] == 't' else 1, {})[sid] = sp
for n, d in sorted(vols.items()):
    # U+FFFD xom holda yozilmaydi: claude.ai nashri qabul qilmaydi (export_app.py dagi kabi)
    (root / 'public' / f'specs-t{n}.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('\ufffd', '\\ufffd'), encoding='utf-8')
print(len(specs), 'mashq:', ', '.join(f'{n}-tom {len(d)}' for n, d in sorted(vols.items())))
