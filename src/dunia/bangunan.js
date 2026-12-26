// Resep bangunan dan perabot kota: apartemen (imarah), toko, masjid, gedung kampus, pohon, dan lainnya.
import { CORAK as C } from '../inti/bahan.js';
import { BENTUK, Kuas } from '../inti/cetak.js';
import { TAU } from '../inti/mat.js';

export const W = {
  plester: [0xe9d9b8, 0xe3c9a0, 0xf0e4cc, 0xd9c3a3, 0xe6c4ac, 0xd7d2c4, 0xefd9a8, 0xcfd6d3, 0xe2b99c],
  bata: 0xb8583c, beton: 0xb9b2a6, betonTua: 0x8f8a82, krem: 0xf3ead6, batu: 0xd9c49c, kaca: 0x35506b, bingkai: 0xf2ece0, besi: 0x3c4147,
  krepyak: [0x3f6b4d, 0x6b4a33, 0x4a6a86, 0x8a5a3a, 0x55705c], pintu: [0x5b3a29, 0x2f5d50, 0x39506b, 0x7a3b2e], kayu: 0x9b6b43, kayuTua: 0x6a452c,
  kain: [[0xc8403a, 0xf4ead4], [0x2d7f73, 0xf4ead4], [0x2f5f9e, 0xf4ead4], [0xd99a26, 0xf4ead4], [0x6f8f3c, 0xf4ead4]],
  jemur: [0xd9534a, 0x3f7fbf, 0xf2efe6, 0xe0b340, 0x4f9a6a, 0x8a5a9a, 0x2f3b5c, 0xe88fa0], daun: [0x5a7a45, 0x4c6d42, 0x68854c], daunTerang: [0x70894f, 0x7a9355, 0x68814a], daunGelap: [0x3d5838, 0x466140], batang: 0x6f5847, ac: 0xe6e4de, tangki: [0x2f3f55, 0xe8e4da, 0x3d6fa8], hijau: 0x1c6b50, emas: 0xe0aa35,
};
const T = { garis: false };

// ---------- bagian-bagian rumah ----------
function jendela(k, x, y, z, w, h, ry, acak, krepyak) {
  const s = Math.sin(ry), c = Math.cos(ry), maju = d => [x + s * d, z + c * d], nyala = acak.peluang(.45) ? 1 : 0; let [a, b] = maju(.02);
  k.lembar(a, y, b, w + .22, h + .22, W.bingkai, { ry }); [a, b] = maju(.035); k.lembar(a, y, b, w, h, W.kaca, { ry, nyala, corak: C.kaca }); [a, b] = maju(.05); k.lembar(a, y, b, .06, h, W.bingkai, { ry });
  [a, b] = maju(.1); k.kotak(a, y - h / 2 - .18, b, ry % Math.PI ? .22 : w + .34, .09, ry % Math.PI ? w + .34 : .22, W.bingkai, T);
  if (krepyak) { const buka = acak.peluang(.6); for (const q of [-1, 1]) { if (!buka && acak.peluang(.35)) continue; const m = q * (buka ? w * .75 : w * .25); k.lembar(x + s * .07 + c * m, y, z + c * .07 - s * m, w * .5, h, krepyak, { ry, corak: C.krepyak }); } }
}

function balkon(k, x, y, z, w, gaya, acak, warna) {
  k.kotak(x, y - .16, z + .6, w, .16, 1.25, W.beton, { corak: C.beton });
  if (gaya === 0) { k.kotak(x, y, z + 1.16, w, .92, .1, warna, { corak: C.plester }); for (const q of [-1, 1]) k.kotak(x + q * (w / 2 - .05), y, z + .6, .1, .92, 1.15, warna, { garis: false, corak: C.plester }); }
  else { k.kotak(x, y + .9, z + 1.17, w, .06, .07, W.besi, T); const n = Math.round(w / .3); for (let i = 0; i <= n; i++) k.lembar(x - w / 2 + i * w / n, y + .45, z + 1.17, .035, .9, W.besi); for (const q of [-1, 1]) { k.kotak(x + q * (w / 2 - .02), y + .9, z + .6, .06, .06, 1.15, W.besi, T); for (let i = 1; i < 4; i++) k.lembar(x + q * (w / 2 - .02), y + .45, z + i * .29, .035, .9, W.besi, { ry: q * Math.PI / 2 }); } }
  k.lembar(x, y + 1.08, z + .03, 1.5, 2.1, W.bingkai); k.lembar(x, y + 1.06, z + .045, 1.3, 1.96, W.kaca, { corak: C.kaca, nyala: acak.peluang(.5) ? 1 : 0 });
  if (acak.peluang(.5)) { const n = Math.floor(w / .55); k.kotak(x, y + 1.32, z + 1.3, w, .02, .02, W.besi, T); for (let i = 0; i < n; i++) if (acak.peluang(.8)) { const h = acak.antara(.45, .85); k.kotak(x - w / 2 + (i + .5) * w / n, y + 1.32 - h, z + 1.3, .42, h, .03, acak.pilih(W.jemur), T); } }
  if (acak.peluang(.25)) for (let i = 0; i < 2; i++) k.bola(x - w / 2 + .3 + i * .4, y + .2, z + .95, .22, acak.pilih(W.daun), { garis: false, sisi: 6, corak: C.daun });
}

