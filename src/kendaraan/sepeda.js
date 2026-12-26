// Gerak sepeda: mengayuh, menikung, mengerem sendiri di depan orang, dan tidak menembus benda.
import { BATAS } from '../dunia/peta.js';
import { bedaSudut, dekati, jepit } from '../inti/mat.js';

export const HARGA_SEWA = 20, HARGA_SEPEDA = 450, PARKIR = { x: -41.4, z: 60.5, arah: Math.PI / 2 }; // tempat sepeda di depan Imarah 14
export const RODA = .34;
const SANTAI = 6.2, KENCANG = 9.2, KELILING_KAYUH = 5.4; // meter per putaran pedal

export class Sepeda {
  constructor(padat, d) { this.padat = padat; Object.assign(this, { x: d.x, z: d.z, arah: d.arah, y: 0, v: 0, putar: 0, miring: 0, kayuh: 0, roda: 0, mengayuh: false, dekatOrang: false }); this.y = padat.lantai(this.x, this.z, .4); }

  // niat = arah yang diinginkan di dunia. p = pemain (untuk tenaga). orang dan mobil = yang harus dihindari
  perbarui(dt, niat, p, orang = [], mobil = []) { this.dekatOrang = false; for (let s = Math.min(dt, .1); s > 1e-5;) { const d = Math.min(s, 1 / 60); this.#langkah(d, niat, p, orang, mobil); s -= d; } }

  #langkah(dt, niat, p, orang, mobil) {
    const kuat = Math.min(1, Math.hypot(niat.x, niat.z)), gerak = kuat > .08, d = gerak ? bedaSudut(this.arah, Math.atan2(niat.x, niat.z)) : 0, balik = Math.abs(d) > 2.2, kencang = niat.lari && gerak && !p.lelah;
    if (kencang && this.v > 5) { p.tenaga -= 6 * dt; if (p.tenaga <= 0) { p.tenaga = 0; p.lelah = true; } } else { p.tenaga = Math.min(p.batasTenaga, p.tenaga + 18 * dt); if (p.tenaga > 30) p.lelah = false; }
    let tuju = !gerak || (balik && this.v > .8) ? 0 : (kencang ? KENCANG : SANTAI) * kuat * (1 - .5 * Math.min(1, Math.abs(d) / 1.6)), rem = gerak ? (balik ? 9 : 4.5) : 2.4; const sx = Math.sin(this.arah), cz = Math.cos(this.arah);
    const lihat = (o, lebar, jauh) => { const dx = o.x - this.x, dz = o.z - this.z, maju = dx * sx + dz * cz; return maju > 0 && maju < jauh && Math.abs(dx * cz - dz * sx) < lebar; }; // ada sesuatu tepat di depan?
    for (const o of orang) if (lihat(o, .62, 1.3 + this.v * .55)) { this.dekatOrang = true; tuju = Math.min(tuju, lihat(o, .62, 1.25) ? 0 : 1.6); rem = 11; }
    this.v = this.v < tuju ? Math.min(tuju, this.v + (4.2 - this.v * .28) * dt) : Math.max(tuju, this.v - rem * dt); this.mengayuh = gerak && tuju > .4 && this.v <= tuju + .3;
    const batas = this.v < 1 ? 2.8 : jepit(3 - this.v * .2, 1.15, 2.6), w = gerak ? jepit(d * 4.5, -batas, batas) : 0; this.putar = dekati(this.putar, w, 9, dt); this.arah += this.putar * dt; this.miring = dekati(this.miring, jepit(-this.putar * this.v * .032, -.34, .34), 7, dt);
    const lx = this.x, lz = this.z; this.x += Math.sin(this.arah) * this.v * dt; this.z += Math.cos(this.arah) * this.v * dt;
    // roda depan dan badan masing-masing didorong keluar dari benda
    let kena = false; for (const [maju, r] of [[.62, .26], [-.1, .36]]) { const q = { x: this.x + Math.sin(this.arah) * maju, z: this.z + Math.cos(this.arah) * maju }, ax = q.x, az = q.z; this.padat.dorong(q, r, this.y + .3, this.y + 1.6); for (const m of mobil) { const dx = q.x - m.x, dz = q.z - m.z, a = m.px + r, b = m.pz + r; if (Math.abs(dx) < a && Math.abs(dz) < b) { if (b - Math.abs(dz) < a - Math.abs(dx)) q.z = m.z + Math.sign(dz || 1) * b; else q.x = m.x + Math.sign(dx || 1) * a; } } if (q.x !== ax || q.z !== az) { kena = true; this.x += q.x - ax; this.z += q.z - az; } }
    this.x = jepit(this.x, BATAS.x0, BATAS.x1); this.z = jepit(this.z, BATAS.z0, BATAS.z1); if (kena) { const maju = ((this.x - lx) * Math.sin(this.arah) + (this.z - lz) * Math.cos(this.arah)) / dt; this.v = Math.max(0, Math.min(this.v, maju + .4)); }
    const l = this.padat.lantai(this.x, this.z, this.y); this.y = dekati(this.y, l, 14, dt); this.roda += this.v / RODA * dt; if (this.mengayuh) this.kayuh += Math.max(1.4, this.v) / KELILING_KAYUH * Math.PI * 2 * dt;
  }
}
