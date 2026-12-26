// Mengatur urusan warga: apa yang tersedia di setiap bagian hari, di mana tempatnya, dan apa hadiahnya.
import { acakBerbenih } from '../inti/mat.js';
import { PERKARA } from './perkara.js';

// Tempat berdirinya pemeran: [x, z, arah hadap adegan]
export const TEMPAT_PERKARA = [
  [[-123.8, -46.4, 0], [-128, -14.6, 0], [-20, 61, 0], [22, -10.8, 0]],
  [[-107.4, -73, 0], [-140, -49.6, 0], [-12, 61, 0], [-62, -18.6, 0]],
  [[-94.5, -40, 0], [-110, -14, 0], [-78, 61.2, 0], [80, -10.8, 0]],
];
export const TEMPAT_LAGA = [
  { nama: 'tanah lapang di balik kota tua', x: -124, z: -104 }, { nama: 'gang di utara alun-alun', x: -139, z: -71.8 }, { nama: 'halaman belakang Hayy Asyir', x: -67, z: 36 }, { nama: 'lahan kosong dekat tembok', x: -147, z: -108 },
];
export const TEMPAT_ANTAR = [
  { nama: 'Rempah Al-Barakah', x: -112.4, z: -51.4, barang: 'Sekarung kecil rempah' }, { nama: 'Kitab Bekas', x: -120.6, z: -33.6, barang: 'Seikat kitab' }, { nama: 'Warung Nusantara', x: -26.6, z: 40.6, barang: 'Dua bungkus soto' }, { nama: 'Baqala An-Nur', x: -38.2, z: 24.4, barang: 'Sekotak belanjaan' }, { nama: 'Flat mahasiswa Darrasah', x: -128.2, z: -74.6, barang: 'Paket dari rumah' }, { nama: 'Perpustakaan kampus', x: 28.6, z: -58, barang: 'Buku pinjaman' }, { nama: 'Kios Tanah Air', x: -109.8, z: -46.4, barang: 'Sekotak mi instan' },
];
export const JENIS_URUSAN = {
  perkara: { nama: 'Perkara', warna: 'biru', ikon: 'timbang' }, laga: { nama: 'Copet!', warna: 'merah', ikon: 'kepal' }, antar: { nama: 'Antar barang', warna: 'hijau', ikon: 'paket' }, bos: { nama: 'Karkur', warna: 'merah', ikon: 'kepal' }, naskah: { nama: 'Lembar naskah', warna: 'ungu', ikon: 'gulungan' }, tumpang: { nama: 'Penumpang', warna: 'hijau', ikon: 'orang' },
};
const BAGIAN = ['Pagi', 'Siang', 'Sore', 'Malam'];

export class Urusan {
  // maju = Kemajuan (untuk melihat perkara yang sudah tamat)
  constructor(maju) { this.maju = maju; this.kunci = ''; this.isi = []; this.beres = new Set(maju.beres); }

  // Daftar urusan untuk bagian hari ini. Benihnya tetap, jadi memuat ulang halaman tidak mengubah isinya.
  // tahan(u) = urusan lama yang jangan dihapus dulu, misalnya yang sedang dituju pemain. Urusan baru sejenis menunggu giliran berikutnya
  susun(hari, bagian, tahan = () => false) {
    const kunci = `${hari}-${bagian}`; if (kunci === this.kunci) return false; this.kunci = kunci; const b = BAGIAN.indexOf(bagian), acak = acakBerbenih(hari * 37 + b * 11 + 5), isi = [], tamat = new Set(this.maju.tamat);
    for (let i = 0; i < 12; i++) acak(); // benih yang berdekatan jadi lebih beragam
    const kelompok = [0, 1, 2], sekarang = b === 3 ? 1 : 2; kelompok.sort(() => acak() - .5); // tiap kelompok memakai dua pemeran yang berbeda
    for (const g of kelompok.slice(0, sekarang)) { const semua = PERKARA.filter(p => p.siapa[0] === g * 2), baru = semua.filter(p => !tamat.has(p.id)), p = acak.pilih(baru.length ? baru : semua), t = TEMPAT_PERKARA[g][(hari + b + g) % 4]; isi.push({ id: `${kunci}-p${g}`, jenis: 'perkara', perkara: p, judul: p.judul, x: t[0], z: t[1], arah: t[2], exp: baru.length ? 45 : 20 }); }
    if (b !== 0 || hari > 1) { const bos = this.maju.jumlah.laga >= 3 && this.maju.jumlah.bos === 0 && b >= 2, t = bos ? { nama: 'tanah lapang di balik kota tua', x: -124, z: -104 } : TEMPAT_LAGA[(hari * 3 + b) % TEMPAT_LAGA.length]; isi.push({ id: `${kunci}-l`, jenis: bos ? 'bos' : 'laga', judul: bos ? 'Karkur, kepala komplotan' : 'Tas direbut haromi', tempat: t.nama, x: t.x, z: t.z, jumlah: bos ? 2 : Math.min(3, 2 + Math.floor(this.maju.jumlah.laga / 2)), exp: bos ? 160 : 55 }); }
    if (b !== 3) { const i = Math.floor(acak() * TEMPAT_ANTAR.length); let j = Math.floor(acak() * TEMPAT_ANTAR.length); while (j === i || Math.hypot(TEMPAT_ANTAR[i].x - TEMPAT_ANTAR[j].x, TEMPAT_ANTAR[i].z - TEMPAT_ANTAR[j].z) < 45) j = (j + 1) % TEMPAT_ANTAR.length; const a = TEMPAT_ANTAR[i], c = TEMPAT_ANTAR[j], jarak = Math.hypot(a.x - c.x, a.z - c.z); isi.push({ id: `${kunci}-a`, jenis: 'antar', judul: `Antar ke ${c.nama}`, barang: a.barang, dari: a, ke: c, x: a.x, z: a.z, upah: 15 + Math.round(jarak / 25) * 5, waktu: Math.round(jarak / 2.4 + 35), exp: 30 }); }
    const jenis = u => u.id.split('-').pop(), lama = this.isi.filter(tahan); this.isi = [...lama, ...isi.filter(u => !this.beres.has(u.id) && !lama.some(q => jenis(q) === jenis(u)))]; return true;
  }
  selesai(u) { this.beres.add(u.id); this.maju.beres.push(u.id); this.isi = this.isi.filter(q => q !== u); if (u.jenis === 'perkara' && !this.maju.tamat.includes(u.perkara.id)) this.maju.tamat.push(u.perkara.id); }
}
