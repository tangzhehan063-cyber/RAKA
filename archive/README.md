# Arsip: file video penjelas (Explainer) dan workflow lama

Dipindah 2 Des 2026 dalam refocus RAKA ke film animasi pendek (`KEPUTUSAN.md`). Dipindah dengan `git mv` (riwayat tetap), **tidak ada yang dihapus**. Bila user meminta video penjelas lagi: baca file di sini dan salin kembali ke lokasi aslinya.

## Klasifikasi
| Kelas | Isi |
|---|---|
| **KEEP ACTIVE** | `CLAUDE.md`, `WORKFLOW.md` (baru), `brand/film-pendek.md`, `brand/growkaz/`, `brand/palet-emosi.md`, `brand/gaya-growkaz.md`, `brand/produksi-teknis.md`, `brand/aturan-operasional.md`, `brand/audio.md`, `brand/qc.md`, `brand/cek-bug.md`, `brand/storyboard-visual.md`, `brand/brand-kit.md`, `brand/bio.md`, `brand/eksperimen.md`; skill storyboard-director, sutradara, growkaz-style, motion-intelligence, video-engineer, remotion-fitur; `studio/` (engine tidak diubah), `remotion-3d/`, `tools/` (produksi.sh, cek-sutradara, cek-visual, qc-teknis, animatic, TTS, align, safezone, shots_tsv, scribe_to_timeline), `templates/naskah.md`, `storyboard.md`, `qc-konten.md`, semua `studio/projects/*` dan `arsip/` |
| **REFACTOR** (tetap di tempat, disesuaikan) | skill retention-scriptwriter dan retention-editor (ditambah mode film), sutradara/growkaz-style/video-engineer/storyboard-director (catatan film), `brand/dna-video.md`, `naskah-engine.md`, `retention.md`, `kerangka-cerita.md`, `sutradara.md` (banner "penjelas lama"), `tools/cek-sutradara.py` (+`--film`, bagian 8 GERAK) |
| **ARCHIVE** (dipindah ke sini) | lihat tabel di bawah |
| **REMOVE** | tidak ada. Calon yang belum diputuskan: `tools/skor-ide.py`, `analitik.py`, `scrape_ringkas.py`, `cek-naskah.py`, `analitik/`, `riset/`, `naskah/` lama (masih dirujuk riwayat/STATUS/skill mode lama; dibiarkan di tempat sampai ada keputusan) |

## File yang dipindah dan alasannya
| Dari | Ke | Alasan | Referensi yang diperbarui |
|---|---|---|---|
| `WORKFLOW.md` (18 langkah penjelas) | `archive/old-workflows/WORKFLOW-explainer-v2.md` | digantikan workflow film 12 tahap | `brand/produksi-teknis.md`, `brand/aturan-operasional.md` |
| `.claude/skills/content-strategist/` | `archive/explainer/skills/` | ide/topik penjelas berbasis pain penonton | `CLAUDE.md` (routing baru) |
| `.claude/skills/psychology-researcher/` | `archive/explainer/skills/` | riset sains untuk klaim fakta penjelas | idem |
| `.claude/skills/performance-analyst/` | `archive/explainer/skills/` | analitik/eksperimen video penjelas | idem |
| `brand/strategi-channel.md` | `archive/explainer/brand/` | positioning penjelas, 6 pilar | `brand/dna-video.md`, `brand/aturan-operasional.md` |
| `brand/sistem-ide.md`, `brand/formula.md`, `brand/riset.md` | `archive/explainer/brand/` | sistem ide, formula durasi/analitik, aturan riset penjelas | `analitik/README.md`, `brand/kerangka-5s.md` |
| `templates/ide.md`, `research-brief.md`, `post-mortem.md` | `archive/explainer/templates/` | templat alur penjelas | `analitik/README.md` |
| `ide/` | `archive/explainer/ide/` | daftar ide penjelas | – |
Rujukan lama di `STATUS.md` (riwayat), `naskah/*`, `riset/*`, `research/motion-intelligence-audit.md` sengaja tidak diubah (catatan sejarah); path-nya kini berawalan `archive/`.
