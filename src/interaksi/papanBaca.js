// Papan dan tanda yang bisa dibaca pemain.
import { BARANG, TOKO } from '../toko/barang.js';

export const BACAAN = [
  { x: 48.6, z: -10.9, r: 2, label: 'Baca denah kampus', judul: 'Denah kampus', isi: ['Lurus ke utara: Fakultas Studi Islam, gedung berkubah hijau.', 'Barat: Perpustakaan. Timur: Gedung Kuliah.', 'Pelataran di tengah terbuka untuk semua mahasiswa.'] },
  { x: 52, z: -69.4, r: 2.2, label: 'Baca pengumuman', judul: 'Pengumuman fakultas', jejak: 'jadwal', isi: ['Bahasa Arab, Dr. Mariam Adel: Ahad dan Rabu, pukul 10.00.', 'Sejarah Peradaban, Dr. Khalid Mansour: Senin dan Kamis, pukul 10.00.', 'Semua di Gedung Kuliah, sebelah timur pelataran. Pintu dibuka 09.30 dan ditutup 11.00.', 'Pertemuan keempat ujian tengah semester, pertemuan kedelapan ujian akhir.'] },
  { x: -26, z: 44.4, r: 1.6, label: 'Baca daftar menu', judul: 'Menu Warung Nusantara', harga: TOKO.laras.isi.map(id => [BARANG[id].nama, BARANG[id].harga]), isi: [`Buka pukul ${TOKO.laras.buka}. Pesan langsung kepada Bu Laras.`] },
  { x: -48.4, z: 11.6, r: 2, label: 'Baca papan halte', judul: 'Halte An-Nahhas', isi: ['Sisi ini ke arah timur, menuju kampus. Untuk ke arah barat, tunggu di seberang jalan.', 'Lambaikan tangan, mikrobus akan berhenti. Ongkos 8 LE sekali naik.', 'Taksi bisa dipanggil dari trotoar mana pun di Jalan An-Nahhas.'] },
];
