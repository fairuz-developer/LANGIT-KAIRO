// Kepala: bentuk tengkorak dan wajah, telinga, rambut, kerudung, janggut, kacamata, peci, dan sorban.
import * as T from 'three';
import { halus, jepit, TAU } from '../inti/mat.js';
import { campurWarna, gelap, LUKIS, terang } from './jahit.js';
import { BIDANG } from './lukis.js';
import { acakTetap } from './muka.js';

const DAGU = 1.527, K = [['kepala', 1]], KD = [['kepala', 1], ['dada', 1]], D = [['dada', 1]], SUDUT = [0, 22, 55, 90, 130, 180];
// Tiap cincin: letak [x, h, z] pada sudut 0, 22, 55, 90, 130, dan 180 derajat. h = tinggi dari dagu.
const CINCIN = [
  [[0, 0, .079], [.0135, .0016, .0735], [.0365, .0195, .045], [.0555, .048, .003], [.052, .056, -.045], [0, .056, -.066]], // rahang
  [[0, .037, .0835], [.021, .037, .077], [.0468, .043, .044], [.0605, .056, .001], [.057, .063, -.052], [0, .063, -.075]], // mulut
  [[0, .059, .0825], [.026, .059, .0765], [.0575, .062, .0445], [.0665, .07, .001], [.0625, .075, -.06], [0, .075, -.086]], // hidung
  [[0, .08, .0805], [.028, .08, .076], [.0625, .082, .0435], [.0685, .086, 0], [.066, .09, -.062], [0, .09, -.0935]], // pipi
  [[0, .099, .0785], [.03, .099, .0735], [.0625, .1, .0415], [.0695, .102, 0], [.0685, .105, -.064], [0, .105, -.098]], // mata
  [[0, .1165, .0845], [.032, .1165, .0785], [.0632, .117, .0435], [.0705, .118, -.002], [.0705, .12, -.066], [0, .12, -.1]], // alis
  [[0, .145, .082], [.032, .145, .0765], [.0625, .145, .042], [.0715, .145, -.004], [.0705, .145, -.068], [0, .145, -.0995]], // dahi
  [[0, .178, .067], [.028, .178, .0625], [.054, .178, .033], [.063, .178, -.008], [.061, .178, -.062], [0, .178, -.088]],
  [[0, .205, .042], [.02, .205, .0385], [.038, .205, .018], [.044, .205, -.012], [.042, .205, -.048], [0, .205, -.066]],
  [[0, .221, .012], [.0075, .221, .010], [.0145, .221, .002], [.017, .221, -.012], [.0145, .221, -.026], [0, .221, -.034]],
];
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

export class Kepala {
  constructor(m) { // m = ciri wajah dari susunMuka
    this.m = m; this.cincin = CINCIN.map((c, k) => c.map(([x, h, z], i) => { let u = 1; if (k < 3) u *= 1 + (m.rahang - 1) * [1, .85, .45][k]; if (k === 0 && i === 1) u *= m.dagu; if (k === 1 && i === 1) u *= 1 + (m.dagu - 1) * .35; if (k >= 1 && k <= 3) u *= 1 + (m.pipi - 1) * [.7, 1, .9][k - 1]; if (k === 0 && i < 3) { h -= m.panjang * [1, 1, .55][i]; } if (k === 0 && i === 0 && m.P) z -= .002; return [x * u, h, z]; }));
  }
  // Titik di permukaan kepala. a = sudut derajat (minus = kanan tokoh), t = nomor cincin (boleh pecahan)
  titik(a, t, tebal = 0) {
    const s = a < 0 ? -1 : 1, q = Math.min(180, Math.abs(a)); let j = 0; while (j < 4 && q > SUDUT[j + 1]) j++; const u = (q - SUDUT[j]) / (SUDUT[j + 1] - SUDUT[j]);
    const cermin = (c, i) => (i < 0 ? [-c[1][0], c[1][1], c[1][2]] : i > 5 ? [-c[4][0], c[4][1], c[4][2]] : c[i]), baca = k => { const c = this.cincin[jepit(k, 0, 9)], A = cermin(c, j - 1), B = c[j], C = c[j + 1], E = cermin(c, j + 2); return [0, 1, 2].map(z => cr(A[z], B[z], C[z], E[z], u)); };
    const k = Math.min(8, Math.floor(t)), f = t - k, A = baca(k - 1), B = baca(k), C = baca(k + 1), E = baca(k + 2), p = [0, 1, 2].map(z => (k === 0 ? B[z] + (C[z] - B[z]) * f : cr(A[z], B[z], C[z], E[z], f))); p[0] *= s;
    if (tebal) { const n = new T.Vector3(p[0] / .0052, (p[1] - .118) / .0118, (p[2] + .01) / .0085).normalize(); p[0] += n.x * tebal; p[1] += n.y * tebal; p[2] += n.z * tebal; } return p;
  }
  cincinPada(a, h) { let x = 0, y = 9; for (let i = 0; i < 16; i++) { const t = (x + y) / 2; this.titik(a, t)[1] < h ? (x = t) : (y = t); } return (x + y) / 2; } // nomor cincin pada tinggi h

