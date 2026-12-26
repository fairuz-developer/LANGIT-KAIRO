// Bukit Benteng: tembok melingkar, menara, masjid berkubah besar, taman, dan Menara Naskah.
import { acakBerbenih, dekatGaris, TAU } from '../inti/mat.js';
import { Kuas, BENTUK } from '../inti/cetak.js';
import { BUKIT, DUNIA, KOTA, MENARA, NAIK, OASIS } from './peta.js';
import { tinggiTanah } from './tanah.js';
import * as B from './bangunan.js';

export function bangunBenteng(cetakDi, tabrakan, hiasan) {
  const acak = acakBerbenih(1382), Y = BUKIT.h, W = B.W;
  // tembok: 12 sudut, dengan bukaan di selatan (tangga) dan timur (jalan kereta)
  const n = 12, sudut = Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU; return [BUKIT.x + Math.cos(a) * 46 * 1.07, BUKIT.z + Math.sin(a) * 44]; });
  sudut.forEach((p, i) => {
    const q = sudut[(i + 1) % n], timur = i === n - 1, selatan = i === 2;
    if (timur || selatan) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [(q[0] - p[0]), (q[1] - p[1])], l = Math.hypot(...d), u = [d[0] / l, d[1] / l]; B.tembok(cetakDi, tabrakan, p, [m[0] - u[0] * 8, m[1] - u[1] * 8], Y, 6.5, 2.2, W.batu); B.tembok(cetakDi, tabrakan, [m[0] + u[0] * 8, m[1] + u[1] * 8], q, Y, 6.5, 2.2, W.batu); B.gerbang(cetakDi(...m), tabrakan, m[0], Y, m[1], timur ? Math.PI / 2 : 0, { lebar: 8, t: 10.5, rm: 2.8 }); }
    else B.tembok(cetakDi, tabrakan, p, q, Y, 6.5, 2.2, W.batu);
    const k = new Kuas(cetakDi(...p), p[0], Y, p[1]); k.tabung(0, -9, 0, 4, 18.5, W.batu, { sisi: 16, atas: .9 }); for (const y of [2.5, 6]) k.tabung(0, y, 0, 3.78, .45, y > 3 ? W.bata : W.krem, { sisi: 16, garis: false }); k.tabung(0, 9.5, 0, 4, .7, W.krem, { sisi: 16 }); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; k.kotak(Math.cos(a) * 3.5, 10.2, Math.sin(a) * 3.5, 1, 1, 1, W.batu, { ry: -a }); }
    if (i % 2) { k.batang([0, 9.8, 0], [0, 15, 0], .1, W.kayuTua); k.kotak(1.15, 13.3, 0, 2.2, 1.4, .08, W.kain[i % 5][0]); }
    tabrakan.bulat(p[0], p[1], 3.9, Y - 12, Y + 10.2);
  });
  // masjid benteng, kubah besar dan dua menara ramping
  B.masjid(cetakDi(-16, -122), tabrakan, { x: -16, y: Y, z: -122, w: 26, d: 24, h: 11, rk: 8, kecil: 4 });
  for (const x of [-32, 0]) menaraRamping(new Kuas(cetakDi(x, -109), x, Y, -109), W), tabrakan.bulat(x, -109, 1.7, Y - 2, Y + 34);
  // Menara Naskah
  const { x, z } = MENARA, k = new Kuas(cetakDi(x, z), x, Y, z);
  k.tabung(0, -1, 0, 6.5, 1.5, W.batu, { sisi: 8 }); k.tabung(0, 0, 0, 5, 15, W.dinding[3], { sisi: 8, atas: .82 }); for (let i = 1; i < 7; i++) k.tabung(0, i * 2.1, 0, 5.02 - i * .125, .5, i % 2 ? W.toska : W.bata, { sisi: 8, garis: false }); k.tabung(0, 15, 0, 4.7, .8, W.krem, { sisi: 8 }); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; k.batang([Math.cos(a) * 3.7, 15.6, Math.sin(a) * 3.7], [Math.cos(a) * 3.7, 20, Math.sin(a) * 3.7], .28, W.krem); k.bentuk(BENTUK.jendela(1), Math.sin(a + .39) * 4.5, 7.5, Math.cos(a + .39) * 4.5, 1, 3, .3, W.kaca, { garis: false, ry: a + .39, nyala: 1 }); } k.tabung(0, 20, 0, 4.6, .8, W.krem, { sisi: 8 }); k.tabung(0, 15.8, 0, 1.6, 3, W.tinta, { sisi: 8, garis: false, nyala: -.8 });
  k.bentuk(BENTUK.jendela(1), 0, 1.9, 4.9, 2.6, 4, .5, W.krem); k.bentuk(BENTUK.jendela(1), 0, 1.7, 5.1, 1.9, 3.4, .3, W.tinta, { garis: false, nyala: -.4 }); tabrakan.bulat(x, z, 6.4, Y - 2, Y + .5); tabrakan.bulat(x, z, 4.9, Y, Y + 15.8);
  // taman dan pelataran
  for (const [a, b] of [[-26, -88], [-14, -80], [14, -80], [28, -92], [34, -118], [12, -98], [-36, -96], [8, -140], [-30, -140]]) B.palem(cetakDi(a, b), tabrakan, acak, a, Y, b, acak.antara(5.5, 8));
  for (let i = 0; i < 16; i++) { const a = acak.antara(0, TAU), r = acak.antara(30, 38), p = [Math.cos(a) * r, BUKIT.z + Math.sin(a) * r]; if (Math.abs(p[0]) < 6 || Math.abs(p[1] + 108) < 6) continue; B.semak(cetakDi(...p), acak, p[0], Y, p[1]); }
  for (const [a, b] of [[-6, -76], [6, -76], [-6, -92], [6, -92], [20, -108], [34, -104], [12, -118], [28, -112]]) B.tiangLampu(cetakDi(a, b), tabrakan, a, Y, b, hiasan.cahaya);
  for (const [a, b] of [[20, -96], [21.2, -96.4], [-22, -98], [-33, -104], [32, -126]]) B.peti(cetakDi(a, b), tabrakan, acak, a, Y, b);
  tanggaBatu(cetakDi, tabrakan);
}

