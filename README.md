# Kipas yang paham voice note: ESP32-C6 + Telegram + AI

Kirim voice note ke bot, misalnya "nyalain kipasnya dong". Server mengubah suaranya jadi tulisan, bot membalas apa yang didengar, lalu kipasnya menurut.

Program di ESP32 sama persis dengan [episode 4](https://github.com/hendrieepis/esp32-jadwal-kalimat). Yang berubah cuma `server/Kode.gs`.

## Dari episode 4

1. Ganti isi `Code.gs` dengan `server/Kode.gs`.
2. **Deploy**, **Manage deployments**, pensil, **New version**. Alamat dan kartunya tetap.
3. Kirim voice note ke bot kalian, paling lama 30 detik.

Jadwal cuma bisa disetujui lewat tombol atau ketikan "ya", karena "ya" yang diucapkan sering salah dengar.

**Jangan dipakai untuk kompor, pemanas, atau kunci pintu.** AI bisa salah dengar.

## Uji di laptop

```bash
node uji/uji_server.mjs                              # tanpa internet, tanpa kunci
DEEPSEEK_API_KEY=... node uji/uji_kalimat.mjs        # 39 kalimat, masing-masing 5 kali
```

Lisensi: [MIT](LICENSE).
