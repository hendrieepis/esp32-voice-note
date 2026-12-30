# Tantangan

Dari yang paling mudah. Semuanya cukup mengubah `server/Kode.gs`, lalu menerbitkan **New version**. Alatnya tidak disentuh.

## 1. Voice note yang lebih pendek

Perintah untuk kipas jarang lebih dari 10 detik. Ubah batasnya, supaya cerita panjang tidak memakai saldo:

```js
const LAMA_SUARA = 10;             // detik, voice note yang lebih panjang ditolak
```

**Coba buktikan:** voice note 12 detik dijawab `Voice note paling lama 10 detik.` Angkanya ikut berubah sendiri. Bisa menemukan sebabnya di `layaniSuara`?

## 2. Mengaku kalau salah dengar

Waktu kipasnya keras, "matiin dong" pernah ditulis sebagai bahasa Mandarin: 啊，电影呢？ Sekarang botnya menjawab "Maaf, tidak paham", padahal masalahnya salah dengar.

Kalian selalu berbahasa Indonesia, jadi tulisan dengan huruf Mandarin, Jepang, atau Korea pasti salah dengar. Pikirkan dulu: **di baris mana memeriksanya?**

<details markdown="1">
<summary>Lihat jawabannya</summary>

Di `layaniSuara`, tepat setelah baris `if (!teks) ...`:

```js
  if (/[\u3040-\u9fff\uac00-\ud7af]/.test(teks)) return bilang("Aku salah dengar. Coba ulangi, lebih dekat ke HP.");
```

Bagian di antara `/` dan `/` disebut *regular expression*, yaitu pola untuk mencari huruf. `\u3040-\u9fff` artinya semua huruf dari nomor 3040 sampai 9fff, dan di situlah huruf Jepang dan Mandarin berada. Huruf Korea ada di `\uac00-\ud7af`.

Karena diperiksa sebelum `tanyaAI`, penerjemahnya tidak ikut dibayar.

</details>

**Coba buktikan:** ucapkan satu kalimat bahasa Mandarin atau Jepang, misalnya dari aplikasi penerjemah.

## 3. Setuju lewat suara

Nenek tetap ingin serba ngomong, termasuk untuk menyetujui jadwal. "Ya" terlalu pendek. Bagaimana dengan kalimat yang lebih panjang?

Kami menguji "pakai jadwalnya" dengan suara buatan komputer: tanpa bunyi lain, dengan kipas agak jauh, dan dengan kipas keras. Ketiganya terdengar benar.

<details markdown="1">
<summary>Lihat jawabannya</summary>

Di `layaniSuara`, tepat sebelum `bilang("Aku dengar: ...`:

```js
  if (rapi(teks) === "pakai jadwalnya") return { kipas: "ya" };
  if (rapi(teks) === "jangan pakai jadwalnya") return { kipas: "batal" };
```

</details>

**Kenapa `===`, bukan `includes`?** Coba ucapkan "**jangan** pakai jadwalnya". Kalimat itu juga *mengandung* "pakai jadwalnya". Dengan `includes`, jadwalnya malah dipakai.

**Kenapa ada baris kedua?** Tanpa baris itu, kalimatnya diteruskan ke penerjemah. Waktu kami coba, penerjemahnya membacanya sebagai `hapus`: semua jadwal lama ikut hilang, padahal maksudnya cuma membatalkan yang baru.

**Coba buktikan:** buat jadwal, lalu ucapkan "pakai jadwalnya". Botnya harus menjawab `Jadwal dipakai.` Ulangi dengan jadwal lain, tapi tekan **tidak**.

### Masih ada celahnya

Tiga percobaan itu sedikit, dan suaranya buatan komputer. Sebelum dipakai Nenek, uji sendiri: ucapkan 20 kali di kamar kalian, lalu catat berapa kali yang benar. Kalau cuma 18, apakah itu cukup? Untuk kipas mungkin iya. Untuk kunci pintu, jelas tidak.
