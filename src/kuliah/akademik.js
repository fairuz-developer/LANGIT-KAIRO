// Jadwal, kehadiran, dan nilai kuliah. Tiap mata kuliah delapan pertemuan dalam empat pekan.
import { acakBerbenih } from '../inti/mat.js';
import { HARI } from '../waktu/waktu.js';
import { MATA_KULIAH } from './mataKuliah.js';

export const RENCANA = ['materi', 'materi', 'materi', 'uts', 'materi', 'materi', 'materi', 'uas'];
export const JAM_KULIAH = 10, PINTU_BUKA = 9.5, BATAS_TEPAT = 10.25, PINTU_TUTUP = 11, JAM_SELESAI = 11.6, LULUS = 50;
const BOBOT = { hadir: 20, harian: 30, uts: 20, uas: 30 }, JUMLAH_SOAL = { materi: 3, uts: 5, uas: 8 }, ID = Object.keys(MATA_KULIAH);
const sabtuBerikut = hari => (hari <= 1 ? 1 : Math.ceil((hari - 1) / 7) * 7 + 1); // hari ini pun boleh kalau memang Sabtu
const kosong = () => RENCANA.map(() => null);

// Predikat yang dipakai di kampus Mesir
export const predikat = n => (n >= 85 ? 'Mumtaz (istimewa)' : n >= 75 ? 'Jayyid jiddan (sangat baik)' : n >= 65 ? 'Jayyid (baik)' : n >= LULUS ? 'Maqbul (cukup)' : 'Rasib (belum lulus)');
export const namaSesi = i => ({ uts: 'Ujian tengah semester', uas: 'Ujian akhir semester' }[RENCANA[i]] ?? `Pertemuan ${nomorMateri(i) + 1}`);
export const nomorMateri = i => RENCANA.slice(0, i).filter(r => r === 'materi').length;

