// Resep bangunan: rumah, toko, lapak, gerbang, menara, pohon. Semua bentuk buatan sendiri.
import { BENTUK, Kuas } from '../inti/cetak.js';
import { TAU } from '../inti/mat.js';

export const W = {
  dinding: [0xffe9c2, 0xffd394, 0xf9b288, 0xfff4dc, 0xf39a86, 0xffdf9f, 0xf6c3b4, 0xd3e6d2, 0xc2dcea],
  krem: 0xfff0cf, batu: 0xf0cd95, batuTua: 0xd9a66c, bata: 0xe0654a, kayu: 0x9a5a35, kayuTua: 0x6e3b2a, kaca: 0x3f5f8c, emas: 0xffc23d,
  toska: 0x1fa8a0, toskaTua: 0x147c80, pintu: [0x1fa8a0, 0x2b7bb9, 0x9a5a35, 0x3d9a5f, 0xc84f4a],
  kain: [[0xe8504a, 0xfff0d2], [0x1fa8a0, 0xfff0d2], [0xf5a623, 0xfff0d2], [0x4a6fd0, 0xfff0d2], [0x8d56b8, 0xffe3a8]],
  barang: [0xe8504a, 0xf5a623, 0x57b560, 0x4a6fd0, 0xd65a9a, 0xffd34d, 0x1fa8a0, 0xf27d42],
  daun: 0x4fae58, daunTua: 0x2f8a52, tanah: 0xb9683f, tinta: 0x35208a, tintaTerang: 0x9a78ff,
};
const TANPA = { garis: false };

function jendela(k, x, y, z, w, h, warnaBingkai, nyala, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  k.bentuk(BENTUK.jendela(1), x, y, z, w + .34, h + .34, .16, warnaBingkai, { garis: false, ry });
  k.bentuk(BENTUK.jendela(1), x + s * .06, y - .02, z + c * .06, w, h, .16, W.kaca, { garis: false, ry, nyala });
  k.kotak(x + s * .1, y - h / 2 - .24, z + c * .1, ry ? .34 : w + .5, .14, ry ? w + .5 : .34, warnaBingkai, TANPA);
}

// Balkon kayu berukir (masyrabiyah), ciri khas Kairo lama
function masyrabiyah(k, x, y, z, w, h, nyala) {
  k.kotak(x, y, z + .45, w, h, .95, W.kayu); k.kotak(x, y - .16, z + .45, w + .22, .18, 1.1, W.kayuTua, TANPA); k.kotak(x, y + h, z + .48, w + .34, .2, 1.24, W.kayuTua);
  k.bentuk(BENTUK.limas(4), x, y - .5, z + .32, w * .5, .7, .55, W.kayuTua, { rx: Math.PI, ry: Math.PI / 4, garis: false });
  const n = Math.max(2, Math.round(w / .75)); for (let i = 0; i < n; i++) k.kotak(x - w / 2 + (i + .5) * w / n, y + h * .36, z + .89, w / n - .16, h * .5, .1, W.kaca, { garis: false, nyala });
  for (let i = 0; i < 3; i++) k.kotak(x, y + h * (.36 + i * .25) - .03, z + .97, w - .08, .07, .06, W.kayuTua, TANPA);
}

export function tenda(k, x, y, z, w, d, kain, miring = .32) { // kain bergaris di atas lapak atau toko
  const n = Math.max(4, Math.round(w / .55)); k.kotak(x, y - .03, z, w, .1, d, kain[0], { rx: miring });
  for (let i = 0; i < n; i++) k.kotak(x - w / 2 + (i + .5) * w / n, y - .01, z, w / n * .98, .13, d + .04, kain[i % 2], { garis: false, rx: miring });
}

function toko(k, x, z, w, acak) {
  k.kotak(x, 0, z + .02, w, 2.7, .1, W.kayuTua, TANPA); k.kotak(x, .1, z + .06, w - .3, 2.4, .08, 0x5a3550, { garis: false, nyala: .55 });
  for (let r = 0; r < 3; r++) { k.kotak(x, .75 + r * .62, z + .16, w - .4, .07, .3, W.kayu, TANPA); for (let i = 0; i < w / .42 - 1; i++) { const h = acak.antara(.2, .42); k.kotak(x - w / 2 + .42 + i * .42, .82 + r * .62, z + .18, .3, h, .22, acak.pilih(W.barang), TANPA); } }
  k.kotak(x, 0, z + .5, w * .8, .82, .6, W.kayu); tenda(k, x, 2.85, z + .85, w + .4, 1.9, acak.pilih(W.kain));
}

