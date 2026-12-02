# RAKA: sistem produksi film animasi pendek

Repo ini hanya untuk RAKA. Fokus sejak 2 Des 2026: **film animasi pendek** (cerita, tokoh, ekspresi, sinematografi, animasi, suara) di engine **GrowKaz** (`studio/`). Video penjelas ("Explainer") **bukan lagi alur aktif**; arsipnya di `archive/`. Channel pengetahuan 3D ada di repo `tangzhehan063-cyber/Channel-Penjelasan`; jangan campur gaya. Komunikasi dengan user: **Bahasa Indonesia**.

## Hierarki instruksi (bila bentrok, yang atas menang)
1. `KEPUTUSAN.md` (keputusan user)  2. `CLAUDE.md` (ini)  3. `WORKFLOW.md` (alur film + gerbang)  4. `brand/film-pendek.md` (pedoman komponen + dukungan engine), `brand/growkaz/` (referensi engine)  5. skill di `.claude/skills/`  6. dokumen `brand/` lain (hanya bila dirujuk oleh 3-5; yang berbanner "penjelas lama" bukan syarat film).

## Masuk di sini
1. Baca `STATUS.md` dan `WORKFLOW.md`. `git fetch origin`; merge cabang `claude/*` yang belum masuk. Container baru: `tools/produksi.sh setup`.
2. Kerjakan film dengan `WORKFLOW.md` + `tools/produksi.sh`; perbarui `STATUS.md` setiap ada kemajuan.

## Batas keras
- **Tanpa AI image/video generation**, tanpa API AI visual baru, tanpa provider baru. Semua visual dengan kode (GrowKaz; Remotion/Three.js di `remotion-3d/` bila perlu).
- **Engine tetap GrowKaz**; tidak mengganti arsitektur atau menambah dependency tanpa benchmark dan alasan teknis. Patch engine yang ada (`brand/aturan-operasional.md`) jangan ditimpa. Tidak ada engine baru.
- **Suara:** tanya user **Gemini TTS atau ElevenLabs** sebelum VO final; Gemini dibuat Claude sendiri; ElevenLabs 1 take, hanya naskah final. Tanpa `[whispering]`. (Edge TTS hanya pengecualian yang disetujui user, `KEPUTUSAN.md`.)
- Teks publik (naskah, caption, judul, komentar) lewat skill `anthropic-skills:humanizer`. Caption TikTok ≤150 karakter.
- Fiksi tidak menyatakan klaim fakta; bila film memuat fakta, sumbernya tertulis, tanpa studi/angka karangan.
- Zona aman 9:16 dan caption baku: `tools/safezone.py` (jangan diubah per film). **Tanpa nomor episode** di video, cover, judul, caption.
- Jangan menyentuh secrets/`.env`. Hasil (MP4/MP3/PNG) di Google Drive, bukan GitHub.
- **Commit/push/PR hanya dengan izin user** (pengecualian: tugas yang menyebut PR secara eksplisit).
- Render dari `studio/` dengan `CHROMIUM_PATH=/opt/pw-browsers/chromium`. Jangan render final sebelum G3 dan G5, kecuali user minta mode autonomous.

## Gerbang persetujuan (hanya keputusan penting)
**G1** konsep dan arah (cerita + genre + visual) · **G2** naskah/dialog final · **G3** suara (mesin + hasil) dan palet · **G4** contact sheet/animatic sebelum render final · **G5** hasil akhir + paket publish. Detail di `WORKFLOW.md`. Selebihnya jalan sendiri.

## Routing skill (film)
| Tahap | Skill |
|---|---|
| naskah, dialog, ending | `retention-scriptwriter` (mode film) + `retention-editor` (kritik) |
| storyboard, rencana shot | `storyboard-director` (+ `sutradara`, `growkaz-style`) |
| gerak karakter dan kamera (tahap 6 dan 8) | **`motion-intelligence`** |
| kode adegan, render, QC teknis | `video-engineer` (+ `remotion-fitur` untuk 3D/Remotion) |
Skill penjelas (ide/riset/analitik) diarsipkan di `archive/explainer/skills/`; panggil hanya bila user meminta video penjelas.

## File penting
`STATUS.md` · `WORKFLOW.md` · `KEPUTUSAN.md` · `brand/film-pendek.md` · `brand/growkaz/` · `brand/palet-emosi.md` · `brand/aturan-operasional.md` · `templates/film-bible.md`, `templates/qc-film.md`, `templates/naskah.md`, `templates/storyboard.md` · `research/motion-intelligence-film.md` · `archive/README.md` (klasifikasi file lama) · benchmark gerak `studio/projects/uji-film-gerak-shorts`.

## Perintah
`tools/produksi.sh {setup|init|timeline|shots|cek|palet|sheet|stills|final|qc|cover}` · `python3 tools/cek-sutradara.py <slug> --film` · `python3 tools/qc-teknis.py <mp4> --durasi N` · `python3 tools/cek-visual.py frame <still...>` · `python3 tools/animatic.py <slug>`.