export function tenda(k, x, y, z, w, d, kain, miring = .3) { const n = Math.max(3, Math.round(w / .6)); for (let i = 0; i < n; i++) k.kotak(x - w / 2 + (i + .5) * w / n, y, z, w / n, .05, d, kain[i % 2], { garis: false, rx: miring }); k.kotak(x, y - Math.sin(miring) * d / 2 - .16, z + Math.cos(miring) * d / 2, w, .2, .04, kain[0], T); }

const ISI = { warung: 'makan', kushari: 'makan', roti: 'roti', jus: 'jus', baqala: 'rak', apotek: 'rak', buku: 'buku', pulsa: 'rak', sayur: 'sayur', baju: 'baju', alat: 'rak', laundry: 'tutup', cukur: 'kaca', ahwa: 'makan' };
function toko(k, papan, dunia, jenis, x, z, w, h, acak) {
  const isi = ISI[jenis]; k.lembar(x, h / 2 - .2, z + .03, w, h - .5, 0x3a332f); k.kotak(x, h - .75, z + .12, w, .86, .22, W.besi); const [px, pz, putar] = dunia(x, z + .245); papan.tambah(jenis, px, h - .32, pz, putar, w - .1, .8);
  if (isi === 'tutup') { k.lembar(x, (h - .8) / 2, z + .05, w - .3, h - .8, 0x9aa0a3, { corak: C.gulung }); return; }
  k.lembar(x, (h - .8) / 2, z + .05, w - .3, h - .8, isi === 'kaca' ? W.kaca : 0xb98d5e, { nyala: .85, corak: isi === 'kaca' ? C.kaca : 0 });
  const warna = isi === 'buku' ? [0x8a2f2a, 0x2f4f86, 0x2f6b4a, 0xc79a3a, 0x5a3a6a] : isi === 'roti' ? [0xd9a05a, 0xc2803a, 0xe8bd7c] : isi === 'sayur' ? [0x4f9a3a, 0xd9412f, 0xe89a2a, 0x7fb13f, 0xe8c83a] : [0xd9412f, 0x2f7fbf, 0xe8b52a, 0x3f9a5f, 0xe8e4da, 0x8a4f9a];
  if (isi === 'makan') { // rumah makan: ubin, papan menu, dan lampu gantung
    k.lembar(x, .75, z + .06, w - .3, 1.5, 0xe9e2d2, { corak: C.ubin }); for (let i = 0; i < 3; i++) { const a = x - w * .3 + i * w * .3; k.lembar(a, 2.05, z + .07, w * .22, .8, [0x2f3b36, 0xb3362c, 0xe0a030][i], { nyala: .5 }); for (let q = 0; q < 4; q++) k.lembar(a, 2.32 - q * .17, z + .08, w * (.15 - (q % 2) * .03), .045, 0xfbf3dc); k.batang([a, h - .8, z + .6], [a, h - 1.05, z + .6], .012, W.besi, T); k.bola(a, h - 1.15, z + .6, .13, 0xffe2a0, { garis: false, nyala: 1.8 }); }
  }
  if (isi === 'jus') for (let r = 0; r < 3; r++) { k.kotak(x, 1.2 + r * .5, z + .14, w - .5, .05, .3, W.kayu, T); for (let i = 0; i < Math.floor((w - .7) / .27); i++) k.bola(x - w / 2 + .5 + i * .27, 1.36 + r * .5, z + .16, .12, [0xe8892a, 0xe8c83a, 0xc9402f][(r + Math.floor(i / 4)) % 3], { garis: false, sisi: 6 }); }
  if (!['baju', 'kaca', 'makan', 'jus'].includes(isi)) for (let r = 0; r < 4; r++) { k.kotak(x, .5 + r * .56, z + .12, w - .4, .04, .2, W.kayuTua, T); const n = Math.floor((w - .5) / .3); for (let i = 0; i < n; i++) { const t = isi === 'buku' ? acak.antara(.3, .42) : acak.antara(.16, .4); k.kotak(x - w / 2 + .4 + i * .3, .54 + r * .56, z + .13, isi === 'buku' ? .24 : .22, t, .14, acak.pilih(warna), T); } }
  if (isi === 'baju') for (let i = 0; i < Math.floor(w / .8); i++) k.kotak(x - w / 2 + .6 + i * .8, .7, z + .15, .5, 1.2, .14, acak.pilih(W.jemur), T);
  if (isi === 'makan') { k.kotak(x - w * .18, 0, z + .5, w * .55, 1, .6, 0xe8dcc6); k.kotak(x - w * .18, 1, z + .5, w * .57, .05, .66, W.kayuTua, T); for (let i = 0; i < 4; i++) k.tabung(x - w * .38 + i * .45, 1.05, z + .5, .14, .14, 0xc9ccce, { garis: false, sisi: 8 }); }
  if (isi === 'sayur') for (let i = 0; i < Math.floor(w / .95); i++) { const a = x - w / 2 + .6 + i * .95; k.kotak(a, 0, z + .75, .86, .55, .85, W.kayu); for (let q = 0; q < 6; q++) k.bola(a - .26 + (q % 3) * .26, .62, z + .56 + Math.floor(q / 3) * .34, .14, warna[i % 5], { garis: false, sisi: 6 }); }
  if (isi === 'jus') { k.kotak(x, 0, z + .5, w * .6, 1.05, .6, 0x3f8f2f); for (let i = 0; i < 7; i++) k.batang([x - w * .4 + i * .09, 0, z + .3], [x - w * .42 + i * .11, 2.2, z + .14], .03, 0x9cb84a, T); }
  if (acak.peluang(.7)) tenda(k, x, h - 1.0, z + .85, w - .1, 1.5, acak.pilih(W.kain), .26);
}

