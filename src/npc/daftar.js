// Warga yang punya nama, latar, sifat, tujuan, dan jadwal harian.
// jadwal: [jam mulai, tempat, sikap]. Tempat ada di TITIK di bawah. sikap: diam | jaga | bicara | duduk | pulang (masuk rumah)
import { KAMPUS } from '../dunia/peta.js';

export const TITIK = {
  rumah14: [-47, 60, 0], rumahBarat: [-60, 60.4, 0], rumahSelatan: [-66, 71.4, Math.PI], rumahTimur: [0, 60.4, 0], rumahKampus: [70, 60.4, 0],
  depan14: [-44.6, 60.2, .3], simpang: [-37.9, 58.8, 1.2],
  warung: [-26.2, 42.6, -Math.PI / 2], warungTamu: [-26.4, 39.4, -.3], warungTamu2: [-26, 38, Math.PI + .3], kushari: [-26.3, 31.2, -Math.PI / 2], baqala: [-38, 29, Math.PI / 2], baqalaTamu: [-37.8, 26.6, -.4], sayur: [-2, 61, 0], buku: [-26.3, 21.6, -1.2],
  gerbang: [55.8, -11.4, 0], pelataran: [57.6, -45, .8], pelataran2: [59.2, -43.8, -2.3], perpus: [27.4, -56, 1.4], perpus2: [27.6, -60.6, 1.9], kelas: [93.6, -53.4, -1.4], kelas2: [93.4, -58, -1.8], fakultas: [55.6, -74.6, .2],
  masjid: [-26.4, -28, .3], masjid2: [-20, -27.6, -.3], taman: [-50, -30.4, .5], lapangan: [-56.4, -47, -1.4], lapangan2: [-58, -50.6, -.4],
  bangkuTaman: [-54.4, -27, 0], bangkuTaman2: [-45.5, -27, 0], bangkuTaman3: [-52.8, -20, Math.PI / 2], bangkuKampus: [53.9, -23.7, Math.PI / 2], bangkuKampus2: [66.1, -31.2, -Math.PI / 2],
};

