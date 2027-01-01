# Catatan

## Yang masih harus dijaga

- **AI bisa salah dengar.** Baca baris "Aku dengar", dan baca harinya sebelum menyetujui jadwal.
- **Rekamannya melewati Telegram, Google, dan DeepSeek.** Jangan menyebut password atau hal pribadi.
- **Yang diperiksa akunnya, bukan suaranya.** Siapa pun yang memegang HP kalian bisa menyuruh kipasnya.
- **Paling lama 30 detik** per voice note, dan 50 pesan sehari untuk satu alat.
- **Alat cuma tahu relay-nya, bukan kipasnya.** Kabel kipasnya dicabut orang, dia tetap bilang nyala.
- **Setelah listrik mati, alat perlu internet sebentar** untuk tahu jam. Sebelum itu jadwalnya belum jalan.
- **Proyek Apps Script jangan dibagikan.** Yang bisa mengeditnya bisa membaca kunci dan tokennya.

## Sudah dicoba?

| Yang dicoba | Hasilnya |
|---|---|
| 4 voice note asli dari Telegram, dengan server Google asli | keempatnya terdengar benar |
| Relay di papan ESP32-C6 waktu disuruh voice note | ikut bergerak |
| Jadwal lewat voice note, lalu dijawab "tidak" | dibatalkan, jadwal tidak berubah |
| 13 kalimat, suara buatan komputer, tanpa bunyi lain | 13 benar |
| 13 kalimat yang sama, bunyi kipas tiruan | 13 benar kalau agak jauh, 10 benar kalau keras |
| `Kode.gs` di laptop, dengan Telegram dan Google tiruan | lolos semua |
| Ketiga tantangan | diuji di laptop. Belum di papan |
| "Ya" yang diucapkan, di server Google asli | belum dicatat, baru diuji di laptop |
| Suara anak-anak, orang tua, dan logat daerah | belum dicoba |

## Rujukan

- [Voice note di Bot API Telegram](https://core.telegram.org/bots/api#voice)
- [getFile di Bot API Telegram](https://core.telegram.org/bots/api#getfile)
- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [Dokumentasi DeepSeek](https://api-docs.deepseek.com/)
- [Web app di Apps Script](https://developers.google.com/apps-script/guides/web)

Videonya: [episode 6 seri ESP32 + AI](https://youtu.be/iPNKekra_xA). Ini lanjutan dari [episode 5, jadwal kalimat bebas](https://hendrieepis.github.io/esp32-jadwal-kalimat/).