// Rumah. Sisi depan menghadap +z lokal. Mengembalikan benda padatnya ke tabrakan.
export function rumah(cetak, tabrakan, acak, { x, z, w, d, h, putar, rinci = true, bertoko = false, y = 0 }) {
  const k = new Kuas(cetak, x, y, z, putar), dinding = acak.pilih(W.dinding), bingkai = acak.pilih([W.krem, W.batuTua, W.krem, W.bata]), lantai = Math.max(1, Math.round((h - .6) / 3.1)), tl = h / lantai;
  k.kotak(0, -.4, 0, w, h + .4, d, dinding); tabrakan.kotak(x, z, w / 2, d / 2, putar, y - 1, y + h);
  if (!rinci) { k.kotak(0, h - .02, 0, w + .1, .35, d + .1, bingkai, TANPA); for (let i = 0; i < lantai; i++) for (const s of [-1, 1]) if (acak.peluang(.6)) jendela(k, s * w * .25, tl * i + tl * .6, d / 2, .8, 1.2, bingkai, acak.peluang(.5) ? 1 : 0); return; }
  k.kotak(0, -.1, 0, w + .22, .75, d + .22, W.batuTua, TANPA);
  if (acak.peluang(.3)) for (let i = 1; i < h / .9 - 1; i += 2) k.kotak(0, i * .9, 0, w + .05, .45, d + .05, acak.peluang(.5) ? W.krem : W.bata, TANPA); // belang ablaq
  for (let i = 1; i < lantai; i++) k.kotak(0, tl * i - .1, 0, w + .2, .2, d + .2, bingkai, TANPA);
  // pagar atap
  const pagar = .75; k.kotak(0, h - .05, 0, w + .36, .26, d + .36, bingkai);
  for (const s of [-1, 1]) { k.kotak(0, h + .2, s * (d / 2 - .1), w, pagar - .2, .22, dinding); k.kotak(s * (w / 2 - .1), h + .2, 0, .22, pagar - .2, d, dinding); }
  if (acak.peluang(.45)) for (let i = 0; i < w / 1.1 - .5; i++) k.kotak(-w / 2 + .55 + i * 1.1, h + pagar, d / 2 - .1, .55, .45, .22, bingkai, TANPA);
  // muka rumah
  const pintuX = bertoko ? (acak.peluang(.5) ? -1 : 1) * (w / 2 - 1.1) : acak.antara(-w * .2, w * .2), pintu = acak.pilih(W.pintu);
  if (bertoko) toko(k, -Math.sign(pintuX) * .95, d / 2, w - 2.9, acak);
  k.bentuk(BENTUK.jendela(1), pintuX, 1.3, d / 2, 1.75, 2.75, .3, bingkai); k.bentuk(BENTUK.jendela(1), pintuX, 1.2, d / 2 + .1, 1.2, 2.4, .2, pintu, TANPA); k.bola(pintuX + .38, 1.15, d / 2 + .24, .07, W.emas, { garis: false, sisi: 6 }); k.kotak(pintuX, -.05, d / 2 + .4, 1.9, .2, .8, W.batu, TANPA);
  for (let i = 1; i < lantai; i++) {
    const ym = tl * i + tl * .52;
    if (w > 6.5 && acak.peluang(.5)) { masyrabiyah(k, acak.pilih([0, -w * .22, w * .22]), tl * i + .55, d / 2, Math.min(3.2, w * .4), Math.min(2, tl - 1), acak.peluang(.65) ? 1 : 0); if (w > 9) jendela(k, w * .4 * acak.pilih([-1, 1]), ym, d / 2, .85, 1.5, bingkai, acak.peluang(.5) ? 1 : 0); }
    else { const n = Math.max(2, Math.floor(w / 2.7)); for (let j = 0; j < n; j++) jendela(k, -w / 2 + (j + .5) * w / n, ym, d / 2, .9, 1.6, bingkai, acak.peluang(.55) ? 1 : 0); }
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) if (acak.peluang(.6)) jendela(k, s * w / 2, ym, (j - .5) * d * .48, .85, 1.5, bingkai, acak.peluang(.5) ? 1 : 0, s * Math.PI / 2);
  }
  // isi atap
  const r = acak(); const c = Math.cos(putar), s = Math.sin(putar), padat = (lx, lz, px, pz, y1) => tabrakan.kotak(x + lx * c + lz * s, z - lx * s + lz * c, px, pz, putar, y + h, y + y1);
  if (r < .28) { k.tabung(w * .2, h + .5, -d * .2, .8, 1.3, 0x4a86c8, { sisi: 12 }); k.tabung(w * .2, h, -d * .2, .5, .5, W.kayuTua, TANPA); padat(w * .2, -d * .2, .8, .8, h + 1.8); }
  else if (r < .5) { k.kotak(-w * .2, h, -d * .2, 1.9, 1.5, 1.9, W.kayu); k.bentuk(BENTUK.limas(4), -w * .2, h + 2, -d * .2, 1.7, 1, 1.7, W.bata, { ry: Math.PI / 4 }); padat(-w * .2, -d * .2, .95, .95, h + 1.5); } // kandang merpati
  else if (r < .75) { for (const q of [-1, 1]) k.batang([q * w * .36, h, 0], [q * w * .36, h + 2.1, 0], .06, W.kayuTua); k.batang([-w * .36, h + 2, 0], [w * .36, h + 2, 0], .025, W.kayuTua, TANPA); for (let i = 0; i < 4; i++) k.kotak(-w * .26 + i * w * .17, h + 1, 0, .9, 1, .05, acak.pilih(W.barang)); } // jemuran
  else { k.kubah(0, h, 0, Math.min(w, d) * .24, W.krem); }
}

