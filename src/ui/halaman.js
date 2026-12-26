// Isi halaman di menu jeda: tas, uang, dan kuliah. Berkas ini hanya menyusun tulisan, tidak mengubah data.
import { JENIS, KIRIMAN, tulisLE } from '../ekonomi/dompet.js';
import { RENCANA, namaSesi, predikat } from '../kuliah/akademik.js';
import { MATA_KULIAH } from '../kuliah/mataKuliah.js';
import { WARGA } from '../npc/daftar.js';
import { HARI } from '../waktu/waktu.js';

export const aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const meter = (nilai, nama) => `<div class="meter" role="meter" aria-label="${nama}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(nilai)}"><u style="width:${Math.round(nilai)}%"></u></div>`;

export function halamanTas({ tas, kebutuhan }) {
  const isi = tas.daftar(), baris = isi.map(b => `<li><span><b>${b.nama}${b.jumlah > 1 ? ` × ${b.jumlah}` : ''}</b><small>${b.ket}</small></span>${b.kenyang ? `<button type="button" class="utama" data-pakai="${b.id}">${b.minum ? 'Minum' : 'Makan'}</button>` : ''}</li>`).join('');
  return `<div class="baris"><span>Rasa kenyang<small>${kebutuhan.nama}</small></span>${meter(kebutuhan.kenyang, 'Rasa kenyang')}</div><p class="kabar" role="status"></p>
    ${isi.length ? `<ul class="barang">${baris}</ul>` : '<p>Tasmu masih kosong. Camilan ada di Baqala An-Nur, buku kuliah di Toko Buku Al-Fikr.</p>'}`;
}

export function halamanUang({ dompet, waktu }) {
  const awalPekan = Math.floor((waktu.hari - 1) / 7) * 7 + 1, r = Object.entries(dompet.ringkas(awalPekan)).sort((a, b) => b[1] - a[1]), k = KIRIMAN[dompet.latar], total = r.reduce((a, q) => a + q[1], 0), sisa = dompet.hariKirimanBerikut() - waktu.hari;
  return `<p class="saldo"><b>${tulisLE(dompet.uang)}</b>${k.dari} berikutnya ${tulisLE(k.jumlah)}, ${sisa <= 0 ? 'hari ini' : sisa === 1 ? 'besok pagi' : `hari Sabtu, ${sisa} hari lagi`}.</p>
    <h3>Pengeluaran pekan ini</h3>${r.length ? `<table>${r.map(([j, n]) => `<tr><td>${JENIS[j]}</td><td>${tulisLE(n)}</td></tr>`).join('')}<tr class="jumlah"><td>Jumlah</td><td>${tulisLE(total)}</td></tr></table>` : '<p>Belum ada pengeluaran.</p>'}
    ${dompet.catatan.length ? `<h3>Catatan terakhir</h3><table>${dompet.catatan.slice(-14).reverse().map(c => `<tr><td>${aman(c.untuk)}<small>${HARI[(c.hari - 1) % 7]}, hari ke-${c.hari}</small></td><td class="${c.jumlah > 0 ? 'masuk' : ''}">${c.jumlah > 0 ? '+' : '−'}${tulisLE(c.jumlah)}</td></tr>`).join('')}</table>` : ''}`;
}

export function halamanKuliah({ akademik, waktu, tas }) {
  const b = akademik.berikut(waktu.hari, waktu.jam), bulat = v => (v === null ? '–' : `${Math.round(v * 100)}`);
  const mk = Object.entries(MATA_KULIAH).map(([id, m]) => {
    const n = akademik.nilai(id), a = akademik.mk[id], dosen = WARGA.find(w => w.id === m.dosen).nama, catatan = tas.punya('catatan') ? akademik.catatan(id) : [], ujian = q => (n[q] === null ? '' : `<tr><td>Ujian ${q === 'uts' ? 'tengah' : 'akhir'}</td><td>${bulat(n[q])}</td></tr>`);
    return `<article><h3>${m.nama}<span>${dosen}</span></h3><p>${m.hari.map(h => HARI[h - 1]).join(' dan ')}, pukul 10.00. ${a.lulus !== null ? `<b>Lulus dengan nilai ${a.lulus}, ${predikat(a.lulus)}.</b>` : a.ulang ? 'Kuliah diulang karena belum lulus.' : ''}</p>
      <ol class="titik" aria-label="Kehadiran">${a.hasil.map((h, i) => `<li class="${h ? (h.hadir ? 'hadir' : 'absen') : ''}" title="${namaSesi(i)}">${RENCANA[i] === 'materi' ? '' : RENCANA[i].toUpperCase()}<span class="baca">${namaSesi(i)}: ${h ? (h.hadir ? 'hadir' : 'absen') : 'belum'}</span></li>`).join('')}</ol>
      ${n.pertemuan && a.lulus === null ? `<table><tr><td>Hadir</td><td>${n.hadirKali} dari ${n.pertemuan} pertemuan</td></tr>${n.harian === null ? '' : `<tr><td>Tanya jawab di kelas</td><td>${bulat(n.harian)}</td></tr>`}${ujian('uts')}${ujian('uas')}<tr class="jumlah"><td>Nilai sementara</td><td>${n.sementara}</td></tr></table>` : ''}
      ${catatan.length ? catatan.map(p => `<details><summary>${p.judul}</summary><p class="arab">${p.ringkas}</p></details>`).join('') : ''}</article>`;
  }).join('');
  return `<p class="saldo">${b ? `<b>${b.nama}</b>${b.jenis === 'materi' ? `Pertemuan berikutnya: ${b.judul}` : b.judul}, ${akademik.tulisHari(b, waktu.hari)} pukul 10.00 di Gedung Kuliah.` : '<b>Semester selesai</b>Semua mata kuliah semester ini sudah lulus.'}</p>${tas.punya('catatan') ? '' : '<p>Kamu belum punya buku catatan, jadi pelajaran yang lewat tidak bisa dibaca lagi. Belinya di Baqala An-Nur.</p>'}
    <div class="baris"><span>Tunggu sampai<small>Kuliah yang terlewat tetap dihitung absen</small></span><div class="pilih">${[[7, 'Pagi'], [9.5, 'Jam kuliah'], [12, 'Siang'], [16, 'Sore'], [20, 'Malam']].map(([k, n]) => `<button type="button" data-jam="${k}"><span>${n}</span></button>`).join('')}</div></div>${mk}`;
}
