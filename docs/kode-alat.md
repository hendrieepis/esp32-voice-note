# Kode alat: tidak ada yang berubah

Program di ESP32-C6 sama persis dengan episode 4. Halaman ini menjelaskan **kenapa bisa begitu**. Mau membedah semuanya, dari jadwal sampai relay? Bacalah [bedah kode alat di episode 4](https://hendrieepis.github.io/esp32-jadwal-kalimat/kode-alat/).

| File | Isinya |
|---|---|
| `include/jadwal.h` | menyimpan dan menghitung jadwal |
| `include/perintah.h` | memeriksa jawaban dari server |
| `src/main.cpp` | Wi-Fi, relay, tombol, dan jam |

## 1. Alat cuma mengenal perintah

Semua yang bisa dilakukan alat tertulis di `include/perintah.h`:

```cpp
enum Aksi { TOLAK, NYALA, MATI, CEK, JADWAL, KELAMAAN, SEKALI, YA, BATAL, LIHAT, HAPUS };
```

Tidak ada "suara" atau "ketikan" di situ. Dari mana pun asalnya, sampai di alat bentuknya salah satu dari daftar ini.

## 2. "Kosong" berarti lewati

```cpp
    if (j["kosong"] | false) continue;  // tidak ada pesan, tanya lagi
```

Baris ini dibuat untuk keadaan tidak ada pesan. Sekarang baris yang sama juga dipakai waktu server sudah menjawab sendiri, misalnya "Suaranya tidak terdengar".

Ada untungnya lagi: jadwal yang sedang menunggu jawaban **tidak hilang**. Kalian telanjur mengucapkan "ya", disuruh menekan tombol, lalu tombolnya tetap berlaku.

## 3. Galatnya juga sudah dikenal

```cpp
    if (galat == "jatah") balas = "Jatah hari ini habis.";
    else if (galat == "saldo") balas = "Saldo AI habis.";
    else if (galat == "ai" || galat == "sibuk" || galat == "kunci") balas = "AI tidak menjawab. Kipas tidak diubah.";
```

Layanan suara memakai nama galat yang sama dengan penerjemahnya. Jadi alat sudah tahu harus menjawab apa.

## 4. Tetap diperiksa di alat

```cpp
      Perintah p = periksa(jawaban.c_str());  // tetap diperiksa lagi di alat
```

Servernya bertambah pintar, tapi alatnya tetap tidak percaya begitu saja. Batas 480 menit, 12 jam sekali jadwal, dan 6 rentang tetap berlaku untuk perintah lewat suara.

## Pelajarannya

Pisahkan **yang sering berubah** dari **yang harus stabil**.

- Cara memahami kalian sering berubah, jadi ditaruh di server. Menggantinya cukup menempel kode.
- Cara menyalakan relay jarang berubah, jadi ditaruh di alat. Alat yang sudah terpasang di plafon tidak perlu diturunkan.

[Coba tantangannya](tantangan.md){ .tombol }
