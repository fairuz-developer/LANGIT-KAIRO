import test from 'node:test';
import assert from 'node:assert/strict';
import { PILIHAN_MUKA, susunMuka } from '../src/player/muka.js';
import { PILIHAN, rapikanRupa, rupaAcak } from '../src/player/rupa.js';
import { WARGA } from '../src/npc/daftar.js';
import { acakBerbenih } from '../src/inti/mat.js';

const BAGIAN = ['wajah', 'mata', 'alis', 'hidung', 'mulut'];
test('dua warga mana pun berbeda sedikitnya di tiga bagian wajah', () => {
  for (const [i, a] of WARGA.entries()) { for (const k of BAGIAN) assert.ok(a.rupa[k] >= 0 && a.rupa[k] < PILIHAN_MUKA[k].length, `${a.id}.${k}`); for (const b of WARGA.slice(i + 1)) { const beda = BAGIAN.filter(k => a.rupa[k] !== b.rupa[k]).length; assert.ok(beda >= 3, `${a.id} dan ${b.id} hanya beda ${beda} bagian`); } }
  assert.equal(new Set(WARGA.map(w => w.rupa.sidik)).size, WARGA.length);
});
test('orang yang lalu-lalang juga tidak ada yang kembar', () => { const a = acakBerbenih(2024), ada = new Set(); for (let i = 0; i < 400; i++) { const m = JSON.stringify(susunMuka(rupaAcak(a))); assert.ok(!ada.has(m)); ada.add(m); assert.ok(!/null,null|NaN/.test(m)); } });
test('setiap pilihan di layar buat tokoh menghasilkan angka yang wajar', () => { for (const jk of ['L', 'P']) for (const k of BAGIAN) for (let i = 0; i < PILIHAN[k].length; i++) { const r = rapikanRupa({ jk, [k]: i }); assert.equal(r[k], i); for (const [n, v] of Object.entries(susunMuka(r))) if (typeof v === 'number') assert.ok(Number.isFinite(v), n); } });
