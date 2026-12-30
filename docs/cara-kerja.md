# Cara kerjanya

## Perjalanan satu voice note

1. Kalian mengirim voice note. Rekamannya disimpan **di Telegram**.
2. Alat bertanya ke server, "ada pesan untukku?", sambil menunjukkan kartunya.
3. Server mengambil pesan dari Telegram. Isinya bukan suara, tapi **nomor rekaman** dan lamanya.
4. Server memeriksa: pengirimnya pemilik alat? Tidak lebih dari 30 detik? Jatah hari ini masih ada?
5. Nomornya ditukar dengan file rekamannya.
6. File itu dikirim ke layanan suara DeepSeek, dan pulang sebagai tulisan.
7. Bot membalas `Aku dengar: ...`
8. Tulisannya masuk ke penerjemah yang sama dengan pesan ketikan.
9. Alat menerima perintah, misalnya `{"kipas":"nyala","menit":60}`.

Mirip penitipan barang. Yang dibawa cuma nomornya, dan barangnya baru diambil kalau diperlukan.

## Yang diterima alat selalu sama

| Yang kalian kirim | Yang diterima alat |
|---|---|
| ketikan "nyalain dong" | `{"kipas":"nyala","menit":60}` |
| voice note "nyalain dong" | `{"kipas":"nyala","menit":60}` |

Alatnya tidak tahu bedanya. Karena itu program di ESP32-C6 tidak perlu diubah, dan tidak perlu mikrofon.

Ini untungnya menaruh otaknya di server: mau tambah pintar, alatnya tidak perlu dibongkar.

## Kenapa ada "Aku dengar"?

Waktu mengetik, salah ketik kelihatan di layar. Waktu ngomong, tidak ada yang kelihatan. Kalau kipasnya salah menurut, kalian tidak tahu apakah AI salah **dengar** atau salah **paham**.

Dengan baris itu, bedanya langsung jelas:

| Baris "Aku dengar" | Kipasnya | Artinya |
|---|---|---|
| benar | benar | beres |
| salah | salah | salah dengar: ulangi, HP lebih dekat |
| benar | salah | salah paham: perjelas kalimatnya |

## Kalau salah dengar

Kami menguji 13 kalimat perintah, dengan suara buatan komputer dan bunyi kipas tiruan:

| Keadaan | Perintahnya benar |
|---|---|
| Tanpa bunyi lain | 13 dari 13 |
| Kipas agak jauh | 13 dari 13 |
| Kipas keras, hampir sekeras suaranya | 10 dari 13 |

Dua contoh yang meleset waktu kipasnya keras:

| Diucapkan | Terdengar | Yang terjadi |
|---|---|---|
| matiin dong | 啊，电影呢？ (bahasa Mandarin) | ditolak, karena tidak ada hubungannya dengan kipas |
| malam Minggu gak usah | malam **itu** enggak usah | jadwalnya salah hari |

Yang kedua lebih berbahaya, karena kalimatnya tetap masuk akal. Untungnya jadwal selalu ditanyakan dulu. **Baca harinya sebelum menekan ya.**

## Kenapa "ya" tidak boleh diucapkan?

Katanya terlalu pendek. Di percobaan kami, "ya" yang diucapkan ditulis `Yeah`, dan waktu ada bunyi kipas hasilnya kosong.

Padahal "ya" itu satu-satunya pagar sebelum jadwal dipakai. Jadi pagarnya tidak dititipkan ke suara: harus lewat **tombol atau ketikan**.

Sebaliknya, "batal" boleh diucapkan. Kalau ternyata salah dengar, akibatnya cuma jadwal yang tidak jadi dipakai.

## Berapa biayanya?

Satu voice note memakai DeepSeek dua kali: sekali untuk suara, sekali untuk menerjemahkan.

Untuk suaranya saja, 1.000 voice note yang masing-masing 5 detik biayanya kurang dari 0,20 dolar, dengan harga Desember 2026. Harganya bisa berubah, jadi cek di [situs DeepSeek](https://api-docs.deepseek.com/).

Yang tidak memakai saldo sama sekali: voice note dari orang lain, dan yang lebih dari 30 detik.

[Bedah kode servernya](kode-server.md){ .tombol }
