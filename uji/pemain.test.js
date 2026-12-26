import test from 'node:test';
import assert from 'node:assert/strict';
import { susunKota } from '../src/dunia/nasrCity.js';
import { Pemain, ATUR } from '../src/player/player.js';
import { rapikan, bersihkanNama } from '../src/save/simpan.js';
import { rapikanRupa } from '../src/player/rupa.js';
import { Pengantar } from '../src/quest/pengantar.js';
import { ISI } from '../src/dialog/percakapan.js';
import { WARGA, TITIK } from '../src/npc/daftar.js';
import { BATAS } from '../src/dunia/peta.js';

const kota = susunKota({ tambah() {} }), diam = { x: 0, z: 0 }, jalan = (p, d, n) => { for (let i = 0; i < d * 60; i++) p.perbarui(1 / 60, n); };

test('jalan, lari, dan lompat', () => {
  const p = new Pemain(kota.padat); p.taruh(-32, 100); jalan(p, 1, { x: 0, z: -1 }); assert.ok(Math.abs(p.laju - ATUR.jalan) < .1); jalan(p, 1, { x: 0, z: -1, lari: true }); assert.ok(Math.abs(p.laju - ATUR.lari) < .2); assert.ok(p.tenaga < 100);
  jalan(p, 1, diam); assert.ok(p.laju < .1); p.perbarui(1 / 60, { ...diam, lompat: true, tahan: true }); let puncak = 0; for (let i = 0; i < 90; i++) { p.perbarui(1 / 60, { ...diam, tahan: true }); puncak = Math.max(puncak, p.y); } assert.ok(puncak > .7 && puncak < 1.3, `tinggi lompat ${puncak}`); assert.ok(p.diTanah);
});
test('naik ke trotoar dan tidak menembus gedung', () => { const p = new Pemain(kota.padat); p.taruh(-32, 40); jalan(p, 4, { x: 1, z: 0 }); assert.ok(p.x < -24.3 && p.x > -26.6, `berhenti di x ${p.x}`); assert.ok(p.y > .1); });
test('lari ke segala arah: tidak pernah keluar batas atau masuk gedung', () => {
  for (let a = 0; a < 40; a++) { const p = new Pemain(kota.padat); p.taruh(-32, 66); let arah = a / 40 * 6.28; for (let i = 0; i < 60 * 25; i++) { if (i % 90 === 0) arah += Math.sin(a * 7.1 + i) * 1.4; p.perbarui(1 / 60, { x: Math.sin(arah), z: Math.cos(arah), lari: true, lompat: i % 200 === 0 }); } assert.ok(p.x >= BATAS.x0 && p.x <= BATAS.x1 && p.z >= BATAS.z0 && p.z <= BATAS.z1); for (const [x, z, w, d] of kota.gedung) assert.ok(!(Math.abs(p.x - x) < w / 2 - .1 && Math.abs(p.z - z) < d / 2 - .1), `masuk gedung di ${p.x}, ${p.z}`); assert.ok(p.y > -.1 && p.y < 5, `ketinggian ${p.y}`); }
});
test('hasil gerak sama di 30 dan 120 gambar per detik', () => { const a = new Pemain(kota.padat), b = new Pemain(kota.padat); for (const [p, f] of [[a, 30], [b, 120]]) { p.taruh(-32, 110); for (let i = 0; i < f * 3; i++) p.perbarui(1 / f, { x: 0, z: -1, lari: true }); } assert.ok(Math.abs(a.z - b.z) < .35, `${a.z} ${b.z}`); });
test('simpanan rusak tetap bisa dibuka', () => {
  for (const r of [null, 5, 'x', [], { nama: 3 }, { nama: 'A', main: 7 }, { nama: '<b>Fai</b>', rupa: { kulit: 99, jk: 'Z' }, main: { jam: 'x', hari: -4, x: 9e9, kenal: { rafi: { kali: 'y', topik: [1, 99, 'a'] }, 'X<': {} }, tugas: [1, 'sapa'] } }]) { const d = rapikan(r); assert.equal(typeof d.nama, 'string'); assert.ok(['L', 'P'].includes(d.rupa.jk)); assert.ok(d.rupa.kulit < 6); if (d.main) { assert.ok(d.main.jam >= 0 && d.main.jam < 24); assert.ok(d.main.hari >= 1); assert.ok(!d.main.kenal['X<']); } assert.deepEqual(rapikan(JSON.parse(JSON.stringify(d))), d); }
  assert.equal(bersihkanNama('  <Fairuz>  '), 'Fairuz'); assert.equal(bersihkanNama('123'), '');
});
test('tugas pengantar selesai berurutan maupun acak', () => { const p = new Pengantar(['sapa', 'ngawur']); assert.equal(p.kini.id, 'warung'); p.periksa({ kenal: { laras: 1, a: 1, b: 1, c: 1, d: 1 }, wilayah: 'Kampus Al-Azhar', duduk: true }); assert.equal(p.kini.id, 'jadwal'); assert.deepEqual(p.hitung('Hari pertama'), [5, 5]); p.periksa({ jejak: new Set(['jadwal', 'mikrobus', 'makan', 'kelas']) }); assert.equal(p.kini.id, 'belanja'); p.periksa({ punyaCatatan: true }); assert.equal(p.kini, null); });
test('semua warga punya percakapan, jadwal yang sah, dan rupa lengkap', () => { const k = { nama: 'F', bagian: 'Pagi', hari: 1 }; for (const w of WARGA) { const i = ISI[w.id]; assert.ok(i, w.id); assert.ok(i.kenal(k).length > 1 && i.topik.length > 1); for (const b of ['Pagi', 'Siang', 'Sore', 'Malam']) assert.ok(i.salam({ ...k, bagian: b })); w.jadwal.forEach(([j, t], n) => { assert.ok(TITIK[t], t); if (n) assert.ok(j > w.jadwal[n - 1][0]); }); rapikanRupa(w.rupa); } });
