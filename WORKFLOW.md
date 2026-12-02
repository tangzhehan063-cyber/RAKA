# WORKFLOW RAKA: film animasi pendek (v3, 2 Des 2026)

Satu film ≈ satu chat. Perintah dari root repo. Bahasa Indonesia. Pedoman komponen dan dukungan engine: `brand/film-pendek.md`. Detail teknis render/distribusi: `brand/produksi-teknis.md`. Workflow penjelas 18 langkah lama: `archive/old-workflows/WORKFLOW-explainer-v2.md` (tidak aktif).
**Gerbang (5, hanya keputusan penting):** G1 konsep · G2 naskah · G3 suara + palet · G4 contact sheet/animatic · G5 hasil akhir. Tahap lain jalan sendiri; tidak minta ACC untuk hal kecil. Render final dilarang sebelum G2 dan G4 kecuali user minta mode autonomous.

| # | Tahap | Skill / alat | Output | Quality gate |
|---|---|---|---|---|
| 0 | Mulai sesi | – | `git fetch`, baca `STATUS.md`; container baru `produksi.sh setup` | konteks siap |
| 1 | Story concept | retention-scriptwriter | logline, genre, struktur 5 bagian, momen khas (`templates/film-bible.md` bagian 1-5) | keinginan-hambatan-perubahan jelas |
| 2 | Genre + arah visual | storyboard-director, growkaz-style | bible bagian 7: gaya/palet, cahaya, set, ritme kamera | pilihan beralasan genre → **G1** (konsep + arah, satu pesan ke user) |
| 3 | Character development | – | bible bagian 6; `scenes/cast.js` (outfit, warna, postur) | tokoh dikenali di siluet + warna |
| 4 | Script + dialog | retention-scriptwriter → retention-editor | `naskah/<slug>.md` + teks TTS; humanizer | tegangan/payoff dinilai → **G2** |
| 5 | Voice-over planning/recording | `tools/gemini_tts.py` / ElevenLabs | tanya mesin → VO → `align_teks.py` → `produksi.sh timeline` | **G3** (mesin + hasil + palet via `produksi.sh palet`) |
| 6 | Storyboard + shot planning | storyboard-director + **motion-intelligence** | `story/shots.tsv`, `story/motion.md` (niat gerak, bobot, kamera + alasan, tahan) → `produksi.sh shots`, `cek --film` | tiap shot punya fungsi dan alasan kamera |
| 7 | Asset creation | video-engineer | set (`scenes/sets/`), prop, cast, SFX/ambience terdaftar | aset memakai library bila ada |
| 8 | Animation production | video-engineer + **motion-intelligence** | `scenes/shots/*.js` mengikuti motion.md; `produksi.sh sheet`; cek `safe.png`, frame momen kunci | **G4** (contact sheet, + animatic bila gerak penting) |
| 9 | Sound design + musik | audio.md, `studio/audio` | `sfx/amb` per shot, foley pada gambar, musik/hening, mix | -14 LUFS ±1,5, TP ≤ -1 |
| 10 | Rendering | video-engineer | `produksi.sh final <slug>` (background) | render selesai tanpa error |
| 11 | QC | `qc-teknis.py`, `cek-sutradara.py --film`, `templates/qc-film.md` | laporan QC | tanpa GAGAL; kegagalan kembali ke tahap yang ditunjuk templat |
| 12 | Revisi + delivery | – | cover (`produksi.sh cover`), caption ≤150 (humanizer), Drive, STATUS | **G5** |

## Aturan lintas tahap
- **Provider tidak berubah:** VO = Gemini TTS atau ElevenLabs (pilih user); tanpa AI visual generation.
- **Commit/push/PR hanya dengan izin.** Pengecualian lama (PR + merge sendiri setelah video selesai atas permintaan user, `KEPUTUSAN.md` 16 Nov) berlaku bila user memintanya.
- **Motion-intelligence** dipanggil hanya di tahap 6 dan 8.
- Hemat token: jangan baca JSON mentah; jangan baca kode video lama bila contekan di `brand/growkaz/engine-api.md` cukup; render penuh di background.
- Film fiksi murni tanpa klaim fakta tidak memakai research brief. Bila ada klaim fakta, sumber di bible (tanpa angka karangan).
- Benchmark/uji gerak: `studio/projects/uji-film-gerak-shorts` (contoh `story/motion.md` dan kode `act(T)`).