export function lapak(cetak, tabrakan, acak, x, z, putar) {
  const k = new Kuas(cetak, x, 0, z, putar), kain = acak.pilih(W.kain), c = Math.cos(putar), s = Math.sin(putar);
  k.kotak(0, 0, 0, 2.6, .85, 1.2, W.kayu); k.kotak(0, .85, 0, 2.8, .08, 1.4, W.kayuTua, TANPA);
  for (const a of [-1.3, 1.3]) for (const b of [-.75, .75]) k.batang([a, 0, b], [a, b < 0 ? 2.75 : 2.3, b], .055, W.kayuTua);
  tenda(k, 0, 2.62, 0, 3.1, 2.1, kain, .26);
  const jenis = acak.pilih(['buah', 'rempah', 'guci', 'kain']);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const a = -.95 + i * .63, b = -.28 + j * .55, w = acak.pilih(W.barang);
    if (jenis === 'rempah') { k.tabung(a, .92, b, .24, .16, W.kayuTua, { garis: false, sisi: 8 }); k.bentuk(BENTUK.limas(8), a, 1.2, b, .22, .3, .22, w, TANPA); }
    else if (jenis === 'guci') { k.bola(a, 1.12, b, .2, w, { garis: false }); k.tabung(a, 1.28, b, .09, .16, w, { garis: false, sisi: 6 }); }
    else if (jenis === 'kain') k.kotak(a, .93, b, .5, .16 + .1 * (i % 3), .42, w, TANPA);
    else for (let q = 0; q < 3; q++) k.bola(a + (q - 1) * .14, 1.02 + (q === 1 ? .14 : 0), b, .13, w, { garis: false, sisi: 6 });
  }
  tabrakan.kotak(x, z, 1.4, .7, putar, 0, .93); tabrakan.kotak(x, z, 1.5, .95, putar, 2.42, 2.72); return [c, s];
}

export function peti(cetak, tabrakan, acak, x, y, z, u = .9) { const r = acak.antara(0, TAU), k = new Kuas(cetak, x, y, z, r); k.kotak(0, 0, 0, u, u, u, W.kayu); for (const q of [0, 1]) k.kotak(0, q * (u - .14), 0, u + .06, .14, u + .06, W.kayuTua, TANPA); tabrakan.kotak(x, z, u / 2, u / 2, r, y - .5, y + u); }
export function guci(cetak, tabrakan, acak, x, y, z) { const k = new Kuas(cetak, x, y, z), w = acak.pilih([W.tanah, W.bata, W.toska]); k.bola(0, .48, 0, .42, w, { gepeng: 1.15 }); k.tabung(0, .85, 0, .2, .28, w, { sisi: 8, atas: 1.25 }); tabrakan.bulat(x, z, .4, y - .5, y + 1.1); }
export function tiangLampu(cetak, tabrakan, x, y, z, cahaya) { const k = new Kuas(cetak, x, y, z); k.tabung(0, 0, 0, .24, .35, W.toskaTua, { sisi: 8 }); k.batang([0, .3, 0], [0, 3.3, 0], .07, W.toskaTua); fanus(k, 0, 3.75, 0, .34, W.emas); tabrakan.bulat(x, z, .2, y - .5, y + 3.3); cahaya.push([x, y, z, 4.5]); }
export function fanus(k, x, y, z, r, warna) { k.bentuk(BENTUK.tabung(6, 1.35), x, y - r * .1, z, r * .62, r * 1.5, r * .62, warna, { nyala: 1.3 }); k.bentuk(BENTUK.limas(6), x, y + r * 1.05, z, r * .95, r * .8, r * .95, W.toskaTua, TANPA); k.tabung(x, y - r * 1.1, z, r * .5, r * .3, W.toskaTua, { garis: false, sisi: 6 }); }

