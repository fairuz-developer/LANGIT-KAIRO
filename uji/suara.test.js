import test from 'node:test';
import assert from 'node:assert/strict';
import { LAJU, SEKALI, TERUS } from '../src/audio/racikan.js';
import { LAGU } from '../src/audio/radio.js';

const ukur = x => { let p = 0, e = 0, r = 0; for (const v of x) { assert.ok(Number.isFinite(v)); p = Math.max(p, Math.abs(v)); e += v * v; r += v; } return { puncak: p, daya: Math.sqrt(e / x.length), geser: Math.abs(r / x.length) }; };

test('bunyi sekali: terdengar, tidak pecah, dan tidak mengeklik di ujungnya', () => {
  for (const [n, buat] of Object.entries(SEKALI)) for (const b of [0, 1, 2]) { const x = buat(b), u = ukur(x); assert.ok(u.puncak <= .85 && u.puncak > .3, `${n} puncak ${u.puncak}`); assert.ok(u.daya > .008, `${n} daya ${u.daya}`); assert.ok(u.geser < .02, `${n} geser ${u.geser}`); assert.ok(Math.abs(x[0]) < .01 && Math.abs(x.at(-1)) < .01, `${n} ujung`); assert.ok(x.length / LAJU < 3, `${n} terlalu panjang`); }
});
test('bunyi terus: sambungannya mulus', () => {
  for (const [n, buat] of Object.entries(TERUS)) { const x = buat(), u = ukur(x); assert.ok(u.puncak <= .85 && u.daya > .02, `${n} ${u.puncak} ${u.daya}`); let besar = 0; for (let i = 1; i < x.length; i++) besar = Math.max(besar, Math.abs(x[i] - x[i - 1])); assert.ok(Math.abs(x[0] - x.at(-1)) <= besar + 1e-6, `${n} sambungan melompat ${Math.abs(x[0] - x.at(-1))} dari ${besar}`); }
});
test('langkah kaki bervariasi', () => { const a = SEKALI.langkahBatu(0), b = SEKALI.langkahBatu(1); assert.ok(a.some((v, i) => Math.abs(v - b[i]) > .05)); });

test('lagu radio: tidak pecah, cukup keras, dan bisa diulang tanpa bunyi patah', () => { for (const [n, buat] of Object.entries(LAGU)) { const x = buat(), u = ukur(x); assert.ok(x.length > LAJU * 12 && x.length < LAJU * 45, `${n} ${x.length / LAJU} detik`); assert.ok(u.puncak <= .85 && u.daya > .05, `${n} ${u.puncak} ${u.daya}`); assert.ok(Math.abs(x[0]) < .01 && Math.abs(x.at(-1)) < .01); } });
