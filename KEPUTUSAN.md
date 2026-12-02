# Keputusan user yang berlaku (satu sumber kebenaran)
Tambahkan baris baru di bawah, jangan mengedit yang lama (beri tanggal). Bila dokumen lain bertentangan, file ini menang.

| Tanggal | Keputusan | Sumber |
|---|---|---|
| 9 Nov | Posisi caption baku: pusat y=1344, maks 3 kata | `CLAUDE.md` |
| 11 Nov | Hasil jadi (MP4, cover, info) di Google Drive; GitHub hanya aset yang bisa dipakai ulang | `CLAUDE.md` |
| 12 Nov | Tanpa bisikan di VO; puncak emosi = hening + teks diketik | `CLAUDE.md` langkah 2 |
| 12 Nov | Mode cepat konfirmasi: ACC wajib hanya di 2 titik (naskah dan contact sheet), berlaku semua channel | `WORKFLOW.md` |
| 12 Nov | Hemat ElevenLabs: 1 take, naskah final dulu, revisi per kalimat, 1 flow per video | `CLAUDE.md` |
| 13 Nov | Sebelum VO final selalu tanya user: Gemini TTS atau ElevenLabs; suara tidak dipilih Claude | `CLAUDE.md` langkah 2 |
| 13 Nov | Zona aman: satu sumber angka di `tools/safezone.py` | `CLAUDE.md` |
| 13 Nov | Animatic ringan: `python3 tools/animatic.py <slug>` dicek sebelum kode adegan | `WORKFLOW.md` langkah 5 |
| 13 Nov | Workflow Gemini TTS hanya manual (`workflow_dispatch`), tidak otomatis saat push | `.github/workflows/gemini-tts.yml` |
| 14 Nov | Skill `sutradara` diporting dari Channel-Penjelasan ke RAKA; `tools/cek-sutradara.py` dan `tools/cek-visual.py` memeriksa ritme, kamera, suara, palet, warna | `.claude/skills/sutradara/SKILL.md` |
| 14 Nov | Engine tetap GrowKaz (bukan Remotion); gaya rumah `lembut` untuk video baru | `STATUS.md`, `brand/palet-emosi.md` |
| 16 Nov | Setiap video selesai: PR ke `main` lalu Claude langsung merge sendiri (semua channel); rollback lewat Revert PR | `CLAUDE.md`, `WORKFLOW.md` |
| 23 Nov | Reengineering sistem (arahan user): strategi v2 (6 pilar), workflow 18 langkah dengan 5 gerbang ACC, 7 skill baru, riset Tier 1 wajib, QC teknis+konten, analitik+eksperimen; loop/ending beres/kalimat tanda tangan/3D/freeze tidak lagi wajib. Provider VO tidak berubah; commit/push hanya dengan izin | `WORKFLOW.md`, `CLAUDE.md` |
| 23 Nov | Reset formula #17: vonis di awal, 25–40 dtk, satu ide, style komik terang; Gemini TTS dibuat Claude sendiri bila dipilih | `STATUS.md` |
| 2 Des | Arah baru (user): film animasi pendek studi tokoh (fiksi, narator, library GrowKaz penuh: cahaya sinematik, rim light, latar depan buram, 3D, freeze) berdampingan dengan video penjelas; bagian riset di video penjelas harus bervariasi (bukan batang/stempel sama tiap video); gaya komik dinilai "jelek" untuk video Masuk Kamar. Film fiksi murni tanpa klaim fakta tidak memakai research brief. Peringatan: perubahan ini belum diuji retensi | `naskah/tukang-parkir.md`, `STATUS.md` |
| 2 Des | Edge TTS (`id-ID-ArdiNeural`, `--proxy`) dipakai sekali sebagai pengecualian saat kuota Gemini habis (video QRIS); aturan Gemini/ElevenLabs tetap default | `STATUS.md` |
| 2 Des | Refocus (arahan user): RAKA menjadi **sistem produksi film animasi pendek** (karakter, cerita, sinematografi, animasi, audio) di GrowKaz; Explainer tidak lagi alur aktif (diarsipkan di `archive/`, tidak dihapus); workflow 12 tahap dengan 5 gerbang; Motion Intelligence diaktifkan **hanya untuk film** (tahap 6 dan 8) setelah benchmark; untuk film "kamera di setiap shot", hook vonis, loop, dan fakta riset wajib tidak berlaku (kamera diam sah bila beralasan). Dikerjakan di cabang `claude/refocus-short-film`, lewat PR | `CLAUDE.md`, `WORKFLOW.md`, `brand/film-pendek.md`, `research/motion-intelligence-film.md` |
