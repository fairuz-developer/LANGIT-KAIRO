// Tugas harus selalu bisa dikerjakan, garis kuning tidak boleh menembus benda, dan game harus mengenali perangkat lama.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/inti/tambalan.js';
import { susunKota } from '../src/dunia/nasrCity.js';
import { namaWilayah, TEMPAT } from '../src/dunia/peta.js';
import { Jalur } from '../src/npc/jalur.js';
import { TITIK } from '../src/npc/daftar.js';
import { KumpulanWarga } from '../src/npc/warga.js';
import { Akademik } from '../src/kuliah/akademik.js';
import { jamBerikut, Pengantar, TUGAS } from '../src/quest/pengantar.js';
import { Kemajuan } from '../src/kemajuan/kemajuan.js';
import { TEMPAT_ANTAR, TEMPAT_LAGA, TEMPAT_PERKARA, Urusan } from '../src/urusan/urusan.js';
import { tebakMutu } from '../src/inti/grafis.js';
import { namaBrowser, sebabGagal } from '../src/inti/periksa.js';
import { rapikan } from '../src/save/simpan.js';

const kota = susunKota({ tambah() {} }), { padat } = kota, jalur = new Jalur(padat), warga = new KumpulanWarga(jalur, padat), pemain = { x: -48.6, z: 60.5 };
const bangku = [[53.9, -23.7, 0], [-50, -30, 0]], dunia = (hari, jam, kenal = {}) => { warga.tempatkan(jam); return { warga, waktu: { hari, jam }, pemain, kenal, bangku, akademik: new Akademik(null, 1) }; };

test('garis kuning tidak menembus tong sampah, tiang, atau tembok', () => {
  const T = [...Object.values(TITIK), ...TEMPAT_PERKARA.flat(), ...TEMPAT_LAGA.map(t => [t.x, t.z]), ...TEMPAT_ANTAR.map(t => [t.x, t.z]), ...Object.values(TEMPAT).map(t => [t.x, t.z]), [60, -21], [52, -69.4], [47, -11.3]]; let n = 0;
  for (let a = 0; a < T.length; a++) for (let b = 1 + a % 3; b < T.length; b += 5) { if (a === b) continue; const r = jalur.cari(T[a][0], T[a][1], T[b][0], T[b][1]); assert.ok(r, `ada jalan ${T[a]} ke ${T[b]}`); n++; for (let i = 0; i + 1 < r.length; i++) { const [x, z] = r[i], [u, v] = r[i + 1], m = Math.ceil(Math.hypot(u - x, v - z) / .2); for (let t = 0; t <= m; t++) { const q = { x: x + (u - x) * t / m, z: z + (v - z) * t / m }, w = { ...q }; padat.dorong(w, .34, .5, 1.7); assert.ok(Math.hypot(w.x - q.x, w.z - q.z) < .12, `menabrak di ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`); } } } assert.ok(n > 300);
});
test('setiap jam selalu ada tugas yang jelas: ada tempatnya, atau ada keterangan harus menunggu sampai kapan', () => {
  for (const t of TUGAS) for (let jam = 0; jam < 24; jam += .5) {
    const p = new Pengantar(TUGAS.filter(q => q.id !== t.id).map(q => q.id)); p.susun(dunia(2, jam)); const k = p.kini, s = p.sasaran(); assert.equal(k.id, t.id); if (!s) assert.match(k.petunjuk, /pukul \d\d\.\d\d.*Tunggu sampai/, `${t.id} jam ${jam}`); else { const j = jalur.cari(pemain.x, pemain.z, s.x, s.z); assert.ok(j, `${t.id} bisa didatangi`); const orang = t.orang && warga.cari(t.orang); if (orang) assert.equal(orang.dalam, false); }
  }
  assert.equal(namaWilayah(TUGAS.find(t => t.id === 'kampus').x, TUGAS.find(t => t.id === 'kampus').z), 'Kampus Al-Azhar', 'tandanya benar-benar di dalam kampus');
});
test('tugas yang tertunda digantikan tugas lain, dan tidak berganti di tengah jalan', () => {
  const p = new Pengantar(); assert.equal(p.susun(dunia(1, 8)), null); assert.equal(p.kini.id, 'sapa'); assert.match(p.susun(dunia(1, 23)), /Am Mahmoud sedang di rumah dan keluar lagi pukul 06\.00/); assert.equal(p.kini.id, 'kampus'); p.susun(dunia(2, 9)); assert.equal(p.kini.id, 'kampus', 'tetap, karena masih bisa dikerjakan');
  const q = new Pengantar(['sapa', 'warung', 'kampus', 'duduk', 'kenal', 'jadwal', 'mikrobus', 'makan']); q.susun(dunia(2, 8.5)); assert.equal(q.kini.id, 'belanja'); q.susun(dunia(2, 9.2)); assert.equal(q.kini.id, 'kelas', 'kuliah yang sebentar lagi mulai didahulukan'); q.susun(dunia(2, 11.5)); assert.equal(q.kini.id, 'belanja');
  const r = new Pengantar(['sapa', 'warung', 'kampus', 'duduk']); r.susun(dunia(1, 10, { mahmoud: {}, laras: {} })); assert.match(r.kini.judul, /2\/5/); assert.ok(r.sasaran()); assert.equal(jamBerikut(warga.cari('laras'), 23), 6.5);
});
test('urusan yang sedang dituju tidak hilang saat pagi berganti siang', () => {
  const u = new Urusan(new Kemajuan(null, 1)); u.susun(2, 'Pagi'); const a = u.isi.find(q => q.jenis === 'perkara'); u.susun(2, 'Siang', q => q === a); assert.ok(u.isi.includes(a)); const jenis = u.isi.map(q => q.id.split('-').pop()); assert.equal(new Set(jenis).size, jenis.length, 'tidak ada dua urusan sejenis dengan pemeran yang sama'); u.susun(2, 'Sore'); assert.ok(!u.isi.includes(a));
});
test('mutu awal disesuaikan dengan kartu grafis, dan kegagalan dijelaskan', () => {
  const d = { memori: 8, inti: 8, sentuh: false }; assert.equal(tebakMutu('Apple M2', d), 'tinggi'); assert.equal(tebakMutu('ANGLE (Intel Inc., Intel(R) Iris(TM) Plus Graphics 655)', d), 'sedang'); assert.equal(tebakMutu('Intel HD Graphics 6000', { ...d, inti: 4 }), 'rendah'); assert.equal(tebakMutu('Apple GPU', { ...d, inti: 4 }), 'sedang'); assert.equal(tebakMutu('Adreno', { ...d, sentuh: true }), 'sedang'); assert.equal(tebakMutu('llvmpipe', d), 'rendah');
  const s = namaBrowser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Safari/605.1.15'); assert.deepEqual(s, { nama: 'Safari', versi: 14.1 }); assert.match(sebabGagal(null, { browser: s, gl: false, mac: true })[1], /Chrome atau Firefox/); assert.match(sebabGagal(null, { browser: { nama: 'Chrome', versi: 120 }, gl: false, mac: true })[1], /akselerasi/);
});
test('pilihan layar mendatar tersimpan dan menyala dari awal', () => { assert.equal(rapikan({}).atur.mendatar, true); assert.equal(rapikan({ atur: { mendatar: false } }).atur.mendatar, false); });
