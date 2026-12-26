// Kota Lama: rumah-rumah ditata otomatis di sepanjang jalan yang berkelok.
import { acakBerbenih, dekatGaris, TAU } from '../inti/mat.js';
import { Kuas, BENTUK } from '../inti/cetak.js';
import { ALUN, JALAN, KOTA } from './peta.js';
import * as B from './bangunan.js';

// Tempat yang dikosongkan untuk bangunan penting: [x, z, setengah lebar, setengah panjang]
const KHUSUS = [[-30, 91, 15, 13], [34, 81, 13, 9], [-6, 153, 12, 6], [6, 6, 12, 6]];

export const jarakJalan = (x, z) => Math.min(...JALAN.map(j => dekatGaris(j.titik, x, z).jarak - j.lebar / 2));

export function bangunKota(cetakDi, tabrakan, hiasan) {
  const acak = acakBerbenih(2026), rumah = [];

  const titikDalam = (r, langkah = 2.2, ciut = 0) => { const h = [], c = Math.cos(r.putar), s = Math.sin(r.putar), a = r.w / 2 - ciut, b = r.d / 2 - ciut, m = Math.ceil(2 * a / langkah), n = Math.ceil(2 * b / langkah); for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const u = -a + 2 * a * i / m, v = -b + 2 * b * j / n; h.push([r.x + u * c + v * s, r.z - u * s + v * c]); } return h; };
  const diDalam = (r, x, z, ciut) => { const dx = x - r.x, dz = z - r.z, c = Math.cos(r.putar), s = Math.sin(r.putar); return Math.abs(dx * c - dz * s) < r.w / 2 - ciut && Math.abs(dx * s + dz * c) < r.d / 2 - ciut; };
  const bebas = r => {
    for (const [x, z] of titikDalam(r)) { if (x < KOTA.x0 + 3 || x > KOTA.x1 - 3 || z < 13 || z > 157 || Math.hypot(x - ALUN.x, z - ALUN.z) < ALUN.r || jarakJalan(x, z) < .1) return false; for (const k of KHUSUS) if (Math.abs(x - k[0]) < k[2] && Math.abs(z - k[1]) < k[3]) return false; }
    const isi = titikDalam(r, 2.2, .5); for (const q of rumah) { if (Math.hypot(q.x - r.x, q.z - r.z) > 16) continue; if (isi.some(([x, z]) => diDalam(q, x, z, .5)) || titikDalam(q, 2.2, .5).some(([x, z]) => diDalam(r, x, z, .5))) return false; }
    return true;
  };

  // 1. rumah yang menghadap jalan dan alun-alun
  const lingkar = { lebar: 0, titik: Array.from({ length: 25 }, (_, i) => [ALUN.x + Math.cos(i / 24 * TAU) * (ALUN.r + .2), ALUN.z + Math.sin(i / 24 * TAU) * (ALUN.r + .2)]), satuSisi: true };
  for (const j of [lingkar, ...JALAN]) for (const sisi of j.satuSisi ? [-1] : [-1, 1]) for (let i = 0; i < j.titik.length - 1; i++) {
    const [ax, az] = j.titik[i], [bx, bz] = j.titik[i + 1], p = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / p, uz = (bz - az) / p, nx = -uz * sisi, nz = ux * sisi;
    for (let s = 0; s < p;) {
      let jadi = null;
      for (const [w0, d0] of [[acak.antara(8, 12), acak.antara(8, 11)], [7, 7.5], [5.2, 5.5]]) { const m = j.lebar / 2 + acak.antara(.25, 1.1) + d0 / 2, r = { x: ax + ux * (s + w0 / 2) + nx * m, z: az + uz * (s + w0 / 2) + nz * m, w: w0, d: d0, putar: Math.atan2(-nx, -nz) }; if (bebas(r)) { jadi = r; break; } }
      if (!jadi) { s += 1.5; continue; }
      const utama = j.lebar > 10 || j.satuSisi; jadi.h = acak.antara(utama ? 8.5 : 5.5, utama ? 14 : 11.5); rumah.push(jadi); s += jadi.w + acak.antara(.05, .5);
      B.rumah(cetakDi(jadi.x, jadi.z), tabrakan, acak, { ...jadi, bertoko: jadi.w > 7.5 && acak.peluang(utama ? .8 : .35) });
    }
  }
  // 2. rumah di belakang, bentuknya sederhana
  for (let z = 18; z < 155; z += 7.5) for (let x = KOTA.x0 + 6; x < KOTA.x1 - 5; x += 7.5) { if (jarakJalan(x, z) > 19) continue; const r = { x: x + acak.antara(-1, 1), z: z + acak.antara(-1, 1), w: acak.antara(6, 8.5), d: acak.antara(6, 8.5), putar: acak.antara(-.2, .2), h: acak.antara(4.5, 9.5), rinci: false }; if (bebas(r)) { rumah.push(r); B.rumah(cetakDi(r.x, r.z), tabrakan, acak, r); } }

  // 3. masjid kota, menaranya, dan khan (pasar beratap)
  B.masjid(cetakDi(-30, 91), tabrakan, { x: -30, z: 92.5, y: 0, w: 22, d: 17, h: 10, putar: Math.PI, rk: 5.4 }); B.menara(cetakDi(-18, 82), tabrakan, -17.4, 0, 81.6, 27, 1.9);
  khan(cetakDi(34, 81), tabrakan, acak, hiasan);

  // 4. gerbang dan tembok kota
  B.gerbang(cetakDi(-6, 153), tabrakan, -5.8, 0, 152, -.05, { lebar: 9, t: 12 }); B.gerbang(cetakDi(6, 6), tabrakan, 5.2, 0, 8, .1, { lebar: 9, t: 12 });
  const T = (a, b) => B.tembok(cetakDi, tabrakan, a, b, 0); T([-13, 152], [-50, 150]); T([1.5, 152], [48, 148]); T([48, 148], [78, 122]); T([-50, 150], [-79, 122]); T([12.6, 7.4], [46, 14]); T([-2.4, 8.8], [-44, 14]); T([-44, 14], [-79, 40]); T([46, 14], [82, 38]);
  for (const [x, z] of [[-50, 150], [48, 148], [78, 122], [-79, 122], [46, 14], [-44, 14], [-79, 40], [82, 38]]) { const k = new Kuas(cetakDi(x, z), x, 0, z); k.tabung(0, -1, 0, 2.6, 9, B.W.batu, { sisi: 14, atas: .94 }); k.tabung(0, 8, 0, 2.8, .6, B.W.krem, { sisi: 14 }); k.bentuk(BENTUK.limas(14), 0, 9.9, 0, 2.7, 2.6, 2.7, B.W.bata); tabrakan.bulat(x, z, 2.6, -1, 8.6); }

  // 5. alun-alun: air mancur yang kini berisi tinta
  const c = cetakDi(ALUN.x, ALUN.z), k = new Kuas(c, ALUN.x, 0, ALUN.z); k.tabung(0, -.2, 0, 4.3, .35, B.W.batu, { sisi: 8 }); k.tabung(0, 0, 0, 3.7, .85, B.W.toska, { sisi: 8 }); k.tabung(0, .85, 0, 3.85, .14, B.W.krem, { sisi: 8 }); k.tabung(0, .4, 0, 3.4, .62, B.W.tinta, { sisi: 8, garis: false, nyala: -.5 }); k.tabung(0, .4, 0, .6, 1.9, B.W.krem, { sisi: 8, atas: .7 }); k.tabung(0, 2.3, 0, 1, .4, B.W.toska, { sisi: 8, atas: 1.6 }); k.tabung(0, 2.6, 0, 1.4, .13, B.W.tinta, { sisi: 8, garis: false, nyala: -.6 }); k.batang([0, 2.6, 0], [0, 3.6, 0], .16, B.W.krem); k.bola(0, 3.85, 0, .34, B.W.emas);
  tabrakan.bulat(ALUN.x, ALUN.z, 3.85, -1, .99); tabrakan.bulat(ALUN.x, ALUN.z, 1.2, 0, 3.4);

  // 6. lapak, peti, guci, lampu, dan untaian fanus
  const tepi = (j, s, sisi, jauh) => { let sisa = s; for (let i = 0; i < j.titik.length - 1; i++) { const [ax, az] = j.titik[i], [bx, bz] = j.titik[i + 1], p = Math.hypot(bx - ax, bz - az); if (sisa <= p) { const ux = (bx - ax) / p, uz = (bz - az) / p; return { x: ax + ux * sisa - uz * sisi * jauh, z: az + uz * sisa + ux * sisi * jauh, putar: Math.atan2(uz * sisi, -ux * sisi), ux, uz }; } sisa -= p; } return null; };
  const utama = JALAN[0]; let n = 0;
  for (let s = 12; s < 150; s += 11.5, n++) { const sisi = n % 2 ? 1 : -1, q = tepi(utama, s, sisi, 4.1); if (!q || Math.hypot(q.x - ALUN.x, q.z - ALUN.z) < 13 || q.z < 16 || q.z > 146) continue; if (Math.min(...JALAN.slice(1).map(j => dekatGaris(j.titik, q.x, q.z).jarak - j.lebar / 2)) > 1.6) B.lapak(cetakDi(q.x, q.z), tabrakan, acak, q.x, q.z, q.putar); }
  for (const a of [.5, 1.15, 2.2, 3.9, 5.2, 5.85]) { const x = ALUN.x + Math.cos(a) * 12.4, z = ALUN.z + Math.sin(a) * 12.4; B.lapak(cetakDi(x, z), tabrakan, acak, x, z, Math.atan2(-Math.cos(a), -Math.sin(a))); }
  for (const j of JALAN) { let p = 0; for (let i = 0; i < j.titik.length - 1; i++) p += Math.hypot(j.titik[i + 1][0] - j.titik[i][0], j.titik[i + 1][1] - j.titik[i][1]);
    for (let s = 7, m = 0; s < p - 4; s += 13, m++) { const sisi = m % 2 ? 1 : -1, q = tepi(j, s, sisi, j.lebar / 2 - .55); if (q.z < 12 || Math.hypot(q.x - ALUN.x, q.z - ALUN.z) < ALUN.r - 2 || JALAN.some(o => o !== j && dekatGaris(o.titik, q.x, q.z).jarak < o.lebar / 2 + .8)) continue; B.tiangLampu(cetakDi(q.x, q.z), tabrakan, q.x, 0, q.z, hiasan.cahaya); }
    for (let s = 3; s < p - 3; s += acak.antara(5, 10)) { const q = tepi(j, s, acak.pilih([-1, 1]), j.lebar / 2 - .3); if (q.z < 12 || jarakJalan(q.x, q.z) < -.9 || Math.hypot(q.x - ALUN.x, q.z - ALUN.z) < ALUN.r - 3) continue; if (acak.peluang(.5)) B.guci(cetakDi(q.x, q.z), tabrakan, acak, q.x, 0, q.z); else { B.peti(cetakDi(q.x, q.z), tabrakan, acak, q.x, 0, q.z); if (acak.peluang(.35)) B.peti(cetakDi(q.x, q.z), tabrakan, acak, q.x, .9, q.z, .7); } }
    for (let s = 9; s < p - 5; s += j.lebar > 10 ? 9 : 14) { const a = tepi(j, s, 1, j.lebar / 2 + .8), b = tepi(j, s + acak.antara(-1.5, 1.5), -1, j.lebar / 2 + .8); if (!a || !b || a.z < 16 || Math.hypot(a.x - ALUN.x, a.z - ALUN.z) < ALUN.r + 2) continue; untaian(cetakDi(a.x, a.z), a, b, acak.antara(5.4, 6.6), acak); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .85, x = ALUN.x + Math.cos(a) * 9.2, z = ALUN.z + Math.sin(a) * 9.2; B.palem(cetakDi(x, z), tabrakan, acak, x, 0, z, acak.antara(5.5, 7.5)); }

  // 7. tangga peti ke atap, supaya atap bisa dijelajahi
  hiasan.atap = tanggaAtap(cetakDi, tabrakan, acak, rumah);
  return rumah;
}

