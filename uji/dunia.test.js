import test from 'node:test';
import assert from 'node:assert/strict';
import { susunDunia } from '../src/dunia/susun.js';

test('dunia tersusun dan ukurannya wajar untuk HP', () => {
  const t = performance.now(), d = susunDunia(); let segitiga = 0, garis = 0; for (const c of d.petak.values()) { segitiga += c.i.length / 3; garis += c.gi.length / 3; }
  console.log({ ms: Math.round(performance.now() - t), rumah: d.rumah.length, padat: d.tabrakan.jumlah, petak: d.petak.size, segitiga, garis, atap: d.hiasan.atap });
  assert.ok(d.rumah.length > 80); assert.ok(segitiga + garis < 700000); assert.ok(d.hiasan.atap.length > 0);
});
