// Jalannya percakapan: salam, topik yang bisa ditanyakan, lalu pamit. Riwayatnya disimpan.
// k.tambahan = pilihan khusus di urutan teratas, misalnya belanja: [[teks, fungsi]]
import { ISI } from './percakapan.js';

export function mulaiBicara(ui, orang, k, kenal, tutup) {
  const isi = ISI[orang.id], lama = kenal[orang.id], q = kenal[orang.id] = lama || { kali: 0, hari: k.hari, topik: [] }; q.kali++; q.hari = k.hari;
  const kepala = { nama: orang.nama, peran: orang.peran };
  const ucap = (baris, lalu) => { const [a, ...sisa] = baris; ui.bicara({ ...kepala, isi: a, lanjut: () => (sisa.length ? ucap(sisa, lalu) : lalu()) }); };
  const menu = teks => ui.bicara({ ...kepala, isi: teks, pilihan: [...(k.tambahan || []), ...isi.topik.map(([t, jawab], i) => [t, () => { if (!q.topik.includes(i)) q.topik.push(i); ucap(jawab, () => menu('Ada lagi yang mau ditanyakan?')); }, q.topik.includes(i)]), ['Sampai jumpa.', tutup]] });
  if (lama) menu(isi.salam(k)); else { const b = isi.kenal(k); ucap(b.slice(0, -1), () => menu(b.at(-1))); }
}
