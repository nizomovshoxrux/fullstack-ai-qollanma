"""Export the book as data for the Vue app: app/public/content.json"""
import base64
import json
import re
import html as H
import pathlib

import build
import glossary

build.APP['on'] = True
ROOT = pathlib.Path(__file__).parent
REPO = ROOT.parent
OUT = REPO / "app" / "public"
OUT.mkdir(parents=True, exist_ok=True)

TAG = re.compile(r"<[^>]+>")
SIM_IDS = set(re.findall(r"\{ id: '([a-z0-9-]+)'", (REPO / "app" / "src" / "sim" / "registry.js").read_text(encoding="utf-8")))


def text(s):
    return H.unescape(TAG.sub("", s)).strip()


VOLS = [(0, 'tom0', 'content-t0.json'), (1, 'tom1', 'content.json'), (2, 'tom2', 'content-t2.json'), (3, 'tom3', 'content-t3.json'), (4, 'tom4', 'content-t4.json'), (5, 'tom5', 'content-t5.json'), (6, 'tom6', 'content-t6.json'), (7, 'tom7', 'content-t7.json')]


def export(vol, src, out_name):
    build.SRC = ROOT / src
    if not build.SRC.exists():
        return
    pre = '' if vol == 1 else f't{vol}:'
    chapters = build.render_chapters()
    data = {"chapters": [], "exercises": {}, "api": [], "search": [], "cards": []}
    for ch in chapters:
        m = ch["meta"]
        num = ch["num"]
        src = ch["html"]
        blocks, exs = [], []
        pos = 0
        for mm in re.finditer(r"\n<!--EXS (.*?)-->\n(.*?)\n<!--EXE-->\n", src, re.S):
            if mm.start() > pos:
                blocks.append({"t": "h", "html": src[pos:mm.start()]})
            meta = json.loads(mm.group(1))
            meta["id"] = pre + meta["id"]
            body = mm.group(2)
            am = re.search(r"\n<!--ANS-->\n(.*?)\n<!--/ANS-->\n", body, re.S)
            ans = am.group(1) if am else ""
            task = body[:am.start()] if am else body
            ex = {"id": meta["id"], "ch": num, "lvl": meta["lvl"], "title": meta["title"],
                  "task": task.strip(), "answer": ans.strip()}
            data["exercises"][meta["id"]] = ex
            exs.append(meta["id"])
            blocks.append({"t": "x", "id": meta["id"]})
            pos = mm.end()
        blocks.append({"t": "h", "html": src[pos:]})
        # merge consecutive html blocks
        merged = []
        for b in blocks:
            if merged and b["t"] == "h" and merged[-1]["t"] == "h":
                merged[-1]["html"] += b["html"]
            elif b["t"] == "h" and not b["html"].strip():
                continue
            else:
                merged.append(b)
        # interaktiv simulyatsiya (<!--SIM {...}-->) va nazorat savollari (<!--QA base64-->) alohida blokka aylanadi
        split = []
        for b in merged:
            if b["t"] != "h":
                split.append(b); continue
            pos2 = 0
            for sm in re.finditer(r"\n?<!--(SIM|QA) (.*?)-->\n?", b["html"], re.S):
                part = b["html"][pos2:sm.start()]
                if part.strip():
                    split.append({"t": "h", "html": part})
                if sm.group(1) == "SIM":
                    sim = json.loads(sm.group(2))
                    if sim["id"] not in SIM_IDS:
                        raise SystemExit(f"{src}: “{sim['id']}” simulyatsiyasi app/src/sim/registry.js da yo‘q")
                    split.append({"t": "s", "id": sim["id"], "cap": sim["cap"]})
                else:
                    items = json.loads(base64.b64decode(sm.group(2)))
                    for it in items:
                        it["id"] = pre + it["id"]
                        data["cards"].append(it["id"])
                    split.append({"t": "q", "items": items})
                pos2 = sm.end()
            rest = b["html"][pos2:]
            if rest.strip():
                split.append({"t": "h", "html": rest})
        merged = split
        toc = [{"id": sid, "n": n, "title": t} for sid, n, t in ch["toc"]]
        # h3 for search
        for hm in re.finditer(r'<h([23]) id="([^"]+)">(.*?)</h\1>', src, re.S):
            data["search"].append({"k": "s", "ch": num, "id": hm.group(2), "t": text(hm.group(3))})
        for am in re.finditer(r'<div class="api" id="([^"]+)"><div class="api-h"><code class="api-sig">(.*?)</code>', src, re.S):
            sig = text(am.group(2))
            data["api"].append({"ch": num, "id": am.group(1), "sig": sig})
            data["search"].append({"k": "a", "ch": num, "id": am.group(1), "t": sig})
        for eid in exs:
            data["search"].append({"k": "x", "ch": num, "id": eid, "t": text(data["exercises"][eid]["title"])})
        data["chapters"].append({
            "num": num,
            "title": build.MD.renderInline(m.get("title", "")),
            "short": m.get("short", ""),
            "en": m.get("en", ""),
            "zone": m.get("zone", "blue"),
            "zonename": m.get("zonename", ""),
            "roadmap": m.get("roadmap", ""),
            "time": m.get("time", ""),
            "versions": m.get("versions", ""),
            "lead": build.MD.renderInline(m.get("lead", "")),
            "toc": toc,
            "odd": ch.get("odd"),
            "blocks": merged,
            "exercises": exs,
            "api": ch.get("api", 0),
        })
        data["search"].append({"k": "c", "ch": num, "id": "", "t": text(build.MD.renderInline(m.get("title", "")))})
    p = OUT / out_name
    # U+FFFD (buzilgan belgi) faylda \ufffd ko‘rinishida turadi: claude.ai nashri uni xom holda qabul qilmaydi
    body = json.dumps({k: v for k, v in data.items() if k != "cards"}, ensure_ascii=False, separators=(",", ":"))
    p.write_text(body.replace("\ufffd", "\\ufffd"), encoding="utf-8")
    print(out_name, round(p.stat().st_size / 1024), "KB",
          "chapters", len(data["chapters"]), "exercises", len(data["exercises"]), "api", len(data["api"]), "cards", len(data["cards"]))
    return data



