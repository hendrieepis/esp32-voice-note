// Hitungan jadwal mingguan. Tidak menyentuh pin atau jam, jadi bisa diuji di laptop.
#pragma once
#include <ArduinoJson.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

const int JADWAL_TERBANYAK = 6;
const int JADWAL_TERLAMA = 720;  // 12 jam sekali menyala
const int SEHARI = 1440, SEMINGGU = 10080;  // menit

struct Rentang {
  uint8_t hari;     // satu bit per hari, bit 0 = Senin
  int16_t mulai;    // menit sejak pukul 00.00
  int16_t selesai;  // lebih kecil dari mulai berarti besoknya
};
struct Jadwal {
  int jumlah = 0;
  Rentang isi[JADWAL_TERBANYAK] = {};
};

// Berapa menit lagi kipas harus menyala. 0 berarti sekarang bukan waktunya.
// "kini" menit sejak Senin pukul 00.00. Rentang yang bersambung dijumlahkan.
inline int sisaJadwal(const Jadwal &j, int kini) {
  int total = 0;
  bool ketemu = true;
  while (ketemu && total <= JADWAL_TERLAMA) {
    ketemu = false;
    for (int i = 0; i < j.jumlah; i++) {
      const Rentang &r = j.isi[i];
      int lama = r.selesai - r.mulai;
      if (lama <= 0) lama += SEHARI;  // lewat tengah malam
      for (int h = 0; h < 7; h++) {
        if (!(r.hari >> h & 1)) continue;
        int lewat = (kini + total - (h * SEHARI + r.mulai) + 2 * SEMINGGU) % SEMINGGU;
        if (lewat < lama) { total += lama - lewat; ketemu = true; }
      }
    }
  }
  return total;
}

inline bool jadwalKelamaan(const Jadwal &j) {
  for (int i = 0; i < j.jumlah; i++)
    for (int h = 0; h < 7; h++)
      if (j.isi[i].hari >> h & 1 && sisaJadwal(j, h * SEHARI + j.isi[i].mulai) > JADWAL_TERLAMA) return true;
  return false;
}

// "22:00" menjadi 1320. Bentuk lain menjadi -1.
inline int bacaJam(const char *s) {
  if (strlen(s) != 5 || s[2] != ':') return -1;
  for (int i : {0, 1, 3, 4}) if (s[i] < '0' || s[i] > '9') return -1;
  int jam = (s[0] - '0') * 10 + s[1] - '0', menit = (s[3] - '0') * 10 + s[4] - '0';
  return jam < 24 && menit < 60 ? jam * 60 + menit : -1;
}

// Satu saja yang aneh, semuanya ditolak.
inline bool bacaJadwal(JsonVariantConst isi, Jadwal &hasil) {
  Jadwal j;
  if (!isi.is<JsonArrayConst>() || isi.size() < 1 || isi.size() > JADWAL_TERBANYAK) return false;
  for (JsonVariantConst x : isi.as<JsonArrayConst>()) {
    Rentang r = {0, (int16_t)bacaJam(x["mulai"] | ""), (int16_t)bacaJam(x["selesai"] | "")};
    if (r.mulai < 0 || r.selesai < 0 || !x["hari"].is<JsonArrayConst>()) return false;
    for (JsonVariantConst h : x["hari"].as<JsonArrayConst>()) {
      if (!h.is<int>() || h.as<int>() < 1 || h.as<int>() > 7) return false;
      r.hari |= 1 << (h.as<int>() - 1);
    }
    if (!r.hari) return false;
    j.isi[j.jumlah++] = r;
  }
  hasil = j;
  return true;
}

// Dibuat dari jadwal yang tersimpan di alat, bukan dari kalimat AI.
inline void tulisJadwal(const Jadwal &j, char *teks, size_t ukuran) {
  static const char *NAMA[] = {"Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"};
  size_t n = 0;
  teks[0] = 0;
  auto tambah = [&](const char *s) { if (n < ukuran) n += snprintf(teks + n, ukuran - n, "%s", s); };
  for (int i = 0; i < j.jumlah; i++) {
    const Rentang &r = j.isi[i];
    tambah(i ? "\n- " : "- ");
    if (r.hari == 0x7F) tambah("Setiap hari");
    else {
      bool pertama = true;
      for (int h = 0; h < 7; h++) {
        if (!(r.hari >> h & 1)) continue;
        if (!pertama) tambah(", ");
        tambah(NAMA[h]);
        pertama = false;
      }
    }
    char jam[48];
    snprintf(jam, sizeof jam, ": %02d.%02d sampai %02d.%02d%s", r.mulai / 60, r.mulai % 60,
             r.selesai / 60, r.selesai % 60, r.selesai <= r.mulai ? " besoknya" : "");
    tambah(jam);
  }
}
