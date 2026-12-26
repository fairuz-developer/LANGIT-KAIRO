import test from 'node:test';
import assert from 'node:assert/strict';
import { Kemajuan, butuhExp, KEKUATAN, rapikanKemajuan, TARGET } from '../src/kemajuan/kemajuan.js';
import { BAB, LEMBAR } from '../src/kemajuan/naskah.js';
import { PEMERAN, PERKARA } from '../src/urusan/perkara.js';
import { TEMPAT_ANTAR, TEMPAT_LAGA, TEMPAT_PERKARA, Urusan } from '../src/urusan/urusan.js';
import { Laga } from '../src/laga/laga.js';
import { Pemain } from '../src/player/player.js';
import { Jalur } from '../src/npc/jalur.js';
import { susunKota } from '../src/dunia/nasrCity.js';
import { acakBerbenih } from '../src/inti/mat.js';
import { MULAI } from '../src/dunia/peta.js';
import { ANTARAN, PANGKALAN, Tuktuk } from '../src/kendaraan/tuktuk.js';
import { diJalan } from '../src/dunia/peta.js';
import { PETI } from '../src/urusan/tempatPeti.js';

const kota = susunKota({ tambah() {} }), jalur = new Jalur(kota.padat);

test('EXP menaikkan level, memberi poin, dan poin bisa dipakai', () => {
  const k = new Kemajuan(null, 1); assert.equal(k.level, 1); assert.equal(k.tambahExp(butuhExp(1) - 1), 0); assert.equal(k.tambahExp(1), 1); assert.equal(k.level, 2); assert.equal(k.poin, 2); const n = k.maksNyawa; assert.ok(k.naikkan('tahan')); assert.equal(k.maksNyawa, n + 15); assert.ok(!k.naikkan('hentak'), 'belum cukup level'); assert.equal(k.tambahExp(5000) > 5, true); for (const id in KEKUATAN) while (k.bisaNaik(id)) k.naikkan(id); assert.equal(k.tingkat('kepal'), 3);
});
test('suasana hati turun pelan, lebih cepat saat lapar, dan berpengaruh', () => { const a = new Kemajuan(null, 1), b = new Kemajuan(null, 1); a.jalanWaktu(10, 90); b.jalanWaktu(10, 5); assert.ok(b.mood < a.mood && a.mood > 50); b.jalanWaktu(100, 5); assert.equal(b.suasana.nama, 'Mumet'); assert.ok(b.kaliLari < 1 && b.kaliPukul < 1 && b.kaliPulih < 1); });
test('target harian tuntas sekali saja dan berganti tiap hari', () => { const k = new Kemajuan(null, 1); assert.equal(k.catatTarget('warga'), null); assert.equal(k.catatTarget('warga'), TARGET.warga); assert.equal(k.catatTarget('warga'), null); k.gantiHari(2); assert.equal(k.harian.warga, 0); });
test('data kemajuan yang rusak dibetulkan', () => { const k = rapikanKemajuan({ level: 'x', exp: 1e9, mood: NaN, kekuatan: { kepal: 99, aneh: 3 }, naskah: [1, 1, 50, 'a'], lencana: ['palsu'], harian: { hari: 'z' }, jurusan: '__proto__' }); assert.equal(k.level, 1); assert.ok(k.exp < butuhExp(1)); assert.equal(k.kekuatan.kepal, 3); assert.ok(!('aneh' in k.kekuatan)); assert.deepEqual(k.naskah, [1]); assert.deepEqual(k.lencana, []); assert.equal(k.jurusan, null); const s = new Kemajuan(JSON.parse(JSON.stringify(new Kemajuan({ level: 4, exp: 20, mood: 33 }, 3).data())), 3); assert.equal(s.level, 4); assert.equal(s.mood, 33); });

