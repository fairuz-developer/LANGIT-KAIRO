// Menata Nasr City: jalan, trotoar, deretan apartemen Hayy Asyir, taman, masjid, dan kampus.
// Berkas ini tidak menggambar apa pun, jadi bisa diuji tanpa browser.
import { CORAK as C } from '../inti/bahan.js';
import { Cetak, Kuas } from '../inti/cetak.js';
import { acakBerbenih } from '../inti/mat.js';
import { parkir } from '../kendaraan/model.js';
import * as B from './bangunan.js';
import { HENTIAN, JALAN, KAMPUS, SETAPAK, TAMAN, TINGGI_TROTOAR as TT, TROTOAR as TR, ZEBRA } from './peta.js';
import { BACAAN } from '../interaksi/papanBaca.js';
import { Tabrakan } from './tabrakan.js';
import { susunKotaTua } from './kotaTua.js';
import * as P from './perabot.js';

const PETAK = 44;

export function susunKota(papan) {
  const petak = new Map(), padat = new Tabrakan(), acak = acakBerbenih(1010), cahaya = [], bangku = [], gedung = [];
  const di = (x, z) => { const i = Math.floor(x / PETAK), j = Math.floor(z / PETAK), k = `${i},${j}`; let c = petak.get(k); if (!c) { petak.set(k, c = new Cetak()); c.tengah = [(i + .5) * PETAK, (j + .5) * PETAK]; } return c; };
  const lantai = new Cetak(), L = new Kuas(lantai); // permukaan datar digabung sendiri, tanpa garis tepi
  const datar = (x0, z0, x1, z1, y, warna, corak) => L.kotak((x0 + x1) / 2, y - .4, (z0 + z1) / 2, x1 - x0, .4, z1 - z0, warna, { garis: false, corak });

  // ---------- 1. tanah, jalan, dan garis jalan ----------
  datar(-260, -230, 260, 240, -.02, 0xd8bf94, C.pasir);
  for (const j of JALAN) { const h = j.w / 2, y = j.utama ? .012 : j.arah === 'h' ? .008 : .004; j.arah === 'h' ? datar(j.a, j.p - h, j.b, j.p + h, y, 0x7d746d, C.aspal) : datar(j.p - h, j.a, j.p + h, j.b, y, 0x837a72, C.aspal); }
  const lurus = (x, z, w, d, warna = 0xe8e4d8) => L.kotak(x, .012, z, w, .012, d, warna, { garis: false });
  for (let x = -250; x < 250; x += 7) for (const q of [-1, 1]) if (!JALAN.some(j => j.arah === 'v' && Math.abs(x - j.p) < 7)) lurus(x, q * 5.6, 3, .16);
  for (const j of JALAN) if (!j.utama && j.w >= 9) for (let s = j.a + 14; s < j.b - 4; s += 6) if (!JALAN.some(o => o !== j && o.arah !== j.arah && Math.abs(s - o.p) < 8)) j.arah === 'h' ? lurus(s, j.p, 2.6, .13) : lurus(j.p, s, .13, 2.6);
  // garis kuning ganda di tepi pembatas, tutup got, dan tambalan aspal
  for (let x = -248; x < 248; x += 8) if (!JALAN.some(j => j.arah === 'v' && Math.abs(x - j.p) < 9)) for (const q of [-1, 1]) for (const e of [1.5, 1.75]) lurus(x, q * e, 8, .09, 0xcf9a34);
  for (const [x, z] of [[-34.5, 22], [-29.6, 41], [-33.4, 57], [-60, 6.5], [-12, -6.6], [22, 7], [-90, 7], [-120, -6.4], [-146, 5.8], [80, -6], [-60, 66], [4, 65.4]]) P.got(L, x, z); for (const [x, z, w, d] of [[-30, 30, 2.2, 3.4], [-34.4, 47, 1.8, 2.6], [-72, 4, 3.6, 1.6], [-5, 5.4, 4.2, 1.9], [44, -4.6, 3.2, 1.6], [-103, -5, 4, 1.7], [-134, 4.4, 3.4, 1.8]]) P.tambalan(L, x, z, w, d);
  for (const [x, z, w, d] of ZEBRA) { const h = Math.min(d, 18); if (w < d) for (let i = 0; i < h / .95; i++) lurus(x, z - h / 2 + (i + .5) * .95, w, .5); else for (let i = 0; i < w / .95; i++) lurus(x - w / 2 + (i + .5) * .95, z, .5, d); }
  // pembatas tengah jalan utama, terputus di penyeberangan
  for (const [a, b] of [[-250, -44], [-38, 57], [63, 250]]) { L.kotak((a + b) / 2, 0, 0, b - a, .22, 2.2, 0xcfc6b4, { garis: false, corak: C.beton }); datar(a + .3, -.8, b - .3, .8, .235, 0x7f9a4e, C.rumput); padat.kotak((a + b) / 2, 0, (b - a) / 2, 1.1, 0, -1, .22); for (let x = a + 5; x < b - 3; x += 15) (Math.round(x) % 2 ? B.palem : B.pohon)(di(x, 0), padat, acak, x, 0, acak.antara(4.6, 6.6)); }

  // trotoar dengan tepi belang hitam-putih
  const trotoar = (x0, z0, x1, z1, isi = 0xcbb993, corak = C.ubin) => { datar(x0, z0, x1, z1, TT, isi, corak); padat.kotak((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, -1, TT); const tepi = (ax, az, bx, bz) => { const p = Math.abs(bx - ax) + Math.abs(bz - az), n = Math.max(1, Math.round(p / 1.6)); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (Math.abs(x) > 172) continue; L.kotak(x, 0, z, ax === bx ? .22 : p / n, TT + .012, ax === bx ? p / n : .22, i % 2 ? 0x34343a : 0xe9e4d8, { garis: false }); } }; tepi(x0, z0 + .09, x1, z0 + .09); tepi(x0, z1 - .09, x1, z1 - .09); tepi(x0 + .09, z0, x0 + .09, z1); tepi(x1 - .09, z0, x1 - .09, z1); };

  // ---------- 2. blok apartemen ----------
  // Dua sisi panjang tiap blok diisi deretan imarah. Tanda "toko" = lantai dasarnya penuh toko.
  const blok = (x0, z0, x1, z1, { utara = [], selatan = [], barat = [], timur = [] } = {}) => {
    trotoar(x0, z0, x1, z1); const a0 = x0 + TR, a1 = x1 - TR, b0 = z0 + TR, b1 = z1 - TR, D = Math.min(14, (b1 - b0) / 2 - 1.5);
    if (b1 - b0 - 2 * D > 3) datar(a0 + 1, b0 + D, a1 - 1, b1 - D, TT + .01, 0xcdb083, C.pasir);
    const deret = (sisi, daftar, z, putar) => { let x = a0; const n = Math.max(1, Math.round((a1 - a0) / 17)), celah = (a1 - a0) > 40 ? 3.6 : 0, w = (a1 - a0 - celah - (n - 1) * .3) / n, putus = Math.floor(n / 2); for (let i = 0; i < n; i++) { if (celah && i === putus) x += celah; const t = (daftar[i] || '').split(',').filter(Boolean), cx = x + w / 2; gedung.push([cx, z, w, D]); B.imarah(di(cx, z), padat, papan, acak, { x: cx, z, w, d: D, putar, lantai: 5 + Math.floor(acak() * 3), toko: t }); x += w + .3; } };
    deret('u', utara, b0 + D / 2, Math.PI); deret('s', selatan, b1 - D / 2, 0);
    // isi halaman tengah: jemuran, pohon, dan motor
    const m = (b0 + b1) / 2; if (b1 - b0 - 2 * D > 8) for (let x = a0 + 6; x < a1 - 5; x += acak.antara(7, 12)) acak.peluang(.5) ? B.pohon(di(x, m), padat, acak, x, m + acak.antara(-3, 3), acak.antara(4, 6)) : B.semak(di(x, m), acak, x, m + acak.antara(-3, 3), .7);
  };
  // Muka toko utama menghadap Jalan Hayy Asyir (x = -32): gedung sudut diputar menghadap jalan itu
  const deretTegak = (x, putar, daftar) => { for (const [z0, z1, t] of daftar) { const w = z1 - z0, z = (z0 + z1) / 2; gedung.push([x, z, 14, w]); B.imarah(di(x, z), padat, papan, acak, { x, z, w, d: 14, putar, lantai: 5 + Math.floor(acak() * 3), toko: t, gaya: acak.pilih([0, 2, 0, 1]) }); } };
  trotoar(-96, 10, -37, 61.5); trotoar(-27, 10, 32, 61.5); // dua blok inti
  datar(-78, 25, -56, 47, TT + .01, 0xcdb083, C.pasir); datar(-10, 25, 14, 47, TT + .01, 0xcdb083, C.pasir);
  deretTegak(-46.6, Math.PI / 2, [[12.6, 34, ['baqala', 'roti']], [34.3, 49.2, ['pulsa']]]); deretTegak(-17.4, -Math.PI / 2, [[12.6, 28, ['buku']], [28.3, 47.6, ['kushari', 'warung']], [47.9, 58.9, ['cukur']]]);
  const hadap = (x0, x1, z, putar, t, D = 12) => { const w = x1 - x0; gedung.push([(x0 + x1) / 2, z, w, D]); B.imarah(di((x0 + x1) / 2, z), padat, papan, acak, { x: (x0 + x1) / 2, z, w, d: D, putar, lantai: 5 + Math.floor(acak() * 3), toko: t }); };
  hadap(-93.4, -74, 18.6, Math.PI, ['laundry', 'alat']); hadap(-73.7, -54, 18.6, Math.PI, ['apotek']); hadap(-93.4, -76, 52.9, 0, ['jus']); hadap(-75.7, -57.4, 52.9, 0, []);
  // Imarah 14, tempat tinggal pemain kelak
  { const x = -47, z = 53.9; gedung.push([x, z, 20, 9]); B.imarah(di(x, z), padat, papan, acak, { x, z, w: 19.6, d: 9.2, putar: 0, lantai: 6, toko: [], gaya: 2 }); papan.tambah('imarah', -47, 3.55, 58.72, 0, 2.2, .55); }
  hadap(-9.9, 10, 18.6, Math.PI, ['ahwa', 'baju']); hadap(10.3, 29.4, 18.6, Math.PI, ['pulsa']); hadap(-9.9, 9, 52.9, 0, ['sayur']); hadap(9.3, 29.4, 52.9, 0, ['jus', 'alat']);
  blok(-170, 10, -104, 61.5, { utara: ['', 'baju', 'cukur,sayur'], selatan: ['', '', 'laundry'] }); blok(40, 10, 92, 61.5, { utara: ['jus,baju', '', 'apotek'], selatan: ['roti', '', ''] });
  blok(-170, 70.5, -104, 120, { utara: ['', 'alat', ''] }); blok(-96, 70.5, -37, 120, { utara: ['sayur', 'cukur', 'ahwa,jus'] }); blok(-27, 70.5, 32, 120, { utara: ['roti,pulsa', '', 'laundry'] }); blok(40, 70.5, 92, 120, { utara: ['', 'alat', ''] });
  susunKotaTua({ di, datar, trotoar, padat, papan, acak, cahaya, bangku, gedung, L }); blok(-74, -128, -4, -76, { selatan: ['alat', '', 'baju', ''] });
  trotoar(100, 10, 170, 128, 0xc9b088, C.pasir); for (let i = 0; i < 9; i++) B.palem(di(108, 20 + i * 12), padat, acak, 106 + (i % 2) * 5, 20 + i * 12, acak.antara(5, 8)); // lahan kosong di timur
  for (const [z0, z1] of [[14, 60], [70, 118]]) B.pagar(di, padat, [103, z0], [103, z1], 0x8a8f94);

  // ---------- 3. taman, lapangan, dan masjid ----------
  { const [x0, z0, x1, z1] = TAMAN; trotoar(x0 - 2, z0 - 2, x1 + 2, z1 + 3); datar(x0 + 1, z0 + 1, x1 - 1, z1 - .4, TT + .006, 0x86a552, C.rumput); SETAPAK.slice(0, 3).forEach((q, i) => datar(...q, TT + .014 + i * .003, 0xdcc9a0, C.ubin));
    B.masjid(di(-23, -44), padat, papan, -23, -44, 22, 21);
    // lapangan bola kecil
    datar(-70, -64, -53.5, -36, TT + .012, 0x9b8f62, C.pasir); for (const [x, z, w, d] of [[-61.7, -63.6, 16, .12], [-61.7, -36.4, 16, .12], [-69.7, -50, .12, 27.2], [-53.7, -50, .12, 27.2], [-61.7, -50, 16, .12]]) L.kotak(x, TT + .012, z, w, .012, d, 0xf2eede, { garis: false });
    for (const z of [-63.4, -36.6]) { const k = new Kuas(di(-61, z), -61.7, TT, z); for (const q of [-1.6, 1.6]) { k.batang([q, 0, 0], [q, 2, 0], .05, 0xf2eede); padat.bulat(-61.7 + q, z, .1, -1, 2); } k.batang([-1.6, 2, 0], [1.6, 2, 0], .05, 0xf2eede); }
    for (const [x, z, r] of [[-54.4, -27, 0], [-45.5, -27, 0], [-54.4, -33.4, Math.PI], [-45.5, -33.4, Math.PI], [-47.2, -20, -Math.PI / 2], [-52.8, -20, Math.PI / 2]]) { B.bangku(di(x, z), padat, x, z, r); bangku.push([x, z, r]); }
    for (const [x, z] of [[-68, -18], [-60, -20], [-66, -26], [-57, -16.4], [-43, -20], [-44, -38], [-44, -50], [-44, -61], [-10.5, -60], [-36, -62]]) B.pohon(di(x, z), padat, acak, x, z, acak.antara(4.8, 6.8)); for (let i = 0; i < 9; i++) B.semak(di(-68 + i * 2, -34), acak, -69 + i * 1.9, -34.6, .45); for (const z of [-24, -36]) B.lampuJalan(di(-47, z), padat, -46.8, z, -Math.PI / 2, cahaya);
    { const k = new Kuas(di(-55, -13), -55.6, TT, -13); k.kotak(0, 0, 0, 3.4, .5, .4, B.W.batu); k.kotak(0, .5, -.05, 3.1, 1, .16, B.W.besi); papan.tambah('taman', -55.6, 1.17, -12.95, 0, 3, .8); padat.kotak(-55.6, -13, 1.7, .25, 0, -1, 1.6); } }

  // ---------- 4. kampus ----------
  { const [x0, z0, x1, z1] = KAMPUS; trotoar(x0 - 3, z0 - 3, x1 + 3, z1 + 3.2); datar(x0 + .5, z0 + .5, x1 - .5, z1 - .5, TT + .006, 0x8caa56, C.rumput);
    SETAPAK.slice(3).forEach((q, i) => datar(...q, TT + .014 + i * .002, 0xe2d2ab, C.ubin));
    B.pagar(di, padat, [x0, z1], [54.6, z1]); B.pagar(di, padat, [65.4, z1], [x1, z1]); B.pagar(di, padat, [x0, z0], [x0, z1]); B.pagar(di, padat, [x1, z0], [x1, z1]); B.pagar(di, padat, [x0, z0], [x1, z0]);
    { const k = new Kuas(di(60, z1), 60, TT, z1); for (const q of [-1, 1]) { k.kotak(q * 5, 0, 0, 1.7, 7, 1.7, B.W.krem, { corak: C.plester }); k.kotak(q * 5, 7, 0, 2.1, .4, 2.1, B.W.batu); padat.kotak(60 + q * 5, z1, .85, .85, 0, -1, 7); } k.kotak(0, 5.2, 0, 8.4, 1.8, 1, B.W.krem, { corak: C.plester }); k.kotak(0, 7, 0, 8.6, .3, 1.3, B.W.batu); papan.tambah('kampus', 60, 6.25, z1 + .52, 0, 6.4, 1.55); papan.tambah('kampus', 60, 6.25, z1 - .52, Math.PI, 6.4, 1.55); }
    B.gedungKampus(di(60, -92), padat, papan, acak, { x: 60, z: -91, w: 46, d: 16, lantai: 4, putar: 0, nama: 'fakultas', megah: true });
    B.gedungKampus(di(16, -60), padat, papan, acak, { x: 15, z: -58, w: 28, d: 14, lantai: 3, putar: Math.PI / 2, nama: 'perpus' }); B.gedungKampus(di(106, -56), padat, papan, acak, { x: 107, z: -56, w: 32, d: 14, lantai: 3, putar: -Math.PI / 2, nama: 'kelas' });
    for (let z = -20; z > -44; z -= 7.5) for (const q of [-1, 1]) { B.palem(di(60 + q * 9, z), padat, acak, 60 + q * 9, z, 7); if (z > -42) { const x = 60 + q * 6.1, r = -q * Math.PI / 2; B.bangku(di(x, z), padat, x, z - 3.7, r); bangku.push([x, z - 3.7, r]); } }
    for (const [x, z] of [[34, -30], [42, -36], [30, -20], [14, -28], [80, -30], [90, -24], [104, -30], [118, -24], [120, -90], [96, -96], [24, -92], [12, -104], [44, -66], [76, -66]]) B.pohon(di(x, z), padat, acak, x, z, acak.antara(5, 7.5)); for (const [x, z] of [[52, -60], [68, -60], [52, -30], [68, -30], [34, -44], [86, -44]]) B.lampuJalan(di(x, z), padat, x, z, x < 60 ? Math.PI / 2 : -Math.PI / 2, cahaya);
    for (let i = 0; i < 14; i++) for (const q of [-1, 1]) B.semak(di(60 + q * 8, -47 - i), acak, 60 + q * (9 + i * 1.6), -45, .42); }

  // ---------- 5. perabot jalan ----------
  B.halte(di(-52, 12), padat, papan, -52, 12.6); for (const h of HENTIAN) for (const q of [-1, 1]) if (!(q > 0 && h.x === -52)) B.tandaHentian(di(h.x, q * 10.6), padat, papan, h.x - 1.9, q * 10.6);
  for (const x of [-140, -118, -70, -10, 14, 60, 84, 130]) for (const q of [-1, 1]) if (!(q < 0 && x === 60)) B.lampuJalan(di(x, q * 11), padat, x, q * 10.8, q > 0 ? Math.PI : 0, cahaya); for (const j of JALAN) if (!j.utama) for (let s = j.a + (j.p === -32 ? 33 : 20), n = 0; s < Math.min(j.b, 128); s += 21, n++) { const q = n % 2 ? 1 : -1, l = j.p + q * (j.w / 2 + .5), [x, z] = j.arah === 'h' ? [s, l] : [l, s]; if (JALAN.some(o => o.arah !== j.arah && Math.abs(s - o.p) < o.w / 2 + 2) || x > 101 || (z > 11 && z < 17)) continue; B.lampuJalan(di(x, z), padat, x, z, j.arah === 'h' ? (q > 0 ? Math.PI : 0) : -q * Math.PI / 2, cahaya); }
  for (const [x, z] of [[-24.9, 33.5], [-25, 36.3], [-1, 11.4], [3, 11.5]]) B.meja(di(x, z), padat, acak, x, z);
  for (const [x, z] of [[-37.7, 50], [-26.4, 26.6], [-60, 11], [8, 62], [48, 10.8], [-60, 71.2], [50, -11.2]]) B.tongSampah(di(x, z), padat, acak, x, z); for (const [x, z] of [[-38, 38.5], [-26.2, 52], [-84, 11.2], [20, 10.9], [70, 11], [-10, 60.7], [-70, 60.6], [-50, 71.3], [14, 71.3], [74, 60.6]]) B.pohon(di(x, z), padat, acak, x, z, acak.antara(5.2, 6.4));

  BACAAN.forEach((b, i) => B.papanBaca(di(b.x, b.z), padat, b.x, b.z, [0, 0, -Math.PI / 2, Math.PI][i]));
  // mobil dan tuktuk yang diparkir di jalan kecil
  for (const [x, z, putar, jenis, warna] of [[-104.6 + 7.4, 28, 0, 'sedan', 0], [-97.2, 46, 0, 'sedan', 2], [-28.6, 52, Math.PI, 'taksi', 0], [-35.4, 23, 0, 'sedan', 1], [38.6, 24, Math.PI, 'sedan', 3], [38.6, 44, Math.PI, 'mikrobus', 1], [33.2, 90, 0, 'tuktuk', 0], [98.6, 40, Math.PI, 'sedan', 0], [98.7, 84, Math.PI, 'taksi', 0], [-35.3, 84, 0, 'mikrobus', 0], [-28.7, 104, Math.PI, 'sedan', 2], [-66, 63.1, Math.PI / 2, 'sedan', 1], [-12, 68.8, -Math.PI / 2, 'tuktuk', 1], [6, 63.2, Math.PI / 2, 'sedan', 3], [66, 68.9, -Math.PI / 2, 'sedan', 0], [-60, 126.4, -Math.PI / 2, 'sedan', 2], [14, 121.6, Math.PI / 2, 'taksi', 0], [-80.6, -40, 0, 'sedan', 1], [-75.4, -100, Math.PI, 'tuktuk', 0]]) parkir(di(x, z), padat, x, z, putar, jenis, warna);

  // ---------- 6. batas wilayah dan gedung di kejauhan ----------
  for (const q of [-1, 1]) B.gerbangJalan(di(q * 160, 0), padat, papan, q * 161, -q * Math.PI / 2); for (const [x, w] of [[-100, 8], [-32, 10], [36, 8]]) B.pembatas(di(x, 136), padat, papan, x, 137, Math.PI, w); B.pembatas(di(-78, -131), padat, papan, -78, -131, 0, 8); for (const z of [66, 124, -72]) B.pembatas(di(-161, z), padat, papan, -161, z, Math.PI / 2, 9);
  const jauh = new Cetak(); for (let i = 0; i < 128; i++) { const s = i % 4, u = acak.antara(-1, 1), t = acak.antara(16, 34), r = acak.antara(16, 60), x = s < 2 ? u * 230 : (s === 2 ? -1 : 1) * (182 + r), z = s < 2 ? (s ? -1 : 1) * (s ? 142 + r : 146 + r) : u * 200; if (s >= 2 && Math.abs(z) < 16) continue; B.gedungJauh(jauh, acak, x, z, acak.antara(12, 20), acak.antara(12, 18), t); }
  return { petak, lantai, jauh, padat, cahaya, bangku, gedung };
}
