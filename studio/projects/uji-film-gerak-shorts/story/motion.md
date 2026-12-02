# Motion spec: benchmark gerak (uji-film-gerak)
Maksud cerita: seorang pria memindahkan kotak yang terlalu berat, lega, lalu melihat sesuatu di luar bingkai. Tidak ada VO; semua terbaca dari gerak.

| Shot | Detik | Framing / sudut | Aksi dan niat | Bobot | Timing / spacing | Follow-through & overlap | Kamera (alasan) | Tahan |
|---|---|---|---|---|---|---|---|---|
| s01 | 0-3 | wide, eye-level | tokoh menatap kotak; ragu | - | napas pelan, kepala menoleh 0,5 dtk lebih dulu dari badan | mata mendahului kepala | dorong 2% (perhatian ke kotak) | tahan 1,2 dtk sebelum bergerak |
| s02 | 3-7,5 | medium, sedikit low | jongkok, antisipasi, angkat | kotak berat: tersendat di 25%, ragu, lalu terangkat | antisipasi 0,6 dtk (lambat), tersendat 0,7 dtk, naik ease-in-out | kotak melorot terlambat setelah tangan berhenti | tilt ke atas mengikuti kotak dengan jeda | tahan 0,4 dtk setelah terangkat |
| s03 | 7,5-11,5 | medium, tracking | berjalan membawa kotak | bobot di langkah (bob lebih dalam), tubuh condong | percepatan lalu perlambatan, langkah tanpa selip | - | kamera mengikuti dengan jeda ±0,35 dtk | - |
| s04 | 11,5-15 | medium, sedikit high | menurunkan kotak, lepas, lega | kotak mendarat memantul kecil, debu | turun ease-in, mendarat cepat, bangkit dengan overshoot | pantulan teredam kotak; debu menyusul | goyang kecil 0,25 dtk hanya saat benturan | tahan 1,2 dtk (napas lega) |
| s05 | 15-19 | close-up, eye-level | menatap ke bawah, mata melirik, lalu terkejut | - | mata mendahului kepala 0,25 dtk, reaksi terlambat 0,4 dtk setelah lirik | kepala menyusul mata | dorong 6% + rack focus ke arah pandang (alasan: fokus pindah ke apa yang dilihat) | tahan 1,5 dtk di reaksi akhir |

Batas penilaian otomatis: `tools/cek-sutradara.py` hanya memeriksa indikator di kode (kunci pose, easing, kurva kamera, tahan, overshoot, pantulan). Kualitas acting dinilai dengan mata lewat contact sheet.