test('setiap perkara lengkap dan pemerannya ada', () => { const id = new Set(); for (const p of PERKARA) { assert.ok(!id.has(p.id)); id.add(p.id); assert.equal(p.pilihan.length, 3); assert.ok(p.benar >= 0 && p.benar < 3 && p.jelas && p.sumber && p.petunjuk && p.akhir && p.adegan.length >= 3); assert.ok(p.siapa.every(i => PEMERAN[i]) && p.siapa[1] === p.siapa[0] + 1 && p.siapa[0] % 2 === 0, p.id); assert.ok(p.adegan.every(a => p.siapa.includes(a[0]))); } const urut = [0, 1, 2].map(i => PERKARA.filter(p => p.benar === i).length); assert.ok(Math.max(...urut) <= 6, 'letak jawaban benar beragam ' + urut); });
test('semua tempat urusan bisa didatangi dengan berjalan kaki', () => {
  const titik = [...TEMPAT_PERKARA.flat().map(([x, z]) => ({ x, z })), ...TEMPAT_LAGA, ...TEMPAT_ANTAR, ...LEMBAR]; for (const t of titik) { const p = { x: t.x, z: t.z }; kota.padat.dorong(p, .36, .5, 1.7); assert.ok(Math.hypot(p.x - t.x, p.z - t.z) < .7, `tertutup benda: ${JSON.stringify(t).slice(0, 60)}`); const r = jalur.cari(MULAI.x, MULAI.z, t.x, t.z), a = r?.at(-1); assert.ok(r && Math.hypot(a[0] - t.x, a[1] - t.z) < 2, `tidak ada jalan: ${JSON.stringify(t).slice(0, 60)}`); }
  assert.equal(new Set(BAB.flatMap(b => b.isi)).size, LEMBAR.length);
});
test('urusan tersedia di setiap bagian hari, tetap sama kalau dimuat ulang, dan berganti', () => {
  const k = new Kemajuan(null, 1); for (let h = 1; h < 15; h++) for (const b of ['Pagi', 'Siang', 'Sore', 'Malam']) { const u = new Urusan(k), v = new Urusan(k); u.susun(h, b); v.susun(h, b); assert.deepEqual(u.isi.map(q => q.id + q.judul), v.isi.map(q => q.id + q.judul)); assert.ok(u.isi.length >= 1 && u.isi.length <= 4); const s = u.isi.filter(q => q.jenis === 'perkara').flatMap(q => q.perkara.siapa); assert.equal(new Set(s).size, s.length, 'pemeran tidak dipakai dua kali'); const n = u.isi.length; u.selesai(u.isi[0]); assert.equal(u.isi.length, n - 1); for (const q of u.isi) if (q.jenis === 'antar') assert.ok(q.upah >= 20 && q.upah <= 70 && q.waktu > 40); }
  k.jumlah.laga = 3; const u = new Urusan(k); u.susun(5, 'Sore'); assert.ok(u.isi.some(q => q.jenis === 'bos'));
});

// ---------- laga ----------
const siap = (bos = false, n = 2) => { const p = new Pemain(kota.padat), l = new Laga(kota.padat, acakBerbenih(3)); p.taruh(-124, -98); l.mulai(-124, -104, n, bos); return { p, l }; };
const main = (p, l, detik, saat, luka = () => {}) => { for (let t = 0; t < detik; t += 1 / 60) { const niat = saat?.(t) || { x: 0, z: 0 }; p.perbarui(1 / 60, niat); l.perbarui(1 / 60, p, luka); if (!l.aktif) return t; } return detik; };
test('haromi mengejar, bergantian menyerang, dan bisa dihindari dengan melesat', () => {
  const { p, l } = siap(); let luka = 0; p.taruh(-124, -101); main(p, l, 12, () => {}, n => { luka += n; }); assert.ok(luka > 15 && luka < 160, `luka ${luka}`);
  const b = siap(); let dapat = 0; b.p.taruh(-124, -101); main(b.p, b.l, 12, () => { b.p.tenaga = 100; if (b.l.musuh.some(m => m.keadaan === 'ancang' && m.t > .42)) b.l.lesat(b.p, { x: 0, z: 0 }); }, n => { dapat += n; }); assert.ok(dapat < luka * .5, `menghindar ${dapat} dari ${luka}`);
});
test('pukulan beruntun mengalahkan haromi, dan semua jurus bekerja', () => {
  const { p, l } = siap(); p.taruh(-124, -101.5); const lama = main(p, l, 40, () => { l.pukul(p); }); assert.ok(lama < 30, `terlalu lama ${lama}`); assert.ok(l.kabar.filter(k => k.kalah).length === 2);
  const b = siap(); b.p.taruh(-124, -96); b.p.arah = Math.PI; assert.ok(b.l.lempar(b.p)); assert.ok(!b.l.lempar(b.p)); main(b.p, b.l, 1); assert.ok(b.l.musuh.some(m => m.nyawa < m.maks), 'sandal kena');
  const c = siap(); c.p.taruh(-124, -102.5); assert.ok(c.l.hentak(c.p)); main(c.p, c.l, .6); assert.ok(c.l.musuh.every(m => m.nyawa < m.maks), 'hentakan kena semua'); assert.ok(!c.l.hentak(c.p));
});
test('Karkur lebih kuat dari haromi biasa, tetapi bisa dikalahkan', () => { const { p, l } = siap(true, 1); p.taruh(-124, -101.5); const lama = main(p, l, 90, () => { l.pukul(p); }); assert.ok(lama > 7 && lama < 80, `lama ${lama}`); assert.ok(l.kabar.some(k => k.kalah && k.bos)); });
test('melesat tidak menembus dinding dan memakai tenaga', () => { const p = new Pemain(kota.padat), l = new Laga(kota.padat); p.taruh(-124.4, -57); p.arah = 0; for (let i = 0; i < 8; i++) { l.jeda.lesat = 0; p.tenaga = 100; l.lesat(p, { x: -1, z: 0 }); main(p, l, .3); for (let t = 0; t < .3; t += 1 / 60) { p.perbarui(1 / 60, { x: 0, z: 0 }); l.perbarui(1 / 60, p, () => {}); } } const q = { x: p.x, z: p.z }; kota.padat.dorong(q, .3, .5, 1.7); assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < .1); assert.ok(p.tenaga < 100); });

