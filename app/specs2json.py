"""specs.txt -> src/runner/specs.json"""
import re, json, pathlib
root = pathlib.Path(__file__).parent
s = (root / 'specs.txt').read_text(encoding='utf-8')
specs = {}
for b in re.split(r'^=== ', s, flags=re.M)[1:]:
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
    for sec in secs:
        name, _, body = sec.partition('\n')
        body = body.rstrip('\n') + '\n'
        body = re.sub(r'\n+$', '\n', body)
        if name.startswith('mutant:'):
            sp.setdefault('mutants', []).append({'name': name[7:].strip(), 'code': body})
        else:
            sp[name.strip()] = body.strip('\n') if name.strip() == 'note' else body
    specs[sid] = sp
(root / 'src' / 'runner' / 'specs.json').write_text(json.dumps(specs, ensure_ascii=False, indent=0), encoding='utf-8')
print(len(specs), 'specs:', ' '.join(specs))
