// Tempel di script.google.com. Rahasianya TIDAK ditulis di sini, tapi di
// Project Settings, Script Properties:
//   DEEPSEEK_API_KEY  kunci AI
//   TOKEN_BOT         dari BotFather
//   ID_PEMILIK        nomor kalian, dari lihatPengirim
const NAMA_ALAT = "kamar-adit";    // dipakai buatKartu dan cabutKartu
const JATAH_HARIAN = 50;           // kalimat per alat per hari
const LAMA_TUNGGU = 20;            // detik, menunggu pesan baru
const UMUR_PESAN = 120;            // detik, lebih tua dari ini dibuang
const LAMA_SUARA = 30;             // detik, voice note yang lebih panjang ditolak

const ATURAN = `Kamu mengatur satu kipas di kamar. Terjemahkan kalimat pengguna menjadi satu JSON.

Sekarang juga:
{"kipas":"nyala","menit":60} menit 1 sampai 480, 60 kalau lamanya tidak disebut. Gerah, panas, atau sumuk berarti nyala.
{"kipas":"mati"} termasuk kalau sudah dingin, orangnya pergi, atau "kalau masih nyala, matikan".
{"kipas":"cek"} kalau cuma bertanya keadaan kipas, misalnya masih nyala atau sisa berapa lama.

Jadwal yang berulang (tiap, setiap, hari kerja, akhir pekan, atau nama hari):
{"kipas":"jadwal","isi":[{"hari":[1,2,3,4,5,6,7],"mulai":"22:00","selesai":"04:30"}]}
- hari: 1 Senin, 2 Selasa, 3 Rabu, 4 Kamis, 5 Jumat, 6 Sabtu, 7 Minggu. Yang dipakai hari waktu kipas MULAI menyala.
- Malam Minggu berarti Sabtu malam, jadi 6. Malam Senin berarti Minggu malam, jadi 7. Malam Jumat berarti Kamis malam, jadi 4.
- "Kecuali" atau "gak usah" berarti hari itu tidak ditulis.
- Jam memakai bentuk 24 jam. Jam 10 malam 22:00, tengah malam 00:00, subuh 04:30, magrib 18:00.
- Kalau selesainya tidak disebut, satu jam setelah mulai. Kalau mulainya tidak disebut, jawab {"kipas":"tolak"}.
- Jam yang berbeda untuk hari yang berbeda ditulis sebagai isi yang terpisah.

{"kipas":"sekali"} kalau waktunya nanti tapi cuma sekali, misalnya besok jam 7 atau nanti malam.
{"kipas":"lihat"} kalau bertanya apa jadwalnya.
{"kipas":"hapus"} kalau minta semua jadwal dihapus atau tidak dipakai lagi.
{"kipas":"tolak"} kalau tidak berhubungan dengan kipas atau udara kamar.`;

const JAWABAN = {                  // dijawab tanpa AI, jadi tidak memakai saldo
  ya: ["ya", "iya", "y", "ok", "oke", "betul", "benar"],
  batal: ["tidak", "nggak", "gak", "enggak", "batal", "salah", "jangan"],
};
const YA_SUARA = [...JAWABAN.ya, "yeah", "yes", "yah"];  // "ya" di telinga AI

function doPost(e) {
  let hasil;
  // Pesan galat dari Google bisa memuat alamat bertoken, jadi jangan diteruskan.
  try { hasil = layani(e.postData.contents); } catch (_) { hasil = { galat: "server" }; }
  return ContentService.createTextOutput(JSON.stringify(hasil));
}

function layani(isi) {
  let p;
  try { p = JSON.parse(isi) || {}; } catch (_) { return { galat: "bentuk" }; }
  if (!kartuCocok(p.alat, p.kartu)) return { galat: "kartu" };
  if (!rahasia("ID_PEMILIK")) return { galat: "pemilik" };
  if (typeof p.balas === "string" && p.balas) kirimBalasan(p.balas.slice(0, 600));
  const pesan = ambilPesan();
  if (!pesan) return { kosong: true };
  if (pesan.voice) return layaniSuara(p.alat, pesan.voice);
  if (pesan.text.length > 200) return { kipas: "tolak" };
  const jawab = rapi(pesan.text);
  for (const kipas in JAWABAN) if (JAWABAN[kipas].includes(jawab)) return { kipas };
  if (!ambilJatah(p.alat)) return { galat: "jatah" };
  return tanyaAI(pesan.text);
}

// Suara jadi tulisan dulu, lalu lewat jalan yang sama dengan ketikan.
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

// Dijawab langsung dari server. Alatnya tidak perlu melakukan apa-apa.
function bilang(teks) {
  kirimBalasan(teks);
  return { kosong: true };
}

function rapi(teks) {
  return teks.trim().toLowerCase().replace(/[.!]+$/, "");
}

function rahasia(nama) {
  return PropertiesService.getScriptProperties().getProperty(nama);
}

function kartuCocok(alat, kartu) {
  const asli = rahasia("KARTU_" + alat);
  return !!asli && kartu === asli;
}

// ---- Telegram ----

function telegram(perintah, isi) {
  const res = UrlFetchApp.fetch("https://api.telegram.org/bot" + rahasia("TOKEN_BOT") + "/" + perintah, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify(isi),
  });
  if (res.getResponseCode() !== 200) throw new Error("telegram " + res.getResponseCode());
  return JSON.parse(res.getContentText()).result;
}

