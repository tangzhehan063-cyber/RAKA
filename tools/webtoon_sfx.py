#!/usr/bin/env python3
"""Sound design otomatis untuk film webtoon (library/sets/webtoon.js): cue SFX sinkron gulir dan panel.
Membaca scenes/sets/rows.js (ROWS) dan story/sfx-map.json (foley per panel), menulis cue global ke story/shots.json["sfx"].
Aturan otomatis: whoosh tiap gulir (kilat lebih tinggi/keras), pop tiap panel muncul, impact di baris ber-flash, hit di baris ber-shake.
Pakai (SETELAH produksi.sh shots, yang menimpa shots.json): python3 tools/webtoon_sfx.py <slug>
sfx-map.json: { "p10": [[dt, "impact", gain, {"pitch": .8, "dur": 1}], ...] }  dt relatif waktu panel (boleh negatif); "_global": [[t, name, gain, {...}]]"""
import json, pathlib, random, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
slug = sys.argv[1]; P = ROOT / "studio/projects" / f"{slug}-shorts"
rows = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"import('{P}/scenes/sets/rows.js').then(m=>console.log(JSON.stringify(m.ROWS)))"], text=True))
mp = P / "story/sfx-map.json"; smap = json.load(open(mp)) if mp.exists() else {}
sh = json.load(open(P / "story/shots.json")); cues = []; rnd = random.Random(7)
def add(t, name, gain, o=None): cues.append({"t": round(t, 3), "name": name, "gain": gain, **(o or {})})
for i, r in enumerate(rows):
    at = min(p["at"] for p in r["panels"]); d = r.get("dur", 0.9); fast = d <= 0.5
    if i:
        add(at - d, "whoosh", -7 if fast else -12, {"dur": 0.35 if fast else 0.6, "pitch": 1.5 if fast else 1.0, "seed": 40 + i})
    fx = r.get("fxAt", at)
    if r.get("flash"): add(fx, "impact", -8, {"dur": 1.2, "pitch": 1.1, "seed": 60 + i})
    elif r.get("shake"): add(fx, "hit", -13, {"pitch": 0.8, "seed": 70 + i})
    for p in r["panels"]:
        add(p["at"] + 0.03, "pop", -17, {"pitch": round(0.85 + rnd.random() * 0.5, 2), "seed": 80 + int(p["id"][1:])})
        for dt, name, gain, *o in smap.get(p["id"], []): add(p["at"] + dt, name, gain, o[0] if o else None)
for t, name, gain, *o in smap.get("_global", []): add(t, name, gain, o[0] if o else None)
sh["sfx"] = sorted([c for c in cues if c["t"] >= 0], key=lambda c: c["t"])
json.dump(sh, open(P / "story/shots.json", "w"), indent=1, ensure_ascii=False)
print(f"{len(sh['sfx'])} cue SFX global ditulis ({len(rows)} baris, {sum(len(r['panels']) for r in rows)} panel)")
