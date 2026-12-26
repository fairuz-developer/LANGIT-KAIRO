import test from 'node:test';
import assert from 'node:assert/strict';
import { Angkutan, hentianBerikut, ongkosTaksi } from '../src/kendaraan/angkutan.js';
import { LaluLintas } from '../src/kendaraan/lalulintas.js';
import { PARKIR, Sepeda } from '../src/kendaraan/sepeda.js';
import { HENTIAN, permukaan } from '../src/dunia/peta.js';
import { Tabrakan } from '../src/dunia/tabrakan.js';
import { jalankanKelas } from '../src/kuliah/sesiKelas.js';
import { MATA_KULIAH } from '../src/kuliah/mataKuliah.js';
import { siapkanSoal } from '../src/kuliah/akademik.js';
import { rapikanKehidupan } from '../src/hidup/kehidupan.js';

const maju = (lalu, a, detik, sampai) => { for (let i = 0; i < detik * 30; i++) { lalu.perbarui(1 / 30, []); const k = a.perbarui(1 / 30); if (k === sampai) return i / 30; } return Infinity; };

test('mikrobus dan taksi datang dari semua tempat, lalu berhenti tepat di depan pemain', () => {
  for (const jenis of ['mikrobus', 'taksi']) for (const x of [-140, ...HENTIAN.map(h => h.x), 140]) for (const arah of [1, -1]) for (const awal of [0, 13, 40]) {
    const lalu = new LaluLintas(), a = new Angkutan(lalu); for (let i = 0; i < awal * 30; i++) lalu.perbarui(1 / 30, []); assert.ok(a.panggil(jenis, x, arah)); assert.equal(a.panggil(jenis, x, arah), false, 'hanya satu panggilan'); const t = maju(lalu, a, 50, 'siap'); assert.ok(t < 35, `${jenis} ke ${x} arah ${arah}: ${t} detik`); assert.ok(Math.abs(a.mobil.x - x) < .8 && a.mobil.arah === arah && Math.abs(a.mobil.z) > 7);
  }
});
test('mikrobus mengantar ke pemberhentian berikutnya dan tidak menabrak kendaraan lain', () => {
  for (const arah of [1, -1]) { const lalu = new LaluLintas(), a = new Angkutan(lalu), awal = arah > 0 ? -112 : 122; a.panggil('mikrobus', awal, arah); maju(lalu, a, 50, 'siap'); const tuju = hentianBerikut(awal, arah); assert.equal(tuju.length, 3); a.berangkat(tuju[2].x);
    for (let i = 0; i < 60 * 30; i++) { lalu.perbarui(1 / 30, []); for (const p of lalu.mobil) for (const q of lalu.mobil) if (p !== q) assert.ok(!(Math.abs(p.x - q.x) < p.px + q.px - .3 && Math.abs(p.z - q.z) < p.pz + q.pz - .1), `${p.jenis} menabrak ${q.jenis}`); if (a.perbarui(1 / 30) === 'sampai') { assert.ok(Math.abs(a.mobil.x - tuju[2].x) < .8); a.lepas(); assert.ok(lalu.mobil.every(m => m.tuju === null && m.maks < 12)); return; } } assert.fail('tidak pernah sampai'); }
});
test('kendaraan yang ditinggal pergi sendiri', () => { const lalu = new LaluLintas(), a = new Angkutan(lalu); a.panggil('taksi', 0, 1); maju(lalu, a, 50, 'siap'); const t = maju(lalu, a, 40, 'pergi'); assert.ok(t > 20 && t < 30 && !a.mobil); });
test('ongkos taksi naik menurut jarak dan kelipatan 5', () => { assert.equal(ongkosTaksi(100), 25); assert.ok(ongkosTaksi(220) > ongkosTaksi(100) && ongkosTaksi(173) % 5 === 0); });

