#!/usr/bin/env python3
"""Bayar Rata: shots.tsv dari kata pemicu (bukan detik tetap), lalu shots.json.
Batas shot = awal kata ke-n di timeline/words.json dikurangi 0,1 dtk, jadi otomatis ikut VO baru.
Pakai (dari root repo): python3 studio/projects/bayar-rata-shorts/story/buat_shots.py
"""
import json, os, re, subprocess, sys

P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(P)))
words = json.load(open(os.path.join(P, "timeline", "words.json")))
words = words["words"] if isinstance(words, dict) else words
dur = json.load(open(os.path.join(P, "config.json")))["duration"]
norm = lambda s: re.sub(r"[^\w]", "", s.lower())

def at(w, n=1):
    hits = [x["start"] for x in words if norm(x["word"]).startswith(w)]
    if len(hits) < n: sys.exit(f"kata pemicu '{w}' ke-{n} tidak ada di timeline")
    return max(0.0, round(hits[n - 1] - 0.1, 2))

# id, (kata, ke-n), transisi, sfx (detik relatif awal shot), catatan
SHOTS = [
    ("s01", None, "cut", "0.1 murmur -22", "overhead meja"),
    ("s02", ("oke", 1), "cut", "0.5 pop -14", "Raka nasi goreng"),
    ("s03", ("mas", 1), "cut", "0.9 ding -12", "Dinda steak"),
    ("s04", ("steak", 2), "whip", "0.05 swish -12", "bigFace Raka"),
    ("s05", ("mas", 2), "cut", "0.6 scribble -12; 1.6 pop -14; 2.9 pop -14", "coret, iga + jus"),
    ("s06", ("tahan", 1), "cut", "0.0 freeze -8", "FREEZE + kotak narasi"),
    ("s07", ("eh", 1), "cut", "-", "Raka celingukan"),
    ("s08", ("coba", 1), "cut", "0.3 tick -18", "pan wajah beku"),
    ("s09", ("semuanya", 2), "cut", "1.0 pop -12; 1.1 pop -12; 1.2 pop -12; 1.3 pop -12", "4 gelembung toh dibagi 6"),
    ("s10", ("kamu", 1), "cut", "0.1 pop -12; 2.0 swish -14; 2.6 swish -16", "iga dibagi 6"),
    ("s11", ("lho", 1), "cut", "-", "protes ke kotak narasi"),
    ("s12", ("tahun", 1), "dipWhite", "0.1 whoosh -12", "kartu jurnal 2004"),
    ("s13", ("restoran", 1), "cut", "1.4 tick -16", "restoran riset 6 kursi"),
    ("s14", ("yang", 2), "cut", "1.4 pop -12; 3.0 pop -12; 4.6 stinger -10", "tiga meja tumpukan piring"),
    ("s15", ("berarti", 1), "dip", "-", "Raka lirik Dinda"),
    ("s16", ("lucunya", 1), "cut", "1.5 pop -16", "8 dari 10 angkat tangan"),
    ("s17", ("terus", 1), "cut", "-", "Raka pegang kepala"),
    ("s18", ("tiap", 1), "cut", "1.8 tick -14; 3.2 stinger -10", "struk menjulur"),
    ("s19", ("oke", 2), "flash", "0.1 whoosh -10; 0.4 murmur -22", "JALAN LAGI"),
    ("s20", ("gimana", 1), "cut", "1.8 pop -12", "toples undian"),
    ("s21", ("mas", 3), "cut", "1.6 scribble -12", "Dinda batal steak"),
    ("s22", ("geng", 1), "cut", "1.0 pop -12; 1.3 pop -12", "pertanyaan + loop overhead"),
]
starts = [0.0 if s[1] is None else at(*s[1]) for s in SHOTS]
if any(b <= a for a, b in zip(starts, starts[1:])): sys.exit(f"urutan kata pemicu salah: {starts}")
t6, t19 = starts[5], starts[18]
rows = ["@title\tBayar Rata", f"@music\t0-{t6:.2f} playful 0.35; {t6 + 1.3:.2f}-{t19:.2f} mystery 0.25; {t19:.2f}-{dur:.2f} playful 0.4"]
for i, (sid, _, tr, sfx, note) in enumerate(SHOTS):
    end = starts[i + 1] if i + 1 < len(SHOTS) else dur
    rows.append(f"# {note}")
    rows.append("\t".join([sid, f"{starts[i]:.2f}", f"{end:.2f}", "komik", tr, sfx, "-", sid]))
open(os.path.join(P, "story", "shots.tsv"), "w").write("\n".join(rows) + "\n")
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "shots_tsv.py"), os.path.join(P, "story", "shots.tsv"), P], check=True)
for (sid, *_), a, b in zip(SHOTS, starts, starts[1:] + [dur]): print(f"{sid} {a:6.2f}-{b:6.2f} ({b - a:4.2f})")
