#include <Arduino.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <RelayAman.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include "perintah.h"
#include "secrets.h"

const int PIN_RELAY = 19;   // papan relay ESP32-C6
const int PIN_TOMBOL = 9;   // tombol BOOT di ESP32-C6

const char ZONA[] = "WIB-7";  // WITA-8 atau WIT-9, sesuai tempat alatnya

extern const uint8_t awal[] asm("_binary_x509_crt_bundle_start");
extern const uint8_t akhir[] asm("_binary_x509_crt_bundle_end");

struct Balasan { char teks[600]; };
QueueHandle_t kotakPerintah, kotakBalasan;  // penghubung kedua tugas

// ===== Tugas 1: menunggu pesan. Tidak pernah menyentuh relay. =====

// Mengirim balasan (kalau ada), lalu menunggu pesan berikutnya.
int tanyaServer(const String &balas, String &jawaban) {
  JsonDocument req;
  req["alat"] = NAMA_ALAT;
  req["kartu"] = KARTU;
  req["balas"] = balas;
  String isi, tujuan;
  serializeJson(req, isi);

  WiFiClientSecure client;
  client.setCACertBundle(awal, akhir - awal);
  int kode;
  {
    HTTPClient http;
    http.setTimeout(45000);  // server menahan jawabannya sampai 20 detik
    http.begin(client, SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    kode = http.POST(isi);
    tujuan = http.getLocation();
    http.end();
  }
  if (kode == 302) {  // Google menaruh jawabannya di alamat lain
    HTTPClient http;
    http.setTimeout(20000);
    http.begin(client, tujuan);
    kode = http.GET();
    if (kode == 200) jawaban = http.getString();
    http.end();
  }
  return kode;
}

void tungguPesan(void *) {
  String balas;
  for (;;) {
    if (WiFi.status() != WL_CONNECTED) { delay(1000); continue; }
    String jawaban;
    int kode = tanyaServer(balas, jawaban);
    balas = "";
    JsonDocument j;
    if (kode != 200 || deserializeJson(j, jawaban)) {
      Serial.printf("Server tidak menjawab (%d). Dicoba lagi.\n", kode);
      delay(10000);
      continue;
    }
    if (j["kosong"] | false) continue;  // tidak ada pesan, tanya lagi
    Serial.println("Dari server: " + jawaban);
    String galat = j["galat"] | "";
    if (galat == "jatah") balas = "Jatah hari ini habis.";
    else if (galat == "saldo") balas = "Saldo AI habis.";
    else if (galat == "ai" || galat == "sibuk" || galat == "kunci") balas = "AI tidak menjawab. Kipas tidak diubah.";
    else if (galat != "") delay(10000);  // kartu, pemilik, atau server: lihat monitor
    else {
      Perintah p = periksa(jawaban.c_str());  // tetap diperiksa lagi di alat
      Balasan b;
      xQueueSend(kotakPerintah, &p, portMAX_DELAY);
      xQueueReceive(kotakBalasan, &b, portMAX_DELAY);
      balas = b.teks;
    }
  }
}

// ===== Tugas 2: loop(). Cuma di sini relay digerakkan. =====

RelayAman kipas(PIN_RELAY);
Preferences simpanan;       // tetap ada walaupun listrik mati
Jadwal jadwal, draf;        // draf menunggu dijawab "ya"
bool menyala = false;
bool sedangJadwal = false;  // sekarang di dalam waktu jadwal
unsigned long sejak = 0, lama = 0;

void nyalakan(unsigned long detik) {
  kipas.mati();  // supaya hitungannya mulai dari nol
  kipas.batas(detik);
  kipas.nyala();
  menyala = true;
  sejak = millis();
  lama = detik * 1000;
}
void matikan() { kipas.mati(); menyala = false; }

// Menyalakan kipas saat waktu jadwalnya dimulai. Tidak perlu internet.
// Dimatikan orang di tengah jadwal? Tetap mati sampai jadwal berikutnya.
void ikutiJadwal() {
  struct tm t;
  if (!getLocalTime(&t, 0)) return;  // jamnya belum diketahui
  int hari = (t.tm_wday + 6) % 7;    // Senin = 0
  int kini = hari * SEHARI + t.tm_hour * 60 + t.tm_min;
  int sisa = sisaJadwal(jadwal, kini);
  if (sisa && !sedangJadwal) {
    nyalakan(max(1, sisa * 60 - t.tm_sec));
    Serial.printf("jadwal: nyala %d menit\n", sisa);
  }
  sedangJadwal = sisa > 0;
}

void pakaiJadwal(const Jadwal &baru) {
  jadwal = baru;
  simpanan.putBytes("jadwal", &jadwal, sizeof jadwal);
  sedangJadwal = false;
  ikutiJadwal();
}

String keadaan() {
  if (!menyala) return "Kipas mati.";
  unsigned long lewat = millis() - sejak;
  unsigned long sisa = lewat < lama ? (lama - lewat + 59999) / 60000 : 0;
  return "Kipas nyala, sisa " + String(sisa) + " menit.";
}

String teksJadwal(const Jadwal &j) {
  char teks[480];
  tulisJadwal(j, teks, sizeof teks);
  return teks;
}

// Balasannya dibuat setelah relay bergerak, dari keadaan yang sebenarnya.
String jalankan(const Perintah &p) {
  Jadwal menunggu = draf;
  draf = Jadwal();  // "ya" cuma berlaku untuk pertanyaan yang baru saja
  struct tm t;
  switch (p.aksi) {
    case NYALA: nyalakan(p.menit * 60UL); return keadaan();
    case MATI: matikan(); return keadaan();
    case CEK: return keadaan();
    case JADWAL:
      draf = p.jadwal;
      return "Jadwalnya begini?\n" + teksJadwal(draf) + "\nBalas ya atau tidak.";
    case KELAMAAN: return "Paling lama 12 jam sekali menyala. Jadwal tidak diubah.";
    case SEKALI: return "Baru bisa jadwal yang berulang tiap minggu. Jadwal tidak diubah.";
    case YA:
      if (!menunggu.jumlah) return "Tidak ada jadwal yang menunggu jawaban.";
      pakaiJadwal(menunggu);
      return "Jadwal dipakai. " + keadaan();
    case BATAL: return menunggu.jumlah ? "Batal. Jadwal tidak diubah." : "Tidak ada yang dibatalkan.";
    case LIHAT:
      if (!jadwal.jumlah) return "Belum ada jadwal.";
      return teksJadwal(jadwal) + (getLocalTime(&t, 0) ? "" : "\nJamnya belum diketahui, jadi belum jalan.");
    case HAPUS: pakaiJadwal(Jadwal()); return "Jadwal dihapus. " + keadaan();
    default: return "Maaf, tidak paham. Kipas tidak diubah.";
  }
}

void setup() {
  Serial.begin(115200);
  Serial.setTxTimeoutMs(0);  // jangan menunggu kalau Monitor tidak dibuka
  kipas.mulai();
  pinMode(PIN_TOMBOL, INPUT_PULLUP);
  simpanan.begin("kipas");
  Jadwal lama;
  bool utuh = simpanan.isKey("jadwal") && simpanan.getBytes("jadwal", &lama, sizeof lama) == sizeof lama;
  if (utuh && lama.jumlah >= 0 && lama.jumlah <= JADWAL_TERBANYAK && !jadwalKelamaan(lama)) jadwal = lama;
  WiFi.begin(WIFI_NAMA, WIFI_SANDI);
  setenv("TZ", ZONA, 1);
  tzset();
  kotakPerintah = xQueueCreate(1, sizeof(Perintah));
  kotakBalasan = xQueueCreate(1, sizeof(Balasan));
  xTaskCreate(tungguPesan, "pesan", 12288, NULL, 1, NULL);
}

void loop() {
  static bool dulu = HIGH, tersambung = false;
  static unsigned long terakhir = 0;
  if (tersambung != (WiFi.status() == WL_CONNECTED)) {
    tersambung = !tersambung;
    if (tersambung) configTzTime(ZONA, "time.google.com", "pool.ntp.org");  // jam dari internet
    Serial.println(tersambung ? "Wi-Fi tersambung. Kirim pesan ke bot kalian." : "Wi-Fi terputus.");
  }
  Perintah p;
  if (xQueueReceive(kotakPerintah, &p, 0)) {
    Balasan b;
    strlcpy(b.teks, jalankan(p).c_str(), sizeof b.teks);
    Serial.println(b.teks);
    xQueueSend(kotakBalasan, &b, 0);
  }
  if (millis() - terakhir >= 1000) {
    terakhir = millis();
    ikutiJadwal();
  }
  if (kipas.cek()) {
    menyala = false;
    Serial.println("waktunya habis, kipas mati");
  }
  bool kini = digitalRead(PIN_TOMBOL);  // tetap bekerja tanpa internet
  if (dulu == HIGH && kini == LOW) {
    menyala ? matikan() : nyalakan(3600);
    Serial.println(menyala ? "tombol: nyala" : "tombol: mati");
    delay(200);
  }
  dulu = kini;
  delay(5);  // memberi giliran ke tugas lain
}
