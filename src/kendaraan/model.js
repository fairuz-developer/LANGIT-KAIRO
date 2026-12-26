// Bentuk kendaraan. Bagian depan menghadap +z.
import { CORAK as C } from '../inti/bahan.js';
import { BENTUK, Kuas } from '../inti/cetak.js';

const T = { garis: false }, KACA = 0x2c4256, KARET = 0x26252a, VELG = 0xb9bcc0;
export const WARNA = { sedan: [0xb23a34, 0xc9ccd0, 0x2f4a6b, 0xd8c79a], mikrobus: [0x2f7fb0, 0xc2552f, 0x3f8f5a], taksi: [0xf2f1ec], tuktuk: [0xd9412f, 0x2f6fb0] };
export const UKURAN = { sedan: [.88, 2.15, 1.45], taksi: [.88, 2.15, 1.5], mikrobus: [.98, 2.5, 2.15], tuktuk: [.65, 1.35, 1.7] };

function roda(k, x, z, r = .32) { k.tabung(x - Math.sign(x) * .1, r, z, r, .2, KARET, { garis: false, rz: -Math.sign(x) * Math.PI / 2, sisi: 14 }); k.tabung(x + Math.sign(x) * .05, r, z, r * .58, .06, VELG, { garis: false, rz: -Math.sign(x) * Math.PI / 2, sisi: 10 }); }
const lampu = (k, y, z, w, belakang) => { for (const q of [-1, 1]) { k.kotak(q * w, y, z, .28, .16, .06, 0xfff3cf, { garis: false, nyala: 1.8 }); k.kotak(q * w, y, belakang, .26, .16, .06, 0xc4281e, { garis: false, nyala: 1 }); } };

function sedan(k, w, taksi) {
  k.bentuk(BENTUK.bulat(1.72, .56, 4.2, .16), 0, .56, 0, 1, 1, 1, w); k.bentuk(BENTUK.trapesium(1.5, 2.45, 1.24, 1.5, .56), 0, .84, -.15, 1, 1, 1, w); k.bentuk(BENTUK.trapesium(1.53, 2.2, 1.29, 1.35, .42), 0, .9, -.15, 1, 1, 1, KACA, { garis: false, corak: C.kaca }); k.bentuk(BENTUK.trapesium(1.36, 2.5, 1.12, 1.55, .43), 0, .9, -.15, 1, 1, 1, KACA, { garis: false, corak: C.kaca });
  k.kotak(0, .3, 2.1, 1.6, .2, .12, KARET, T); k.kotak(0, .3, -2.1, 1.6, .2, .12, KARET, T); lampu(k, .56, 2.09, .62, -2.09); for (const x of [-.82, .82]) for (const z of [-1.3, 1.32]) roda(k, x, z);
  if (taksi) { k.kotak(0, 1.4, -.1, .55, .16, .24, 0xf2b93a, { nyala: 1.2 }); for (const q of [-1, 1]) for (let i = 0; i < 14; i++) k.kotak(q * .865, .62 + (i % 2) * .09, -1.75 + i * .27, .012, .09, .27, 0x23232a, T); }
}
function mikrobus(k, w) {
  const p = 0xf1efe8; k.bentuk(BENTUK.bulat(1.9, 1.5, 4.9, .2), 0, 1.12, 0, 1, 1, 1, p); k.kotak(0, .74, 0, 1.93, .26, 4.6, w, T); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) k.lembar(q * .957, 1.45, -1.75 + i * 1.12, .98, .5, KACA, { ry: q * Math.PI / 2, corak: C.kaca, nyala: .25 });
  k.lembar(0, 1.45, 2.462, 1.6, .56, KACA, { corak: C.kaca }); k.lembar(0, 1.45, -2.462, 1.5, .5, KACA, { ry: Math.PI, corak: C.kaca }); k.kotak(0, .34, 2.4, 1.8, .24, .16, KARET, T); k.kotak(0, .34, -2.4, 1.8, .24, .16, KARET, T); lampu(k, .72, 2.46, .68, -2.46);
  k.kotak(0, 1.88, -.4, 1.5, .06, 2.8, KARET, T); for (let i = 0; i < 4; i++) k.kotak(-.4 + (i % 2) * .75, 1.94, -1.2 + Math.floor(i / 2) * 1.1, .62, .34, .8, [0x8a5a3a, 0x3f6b8a, 0xb3862f, 0x6b4a6a][i]); for (const x of [-.9, .9]) for (const z of [-1.55, 1.6]) roda(k, x, z, .35);
}
function tuktuk(k, w) {
  k.bentuk(BENTUK.bulat(1.2, .6, 1.7, .14), 0, .62, -.35, 1, 1, 1, w); k.bentuk(BENTUK.bulat(.7, .75, .7, .16), 0, .7, .85, 1, 1, 1, w); k.bentuk(BENTUK.bulat(1.28, .16, 2.1, .06), 0, 1.72, -.15, 1, 1, 1, 0x23232a); for (const q of [-1, 1]) { k.batang([q * .56, .8, -1.1], [q * .56, 1.7, -1.1], .03, KARET, T); k.batang([q * .52, .8, .55], [q * .5, 1.7, .7], .03, KARET, T); }
  k.kotak(0, .86, -.75, 1, .5, .18, 0x7a2f2a, T); k.kotak(0, .82, -.45, 1, .14, .6, 0x7a2f2a, T); k.batang([-.4, 1.08, .75], [.4, 1.08, .75], .03, KARET, T); k.kotak(0, .82, 1.2, .24, .2, .06, 0xfff3cf, { garis: false, nyala: 1.8 }); roda(k, .58, -.75, .27); roda(k, -.58, -.75, .27); k.tabung(-.06, .27, 1, .27, .12, KARET, { garis: false, rz: -Math.PI / 2, sisi: 14 });
}
export function gambarKendaraan(cetak, x, z, putar, jenis, warna = 0) { const k = new Kuas(cetak, x, .02, z, putar), w = WARNA[jenis][warna % WARNA[jenis].length]; jenis === 'mikrobus' ? mikrobus(k, w) : jenis === 'tuktuk' ? tuktuk(k, w) : sedan(k, w, jenis === 'taksi'); }
export function parkir(cetak, padat, x, z, putar, jenis, warna) { gambarKendaraan(cetak, x, z, putar, jenis, warna); const [a, b, h] = UKURAN[jenis]; padat.kotak(x, z, a, b, putar, -1, h); }
