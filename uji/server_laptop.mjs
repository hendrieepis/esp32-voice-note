// Tiruan server Google di laptop, untuk mencoba alat sebelum memasang yang asli.
// KARTU=... DEEPSEEK_API_KEY=... TOKEN_BOT=... ID_PEMILIK=... node uji/server_laptop.mjs
import http from "node:http";
import { randomUUID } from "node:crypto";
import { muat } from "./google_tiruan.mjs";
const { KARTU, DEEPSEEK_API_KEY, TOKEN_BOT, ID_PEMILIK } = process.env;
const g = muat({ sifat: { DEEPSEEK_API_KEY, TOKEN_BOT, ID_PEMILIK, "KARTU_kamar-adit": KARTU } });
const hasil = new Map();
http.createServer(async (q, r) => {
  if (q.method === "POST" && q.url === "/exec") {
    let isi = ""; for await (const b of q) { isi += b; if (isi.length > 5000) return q.destroy(); }
    const id = randomUUID();
    hasil.set(id, g.ctx.doPost({ postData: { contents: isi } }));
    r.writeHead(302, { Location: `http://${q.headers.host}/jawaban/${id}` }); return r.end();  // seperti Google
  }
  const id = q.url.split("/").pop(), t = hasil.get(id); hasil.delete(id);
  r.writeHead(t ? 200 : 404); r.end(t ?? "");
}).listen(8765, () => console.log("siap di port 8765"));
