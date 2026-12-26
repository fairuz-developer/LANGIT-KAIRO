// Papan nama toko: semua tulisan dilukis di satu kanvas, supaya cukup satu gambar untuk seluruh kota.
import * as T from 'three';
import { ikutKabut } from '../inti/bahan.js';

// [tulisan Arab, tulisan Latin, warna latar, warna tulisan]
export const PAPAN = {
  warung: ['مطعم نوسانتارا', 'Warung Nusantara', '#b3261e', '#fff4d6'],
  baqala: ['بقالة النور', 'Baqala An-Nur', '#0f6b4f', '#ffffff'],
  buku: ['مكتبة الفكر', 'Toko Buku Al-Fikr', '#1d3f73', '#ffe9b0'],
  kushari: ['كشري الحارة', 'Kushari El-Hara', '#e2a012', '#3a1a08'],
  apotek: ['صيدلية السلامة', 'Apotek As-Salamah', '#f4f7f5', '#0c7a4b'],
  roti: ['مخبز السنبلة', 'Roti As-Sunbula', '#7a4320', '#ffe7c2'],
  jus: ['عصير القصب', 'Jus Tebu', '#3f8f2f', '#fffbe0'],
  pulsa: ['سنترال ونت', 'Pulsa & Internet', '#23253a', '#5fe0d0'],
  cukur: ['صالون الشباب', 'Pangkas Rambut', '#2b2b2b', '#ffffff'],
  laundry: ['مغسلة', 'Laundry Kilat', '#2a7fb0', '#ffffff'],
  sayur: ['خضار وفاكهة', 'Sayur & Buah', '#f1e3b8', '#2f6b2a'],
  baju: ['ملابس', 'Butik Pakaian', '#6b2f5c', '#ffe3f0'],
  ahwa: ['قهوة العمدة', 'Kedai Kopi', '#4a2c1a', '#ffd98a'],
  alat: ['أدوات منزلية', 'Perabot Rumah', '#c4501b', '#fff2dc'],
  kampus: ['جامعة الأزهر', 'Universitas Al-Azhar', '#f3ead2', '#14523c'],
  fakultas: ['كلية الدراسات الإسلامية', 'Fakultas Studi Islam', '#f3ead2', '#14523c'],
  perpus: ['المكتبة', 'Perpustakaan', '#f3ead2', '#14523c'],
  kelas: ['مبنى المحاضرات', 'Gedung Kuliah', '#f3ead2', '#14523c'],
  imarah: ['عمارة ١٤', 'Imarah 14', '#1f5f8a', '#ffffff'],
  halte: ['موقف ميكروباص', 'Halte Mikrobus', '#1f5f8a', '#ffffff'],
  tutup: ['الطريق مغلق', 'Wilayah berikutnya sedang dibangun', '#f2b81f', '#241a08'],
  taman: ['حديقة الحي العاشر', 'Taman Hayy Asyir', '#2d6b3c', '#ffffff'],
  masjid: ['مسجد الرحمة', 'Masjid Ar-Rahmah', '#14523c', '#ffe9b0'],
  darrasah: ['الدراسة', 'Darrasah', '#1f3f7a', '#ffffff'],
  masjidtua: ['مسجد السلام', 'Masjid As-Salam', '#1d4a3a', '#ffe2a0'],
  attar: ['عطارة البركة', 'Rempah Al-Barakah', '#1e6b46', '#fff0c8'],
  lampu: ['فوانيس الشرق', 'Lentera Timur', '#7a1f2a', '#ffd98a'],
  kitab: ['كتب قديمة', 'Kitab Bekas', '#b8521f', '#fff4dc'],
  khayyat: ['خياط الأناقة', 'Penjahit', '#24406e', '#ffffff'],
  nafaq: ['نفق المشاة', 'Penyeberangan Bawah Tanah', '#1f3f7a', '#ffffff'],
  kios: ['كشك إندونيسيا', 'Kios Tanah Air', '#b3261e', '#ffffff'],
  asrama: ['سكن الطلبة', 'Flat Mahasiswa', '#1f5f4a', '#ffffff'],
};
export const NAMA_PAPAN = Object.keys(PAPAN);
const KOLOM = 3, BARIS = Math.ceil(NAMA_PAPAN.length / KOLOM), W = 512, H = 128;

export function lukisPapan() {
  const k = document.createElement('canvas'); k.width = KOLOM * W; k.height = BARIS * H; const g = k.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const muat = (isi, huruf, besar, lebar) => { do g.font = `${besar}px ${huruf}`; while (g.measureText(isi).width > lebar && (besar -= 2) > 14); };
  NAMA_PAPAN.forEach((n, i) => {
    const [arab, latin, latar, tinta] = PAPAN[n], x = (i % KOLOM) * W, y = Math.floor(i / KOLOM) * H;
    g.fillStyle = latar; g.fillRect(x, y, W, H); g.strokeStyle = tinta; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, W - 14, H - 14); g.globalAlpha = 1; g.fillStyle = tinta;
    g.direction = 'rtl'; muat(arab, 'Lalezar, Cairo, Arial', 66, W - 60); g.fillText(arab, x + W / 2, y + H * .38);
    g.direction = 'ltr'; muat(latin, 'Cairo, Arial', 32, W - 50); g.fillText(latin, x + W / 2, y + H * .80);
  });
  return k;
}

// Mengumpulkan semua papan menjadi satu benda.
export class KumpulanPapan {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  tambah(nama, x, y, z, putar, w, h) {
    const k = NAMA_PAPAN.indexOf(nama), u0 = (k % KOLOM) / KOLOM, v1 = 1 - Math.floor(k / KOLOM) / BARIS, c = Math.cos(putar), s = Math.sin(putar), a = this.p.length / 3;
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(x + dx * w / 2 * c, y + dy * h / 2, z - dx * w / 2 * s); this.n.push(s, 0, c); this.u.push(u0 + (dx + 1) / 2 / KOLOM, v1 - (1 - dy) / 2 / BARIS); }
    this.i.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  jadi(seragam) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i);
    const t = new T.CanvasTexture(lukisPapan()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const b = ikutKabut(new T.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0 })); const m = new T.Mesh(g, b); m.receiveShadow = true; m.onBeforeRender = () => { b.emissiveIntensity = seragam.malam.value * .75; };
    return m;
  }
}