/**
 * Imarah: apartemen khas Nasr City. Muka bangunan menghadap +z lokal.
 * toko = daftar nama papan di lantai dasar, lantai = jumlah tingkat.
 */
export function imarah(cetak, padat, papan, acak, { x, z, w, d, lantai, putar, toko: daftarToko = [], gaya = acak.pilih([0, 0, 1, 2]), utama = false, belakang = true }) {
  const k = new Kuas(cetak, x, .15, z, putar), cs = Math.cos(putar), sn = Math.sin(putar), dunia = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs, putar];
  const T0 = 3.7, TL = 3.05, h = T0 + (lantai - 1) * TL, bata = gaya === 1, warna = bata ? W.bata : acak.pilih(W.plester), corak = bata ? C.bata : C.plester, krepyak = acak.peluang(.65) ? acak.pilih(W.krepyak) : 0;
  k.kotak(0, -.15, 0, w, h + .15, d, warna, { corak }); padat.kotak(x, z, w / 2, d / 2, putar, -1, h + .15);
  k.kotak(0, T0 - .16, 0, w + .16, .26, d + .16, bata ? W.beton : W.krem, { garis: false, corak: C.beton });
  if (bata) { // rangka beton yang belum diplester
    for (let i = 1; i < lantai; i++) k.kotak(0, T0 + i * TL - .15, 0, w + .06, .28, d + .06, W.beton, { garis: false, corak: C.beton });
    const n = Math.max(2, Math.round(w / 5)); for (let i = 0; i <= n; i++) for (const q of [-1, 1]) k.kotak(-w / 2 + .15 + i * (w - .3) / n, 0, q * (d / 2 - .13), .34, h, .34, W.beton, { garis: false, corak: C.beton });
    for (let i = 0; i <= n; i++) for (const q of [-1, 1]) { const a = -w / 2 + .15 + i * (w - .3) / n; k.kotak(a, h, q * (d / 2 - .2), .32, .9, .32, W.beton, { corak: C.beton }); for (const e of [-1, 1]) k.batang([a + e * .09, h + .8, q * (d / 2 - .2)], [a + e * .12, h + 1.7, q * (d / 2 - .2)], .015, 0x7a4a34, { garis: false, sisi: 3 }); }
  } else { k.kotak(0, h, d / 2 - .1, w, .95, .2, warna, { corak }); k.kotak(0, h, -d / 2 + .1, w, .95, .2, warna, { corak }); for (const q of [-1, 1]) k.kotak(q * (w / 2 - .1), h, 0, .2, .95, d, warna, { corak }); k.kotak(0, h + .95, d / 2 - .1, w + .1, .1, .34, W.krem, T); }
  // tingkat atas: susunan jendela dan balkon berulang seperti apartemen sungguhan
  const kolom = Math.max(3, Math.round(w / 3.6)), lebar = w / kolom, pola = Array.from({ length: kolom }, (_, i) => (kolom % 2 && i === (kolom - 1) / 2 ? 2 : i % 2 === (kolom > 3 ? 1 : 0) ? 1 : 0)), gb = acak.pilih([0, 1]);
  if (gaya === 2) for (let i = 0; i < kolom; i++) if (pola[i] === 1) k.kotak(-w / 2 + (i + .5) * lebar, T0, d / 2 + .04, lebar * .94, h - T0, .1, W.krem, { garis: false, corak: C.plester });
  for (let l = 0; l < lantai - 1; l++) {
    const y = T0 + l * TL;
    for (let i = 0; i < kolom; i++) { const a = -w / 2 + (i + .5) * lebar; if (pola[i] === 1) balkon(k, a, y, d / 2, Math.min(2.9, lebar * .86), gb, acak, bata ? W.beton : W.krem); else jendela(k, a, y + 1.55, d / 2, pola[i] === 2 ? .8 : 1.25, 1.35, 0, acak, pola[i] === 2 ? 0 : krepyak); if (pola[i] === 0 && acak.peluang(.35)) ac(k, a + .95, y + .75, d / 2 + .25); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (acak.peluang(.72)) jendela(k, s * w / 2, y + 1.55, (i - 1) * d * .3, 1.1, 1.3, s * Math.PI / 2, acak, krepyak);
    if (belakang) for (let i = 0; i < kolom; i++) if (acak.peluang(.7)) jendela(k, -w / 2 + (i + .5) * lebar, y + 1.55, -d / 2, 1.1, 1.3, Math.PI, acak, 0);
  }
  for (const s of [-1, 1]) if (acak.peluang(.7)) k.batang([s * (w / 2 - .25), 0, -d / 2 - .1], [s * (w / 2 - .25), h, -d / 2 - .1], .06, W.betonTua, T);
  // lantai dasar: pintu masuk dan toko
  const n = daftarToko.length, pintu = n ? (n === 1 ? w / 2 - 1.5 : 0) : 0, lt = n ? (n === 1 ? w - 3.6 : (w - 3.4) / 2) : 0;
  k.kotak(pintu, 0, d / 2 + .06, 2.3, 3, .14, W.krem, { corak: C.plester }); k.lembar(pintu, 1.32, d / 2 + .15, 1.7, 2.6, acak.pilih(W.pintu)); for (const q of [-1, 1]) k.lembar(pintu + q * .4, 1.5, d / 2 + .16, .55, 1.6, W.kaca, { corak: C.kaca, nyala: .8 }); k.kotak(pintu, -.15, d / 2 + .5, 2.4, .2, .9, W.beton, { garis: false, corak: C.beton }); k.kotak(pintu, 3, d / 2 + .5, 2.6, .12, 1.1, W.beton);
  daftarToko.forEach((t, i) => toko(k, papan, dunia, t, n === 1 ? -w / 2 + lt / 2 + .3 : (i ? 1 : -1) * (lt / 2 + 1.4), d / 2, lt, T0, acak));
  if (!n) for (const q of [-1, 1]) for (let i = 0; i < Math.floor((w / 2 - 1.8) / 2.8); i++) { jendela(k, q * (2.9 + i * 2.8), 1.75, d / 2, 1.1, 1.3, 0, acak, 0); for (let e = 0; e < 5; e++) k.lembar(q * (2.9 + i * 2.8) - .5 + e * .25, 1.8, d / 2 + .16, .035, 1.4, W.besi); }
  atap(k, w, d, h, acak);
}
function ac(k, x, y, z) { k.kotak(x, y, z, .8, .52, .34, W.ac); k.tabung(x - .12, y + .26, z + .18, .19, .02, 0x9a9c9e, { garis: false, rx: Math.PI / 2, sisi: 10 }); }
function atap(k, w, d, h, acak) {
  k.kotak(-w * .22, h, -d * .2, 3.2, 2.5, 3.4, W.plester[3], { corak: C.plester }); k.lembar(-w * .22, h + 1, -d * .2 + 1.71, .9, 2, W.pintu[0]);
  for (let i = 0; i < 2; i++) if (acak.peluang(.8)) { const a = w * (.1 + i * .22), t = acak.pilih(W.tangki); for (const q of [-1, 1]) k.kotak(a + q * .4, h, -d * .25, .08, .7, 1, W.besi, T); k.tabung(a, h + .7, -d * .25, .62, 1.3, t, { sisi: 12 }); k.tabung(a, h + 2, -d * .25, .4, .18, t, { garis: false, sisi: 10, atas: .5 }); }
  const n = 2 + Math.floor(acak() * 4); for (let i = 0; i < n; i++) { const a = -w / 2 + 1 + acak() * (w - 2), b = d * acak.antara(.12, .4); k.batang([a, h, b], [a, h + 1.35, b], .035, W.besi, T); k.bentuk(BENTUK.piring(), a, h + 1.5, b + .12, .55, .55, .55, 0xd9d6cc, { rx: -.75, ry: .5 }); } // parabola
}

