// Telegram tiruan di laptop, port 8766. Tidak perlu akun.
// Mengirim pesan: curl -d '{"teks":"matiin dong"}' localhost:8766/kirim
// Mengirim voice note: curl -d '{"suara":"/tmp/rekaman.ogg","lama":3}' localhost:8766/kirim
// Pilihan lain: "dari" (nomor pengirim, bawaan 111) dan "umur" (detik).
import http from "node:http";
import { readFileSync } from "node:fs";
let nomor = 1, antre = [], rekaman = [], bangunkan = () => {};
http.createServer(async (q, r) => {
  let isi = ""; for await (const b of q) isi += b;
  const p = JSON.parse(isi || "{}"), balas = (x) => r.end(JSON.stringify({ ok: true, result: x }));
  if (q.url === "/kirim") {
    const dari = p.dari ?? 111;
    antre.push({ update_id: nomor++, message: { ...(p.suara ? { voice: { file_id: String(rekaman.push(p.suara) - 1), duration: p.lama ?? 3 } } : { text: p.teks }), date: Math.floor(Date.now() / 1000) - (p.umur ?? 0),
      from: { id: dari, first_name: "Uji" }, chat: { id: dari, type: "private" } } });
    console.log(Date.now(), "MASUK", dari, p.teks ?? p.suara); bangunkan(); return balas(true);
  }
  if (q.url.endsWith("/sendMessage")) { console.log(Date.now(), "BALASAN", p.chat_id, p.text, p.reply_markup ? "[tombol ya, tidak]" : ""); return balas({}); }
  if (q.url.endsWith("/getFile")) return balas({ file_path: "voice/" + p.file_id });
  if (q.url.startsWith("/file/")) return r.end(readFileSync(rekaman[q.url.split("/").pop()]));
  if (q.url.endsWith("/getUpdates")) {
    antre = antre.filter((u) => u.update_id >= (p.offset || 0));
    if (!antre.length && p.timeout) await new Promise((s) => { bangunkan = s; setTimeout(s, p.timeout * 1000); });
    return balas(antre);
  }
  r.writeHead(404); r.end("{}");
}).listen(8766, "127.0.0.1", () => console.log("siap di port 8766"));
