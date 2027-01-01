# Bedah kode server

Semuanya ada di satu file, `server/Kode.gs`. Halaman ini membahas yang **baru** untuk voice note, berurutan sesuai perjalanannya.

Bagian lama, seperti aturan untuk AI dan penyaring jawabannya, sudah dibedah di [episode 5](https://hendrieepis.github.io/esp32-jadwal-kalimat/kode-server/).

## 1. Suara boleh masuk

Dulu server membuang semua yang bukan tulisan. Sekarang ada satu pengecualian:

```js
  if (typeof pesan.text !== "string" && !pesan.voice) return false;    // stiker, foto
```

Bacanya: bukan tulisan **dan** bukan voice note? Buang. Pemeriksaan sesudahnya tetap berlaku untuk keduanya: bukan dari grup, pengirimnya pemilik alat, dan tidak lebih dari 2 menit.

Lalu di `layani`, jalannya bercabang:

```js
  if (pesan.voice) return layaniSuara(p.alat, pesan.voice);
```

`pesan.voice` bukan suaranya. Isinya cuma keterangan, dan yang kita pakai dua:

| Isi | Gunanya |
|---|---|
| `file_id` | nomor rekamannya |
| `duration` | lamanya, dalam detik |

## 2. Urutan memeriksanya

Ini bagian terpenting di episode ini:

```js
function layaniSuara(alat, suara) {
  if (suara.duration > LAMA_SUARA) return bilang("Voice note paling lama " + LAMA_SUARA + " detik.");
  if (!ambilJatah(alat)) return { galat: "jatah" };
  const { galat, teks } = dengarkan(suara.file_id);
  if (galat) return { galat };
  if (!teks) return bilang("Suaranya tidak terdengar. Coba lagi, lebih dekat ke HP.");
  // "Ya" terlalu pendek dan sering salah dengar, jadi jadwal cuma disetujui lewat tombol atau ketikan.
  if (YA_SUARA.includes(rapi(teks))) return bilang("Untuk setuju, ketik ya atau tekan tombolnya.");
  bilang("Aku dengar: " + teks.slice(0, 200));
  if (JAWABAN.batal.includes(rapi(teks))) return { kipas: "batal" };
  return teks.length > 200 ? { kipas: "tolak" } : tanyaAI(teks);
}
```

Baca dari atas ke bawah:

1. Kelamaan? Tolak. Rekamannya bahkan belum diunduh, jadi belum ada biaya.
2. Jatah habis? Berhenti.
3. Dengarkan. Ini langkah pertama yang berbayar.
4. AI-nya bermasalah? Laporkan galatnya ke alat.
5. Tidak ada kata yang terdengar? Minta ulang.
6. Cuma "ya"? Suruh menekan tombol.
7. Bilang dulu apa yang didengar.
8. Isinya "batal"? Langsung dijawab, tanpa penerjemah.
9. Selain itu, serahkan ke `tanyaAI`, fungsi yang sama dengan pesan ketikan.

**Kenapa begini urutannya?** Yang gratis diperiksa lebih dulu, yang berbayar belakangan.

## 3. Menjawab tanpa alat

```js
function bilang(teks) {
  kirimBalasan(teks);
  return { kosong: true };
}
```

Biasanya yang menyusun balasan itu alatnya. Tapi "suaranya tidak terdengar" tidak ada urusannya dengan kipas, jadi server menjawab sendiri.

Ke alatnya dikirim `kosong`, sama seperti waktu tidak ada pesan. Alatnya tidak melakukan apa-apa, dan itu yang membuat programnya tidak perlu diubah.

## 4. Menukar nomor dengan rekaman

```js
function unduhSuara(id) {
  const letak = telegram("getFile", { file_id: id }).file_path;
  const res = UrlFetchApp.fetch("https://api.telegram.org/file/bot" + rahasia("TOKEN_BOT") + "/" + letak, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("berkas " + res.getResponseCode());
  return res.getBlob().setName("suara.ogg");
}
```

Dua langkah: `getFile` menukar nomor dengan **letak file**, lalu file itu diunduh.

`getBlob()` mengambil isi file mentah, bukan tulisan. `setName` memberinya nama yang berakhiran `.ogg`, sesuai bentuk aslinya.

!!! warning "Di alamat itu ada token bot"

    Alamat unduhannya memuat `TOKEN_BOT`. Jadi jangan pernah menampilkannya di log, mengirimkannya ke alat, atau memotretnya. Karena itu juga `doPost` cuma menjawab `server` kalau ada yang gagal, tanpa pesan galat aslinya.

## 5. Suara jadi tulisan

```js
function dengarkan(id) {
  const res = UrlFetchApp.fetch("https://api.deepseek.com/v1/tools/asr", {
    method: "post",
    headers: { Authorization: "Bearer " + rahasia("DEEPSEEK_API_KEY") },
    muteHttpExceptions: true,
    payload: { file: unduhSuara(id) },   // berkas, bukan JSON
  });
  if (res.getResponseCode() !== 200) return { galat: GALAT_AI[res.getResponseCode()] || "ai" };
  return { teks: String(JSON.parse(res.getContentText()).text || "").trim() };
}
```

Bandingkan dengan `tanyaAI`:

| | `tanyaAI` | `dengarkan` |
|---|---|---|
| Alamat | `/chat/completions` | `/v1/tools/asr` |
| Kunci | sama | sama |
| Yang dikirim | JSON, berisi tulisan | file |
| Yang pulang | perintah | tulisan |

**Kenapa tidak ada `contentType` dan `JSON.stringify`?** Kalau `payload` berisi blob, `UrlFetchApp` mengirimnya sebagai kiriman file, seperti formulir yang punya tombol unggah.

Bahasanya tidak disebut, karena dikenali sendiri. Itu juga sebabnya suara yang tidak jelas bisa ditulis sebagai bahasa lain.

## 6. "Ya" di telinga AI

```js
const YA_SUARA = [...JAWABAN.ya, "yeah", "yes", "yah"];  // "ya" di telinga AI
```

`...JAWABAN.ya` menyalin semua isi daftar yang lama, lalu tiga kata ditambahkan. Kata "yeah" bukan tebakan: itu yang benar-benar muncul waktu kami mengucapkan "ya".

## 7. Tombol ya dan tidak

```js
  if (teks.endsWith("Balas ya atau tidak.")) isi.reply_markup = { keyboard: [["ya", "tidak"]], resize_keyboard: true, one_time_keyboard: true };
```

Alat menutup pertanyaan jadwalnya dengan "Balas ya atau tidak." Server mengenali kalimat itu, lalu menambahkan tombol.

Tombol ini cuma jalan pintas untuk mengetik. Kalau ditekan, Telegram mengirim pesan biasa berisi `ya`, jadi tidak perlu kode tambahan untuk menerimanya.

## Mengubah server

Setelah mengubah `Kode.gs`: **Deploy**, **Manage deployments**, ikon pensil, **New version**, lalu **Deploy**.

Sebelum itu, uji dulu di laptop. Perlu Node.js, tapi tidak perlu internet atau kunci:

```bash
node uji/uji_server.mjs
```

[Lanjut ke kode alatnya](kode-alat.md){ .tombol }