XP_BY_LVL = {"oson": 10, "o‘rta": 20, "qiyin": 30}


def main():
    catalog = {"exercises": {}, "chapters": [], "cards": []}
    vols = {}
    for vol, src, out_name in VOLS:
        data = export(vol, src, out_name)
        if not data:
            continue
        vols[vol] = [len(data["chapters"]), len(data["exercises"])]
        for ex_id, ex in data["exercises"].items():
            catalog["exercises"][ex_id] = XP_BY_LVL.get(ex.get("lvl"), 10)
        catalog["cards"] += data.pop("cards")
        for ch in data["chapters"]:
            catalog["chapters"].append(str(ch["num"]) if vol == 1 else f"t{vol}:{ch['num']}")
    # backend uchun: mashqlar ro‘yxati va maksimal XP (progress sinxronida tekshiriladi)
    cat = REPO / "api" / "src" / "progress" / "catalog.json"
    if cat.parent.exists():
        cat.write_text(json.dumps(catalog, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
        print("catalog.json", len(catalog["exercises"]), "exercises", len(catalog["chapters"]), "chapters", len(catalog["cards"]), "cards")
    # bosh sahifa jami sonlarni tomlar yuklanishini kutmasdan ko‘rsatadi
    jami = {"ex": len(catalog["exercises"]), "ch": len(catalog["chapters"]), "cards": len(catalog["cards"]), "vols": vols}
    (REPO / "app" / "src" / "lib" / "jami.json").write_text(json.dumps(jami, sort_keys=True) + "\n", encoding="utf-8")
    if build.QA_MISSING:
        raise SystemExit(f"javobsiz nazorat savollari: {len(build.QA_MISSING)} — {', '.join(build.QA_MISSING[:6])}. Savol ostiga `   = javob` yozing.")
    if build.ODDIY_MISSING:
        print("“::: oddiy” bloki yo‘q:", len(build.ODDIY_MISSING), ", ".join(build.ODDIY_MISSING[:6]))
    glossary.main()
    # e2e/try-check.cjs shu ro‘yxatni brauzerda bajarib, content/runnable.json ni yangilaydi
    tmp = REPO / "out"
    tmp.mkdir(exist_ok=True)
    (tmp / "blocks.json").write_text(json.dumps(build.BLOCKS, ensure_ascii=False), encoding="utf-8")
    keys = {b["key"] for b in build.BLOCKS}
    print("sinab ko‘riladigan misollar:", sum(k in build.RUNNABLE for k in keys), "/", len(keys))
    # styles needed by chapter html: base + code
    st = REPO / "app" / "src" / "styles"
    st.mkdir(parents=True, exist_ok=True)
    for name in ("base.css", "code.css"):
        (st / name).write_text((ROOT / name).read_text(encoding="utf-8"), encoding="utf-8")


if __name__ == "__main__":
    main()
