// Isi tas pemain: { kode barang: jumlah }
import { BARANG } from '../toko/barang.js';
export const MAKS = 12; // paling banyak per jenis barang

export class Tas {
  constructor(isi = {}) { this.isi = { ...isi }; }
  jumlah(id) { return this.isi[id] || 0; }
  punya(id) { return this.jumlah(id) > 0; }
  penuh(id) { return this.jumlah(id) >= (BARANG[id].satu ? 1 : MAKS); }
  tambah(id) { if (this.penuh(id)) return false; this.isi[id] = this.jumlah(id) + 1; return true; }
  ambil(id) { if (!this.punya(id)) return false; if (--this.isi[id] <= 0) delete this.isi[id]; return true; }
  daftar() { return Object.keys(BARANG).filter(id => this.punya(id)).map(id => ({ id, ...BARANG[id], jumlah: this.isi[id] })); }
}
export function rapikanTas(d) { const r = {}; if (d && typeof d === 'object') for (const id of Object.keys(BARANG)) { const n = Math.floor(d[id]); if (!BARANG[id].ditempat && n > 0) r[id] = Math.min(n, BARANG[id].satu ? 1 : MAKS); } return r; }
