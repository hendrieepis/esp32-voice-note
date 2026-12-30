# Kalau ada masalah

Buka **Monitor** di PlatformIO dulu. Hampir semua jawabannya ada di sana.

## Voice note-nya bermasalah

| Yang terjadi | Yang dilakukan |
|---|---|
| Ketikan dijawab, voice note didiamkan | servernya masih versi lama. **Deploy**, **Manage deployments**, pensil, **New version** |
| "Suaranya tidak terdengar." | rekamannya kosong atau terlalu pelan. Tahan tombolnya sampai selesai bicara, HP lebih dekat |
| "Voice note paling lama 30 detik." | pendekkan, atau naikkan `LAMA_SUARA` lalu terbitkan versi baru |
| "Untuk setuju, ketik ya atau tekan tombolnya." | memang begitu. [Alasannya di sini](cara-kerja.md#kenapa-ya-tidak-boleh-diucapkan) |
| "Aku dengar" isinya salah, atau bahasa lain | salah dengar. Ulangi di tempat yang lebih sepi, dengan kalimat yang lebih panjang |
| "Aku dengar" benar, tapi kipasnya salah | salah paham. Perjelas kalimatnya, sebutkan "kipas" dan jamnya |
| Mengirim file musik atau video bulat didiamkan | yang dikenali cuma voice note dari tombol mikrofon |
| Tombol ya dan tidak tidak terlihat | ketuk ikon kotak di sebelah kolom pesan, atau ketik saja `ya` |
| Voice note orang lain didiamkan | memang begitu, yang dituruti cuma `ID_PEMILIK` |

## Jadwalnya tidak jalan

| Yang terjadi | Yang dilakukan |
|---|---|
| "Belum ada jadwal." | jadwalnya belum dijawab `ya`, atau kalian mengirim pesan lain sebelum `ya`. Kirim lagi jadwalnya |
| "Tidak ada jadwal yang menunggu jawaban." | sama, kirim lagi jadwalnya, lalu langsung balas `ya` |
| "Jamnya belum diketahui, jadi belum jalan." | alatnya belum tersambung ke internet sejak dinyalakan. Cek Wi-Fi-nya |
| Menyala di jam yang salah, bedanya 1 atau 2 jam | `ZONA` belum sesuai: `WIB-7`, `WITA-8`, atau `WIT-9`. Upload lagi |
| Tidak menyala, padahal jadwalnya benar | tadi dimatikan di tengah rentang yang sama? Dia baru menyala lagi di jadwal berikutnya |
| Jadwal yang lama hilang | jadwal baru memang menggantikan yang lama. Tulis semuanya dalam satu kalimat |
| Jadwal minggu ini jalan di hari yang salah | baca lagi pertanyaan alatnya. "Malam Minggu" itu Sabtu malam |

## Bot-nya menjawab, tapi

| Jawabannya | Yang dilakukan |
|---|---|
| "Paling lama 12 jam sekali menyala. Jadwal tidak diubah." | pendekkan jadwalnya |
| "Baru bisa jadwal yang berulang tiap minggu. Jadwal tidak diubah." | kalimatnya cuma untuk sekali, misalnya "besok". Itu [tantangan di episode 4](https://hendrieepis.github.io/esp32-jadwal-kalimat/tantangan/#3-besok-jam-7-nyalain) |
| "Maaf, tidak paham. Kipas tidak diubah." | sebutkan jam mulainya. Tanpa jam mulai, jadwalnya sengaja ditolak |
| Kalimat jadwal selalu dijawab "tidak paham" | servernya masih versi lama. **Deploy**, **Manage deployments**, pensil, **New version** |
| "Jatah hari ini habis." | tunggu besok, atau naikkan `JATAH_HARIAN` lalu terbitkan versi baru |
| "Saldo AI habis." | isi saldo DeepSeek |
| "AI tidak menjawab. Kipas tidak diubah." | cek `DEEPSEEK_API_KEY` di Script Properties: namanya persis, isinya tanpa tanda kutip |
| "Kipas nyala", padahal kipasnya diam | alat cuma tahu relay-nya. Cek kabel dan colokan kipasnya |

## Bot-nya diam saja

| Di monitor | Yang dilakukan |
|---|---|
| `Wi-Fi terputus.`, atau tidak ada tulisan Wi-Fi | cek `WIFI_NAMA` dan `WIFI_SANDI`. Harus Wi-Fi 2,4 GHz |
| `Server tidak menjawab` | cek internet, dan pastikan `SERVER_URL` berakhiran `/exec`. **Who has access** harus **Anyone** |
| `{"galat":"kartu"}` | `KARTU` harus yang terakhir dibuat, dan `NAMA_ALAT` di `secrets.h` harus sama dengan di `Kode.gs` |
| `{"galat":"pemilik"}` | `ID_PEMILIK` belum diisi |
| `{"galat":"server"}` | biasanya `TOKEN_BOT` salah, atau dua alat memakai satu bot |
| Tidak ada tulisan baru | pesannya dari akun lain, atau sudah lebih dari 2 menit. Kirim lagi |

## Waktu menyiapkan server

| Yang muncul | Yang dilakukan |
|---|---|
| `telegram 401` di log | `TOKEN_BOT` salah salin. Ambil lagi dari BotFather |
| `telegram 409` di log | ada alat atau program lain yang memakai bot yang sama. Matikan dulu |
| "Belum ada pesan" | klik **Run**, lalu langsung kirim pesan ke bot |
| Username bot ditolak | jangan pakai tanda hubung, dan harus berakhiran `bot` |
| Pilihan fungsinya "No functions" | kodenya belum disimpan. Tekan `Ctrl+S` |
| Alamat servernya berubah | kalian memakai **New deployment**. Salin alamat barunya ke `secrets.h`, lalu upload |

Masalah kabel atau upload? Lihat [halaman masalah di episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/masalah/).
