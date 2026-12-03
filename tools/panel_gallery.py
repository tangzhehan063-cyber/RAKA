#!/usr/bin/env python3
"""Galeri panel untuk tinjauan visual (cari bug gambar): render still tiap baris strip pada waktu "matang" lalu susun montase 6 per gambar.
Pakai: python3 tools/panel_gallery.py <slug> [per_gambar=6]  -> /tmp/gallery_<slug>_N.png (cetak path)   [proyek webtoon: scenes/sets/rows.js]
Untuk proyek non-webtoon pakai: tools/produksi.sh stills <slug> t1,t2,..."""
import glob, json, os, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent; slug = sys.argv[1]; per = int(sys.argv[2]) if len(sys.argv) > 2 else 6
P = ROOT / "studio/projects" / f"{slug}-shorts"; env = {**os.environ, "CHROMIUM_PATH": os.environ.get("CHROMIUM_PATH", "/opt/pw-browsers/chromium")}
rows = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"import('{P}/scenes/sets/rows.js').then(m=>console.log(JSON.stringify(m.ROWS)))"], text=True))
times = ",".join(f"{min(p['at'] for p in r['panels']) + (1.6 if r.get('peek') else 1.7):.2f}" for r in rows)
for f in glob.glob(str(P / "build/stills/*s_*.png")): os.remove(f)
out = subprocess.run(["node", "render.mjs", "--project", f"projects/{slug}-shorts", "--stills", times, "--scale", "0.5"], cwd=ROOT / "studio", env=env, capture_output=True, text=True)
errs = [l for l in (out.stdout + out.stderr).splitlines() if "error" in l.lower()]
if errs: print("\n".join(errs)); sys.exit(1)
fs = sorted(glob.glob(str(P / "build/stills/*s_*.png")), key=lambda f: float(re.search(r"s_([\d.]+)\.png", f).group(1)))
for i in range(0, len(fs), per):
    g = fs[i:i + per]; fc = "".join(f"[{k}:v]crop=540:800:0:0,scale=360:-1[c{k}];" for k in range(len(g))) + "".join(f"[c{k}]" for k in range(len(g))) + f"hstack=inputs={len(g)}"
    o = f"/tmp/gallery_{slug}_{i // per}.png"; subprocess.run(["ffmpeg", "-v", "error", "-y"] + sum([["-i", f] for f in g], []) + ["-filter_complex", fc, "-frames:v", "1", o]); print(o)