function untaian(cetak, a, b, y, acak) { const k = new Kuas(cetak), n = 7; let p = [a.x, y, a.z]; for (let i = 1; i <= n; i++) { const u = i / n, q = [a.x + (b.x - a.x) * u, y - Math.sin(u * Math.PI) * 1.1, a.z + (b.z - a.z) * u]; k.batang(p, q, .03, B.W.kayuTua, { garis: false, sisi: 3 }); if (i < n && i % 2) B.fanus(k, q[0], q[1] - .45, q[2], .27, acak.pilih([B.W.emas, 0xe8504a, 0x1fa8a0, 0xd65a9a])); p = q; } }

function khan(cetak, tabrakan, acak, hiasan) { // pelataran pasar dengan deretan lengkung
  const x = 34, z = 81, k = new Kuas(cetak, x, 0, z);
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const lx = -10 + i * 5, lz = q * 7.2; k.bentuk(BENTUK.lengkung(5, 5.6, .9, 3.6, 4.3), lx, 0, lz, 1, 1, 1, i % 2 ? B.W.krem : B.W.dinding[1]); for (const e of [-1, 1]) tabrakan.kotak(x + lx + e * 2.15, z + lz, .35, .45, 0, -1, 5.6); tabrakan.kotak(x + lx, z + lz, 2.5, .45, 0, 4.4, 5.6); B.fanus(k, lx, 3.7, lz, .3, acak.pilih([B.W.emas, 0xe8504a, 0x1fa8a0])); }
  for (const q of [-1, 1]) k.kotak(0, 5.6, q * 7.2, 25.4, .35, 1.3, B.W.bata);
  for (let i = 0; i < 4; i++) B.tenda(k, -9 + i * 6, 5.75, 0, 4.4, 14, B.W.kain[i], 0);
  for (const [a, b, r] of [[-7, -4, 0], [0, -4, 0], [7, -4, 0], [-7, 4, Math.PI], [0, 4, Math.PI], [7, 4, Math.PI]]) B.lapak(cetak, tabrakan, acak, x + a, z + b, r);
  hiasan.cahaya.push([x - 6, 0, z, 6], [x + 6, 0, z, 6]);
}

