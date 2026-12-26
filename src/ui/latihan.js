// Daftar latihan gerak: membantu pemain mencoba semua kontrol satu per satu.
import { DUNIA } from '../dunia/peta.js';

export class Latihan {
  constructor() { this.jarak = 0; this.lari = 0; this.putar = 0; this.selesai = new Set(); }
  daftar(sentuh) { return [
    ['jalan', 'Jalan', sentuh ? 'geser jempol di kiri layar' : 'tombol W A S D'],
    ['kamera', 'Putar kamera', sentuh ? 'geser jari di kanan layar' : 'gerakkan mouse'],
    ['lompat', 'Lompat 3 kali', sentuh ? 'tombol Lompat' : 'Spasi'],
    ['lari', 'Lari 3 detik', sentuh ? 'tombol Lari' : 'tahan Shift'],
    ['benteng', 'Naik ke Benteng Tua', 'ikuti pusaran tinta di langit'],
  ]; }
  // Mengembalikan nama latihan yang baru saja selesai
  perbarui(dt, p, kamera, wilayah) {
    if (p.diTanah && p.laju > .5) this.jarak += p.laju * dt; if (p.berlari && p.laju > 4) this.lari += dt;
    const beres = { jalan: this.jarak > 10, kamera: kamera.putaran > 2.6, lompat: p.jumlahLompat >= 3, lari: this.lari > 3, benteng: wilayah === 'Benteng Tua' };
    for (const k in beres) if (beres[k] && !this.selesai.has(k)) { this.selesai.add(k); return k; } return null;
  }
}