function menaraRamping(k, W) { k.tabung(0, -2, 0, 1.7, 14, W.krem, { sisi: 12 }); k.tabung(0, 12, 0, 1.35, 10, W.dinding[3], { sisi: 12 }); k.tabung(0, 22, 0, 1.05, 7, W.krem, { sisi: 12 }); for (const [y, r] of [[11.6, 2.3], [21.6, 1.9]]) { k.tabung(0, y - .5, 0, r * .7, .7, W.batu, { sisi: 12, atas: 1.4 }); k.tabung(0, y + .2, 0, r, .6, W.krem, { sisi: 12 }); } k.bentuk(BENTUK.limas(12), 0, 32, 0, 1.4, 6.4, 1.4, W.toska); B.bulan(k, 0, 35, 0, .5); }

function tanggaBatu(cetakDi, tabrakan) { // anak tangga di atas tanah yang sudah dilandaikan
  const j = NAIK[1], z0 = -14, z1 = -61, n = 60;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, z = z0 + (z1 - z0) * u, y = BUKIT.h * u, k = new Kuas(cetakDi(0, z), 0, y, z); k.kotak(0, -.5, 0, j.lebar, .52, (z0 - z1) / n + .06, i % 2 ? 0xe8c795 : 0xf3dbb0, { garis: false }); }
  const m = 12; for (const q of [-1, 1]) for (let i = 0; i < m; i++) { const u = (i + .5) / m, z = z0 + (z1 - z0) * u, y = BUKIT.h * u, x = q * (j.lebar / 2 + .35), k = new Kuas(cetakDi(x, z), x, y, z), p = (z0 - z1) / m, miring = Math.atan2(BUKIT.h / m, p); k.bentuk(BENTUK.kotak(), 0, .1, 0, .6, 1.3, p / Math.cos(miring) + .05, B.W.batu, { rx: miring }); k.kotak(0, -.6, p / 2, .85, 1.7, .85, B.W.krem); tabrakan.kotak(x, z, .3, p / 2, 0, y - 4, y + 1.1); }
}

// Alam di luar kota: oasis, palem, batu, dan saluran air kuno
export function bangunAlam(cetakDi, tabrakan, hiasan) {
  const acak = acakBerbenih(77);
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + acak.antara(-.15, .15), r = OASIS.r + acak.antara(3, 11), x = OASIS.x + Math.cos(a) * r, z = OASIS.z + Math.sin(a) * r; if (x < 86 && z > 30) continue; B.palem(cetakDi(x, z), tabrakan, acak, x, tinggiTanah(x, z), z, acak.antara(5, 8.5)); B.semak(cetakDi(x + 2, z), acak, x + 2, tinggiTanah(x + 2, z), z); }
  const bebas = (x, z) => Math.hypot(x - DUNIA.x, z - DUNIA.z) < DUNIA.r + 14 && !(x > KOTA.x0 - 3 && x < KOTA.x1 + 3 && z > -2 && z < KOTA.z1) && NAIK.every(j => dekatGaris(j.titik, x, z).jarak > j.lebar / 2 + 3) && Math.hypot(x / BUKIT.lebar, z - BUKIT.z) > 52 && Math.hypot(x - OASIS.x, z - OASIS.z) > OASIS.r + 2;
  for (let i = 0; i < 230; i++) { const a = acak.antara(0, TAU), r = Math.sqrt(acak()) * (DUNIA.r + 14), x = DUNIA.x + Math.cos(a) * r, z = DUNIA.z + Math.sin(a) * r; if (!bebas(x, z)) continue; const y = tinggiTanah(x, z), p = acak(); if (p < .62) B.batu(cetakDi(x, z), tabrakan, acak, x, y, z, acak.antara(.35, 1.9)); else if (p < .8) B.palem(cetakDi(x, z), tabrakan, acak, x, y, z, acak.antara(4.5, 8)); else B.semak(cetakDi(x, z), acak, x, y, z); }
  // saluran air: deretan lengkung dari barat kota ke bukit
  const a = [-104, 34], b = [-70, -62], p = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 13, putar = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  for (let i = 0; i < n; i++) { if (i === 5) continue; const u = (i + .5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = Math.min(tinggiTanah(x, z), 1) - 1, l = p / n, k = new Kuas(cetakDi(x, z), x, y, z, putar), c = Math.cos(putar), s = Math.sin(putar); k.bentuk(BENTUK.lengkung(8, 9.5, 2.2, 5.6, 7.4), 0, 0, 0, l / 8, 1, 1, i % 3 ? B.W.batu : B.W.batuTua); k.kotak(0, 9.5, 0, l, .5, 2.7, B.W.krem); for (const q of [-1, 1]) tabrakan.kotak(x + q * l * .43 * c, z - q * l * .43 * s, l * .075, 1.1, putar, y - 2, y + 9.5); tabrakan.kotak(x, z, l / 2, 1.35, putar, y + 7.7, y + 10); }
  for (const [x, z] of [[14, -8], [2, -10], [27, -26]]) B.tiangLampu(cetakDi(x, z), tabrakan, x, tinggiTanah(x, z), z, hiasan.cahaya);
}
