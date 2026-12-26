// Uang, tas, rasa kenyang, toko, dan kuliah.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Dompet, KIRIMAN, tulisLE, uangAwal } from '../src/ekonomi/dompet.js';
import { Kebutuhan } from '../src/kebutuhan/kebutuhan.js';
import { MAKS, Tas } from '../src/inventory/tas.js';
import { BARANG, TOKO } from '../src/toko/barang.js';
import { beli, pakai, tokoBuka } from '../src/toko/toko.js';
import { Akademik, RENCANA, jawabanSusunBenar, siapkanSoal } from '../src/kuliah/akademik.js';
import { MATA_KULIAH } from '../src/kuliah/mataKuliah.js';
import { Kehidupan } from '../src/hidup/kehidupan.js';
import { rapikan } from '../src/save/simpan.js';
import { LATAR } from '../src/player/rupa.js';
import { WARGA } from '../src/npc/daftar.js';
import { KumpulanWarga } from '../src/npc/warga.js';
import { HARI } from '../src/waktu/waktu.js';

const baru = (latar = 'hemat', m = {}) => new Kehidupan({ hari: 1, jam: 8, ...m }, latar);

test('uang awal mengikuti latar, dan tidak pernah bisa minus', () => {
  for (const l of LATAR) { assert.equal(baru(l.id).dompet.uang, l.uang); assert.ok(KIRIMAN[l.id], l.id); }
  const d = new Dompet({ uang: 50 }); assert.equal(d.bayar(60, 'soto', 'makan', 1), false); assert.equal(d.uang, 50); assert.equal(d.bayar(-5, 'curang', 'makan', 1), false); assert.ok(d.bayar(50, 'nasi', 'makan', 1)); assert.equal(d.uang, 0); assert.equal(tulisLE(12500), '12.500 LE'); assert.equal(tulisLE(950), '950 LE');
});
test('kiriman datang tiap Sabtu pukul delapan, sekali saja, dan tetap dihitung kalau waktu dilompati', () => {
  const d = new Dompet({}, 'keluarga', 1, 8), awal = uangAwal('keluarga'); assert.equal(d.periksaKiriman(1, 9), null); assert.equal(d.periksaKiriman(8, 7.9), null); assert.equal(HARI[(d.hariKirimanBerikut() - 1) % 7], 'Sabtu'); assert.equal(d.hariKirimanBerikut(), 8);
  assert.equal(d.periksaKiriman(8, 8).jumlah, 1000); assert.equal(d.periksaKiriman(8, 9), null); assert.equal(d.periksaKiriman(22, 12).jumlah, 2000); assert.equal(d.uang, awal + 3000);
  assert.equal(new Dompet(undefined, 'hemat', 30, 12).periksaKiriman(30, 13), null, 'simpanan lama tidak boleh dibanjiri kiriman');
});
test('membeli mengurangi uang dan mengisi tas; makanan langsung mengenyangkan', () => {
  const h = baru(); h.kebutuhan.kenyang = 20; let r = beli('soto', { ...h, hari: 1, toko: 'Warung' }); assert.ok(r.ok && r.makan); assert.equal(h.dompet.uang, 1430); assert.equal(h.kebutuhan.kenyang, 75); assert.equal(h.tas.daftar().length, 0);
  r = beli('catatan', { ...h, hari: 1 }); assert.ok(r.ok); assert.equal(beli('catatan', { ...h, hari: 1 }).ok, false, 'buku catatan cukup satu'); assert.equal(h.dompet.uang, 1395);
  for (let i = 0; i < 20; i++) beli('roti', { ...h, hari: 1 }); assert.equal(h.tas.jumlah('roti'), MAKS); assert.equal(h.dompet.uang, 1395 - MAKS * 5); assert.ok(pakai('roti', h).ok); assert.equal(h.tas.jumlah('roti'), MAKS - 1); assert.equal(pakai('catatan', h).ok, false); assert.equal(pakai('susu', h).ok, false);
  h.kebutuhan.kenyang = 100; const u = h.dompet.uang; assert.equal(beli('soto', { ...h, hari: 1 }).ok, false); assert.equal(h.dompet.uang, u, 'uang tidak boleh terpotong kalau batal'); h.dompet.uang = 3; h.kebutuhan.kenyang = 10; assert.equal(beli('soto', { ...h, hari: 1 }).ok, false); assert.equal(h.dompet.uang, 3);
});
test('makan sederhana selama sepekan masih terjangkau oleh kiriman paling kecil', () => {
  const k = new Kebutuhan(80); let habis = 0; for (let jam = 0; jam < 24 * 7; jam++) { const j = jam % 24; j > 6 && j < 23 ? k.jalan(1) : k.tunggu(1); if (k.kenyang < 45) { const b = [BARANG.kusharikecil, BARANG.roti, BARANG.telur][jam % 3]; k.makan(b.kenyang); habis += b.harga; } } assert.ok(k.kenyang > 25); assert.ok(habis < KIRIMAN.hemat.jumlah * .9, `habis ${habis}`);
});
test('lapar hanya mengurangi tenaga dan dikabarkan sekali', () => { const k = new Kebutuhan(41); assert.equal(k.jalan(.1), null); assert.match(k.jalan(1.2), /mulai lapar/); assert.equal(k.jalan(.1), null); let n = 0; for (let i = 0; i < 100; i++) if (k.jalan(.2)) n++; assert.equal(n, 1); assert.equal(k.kenyang, 0); assert.equal(k.batasTenaga, 45); k.makan(300); assert.equal(k.kenyang, 100); const t = new Kebutuhan(50); t.tunggu(500); assert.equal(t.kenyang, 12); });
test('setiap toko punya penjaga dengan jadwal jaga di tempatnya, dan hanya buka saat ia berjaga', () => {
  const w = new KumpulanWarga(null, null, 0); for (const [id, t] of Object.entries(TOKO)) { const o = WARGA.find(q => q.id === id); assert.ok(o, id); assert.ok(o.jadwal.some(j => j[1] === t.titik && j[2] === 'jaga'), `${id} tidak pernah jaga`); for (const b of t.isi) assert.ok(BARANG[b], b); }
  w.tempatkan(12); for (const id of Object.keys(TOKO)) assert.ok(tokoBuka(w.cari(id)), `${id} harusnya buka jam 12`); w.tempatkan(3); for (const id of Object.keys(TOKO)) assert.equal(tokoBuka(w.cari(id)), null); w.tempatkan(17); assert.equal(tokoBuka(w.cari('karim')), null); assert.equal(tokoBuka(w.cari('rafi')), null);
});