// Mencari rumah rendah di tepi jalan, lalu menyusun peti seperti tangga di depannya.
function tanggaAtap(cetakDi, tabrakan, acak, rumah) {
  const pilihan = rumah.filter(r => r.rinci !== false && r.h < 7.4 && Math.hypot(r.x - ALUN.x, r.z - ALUN.z) > 24).slice(0, 5), hasil = [];
  for (const r of pilihan) {
    const c = Math.cos(r.putar), s = Math.sin(r.putar), tumpuk = Math.ceil((r.h + .4) / 1.05);
    // tumpukan bertingkat menempel di sisi samping muka rumah
    const lebar = 1.15; if (tumpuk * lebar > r.w + 1.5) continue;
    for (let i = 0; i < tumpuk; i++) { const lx = -r.w / 2 + .5 + i * lebar, lz = r.d / 2 + .75, x = r.x + lx * c + lz * s, z = r.z - lx * s + lz * c, t = Math.min(r.h + .2, (i + 1) * 1.05), k = new Kuas(cetakDi(x, z), x, 0, z, r.putar); k.kotak(0, 0, 0, lebar - .04, t, 1.2, i % 2 ? B.W.kayu : 0xb06c40); k.kotak(0, t - .14, 0, lebar + .02, .14, 1.26, B.W.kayuTua, { garis: false }); tabrakan.kotak(x, z, lebar / 2, .6, r.putar, -1, t); }
    hasil.push({ x: r.x + (-r.w / 2 + .5) * c + (r.d / 2 + 2) * s, z: r.z - (-r.w / 2 + .5) * s + (r.d / 2 + 2) * c, h: r.h });
  }
  return hasil;
}