// Satu pesan yang boleh dijalankan, atau null. Yang lain dibuang.
function ambilPesan() {
  const simpan = PropertiesService.getScriptProperties();
  const daftar = telegram("getUpdates", {
    offset: Number(simpan.getProperty("BERIKUTNYA") || 0),
    timeout: LAMA_TUNGGU,
    allowed_updates: ["message"],
  });
  for (const kiriman of daftar) {
    // Dicatat sebelum dijalankan, supaya tidak pernah dijalankan dua kali
    simpan.setProperty("BERIKUTNYA", String(kiriman.update_id + 1));
    if (bolehJalan(kiriman.message)) return kiriman.message;
  }
  return null;
}

function bolehJalan(pesan) {
  if (!pesan || !pesan.from ) return false;
  if (typeof pesan.text !== "string" && !pesan.voice) return false;    // stiker, foto
  if (pesan.chat.type !== "private") return false;                     // bukan dari grup
  if (String(pesan.from.id) !== rahasia("ID_PEMILIK")) return false;   // bukan pemiliknya
  return Date.now() / 1000 - pesan.date <= UMUR_PESAN;                 // pesan basi
}

// Selalu ke pemiliknya, tidak bisa ke orang lain.
function kirimBalasan(teks) {
  const isi = { chat_id: rahasia("ID_PEMILIK"), text: teks };
  // Tombolnya mengirim pesan biasa, "ya" atau "tidak"
  if (teks.endsWith("Balas ya atau tidak.")) isi.reply_markup = { keyboard: [["ya", "tidak"]], resize_keyboard: true, one_time_keyboard: true };
  telegram("sendMessage", isi);
}

// Voice note-nya diambil dari Telegram. Bentuknya Ogg Opus.
function unduhSuara(id) {
  const letak = telegram("getFile", { file_id: id }).file_path;
  const res = UrlFetchApp.fetch("https://api.telegram.org/file/bot" + rahasia("TOKEN_BOT") + "/" + letak, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("berkas " + res.getResponseCode());
  return res.getBlob().setName("suara.ogg");
}

// ---- AI ----

function ambilJatah(alat) {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(5000)) return false;
  try {
    const simpan = PropertiesService.getScriptProperties();
    const hari = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
    const [tanggal, jumlah] = (simpan.getProperty("PAKAI_" + alat) || "").split(" ");
    const terpakai = tanggal === hari ? Number(jumlah) : 0;
    if (terpakai >= JATAH_HARIAN) return false;
    simpan.setProperty("PAKAI_" + alat, hari + " " + (terpakai + 1));
    return true;
  } finally { kunci.releaseLock(); }
}

const GALAT_AI = { 401: "kunci", 402: "saldo", 429: "sibuk", 503: "sibuk" };

// Suara jadi tulisan. Bahasanya dikenali sendiri oleh DeepSeek.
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

function tanyaAI(kalimat) {
  const res = UrlFetchApp.fetch("https://api.deepseek.com/chat/completions", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + rahasia("DEEPSEEK_API_KEY") },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      model: "deepseek-flash",
      thinking: { type: "disabled" },
      response_format: { type: "json_object" },
      temperature: 0,
      max_tokens: 400,
      messages: [{ role: "system", content: ATURAN }, { role: "user", content: kalimat }],
    }),
  });
  if (res.getResponseCode() !== 200) return { galat: GALAT_AI[res.getResponseCode()] || "ai" };
  try { return rapikan(JSON.parse(JSON.parse(res.getContentText()).choices[0].message.content)); }
  catch (_) { return { kipas: "tolak" }; }
}

// Yang keluar dari server cuma urusan kipas, apa pun isi jawaban AI.
function rapikan(j) {
  if (["mati", "cek", "sekali", "lihat", "hapus"].includes(j.kipas)) return { kipas: j.kipas };
  if (j.kipas === "jadwal" && Array.isArray(j.isi) && j.isi.length <= 6)
    return { kipas: "jadwal", isi: j.isi.map((r) => ({ hari: r.hari.map(Number), mulai: jam(r.mulai), selesai: jam(r.selesai) })) };
  if (j.kipas === "nyala" && Number.isInteger(j.menit)) return { kipas: "nyala", menit: j.menit };
  return { kipas: "tolak" };
}

// Cuma bentuk "22:00" yang lewat. Yang lain ditolak lagi di alat.
function jam(s) {
  return /^\d\d:\d\d$/.test(s) ? s : "";
}

// ---- Dijalankan dari editor ----

// Jalankan ini, lalu langsung kirim satu pesan ke bot kalian. Ditunggu 20 detik.
function lihatPengirim() {
  console.log("Token ini milik bot @" + telegram("getMe", {}).username);
  console.log("Menunggu. Kirim satu pesan ke bot itu sekarang.");
  const daftar = telegram("getUpdates", { timeout: LAMA_TUNGGU, allowed_updates: ["message"] });
  if (!daftar.length) console.log("Belum ada pesan. Jalankan lagi, lalu langsung kirim pesan.");
  for (const { message: m } of daftar) if (m && m.from) console.log(m.from.first_name + ": " + m.from.id);
}

// Kartunya tampil di log, salin ke secrets.h.
function buatKartu() {
  const kartu = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty("KARTU_" + NAMA_ALAT, kartu);
  console.log("Kartu untuk " + NAMA_ALAT + ": " + kartu);
}

// Alatnya hilang? Jalankan ini. Alat lain tidak terganggu.
function cabutKartu() {
  PropertiesService.getScriptProperties().deleteProperty("KARTU_" + NAMA_ALAT);
  console.log("Kartu " + NAMA_ALAT + " dicabut");
}
