#!/usr/bin/env python3
"""Bosh sahifa sahnasining geometriyasini siqadi: public/film/model.json (b64 → z).

Uchlar indeksda birinchi uchragan tartibiga keltiriladi, so‘ng har qiymat oldingisidan farqi bilan yoziladi:
qo‘shni uchlar bir-biriga yaqin, farqlar mayda — gzip ularni ancha yaxshi siqadi (1.9 MB → 0.7 MB).
Brauzerda o‘qilishi: src/sim/film/model.js, `yoyish()`.
"""
import base64, gzip, json, pathlib
import numpy as np

F = pathlib.Path(__file__).parent / 'public/film/model.json'
j = json.loads(F.read_text())
if 'z' in j:
    raise SystemExit('allaqachon siqilgan')
b = base64.b64decode(j.pop('b64'))
out = []
for d in j['dev'].values():
    for g in d['geo'].values():
        o, nv, ni = g['o'], g['nv'], g['ni']
        P = np.frombuffer(b, np.uint16, nv * 4, o).reshape(nv, 4)
        N = np.frombuffer(b, np.int8, nv * 4, o + nv * 8).reshape(nv, 4)
        C = np.frombuffer(b, np.uint8, nv * 4, o + nv * 12).reshape(nv, 4)
        I = np.frombuffer(b, np.uint32 if nv > 65535 else np.uint16, ni, o + nv * 16).astype(np.int64)
        _, first = np.unique(I, return_index=True)
        order = I[np.sort(first)]
        order = np.concatenate([order, np.setdiff1d(np.arange(nv), order)])
        inv = np.empty(nv, np.int64); inv[order] = np.arange(nv)
        I, P, N, C = inv[I], P[order], N[order], C[order]
        dP = np.diff(P.astype(np.int32), axis=0, prepend=0).astype(np.int16).astype(np.int32)
        z = ((dP << 1) ^ (dP >> 31)) & 0xFFFF
        m = np.maximum.accumulate(np.concatenate([[-1], I[:-1]])) + 1
        e = (m - I).astype(np.uint32)
        out += [(z & 255).astype(np.uint8).T, (z >> 8).astype(np.uint8).T]
        out += [np.diff(x.astype(np.int16), axis=0, prepend=0).astype(np.uint8).T for x in (N, C)]
        out += [((e >> s) & 255).astype(np.uint8) for s in (0, 8, 16)]
j['n'] = len(b)
j['z'] = base64.b64encode(gzip.compress(b''.join(x.tobytes() for x in out), 9, mtime=0)).decode()
F.write_text(json.dumps(j, separators=(',', ':')))
print('model.json', F.stat().st_size // 1024, 'KB')