// Gedung jauh di luar batas peta: satu kotak dengan pola jendela
export function gedungJauh(cetak, acak, x, z, w, d, h) { new Kuas(cetak, x, 0, z).kotak(0, 0, 0, w, h, d, acak.pilih(W.plester), { garis: false, corak: C.jauh }).kotak(w * .2, h, 0, 3, 2.4, 3, W.beton, T); }

// ---------- kampus dan masjid ----------
export function gedungKampus(cetak, padat, papan, acak, { x, z, w, d, lantai, putar, nama, megah = false }) {
  const k = new Kuas(cetak, x, .1, z, putar), TL = 3.7, h = lantai * TL, cs = Math.cos(putar), sn = Math.sin(putar), batu = 0xe9dcc0; k.kotak(0, -.1, 0, w, h, d, batu, { corak: C.plester }); padat.kotak(x, z, w / 2, d / 2, putar, -1, h + .1);
  k.kotak(0, h - .1, 0, w + .7, .5, d + .7, W.krem); k.kotak(0, 0, 0, w + .2, .6, d + .2, W.batu, { garis: false, corak: C.beton });
  const n = Math.round(w / 3.4), l = w / n; for (let i = 0; i <= n; i++) for (const q of [1, -1]) k.kotak(-w / 2 + i * l, 0, q * (d / 2 + .12), .5, h, .36, W.krem, { garis: q > 0, corak: C.plester });
  for (let t = 0; t < lantai; t++) for (let i = 0; i < n; i++) { const a = -w / 2 + (i + .5) * l; for (const q of [1, -1]) { if (q > 0 && t === 0 && Math.abs(a) < 4) continue; const ry = q > 0 ? 0 : Math.PI, zz = q * (d / 2 + .03); k.bentuk(BENTUK.jendela(1), a, t * TL + 2.05, zz, 1.9, 2.5, .1, W.hijau, { garis: false, ry }); k.bentuk(BENTUK.jendela(1), a, t * TL + 2, zz + q * .03, 1.6, 2.25, .1, W.kaca, { garis: false, ry, corak: C.kaca, nyala: acak.peluang(.6) ? 1 : 0 }); } }
  const m = Math.round(d / 4); for (let t = 0; t < lantai; t++) for (let i = 0; i < m; i++) for (const q of [-1, 1]) k.lembar(q * (w / 2 + .02), t * TL + 1.95, -d / 2 + (i + .5) * d / m, 1.6, 1.9, W.kaca, { ry: q * Math.PI / 2, corak: C.kaca, nyala: acak.peluang(.5) ? 1 : 0 });
  // serambi depan
  const tp = megah ? h + 1.6 : TL + 1.4, wp = megah ? 13 : 8.4; k.bentuk(BENTUK.lengkung(wp, tp, 1.1, megah ? 5.4 : 4, tp - 1.9), 0, 0, d / 2 + 2.3, 1, 1, 1, W.krem, { corak: C.plester }); k.kotak(0, tp - .1, d / 2 + 1.35, wp + .4, .4, 3.1, W.krem); for (const q of [-1, 1]) { k.kotak(q * (wp / 2 - .3), 0, d / 2 + 1.1, .6, tp, 1.9, W.krem, { corak: C.plester }); const a = q * (wp / 2 - (wp - (megah ? 5.4 : 4)) / 4), b = d / 2 + 1.8; padat.kotak(x + a * cs + b * sn, z - a * sn + b * cs, (wp - (megah ? 5.4 : 4)) / 4, 1.3, putar, -1, tp); }
  k.lembar(0, 1.55, d / 2 + .05, 3, 3.1, W.pintu[1], { nyala: .3 }); k.kotak(0, -.1, d / 2 + 2, wp, .16, 3.6, W.batu, { garis: false, corak: C.ubin }); const b = d / 2 + 2.87; papan.tambah(nama, x + b * sn, tp - .75, z + b * cs, putar, megah ? 6 : 4.6, megah ? 1.5 : 1.15);
  if (megah) { k.tabung(0, h + .3, 0, 5.2, 1.8, W.krem, { sisi: 20 }); k.kubah(0, h + 2.1, 0, 5, W.hijau, { sisi: 22 }); bulan(k, 0, h + 7.9, 0, .7); }
}
export function bulan(k, x, y, z, r) { k.batang([x, y - .1, z], [x, y + r * 1.4, z], .05, W.emas, T); for (let i = 0; i < 9; i++) { const a = -2.1 + i * .525 + Math.PI * 1.5, t = .35 + .65 * Math.sin((i + .5) / 9 * Math.PI); k.bentuk(BENTUK.kotak(), x + Math.cos(a) * r * .7, y + r * 2 + Math.sin(a) * r * .7, z, r * .36, r * .34 * t, r * .2, W.emas, { garis: false, rz: a + Math.PI / 2 }); } }

