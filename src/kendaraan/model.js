// Bentuk kendaraan. Bagian depan menghadap +z.
import { CORAK as C } from '../inti/bahan.js';
import { BENTUK, Kuas } from '../inti/cetak.js';

const T = { garis: false }, KACA = 0x2b3b4a, KARET = 0x232228, VELG = 0xa9acb2, KROM = 0xb9bcc2, PLAT = 0xe9e7e0;
export const WARNA = { sedan: [0x9a3a37, 0xbfc3c8, 0x33475f, 0xc4b48d], mikrobus: [0x3b6d8c, 0xa8553a, 0x4b7a62], taksi: [0xeceae4], tuktuk: [0xb5432f, 0x355f8c] };
export const UKURAN = { sedan: [.88, 2.15, 1.45], taksi: [.88, 2.15, 1.5], mikrobus: [.98, 2.5, 2.15], tuktuk: [.65, 1.35, 1.7] };

function roda(k, x, z, r = .31) { // lubang roda gelap, ban, velg, dan jari-jari
  const s = Math.sign(x), rz = -s * Math.PI / 2, t = (dx, jari, tebal, w, sisi = 16) => k.bentuk(BENTUK.tabung(sisi, 1), x + s * dx, r, z, jari, tebal, jari, w, { garis: false, rz });
  t(-.055, r * 1.2, .13, 0x17161b); t(-.03, r, .17, KARET); t(.045, r * .66, .035, VELG); t(.064, r * .56, .012, 0x4a4c54); t(.071, r * .2, .02, KROM, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.bentuk(BENTUK.kotak(), x + s * .07, r + Math.cos(a) * r * .34, z + Math.sin(a) * r * .34, .014, r * .5, r * .16, VELG, { garis: false, rx: a }); }
}
const bulat = (k, x, y, z, r, w, nyala, arah = 1) => { k.bentuk(BENTUK.tabung(12, 1), x, y, z, r * 1.22, .03, r * 1.22, KROM, { garis: false, rx: Math.PI / 2 }); k.bentuk(BENTUK.tabung(12, .9), x, y, z + arah * .018, r, .03, r, w, { garis: false, nyala, rx: Math.PI / 2 }); };
const gores = (k, x, y, z, h, d = .012) => k.kotak(x, y, z, .008, h, d, 0x2a2730, T);
const plat = (k, y, z, arah) => { k.lembar(0, y, z, .42, .16, PLAT, { ry: arah > 0 ? 0 : Math.PI }); k.lembar(0, y + .055, z + arah * .004, .42, .045, 0x3f6f9c, { ry: arah > 0 ? 0 : Math.PI }); };

