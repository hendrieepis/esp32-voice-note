// node uji/uji_server.mjs   (tanpa internet, tanpa kunci)
import assert from "node:assert/strict";
import { berkas, muat } from "./google_tiruan.mjs";

let ai = 0, terkirim = [], antre = [], nomor = 1, rusak = "", balas = { kode: 200, isi: '{"kipas":"nyala","menit":60}' };
const jadi = (kode, isi) => ({ getResponseCode: () => kode, getContentText: () => JSON.stringify(isi) });
let dengar = { kode: 200, teks: "Nyalain kipasnya." }, asr = [], berkasAda = true;
const fetch = (url, o) => {
  if (url.endsWith("/v1/tools/asr")) { asr.push(o.payload.file); return jadi(dengar.kode, { text: dengar.teks, duration_ms: 1000 }); }
  if (url.includes("/file/bot")) return { getResponseCode: () => berkasAda ? 200 : 404, getBlob: () => berkas("OggS " + url.split("/").pop()) };
  const p = JSON.parse(o.payload);
  if (url.endsWith("/getFile")) return jadi(200, { ok: true, result: { file_path: "voice/" + p.file_id } });
  if (url.includes("deepseek")) { ai++; return jadi(balas.kode, { choices: [{ message: { content: balas.isi } }] }); }
  if (rusak === "lempar") throw new Error("Address unavailable: " + url);
  if (rusak) return jadi(409, { ok: false });
  if (url.endsWith("/sendMessage")) { terkirim.push(p); return jadi(200, { ok: true, result: {} }); }
  if (url.endsWith("/getMe")) return jadi(200, { ok: true, result: { username: "uji_bot" } });
  antre = antre.filter((u) => u.update_id >= (p.offset || 0));
  return jadi(200, { ok: true, result: antre });
};
const g = muat({ sifat: { DEEPSEEK_API_KEY: "sk-palsu", TOKEN_BOT: "1:token-palsu" }, fetch });
g.ctx.buatKartu();
const kartu = g.sifat["KARTU_kamar-adit"];
const minta = (x = {}) => g.kirim({ alat: "kamar-adit", kartu, ...x });
const pesan = (text, { dari = 111, umur = 0, type = "private" } = {}) => antre.push({ update_id: nomor++,
  message: { text, date: Date.now() / 1000 - umur, from: { id: dari, first_name: "Uji" }, chat: { id: dari, type } } });
const cek = (nama, dapat, harap) => { assert.deepEqual(dapat, harap, nama); console.log("lolos:", nama); };
const KOSONG = { kosong: true }, NYALA = { kipas: "nyala", menit: 60 };

