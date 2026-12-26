// Peta Nasr City. Satuannya meter: x = timur, z = selatan.
export const BATAS = { x0: -158, x1: 158, z0: -128, z1: 134 };
export const TROTOAR = 2.6, TINGGI_TROTOAR = .15;

// Jalan mendatar (h) atau tegak (v): p = letak, a..b = rentang, w = lebar
export const JALAN = [
  { nama: 'Jalan An-Nahhas', arah: 'h', p: 0, a: -258, b: 258, w: 20, utama: true },
  { nama: 'Jalan Suq', arah: 'h', p: 66, a: -175, b: 100, w: 9 },
  { nama: 'Jalan Madrasah', arah: 'h', p: 124, a: -175, b: 100, w: 8 },
  { nama: 'Jalan Utara', arah: 'h', p: -72, a: -175, b: -8, w: 8 },
  { nama: 'Gang Satu', arah: 'v', p: -100, a: 0, b: 150, w: 8 },
  { nama: 'Jalan Hayy Asyir', arah: 'v', p: -32, a: 0, b: 150, w: 10 },
  { nama: 'Gang Dua', arah: 'v', p: 36, a: 0, b: 150, w: 8 },
  { nama: 'Gang Tiga', arah: 'v', p: 96, a: 0, b: 128, w: 8 },
  { nama: 'Jalan Taman', arah: 'v', p: -78, a: -150, b: 0, w: 8 },
];

// Penyeberangan: [x, z, lebar x, lebar z]
export const ZEBRA = [[-41, 0, 3, 20], [60, 0, 3, 20], [-32, 15, 10, 3], [-32, 57, 10, 3], [-42, 66, 3, 9]];

// Kawasan berpagar atau terbuka: [x0, z0, x1, z1]
export const KAMPUS = [2, -122, 132, -13];
export const TAMAN = [-72, -66, -8, -13];
export const KOTA_TUA = [-158, -128, -82, -10]; // kawasan Darrasah
// Jalan setapak di taman dan kampus: [x0, z0, x1, z1]
export const SETAPAK = [
  [-52, -65, -48, -12], [-71, -32, -9, -28.5], [-40, -29, -9, -16],
  [53, -78, 67, -10.5], [24, -58, 100, -46], [20, -72, 30, -44], [90, -72, 100, -40], [40, -80, 80, -72],
];

// Tempat yang dikenal permainan. Dipakai NPC, penunjuk arah, dan peta kecil.
export const TEMPAT = {
  rumah: { nama: 'Imarah 14', x: -47, z: 60.2, arah: 0 },
  warung: { nama: 'Warung Nusantara', x: -26.1, z: 41, arah: -Math.PI / 2 },
  baqala: { nama: 'Baqala An-Nur', x: -38, z: 28.6, arah: Math.PI / 2 },
  buku: { nama: 'Toko Buku Al-Fikr', x: -26.1, z: 21, arah: -Math.PI / 2 },
  halte: { nama: 'Halte An-Nahhas', x: -52, z: 12.2, arah: Math.PI },
  gerbang: { nama: 'Gerbang Kampus', x: 60, z: -11.4, arah: 0 },
  fakultas: { nama: 'Fakultas', x: 60, z: -73, arah: 0 },
  perpus: { nama: 'Perpustakaan', x: 32, z: -58, arah: Math.PI / 2 },
  kelas: { nama: 'Gedung Kuliah', x: 95.4, z: -56, arah: Math.PI / 2 },
  pelataran: { nama: 'Pelataran Kampus', x: 60, z: -44, arah: 0 },
  taman: { nama: 'Taman Hayy Asyir', x: -50, z: -30, arah: 0 },
  masjid: { nama: 'Masjid Ar-Rahmah', x: -24, z: -28.5, arah: 0 },
  lapangan: { nama: 'Lapangan Bola', x: -60, z: -50, arah: 0 },
  darrasah: { nama: 'Gerbang Darrasah', x: -119, z: -13.6, arah: 0 },
  maidan: { nama: 'Alun-alun Darrasah', x: -119, z: -48.6, arah: 0 },
  masjidtua: { nama: 'Masjid As-Salam', x: -147, z: -49.6, arah: 0 },
  kios: { nama: 'Kios Tanah Air', x: -109.6, z: -48.6, arah: Math.PI / 2 },
  tembok: { nama: 'Tembok Kota Tua', x: -119, z: -100, arah: 0 },
};
// Pemberhentian mikrobus di Jalan An-Nahhas. Tiap nama punya tempat tunggu di kedua sisi jalan.
export const HENTIAN = [{ nama: 'Darrasah', x: -112 }, { nama: 'Halte An-Nahhas', x: -52 }, { nama: 'Gerbang Kampus', x: 47 }, { nama: 'Ujung Timur', x: 122 }];
export const MULAI = { x: -48.6, z: 60.5, arah: Math.PI / 2 };

export const dalam = ([x0, z0, x1, z1], x, z) => x > x0 && x < x1 && z > z0 && z < z1;
export function namaWilayah(x, z) {
  if (dalam(KAMPUS, x, z)) return 'Kampus Al-Azhar';
  if (dalam(TAMAN, x, z)) return 'Taman Hayy Asyir';
  if (dalam(KOTA_TUA, x, z)) return 'Darrasah';
  const j = JALAN.find(j => (j.arah === 'h' ? Math.abs(z - j.p) < j.w / 2 + TROTOAR && x > j.a && x < j.b : Math.abs(x - j.p) < j.w / 2 + TROTOAR && z > j.a && z < j.b));
  return j ? j.nama : z > 0 ? 'Hayy Asyir' : 'Nasr City';
}
// Jenis permukaan untuk bunyi langkah kaki
const PASIR = [[-78, 25, -56, 47], [-10, 25, 14, 47], [100, 10, 170, 128], [-70, -64, -53.5, -36], [-158, -122, -83, -88]];
export const permukaan = (x, z) => (PASIR.some(q => dalam(q, x, z)) ? 'Tanah' : (dalam(KAMPUS, x, z) || dalam(TAMAN, x, z)) && !SETAPAK.some(q => dalam(q, x, z)) ? 'Rumput' : 'Batu');
// Badan jalan (bukan trotoar) pada titik ini?
export const diJalan = (x, z) => JALAN.some(j => (j.arah === 'h' ? Math.abs(z - j.p) < j.w / 2 && x > j.a && x < j.b : Math.abs(x - j.p) < j.w / 2 && z > j.a && z < j.b));
export const diZebra = (x, z) => ZEBRA.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2);