export function masjid(cetak, padat, papan, x, z, w, d) {
  const k = new Kuas(cetak, x, .1, z), h = 7.5; k.kotak(0, -.1, 0, w, h, d, 0xf0e6d0, { corak: C.plester }); padat.kotak(x, z, w / 2, d / 2, 0, -1, h); k.kotak(0, h - .1, 0, w + .5, .45, d + .5, W.krem); k.kotak(0, 0, 0, w + .2, .8, d + .2, W.batu, { garis: false, corak: C.beton });
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const a = -w / 2 + (i + .5) * w / 5; if (q > 0 && i === 2) continue; const ry = q > 0 ? 0 : Math.PI; k.bentuk(BENTUK.jendela(1), a, 3.6, q * d / 2, 1.7, 4, .16, W.krem, { garis: false, ry }); k.bentuk(BENTUK.jendela(1), a, 3.5, q * (d / 2 + .06), 1.2, 3.4, .1, W.hijau, { garis: false, ry, nyala: .8 }); }
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) k.bentuk(BENTUK.jendela(1), q * w / 2, 3.5, (i - 1) * d * .3, 1.2, 3.4, .16, W.hijau, { garis: false, ry: q * Math.PI / 2, nyala: .8 });
  k.bentuk(BENTUK.lengkung(5.4, h + 1.2, 1.4, 2.8, 5), 0, 0, d / 2 + .6, 1, 1, 1, W.krem, { corak: C.plester }); k.bentuk(BENTUK.jendela(1), 0, 2.2, d / 2 + .02, 2.6, 4.2, .1, W.pintu[0], { garis: false, nyala: .3 }); papan.tambah('masjid', x, 6.7, z + d / 2 + 1.32, 0, 4, 1); for (const q of [-1, 1]) padat.kotak(x + q * 2.05, z + d / 2 + .6, .65, .7, 0, -1, h + 1);
  k.tabung(0, h + .3, -1, 4.5, 1.7, W.krem, { sisi: 20 }); k.kubah(0, h + 2, -1, 4.3, W.hijau, { sisi: 22 }); bulan(k, 0, h + 7, -1, .6);
  const mx = -w / 2 - 1.9, mz = d / 2 - 1.6, m = new Kuas(cetak, x + mx, .1, z + mz); m.kotak(0, -.1, 0, 3, 9, 3, 0xf0e6d0, { corak: C.plester }); m.kotak(0, 8.8, 0, 3.6, .5, 3.6, W.krem); m.tabung(0, 9.3, 0, 1.15, 8, 0xf0e6d0, { sisi: 12, corak: C.plester }); m.tabung(0, 17, 0, 1.9, .5, W.krem, { sisi: 12 }); m.tabung(0, 17.5, 0, 1.75, .8, W.krem, { sisi: 12 }); m.tabung(0, 17.8, 0, .85, 4.2, 0xf0e6d0, { sisi: 10 }); m.kubah(0, 22, 0, 1.05, W.hijau, { tinggi: 1.6 }); bulan(m, 0, 24, 0, .4); padat.kotak(x + mx, z + mz, 1.5, 1.5, 0, -1, 9);
}