test('tempat perkara, laga, antar, peti, dan pangkalan tuktuk benar-benar kosong', () => {
  const luas = (x, z) => { let r; for (r = .2; r < 3; r += .1) { const p = { x, z }; kota.padat.dorong(p, r, .5, 1.7); if (Math.hypot(p.x - x, p.z - z) > .02) break; } return r - .1; };
  for (const g of TEMPAT_PERKARA) for (const [x, z, a] of g) { assert.ok(luas(x, z) >= .9, `perkara ${x}/${z} ${luas(x, z)}`); for (const m of [-.95, .95]) assert.ok(luas(x + Math.cos(a) * m, z - Math.sin(a) * m) >= .4, `pemeran ${x}/${z}`); }
  for (const t of TEMPAT_LAGA) assert.ok(luas(t.x, t.z) >= 2.5, t.nama); for (const t of TEMPAT_ANTAR) assert.ok(luas(t.x, t.z) >= .8, t.nama); for (const [x, z] of PETI) assert.ok(luas(x, z) >= .45, `peti ${x}/${z}`); for (const p of PANGKALAN) assert.ok(luas(p.x, p.z) >= 1.4, p.nama);
});

test('rute tuktuk lewat aspal dan bisa disetir sampai tujuan', () => {
  const j = new Jalur(kota.padat, true); for (const p of PANGKALAN) for (const k of ANTARAN) {
    const r = j.cari(p.x, p.z, k.x, k.z), nama = `${p.nama} ke ${k.nama}`; assert.ok(r, nama); let aspal = 0, n = 0; for (let i = 0; i + 1 < r.length; i++) for (let q = 0; q < 1; q += .05) { n++; aspal += diJalan(r[i][0] + (r[i + 1][0] - r[i][0]) * q, r[i][1] + (r[i + 1][1] - r[i][1]) * q); } assert.ok(aspal / n > .85, `${nama} aspal ${aspal / n}`);
    const t = new Tuktuk(kota.padat, p); let i = 1, w = 0; while (w < 60 && Math.hypot(k.x - t.x, k.z - t.z) > 8) { while (i < r.length - 1 && Math.hypot(r[i][0] - t.x, r[i][1] - t.z) < 4) i++; const x = r[i][0] - t.x, z = r[i][1] - t.z, l = Math.hypot(x, z) || 1; t.perbarui(1 / 30, { x: x / l, z: z / l, lari: false }); w += 1 / 30; } assert.ok(w < 60, `${nama} tersangkut di ${t.x.toFixed(1)}/${t.z.toFixed(1)}`);
  }
});
