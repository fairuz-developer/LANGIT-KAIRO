// Jalannya satu pertemuan: dosen menjelaskan, bertanya, lalu menutup kelas. Ujian hanya berisi soal.
import { jawabanSusunBenar, siapkanSoal } from './akademik.js';

const GAYA = {
  arab: { buka: 'Ahlan wa sahlan, semuanya. Duduk yang nyaman, kita mulai.', telat: 'Silakan masuk, masih ada kursi. Lain kali datang sebelum pukul sepuluh lewat seperempat, ya.', tanya: 'Sekarang giliran kalian. Tidak apa-apa salah, asal mencoba.', benar: ['Betul!', 'Mumtaz!', 'Tepat sekali.'], salah: ['Hampir.', 'Belum tepat.', 'Bukan yang itu.'], tutup: ['Kita ulangi pelan-pelan pertemuan depan. Jangan patah semangat.', 'Lumayan. Praktikkan di toko hari ini juga.', 'Bagus sekali. Sudah pantas jadi juru bicara rombongan.'] },
  sejarah: { buka: 'Selamat pagi. Tutup ponsel kalian, buka telinga kalian.', telat: 'Kamu terlambat. Duduklah. Sejarah tidak menunggu siapa pun.', tanya: 'Baik. Sekarang saya ingin tahu siapa yang benar-benar mendengarkan.', benar: ['Benar.', 'Tepat.', 'Jawaban yang baik.'], salah: ['Tidak.', 'Keliru.', 'Bukan.'], tutup: ['Baca lagi pelajaran hari ini. Saya akan tahu kalau kamu tidak membacanya.', 'Cukup. Tapi kamu bisa lebih baik.', 'Bagus. Pertahankan.'] },
};

// bunyi(nama) memainkan suara, sikap(bicara) menggerakkan dosen. Mengembalikan jumlah jawaban benar.
export async function jalankanKelas({ ui, sesi, dosen, pelajaran, terlambat, punyaBuku, benih, bunyi, sikap }) {
  const g = GAYA[sesi.id], ujian = sesi.jenis !== 'materi', kepala = { nama: dosen.nama, peran: sesi.nama }, soal = siapkanSoal(sesi.id, sesi.i, benih); let benar = 0;
  const ucap = (isi, tulisanLanjut) => new Promise(r => { sikap(true); ui.bicara({ ...kepala, isi, tulisanLanjut, lanjut: () => { bunyi('klik'); r(); } }); });
  const tanya = (s, n) => new Promise(r => {
    sikap(false); const atas = { ...kepala, peran: ujian ? `Soal ${n + 1} dari ${soal.length}` : `Pertanyaan ${n + 1} dari ${soal.length}` };
    if (s.susun) { const kata = punyaBuku && !ujian ? s.kata.filter(w => !s.pengecoh.includes(w)) : s.kata; ui.susun({ ...atas, isi: s.tanya, kata, jawab: j => r(jawabanSusunBenar(s, j)) }); return; }
    const coret = punyaBuku && !ujian ? s.pilihan.indexOf(s.salah[(n + benih) % s.salah.length]) : -1; ui.bicara({ ...atas, isi: s.tanya, coret, pilihan: s.pilihan.map(p => [p, () => r(p === s.benar)]) });
  });

  if (terlambat) await ucap(g.telat); else await ucap(ujian ? 'Selamat pagi. Hari ini kita ujian.' : g.buka);
  if (ujian) await ucap(`Buku dan catatan masuk ke tas. Ada ${soal.length} soal. Kerjakan sendiri, dan jangan terburu-buru.`); else { for (const b of pelajaran.isi) await ucap(b); await ucap(punyaBuku ? `${g.tanya} Yang membawa buku boleh membukanya.` : g.tanya); }
  for (const [n, s] of soal.entries()) {
    const ok = await tanya(s, n); if (ok) benar++; if (ujian) { bunyi('kapur'); continue; } bunyi(ok ? 'benar' : 'salah');
    await ucap(ok ? `${g.benar[n % 3]} ${s.jelas}` : `${g.salah[n % 3]} Jawabannya: ${s.susun ? s.susun.join(' ') : s.benar}. ${s.jelas}`);
  }
  const nilai = benar / soal.length; await ucap(`${ujian ? `Waktunya habis. Kamu menjawab benar ${benar} dari ${soal.length} soal.` : `Kamu menjawab benar ${benar} dari ${soal.length} pertanyaan.`} ${g.tutup[nilai < .5 ? 0 : nilai < .9 ? 1 : 2]}`, 'Keluar kelas'); return benar;
}
