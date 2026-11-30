# Formula naskah DIALOG + NARATOR (usulan 30 Nov 2026, menunggu ACC user)

Pemicu: user menilai video terakhir flop dan minta naskah dibuat seolah-olah benar ada dialog dan narator, tidak hanya narator.

## Masalah di naskah lama
Sejak #21, naskah sebenarnya sudah memuat kutipan ("Dioo! Itu rumah disapu!"), tetapi **semuanya dibacakan satu suara (Charon)**. Hasilnya penonton mendengar orang *bercerita tentang* kejadian, bukan *melihat* kejadiannya. Di TikTok Indonesia, format yang biasa ditonton sampai habis adalah skit: orang saling sahut. Satu suara monoton selama 70-80 dtk juga tidak memberi pergantian pola.

Catatan jujur: data #17-#23 belum masuk `analitik/video.csv`. "Flop" belum terukur, jadi belum jelas apakah naskah penyebabnya. Sejak #17 ada tiga hal lain yang ikut berubah: gaya komik (dua pemenang #10/#12 bergaya lembut/arctic), durasi naik lagi dari 47 ke 79 dtk, dan format Potong di Puncak. Supaya hasil uji ini terbaca, **video dialog pertama hanya mengubah naskah/suara**: gaya komik dan durasi ±60 dtk tetap.

## Ide inti: narator yang bisa didengar dan dibantah tokoh
Polanya diambil dari dalang dan punakawan wayang (dalang bercerita, tokoh bisa menyela), dan dari komik itu sendiri: **kotak narasi** (persegi, di tepi panel) beda dengan **balon bicara** (bulat, ada ekor ke tokoh). Style komik RAKA sudah cocok dengan konvensi ini.