export function palem(cetak, tabrakan, acak, x, y, z, t = 6) {
  const k = new Kuas(cetak, x, y, z, acak.antara(0, TAU)), miring = acak.antara(.1, .8); let a = [0, -.3, 0];
  for (let i = 1; i <= 4; i++) { const b = [miring * (i / 4) ** 2, t * i / 4, 0]; k.batang(a, b, .24 - i * .025, i % 2 ? 0xb0764a : 0x9b6440, { sisi: 7 }); a = b; }
  for (let i = 0; i < 9; i++) { const s = i / 9 * TAU, r = acak.antara(2, 2.6), c = Math.cos(s), q = Math.sin(s); let p = a; for (let j = 1; j <= 3; j++) { const u = j / 3, b = [a[0] + c * r * u, a[1] + .55 * Math.sin(u * 2.6) - u * u * 1.1, q * r * u]; const lx = (p[0] + b[0]) / 2, ly = (p[1] + b[1]) / 2, lz = (p[2] + b[2]) / 2, pj = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]); k.bentuk(BENTUK.bola(6), lx, ly, lz, pj * .62, .07, .36 - .08 * j, j === 1 ? W.daunTua : W.daun, { ry: -s, rz: Math.atan2(b[1] - p[1], Math.hypot(b[0] - p[0], b[2] - p[2])), garis: j > 1 }); p = b; } }
  for (let i = 0; i < 4; i++) k.bola(a[0] + Math.cos(i * 1.6) * .3, a[1] - .3, Math.sin(i * 1.6) * .3, .17, 0xe0852f, { garis: false, sisi: 6 });
  tabrakan.bulat(x, z, .28, y - 1, y + t * .9);
}
export function semak(cetak, acak, x, y, z) { const k = new Kuas(cetak, x, y, z); for (let i = 0; i < 3; i++) k.bola(acak.antara(-.5, .5), .25, acak.antara(-.5, .5), acak.antara(.35, .6), acak.pilih([W.daun, W.daunTua]), { sisi: 7 }); }
export function batu(cetak, tabrakan, acak, x, y, z, r) { const k = new Kuas(cetak, x, y, z, acak.antara(0, 6)); k.bentuk(BENTUK.bola(6), 0, r * .3, 0, r, r * .75, r * .85, acak.pilih([0xcf9a63, 0xbf8453, 0xdba972]), { rz: .2 }); if (r > .7) tabrakan.bulat(x, z, r * .85, y - 1, y + r * .85); }

// Menara masjid tiga tingkat
export function menara(cetak, tabrakan, x, y, z, t = 26, r = 2) {
  const k = new Kuas(cetak, x, y, z), a = t * .42, b = t * .34, balkon = (h, q) => { k.bentuk(BENTUK.tabung(12, 1.35), 0, h + .3, 0, q, .9, q, W.krem); k.tabung(0, h + .75, 0, q * 1.42, .7, W.batu, { sisi: 12 }); };
  k.kotak(0, -.5, 0, r * 2, a + .5, r * 2, W.dinding[0]); for (let i = 1; i < a / 1.6; i += 2) k.kotak(0, i * 1.6, 0, r * 2 + .06, .7, r * 2 + .06, W.bata, TANPA);
  for (const s of [0, 1, 2, 3]) { const q = s * Math.PI / 2; jendela(k, Math.sin(q) * r, a * .72, Math.cos(q) * r, 1, 2.4, W.krem, 1, q); }
  balkon(a, r * 1.05); k.tabung(0, a + 1.3, 0, r * .8, b, W.dinding[3], { sisi: 8 }); for (let i = 0; i < 5; i++) k.tabung(0, a + 2 + i * b * .19, 0, r * .83, .4, i % 2 ? W.toska : W.bata, { sisi: 8, garis: false });
  balkon(a + b + 1, r * .78); k.tabung(0, a + b + 2.4, 0, r * .5, t * .1, W.dinding[0], { sisi: 8 }); k.kubah(0, a + b + 2.4 + t * .1, 0, r * .72, W.toska, { tinggi: 1.5 });
  bulan(k, 0, a + b + 2.4 + t * .1 + r * 1.27, 0, .5); tabrakan.kotak(x, z, r, r, 0, y - 1, y + a + 1.4); tabrakan.bulat(x, z, r * .8, y + a, y + t);
}
export function bulan(k, x, y, z, r) { k.batang([x, y - .1, z], [x, y + r * 1.4, z], .06, W.emas, TANPA); k.bola(x, y + r * .3, z, r * .3, W.emas, { garis: false, sisi: 6 }); for (let i = 0; i < 9; i++) { const a = -2.1 + i * .525 + Math.PI / 2 + Math.PI, t = .35 + .65 * Math.sin((i + .5) / 9 * Math.PI); k.bentuk(BENTUK.kotak(), x + Math.cos(a) * r * .7, y + r * 2 + Math.sin(a) * r * .7, z, r * .36, r * .34 * t, r * .2, W.emas, { garis: false, rz: a + Math.PI / 2 }); } }

