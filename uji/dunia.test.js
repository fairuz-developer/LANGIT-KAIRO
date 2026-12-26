import test from 'node:test';
import assert from 'node:assert/strict';
import { susunKota } from '../src/dunia/nasrCity.js';
import { TEMPAT, MULAI } from '../src/dunia/peta.js';

const papan = { n: 0, tambah() { this.n++; } }, kota = susunKota(papan);

test('kota tersusun dan ukurannya wajar untuk HP', () => {
  let segitiga = kota.lantai.i.length / 3 + kota.jauh.i.length / 3, garis = 0, kecil = 0; for (const c of kota.petak.values()) { segitiga += (c.i.length + c.ik.length) / 3; kecil += c.ik.length / 3; garis += c.gi.length / 3; }
  console.log({ gedung: kota.gedung.length, padat: kota.padat.jumlah, petak: kota.petak.size, segitiga, kecil, garis, papan: papan.n });
  assert.ok(kota.gedung.length > 40); assert.ok(segitiga - kecil < 520000, 'bentuk utama kota terlalu berat'); assert.ok(segitiga + garis < 950000);
});
test('semua tempat penting bisa diinjak', () => { for (const [n, t] of Object.entries({ ...TEMPAT, MULAI })) { const p = { x: t.x, z: t.z }; kota.padat.dorong(p, .34, .5, 1.7); assert.ok(Math.hypot(p.x - t.x, p.z - t.z) < .3, `${n} tertutup benda`); } });
