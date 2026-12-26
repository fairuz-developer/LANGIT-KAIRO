// Aturan jual beli: kapan toko buka, apakah uang cukup, dan ke mana barangnya pergi.
import { TITIK } from '../npc/daftar.js';
import { BARANG, TOKO } from './barang.js';

// Toko buka kalau penjaganya benar-benar sudah berdiri di tempatnya
export function tokoBuka(orang) { const t = TOKO[orang.id]; if (!t || orang.dalam || orang.titik) return null; const [, tempat, sikap] = orang.jadwal[orang.slot] || [], [x, z] = TITIK[t.titik]; return tempat === t.titik && sikap === 'jaga' && Math.hypot(orang.x - x, orang.z - z) < 1.2 ? t : null; }

// Harga setelah potongan (potong = .1 berarti lebih murah 10%)
export const hargaKini = (b, potong = 0) => Math.max(1, Math.round(b.harga * (1 - potong)));

// Mengembalikan { ok, pesan }
export function beli(id, { dompet, tas, kebutuhan, hari, toko, potong = 0 }) {
  const b = BARANG[id]; if (!b) return { ok: false, pesan: 'Barang tidak ada.' };
  if (b.ditempat && kebutuhan.kenyang > 96) return { ok: false, pesan: 'Kamu masih kenyang sekali.' };
  if (!b.ditempat && tas.penuh(id)) return { ok: false, pesan: b.satu ? 'Kamu sudah punya.' : 'Tasmu sudah penuh dengan barang ini.' };
  if (!dompet.bayar(hargaKini(b, potong), toko ? `${b.nama}, ${toko}` : b.nama, b.jenis, hari)) return { ok: false, pesan: 'Uangmu belum cukup.' };
  if (b.ditempat) { kebutuhan.makan(b.kenyang); return { ok: true, makan: true, minum: !!b.minum, pesan: b.minum ? `${b.nama} habis diminum.` : `${b.nama} habis dimakan.` }; }
  tas.tambah(id); return { ok: true, pesan: `${b.nama} masuk ke tas.` };
}
// Memakan barang dari tas
export function pakai(id, { tas, kebutuhan }) {
  const b = BARANG[id]; if (!b?.kenyang || !tas.punya(id)) return { ok: false, pesan: 'Tidak bisa dipakai.' };
  if (kebutuhan.kenyang > 96) return { ok: false, pesan: 'Kamu masih kenyang sekali.' };
  tas.ambil(id); kebutuhan.makan(b.kenyang); return { ok: true, minum: !!b.minum, pesan: b.minum ? `${b.nama} habis diminum.` : `${b.nama} habis dimakan.` };
}
