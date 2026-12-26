// Menyimpan data di browser (localStorage). Tahap 1: identitas dan pengaturan. Progres menyusul di Tahap 4.
const KUNCI = 'langit-kairo-2';
const AWAL = { versi: 1, nama: '', jenis: '', atur: { mutu: '', teks: 1, kontras: false, peka: 1, balikY: false, kameraIkut: true, garis: 1 } };

// Nama: huruf dari bahasa apa pun, spasi, dan tanda ' . -  Paling panjang 14 huruf.
export const bersihkanNama = s => [...String(s ?? '').normalize('NFC').replace(/[\u2018\u2019`]/g, "'").replace(/[^\p{L}\p{M} '.-]/gu, '').replace(/\s+/g, ' ').replace(/^[ '.-]+/, '')].slice(0, 14).join('').trim();

export function rapikan(d) {
  const a = d && typeof d === 'object' ? d : {}, t = a.atur && typeof a.atur === 'object' ? a.atur : {}, angka = (v, lo, hi, asal) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : asal;
  return { versi: 1, nama: bersihkanNama(a.nama), jenis: ['ikhwan', 'akhwat'].includes(a.jenis) ? a.jenis : '', atur: { mutu: ['rendah', 'sedang', 'tinggi'].includes(t.mutu) ? t.mutu : '', teks: angka(t.teks, .85, 1.5, 1), kontras: t.kontras === true, peka: angka(t.peka, .3, 2.5, 1), balikY: t.balikY === true, kameraIkut: t.kameraIkut !== false, garis: angka(t.garis, 0, 1.6, 1) } };
}
export function muat() { try { return rapikan(JSON.parse(localStorage.getItem(KUNCI))); } catch { return rapikan(AWAL); } }
export function simpan(d) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); return true; } catch { return false; } }
