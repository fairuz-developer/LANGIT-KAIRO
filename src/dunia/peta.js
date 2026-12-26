// Peta dunia: semua letak penting ada di sini. Satuannya meter.
// x = timur, z = selatan. Kota Lama di selatan, Bukit Benteng di utara.
export const DUNIA = { x: 0, z: -4, r: 170 };
export const BUKIT = { x: 0, z: -108, h: 24, r0: 46, r1: 78, lebar: 1.1 };
export const ALUN = { x: 0, z: 70, r: 17 };
export const OASIS = { x: 104, z: 8, r: 17 };
export const MENARA = { x: 21, z: -126 };           // Menara Naskah, asal tinta ajaib
export const MULAI = { x: -3, z: 128, arah: Math.PI }; // tempat pemain muncul, menghadap utara

export const JALAN = [
  { nama: 'Jalan Qasabah', lebar: 11, titik: [[-6, 156], [-4, 120], [3, 95], [0, 70], [-3, 45], [4, 20], [6, 0]] },
  { nama: 'Lorong Barat', lebar: 6.5, titik: [[-4, 120], [-40, 112], [-62, 92], [-60, 66], [-42, 48], [-3, 45]] },
  { nama: 'Lorong Timur', lebar: 6.5, titik: [[3, 95], [30, 98], [56, 88], [66, 64], [52, 40], [28, 30], [3, 27]] },
  { nama: 'Gang Merpati', lebar: 5, titik: [[-60, 66], [-30, 72], [0, 70]] },
  { nama: 'Gang Tembaga', lebar: 5, titik: [[66, 64], [34, 66], [0, 70]] },
  { nama: 'Gang Kertas', lebar: 5, titik: [[30, 98], [36, 124], [-5, 136]] },
  { nama: 'Gang Lentera', lebar: 5, titik: [[-40, 112], [-38, 134], [-5, 136]] },
];

// Jalan naik ke benteng: [x, z, tinggi]
export const NAIK = [
  { nama: 'Jalan Kereta', lebar: 7, titik: [[6, 0, 0], [22.8, -30.7, 0], [39.9, -45.2, 2.5], [52.9, -59.9, 6.5], [59, -77, 12], [60, -93.4, 17.5], [57, -108, 22], [44, -108, 24]] },
  { nama: 'Tangga Benteng', lebar: 6, titik: [[6, 0, 0], [0, -14, 0], [0, -61, 24], [0, -70, 24]] },
];

// Bentuk kota: dipakai untuk meratakan tanah
export const KOTA = { x0: -84, x1: 88, z0: 4, z1: 162 };

export function namaWilayah(x, z, y = 0) {
  const d = Math.hypot((x - BUKIT.x) / BUKIT.lebar, z - BUKIT.z);
  if (d < 50 && y > 18) return 'Benteng Tua';
  if (d < 86) return 'Bukit Benteng';
  if (Math.hypot(x - ALUN.x, z - ALUN.z) < ALUN.r + 1) return 'Alun-Alun Qalam';
  if (Math.hypot(x - OASIS.x, z - OASIS.z) < OASIS.r + 12) return 'Oasis Timur';
  if (x > KOTA.x0 && x < KOTA.x1 && z > 6 && z < KOTA.z1) return 'Kota Lama';
  return 'Padang Pasir';
}