Narator RAKA bukan pengisi suara latar. Ia punya kuasa **menghentikan waktu** ("Tahan."), dan tokoh **sadar** sedang dihentikan, lalu membantah ("Lho, saya kan disuruh!"). Riset masuk sebagai **jawaban atas bantahan tokoh**, bukan kuliah. Efeknya:
1. Pergantian suara tiap 2-5 dtk berfungsi sebagai pemutus pola (retensi).
2. Penonton memihak, ke tokoh atau ke narator. Itu bahan komentar (komentar #10-#23 masih 0-2).
3. Fakta terasa sebagai bagian cerita, karena ada yang membutuhkannya di layar.

## Aturan
| Aturan | Isi |
|---|---|
| Suara | Maks. **3 suara** per video: NARATOR (Charon, identitas channel) + 1-2 tokoh. Lebih dari 3 membingungkan karena stickman tidak punya mulut. |
| Porsi | Tokoh ≥ 55% waktu bicara, narator ≤ 45% (`dialog_tts.py` mencetak porsinya). Narator maks. **2 kalimat berturut-turut** sebelum tokoh menyela. |
| Kalimat pertama | Diucapkan **tokoh**, di tengah konflik. Narator tidak membuka video. |
| Fakta | Hanya narator yang membawa klaim riset (atau tokoh yang membaca layar, dengan sumber yang sama). Tokoh boleh salah atau bias, dan itu sengaja, tapi tiap klaim keliru harus dikoreksi narator dengan sumber dari kolom "boleh dikatakan" di brief. |
| Baris tokoh | Pendek, lisan, maks. 10 kata. Arahan akting ditulis di kurung: `DIO (kesal, menggerutu): ...` |
| Ending | Kalimat terakhir milik **tokoh**, menghadap penonton (pertanyaan pihak atau celetukan). Narator tidak menutup dengan moral. |
| Visual | Tiap baris tokoh: tokoh yang bicara bergerak (angguk/tangan), yang lain diam. Warna caption per pembicara (`captionSpeakers`), narator putih. Saat narator menghentikan waktu: frame beku + kotak narasi komik. Posisi caption tetap baku (`tools/safezone.py`). |
| Durasi | 55-65 dtk (pemenang #10/#12 = 62-69 dtk). Dialog lebih padat dari narasi, jadi ±170 kata cukup. |

## Tiga bentuk (dirotasi supaya opening tetap berganti, aturan 27 Nov)
1. **Narator Menghentikan Waktu**: skit, lalu FREEZE di puncak konflik, lalu debat narator dan tokoh (riset), lalu waktu jalan lagi dan tokoh mencoba cara lain. Ini pengganti langsung Potong di Puncak: titik TERPUTUS sekarang punya pelaku.
2. **Suara di Kepala**: mekanisme riset jadi tokoh kecil di kepala (mis. REAKTANSI yang teriak "JANGAN MAU!"). Narator hanya masuk sekali untuk menyebut nama studi. Cocok untuk topik bias/kebiasaan.
3. **Skit Murni + Satu Kotak**: 45 dtk dialog tanpa narator, lalu satu kotak narasi berisi fakta dan sumber, lalu satu baris tokoh terakhir. Paling dekat dengan skit TikTok biasa, paling sedikit penjelasan.

Usulan urutan uji: bentuk 1 dulu (paling dekat dengan yang sudah jalan), lalu 3, lalu 2. Satu bentuk per video, variabel lain tetap.

## Produksi suara
`tools/dialog_tts.py` membuat VO per baris dengan suara berbeda (Gemini, provider yang sudah dipakai), menggabungkan, dan langsung menghasilkan `words.json` (dengan kolom speaker), `lines.json`, dan `speakers.json` untuk `captionSpeakers` di config. Revisi satu baris hanya membuat ulang baris itu (cache hash). Format file naskah ada di docstring alat. Bila memilih ElevenLabs, baris tetap dibuat terpisah per suara (seperti #6), 1 take, setelah naskah final.

Kandidat suara Gemini (cek dengan telinga dulu): narator Charon; tokoh muda laki-laki Puck/Fenrir; perempuan dewasa (ibu, atasan) Kore/Gacrux; teman sebaya perempuan Leda/Aoede.

## Contoh: "Disuruh Jadi Males" dalam formula baru (bentuk 1)
Bandingkan dengan `naskah/disuruh-jadi-males-tts.md` (satu suara). Fakta sama persis (Brehm 1966; Chartrand, Dalton & Fitzsimons 2007), tidak ada klaim baru. File siap TTS: `naskah/contoh-dialog-disuruh-males.md`.

```
IBU (teriak dari dapur, kesal): Dioo! Rumah disapu! Main HP mulu!
DIO (kaget, sapu masih di tangan): Bu, ini aku lagi nyapu...
IBU (makin keras): Jangan cuma dipegang sapunya!
DIO (menggerutu, kesal): Ya udah. Nggak jadi.
NARATOR (tenang, datar, menghentikan waktu): Tahan.
DIO (bingung, celingukan): Eh? Siapa itu?
NARATOR: Dari semalam kamu udah niat nyapu. Kenapa sapunya ditaruh?
DIO (membela diri): Ya karena disuruh! Jadi males.
NARATOR: Itu ada namanya. Tahun seribu sembilan ratus enam puluh enam, psikolog Jack Brehm nyebutnya reaktansi.
NARATOR: Begitu kebebasan milih terasa diambil, kita pengen ngerebutnya balik. Kadang caranya, ngelakuin kebalikannya.
DIO (lega, merasa menang): Tuh kan. Bukan salahku.
NARATOR: Belum selesai. Tahun dua ribu tujuh, peneliti di Duke nampilin nama orang terdekat ke peserta. Cepet banget, nggak kebaca sadar.
NARATOR: Yang dapet nama orang yang pengen mereka kerja keras, hasil tes katanya malah lebih jelek.
DIO (pelan, mulai sadar): Jadi aku ngelawan Ibu... tanpa sadar?
NARATOR: Dan sapunya tetap belum kepegang.
DIO (mikir, lalu mantap): Oke. Besok aku duluan.
IBU (pagi berikutnya, dari dapur): Dioo!
DIO (cepat, ceria): Iya, Bu! Aku mulai dari kamar dulu, ya!
IBU (heran, curiga): ...Tumben.
DIO (ke kamera, nyengir): Kalian tim siapa? Ibu, atau aku?
```
Catatan kejujuran: "mulai duluan, pilih urutan sendiri" tetap inferensi dari teori Brehm, bukan hasil studi; di naskah ini yang mengucapkannya tokoh, bukan narator, jadi tidak disajikan sebagai temuan.