export class Akademik {
  constructor(d, hari = 1) { this.mk = {}; for (const id of ID) { const a = d?.[id]; this.mk[id] = { mulai: a?.mulai ?? sabtuBerikut(hari), hasil: a?.hasil ?? kosong(), lulus: a?.lulus ?? null, ulang: a?.ulang ?? 0 }; } }
  hariSesi(id, i) { return this.mk[id].mulai + Math.floor(i / 2) * 7 + MATA_KULIAH[id].hari[i % 2] - 1; }
  #sesi(id, i) { const m = MATA_KULIAH[id], jenis = RENCANA[i]; return { id, i, jenis, hari: this.hariSesi(id, i), nama: m.nama, dosen: m.dosen, buku: m.buku, judul: jenis === 'materi' ? m.pelajaran[nomorMateri(i)].judul : namaSesi(i) }; }
  semua() { return ID.flatMap(id => RENCANA.map((_, i) => this.#sesi(id, i))).sort((a, b) => a.hari - b.hari); }

  // Kuliah yang pintunya sedang terbuka
  kini(hari, jam) { if (jam < PINTU_BUKA || jam >= PINTU_TUTUP) return null; const s = this.semua().find(q => q.hari === hari && !this.mk[q.id].hasil[q.i] && this.mk[q.id].lulus === null); return s ? { ...s, terlambat: jam > BATAS_TEPAT } : null; }
  berikut(hari, jam) { return this.semua().find(q => this.mk[q.id].lulus === null && !this.mk[q.id].hasil[q.i] && (q.hari > hari || (q.hari === hari && jam < PINTU_TUTUP))) ?? null; }
  tulisHari(s, hari) { return s.hari === hari ? 'hari ini' : s.hari === hari + 1 ? 'besok' : s.hari < hari + 7 ? HARI[(s.hari - 1) % 7] : `${HARI[(s.hari - 1) % 7]}, hari ke-${s.hari}`; }

  catat(id, i, hadir, benar) { this.mk[id].hasil[i] = { hadir, benar, dari: JUMLAH_SOAL[RENCANA[i]] }; }
  // Pertemuan yang sudah lewat tanpa dihadiri dicatat absen. Mengembalikan daftar yang baru saja terlewat.
  periksaAbsen(hari, jam) { const baru = []; for (const s of this.semua()) if (this.mk[s.id].lulus === null && !this.mk[s.id].hasil[s.i] && (s.hari < hari || (s.hari === hari && jam >= PINTU_TUTUP))) { this.catat(s.id, s.i, 0, 0); baru.push(s); } return baru; }

  // Menutup mata kuliah yang semua pertemuannya sudah berlalu: lulus, atau diulang mulai Sabtu depan
  tutupSemester(hari) {
    const kabar = []; for (const id of ID) { const m = this.mk[id]; if (m.lulus !== null || m.hasil.some(h => !h)) continue; const n = this.nilai(id).akhir; if (n >= LULUS) m.lulus = n; else { m.mulai = sabtuBerikut(hari + 1); m.hasil = kosong(); m.ulang++; } kabar.push({ id, nama: MATA_KULIAH[id].nama, nilai: n, lulus: n >= LULUS }); } return kabar;
  }

  // Nilai sejauh ini. Bagian yang belum berjalan tidak dihitung; akhir hanya dari semua bagian.
  nilai(id) {
    const h = this.mk[id].hasil, isi = h.map((q, i) => q && { ...q, jenis: RENCANA[i] }).filter(Boolean), rata = (d, f) => (d.length ? d.reduce((a, q) => a + f(q), 0) / d.length : null), persen = q => q.benar / q.dari;
    const b = { hadir: rata(isi, q => q.hadir), harian: rata(isi.filter(q => q.jenis === 'materi'), persen), uts: rata(isi.filter(q => q.jenis === 'uts'), persen), uas: rata(isi.filter(q => q.jenis === 'uas'), persen) };
    let jumlah = 0, bobot = 0; for (const k of Object.keys(BOBOT)) if (b[k] !== null) { jumlah += b[k] * BOBOT[k]; bobot += BOBOT[k]; } const sementara = bobot ? Math.round(jumlah / bobot * 100) : null;
    return { ...b, sementara, akhir: h.every(Boolean) ? sementara : null, pertemuan: isi.length, hadirKali: isi.filter(q => q.hadir > 0).length };
  }
  // Pelajaran yang pernah diikuti, untuk buku catatan
  catatan(id) { return this.mk[id].hasil.map((q, i) => (RENCANA[i] === 'materi' && q?.hadir ? MATA_KULIAH[id].pelajaran[nomorMateri(i)] : null)).filter(Boolean); }
  data() { return this.mk; }
}

// Memilih dan mengacak soal. Benih yang sama selalu memberi soal yang sama.
export function siapkanSoal(id, i, benih = 1) {
  const p = MATA_KULIAH[id].pelajaran, jenis = RENCANA[i], acak = acakBerbenih(benih * 97 + i * 13 + (id === 'arab' ? 5 : 71)), kocok = d => { const a = [...d]; for (let n = a.length - 1; n > 0; n--) { const k = Math.floor(acak() * (n + 1)); [a[n], a[k]] = [a[k], a[n]]; } return a; };
  let soal; if (jenis === 'materi') soal = p[nomorMateri(i)].soal; else { const dari = p.slice(0, nomorMateri(i)), rata = kocok(dari.map(q => kocok(q.soal))); soal = []; for (let n = 0; soal.length < JUMLAH_SOAL[jenis]; n++) soal.push(rata[n % rata.length][Math.floor(n / rata.length)]); }
  return soal.map(s => (s.susun ? { ...s, kata: kocokBeda(kocok, [...s.susun, ...(s.pengecoh || [])], s.susun) } : { ...s, pilihan: kocok([s.benar, ...s.salah]) }));
}
const kocokBeda = (kocok, isi, benar) => { for (let n = 0; n < 9; n++) { const k = kocok(isi); if (!benar.every((w, i) => k[i] === w)) return k; } return [...isi].reverse(); };
export const jawabanSusunBenar = (s, jawab) => [s.susun, ...(s.atau || [])].some(u => u.length === jawab.length && u.every((w, i) => w === jawab[i]));

export function rapikanKuliah(d) {
  if (!d || typeof d !== 'object') return undefined; const r = {};
  for (const id of ID) { const a = d[id]; if (!a || !Number.isInteger(a.mulai) || a.mulai < 1 || (a.mulai - 1) % 7 !== 0) continue; const h = Array.isArray(a.hasil) ? a.hasil : [];
    r[id] = { mulai: a.mulai, ulang: Number.isInteger(a.ulang) && a.ulang > 0 ? a.ulang : 0, lulus: Number.isFinite(a.lulus) ? Math.min(100, Math.max(LULUS, Math.round(a.lulus))) : null, hasil: RENCANA.map((j, i) => { const q = h[i], n = JUMLAH_SOAL[j]; return q && [0, .5, 1].includes(q.hadir) && Number.isInteger(q.benar) ? { hadir: q.hadir, benar: Math.min(n, Math.max(0, q.benar)), dari: n } : null; }) }; }
  return r;
}