const hadiri = (a, benar = 1) => { for (let h = 1; h < 60; h++) { const s = a.kini(h, 10); if (s) a.catat(s.id, s.i, 1, Math.round(benar * { materi: 3, uts: 5, uas: 8 }[s.jenis])); a.periksaAbsen(h, 12); } };
test('jadwal: dua mata kuliah, delapan pertemuan, tidak pernah bentrok atau jatuh hari Jumat', () => {
  const a = new Akademik(undefined, 1), s = a.semua(); assert.equal(s.length, 16); assert.equal(new Set(s.map(q => q.hari)).size, 16); for (const q of s) assert.notEqual(HARI[(q.hari - 1) % 7], 'Jumat'); assert.equal(s[0].hari, 2); assert.equal(HARI[(s[0].hari - 1) % 7], 'Ahad');
  assert.equal(a.kini(2, 9), null); assert.equal(a.kini(2, 9.6).terlambat, false); assert.equal(a.kini(2, 10.6).terlambat, true); assert.equal(a.kini(2, 11), null); assert.equal(a.kini(1, 10), null); assert.equal(a.berikut(1, 8).hari, 2); assert.equal(a.berikut(2, 11.5).hari, 3); const lama = new Akademik(undefined, 5); assert.equal(lama.semua()[0].hari, 9, 'simpanan lama mulai kuliah pekan depan');
});
test('rajin lulus mumtaz, asal hadir tetap lulus, bolos terus harus mengulang', () => {
  const r = new Akademik(undefined, 1); hadiri(r); assert.equal(r.nilai('arab').akhir, 100); const k = r.tutupSemester(30); assert.equal(k.length, 2); assert.ok(k.every(q => q.lulus)); assert.equal(r.berikut(31, 8), null); assert.equal(r.tutupSemester(31).length, 0);
  const t = new Akademik(undefined, 1); hadiri(t, .5); assert.ok(t.nilai('sejarah').akhir >= 50 && t.nilai('sejarah').akhir < 85);
  const b = new Akademik(undefined, 1); assert.equal(b.periksaAbsen(2, 12).length, 1); assert.equal(b.periksaAbsen(2, 13).length, 0); b.periksaAbsen(40, 12); const g = b.tutupSemester(40); assert.ok(g.every(q => !q.lulus && q.nilai === 0)); assert.equal(HARI[(b.mk.arab.mulai - 1) % 7], 'Sabtu'); assert.ok(b.mk.arab.mulai > 40); assert.equal(b.berikut(40, 12).i, 0); assert.equal(b.mk.arab.ulang, 1);
});
test('soal lengkap, jawabannya ada di pilihan, dan ujian mengambil soal dari pelajaran yang sudah lewat', () => {
  for (const [id, m] of Object.entries(MATA_KULIAH)) {
    assert.equal(m.pelajaran.length, RENCANA.filter(r => r === 'materi').length); assert.ok(WARGA.some(w => w.id === m.dosen)); assert.ok(BARANG[m.buku]);
    for (const p of m.pelajaran) { assert.equal(p.soal.length, 3); assert.ok(p.ringkas && p.isi.length === 3); for (const s of p.soal) { assert.ok(s.tanya && s.jelas); if (s.susun) { assert.ok(jawabanSusunBenar(s, s.susun)); assert.ok(!jawabanSusunBenar(s, [...s.susun].reverse()) || s.atau); for (const w of s.pengecoh) assert.ok(!s.susun.includes(w)); } else assert.equal(new Set([s.benar, ...s.salah]).size, 3); } }
    for (let i = 0; i < 8; i++) for (const benih of [1, 2, 33]) { const s = siapkanSoal(id, i, benih); assert.equal(s.length, { materi: 3, uts: 5, uas: 8 }[RENCANA[i]]); assert.equal(new Set(s.map(q => q.tanya)).size, s.length, 'soal kembar'); for (const q of s) q.susun ? assert.ok(q.susun.every(w => q.kata.includes(w))) : assert.ok(q.pilihan.includes(q.benar)); }
    const boleh = new Set(m.pelajaran.slice(0, 3).flatMap(p => p.soal.map(s => s.tanya))); for (const s of siapkanSoal(id, 3, 4)) assert.ok(boleh.has(s.tanya));
  }
  const letak = new Set(); for (let b = 0; b < 20; b++) { const s = siapkanSoal('sejarah', 0, b)[0]; letak.add(s.pilihan.indexOf(s.benar)); } assert.equal(letak.size, 3, 'letak jawaban benar harus berpindah');
});
test('buku catatan menyimpan hanya pelajaran yang dihadiri', () => { const a = new Akademik(undefined, 1); a.catat('arab', 0, 1, 2); a.catat('arab', 1, 0, 0); assert.deepEqual(a.catatan('arab').map(p => p.judul), ['Berkenalan']); });
test('simpanan bolak-balik utuh, dan simpanan lama atau rusak tetap terbuka', () => {
  const h = baru('beasiswa'); beli('roti', { ...h, hari: 1 }); h.akademik.catat('arab', 0, .5, 2); h.jejak.add('makan'); const isi = { nama: 'Zahra', latar: 'beasiswa', main: { hari: 3, jam: 12, ...h.data() } }, m = rapikan(JSON.parse(JSON.stringify(isi))).main, k = new Kehidupan(m, 'beasiswa'); assert.deepEqual(k.data(), h.data());
  const lama = rapikan({ nama: 'Zahra', latar: 'keluarga', main: { hari: 12, jam: 9, kenal: {}, tugas: ['sapa'] } }), o = new Kehidupan(lama.main, 'keluarga'); assert.equal(o.dompet.uang, 6000); assert.equal(o.akademik.mk.arab.mulai, 15);
  const rusak = rapikan({ nama: 'Zahra', main: { hari: 2, jam: 9, dompet: { uang: 'banyak', catatan: [null, { jumlah: 'x' }], pekan: 'a' }, tas: { roti: 999, naga: 3, soto: 2, catatan: -4 }, kenyang: 900, kuliah: { arab: { mulai: 3, hasil: 'x' }, sejarah: { mulai: 8, hasil: [{ hadir: 9 }, { hadir: 1, benar: 99 }], lulus: 3 } }, jejak: ['makan', 'terbang'], sepeda: { milik: true, x: 9999 } } }), r = new Kehidupan(rusak.main, 'hemat');
  assert.equal(r.dompet.uang, 1500); assert.deepEqual(r.tas.isi, { roti: MAKS }); assert.equal(r.kebutuhan.kenyang, 80); assert.equal(r.akademik.mk.arab.mulai, 8); assert.equal(r.akademik.mk.sejarah.hasil[0], null); assert.equal(r.akademik.mk.sejarah.hasil[1].benar, 3); assert.deepEqual([...r.jejak], ['makan']); assert.equal(r.sepeda, null);
});
