#!/usr/bin/env python3
"""Pasang info pembicara (naskah dialog) ke proyek studio: config.dialog + config.captionSpeakers.

Pakai:
  # setelah VO jadi (keluaran tools/dialog_tts.py di <vo_dir>):
  python3 tools/dialog_timeline.py naskah/<slug>-dialog.md studio/projects/<slug>-shorts --vo <vo_dir>
  # sebelum VO ada: timeline PERKIRAAN dari jumlah kata (+ words.json perkiraan di <out_words>)
  python3 tools/dialog_timeline.py naskah/<slug>-dialog.md studio/projects/<slug>-shorts --perkiraan <out_words.json>

config.dialog = [[mulai, akhir, "RAKA"], ...] (detik global). Adegan memakai ini untuk menggerakkan
mulut tokoh yang sedang bicara (lihat talkOf() di kode adegan). Timeline kata tetap lewat
`tools/produksi.sh timeline <slug> <words.json>` (pipeline engine tidak menyimpan kolom speaker).
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dialog_tts import parse, GAP_DIALOG, GAP_NARATOR  # noqa: E402


def estimate(items, tempo=1.05):
    """Perkiraan durasi baris: narator 2,6 kata/dtk, tokoh 3,0 kata/dtk, lalu dibagi tempo."""
    lines, words, t, prev, pend = [], [], 0.0, None, None
    for it in items:
        if "jeda" in it:
            pend = (pend or 0) + it["jeda"]; continue
        sp, tx = it["speaker"], it["text"]; ws = tx.split()
        d = max(0.6, len(ws) / (2.6 if sp == "NARATOR" else 3.0) + 0.25) / tempo
        if prev is not None:
            t += pend if pend is not None else (GAP_NARATOR if "NARATOR" in (sp, prev) and sp != prev else GAP_DIALOG)
        pend = None
        W = sum(len(w) for w in ws) or 1; acc = t
        for w in ws:
            dd = d * len(w) / W; words.append({"word": w, "start": round(acc, 3), "end": round(acc + dd * 0.92, 3), "speaker": sp}); acc += dd
        lines.append({"line": len(lines) + 1, "speaker": sp, "text": tx, "start": round(t, 3), "end": round(t + d, 3)})
        t += d; prev = sp
    return lines, words


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("naskah"); ap.add_argument("project")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--vo", help="folder keluaran dialog_tts.py (lines.json)")
    g.add_argument("--perkiraan", metavar="OUT_WORDS", help="tulis words.json perkiraan ke file ini")
    a = ap.parse_args()
    _, colors, items = parse(a.naskah)
    if a.vo:
        lines = json.load(open(os.path.join(a.vo, "lines.json"), encoding="utf-8"))
    else:
        lines, words = estimate(items)
        json.dump({"words": words}, open(a.perkiraan, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    cfgp = os.path.join(a.project, "config.json"); cfg = json.load(open(cfgp))
    cfg["dialog"] = [[l["start"], l["end"], l["speaker"]] for l in lines]
    cfg["captionSpeakers"] = [[round(l["start"] - 0.15, 2), round(l["end"] + 0.1, 2), colors.get(l["speaker"], "#ffffff")] for l in lines]
    cfg["dialogSumber"] = "vo" if a.vo else "perkiraan"
    json.dump(cfg, open(cfgp, "w"), indent=1)
    print(f"{len(lines)} baris dialog ({cfg['dialogSumber']}), akhir {lines[-1]['end']:.2f} dtk -> {cfgp}")


if __name__ == "__main__":
    main()
