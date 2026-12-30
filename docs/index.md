# Tinggal ngomong, kipas nurut

![Nenek menyuruh kipas lewat voice note](gambar/voice-note.png)

Nenek kegerahan, kacamatanya entah di mana, dan huruf di HP kecil-kecil. Mengetik satu kalimat saja lama. Padahal di Telegram ada tombol mikrofon:

> **Kalian:** (voice note 1 detik)<br>
> **Bot:** Aku dengar: nyalain kipasnya dong.<br>
> **Bot:** Kipas nyala, sisa 60 menit.

Relay berbunyi klik, dan kipasnya menyala.

## Masalahnya: semuanya masih tulisan

Di [episode 4](https://hendrieepis.github.io/esp32-jadwal-kalimat/), kipasnya sudah paham kalimat bebas dan jadwal mingguan. Tapi servernya cuma mengerti tulisan. Kalau dikirimi voice note, pesannya dibuang.

## Cara yang sering dicoba

| Cara | Kurangnya |
|---|---|
| Memasang mikrofon di ESP32 | perlu modul tambahan, program baru, dan kalian harus berada di dekat alatnya |
| Modul pengenal suara | biasanya cuma mengenal daftar perintah yang tetap |
| Keyboard suara di HP | bisa, tapi tulisannya tetap harus diperiksa lalu dikirim sendiri |
| **Voice note, lalu server yang mengubahnya jadi tulisan** | alatnya tidak diubah sama sekali |

HP kalian sudah punya mikrofon yang bagus. Itu saja yang dipakai.

## Idenya: juru tulis dan penerjemah

Bayangkan sebuah kantor dengan dua meja.

- **Juru tulis** memakai headphone. Dia mendengarkan rekaman, lalu menuliskannya di kertas. Dia tidak tahu apa-apa soal kipas.
- **Penerjemah** membaca kertas itu, lalu mengubahnya jadi perintah. Dia tidak pernah mendengar suaranya.

Penerjemahnya sudah ada sejak episode 1. **Yang baru cuma juru tulisnya.**

![Blok diagram: voice note diunduh server, diubah jadi tulisan, lalu lewat jalan yang sama dengan ketikan](gambar/alur.svg)

## Yang akan kalian pelajari

- mengambil file dari Telegram,
- mengirim file ke layanan AI, bukan cuma teks,
- menangani salah dengar, karena AI yang mendengar juga bisa keliru,
- menambah kemampuan alat tanpa membongkar alatnya.

!!! note "Kapan tidak perlu?"

    Kalian lebih suka mengetik? Versi episode 4 sudah cukup. Di versi ini pun, mengetik tetap bisa.

[Mulai dari yang disiapkan](persiapan.md){ .tombol }
