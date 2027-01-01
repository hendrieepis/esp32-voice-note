# Kipas yang paham voice note: ESP32-C6 + Telegram + AI

![Tinggal ngomong, kipas nurut](docs/gambar/voice-note.png)

Kirim voice note ke bot, misalnya "nyalain kipasnya dong". Server mengubah suaranya jadi tulisan, bot membalas apa yang didengar, lalu kipasnya menurut. ESP32 tidak perlu mikrofon.

**Tutorial lengkap: https://hendrieepis.github.io/esp32-voice-note/**

![Blok diagram cara kerja](docs/gambar/alur.svg)

## Cara singkat

**Sudah punya [episode 5](https://github.com/hendrieepis/esp32-jadwal-kalimat)?** Program di alatnya sama persis, jadi cukup servernya:

1. Ganti isi `Code.gs` dengan `server/Kode.gs`.
2. **Deploy**, **Manage deployments**, pensil, **New version**. Alamat dan kartunya tetap.
3. Kirim voice note ke bot kalian, paling lama 30 detik.

**Baru mulai di sini?** Ikuti [langkah demi langkah](https://hendrieepis.github.io/esp32-voice-note/langkah/).

Jadwal cuma bisa disetujui lewat tombol atau ketikan "ya", karena "ya" yang diucapkan sering salah dengar.

**Jangan dipakai untuk kompor, pemanas, atau kunci pintu.** AI bisa salah dengar.

## Uji di laptop

```bash
node uji/uji_server.mjs                              # tanpa internet, tanpa kunci
DEEPSEEK_API_KEY=... node uji/uji_kalimat.mjs        # 39 kalimat, masing-masing 5 kali
```

Video: [episode 6 seri ESP32 + AI](https://youtu.be/iPNKekra_xA). Lanjutan dari [esp32-jadwal-kalimat](https://github.com/hendrieepis/esp32-jadwal-kalimat). Lisensi: [MIT](LICENSE).
