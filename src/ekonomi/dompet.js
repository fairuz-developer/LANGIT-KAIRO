// Dompet pemain: uang dalam pound Mesir (LE), catatan pemasukan dan pengeluaran, serta kiriman tiap pekan.
import { LATAR } from '../player/rupa.js';

// Uang yang datang setiap Sabtu pagi, tergantung latar belakang yang dipilih
export const KIRIMAN = {
  hemat: { jumlah: 500, dari: 'Kiriman dari rumah' }, beasiswa: { jumlah: 700, dari: 'Uang saku beasiswa' }, keluarga: { jumlah: 1000, dari: 'Kiriman dari rumah' },
  dagang: { jumlah: 550, dari: 'Bagi hasil dagangan di rumah' }, organisasi: { jumlah: 600, dari: 'Kiriman dari rumah' },
};
export const JAM_KIRIMAN = 8, MAKS_CATATAN = 40;
export const uangAwal = latar => LATAR.find(l => l.id === latar)?.uang ?? LATAR[0].uang;
export const tulisLE = n => `${String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.')} LE`;

// Pekan ke berapa menurut kiriman: berganti hari Sabtu pukul 08.00
const pekanKiriman = (hari, jam) => Math.floor((hari - 1 - (jam < JAM_KIRIMAN ? 1 : 0)) / 7);

export class Dompet {
  constructor({ uang, catatan = [], pekan } = {}, latar = 'hemat', hari = 1, jam = 8) { this.latar = latar; this.uang = Number.isFinite(uang) ? uang : uangAwal(latar); this.catatan = catatan; this.pekan = Number.isInteger(pekan) ? pekan : pekanKiriman(hari, jam); }
  #tulis(jumlah, untuk, jenis, hari) { this.catatan.push({ hari, jumlah, untuk, jenis }); if (this.catatan.length > MAKS_CATATAN) this.catatan.shift(); }

  cukup(n) { return this.uang >= n; }
  bayar(n, untuk, jenis, hari) { if (!(n >= 0) || !this.cukup(n)) return false; this.uang -= n; if (n > 0) this.#tulis(-n, untuk, jenis, hari); return true; }
  terima(n, dari, hari) { this.uang += n; this.#tulis(n, dari, 'masuk', hari); }

  // Dipanggil terus-menerus; mengembalikan kiriman yang baru datang, atau null
  periksaKiriman(hari, jam) { const p = pekanKiriman(hari, jam); if (p <= this.pekan) return null; const k = KIRIMAN[this.latar] ?? KIRIMAN.hemat, n = p - this.pekan; this.pekan = p; this.terima(k.jumlah * n, k.dari, hari); return { jumlah: k.jumlah * n, dari: k.dari }; }
  hariKirimanBerikut() { return (this.pekan + 1) * 7 + 1; }

  // Ringkasan pengeluaran sejak hari tertentu, dikelompokkan menurut jenisnya
  ringkas(sejak) { const r = {}; for (const c of this.catatan) if (c.jumlah < 0 && c.hari >= sejak) r[c.jenis] = (r[c.jenis] || 0) - c.jumlah; return r; }
  data() { return { uang: this.uang, catatan: this.catatan, pekan: this.pekan }; }
}

export function rapikanDompet(d) {
  const a = d && typeof d === 'object' ? d : {}, c = Array.isArray(a.catatan) ? a.catatan : [];
  return { uang: Number.isFinite(a.uang) ? Math.min(9999999, Math.max(0, Math.round(a.uang))) : undefined, pekan: Number.isInteger(a.pekan) && a.pekan >= -1 ? a.pekan : undefined,
    catatan: c.filter(q => q && Number.isFinite(q.jumlah) && Number.isFinite(q.hari) && typeof q.untuk === 'string').slice(-MAKS_CATATAN).map(q => ({ hari: Math.round(q.hari), jumlah: Math.round(q.jumlah), untuk: q.untuk.slice(0, 60), jenis: JENIS[q.jenis] ? q.jenis : 'lain' })) };
}
export const JENIS = { makan: 'Makan dan minum', belanja: 'Belanja', buku: 'Buku dan alat tulis', jalan: 'Ongkos jalan', lain: 'Lain-lain', masuk: 'Pemasukan' };