const pemain = () => ({ tenaga: 100, batasTenaga: 100, lelah: false }), kayuh = (s, detik, niat, orang) => { for (let i = 0; i < detik * 30; i++) s.perbarui(1 / 30, niat, kayuh.p ||= pemain(), orang); };
test('sepeda melaju, menikung, dan berhenti sendiri', () => { const s = new Sepeda(new Tabrakan(), { x: 0, z: 66, arah: Math.PI / 2 }); kayuh(s, 4, { x: 1, z: 0 }); assert.ok(s.v > 5.8 && s.x > 15 && Math.abs(s.z - 66) < .1); kayuh(s, 2, { x: 0, z: 1 }); assert.ok(Math.abs(Math.sin(s.arah)) < .1 && Math.cos(s.arah) > .9, 'menghadap selatan'); kayuh(s, 5, { x: 0, z: 0 }); assert.equal(s.v, 0); kayuh(s, 4, { x: 0, z: -1 }); assert.ok(Math.cos(s.arah) < -.9, 'berbalik arah'); });
test('sepeda tidak menembus tembok', () => { const t = new Tabrakan(); t.kotak(10, 66, .5, 6, 0, -1, 5); const s = new Sepeda(t, { x: 0, z: 66, arah: Math.PI / 2 }); kayuh(s, 5, { x: 1, z: 0, lari: true }); assert.ok(s.x < 9 && s.v < 1.5, `${s.x} ${s.v}`); });
test('sepeda mengerem di depan orang', () => { const s = new Sepeda(new Tabrakan(), { x: 0, z: 66, arah: Math.PI / 2 }); kayuh(s, 6, { x: 1, z: 0, lari: true }, [{ x: 20, z: 66 }]); assert.ok(s.x < 19.2 && s.x > 17 && s.v < .2, `${s.x} ${s.v}`); });
test('sepeda yang disimpan dibaca kembali, yang rusak dibuang', () => { const s = { milik: true, sewa: 0, x: PARKIR.x, z: PARKIR.z, arah: PARKIR.arah }; assert.deepEqual(rapikanKehidupan({ sepeda: s }).sepeda, s); assert.equal(rapikanKehidupan({ sepeda: { milik: 'ya', x: 1, z: 1 } }).sepeda, null); assert.equal(rapikanKehidupan({ sepeda: { milik: true, x: 9e9, z: 1 } }).sepeda, null); });
test('permukaan untuk langkah kaki', () => { assert.equal(permukaan(-47, 60), 'Batu'); assert.equal(permukaan(20, -30), 'Rumput'); assert.equal(permukaan(60, -40), 'Batu'); assert.equal(permukaan(0, 36), 'Tanah'); });

// Kelas dijalankan dengan tampilan tiruan yang selalu menjawab benar atau selalu salah
const main = (id, i, pandai, punyaBuku = false) => { const mk = MATA_KULIAH[id], jenis = i === 3 ? 'uts' : i === 7 ? 'uas' : 'materi', soal = siapkanSoal(id, i, 5), ucapan = []; let n = 0; const ui = { bicara: ({ isi, pilihan, lanjut, coret }) => { if (!pilihan) { ucapan.push(isi); return queueMicrotask(lanjut); } const s = soal[n++], k = s.pilihan.indexOf(s.benar); if (coret >= 0) assert.notEqual(coret, k, 'buku tidak boleh mencoret jawaban benar'); queueMicrotask(pilihan[pandai ? k : (k + 1) % s.pilihan.length][1]); }, susun: ({ jawab, kata }) => { const s = soal[n++]; for (const w of s.susun) assert.ok(kata.includes(w)); queueMicrotask(() => jawab(pandai ? s.susun : [...s.susun].reverse())); } };
  return jalankanKelas({ ui, sesi: { id, i, jenis, nama: mk.nama }, dosen: { nama: 'Dosen' }, pelajaran: jenis === 'materi' ? mk.pelajaran[i < 3 ? i : i - 1] : null, terlambat: false, punyaBuku, benih: 5, bunyi() {}, sikap() {} }).then(benar => ({ benar, jumlah: soal.length, ucapan })); };
test('semua pertemuan bisa dijalani sampai selesai', async () => { for (const id of Object.keys(MATA_KULIAH)) for (let i = 0; i < 8; i++) { const a = await main(id, i, true, i % 2 === 0), b = await main(id, i, false); assert.equal(a.benar, a.jumlah, `${id} ${i}`); assert.ok(b.benar < b.jumlah); assert.ok(a.ucapan.every(u => u && !/undefined|null|NaN/.test(u)), `${id} ${i}`); } });