  wajah(p) { // hidung, rongga mata, dan bibir di atas bentuk dasar
    const m = this.m, [x, h] = p; if (p[2] < .02) return p; const hb = m.hidungBawah, a = jepit((h - hb) / (.112 - hb), 0, 1), tajam = h < hb ? Math.max(0, 1 - (hb - h) / .0052) : 1, profil = (1 - a) ** 1.15 * .0178 * m.hidungMaju + .0022 * (1 - a) + (m.bengkok > 0 ? .0026 * Math.exp(-(((a - .55) / .18) ** 2)) : 0) - (m.bengkok < 0 ? .0012 * Math.exp(-(((a - .5) / .2) ** 2)) : 0), lebar = (.0052 + .0052 * (1 - a) ** 2) * m.hidungLebar;
    if (h > hb - .006 && h < .114) p[2] += profil * tajam * Math.exp(-((x / lebar) ** 2) * .9) * (h > .108 ? (.114 - h) / .006 : 1);
    const dx = (Math.abs(x) - m.jarak) / .017, dh = (h - m.tinggiMata) / .0105; p[2] -= .0042 * Math.exp(-(dx * dx + dh * dh)); p[2] += .0022 * m.bibir * Math.exp(-((x / .013) ** 2) - (((h - m.tinggiMulut) / .0062) ** 2)); p[2] -= .0014 * Math.exp(-((x / .014) ** 2) - (((h - m.tinggiMulut + .0135) / .004) ** 2)); return p;
  }

  jahit(j, kulit) {
    const rinci = j.rinci, sud = rinci ? [0, 3, 6, 9.5, 14, 19, 25, 33, 42, 53, 65, 78, 92, 108, 126, 144, 162, 180] : [0, 5, 12, 24, 40, 60, 90, 130, 180], kolom = [...sud.slice(1, -1).reverse().map(a => -a), ...sud], tt = rinci ? [0, .3, .62, .85, 1, 1.2, 1.5, 1.76, 1.94, 2.06, 2.2, 2.5, 3, 3.4, 3.8, 4.15, 4.5, 5, 5.5, 6, 6.6, 7.2, 8, 8.6, 9] : [0, .6, 1, 1.5, 1.9, 2.1, 2.6, 3.4, 4.2, 5, 6, 7, 8, 9], S = BIDANG;
    const jadi = (p, w) => ({ p: [p[0], DAGU + p[1], p[2]], w, b: K, u: 0, v: 0 }), pakai = j.corak; j.corak = LUKIS.muka; j.halus = [0, DAGU + .105, -.03, 1, 1.35, 1.25, .62];
    j.kisi(tt.map(t => [...kolom, -180].slice(0, -1).map(a => { const p = this.titik(a, t), q = this.wajah([...p]), luar = halus(55, 82, Math.abs(a)); const u = p[0] + Math.sign(a) * luar * .06; return { ...jadi(q, kulit), u: jepit((u + S.x) / S.lebar, .004, .996) * .5, v: jepit((S.atas - q[1]) / S.lebar, .004, .996) }; })), { putar: true });
    j.corak = 0; const puncak = [0, .2275, -.011], tepi = kolom.map(a => jadi(this.titik(a, 9), kulit)); j.kisi([tepi, tepi.map(() => jadi(puncak, kulit))], { putar: true }); j.halus = null;
    const bawah = gelap(campurWarna(kulit, 0x4a1c26, .45), .62); j.kisi([kolom.map(a => { const p = this.titik(a, 0); return jadi([p[0] * .5, p[1] + .014, p[2] * .42 - .006], bawah); }), kolom.map(a => jadi(this.titik(a, 0), bawah))], { putar: true }); j.corak = pakai;
  }