pesan("halo"); cek("pemilik belum diisi", minta(), { galat: "pemilik" });
g.ctx.lihatPengirim(); cek("lihatPengirim", [g.log.at(-3), g.log.at(-1)], ["Token ini milik bot @uji_bot", "Uji: 111"]);
g.sifat.ID_PEMILIK = "111";
cek("pesan pemilik", minta(), NYALA);
cek("tidak dijalankan dua kali", minta(), KOSONG);
ai = 0;
pesan("gerah"); cek("kartu salah", minta({ kartu: "ngawur" }), { galat: "kartu" });
cek("tanpa kartu", minta({ kartu: undefined }), { galat: "kartu" });
cek("kartu null, alat tak dikenal", minta({ alat: "x", kartu: null }), { galat: "kartu" });
cek("bukan JSON", g.kirim("halo"), { galat: "bentuk" });
cek("isinya null", g.kirim("null"), { galat: "kartu" });
antre = [];
pesan("nyalain", { dari: 222 }); cek("orang lain diabaikan", minta(), KOSONG);
pesan("nyalain", { type: "group" }); cek("dari grup diabaikan", minta(), KOSONG);
pesan("nyalain", { umur: 125 }); cek("pesan basi dibuang", minta(), KOSONG);
pesan(undefined); cek("stiker diabaikan", minta(), KOSONG);
pesan("a".repeat(201)); cek("kalimat kepanjangan", minta(), { kipas: "tolak" });
cek("semua itu tidak memakai saldo", ai, 0);
pesan("x", { dari: 222 }); pesan("x", { umur: 999 }); pesan("satu"); pesan("dua");
cek("yang sah tetap ketemu", minta(), NYALA); cek("pesan kedua tidak hilang", minta(), NYALA); cek("lalu kosong", minta(), KOSONG);
minta({ balas: "Kipas mati." }); cek("balasan ke pemilik", terkirim, [{ chat_id: "111", text: "Kipas mati." }]);
minta({ balas: "a".repeat(900) }); cek("balasan dipotong", terkirim.at(-1).text.length, 600);
terkirim = []; minta({ kartu: "ngawur", balas: "x" }); cek("kartu salah tidak bisa membalas", terkirim, []);
rusak = "409"; cek("Telegram menolak", minta(), { galat: "server" });
rusak = "lempar"; cek("token tidak bocor lewat galat", minta(), { galat: "server" }); rusak = "";
const coba = () => { pesan("gerah"); return minta(); };
balas.isi = '{"kipas":"cek","x":1}'; cek("cek", coba(), { kipas: "cek" });
balas.isi = '{"kipas":"nyala","menit":60,"puisi":"..."}'; cek("cuma urusan kipas yang keluar", coba(), NYALA);
const isi = [{ hari: [1, 7], mulai: "22:00", selesai: "04:30" }], jadwal = (x) => { balas.isi = JSON.stringify({ kipas: "jadwal", isi: x }); return coba(); };
cek("jadwal", jadwal(isi), { kipas: "jadwal", isi });
cek("isi tambahan tidak ikut keluar", jadwal([{ ...isi[0], puisi: "..." }]), { kipas: "jadwal", isi });
cek("jam aneh dikosongkan", jadwal([{ ...isi[0], mulai: "malam" }]).isi[0].mulai, "");
cek("jadwal tanpa hari", jadwal([{ mulai: "22:00" }]), { kipas: "tolak" });
cek("jadwal kebanyakan", jadwal(Array(7).fill(isi[0])), { kipas: "tolak" });
for (const k of ["lihat", "hapus", "sekali"]) { balas.isi = JSON.stringify({ kipas: k }); cek(k, coba(), { kipas: k }); }
ai = 0;
for (const [k, kipas] of [["Ya", "ya"], ["oke.", "ya"], ["Nggak!", "batal"], [" tidak ", "batal"]]) { pesan(k); cek("dijawab " + k, minta(), { kipas }); }
pesan("ya", { dari: 222 }); cek("ya dari orang lain", minta(), KOSONG);
cek("ya dan tidak tanpa AI", ai, 0);
balas.isi = '{"kipas":"ya"}'; cek("AI tidak bisa menyetujui sendiri", coba(), { kipas: "tolak" });
balas.isi = "ngawur"; cek("jawaban AI rusak", coba(), { kipas: "tolak" });
balas.isi = "null"; cek("jawaban AI null", coba(), { kipas: "tolak" });
for (const [kode, galat] of [[401, "kunci"], [402, "saldo"], [429, "sibuk"], [500, "ai"]]) { balas.kode = kode; cek("kode " + kode, coba(), { galat }); }
balas = { kode: 200, isi: '{"kipas":"mati"}' };
// ---- voice note ----
balas.isi = '{"kipas":"nyala","menit":60}';
const suara = (teks, { lama = 3, ...x } = {}) => { dengar.teks = teks; pesan(undefined, x); antre.at(-1).message.voice = { file_id: "rek1", duration: lama }; terkirim = []; asr = []; ai = 0; return minta(); };
const kata = () => terkirim.map((t) => t.text);
cek("suara dijalankan", suara("Nyalain kipasnya."), NYALA);
cek("bilang dulu yang didengar", kata(), ["Aku dengar: Nyalain kipasnya."]);
cek("rekamannya yang dikirim", [asr[0].isi, asr[0].nama], ["OggS rek1", "suara.ogg"]);
for (const t of ["Ya.", "Yeah.", "iya", "Oke!"]) { cek("suara " + t + " tidak menyetujui", suara(t), KOSONG); cek("  disuruh mengetik, tanpa AI", [kata()[0].startsWith("Untuk setuju"), ai], [true, 0]); }
cek("suara Batal", suara("Batal."), { kipas: "batal" });
cek("suara kosong", suara(""), KOSONG); cek("  diberi tahu, tanpa AI", [kata()[0].startsWith("Suaranya tidak"), ai], [true, 0]);
cek("suara kepanjangan", suara("x", { lama: 31 }), KOSONG); cek("  tidak dikirim ke AI", [asr.length, ai], [0, 0]);
cek("tulisan kepanjangan", suara("a".repeat(201)), { kipas: "tolak" }); cek("  tanpa AI", ai, 0);
cek("suara orang lain", suara("nyalain", { dari: 222 }), KOSONG); cek("  tidak dibuka, tidak dibalas", [asr.length, kata()], [0, []]);
cek("suara basi", suara("nyalain", { umur: 125 }), KOSONG);
for (const [kode, galat] of [[400, "ai"], [401, "kunci"], [402, "saldo"], [429, "sibuk"], [503, "sibuk"]]) { dengar.kode = kode; cek("suara, kode " + kode, suara("x"), { galat }); }
dengar.kode = 200; berkasAda = false; cek("rekaman gagal diunduh", suara("x"), { galat: "server" }); berkasAda = true;
minta({ balas: "Jadwalnya begini?\nTiap hari\nBalas ya atau tidak." }); cek("ada tombol ya dan tidak", terkirim.at(-1).reply_markup.keyboard, [["ya", "tidak"]]);
minta({ balas: "Kipas mati." }); cek("balasan biasa tanpa tombol", terkirim.at(-1).reply_markup, undefined);
g.sifat["PAKAI_kamar-adit"] = g.sifat["PAKAI_kamar-adit"].split(" ")[0] + " 50";
cek("suara waktu jatah habis", suara("x"), { galat: "jatah" }); cek("  tidak memakai saldo", [asr.length, ai], [0, 0]);
balas.isi = '{"kipas":"mati"}';
g.sifat["PAKAI_kamar-adit"] = g.sifat["PAKAI_kamar-adit"].split(" ")[0] + " 49";
cek("kalimat ke-50", coba(), { kipas: "mati" });
ai = 0; cek("kalimat ke-51", coba(), { galat: "jatah" }); cek("jatah habis tidak memakai saldo", ai, 0);
g.waktu.kini = () => new Date(Date.now() + 864e5); cek("besok jatahnya kembali", coba(), { kipas: "mati" });
g.ctx.cabutKartu(); cek("kartu dicabut", coba(), { galat: "kartu" });
