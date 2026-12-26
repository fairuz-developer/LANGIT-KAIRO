// Aturan laga melawan haromi: pukulan beruntun, melesat, lempar sandal, dan hentakan. Tidak menggambar apa pun.
// Tidak ada darah: haromi yang kalah jatuh terduduk, lalu lari terbirit-birit.
import { bedaSudut, dekati } from '../inti/mat.js';

export const PUKULAN = [{ lama: .34, kena: .13, sakit: 11, dorong: 2.6 }, { lama: .34, kena: .13, sakit: 13, dorong: 2.8 }, { lama: .52, kena: .22, sakit: 24, dorong: 7.5 }];
const JANGKAU = 1.75, LEBAR = 1.15;
export const JENIS_MUSUH = { haromi: { nyawa: 76, laju: 4.2, sakit: 8, ancang: .52, jeda: 1.15 }, bos: { nyawa: 230, laju: 3.5, sakit: 15, ancang: .72, jeda: 1.25, bos: true } };

export class Laga {
  constructor(padat, acak = Math.random) { this.padat = padat; this.acak = acak; this.musuh = []; this.sandal = null; this.kabar = []; this.runtun = 0; this.sisaRuntun = 0; this.pukulan = null; this.antre = 0; this.kebal = 0; this.jeda = { lesat: 0, sandal: 0, hentak: 0 }; this.kali = { pukul: 1, lesat: 1, sandal: 1, hentak: 0 }; this.gaya = null; this.beruntun = 0; this.lamaBeruntun = 0; }
  get aktif() { return this.musuh.some(m => m.hidup); }
  catat(jenis, op) { this.kabar.push({ jenis, ...op }); }