// Gerbang kota: dua menara bulat dan lengkungan di tengah
export function gerbang(cetak, tabrakan, x, y, z, putar, { lebar = 8, t = 11, rm = 3 } = {}) {
  const k = new Kuas(cetak, x, y, z, putar), c = Math.cos(putar), s = Math.sin(putar), g = lebar / 2 + rm - .3;
  for (const q of [-1, 1]) {
    k.tabung(q * g, -.6, 0, rm, t + .6, W.batu, { sisi: 16, atas: .94 }); for (let i = 1; i < 5; i++) k.tabung(q * g, i * t / 5, 0, rm * 1.015, .35, i % 2 ? W.bata : W.krem, { sisi: 16, garis: false }); k.tabung(q * g, t, 0, rm * 1.1, .6, W.krem, { sisi: 16 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.kotak(q * g + Math.cos(a) * rm * .95, t + .6, Math.sin(a) * rm * .95, .8, .9, .8, W.batu, { ry: -a }); }
    for (const p of [-1, 1]) k.bentuk(BENTUK.jendela(1), q * g, t * .62, p * rm * .96, .7, 2, .3, W.kaca, { garis: false, nyala: 1 });
    tabrakan.bulat(x + q * g * c, z - q * g * s, rm, y - 1, y + t + .6);
  }
  const lh = t * .66; k.bentuk(BENTUK.lengkung(lebar + 1.6, t - .6, 3.4, lebar - 1.4, lh), 0, 0, 0, 1, 1, 1, W.krem); for (let i = 0; i < lebar / 1.4; i++) k.kotak(-lebar / 2 + .5 + i * 1.4, t - .6, 0, .8, .9, 3.2, W.batu);
  for (const p of [-1, 1]) { k.kotak(0, lh + .85, p * 1.75, lebar - 2, .9, .12, W.toska, TANPA); fanus(k, 0, lh - .6, p * .9, .4, W.emas); }
  tabrakan.kotak(x, z, lebar / 2 + .8, 1.7, putar, y + lh - .3, y + t - .6); for (const q of [-1, 1]) tabrakan.kotak(x + q * (lebar / 2) * c, z - q * (lebar / 2) * s, .75, 1.7, putar, y - 1, y + t - .6);
}

// Tembok kota dari a ke b dengan gigi-gigi di atasnya
export function tembok(cetakDi, tabrakan, a, b, y, t = 6, tebal = 1.8, warna = W.batu) {
  const dx = b[0] - a[0], dz = b[1] - a[1], p = Math.hypot(dx, dz), putar = Math.atan2(-dz, dx), n = Math.max(1, Math.round(p / 9));
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, x = a[0] + dx * u, z = a[1] + dz * u, l = p / n, k = new Kuas(cetakDi(x, z), x, y, z, putar);
    k.kotak(0, -3, 0, l + .02, t + 3, tebal, warna); k.kotak(0, t * .32, 0, l, .4, tebal + .1, W.krem, TANPA); k.kotak(0, t * .7, 0, l, .4, tebal + .1, W.bata, TANPA); k.kotak(0, t, 0, l, .3, tebal + .3, W.krem);
    const g = Math.round(l / 1.6); for (let j = 0; j < g; j++) for (const q of [-1, 1]) k.kotak(-l / 2 + (j + .5) * l / g, t + .3, q * (tebal / 2 - .12), .8, .8, .3, warna, { garis: q > 0 });
  }
  tabrakan.kotak((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, p / 2, tebal / 2 + .08, putar, y - 4, y + t + .3);
}

// Masjid: ruang utama, kubah, serambi lengkung. Dekorasi saja, tidak ada pertarungan di sini.
export function masjid(cetak, tabrakan, { x, y, z, w, d, h, putar = 0, rk = 5, kecil = 0 }) {
  const k = new Kuas(cetak, x, y, z, putar); k.kotak(0, -1, 0, w, h + 1, d, W.dinding[3]); tabrakan.kotak(x, z, w / 2, d / 2, putar, y - 2, y + h);
  for (let i = 1; i < h / 1.2 - 1; i += 2) k.kotak(0, i * 1.2, 0, w + .06, .6, d + .06, W.bata, TANPA);
  k.kotak(0, h - .1, 0, w + .5, .5, d + .5, W.krem); for (let i = 0; i < w / 1.7; i++) for (const q of [-1, 1]) k.bentuk(BENTUK.limas(4), -w / 2 + .85 + i * 1.7, h + .95, q * (d / 2 - .1), .6, 1.1, .3, W.krem, { ry: Math.PI / 4 });
  const n = Math.floor(w / 3.6); for (let i = 0; i < n; i++) { const a = -w / 2 + (i + .5) * w / n, tengah = Math.abs(a) < 1; if (tengah) continue; for (const q of [-1, 1]) jendela(k, a, h * .5, q * d / 2, 1.3, 3, W.krem, 1, q > 0 ? 0 : Math.PI); }
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) jendela(k, q * w / 2, h * .5, (i - 1) * d * .28, 1.3, 3, W.krem, 1, q * Math.PI / 2);
  // pintu megah
  k.kotak(0, -.5, d / 2 + .5, 6, h + 2, 1.6, W.krem); k.bentuk(BENTUK.jendela(1), 0, h * .46, d / 2 + 1.32, 4, h * .85, .2, W.toska, TANPA); k.bentuk(BENTUK.jendela(1), 0, h * .3, d / 2 + 1.4, 2.6, h * .56, .24, W.kayuTua, TANPA); k.kotak(0, -.3, d / 2 + 2, 6.6, .5, 1.6, W.batu);
  const c = Math.cos(putar), s = Math.sin(putar), dz = d / 2 + .5; tabrakan.kotak(x + dz * s, z + dz * c, 3, .8, putar, y - 1, y + h + 1.5); tabrakan.kotak(x + (dz + 1.5) * s, z + (dz + 1.5) * c, 3.3, .8, putar, y - 1, y + .2);
  // kubah
  k.tabung(0, h, 0, rk * 1.04, rk * .55, W.krem, { sisi: 20 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.bentuk(BENTUK.jendela(1), Math.sin(a) * rk * 1.03, h + rk * .3, Math.cos(a) * rk * 1.03, .7, rk * .36, .2, W.kaca, { garis: false, ry: a, nyala: 1 }); }
  k.kubah(0, h + rk * .55, 0, rk, W.toska, { sisi: 22 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; for (let j = 0; j < 5; j++) { const u = j / 5 * .92, v = (j + 1) / 5 * .92, f = q => [Math.cos(Math.asin(q ** 1.25)) * (1 + .07 * Math.sin(q * 5)) * rk * 1.005, h + rk * .55 + q * 1.18 * rk]; const [r1, y1] = f(u), [r2, y2] = f(v); k.batang([Math.sin(a) * r1, y1, Math.cos(a) * r1], [Math.sin(a) * r2, y2, Math.cos(a) * r2], .09, W.toskaTua, { garis: false, sisi: 4 }); } }
  bulan(k, 0, h + rk * 1.75, 0, .9); tabrakan.bulat(x, z, rk, y + h, y + h + rk * 1.3);
  for (let i = 0; i < kecil; i++) { const a = i / kecil * TAU + Math.PI / 4, r = Math.min(w, d) * .4; k.tabung(Math.sin(a) * r * 1.1, h, Math.cos(a) * r * 1.1, 1.9, .9, W.krem, { sisi: 14 }); k.kubah(Math.sin(a) * r * 1.1, h + .9, Math.cos(a) * r * 1.1, 1.8, W.toska); }
}
