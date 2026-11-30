#!/usr/bin/env python3
"""VO multi-suara (narator + tokoh) lewat Gemini TTS: satu baris = satu suara.

Pakai:
  python3 tools/dialog_tts.py naskah/<slug>-dialog.md --out <folder> [--tempo 1.1]

Format file (baris lain diabaikan: judul '#', tabel '|', catatan '>' / '-'):
  @suara NARATOR=Charon DIO=Puck IBU=Kore
  @warna NARATOR=#ffffff DIO=#ffb36b IBU=#8fe8ff      (opsional, untuk captionSpeakers)
  IBU (teriak dari dapur, kesal): Dioo! Itu rumah disapu!
  DIO (bingung, pelan): Ini lagi nyapu, Bu.
  [jeda 2.5]                                           (hening, mis. titik TERPUTUS)
  NARATOR: Tahan dulu.

Teks dalam kurung = arahan akting untuk Gemini (tidak diucapkan, tidak masuk caption).
Jeda otomatis: 0,12 dtk antar baris dialog (cepat, saling sahut), 0,35 dtk bila narator
masuk/keluar. Ubah per baris dengan menaruh [jeda X] di antaranya.

Keluaran di --out:
  voiceover.wav       gabungan semua baris (mono 24 kHz)
  words.json          {"words": [{word, start, end, speaker}]} (timestamp per kata ±0,1-0,3 dtk)
  lines.json          [{line, speaker, text, start, end}]
  speakers.json       potongan "captionSpeakers" siap tempel ke config.json
Tiap baris disimpan di <out>/.baris/ dengan hash; revisi satu baris hanya membuat ulang baris itu.
"""
import argparse, hashlib, json, os, re, subprocess, sys, time, wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemini_tts import gemini_pcm, RATE  # noqa: E402
from align_teks import speech_chunks, align, weight  # noqa: E402

GAP_DIALOG, GAP_NARATOR = 0.12, 0.35


def parse(path):
    voices, colors, items = {}, {}, []
    for raw in open(path, encoding="utf-8"):
        l = raw.strip()
        if not l or l.startswith(("#", "|", ">", "-", "//", "```")):
            continue
        if l.startswith("@suara"):
            voices.update(dict(kv.split("=", 1) for kv in l.split()[1:]))
            continue
        if l.startswith("@warna"):
            colors.update(dict(kv.split("=", 1) for kv in l.split()[1:]))
            continue
        m = re.match(r"^\[jeda\s+([\d.,]+)\]$", l, re.I)
        if m:
            items.append({"jeda": float(m.group(1).replace(",", "."))})
            continue
        m = re.match(r"^([A-Z][A-Z0-9_]*)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$", l)
        if m:
            items.append({"speaker": m.group(1), "arah": (m.group(2) or "").strip(), "text": m.group(3).strip()})
    missing = sorted({i["speaker"] for i in items if "speaker" in i} - set(voices))
    if missing:
        raise SystemExit(f"suara belum ditentukan untuk: {', '.join(missing)} (tambahkan di baris @suara)")
    return voices, colors, items


def trim(pcm, thr=500):
    """Buang hening di awal/akhir PCM 16-bit, sisakan 40 ms."""
    n = len(pcm) // 2
    samples = memoryview(pcm).cast("h")
    s = next((i for i in range(n) if abs(samples[i]) > thr), 0)
    e = next((i for i in range(n - 1, -1, -1) if abs(samples[i]) > thr), n - 1)
    pad = int(RATE * 0.04)
    return pcm[max(0, s - pad) * 2:min(n, e + pad) * 2]


def write_wav(path, pcm):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm)


def read_wav(path):
    with wave.open(path, "rb") as w:
        return w.readframes(w.getnframes())


def tempo(path, factor):
    if abs(factor - 1) < 1e-3:
        return
    tmp = path + ".t.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", path, "-af", f"atempo={factor}", "-ac", "1", "-ar", str(RATE), tmp], check=True)
    os.replace(tmp, path)


