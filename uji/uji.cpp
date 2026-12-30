// g++ -std=c++17 -I include -I .pio/libdeps/c6/ArduinoJson/src uji/uji.cpp -o /tmp/uji && /tmp/uji
#include "perintah.h"
#include <string>
int gagal = 0;
void hasil(bool ok, const char *s) { gagal += !ok; printf("%s %s\n", ok ? "lolos" : "GAGAL", s); }
void cek(const char *s, Aksi a, int m = 0) { Perintah p = periksa(s); hasil(p.aksi == a && p.menit == m, s); }
#define J(isi) "{\"kipas\":\"jadwal\",\"isi\":[" isi "]}"
#define R(h, a, b) "{\"hari\":[" h "],\"mulai\":\"" a "\",\"selesai\":\"" b "\"}"
int pada(int hari, int jam, int menit) { return (hari - 1) * SEHARI + jam * 60 + menit; }

int main() {
  cek("{\"kipas\":\"nyala\",\"menit\":60}", NYALA, 60); cek("{\"kipas\":\"mati\"}", MATI);
  cek("{\"kipas\":\"tolak\"}", TOLAK); cek("{\"kipas\":\"nyala\"}", TOLAK);
  cek("{\"kipas\":\"nyala\",\"menit\":480}", NYALA, 480); cek("{\"kipas\":\"nyala\",\"menit\":481}", TOLAK);
  cek("{\"kipas\":\"nyala\",\"menit\":-5}", TOLAK); cek("{\"kipas\":\"nyala\",\"menit\":\"60\"}", TOLAK);
  cek("{\"kompor\":\"nyala\",\"menit\":60}", TOLAK); cek("Baik, kipas saya nyalakan", TOLAK); cek("", TOLAK);
  cek("{\"kipas\":\"cek\"}", CEK); cek("{\"kipas\":\"ya\"}", YA); cek("{\"kipas\":\"batal\"}", BATAL);
  cek("{\"kipas\":\"lihat\"}", LIHAT); cek("{\"kipas\":\"hapus\"}", HAPUS); cek("{\"kipas\":\"sekali\"}", SEKALI);

  cek(J(R("1,2,3,4,5,7", "22:00", "04:30")), JADWAL);
  cek(J(R("1", "08:00", "20:00")), JADWAL); cek(J(R("1", "08:00", "20:01")), KELAMAAN);
  cek(J(R("1", "08:00", "08:00")), KELAMAAN);                                  // sehari penuh
  cek(J(R("1", "08:00", "16:00") "," R("1", "16:00", "23:00")), KELAMAAN);     // bersambung
  cek(J(R("1,2,3,4,5,6,7", "00:00", "12:00") "," R("1,2,3,4,5,6,7", "12:00", "00:00")), KELAMAAN);  // tidak pernah mati
  cek(J(""), TOLAK); cek("{\"kipas\":\"jadwal\"}", TOLAK); cek("{\"kipas\":\"jadwal\",\"isi\":\"tiap malam\"}", TOLAK);
  cek(J(R("", "22:00", "04:30")), TOLAK); cek(J(R("8", "22:00", "04:30")), TOLAK); cek(J(R("0", "22:00", "04:30")), TOLAK);
  cek(J(R("\"1\"", "22:00", "04:30")), TOLAK); cek(J(R("1", "24:00", "04:30")), TOLAK); cek(J(R("1", "22:60", "04:30")), TOLAK);
  cek(J(R("1", "22.00", "04:30")), TOLAK); cek(J(R("1", "9:00", "10:00")), TOLAK); cek(J(R("1", "", "10:00")), TOLAK);
  cek(J(R("1", "22:00", "23:00") "," R("9", "22:00", "23:00")), TOLAK);        // satu salah, semua ditolak
#define S R("1", "08:00", "09:00")
  cek(J(S "," S "," S "," S "," S "," S), JADWAL); cek(J(S "," S "," S "," S "," S "," S "," S), TOLAK);

  Jadwal j = periksa(J(R("1,2,3,4,5,7", "22:00", "04:30"))).jadwal;
  hasil(sisaJadwal(j, pada(1, 21, 59)) == 0, "Senin 21.59 belum");
  hasil(sisaJadwal(j, pada(1, 22, 0)) == 390, "Senin 22.00 mulai, 390 menit");
  hasil(sisaJadwal(j, pada(2, 4, 29)) == 1, "Selasa 04.29 sisa 1");
  hasil(sisaJadwal(j, pada(2, 4, 30)) == 0, "Selasa 04.30 selesai");
  hasil(sisaJadwal(j, pada(6, 2, 0)) == 150, "Sabtu 02.00 masih lanjutan Jumat");
  hasil(sisaJadwal(j, pada(6, 23, 0)) == 0, "malam Minggu libur");
  hasil(sisaJadwal(j, pada(7, 2, 0)) == 0, "Minggu 02.00 ikut libur");
  hasil(sisaJadwal(j, pada(1, 0, 30)) == 240, "Senin 00.30 lanjutan Minggu malam");
  Jadwal d = periksa(J(R("3", "10:00", "12:00") "," R("3", "11:00", "14:00"))).jadwal;
  hasil(sisaJadwal(d, pada(3, 10, 0)) == 240, "yang bertumpuk disambung");
  hasil(sisaJadwal(Jadwal(), 0) == 0, "jadwal kosong");
  char t[400]; tulisJadwal(j, t, sizeof t);
  hasil(std::string(t) == "- Senin, Selasa, Rabu, Kamis, Jumat, Minggu: 22.00 sampai 04.30 besoknya", t);
  char kecil[20]; tulisJadwal(j, kecil, sizeof kecil); hasil(strlen(kecil) == 19, "teks tidak melewati batas");
  Jadwal penuh = periksa(J(R("1,2,3,4,5,6","01:00","02:00") "," R("1,2,3,4,5,6","04:00","05:00") "," R("1,2,3,4,5,6","07:00","08:00") "," R("1,2,3,4,5,6","10:00","11:00") "," R("1,2,3,4,5,6","13:00","14:00") "," R("1,2,3,4,5,6","16:00","15:00"))).jadwal;
  char besar[2000]; for (int i = 0; i < 6; i++) penuh.isi[i] = {0x3F, 1320, 270}; penuh.jumlah = 6;
  tulisJadwal(penuh, besar, sizeof besar); printf("teks terpanjang: %zu\n", strlen(besar));
  printf("gagal=%d\n", gagal);
  return gagal;
}
