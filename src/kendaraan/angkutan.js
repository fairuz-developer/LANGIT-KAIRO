// Mikrobus dan taksi yang bisa dipanggil. Kendaraannya diambil dari lalu lintas yang memang sedang lewat.
import { HENTIAN } from '../dunia/peta.js';
import { LAJUR, UJUNG } from './lalulintas.js';

export const ONGKOS = { mikrobus: 8 }, TROTOAR_Z = 11.3; // letak orang menunggu, di kedua sisi jalan
export const sisiJalan = arah => (arah > 0 ? 1 : -1); // ke timur lewat sisi selatan (z positif), ke barat lewat sisi utara
export const hentianBerikut = (x, arah) => HENTIAN.filter(h => arah * (h.x - x) > 12).sort((a, b) => arah * (a.x - b.x));
export const ongkosTaksi = jarak => 15 + Math.round(jarak * .11 / 5) * 5; // dibulatkan ke 5 LE
export const naTujuan = arah => (arah > 0 ? 'timur' : 'barat');

export class Angkutan {
  constructor(lalu) { this.lalu = lalu; this.mobil = null; this.status = null; this.lama = 0; }
  get siap() { return this.status === 'siap'; }

  // Memilih kendaraan yang sedang menuju ke sini. Kalau tidak ada, yang paling jauh dipindahkan ke ujung pandangan.
  panggil(jenis, x, arah) {
    if (this.mobil) return false; const lajur = LAJUR.findIndex(l => l.arah === arah && Math.abs(l.z) > 5), semua = this.lalu.mobil.filter(m => m.jenis === jenis), jauh = m => arah * (x - m.x);
    let m = semua.filter(m => m.arah === arah && jauh(m) > (m.lajur === lajur ? 24 : 48) && jauh(m) < 125).sort((a, b) => jauh(a) - jauh(b))[0];
    if (!m) { m = semua.sort((a, b) => Math.abs(b.x - x) - Math.abs(a.x - x))[0]; let q = x - arah * 105; while (this.lalu.mobil.some(o => o !== m && o.lajur === lajur && Math.abs(o.x - q) < 9)) q -= arah * 5; if (Math.abs(q) > UJUNG) q = arah * -UJUNG; Object.assign(m, { x: q, arah, lajur, z: LAJUR[lajur].z, v: 9 }); }
    m.lajurTuju = lajur; m.tuju = x; m.maksLama ??= m.maks; m.maks = 13; this.mobil = m; this.status = 'datang'; this.lama = 0; return true;
  }
  berangkat(x) { this.mobil.tuju = x; this.status = 'jalan'; this.lama = 0; }
  lepas() { const m = this.mobil; if (m) { m.tuju = null; m.maks = m.maksLama; } this.mobil = null; this.status = null; }

  // Mengembalikan 'siap' ketika baru saja berhenti di depan pemain, 'sampai' di tujuan, atau 'pergi' kalau ditinggal terlalu lama
  perbarui(dt) {
    const m = this.mobil; if (!m) return null; this.lama += dt; const berhenti = m.tuju !== null && Math.abs(m.tuju - m.x) < .7 && m.v < .15;
    if (this.status === 'datang' && berhenti) { this.status = 'siap'; this.lama = 0; return 'siap'; } if (this.status === 'jalan' && berhenti) return 'sampai';
    if ((this.status === 'siap' && this.lama > 25) || (this.status === 'datang' && this.lama > 60)) { this.lepas(); return 'pergi'; } return null;
  }
}
