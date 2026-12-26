// Tuktuk yang disetir sendiri: gas, belok, mundur, pacu, dan menabrak dinding tanpa menembusnya.
import { BATAS } from '../dunia/peta.js';
import { bedaSudut, dekati, jepit } from '../inti/mat.js';

export const SEWA_TUKTUK = 10;
export const PANGKALAN = [{ nama: 'Darrasah', x: -99.4, z: -9.6, arah: Math.PI / 2, warna: 0 }, { nama: 'Hayy Asyir', x: -36.4, z: 47.4, arah: Math.PI, warna: 1 }, { nama: 'Kampus', x: 36, z: -9.4, arah: -Math.PI / 2, warna: 2 }];
// Tujuan penumpang tuktuk: semuanya di tepi jalan
export const ANTARAN = [{ nama: 'Gerbang Darrasah', x: -119, z: -10.6 }, { nama: 'Halte An-Nahhas', x: -52, z: 10.4 }, { nama: 'Gerbang Kampus', x: 60, z: -10.4 }, { nama: 'Imarah 14', x: -47, z: 62.4 }, { nama: 'Ujung Timur', x: 118, z: 10.4 }, { nama: 'Toko Buku Al-Fikr', x: -28, z: 21 }];
const SANTAI = 8.4, PACU = 12.8, MUNDUR = 2.8;

export class Tuktuk {
  constructor(padat, d) { this.padat = padat; Object.assign(this, { x: d.x, z: d.z, arah: d.arah, warna: d.warna, y: 0, v: 0, putar: 0, miring: 0, angguk: 0, pacu: 100, memacu: false, mundur: false, benturan: 0, dekatOrang: false, roda: 0 }); this.y = padat.lantai(this.x, this.z, .4); }
  get berhenti() { return Math.abs(this.v) < .6; }

  // niat = arah yang diinginkan di dunia (seperti berjalan). niat.lari = pacu
  perbarui(dt, niat, orang = [], mobil = []) { this.dekatOrang = false; this.benturan = 0; for (let s = Math.min(dt, .1); s > 1e-5;) { const d = Math.min(s, 1 / 60); this.#langkah(d, niat, orang, mobil); s -= d; } }

  #langkah(dt, niat, orang, mobil) {
    const kuat = Math.min(1, Math.hypot(niat.x, niat.z)), gerak = kuat > .08, d = gerak ? bedaSudut(this.arah, Math.atan2(niat.x, niat.z)) : 0, balik = gerak && Math.abs(d) > (this.mundur ? 1.9 : 2.35); this.mundur = balik && this.v < .8;
    this.memacu = !!niat.lari && gerak && !balik && this.pacu > (this.memacu ? 0 : 12); this.pacu = jepit(this.pacu + (this.memacu ? -24 : 11) * dt, 0, 100);
    let tuju = !gerak ? 0 : balik ? (this.v > .8 ? 0 : -MUNDUR * kuat) : (this.memacu ? PACU : SANTAI) * kuat * (1 - .45 * Math.min(1, Math.abs(d) / 1.7)), rem = !gerak ? 4 : balik ? 12 : 6; const sx = Math.sin(this.arah), cz = Math.cos(this.arah);
    if (this.v > -.2) for (const o of orang) { const dx = o.x - this.x, dz = o.z - this.z, maju = dx * sx + dz * cz; if (maju > 0 && maju < 2.1 + this.v * .62 && Math.abs(dx * cz - dz * sx) < 1.02) { this.dekatOrang = true; tuju = Math.min(tuju, maju < 2.3 ? 0 : 2); rem = 17; } } // mengerem sendiri di depan orang
    this.v = this.v < tuju ? Math.min(tuju, this.v + (this.memacu ? 9 : 5.4) * dt) : Math.max(tuju, this.v - rem * dt);
    const cengkeram = jepit(.3 + Math.abs(this.v) / 3.2, .3, 1), batas = 2.05 - Math.max(0, this.v - 5) * .1, w = gerak && !balik ? jepit(d * 3.4, -batas, batas) * cengkeram : 0; this.putar = dekati(this.putar, w, 8, dt); this.arah += this.putar * dt; this.miring = dekati(this.miring, jepit(this.putar * this.v * .0115, -.13, .13), 6, dt); this.angguk = dekati(this.angguk, jepit((tuju - this.v) * -.012, -.05, .05), 5, dt);
    const lx = this.x, lz = this.z; this.x += Math.sin(this.arah) * this.v * dt; this.z += Math.cos(this.arah) * this.v * dt;
    let kena = false; for (const [maju, r] of [[.78, .55], [0, .64], [-.66, .64]]) { const q = { x: this.x + Math.sin(this.arah) * maju, z: this.z + Math.cos(this.arah) * maju }, ax = q.x, az = q.z; this.padat.dorong(q, r, this.y + .32, this.y + 1.7); for (const m of mobil) { const dx = q.x - m.x, dz = q.z - m.z, a = m.px + r, b = m.pz + r; if (Math.abs(dx) < a && Math.abs(dz) < b) { if (b - Math.abs(dz) < a - Math.abs(dx)) q.z = m.z + Math.sign(dz || 1) * b; else q.x = m.x + Math.sign(dx || 1) * a; } } if (q.x !== ax || q.z !== az) { kena = true; this.x += q.x - ax; this.z += q.z - az; } }
    this.x = jepit(this.x, BATAS.x0 + .6, BATAS.x1 - .6); this.z = jepit(this.z, BATAS.z0 + .6, BATAS.z1 - .6);
    if (kena) { const maju = ((this.x - lx) * Math.sin(this.arah) + (this.z - lz) * Math.cos(this.arah)) / dt, lama = this.v; this.v = this.v >= 0 ? jepit(maju + .3, 0, this.v) : jepit(maju - .3, this.v, 0); this.benturan = Math.max(this.benturan, Math.abs(lama - this.v)); }
    const l = this.padat.lantai(this.x, this.z, this.y); this.y = dekati(this.y, l, 12, dt); this.roda += this.v * dt;
  }
  // Mendorong orang yang berjalan keluar dari badan tuktuk
  dorong(p, r) { const dx = p.x - this.x, dz = p.z - this.z, s = Math.sin(this.arah), c = Math.cos(this.arah), a = dx * c - dz * s, b = dx * s + dz * c, X = .66 + r, Z = 1.32 + r; if (Math.abs(a) >= X || Math.abs(b) >= Z) return false; let u = a, v = b; if (X - Math.abs(a) < Z - Math.abs(b)) u = Math.sign(a || 1) * X; else v = Math.sign(b || 1) * Z; p.x = this.x + u * c + v * s; p.z = this.z - u * s + v * c; return true; }
}
