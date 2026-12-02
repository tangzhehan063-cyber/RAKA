# Film animasi pendek RAKA: sistem produksi (sumber utama sejak 2 Des 2026)

RAKA membuat **film animasi pendek**: cerita, tokoh, ekspresi, sinematografi, animasi, dan suara, di engine GrowKaz (`studio/`, 2D canvas + three.js, deterministik, 24 fps). Alur ada di `WORKFLOW.md`. Dokumen ini berisi pedoman per komponen dan **apa yang benar-benar didukung engine** (kolom "GrowKaz"). Keputusan user menang atas dokumen ini (`KEPUTUSAN.md`).
Format default: 9:16, 1080p, 60-90 dtk. Format lain (16:9, lebih panjang) boleh bila cerita meminta; ubah `config.json`, bukan engine.

## A. Cerita
- **Satu tokoh, satu keinginan, satu hambatan, satu perubahan.** Logline satu kalimat sebelum naskah. Akhir berbeda dari awal (emotional payoff), bukan sekadar berhenti.
- **Genre dan suasana ditentukan per film** (drama, komedi, misteri, horor, fantasi, slice of life). Tidak ada mood bawaan. Genre menentukan irama, cahaya, palet, dan suara (bagian C-F).
- Struktur adegan: pembuka yang menarik di frame 0, eskalasi, titik balik, payoff, penutup. Satu **momen khas** per film. Film pendek boleh membuka pelan; tidak wajib vonis/hook gaya penjelas.
- Narasi (narator) dan dialog ditulis lisan, pendek, lalu lewat skill `anthropic-skills:humanizer`. Fiksi murni tidak memakai research brief dan tidak menyatakan klaim fakta. Bila film menyentuh fakta (sains, sejarah), tulis sumbernya di `story/bible.md`; tanpa angka/studi karangan.
- Kerangka opsional: `brand/kerangka-5s.md` (Stop, Stay, Feel, Finish, Send) sebagai lensa uji, bukan kewajiban.

## B. Karakter
- **Lembar tokoh** di `story/bible.md` (template `templates/film-bible.md`): nama, keinginan, rahasia/kelemahan, postur dan cara jalan, ekspresi khasnya, kostum, satu warna penanda.
- **GrowKaz mendukung:** `drawFigure` dengan `outfit` (top, color, head, face, legs, gloves, kid), `pose` (30+ pose bawaan + pose kustom 11 titik), `expr` (20 ekspresi), `look`, `blink`, `talk`, `bigFace` untuk close-up, `figure3D` untuk shot 3D. Proporsi dan gaya per film: `scale` (`s`), `kid`, sendi kustom lewat objek pose.
- **Tidak harus stickman:** engine menggambar tokoh dari titik/segmen. Variasi (tinggi, gemuk-kurus lewat kostum dan skala, bukan morph) tersedia; bentuk non-stickman (hewan, benda) dibuat sebagai set/prop kode dan **belum punya rig** (lihat G).
- **Konsistensi:** semua adegan memakai satu `cast.js` per proyek; kostum dan warna penanda tidak berubah antaradegan kecuali cerita memintanya. Maskot oranye `#d64a33` boleh dipertahankan sebagai identitas RAKA; bukan wajib bila tokoh film menuntut lain (keputusan per film di G2).

## C. Arah visual
- Pilih **gaya dan palet per film** (`tools/produksi.sh palet`, `brand/palet-emosi.md`): `arctic`, `emerald`, `indigo`, `ember`, `lavender`, `komik*` dst. Satu dunia visual per film; berganti hanya bila cerita berganti dunia.
- Set dan properti: `studio/library/sets/`, `fx2d.js` (facade, door, windowFrame, lampPost, rain, fog...). Set baru ditulis per proyek di `scenes/sets/`; jadi library bila dipakai ≥2 film.
- Cahaya: rim light di tokoh, 60-75% bingkai gelap-tengah untuk drama; terang rata untuk komedi. Cahaya mengikuti suasana, tidak dipaksa low-key.
- Komposisi dan blocking: tokoh di depan area terang, ruang pandang di arah tatapan, zona aman (`tools/safezone.py`).
- Kontinuitas: arah layar, posisi benda, kostum konsisten; keadaan adegan ditulis sebagai fungsi waktu global (contoh `studio/projects/uji-film-gerak-shorts`).