export const WARGA = [
  { id: 'rafi', nama: 'Rafi Pratama', umur: 22, peran: 'Mahasiswa tingkat tiga', latar: 'Berasal dari Bandung dan sudah tiga tahun di Kairo.', sifat: 'ramah, suka bercanda, agak pelupa', tujuan: 'Ingin membuka jasa desain sebelum lulus.',
    rupa: { jk: 'L', kulit: 1, rambut: 1, baju: 2, warnaBaju: 2, warnaBawah: 0, tinggi: 2, badan: 1 }, jadwal: [[0, 'rumah14', 'pulang'], [7.2, 'simpang', 'diam'], [10, 'kelas', 'bicara'], [13.5, 'warungTamu', 'bicara'], [16, 'lapangan', 'diam'], [18.6, 'warungTamu', 'bicara'], [21.6, 'rumah14', 'pulang']] },
  { id: 'nisrina', nama: 'Nisrina Azzahra', umur: 21, peran: 'Mahasiswi tingkat dua', latar: 'Berasal dari Padang dan hafal letak semua rak di perpustakaan.', sifat: 'tenang, teliti, suka menolong', tujuan: 'Ingin melanjutkan kuliah sampai menjadi peneliti hadis.',
    rupa: { jk: 'P', kulit: 1, rambut: 0, warnaRambut: 8, baju: 1, warnaBaju: 6, badan: 0, tinggi: 1 }, jadwal: [[0, 'rumahTimur', 'pulang'], [7.5, 'perpus', 'diam'], [10.5, 'kelas2', 'diam'], [13, 'bangkuKampus', 'duduk'], [15.5, 'buku', 'diam'], [18, 'rumahTimur', 'pulang']] },
  { id: 'laras', nama: 'Bu Laras', umur: 45, peran: 'Pemilik Warung Nusantara', latar: 'Berasal dari Solo dan sudah belasan tahun tinggal di Hayy Asyir.', sifat: 'hangat, cerewet, tidak tega melihat orang lapar', tujuan: 'Ingin membuka cabang kedua.',
    rupa: { jk: 'P', kulit: 2, rambut: 2, warnaRambut: 3, baju: 0, warnaBaju: 4, warnaBawah: 1, badan: 2, tinggi: 0, tas: false, tua: true }, jadwal: [[0, 'rumahTimur', 'pulang'], [6.5, 'warung', 'jaga'], [22, 'rumahTimur', 'pulang']] },
  { id: 'mahmoud', nama: 'Am Mahmoud', umur: 58, peran: 'Penjaga Imarah 14', latar: 'Berasal dari Aswan dan kenal semua penghuni imarah.', sifat: 'sabar, jenaka, tajam ingatannya', tujuan: 'Ingin menyekolahkan cucunya sampai kuliah.',
    rupa: { jk: 'L', kulit: 4, jubah: true, kain: 0x6f8794, sorban: true, kumis: true, uban: true, tua: true, tas: false, badan: 1, tinggi: 1 }, jadwal: [[0, 'rumah14', 'pulang'], [6, 'depan14', 'jaga'], [12, 'masjid', 'diam'], [13.2, 'depan14', 'jaga'], [22.5, 'rumah14', 'pulang']] },
  { id: 'samir', nama: 'Hajj Samir', umur: 63, peran: 'Pemilik Baqala An-Nur', latar: 'Lahir dan besar di Kairo, membuka toko ini bersama ayahnya.', sifat: 'jujur, hemat bicara, dermawan diam-diam', tujuan: 'Ingin tokonya diteruskan oleh cucunya.',
    rupa: { jk: 'L', kulit: 2, jubah: true, kain: 0xd8d2c4, peci: true, kopiah: true, kumis: true, janggut: 1, uban: true, tua: true, tas: false, badan: 2, tinggi: 0 }, jadwal: [[0, 'rumahBarat', 'pulang'], [8, 'baqala', 'jaga'], [23, 'rumahBarat', 'pulang']] },
  { id: 'khalid', nama: 'Dr. Khalid Mansour', umur: 52, peran: 'Dosen', latar: 'Mengajar sejarah peradaban selama dua puluh tahun.', sifat: 'tegas, adil, menghargai pertanyaan bagus', tujuan: 'Ingin menerbitkan buku tentang mahasiswa asing di Kairo.',
    rupa: { jk: 'L', kulit: 1, rambut: 0, warnaRambut: 4, uban: true, kumis: true, kacamata: true, tua: true, baju: 0, warnaBaju: 0, warnaBawah: 1, tas: false, badan: 1, tinggi: 2 }, jadwal: [[0, 'rumahKampus', 'pulang'], [8, 'fakultas', 'diam'], [10, 'kelas', 'diam'], [12.6, 'perpus2', 'diam'], [15, 'fakultas', 'bicara'], [17, 'rumahKampus', 'pulang']] },
  { id: 'yusuf', nama: 'Syekh Yusuf', umur: 48, peran: 'Pengajar di Masjid Ar-Rahmah', latar: 'Membimbing pelajar dari banyak negara membaca Al-Qur’an.', sifat: 'lembut, telaten, murah senyum', tujuan: 'Ingin setiap pelajar pulang dengan bacaan yang lebih baik.',
    rupa: { jk: 'L', kulit: 2, jubah: true, kain: 0xf0ece0, peci: true, kopiah: true, janggut: 1.3, tua: true, tas: false, badan: 1, tinggi: 1 }, jadwal: [[0, 'rumahBarat', 'pulang'], [6, 'masjid2', 'diam'], [9, 'taman', 'diam'], [11.5, 'masjid2', 'diam'], [17, 'masjid2', 'bicara'], [21, 'rumahBarat', 'pulang']] },
  { id: 'salma', nama: 'Salma Hassan', umur: 20, peran: 'Mahasiswi asal Kairo', latar: 'Sedang belajar bahasa Indonesia dari teman-temannya.', sifat: 'ceria, penasaran, berani mencoba', tujuan: 'Ingin mengunjungi Yogyakarta.',
    rupa: { jk: 'P', kulit: 0, rambut: 1, warnaRambut: 4, baju: 2, warnaBaju: 1, warnaBawah: 0, badan: 1, tinggi: 2 }, jadwal: [[0, 'rumahKampus', 'pulang'], [8.5, 'pelataran', 'bicara'], [11, 'kelas2', 'diam'], [13.5, 'pelataran', 'bicara'], [16, 'bangkuTaman2', 'duduk'], [18.5, 'rumahKampus', 'pulang']] },
  { id: 'dimas', nama: 'Dimas Wicaksono', umur: 23, peran: 'Pengurus olahraga pelajar', latar: 'Berasal dari Malang dan mengatur jadwal futsal tiap pekan.', sifat: 'semangat, blak-blakan, setia kawan', tujuan: 'Ingin mengadakan turnamen antarnegara.',
    rupa: { jk: 'L', kulit: 3, rambut: 3, baju: 3, warnaBaju: 5, warnaBawah: 1, badan: 2, tinggi: 2, tas: false }, jadwal: [[0, 'rumahSelatan', 'pulang'], [8.5, 'pelataran2', 'bicara'], [11, 'bangkuKampus2', 'duduk'], [13.6, 'warungTamu2', 'bicara'], [15.5, 'lapangan2', 'diam'], [18.6, 'warungTamu2', 'bicara'], [21.4, 'rumahSelatan', 'pulang']] },
  { id: 'aisyah', nama: 'Aisyah Rahmania', umur: 24, peran: 'Relawan persatuan pelajar', latar: 'Berasal dari Makassar dan membantu mahasiswa baru mengurus berkas.', sifat: 'rapi, tegas, bisa diandalkan', tujuan: 'Ingin bekerja di bidang pendidikan sepulang dari Mesir.',
    rupa: { jk: 'P', kulit: 2, rambut: 0, warnaRambut: 1, baju: 0, warnaBaju: 0, warnaBawah: 0, badan: 1, tinggi: 1, kacamata: true }, jadwal: [[0, 'rumahSelatan', 'pulang'], [8, 'gerbang', 'diam'], [12, 'pelataran2', 'diam'], [14, 'gerbang', 'diam'], [16.5, 'sayur', 'diam'], [18, 'rumahSelatan', 'pulang']] },
  { id: 'umkarim', nama: 'Umm Karim', umur: 50, peran: 'Tetangga Imarah 14', latar: 'Ibu empat anak yang masakannya terkenal satu blok.', sifat: 'penyayang, suka bercerita, pandai menawar', tujuan: 'Ingin mengumpulkan semua anaknya saat hari raya.',
    rupa: { jk: 'P', kulit: 1, rambut: 2, warnaRambut: 7, baju: 1, warnaBaju: 7, badan: 2, tinggi: 0, tas: false, tua: true }, jadwal: [[0, 'rumah14', 'pulang'], [8, 'sayur', 'diam'], [10, 'baqalaTamu', 'bicara'], [12, 'rumah14', 'pulang'], [16, 'bangkuTaman', 'duduk'], [18.2, 'rumah14', 'pulang']] },
  { id: 'karim', nama: 'Karim', umur: 19, peran: 'Penjaga kedai kushari', latar: 'Anak bungsu Umm Karim, bekerja sambil menabung.', sifat: 'lincah, jahil, pekerja keras', tujuan: 'Ingin membuka kedai kushari sendiri.',
    rupa: { jk: 'L', kulit: 2, rambut: 2, baju: 3, warnaBaju: 3, warnaBawah: 0, badan: 0, tinggi: 1, tas: false }, jadwal: [[0, 'rumah14', 'pulang'], [9, 'kushari', 'jaga'], [16, 'lapangan', 'diam'], [18, 'kushari', 'jaga'], [23, 'rumah14', 'pulang']] },
];

// Warga tanpa nama yang lalu-lalang
export const SINGGAH = [[-20, 12, 0], [-60, 11.4, Math.PI], [-37.8, 36, 1.57], [-26, 25, -1.57], [16, 62, 3.1], [-12, 60.2, 0], [-70, 71.6, 3.1], [10, 71.6, 3.1], [48, 61, 0], [60, 11.6, 3.1], [44, 11.4, 3.1], [56, 71.4, 3.1], [-50, -14, 0], [-46.6, -40, 1.57], [-30, -22, 0], [64, -30, -1.57], [56, -60, 1.57], [36, -52, 0], [84, -50, 0], [66, -12, 0], [94, -44, -1.57], [-84, -8, 0], [-112, 12, 3.1], [-90, 63, 3.1]];
export const RUMAH = [[-47, 60], [-60, 60.4], [-66, 71.4], [0, 60.4], [70, 60.4], [-118, 12], [48, 71.4], [-86, 60.4]];
export const adaDiKampus = o => o.x > KAMPUS[0] && o.x < KAMPUS[2] && o.z > KAMPUS[1] && o.z < KAMPUS[3];