function sedan(k, w, taksi) {
  k.bentuk(BENTUK.lorong('sedan', [[-2.12, .4, .3, 1.42], [-2.08, .34, .46, 1.6], [-1.95, .3, .56, 1.68], [-1.2, .24, .66, 1.75], [0, .22, .68, 1.77], [.8, .23, .66, 1.76], [1.5, .26, .57, 1.72], [1.98, .3, .47, 1.65], [2.1, .34, .39, 1.56], [2.13, .4, .27, 1.4]]), 0, 0, 0, 1, 1, 1, w);
  k.bentuk(BENTUK.tumpuk('kacaSedan', [[.84, 1.56, 2.5, -.27], [.92, 1.52, 2.36, -.27], [1.33, 1.24, 1.46, -.34]]), 0, 0, 0, 1, 1, 1, KACA, { garis: false, corak: C.kaca }); k.bentuk(BENTUK.tumpuk('atapSedan', [[1.32, 1.265, 1.52, -.34], [1.355, 1.255, 1.5, -.34], [1.4, 1.12, 1.3, -.34], [1.412, .7, .8, -.34]]), 0, 0, 0, 1, 1, 1, w);
  for (const q of [-1, 1]) {
    const tiang = (x0, z0, x1, z1, r) => k.batang([q * x0, .86, z0], [q * x1, 1.35, z1], r, w, { garis: false, sisi: 6 }); tiang(.65, .755, .515, .262, .026); tiang(.65, -1.29, .515, -.942, .034); tiang(.765, -.36, .612, -.36, .022);
    for (const z of [.72, -.38, -1.16]) gores(k, q * .884, .34, z, .5); for (const z of [-.2, -1.0]) k.kotak(q * .892, .74, z, .018, .025, .14, KROM, T); k.kotak(q * .888, .5, -.2, .014, .035, 3.1, taksi ? 0x2a2730 : KROM, T); k.kotak(q * .9, .9, .62, .16, .1, .08, w, T); k.kotak(q * .9, .91, .577, .13, .08, .01, KACA, T);
    bulat(k, q * .58, .6, 2.115, .095, 0xfff3cf, 1.8); k.kotak(q * .75, .55, 2.06, .1, .1, .08, 0xd98a3a, { garis: false, nyala: .5 }); k.kotak(q * .6, .53, -2.105, .34, .15, .04, 0xa82a24, { garis: false, nyala: 1 }); k.kotak(q * .4, .53, -2.112, .06, .15, .04, 0xe6dccb, T);
  }
  k.kotak(0, .54, 2.115, .86, .13, .03, 0x26252c, T); for (let i = 0; i < 3; i++) k.kotak(0, .565 + i * .035, 2.132, .84, .01, .01, KROM, T); k.kotak(0, .34, 2.14, 1.64, .11, .09, KROM); k.kotak(0, .34, -2.14, 1.64, .11, .09, KROM); plat(k, .42, 2.2, 1); plat(k, .5, -2.135, -1); k.kotak(0, .885, 1.14, 1.2, .012, .02, 0x2a2730, T);
  for (const x of [-.83, .83]) for (const z of [-1.28, 1.34]) roda(k, x, z);
  if (taksi) { k.bentuk(BENTUK.tumpuk('taksi', [[1.405, .5, .24, -.2], [1.53, .44, .18, -.2], [1.545, .3, .1, -.2]]), 0, 0, 0, 1, 1, 1, 0xe3b04a, { nyala: 1.2 }); for (const q of [-1, 1]) for (let i = 0; i < 26; i++) k.kotak(q * .889, .6 + (i % 2) * .055, -1.72 + i * .132, .008, .055, .132, 0x26252c, T); }
}
function mikrobus(k, w) {
  const p = 0xe8e6e0; k.bentuk(BENTUK.lorong('mikro', [[-2.46, .5, 1.3, 1.6], [-2.42, .36, 1.6, 1.82], [-2.2, .32, 1.68, 1.9], [0, .3, 1.72, 1.92], [1.5, .3, 1.72, 1.92], [1.95, .3, 1.66, 1.9], [2.3, .32, 1.3, 1.86], [2.44, .36, .8, 1.78], [2.47, .42, .6, 1.6]]), 0, 0, 0, 1, 1, 1, p);
  for (const q of [-1, 1]) { k.kotak(q * .957, .72, -.12, .016, .2, 4.3, w, T); k.kotak(q * .959, .95, -.12, .016, .035, 4.3, w, T); for (let i = 0; i < 4; i++) { k.lembar(q * .962, 1.46, -1.86 + i * .98, .86, .5, 0x2a2a30, { ry: q * Math.PI / 2 }); k.lembar(q * .967, 1.46, -1.86 + i * .98, .8, .44, KACA, { ry: q * Math.PI / 2, corak: C.kaca, nyala: .25 }); }
    gores(k, q * .965, .4, .62, 1.44); gores(k, q * .965, .4, 1.62, 1.3); k.kotak(q * .97, 1.05, .74, .02, .03, .14, KROM, T); k.kotak(q * 1.03, 1.28, 1.86, .16, .24, .07, KARET, T); bulat(k, q * .66, .74, 2.47, .12, 0xfff3cf, 1.8); k.kotak(q * .82, .7, -2.44, .13, .32, .04, 0xa82a24, { garis: false, nyala: 1 }); }
  k.bentuk(BENTUK.lembar(), 0, 1.52, 2.3, 1.62, .66, 1, 0x2a2a30, { garis: false, rx: -.43 }); k.bentuk(BENTUK.lembar(), 0, 1.52, 2.306, 1.54, .58, 1, KACA, { garis: false, rx: -.43, corak: C.kaca }); k.lembar(0, 1.5, -2.468, 1.4, .5, KACA, { ry: Math.PI, corak: C.kaca }); k.kotak(0, .62, 2.465, .9, .2, .025, 0x26252c, T); for (let i = 0; i < 4; i++) k.kotak(0, .645 + i * .045, 2.48, .88, .01, .01, KROM, T);
  k.kotak(0, .34, 2.44, 1.8, .16, .14, 0x3a3a42); k.kotak(0, .34, -2.44, 1.8, .16, .14, 0x3a3a42); plat(k, .46, 2.52, 1); plat(k, .9, -2.475, -1); for (const q of [-.7, .7]) k.batang([q, 2.1, -1.9], [q, 2.1, 1], .022, KARET, T); for (let i = 0; i < 5; i++) k.batang([-.7, 2.1, -1.9 + i * .72], [.7, 2.1, -1.9 + i * .72], .018, KARET, T);
  for (let i = 0; i < 4; i++) k.bentuk(BENTUK.bulat(.6, .3, .8, .06), -.36 + (i % 2) * .72, 2.27, -1.35 + Math.floor(i / 2) * 1, 1, 1, 1, [0x74523c, 0x47606f, 0x94753f, 0x5d4a60][i]); for (const x of [-.91, .91]) for (const z of [-1.5, 1.62]) roda(k, x, z, .34);
}
function tuktuk(k, w) {
  k.bentuk(BENTUK.lorong('tuktuk', [[-1.22, .4, .4, .95], [-1.16, .3, .62, 1.12], [-.9, .26, .7, 1.2], [-.1, .24, .56, 1.2], [.3, .22, .36, 1.1], [.8, .26, .62, .74], [1.12, .36, .62, .5], [1.2, .44, .46, .36]]), 0, 0, 0, 1, 1, 1, w); k.bentuk(BENTUK.tumpuk('atapTuk', [[1.62, 1.26, 2.1, -.15], [1.7, 1.28, 2.12, -.15], [1.77, 1.1, 1.9, -.15], [1.785, .6, 1.2, -.15]]), 0, 0, 0, 1, 1, 1, 0x26252c);
  for (const q of [-1, 1]) { k.batang([q * .56, .85, -1.08], [q * .57, 1.66, -1.08], .026, KARET, T); k.batang([q * .36, .9, .82], [q * .52, 1.66, .66], .026, KARET, T); k.batang([q * .56, .88, -.3], [q * .57, 1.66, -.3], .02, KARET, T); k.kotak(q * .606, .52, -.62, .012, .05, .9, 0xe3b04a, T); k.kotak(q * .48, .55, -1.19, .1, .13, .05, 0xa82a24, { garis: false, nyala: 1 }); }
  k.kotak(0, .8, -.72, 1, .14, .55, 0x5e2b2a, T); k.kotak(0, .92, -1, 1, .46, .13, 0x5e2b2a, T); k.kotak(0, .72, .12, .44, .12, .4, 0x33313a, T); k.batang([-.36, 1.06, .72], [.36, 1.06, .72], .022, KARET, T); k.batang([0, .8, .9], [0, 1.06, .72], .03, KARET, T); k.bentuk(BENTUK.lembar(), 0, 1.36, .75, .92, .5, 1, 0x9fb4bf, { garis: false, rx: -.24, corak: C.kaca });
  bulat(k, 0, .84, 1.19, .1, 0xfff3cf, 1.8); roda(k, .58, -.75, .26); roda(k, -.58, -.75, .26); k.bentuk(BENTUK.tabung(16, 1), 0, .26, 1.02, .26, .12, .26, KARET, { garis: false, rz: Math.PI / 2 }); for (const q of [-1, 1]) k.bentuk(BENTUK.tabung(12, 1), q * .063, .26, 1.02, .16, .01, .16, VELG, { garis: false, rz: Math.PI / 2 });
}
export function gambarKendaraan(cetak, x, z, putar, jenis, warna = 0) { const k = new Kuas(cetak, x, .02, z, putar), w = WARNA[jenis][warna % WARNA[jenis].length]; jenis === 'mikrobus' ? mikrobus(k, w) : jenis === 'tuktuk' ? tuktuk(k, w) : sedan(k, w, jenis === 'taksi'); }
export function parkir(cetak, padat, x, z, putar, jenis, warna) { gambarKendaraan(cetak, x, z, putar, jenis, warna); const [a, b, h] = UKURAN[jenis]; padat.kotak(x, z, a, b, putar, -1, h); }