  mulai(x, z, jumlah, bos = false) {
    this.musuh = []; const n = jumlah + (bos ? 1 : 0); for (let i = 0; i < n; i++) { const J = JENIS_MUSUH[bos && i === 0 ? 'bos' : 'haromi'], a = i / n * Math.PI * 2 + .6, r = n > 1 ? 1.7 : 0, p = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }; this.padat.dorong(p, .4, .5, 1.7); this.musuh.push({ ...p, y: this.padat.lantai(p.x, p.z, .4), arah: a, laju: 0, belok: 0, vx: 0, vz: 0, J, nyawa: J.nyawa, maks: J.nyawa, keadaan: 'jaga', t: 0, tunggu: .6 + this.acak() * 1.2, hidup: true, tampak: true, sakit: 0, sisi: i % 2 ? 1 : -1, asal: { x, z } }); }
  }
  bubar() { this.musuh = []; this.sandal = null; }

  // ---------- perbuatan pemain ----------
  #terdekat(p, jauh, sudut) { let baik = null, nilai = jauh; for (const m of this.musuh) { if (!m.hidup) continue; const d = Math.hypot(m.x - p.x, m.z - p.z), s = Math.abs(bedaSudut(p.arah, Math.atan2(m.x - p.x, m.z - p.z))); if (d < jauh && s < sudut && d + s * .8 < nilai + 2) { nilai = d + s * .8 - 2; baik = m; } } return baik; }
  pukul(p) {
    if (this.pukulan) { if (this.pukulan.t > this.pukulan.P.kena) this.antre = .3; return false; } const n = this.sisaRuntun > 0 ? this.runtun : 0, m = this.#terdekat(p, 3.4, 2.4); if (m) { p.arah = Math.atan2(m.x - p.x, m.z - p.z); const d = Math.hypot(m.x - p.x, m.z - p.z); if (d > 1.25) p.dorongan(Math.sin(p.arah) * (d - 1.1) * 7, Math.cos(p.arah) * (d - 1.1) * 7, .14); }
    this.pukulan = { n, P: PUKULAN[n], t: 0, sudah: false }; this.runtun = (n + 1) % PUKULAN.length; this.sisaRuntun = 0; this.catat('ayun', { n }); return true;
  }
  lesat(p, niat) { if (this.jeda.lesat > 0 || p.tenaga < 14 || p.lelah) return false; const l = Math.hypot(niat.x, niat.z), x = l > .1 ? niat.x / l : Math.sin(p.arah), z = l > .1 ? niat.z / l : Math.cos(p.arah); p.arah = Math.atan2(x, z); p.dorongan(x * 14.5, z * 14.5, .2); p.tenaga -= 14; this.kebal = .34; this.jeda.lesat = 1.1 * this.kali.lesat; this.pukulan = null; this.gaya = { n: 'lesat', t: 0, lama: .3 }; this.catat('lesat'); return true; }
  lempar(p) { if (this.jeda.sandal > 0 || this.sandal) return false; const m = this.#terdekat(p, 16, .9), a = m ? Math.atan2(m.x - p.x, m.z - p.z) : p.arah; p.arah = a; this.sandal = { x: p.x + Math.sin(a) * .5, y: p.y + 1.35, z: p.z + Math.cos(a) * .5, vx: Math.sin(a) * 17, vz: Math.cos(a) * 17, vy: 1.6, t: 0 }; this.jeda.sandal = 2.6 * (1 - .15 * (this.kali.sandal - 1) / .3); this.gaya = { n: 'lempar', t: 0, lama: .4 }; this.catat('lempar'); return true; }
  hentak(p) { if (this.jeda.hentak > 0 || !p.diTanah) return false; this.jeda.hentak = 13; this.kebal = .7; this.gaya = { n: 'hentak', t: 0, lama: .7, nanti: .3 }; this.pukulan = null; return true; }

  #kena(m, sakit, dx, dz, dorong, op = {}) {
    const l = Math.hypot(dx, dz) || 1, berat = m.J.bos ? .35 : 1; m.nyawa -= sakit; m.sakit = 1; m.vx += dx / l * dorong * berat; m.vz += dz / l * dorong * berat; this.beruntun++; this.lamaBeruntun = 2.2; const kalah = m.nyawa <= 0;
    if (kalah) { m.hidup = false; m.nyawa = 0; m.keadaan = 'jatuh'; m.t = 0; } else if (dorong > 6 || !(m.keadaan === 'pukul' || (m.keadaan === 'ancang' && (m.J.bos || m.t > .2)))) { // pukulan ringan tidak menghentikan musuh yang sudah mengayun: menghindarlah
      m.keadaan = dorong > 6 && !m.J.bos ? 'roboh' : 'kena'; m.t = 0; } this.catat('kena', { x: m.x, y: m.y, z: m.z, keras: op.keras ?? dorong > 6, kalah, bos: !!m.J.bos, sakit: Math.round(sakit) });
  }

  // ---------- satu langkah. p = pemain, luka(n) dipanggil kalau pemain terkena ----------
  perbarui(dt, p, luka, benda = null) {
    for (const k in this.jeda) this.jeda[k] = Math.max(0, this.jeda[k] - dt); this.kebal = Math.max(0, this.kebal - dt); this.sisaRuntun = Math.max(0, this.sisaRuntun - dt); if ((this.lamaBeruntun -= dt) < 0) this.beruntun = 0;
    const g = this.gaya; if (g) { g.t += dt; if (g.nanti && g.t > g.nanti) { g.nanti = 0; const R = 4.2 + this.kali.hentak; this.catat('hentak', { x: p.x, z: p.z, R }); for (const m of this.musuh) if (m.hidup) { const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < R) this.#kena(m, (22 + 5 * this.kali.hentak) * this.kali.pukul, m.x - p.x, m.z - p.z, 9); } benda?.(p.x, p.z, R); } if (g.t > g.lama) this.gaya = null; }
    const u = this.pukulan; if (u) { u.t += dt; if (!u.sudah && u.t > u.P.kena) { u.sudah = true; let ada = false; for (const m of this.musuh) if (m.hidup) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); if (d < JANGKAU + (m.J.bos ? .2 : 0) && (d < .7 || Math.abs(bedaSudut(p.arah, Math.atan2(dx, dz))) < LEBAR)) { ada = true; this.#kena(m, u.P.sakit * this.kali.pukul, dx, dz, u.P.dorong); } } if (benda?.(p.x + Math.sin(p.arah) * .8, p.z + Math.cos(p.arah) * .8, .95)) ada = true; if (!ada) this.catat('luput'); } if (u.t > u.P.lama) { this.pukulan = null; this.sisaRuntun = .55; if (this.antre > 0) { this.antre = 0; this.pukul(p); } } } this.antre = Math.max(0, this.antre - dt);
    const s = this.sandal; if (s) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vy -= 6 * dt; s.y += s.vy * dt; const q = { x: s.x, z: s.z }; let usai = s.t > 1.2 || s.y < p.y + .05; this.padat.dorong(q, .1, s.y - .1, s.y + .1); if (Math.hypot(q.x - s.x, q.z - s.z) > .02) { usai = true; this.catat('sandalJatuh', { x: s.x, z: s.z }); } for (const m of this.musuh) if (m.hidup && !usai && Math.hypot(m.x - s.x, m.z - s.z) < .62) { usai = true; this.#kena(m, 12 * this.kali.sandal * this.kali.pukul, s.vx, s.vz, 4.6, { keras: true }); if (m.hidup) m.t = -.5; } if (usai) this.sandal = null; }
    const jaga = this.musuh.filter(m => m.hidup), sibuk = jaga.some(m => m.keadaan === 'ancang' || m.keadaan === 'pukul'); for (const m of this.musuh) this.#pikir(dt, m, p, luka, jaga, sibuk);
  }
  #pikir(dt, m, p, luka, kawan, sibuk) {
    const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 1e-3, J = m.J; m.t += dt; m.sakit = Math.max(0, m.sakit - dt * 4); let tx = 0, tz = 0, arah = Math.atan2(dx, dz);
    if (m.keadaan === 'jatuh') { if (m.t > 1.5) { m.keadaan = 'kabur'; m.t = 0; } } else if (m.keadaan === 'kabur') { arah += Math.PI; tx = Math.sin(arah) * 6.4; tz = Math.cos(arah) * 6.4; if (m.t > 2.6 || !m.tampak) m.tampak = false; }
    else if (m.keadaan === 'roboh') { if (m.t > 1.15) { m.keadaan = 'kejar'; m.tunggu = .5; } } else if (m.keadaan === 'kena') { if (m.t > (J.bos ? .2 : .38)) { m.keadaan = 'kejar'; m.tunggu = Math.max(m.tunggu, .25); } }
    else if (m.keadaan === 'jaga') { if (d < 9) { m.keadaan = 'kejar'; m.t = 0; if (m === kawan[0]) this.catat('tantang', { x: m.x, y: m.y, z: m.z, bos: !!J.bos }); } arah = m.arah; }
    else if (m.keadaan === 'ancang') { if (m.t > J.ancang) { m.keadaan = 'pukul'; m.t = 0; m.vx += dx / d * (J.bos ? 5 : 3.6); m.vz += dz / d * (J.bos ? 5 : 3.6); m.sudah = false; } }
    else if (m.keadaan === 'pukul') { arah = m.arah; if (!m.sudah && m.t > .1) { m.sudah = true; if (d < (J.bos ? 2.1 : 1.6) && Math.abs(bedaSudut(m.arah, Math.atan2(dx, dz))) < 1.2 && p.y - m.y < 1) { if (this.kebal > 0) this.catat('hindar', { x: p.x, y: p.y, z: p.z }); else { this.catat('luka', { x: p.x, y: p.y, z: p.z, bos: !!J.bos }); p.dorongan(dx / d * (J.bos ? 6 : 3.4), dz / d * (J.bos ? 6 : 3.4), .16); this.kebal = .5; luka(J.sakit); } } } if (m.t > .4) { m.keadaan = 'kejar'; m.tunggu = J.jeda * (.7 + this.acak() * .7); m.t = 0; } }
    else { // mengejar: satu orang maju, yang lain berputar mengelilingi pemain
      m.tunggu -= dt; const giliran = !sibuk && m.tunggu <= 0, ideal = giliran ? 1.15 : 2.9, maju = d > ideal + .15 ? 1 : d < ideal - .5 ? -.7 : 0, k = d > 6 ? 1 : giliran ? .95 : .55; tx = dx / d * maju * J.laju * k; tz = dz / d * maju * J.laju * k; if (!giliran && d < 5) { tx += -dz / d * m.sisi * 1.3; tz += dx / d * m.sisi * 1.3; }
      for (const q of kawan) if (q !== m) { const ax = m.x - q.x, az = m.z - q.z, s = Math.hypot(ax, az); if (s < 1.4 && s > 1e-3) { tx += ax / s * 2.4 * (1.4 - s); tz += az / s * 2.4 * (1.4 - s); } } if (giliran && d < 1.5) { m.keadaan = 'ancang'; m.t = 0; this.catat('ancang', { m }); } if (this.acak() < dt * .25) m.sisi *= -1;
    }
    const gesek = Math.exp(-6 * dt); m.vx *= gesek; m.vz *= gesek; m.gx = dekati(m.gx || 0, tx, 9, dt); m.gz = dekati(m.gz || 0, tz, 9, dt); const q = { x: m.x + (m.gx + m.vx) * dt, z: m.z + (m.gz + m.vz) * dt }; this.padat.dorong(q, .34, m.y + .4, m.y + 1.6); if (m.hidup) { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < .72) { const k = .72 / (e || 1); q.x = p.x + (q.x - p.x) * k; q.z = p.z + (q.z - p.z) * k; } } m.laju = Math.hypot(m.gx, m.gz); m.x = q.x; m.z = q.z; m.y = dekati(m.y, this.padat.lantai(m.x, m.z, m.y + .1), 14, dt); const b = bedaSudut(m.arah, arah) * (1 - Math.exp(-(m.keadaan === 'ancang' ? 5 : 10) * dt)); if (!['jatuh', 'roboh', 'kena'].includes(m.keadaan)) { m.arah += b; m.belok = b / dt; } else m.belok = 0;
  }
}
