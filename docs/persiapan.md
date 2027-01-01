# Yang disiapkan

| Barang | Keterangan |
|---|---|
| Papan relay ESP32-C6 | relay di pin 19 dan tombol BOOT di pin 9, sama seperti episode 1 dan 3 sampai 5 |
| Kabel USB data | kabel yang cuma untuk mengisi daya tidak bisa dipakai |
| Akun Telegram di HP | untuk membuat bot dan merekam voice note, gratis |
| Akun Google | untuk servernya, gratis |
| Kunci DeepSeek dan sedikit saldo | kuncinya sama untuk suara dan tulisan. Kalau belum punya, ikuti [langkah 2 di episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/langkah/#2-buat-kunci-deepseek) |
| VS Code dan PlatformIO | kalau belum ada, ikuti [langkah 0 di episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/langkah/#0-pasang-alatnya-sekali-saja) |
| Wi-Fi 2,4 GHz | dipakai waktu menerima perintah, dan sebentar setelah listrik mati untuk mengambil jam |

**Tidak perlu mikrofon.** Yang merekam HP kalian.

Tipe ESP32 lain juga bisa, tapi `PIN_RELAY`, `PIN_TOMBOL`, dan isi `platformio.ini` harus disesuaikan.

## Pilih jalan kalian

| Keadaan kalian | Mulai dari |
|---|---|
| Baru mulai di episode ini | [langkah 1](langkah.md#1-ambil-programnya), kerjakan semuanya |
| Alat episode 5 sudah jalan | [jalan pintas](langkah.md#jalan-pintas-dari-episode-5), cuma mengganti isi server. Alatnya tidak disentuh |
| Alat episode 4 sudah jalan | [jalan pintas episode 5](https://hendrieepis.github.io/esp32-jadwal-kalimat/langkah/#jalan-pintas-dari-episode-4) dulu, lalu kembali ke sini |

## Istilah yang akan muncul

| Istilah | Artinya di sini |
|---|---|
| **Server** | program kecil di Google yang memegang rahasia dan berbicara dengan AI |
| **Kartu** | kode panjang yang dibawa alat, supaya server tahu itu alat kalian |
| **JSON** | cara menulis data yang gampang dibaca program, misalnya `{"kipas":"mati"}` |
| **ASR** | *automatic speech recognition*, layanan yang mengubah suara jadi tulisan |
| **Ogg** | bentuk file voice note Telegram |
| **NTP** | cara alat bertanya jam yang tepat lewat internet |

!!! warning "Hati-hati"

    - **Jangan dipakai untuk kompor, pemanas, atau kunci pintu.** AI bisa salah dengar.
    - **Jangan menyebut password di voice note.** Rekamannya melewati Telegram, Google, dan DeepSeek.
    - **Kipas listrik PLN?** Jangan menyentuh papannya waktu tersambung. Untuk belajar, pakai kipas USB.

[Lanjut ke langkah demi langkah](langkah.md){ .tombol }