// ---------- pohon dan perabot jalan ----------
export function pohon(cetak, padat, acak, x, z, t = 5) {
  const k = new Kuas(cetak, x, .1, z, acak() * 6), a0 = acak() * 6, tinggi = t * .54; k.tabung(0, -.2, 0, t * .034, t * .22 + .2, W.batang, { sisi: 8, atas: .72 }); k.tabung(0, t * .22, 0, t * .0245, t * .46, W.batang, { sisi: 8, atas: .7, garis: false });
  const gumpal = [[0, .7, 0, .22]]; for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * TAU; gumpal.push([Math.cos(a) * t * .19, .645 + acak.antara(0, .06), Math.sin(a) * t * .19, acak.antara(.155, .19)]); } for (let i = 0; i < 3; i++) { const a = a0 + .7 + i / 3 * TAU; gumpal.push([Math.cos(a) * t * .1, .84 + acak.antara(0, .05), Math.sin(a) * t * .1, acak.antara(.13, .16)]); }
  for (const [i, [gx, gy, gz, r]] of gumpal.entries()) { const y = t * gy, R = t * r; k.batang([.07, tinggi, .03], [gx * .7, y - R * .4, gz * .7], t * .012, W.batang, T); k.bola(gx, y, gz, R, i > 5 ? W.daun[2] : i ? acak.pilih(W.daun) : W.daunGelap[0], { sisi: 9, corak: C.daun, gepeng: .82 }); rumpun(k, acak, gx, y, gz, R, .82, i > 5 ? 9 : i ? 8 : 3, i > 5); } padat.bulat(x, z, .24, -1, t * .5);
}
// daun-daun kecil di permukaan tajuk: atas terkena cahaya, bawah teduh
function rumpun(k, acak, x, y, z, R, gepeng, n, atas) { for (let i = 0; i < n; i++) { const a = acak() * TAU, h = atas ? acak.antara(.1, .95) : acak.antara(-.55, .7), c = Math.sqrt(1 - h * h), d = [Math.cos(a) * c, h, Math.sin(a) * c], b = R * acak.antara(.26, .36); k.bentuk(BENTUK.rumpun(), x + d[0] * R * .97, y + d[1] * R * .97 * gepeng, z + d[2] * R * .97, b, b, b, acak.pilih(h > .3 ? W.daunTerang : h > -.1 ? W.daun : W.daunGelap), { garis: false, kecil: true, rx: Math.atan2(Math.hypot(d[0], d[2]), d[1]), ry: Math.atan2(d[0], d[2]), urut: 1 }); } }
export function palem(cetak, padat, acak, x, z, t = 7) {
  const k = new Kuas(cetak, x, .1, z, acak() * 6); let a = [0, -.3, 0]; const miring = acak.antara(.05, .5); for (let i = 1; i <= 4; i++) { const b = [miring * (i / 4) ** 2, t * i / 4, 0]; k.batang(a, b, .24 - i * .02, i % 2 ? 0x8f6d4c : 0x7d5d40, { sisi: 7 }); a = b; }
  for (let i = 0; i < 11; i++) { const s = i / 11 * TAU + acak() * .2, r = acak.antara(1.9, 2.5), c = Math.cos(s), q = Math.sin(s); let p = a; for (let j = 1; j <= 3; j++) { const u = j / 3, b = [a[0] + c * r * u, a[1] + .75 * Math.sin(u * 2.4) - u * u * (i % 2 ? 1.5 : .9), q * r * u], pj = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]); k.bentuk(BENTUK.bola(5), (p[0] + b[0]) / 2, (p[1] + b[1]) / 2, (p[2] + b[2]) / 2, pj * .6, .05, .27 - .06 * j, acak.pilih(W.daun), { garis: false, kecil: false, ry: -s, rz: Math.atan2(b[1] - p[1], Math.hypot(b[0] - p[0], b[2] - p[2])), corak: C.daun }); p = b; } } padat.bulat(x, z, .26, -1, t);
}
export function semak(cetak, acak, x, z, r = .5) { const k = new Kuas(cetak, x, .1, z); for (let i = 0; i < 3; i++) { const q = [acak.antara(-.4, .4), r * .42, acak.antara(-.4, .4)], R = r * acak.antara(.7, 1); k.bola(...q, R, acak.pilih(W.daun), { sisi: 8, corak: C.daun, gepeng: .85 }); rumpun(k, acak, ...q, R, .85, 6, true); } }
export function lampuJalan(cetak, padat, x, z, putar, cahaya) { const k = new Kuas(cetak, x, .1, z, putar); k.tabung(0, 0, 0, .15, .5, W.betonTua, { sisi: 8 }); k.batang([0, .4, 0], [0, 6.4, 0], .065, 0x6d7378); k.batang([0, 6.4, 0], [0, 6.7, 1.5], .05, 0x6d7378, T); k.kotak(0, 6.58, 1.75, .3, .12, .7, 0xf6e7b8, { nyala: 1.6 }); padat.bulat(x, z, .16, -1, 6); cahaya.push([x + Math.sin(putar) * 1.7, z + Math.cos(putar) * 1.7, 5.4]); }
export function bangku(cetak, padat, x, z, putar) { const k = new Kuas(cetak, x, .1, z, putar); for (const q of [-.7, .7]) k.kotak(q, 0, 0, .1, .42, .45, W.besi, T); for (let i = 0; i < 3; i++) k.kotak(0, .42, -.16 + i * .16, 1.8, .05, .13, W.kayu, { garis: i === 2 }); for (let i = 0; i < 2; i++) k.kotak(0, .62 + i * .2, -.27 - i * .03, 1.8, .13, .05, W.kayu, { garis: i === 1 }); padat.kotak(x - Math.sin(putar) * .12, z - Math.cos(putar) * .12, .92, .2, putar, -1, .55); }
export function meja(cetak, padat, acak, x, z) { const k = new Kuas(cetak, x, .15, z, acak() * 3); k.tabung(0, 0, 0, .06, .72, W.besi, T); k.tabung(0, .72, 0, .42, .05, 0xf4ead4, { sisi: 12 }); k.tabung(.1, .77, .08, .05, .12, 0xb5651d, { garis: false, sisi: 6 }); for (const a of [0, 2.1, 4.2]) { const c = Math.cos(a) * .85, s = Math.sin(a) * .85; k.kotak(c, 0, s, .4, .44, .4, 0xb3362c); k.kotak(c * 1.2, .44, s * 1.2, Math.abs(s) > .4 ? .4 : .06, .42, Math.abs(s) > .4 ? .06 : .4, 0xb3362c, T); } padat.bulat(x, z, .45, -1, .8); }
export function halte(cetak, padat, papan, x, z) { const k = new Kuas(cetak, x, .15, z, Math.PI); for (const q of [-2, 2]) k.batang([q, 0, -.7], [q, 2.6, -.7], .05, W.besi); k.kotak(0, 2.6, -.1, 4.8, .12, 1.7, 0x1f5f8a); k.lembar(0, 1.3, -.72, 3.9, 1.6, 0x9fc4d6, { corak: C.kaca }); k.lembar(0, 1.3, -.74, 3.9, 1.6, 0x9fc4d6, { ry: Math.PI, corak: C.kaca }); k.kotak(0, .42, -.4, 3.4, .07, .42, W.kayu); for (const q of [-1.4, 1.4]) k.kotak(q, 0, -.4, .08, .42, .36, W.besi, T); papan.tambah('halte', x, 2.95, z - .75, Math.PI, 2.6, .65); k.kotak(0, 2.72, .72, 2.7, .7, .05, W.besi, T); padat.kotak(x, z + .72, 2.05, .08, 0, -1, 2.4); padat.kotak(x, z + .4, 1.75, .2, 0, -1, .64); }
export function tandaHentian(cetak, padat, papan, x, z) { const k = new Kuas(cetak, x, .15, z); k.batang([0, 0, 0], [0, 2.75, 0], .045, W.besi); k.kotak(0, 2.05, 0, .07, .42, 1.42, W.besi, T); for (const q of [-1, 1]) papan.tambah('halte', x + q * .042, 2.41, z, q * Math.PI / 2, 1.36, .36); padat.bulat(x, z, .07, -1, 2.8); }
export function tongSampah(cetak, padat, acak, x, z) { const k = new Kuas(cetak, x, .15, z, acak() * 6); k.tabung(0, 0, 0, .34, .85, acak.pilih([0x2f6b4a, 0x4a6a86]), { sisi: 10, atas: 1.12 }); padat.bulat(x, z, .36, -1, .9); }
export function pembatas(cetak, padat, papan, x, z, putar, w) { const k = new Kuas(cetak, x, 0, z, putar), n = Math.round(w / 2.1); for (let i = 0; i < n; i++) { const a = -w / 2 + (i + .5) * w / n; k.kotak(a, 0, 0, w / n - .12, .55, .55, i % 2 ? 0xe9e4d6 : 0xc8442e); k.kotak(a, .55, 0, w / n - .2, .4, .3, i % 2 ? 0xe9e4d6 : 0xc8442e, T); } for (const q of [-1, 1]) k.batang([q * 2.6, .5, 0], [q * 2.6, 3.2, 0], .07, W.besi); k.kotak(0, 2, -.04, 5.6, 1.4, .06, W.besi); papan.tambah('tutup', x + Math.sin(putar) * .01, 2.7, z + Math.cos(putar) * .01, putar, 5.4, 1.3); padat.kotak(x, z, w / 2, .4, putar, -1, 3); }
export function pagar(cetak, padat, a, b, warna = W.hijau) { const p = Math.hypot(b[0] - a[0], b[1] - a[1]), putar = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = Math.max(1, Math.round(p / 3.2)), k = new Kuas(cetak((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), (a[0] + b[0]) / 2, .1, (a[1] + b[1]) / 2, putar); k.kotak(0, -.1, 0, p, .9, .28, W.batu, { corak: C.beton }); for (let i = 0; i <= n; i++) { const x = -p / 2 + i * p / n; k.kotak(x, 0, 0, .42, 2.3, .42, W.krem, { corak: C.plester }); if (i < n) { for (let j = 1; j < 11; j++) k.bentuk(BENTUK.tabung(3, 1), x + j * p / n / 11, 1.45, 0, .025, 1.3, .025, warna, T); for (const y of [1, 1.95]) k.kotak(x + p / n / 2, y, 0, p / n - .4, .05, .05, warna, T); } } padat.kotak((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, p / 2, .2, putar, -1, 2.4); }
// Papan besar di atas jalan utama, menandai batas wilayah yang sudah dibuka
export function gerbangJalan(cetak, padat, papan, x, putar) { const k = new Kuas(cetak, x, 0, 0, putar); for (const q of [-12, 12]) { k.kotak(q, 0, 0, .5, 7.6, .5, W.besi); padat.kotak(x, q, .3, .3, 0, -1, 7); } k.kotak(0, 6.9, 0, 24.5, .35, .35, W.besi); k.kotak(0, 5.1, 0, 7.4, 1.9, .12, W.besi); papan.tambah('tutup', x + Math.sin(putar) * .08, 6.05, 0, putar, 7.1, 1.75); }
// Papan pengumuman kecil yang bisa dibaca
export function papanBaca(cetak, padat, x, z, putar) { const k = new Kuas(cetak, x, .15, z, putar); for (const q of [-.55, .55]) k.kotak(q, 0, 0, .09, 1.75, .09, W.kayuTua); k.kotak(0, .85, 0, 1.3, .95, .08, W.kayuTua); k.lembar(0, 1.32, .046, 1.14, .8, 0xf4ead4); k.lembar(0, 1.32, -.046, 1.14, .8, 0xd8c8a4, { ry: Math.PI }); for (const [a, b, w, h, c] of [[-.28, 1.42, .42, .5, 0xffffff], [.27, 1.5, .4, .34, 0xf6d77a], [.25, 1.12, .44, .26, 0xbfe0d6], [-.28, 1.06, .34, .14, 0xe9a08c]]) k.lembar(a, b, .052, w, h, c); padat.kotak(x, z, .62, .08, putar, -1, 1.9); }