  telinga(j, kulit) { const d = gelap(campurWarna(kulit, 0x8a3f3c, .4), .72), y = DAGU + .088; for (const x of [1, -1]) { j.bola([x * .0735, y, -.006], [.0075, .0275, .0165], kulit, 'kepala', { sisi: j.rinci ? 12 : 7, tinggi: j.rinci ? 9 : 5, putar: [-.16, x * -.5, x * -.12], ubah: v => { v.z *= 1 + v.y * 14; } }); if (!j.rinci) continue; j.garis = 0; j.bola([x * .0782, y + .003, -.0015], [.004, .0165, .009], d, 'kepala', { sisi: 9, tinggi: 7, putar: [-.16, x * -.5, x * -.12], ubah: v => { v.z *= 1 + v.y * 16; } }); j.bola([x * .0795, y - .006, .0015], [.003, .0065, .0048], gelap(d, .62), 'kepala', { sisi: 7, tinggi: 5, putar: [0, x * -.5, 0] }); j.garis = 1; } }

  // ---------- rambut ----------
  // Arah dari pusat tengkorak: yaw 0 = depan, naik 90 = ubun-ubun
  di(yaw, naik, t) { const a = yaw * Math.PI / 180, b = naik * Math.PI / 180, n = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], R = [.0725, .0935, .0925]; return [n[0] * (R[0] + t), DAGU + .132 + n[1] * (R[1] + t), -.0085 + n[2] * (R[2] + t)]; }
  // Topi rambut yang menempel di kulit; di sisi memudar menjadi kulit (gaya "fade")
  topi(j, w, kulit, { garis, tebal, pudar = 0, tinggiPudar = .03 }) {
    const sud = j.rinci ? [0, 10, 20, 30, 40, 48, 56, 64, 72, 82, 95, 110, 128, 146, 164, 180] : [0, 25, 50, 75, 100, 140, 180], kolom = [...sud.slice(1, -1).reverse().map(a => -a), ...sud], n = j.rinci ? 10 : 6, baris = []; j.corak = pudar ? LUKIS.kain : LUKIS.rambut;
    for (let k = 0; k <= n + 1; k++) baris.push(kolom.map(a => { const q = Math.abs(a), h0 = garis(q), t0 = this.cincinPada(a, h0), u = Math.max(0, k - 1) / n, t = t0 + (9 - t0) * u, l = k === 0 ? -.002 : .0008 + (tebal(q, u) - .0008) * halus(0, .4, u + .02), p = k === n + 1 ? [0, .2275 + tebal(0, 1), -.011] : this.titik(a, t, l), f = pudar ? jepit((p[1] - h0) / (tinggiPudar * halus(38, 70, q) + 1e-4), 0, 1) : 1; return { p: [p[0], DAGU + p[1], p[2]], w: campurWarna(kulit, w, k === 0 && !(pudar && q > 50) ? 1 : jepit(Math.sqrt(f) * 1.02 + (pudar && q > 50 ? .02 : .1), 0, 1)), b: K, u: (640 + 4 + 184 * (a + 180) / 360) / 1024, v: (pudar ? 704 + 4 + 56 * (1 - Math.min(1, u * 1.2)) : 512 + 40 + 60 * Math.min(1, u * 2)) / 1024 }; }));
    const awal = j.o.length; j.kisi(baris, { putar: true }); for (let i = 0; i < kolom.length * 3; i++) j.o[awal + i] = i < kolom.length * 2 ? 0 : .5; j.corak = 0;
  }
  rambut(j, gaya, w, kulit, sidik, tertutup) {
    const ac = acakTetap(sidik + 91), r = k => (ac() * 2 - 1) * k, H = (a, b, c, l, o = {}) => tertutup && Math.max(a[1], b[1]) > DAGU + .15 ? 0 : j.helai(a, b, c, l, campurWarna(w, ac() < .5 ? 0x000000 : 0xffffff, ac() * .07), { u0: ac(), ruas: j.rinci ? 5 : 3, n: [a[0] + c[0], a[1] + c[1] - 2 * (DAGU + .1), a[2] + c[2] + .02], ...o });
    const garisRapi = q => (q < 42 ? .160 - .004 * (q / 42) : q < 62 ? .156 - (q - 42) / 20 * .02 : q < 74 ? .136 - (q - 62) / 12 * .058 : q < 88 ? .078 + (q - 74) / 14 * .042 : q < 112 ? .12 - (q - 88) / 24 * .068 : .052 - (q - 112) / 68 * .016), jarang = j.rinci ? 1 : 2;
    // helai pendek berlapis yang menyebar dari ubun-ubun: isi = [naik, jumlah, panjang derajat, angkat, lebar]
    const lapis = (isi, { depan = 180, dari = 0, miring = 0 } = {}) => { for (const [b, n, pj, ang, lb] of isi) for (let i = 0; i < n; i += jarang) { const y = i / n * 360 - 180 + r(7) + b * 1.7, yy = ((y + 540) % 360) - 180; if (Math.abs(yy) > depan || Math.abs(yy) < dari) continue; const bb = b + r(3.5); H(this.di(y, bb, .004), this.di(y + miring * .5 + r(6), bb - pj * .42, .013 + ang * .55), this.di(y + miring + r(9), bb - pj, .007 + ang), lb * (j.rinci ? 1 : 1.5) * (1 + r(.2))); } };
    if (gaya === 0) { // bertekstur, sisi memudar, depan menyapu ke samping
      this.topi(j, w, kulit, { garis: garisRapi, pudar: 1, tinggiPudar: .056, tebal: (q, u) => .0014 + .0095 * halus(.25, .8, u + (q < 45 ? .35 : 0)) }); lapis([[33, 24, 22, .009, .0125], [44, 24, 27, .015, .0135], [55, 20, 30, .020, .0145], [66, 16, 32, .023, .0155], [79, 11, 32, .022, .0165]], { dari: 36, miring: 7 });
      for (let i = 0; i < 12; i += jarang) { const y = -48 + i * 8.6 + r(3), q = (y + 48) / 96; H(this.di(y * .7 - 10, 78 + r(4), .014), this.di(y - 2, 60 + q * 4, .042 + .012 * q + r(.004)), this.di(y + 14 + r(6), 36 + q * 9 + r(4), .031 + .008 * q), .0165); } for (let i = 0; i < 11; i += jarang) { const y = -46 + i * 9.4 + r(3), q = i / 10; H(this.di(y - 8, 63, .016), this.di(y + 3, 45 + q * 4, .040 + .006 * q), this.di(y + 13 + r(5), 19 + q * 10 + r(3), .023 + .006 * q), .0135); }
      for (const [y, b, l] of [[-50, -4, .0072], [-41, -9, .0084], [-32, -5, .008], [-22, -7, .0068], [-12, 2, .0066], [-58, 4, .0066], [6, 9, .006]]) H(this.di(y + 12, 48, .024), this.di(y + 8, 24, .0335), this.di(y - 1 + r(2), b, .0115), l);
    } else if (gaya === 1) { // poni jatuh, belah tengah longgar
      this.topi(j, w, kulit, { garis: q => (q < 60 ? .158 - .02 * (q / 60) : q < 80 ? .138 - (q - 60) / 20 * .056 : q < 100 ? .082 : .05), pudar: 0, tebal: (q, u) => .004 + .009 * halus(0, .7, u) }); lapis([[12, 24, 22, .006, .0145], [28, 24, 26, .010, .015], [44, 20, 28, .013, .016], [60, 15, 28, .014, .017], [76, 10, 28, .012, .018]], { dari: 48 });
      for (const s of [1, -1]) for (let i = 0; i < 8; i += jarang) { const y = 5 + i * 7.5; H(this.di(s * (y * .35 + 2), 68 + r(3), .012), this.di(s * (y * .9 + 5), 47 + r(3), .031), this.di(s * (y * 1.25 + 7 + r(3)), 20 - i * 1.6 + r(4), .0135), .0135); } for (const [y, b] of [[-12, 13], [-4, 16], [9, 12], [20, 8]]) H(this.di(y * .4, 60, .016), this.di(y, 40, .03), this.di(y * 1.5, b, .013), .0068);
    } else if (gaya === 2) { // ikal
      this.topi(j, w, kulit, { garis: garisRapi, pudar: 1, tinggiPudar: .036, tebal: (q, u) => .003 + .016 * halus(.1, .6, u + (q < 45 ? .3 : 0)) }); let n = 0; for (const [b, m] of j.rinci ? [[26, 17], [38, 19], [51, 16], [64, 12], [77, 7], [90, 1]] : [[30, 11], [50, 9], [70, 5], [90, 1]]) for (let i = 0; i < m; i++) { const y = i / m * 360 + b * 3, dp = Math.cos(y * Math.PI / 180); n++; if (b < 34 && dp > .55) continue; const u = (.0155 + r(.0025)) * (j.rinci ? 1 : 1.4), t0 = r(3); if (!j.rinci) { j.corak = LUKIS.rambut; j.bola(this.di(y, b, .014), [u, u, u], w, 'kepala', { sisi: 6, tinggi: 4 }); j.corak = 0; continue; } for (let s = 0; s < 3; s++) { const a = t0 + s * 2.1, p = this.di(y, b, .012 + s * .005), e = this.di(y + Math.cos(a) * 11, b + Math.sin(a) * 9, .024), f = this.di(y + Math.cos(a + 1.7) * 11, b + Math.sin(a + 1.7) * 9, .016); H(p, e, f, .0088, { tebal: .55, ruas: 4 }); } }
    } else if (gaya === 3) { this.topi(j, w, kulit, { garis: garisRapi, pudar: 1, tinggiPudar: .05, tebal: () => .0045 }); if (j.rinci) lapis([[40, 20, 11, .001, .007], [52, 19, 11, .001, .007], [64, 14, 11, .001, .007], [76, 9, 11, .001, .007]], { dari: 0 }); // cepak
    } else { // sisir samping klasik
      this.topi(j, w, kulit, { garis: garisRapi, pudar: 1, tinggiPudar: .026, tebal: (q, u) => .0035 + .012 * halus(.1, .7, u + (q < 45 ? .3 : 0)) }); for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i += jarang) { const b = 72 - k * 11, y = -38 + i * 13; H(this.di(-34 - k * 3, 58 + k * 2 - i * .4, .010), this.di(y * .8 + 10, b + 10 - i, .026 + (k ? 0 : .01)), this.di(y + 26, b - 24 - k * 3 + r(3), .012), .0145); } lapis([[30, 22, 20, .004, .013], [44, 19, 22, .006, .0135], [60, 14, 24, .006, .015]], { dari: 70, miring: 10 });
    }
  }

  // ---------- kerudung ----------
  kerudung(j, gaya, w) {
    const m = this.m, L = 34, tepi = s => { const a = Math.sin(s), c = Math.cos(s), x = c * (a > 0 ? .0605 : .0585 * m.rahang) * (a > 0 ? 1 : 1 - .52 * (-a) ** 2.2), h = a > 0 ? .088 + a * .070 : .088 + a * (.0945 + m.panjang), z = (a > 0 ? .0465 + a * .031 : .0465 + (-a) ** 1.4 * .0325); return [x, h, z]; }, hull = (s, u, t) => { const q = Math.sin(s), a0 = q > 0 ? 52 - q * 31 : 52 - q * 20, a = (a0 + (180 - a0) * u) * Math.PI / 180, x = Math.sin(a) * Math.cos(s) * (.0815 + t) * (1 + .07 * Math.max(0, -Math.cos(a))), h = .112 + Math.sin(a) * q * (q < 0 ? .122 : .1205 + t), z = -.0125 + Math.cos(a) * (.106 + t); return [x, h, z]; };
    const cangkang = (t, warna, geser, kecil) => { const n = j.rinci ? 13 : 7, baris = []; for (let k = 0; k <= n; k++) { const u = (Math.max(0, k - 1) / (n - 1)) ** 1.35; baris.push(Array.from({ length: L }, (_, i) => { const s = i / L * TAU, e = tepi(s), q = hull(s, u, t), g = halus(0, Math.sin(s) > 0 ? .3 - .2 * Math.sin(s) : .3 - .16 * Math.sin(s), u), p = e.map((v, z) => (v * (z < 1 ? 1 + kecil : 1) + (z === 1 ? Math.sin(s) * kecil * .06 : 0)) * (1 - g) + q[z] * g), d = k === 0 ? -.006 : geser * (1 - g); return { p: [p[0] * (1 + d * 3), DAGU + p[1] + d * Math.sin(s), p[2] + d], w: warna, b: K, u: (384 + 128 + Math.cos(s) * 118 * Math.sin(Math.min(1, u + .25) * 1.57)) / 1024, v: (512 + 20 + (1 - (Math.sin(s) * .5 + .5)) * 150) / 1024 }; })); } j.kisi(baris, { putar: true, balik: true }); };
    j.corak = 0; cangkang(-.001, terang(w, .35), .001, -.03); j.corak = LUKIS.kain; cangkang(.005, w, .0045, .02); j.corak = 0;
    const n = j.rinci ? 34 : 18, lip = (f, k) => s => 1 + k * Math.sin(s * f + .6) + k * .5 * Math.sin(s * (f * 2 + 1)), depan = k => s => -k * Math.max(0, Math.cos(s)) ** 2, bawah = gelap(w, .8), isi = (y, rx, rz, b, x = {}) => ({ p: [0, y, x.z ?? 0], r: [rx, rz], w: x.w ?? w, b, ...x }), dagu = t => s => -t * Math.max(0, Math.cos(s) + .25) / 1.25, rapat = t => s => 1 - t * Math.max(0, Math.cos(s)) ** 1.5;
    const leher = [isi(1.632, .078, .098, K, { z: -.008, g: rapat(.27), y: dagu(.098) }), isi(1.566, .074, .092, K, { z: -.004, g: rapat(.14), y: dagu(.05) })];
    j.kain('kerudung', () => { if (gaya === 2) j.pipa([...leher, isi(1.505, .098, .098, KD, { g: lip(9, .02) }), isi(1.462, .158, .128, D, { g: lip(9, .025) }), isi(1.4, .205, .152, D, { g: lip(9, .025) }), isi(1.31, .226, .168, D, { g: lip(9, .03) }), isi(1.15, .24, .184, D, { g: lip(9, .035), y: depan(.05) }), isi(1.132, .241, .185, D, { g: lip(9, .035), y: depan(.05), w: bawah })], n, { tutupAwal: false });
      else j.pipa([...leher, isi(1.507, .09, .096, KD, { z: .002, g: lip(7, .04) }), isi(1.464, .15, .124, D, { g: lip(7, .035) }), isi(1.402, .198, .148, D, { g: lip(7, .035), y: depan(.03) }), isi(1.325, .208, .158, D, { g: lip(7, .04), y: depan(.075) }), isi(1.31, .209, .159, D, { g: lip(7, .04), y: depan(.075), w: bawah })], n, { tutupAwal: false }); });
    if (gaya === 1) j.kain('kerudung', () => { const ujung = (x, y1, z) => j.lembar([[0, 1.502, .098, .03], [.022, 1.44, .142, .04], [.034, 1.34, .172, .044], [.038, 1.24, .17, .046], [.036, y1, .158, .05]].map(([dx, y, zz, l], k) => [-1, -.5, 0, .5, 1].map(q => [[x * (.02 + dx) + q * l, y + Math.abs(q) * .004 * k, zz + z + Math.cos(q * 5) * .004 * k], D]))
      , w, true); ujung(1, 1.1, .006); j.corak = 0; j.pipa([[-.07, 1.525, -.05], [-.086, 1.508, .03], [-.046, 1.482, .102], [.004, 1.47, .12], [.046, 1.482, .108], [.084, 1.512, .04], [.07, 1.53, -.045]].map((p, i) => ({ p, r: [[.012, .021, .025, .024, .024, .02, .012][i], .010], w: terang(w, i % 2 ? .02 : .07), b: KD })), 9, { acuan: [0, .3, 1] }); });
    if (gaya === 0) j.bola([.036, 1.498, .092], [.0055, .0055, .004], 0xf0d58a, D, { sisi: 7, tinggi: 5 });
  }

  // ---------- pelengkap ----------
  janggut(j, panjang, w, sidik) { const ac = acakTetap(sidik + 5), n = j.rinci ? 15 : 8; for (let b = 0; b < 2; b++) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2, q = Math.abs(a), s = a * 82, p = this.titik(s, .1 + q * .75 + b * .5, .001), e = this.titik(s * .96, 0, .006 + b * .002), tj = (.026 + .012 * ac()) * panjang * (1 - q * .72) * (b ? .9 : 1); j.helai([p[0], DAGU + p[1], p[2]], [e[0] * 1.02, DAGU + e[1] - tj * .2, e[2] + .003], [e[0] * .72, DAGU + e[1] - tj, e[2] * .92 - .004], .0125, w, { u0: ac(), ruas: j.rinci ? 4 : 3, n: [a, 0, 1], tebal: .5 }); } }
  kacamata(j, gaya = 0) { const y = DAGU + this.m.tinggiMata - .001, w = gaya ? 0x7a5a2c : 0x1b1b21, x0 = this.m.jarak + .001, z = x => .0945 - x * x * 5.4, n = j.rinci ? 22 : 10, t = gaya ? .0009 : .0014; j.garis = 0; for (const x of [1, -1]) { const q = []; for (let i = 0; i <= n; i++) { const s = i / n * TAU, e = gaya ? 2 : 3.2, k = (Math.abs(Math.cos(s)) ** e + Math.abs(Math.sin(s)) ** e) ** (-1 / e), a = x * x0 + Math.cos(s) * .0245 * k, b = Math.sin(s) * .0178 * k; q.push({ p: [a, y + b, z(a)], r: [t, t], w, b: K }); } j.pipa(q, 5, { acuan: [0, 0, 1], tutupAwal: false, tutupAkhir: false }); j.pipa([[x * (x0 + .0245), y + .004, z(x0 + .0245)], [x * .0715, y + .004, .045], [x * .0765, y + .001, -.004]].map(p => ({ p, r: [t, t], w, b: K })), 5, { acuan: [0, 1, 0] }); } j.pipa([[-(x0 - .0245), y + .003, z(x0 - .0245)], [0, y + .0055, z(0) + .0005], [x0 - .0245, y + .003, z(x0 - .0245)]].map(p => ({ p, r: [t, t], w, b: K })), 5, { acuan: [0, 1, 0] }); j.garis = 1; }
  peci(j, putih) { const w = putih ? 0xf1eee6 : 0x17161d, e = DAGU + .158, m = putih ? .052 : .083, g = (y, a, z, q = w) => ({ p: [0, e + y, z - .009], r: [a * .0815, a * .105], w: q, b: K }); j.kain(putih ? null : 'kaus', () => j.pipa([g(-.004, .985, 0), g(.011, 1, 0, gelap(w, putih ? .9 : 1.6)), g(.013, .985, -.001), g(m * .7, .95, -.004), g(m, .88, -.006), g(m + .006, .6, -.007, terang(w, .04))], j.rinci ? 28 : 14)); }
  sorban(j) { const S = 0xece6d8, n = j.rinci ? 28 : 14; j.pipa([[.14, .083, .102], [.165, .09, .11], [.2, .082, .1], [.232, .05, .064], [.241, .015, .02]].map(([h, a, b]) => ({ p: [0, DAGU + h, -.01], r: [a, b], w: S, b: K })), n); j.kain('kerudung', () => { for (let k = 0; k < 4; k++) { const q = []; for (let i = 0; i <= n; i++) { const s = i / n * TAU + k; q.push({ p: [Math.sin(s) * (.0865 - k * .004), DAGU + .158 + k * .0175 + Math.sin(s * 1 + k * 2.1) * .01, Math.cos(s) * (.106 - k * .005) - .011], r: [.0155, .0125], w: k % 2 ? gelap(S, .95) : S, b: K }); } j.pipa(q, 7, { acuan: [0, 1, 0], tutupAwal: false, tutupAkhir: false }); } }); }
}
