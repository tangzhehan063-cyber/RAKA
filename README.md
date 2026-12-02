# RAKA: sistem produksi film animasi pendek

Cerita, tokoh, ekspresi, sinematografi, animasi, dan suara, dibuat dengan kode di engine GrowKaz. Mulai dari `CLAUDE.md` (aturan + hierarki), lalu `WORKFLOW.md` (12 tahap, 5 gerbang).

| Folder | Isi |
|---|---|
| `CLAUDE.md`, `WORKFLOW.md`, `STATUS.md`, `KEPUTUSAN.md` | aturan kerja, alur film, posisi terakhir, keputusan user (menang bila bentrok) |
| `brand/` | `film-pendek.md` (pedoman komponen + dukungan engine), `growkaz/` (referensi engine), palet-emosi, produksi-teknis, aturan-operasional, dll. (berbanner bila khusus penjelas lama) |
| `.claude/skills/` | retention-scriptwriter, retention-editor, storyboard-director, sutradara, growkaz-style, **motion-intelligence**, video-engineer, remotion-fitur |
| `templates/` | film-bible, qc-film, naskah, storyboard, qc-konten |
| `studio/` | engine GrowKaz, `library/` (cast, sets), `projects/` (film dan video lama; `uji-film-gerak-shorts` = benchmark gerak) |
| `remotion-3d/` | Remotion + three.js |
| `tools/` | `produksi.sh`, `cek-sutradara.py --film`, `qc-teknis.py`, TTS/align, safezone |
| `naskah/`, `caption/`, `riset/`, `analitik/`, `research/` | naskah, caption, riset dan data video lama, audit motion-intelligence |
| `archive/` | file video penjelas (Explainer) dan workflow lama: `archive/README.md` memuat klasifikasi dan alasan |
| `arsip/`, `plugin/`, `prompts/` | arsip produksi per video (tabel + media lama), plugin GrowKaz asli, prompt lama |

Container baru: `./setup.sh` atau `tools/produksi.sh setup`.