def word_times(clip, text, offset):
    """Timestamp kata di dalam satu baris (pakai pencocokan jeda dari align_teks)."""
    texts = [t for t in re.split(r"(?<=[.,?!:])\s+", text) if t]
    try:
        groups = align(texts, speech_chunks(clip))
    except Exception:
        groups = None
    if not groups:
        dur = len(read_wav(clip)) / 2 / RATE
        groups = [(texts, [(0.0, dur)])]
    out = []
    for tg, cg in groups:
        ws = " ".join(tg).split(); spans = list(cg); total = sum(b - a for a, b in spans)
        wt = [weight(w) for w in ws]; W = sum(wt); acc = 0.0

        def at(x):
            for a, b in spans:
                if x <= b - a:
                    return a + x
                x -= b - a
            return spans[-1][1]
        for w, k in zip(ws, wt):
            s = at(acc); acc += total * k / W; e = at(acc)
            out.append({"word": w, "start": round(offset + s, 3), "end": round(offset + e, 3)})
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("naskah")
    ap.add_argument("--out", required=True)
    ap.add_argument("--tempo", type=float, default=1.0, help="atempo per baris (mis. 1.1)")
    ap.add_argument("--model", default=os.environ.get("GEMINI_TTS_MODEL", "").strip())
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    key = os.environ.get("GEMINI_API_KEY", "")
    if not key:
        raise SystemExit("GEMINI_API_KEY belum di-set.")

    voices, colors, items = parse(a.naskah)
    cache = os.path.join(a.out, ".baris"); os.makedirs(cache, exist_ok=True)
    pcm_all, t, prev, lines, words, made = b"", 0.0, None, [], [], 0
    pending_gap = None
    for it in items:
        if "jeda" in it:
            pending_gap = (pending_gap or 0) + it["jeda"]
            continue
        sp, text = it["speaker"], it["text"]
        prompt = (f"Ucapkan dalam bahasa Indonesia sehari-hari, {it['arah']}: {text}" if it["arah"]
                  else text)
        h = hashlib.sha256(f"{voices[sp]}|{a.model}|{a.tempo}|{prompt}".encode()).hexdigest()[:16]
        clip = os.path.join(cache, f"{h}.wav")
        if a.force or not os.path.exists(clip):
            for coba in range(6):  # kuota Gemini per menit kecil: tunggu lalu ulang (baris jadi sudah di cache)
                try:
                    pcm, used = gemini_pcm(prompt, key, voices[sp], a.model)
                    break
                except SystemExit as e:
                    if "429" not in str(e) or coba == 5:
                        raise
                    print(f"  … kuota per menit habis, tunggu 65 dtk (coba {coba + 1}/5)"); time.sleep(65)
            write_wav(clip, trim(pcm)); tempo(clip, a.tempo); made += 1
            print(f"  ✓ {sp:<8} ({voices[sp]}, {used}) {text[:50]}")
        if prev is not None:
            gap = pending_gap if pending_gap is not None else (
                GAP_NARATOR if "NARATOR" in (sp, prev) and sp != prev else GAP_DIALOG)
            pcm_all += b"\x00\x00" * int(RATE * gap); t += gap
        elif pending_gap:
            pcm_all += b"\x00\x00" * int(RATE * pending_gap); t += pending_gap
        pending_gap = None
        data = read_wav(clip); dur = len(data) / 2 / RATE
        for w in word_times(clip, text, t):
            w["speaker"] = sp; words.append(w)
        lines.append({"line": len(lines) + 1, "speaker": sp, "text": text, "start": round(t, 3), "end": round(t + dur, 3)})
        pcm_all += data; t += dur; prev = sp

    write_wav(os.path.join(a.out, "voiceover.wav"), pcm_all)
    json.dump({"words": words}, open(os.path.join(a.out, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    json.dump(lines, open(os.path.join(a.out, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # captionSpeakers: rentang [mulai, akhir, warna sorot] per baris (format engine player.js)
    cs = [[round(l["start"] - 0.15, 2), round(l["end"] + 0.1, 2), colors.get(l["speaker"], "#ffffff")] for l in lines]
    json.dump({"captionSpeakers": cs}, open(os.path.join(a.out, "speakers.json"), "w"), indent=1)

    share = {}
    for l in lines:
        share[l["speaker"]] = share.get(l["speaker"], 0) + l["end"] - l["start"]
    tot = sum(share.values()) or 1
    print(f"\n{len(lines)} baris, {made} dibuat baru, durasi {t:.1f} dtk")
    print("porsi bicara: " + ", ".join(f"{k} {v / tot:.0%}" for k, v in sorted(share.items(), key=lambda x: -x[1])))
    nar = share.get("NARATOR", 0) / tot
    if nar > 0.45:
        print(f"  SARAN narator {nar:.0%} (>45%): formula dialog minta tokoh yang dominan")


if __name__ == "__main__":
    main()