## D. Sinematografi
Tiap gerak kamera punya **alasan naratif** yang ditulis di `story/motion.md`. Pemetaan ke GrowKaz:
| Kebutuhan | Dukungan GrowKaz |
|---|---|
| establishing, wide, medium, close-up (CU), extreme CU | skala `s` tokoh + `cam.z`; `bigFace` untuk CU; insert/macro lewat adegan benda |
| eye-level, low, high angle | **2D:** disimulasikan lewat posisi horizon (`cam.y`), ukuran tokoh, set; **sudut sejati hanya di shot 3D** (`T.dolly/orbit`) |
| pan, tilt, crane | `cam.x`, `cam.y` (parallax `layer(g, cam, depth)`) |
| dolly in/out, push/pull | `cam.z`; 3D: `T.dolly` |
| tracking / camera follow | `cam.x` = posisi tokoh pada waktu `T - jeda` (jeda 0,2-0,4 dtk memberi bobot) |
| rack focus | `blurLayer(g, jumlah, fn)` dengan jumlah berubah menurut waktu pada lapisan latar dan tokoh |
| roll, guncang | `cam.r`, `shake()` (hanya pada benturan) |
| transisi | `cut`, `fade`, `dip`, `dipWhite`, `flash`, `whip`, `zoom`; cut = default |
| letterbox | `bars: scope|wide` |
Kamera diam adalah pilihan sah (tegang, hening, fokus); sebut alasannya. **Catatan konflik lama:** `growkaz-style` dan `brand/dna-video.md` menulis "kamera di setiap shot"; untuk film aturan ini diganti oleh pernyataan ini (lihat `KEPUTUSAN.md` 2 Des).

## E. Animasi
Detail dan cara menerjemahkan ke kode: skill **`motion-intelligence`** (aktif di tahap 6 dan 8). Ringkas: bobot dan momentum, antisipasi, follow-through, overlap, arc, timing dan spacing, tahan (hold), akting wajah dan tubuh, reaksi emosional. Semua deterministik (fungsi dari `t`), tanpa `Math.random`/`Date.now`.

## F. Audio
Audio separuh film. Direncanakan di tahap 5 dan 9:
- **Voice-over/narasi:** Gemini TTS atau ElevenLabs (tanya user, G4); `tools/gemini_tts.py`, `tools/align_teks.py`, `produksi.sh timeline`. Tanpa `[whispering]`. Dialog antar-tokoh = beberapa suara; satu mesin per film kecuali user memutuskan lain.
- **Ambience** (`amb` per shot), **SFX** (`sfx` per shot, `studio/audio/sfx.py`), **foley** = SFX langkah/benda yang jatuh tepat pada gambarnya (SFX 1 frame setelah gambar), **musik** (`@music`, `config.music`) dan **hening** sebagai pilihan.
- Sinkron: gerak penting jatuh pada kata/bunyi yang relevan (`wordTime()`); VO adalah metronom, bukan beat musik. Loudness -14 LUFS ±1,5, true peak ≤ -1 dBTP (`tools/qc-teknis.py`).
- **Belum ada:** pengisi suara multi-tokoh otomatis, lip-sync fonem (hanya `talk` berdasar kata), foley library terpisah (lihat G).

## G. Fitur belum tersedia dan rekomendasi (urut manfaat/biaya)
| # | Kebutuhan film | Kondisi | Rekomendasi |
|---|---|---|---|
| 1 | interpolasi sendi lurus (`blendPose`), gerak lengan kaku | ada, perilaku lurus | **uji dulu** pose antara + kurva per-sendi di proyek (sudah dipakai di benchmark lewat `key()` pada kekuatan blend); engine baru diubah bila benchmark kedua membuktikan perlu |
| 2 | follow-through bagian tubuh (kepala, lengan menyusul) | tidak otomatis | helper di `studio/library/` (`lag(T, delay)`, `damped(T, t0, a, w)`) setelah dipakai ≥2 film; sekarang dihitung manual |
| 3 | bayangan tokoh merespons ketinggian/cahaya | statis | opsi `shadow` fungsi; bukan prioritas |
| 4 | sudut kamera 2D sejati (low/high angle) | hanya di 3D | pakai shot 3D untuk sudut; atau tokoh/set digambar dari sudut itu |
| 5 | tokoh non-manusia (hewan, benda) | tidak ada rig | gambar sebagai prop kode per film; rig baru hanya bila dipakai ≥2 film |
| 6 | lip-sync dan dialog multi-suara | `talk` berdasar kata, satu VO | pecah VO per tokoh + `talkAmount(globalT, from, to)` per tokoh; belum ada alat |
| 7 | `cek-sutradara` menilai kamera komik/non-`cam = {}` | regex | bagian 8 baru memeriksa indikator kode; peningkatan lanjut: parser AST |
| 8 | pratinjau gerak cepat (animatic bergerak) | `animatic.py` hanya timing | render shot pendek berskala 0.25x dari `render.mjs --stills` urut; belum dibuat |
