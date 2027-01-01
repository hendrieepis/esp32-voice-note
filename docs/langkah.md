# Langkah demi langkah

Kerjakan berurutan. Tiap langkah ada tanda berhasilnya, jadi kalau macet, kalian tahu macetnya di mana.

Alat episode 5 sudah jalan? Langsung ke [jalan pintas](#jalan-pintas-dari-episode-5).

| Langkah | Hasilnya |
|---|---|
| [1. Ambil programnya](#1-ambil-programnya) | kodenya ada di laptop |
| [2. Buat bot](#2-buat-bot) | alatnya punya kotak surat |
| [3. Buat proyek servernya](#3-buat-proyek-servernya) | kodenya ada di Google |
| [4. Simpan kunci dan token](#4-simpan-kunci-dan-token) | rahasianya di server |
| [5. Cari nomor kalian](#5-cari-nomor-kalian) | cuma kalian yang dituruti |
| [6. Buat kartu](#6-buat-kartu) | alatnya punya kartu |
| [7. Terbitkan servernya](#7-terbitkan-servernya) | server punya alamat |
| [8. Isi secrets.h dan upload](#8-isi-secretsh-dan-upload) | alat tahu ke mana bertanya |
| [9. Coba dengan ketikan](#9-coba-dengan-ketikan) | jalan yang lama terbukti beres |
| [10. Kirim voice note](#10-kirim-voice-note) | **klik! kipasnya nurut pada suara** |
| [11. Buat jadwal dengan suara](#11-buat-jadwal-dengan-suara) | jadwalnya disetujui lewat tombol |
| [12. Coba di tempat berisik](#12-coba-di-tempat-berisik) | kalian tahu batasnya |

## 1. Ambil programnya

1. Di VS Code, tekan `Ctrl+Shift+P`, ketik `Git: Clone`, lalu tekan Enter.
2. Tempel alamat ini, lalu tekan Enter: `https://github.com/hendrieepis/esp32-voice-note.git`
3. Pilih folder tempat menyimpannya, lalu klik **Open**.

**Berhasil kalau** di sisi kiri terlihat folder `include`, `server`, dan `src`.

## 2. Buat bot

Bot itu akun Telegram khusus untuk alat. Membuatnya cukup dengan mengobrol.

1. Di Telegram, cari **BotFather** yang bercentang biru, lalu kirim `/newbot`.
2. Kirim nama botnya, bebas. Misalnya `Kipas Kamar`.
3. Kirim username-nya. Harus berakhiran `bot`, dan cuma boleh huruf, angka, dan garis bawah. Misalnya `nama_kalian_bot`.
4. BotFather membalas dengan token, bentuknya seperti ini:

        Done! Congratulations on your new bot.
        Use this token to access the HTTP API:
        1234567890:HURUF-DAN-ANGKA-PANJANG

5. Buka bot kalian lewat link `t.me/...` di balasan itu, lalu tekan **Start**.

**Berhasil kalau** obrolan dengan bot kalian terbuka. Botnya belum menjawab, dan itu wajar.

**Ditolak "Sorry, this username is invalid"?** Biasanya karena tanda hubung. `nama-kalian-bot` ditolak, `nama_kalian_bot` boleh.

**Tokennya rahasia.** Yang memegangnya bisa membaca pesan dan membalas atas nama bot kalian. Telanjur tersebar? Kirim `/revoke` ke BotFather, lalu pakai token yang baru.

## 3. Buat proyek servernya

1. Buka [script.google.com](https://script.google.com/), lalu klik **New project**.

    ![Tombol New project](gambar/01-proyek-baru.png)

2. Klik "Untitled project" dan beri nama, misalnya `esp32-ai-telegram`.
3. Hapus semua isi `Code.gs` sampai kosong.

    ![Code.gs yang sudah dikosongkan](gambar/02-kosongkan.png)

4. Tempel semua isi `server/Kode.gs`, lalu tekan `Ctrl+S`.

**Berhasil kalau** tulisan "Unsaved changes" hilang.

## 4. Simpan kunci dan token

1. Klik **Project Settings**, ikon gerigi di sisi kiri.

    ![Menu Project Settings](gambar/03-project-settings.png)

2. Gulir ke paling bawah, sampai **Script Properties**, lalu klik **Add script property**.
3. Isi dua baris. Nama di kolom **Property** harus persis, dan **Value** tanpa tanda kutip:

    | Property | Value |
    |---|---|
    | `DEEPSEEK_API_KEY` | kunci DeepSeek |
    | `TOKEN_BOT` | token dari BotFather |

    ![Mengisi DEEPSEEK_API_KEY dan TOKEN_BOT, isinya ditutup](gambar/04-rahasia.png)

4. Klik **Save script properties** (5).

**Kenapa tidak ditulis di kode?** Kode sering disalin, dibagikan, atau masuk screenshot. Kalau terpisah, rahasianya tidak ikut.

## 5. Cari nomor kalian

Siapa saja bisa mengirim pesan ke bot kalian. Jadi server perlu tahu nomor Telegram kalian, supaya yang lain diabaikan.

1. Klik ikon `< >` untuk kembali ke kode (1). Buka pilihan fungsi di sebelah **Debug**, lalu pilih **lihatPengirim** (2).

    ![Memilih lihatPengirim](gambar/05-lihat-pengirim.png)

2. Klik **Run**.

    ![Tombol Run](gambar/06-run.png)

3. Google meminta izin, jadi klik **Review permissions**, lalu pilih akun kalian.

    ![Tombol Review permissions](gambar/07-review.png)

4. Muncul "Google hasn't verified this app"? Pastikan email yang tertulis email kalian sendiri. Klik **Advanced**, lalu **Go to esp32-ai-telegram (unsafe)**.

    ![Peringatan aplikasi belum diverifikasi, emailnya ditutup](gambar/08-belum-diverifikasi.png)

    **Kenapa muncul?** Karena program ini belum didaftarkan ke Google. Aman, karena yang membuat kalian sendiri. Kalau emailnya milik orang lain, jangan dilanjutkan.

5. Izin yang diminta cuma **Connect to an external service**, yaitu untuk menghubungi Telegram dan DeepSeek. Klik **Continue**.

    ![Izin Connect to an external service](gambar/09-izin.png)

6. Sekarang kirim `halo` ke bot kalian. Fungsinya menunggu 20 detik. Terlewat? Klik **Run** lagi, lalu kirim lagi.
7. Nomor kalian muncul di **Execution log**, setelah nama kalian. Salin angkanya.

    ![Nomor pengirim di Execution log, ditutup](gambar/10-nomor.png)

    Di log kalian ada dua baris tambahan di atasnya: nama bot, dan tulisan "Menunggu". Pastikan nama botnya benar.

8. Kembali ke **Project Settings**, tambahkan satu baris lagi: `ID_PEMILIK`, isinya angka tadi. Klik **Save script properties**.

    ![Script Properties dengan ID_PEMILIK](gambar/11-id-pemilik.png)

**Berhasil kalau** di Script Properties sekarang ada tiga baris.

**Muncul `telegram 401`?** Tokennya salah salin. Ambil lagi dari BotFather, lalu perbaiki `TOKEN_BOT`.

## 6. Buat kartu

1. Kembali ke kode, pilih fungsi **buatKartu**, lalu klik **Run**.
2. Salin kode panjang setelah `Kartu untuk kamar-adit:`.

    ![Kartu di Execution log, nomornya ditutup](gambar/12-kartu.png)

**Berhasil kalau** kartunya muncul di **Execution log**.

Kartunya telanjur masuk screenshot? Jalankan `buatKartu` sekali lagi. Yang lama langsung tidak berlaku.

## 7. Terbitkan servernya

1. Klik **Deploy**, lalu **New deployment**.

    ![Menu New deployment](gambar/13-new-deployment.png)

2. Klik gerigi di sebelah **Select type** (1), pilih **Web app** (2).
3. **Execute as** diisi **Me** (3), dan **Who has access** diisi **Anyone** (4). Lalu klik **Deploy** (5).

    ![Pengaturan deployment, emailnya ditutup](gambar/14-deploy.png)

4. Salin **Web app URL** yang berakhiran `/exec`, lalu klik **Done**.

    ![Web app URL, alamatnya ditutup](gambar/15-alamat.png)

**Berhasil kalau** kalian punya alamat yang diawali `https://script.google.com/macros/s/`.

**Kenapa Anyone?** ESP32 tidak bisa login Google. Jadi siapa saja boleh mengetuk, tapi yang tidak punya kartu tidak dibukakan.

**Mau membagikan screenshot?** Tutup juga **Deployment ID**, bukan cuma URL-nya. Isinya sama dengan alamat server kalian.

## 8. Isi secrets.h dan upload

1. Di folder `include`, salin `secrets.example.h` menjadi `secrets.h`.
2. Isi kelimanya, tanda kutipnya jangan dihapus:

        #define WIFI_NAMA "Wi-Fi rumah"
        #define WIFI_SANDI "password-nya"
        #define SERVER_URL "https://script.google.com/macros/s/.../exec"
        #define NAMA_ALAT "kamar-adit"
        #define KARTU "kode panjang dari langkah 6"

3. Simpan, sambungkan papannya, lalu **Upload** dari PlatformIO dan buka **Monitor**.
4. Tidak tinggal di zona WIB? Sebelum upload, ubah satu baris di `src/main.cpp`:

        const char ZONA[] = "WIB-7";  // WITA-8 atau WIT-9, sesuai tempat alatnya

    Tandanya memang minus. Itu cara penulisan zona waktu di ESP32, bukan salah ketik.

**Berhasil kalau** di monitor muncul `Wi-Fi tersambung. Kirim pesan ke bot kalian.`

`NAMA_ALAT` di sini harus sama dengan yang di `Kode.gs`. Token bot dan nomor Telegram kalian **tidak** diisi di sini.

## 9. Coba dengan ketikan

Pastikan dulu jalan yang lama beres. Ketik ke bot:

> nyalain kipasnya

**Berhasil kalau** relay berbunyi klik dan botnya menjawab `Kipas nyala, sisa 60 menit.`

**Kenapa tidak langsung voice note?** Kalau nanti suaranya gagal, kalian sudah tahu yang salah pasti bagian suara, bukan Wi-Fi, kartu, atau bot.

## 10. Kirim voice note

1. Buka obrolan dengan bot kalian di HP. Kotak pesannya harus kosong, supaya tombol mikrofonnya muncul.
2. **Tahan** tombol mikrofon, ucapkan `matiin dong`, lalu lepas.
3. Tunggu balasannya. Ada dua:

> Aku dengar: matiin dong.<br>
> Kipas mati.

**Berhasil kalau** baris pertama sama dengan yang kalian ucapkan, dan relay-nya berbunyi klik.

**Yang muncul ikon kamera?** Ketuk sekali, nanti berubah jadi mikrofon.

**Tulisannya beda sedikit?** Tidak apa-apa. Huruf besar, titik, atau "nggak" yang ditulis "enggak" tetap dipahami penerjemahnya.

Coba juga bertanya:

> kipasnya masih nyala nggak?

## 11. Buat jadwal dengan suara

Tahan mikrofonnya, lalu ucapkan dalam satu napas:

> tiap malam jam sepuluh nyalain, matiin pas subuh, tapi malam Minggu enggak usah

Botnya mengulang apa yang didengar, lalu bertanya:

> Jadwalnya begini?<br>
> \- Senin, Selasa, Rabu, Kamis, Jumat, Minggu: 22.00 sampai 04.30 besoknya<br>
> Balas ya atau tidak.

Di bawah obrolan muncul dua tombol: **ya** dan **tidak**. Cocokkan harinya dulu, baru tekan.

**Berhasil kalau** tombolnya muncul, dan setelah ditekan botnya menjawab `Jadwal dipakai.` atau `Batal. Jadwal tidak diubah.`

Sekarang coba **ucapkan** "ya" lewat voice note. Botnya harus menjawab `Untuk setuju, ketik ya atau tekan tombolnya.` Itu disengaja, dan [alasannya di sini](cara-kerja.md#kenapa-ya-tidak-boleh-diucapkan).

## 12. Coba di tempat berisik

1. Berdiri di dekat kipas yang sedang menyala, lalu kirim voice note `matiin dong`.
2. Baca baris "Aku dengar". Masih benar?
3. Kipasnya lebih kencang, atau HP-nya lebih jauh dari mulut. Coba lagi.

**Berhasil kalau** kalian sudah tahu seberapa berisik yang masih aman di kamar kalian.

**Salah dengar?** Ulangi dengan HP lebih dekat ke mulut, dan pakai kalimat yang lebih panjang. "Tolong matiin kipasnya" lebih mudah dikenali daripada "matiin".

## Jalan pintas dari episode 5

Programnya di alat **tidak berubah**. Papannya tidak perlu disentuh, apalagi di-upload ulang.

1. Buka [isi Kode.gs yang baru](https://github.com/hendrieepis/esp32-voice-note/blob/main/server/Kode.gs), lalu salin semuanya. Tombol salinnya ada di kanan atas kode.
2. Buka proyek kalian di [script.google.com](https://script.google.com/), hapus isi `Code.gs`, tempel kode tadi, lalu tekan `Ctrl+S`.
3. `NAMA_ALAT` kalian bukan `kamar-adit`? Ganti lagi di baris paling atas.
4. Klik **Deploy**, **Manage deployments**, lalu ikon pensil. Di **Version** pilih **New version**, lalu klik **Deploy**.

**Jangan memakai New deployment.** Alamatnya jadi baru, sedangkan alat kalian masih mengetuk alamat yang lama.

Kunci DeepSeek, token, nomor, dan kartunya tetap yang lama. Lanjutkan ke [langkah 9](#9-coba-dengan-ketikan).

[Lihat cara kerjanya](cara-kerja.md){ .tombol }
