import test from 'node:test';
import assert from 'node:assert/strict';
import { susunKota } from '../src/dunia/nasrCity.js';
import { Jalur } from '../src/npc/jalur.js';
import { KumpulanWarga } from '../src/npc/warga.js';
import { RUMAH, SINGGAH, TITIK, WARGA } from '../src/npc/daftar.js';
import { TEMPAT, MULAI, diJalan, diZebra } from '../src/dunia/peta.js';
import { LaluLintas } from '../src/kendaraan/lalulintas.js';
import { Waktu, DETIK_PER_JAM } from '../src/waktu/waktu.js';

const kota = susunKota({ tambah() {} }), jalur = new Jalur(kota.padat), jauh = { x: 150, z: 130 };

test('semua tempat bisa dicapai dari titik mulai', () => {
  const daftar = { ...Object.fromEntries(Object.entries(TEMPAT).map(([k, t]) => [k, [t.x, t.z]])), ...TITIK, ...Object.fromEntries(SINGGAH.map((s, i) => ['singgah' + i, s])), ...Object.fromEntries(RUMAH.map((s, i) => ['rumahAcak' + i, s])) };
  for (const [n, [x, z]] of Object.entries(daftar)) { const j = jalur.cari(MULAI.x, MULAI.z, x, z); assert.ok(j, `tidak ada jalan ke ${n}`); const [a, b] = j.at(-1); assert.ok(Math.hypot(a - x, b - z) < 1.8, `${n} (${x}, ${z}) tertutup, ujung jalan ${a}, ${b}`); }
});
test('rute lebih banyak lewat trotoar dan penyeberangan', () => {
  const j = jalur.cari(MULAI.x, MULAI.z, TITIK.fakultas[0], TITIK.fakultas[1]); let jalan = 0, total = 0;
  for (let i = 1; i < j.length; i++) { const [a, b] = j[i - 1], [c, d] = j[i], l = Math.hypot(c - a, d - b); for (let s = 0; s < l; s += .25) { const x = a + (c - a) * s / l, z = b + (d - b) * s / l; total += .25; if (diJalan(x, z) && !diZebra(x, z)) jalan += .25; } } console.log({ total, jalan }); assert.ok(jalan < 22);
});
test('setiap warga sampai di tempat sesuai jadwal selama sehari', () => {
  const w = new KumpulanWarga(jalur, kota.padat, 12), t = new Waktu(1, 5), dt = 1 / 10; t.jalan = true; w.tempatkan(t.jam); let telat = [], terjauh = 0;
  for (let i = 0; i < 24 * DETIK_PER_JAM / dt; i++) { t.perbarui(dt); w.perbarui(dt, t.jam, jauh); if (i % 45 === 0) for (const o of w.isi) if (!o.lalu) { const k = w.tujuanKini(o, t.jam), lama = (t.jam - k[0]) * DETIK_PER_JAM; if (lama > 150 && !o.dalam) { const p = TITIK[k[1]], d = Math.hypot(o.x - p[0], o.z - p[1]); terjauh = Math.max(terjauh, d); if (d > .5) telat.push(`${o.id} jam ${t.jam.toFixed(1)} ke ${k[1]} sisa ${d.toFixed(1)}`); } } }
  assert.deepEqual([...new Set(telat)].slice(0, 6), []);
});
test('mobil berhenti untuk orang di penyeberangan dan tidak saling menembus', () => {
  const l = new LaluLintas(), o = { x: 60, z: 3.3 }; for (let i = 0; i < 60 * 30; i++) { l.perbarui(1 / 30, i > 300 ? [o] : []); if (i > 480) for (const m of l.mobil) assert.ok(!(Math.abs(m.x - o.x) < m.px && Math.abs(m.z - o.z) < m.pz), 'mobil menabrak orang'); }
  for (const a of l.mobil) for (const b of l.mobil) if (a !== b && a.lajur === b.lajur) assert.ok(Math.abs(a.x - b.x) > a.px + b.px - .3, 'mobil bertumpuk');
});
test('kalender berganti hari dan jam terbaca benar', () => { const t = new Waktu(1, 23.5); t.maju(1); assert.equal(t.hari, 2); assert.equal(t.namaHari, 'Ahad'); assert.equal(t.tulisan, '00.30'); t.lompat(7); assert.equal(t.hari, 2); t.lompat(6); assert.equal(t.hari, 3); });
test('waktu yang tidak bergerak (dt = 0) tidak merusak warga', () => { const w = new KumpulanWarga(jalur, kota.padat, 4); w.tempatkan(9); w.perbarui(0, 9, jauh); w.perbarui(1 / 60, 9, jauh); for (const o of w.isi) for (const k of ['x', 'z', 'arah', 'belok', 'laju']) assert.ok(Number.isFinite(o[k]), `${o.id}.${k}`); });
