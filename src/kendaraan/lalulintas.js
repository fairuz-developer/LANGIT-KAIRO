// Lalu lintas di Jalan An-Nahhas. Mobil menjaga jarak dan berhenti kalau ada orang di depannya.
import { acakBerbenih, dekati } from '../inti/mat.js';
import { UKURAN } from './model.js';

export const UJUNG = 252; // lalu lintas berputar dari ujung ke ujung, di luar batas pemain
export const LAJUR = [{ z: 3.3, arah: 1 }, { z: 7.7, arah: 1 }, { z: -3.3, arah: -1 }, { z: -7.7, arah: -1 }]; // Mesir memakai lajur kanan

export class LaluLintas {
  constructor(benih = 7) {
    const acak = acakBerbenih(benih), jenis = ['sedan', 'mikrobus', 'taksi', 'mikrobus', 'taksi', 'mikrobus', 'sedan', 'mikrobus', 'sedan', 'taksi', 'sedan', 'tuktuk']; // mikrobus di lajur pinggir, supaya mudah dipanggil
    this.mobil = jenis.map((j, i) => { const l = i % 4, b = UKURAN[j]; return { jenis: j, warna: Math.floor(acak() * 4), lajur: l, x: -UJUNG + (Math.floor(i / 4) + acak.antara(.1, .7)) * UJUNG * 2 / 3, z: LAJUR[l].z, arah: LAJUR[l].arah, v: 8, maks: j === 'tuktuk' ? 7 : acak.antara(8.5, 11.5), px: b[1], pz: b[0], tinggi: b[2], tuju: null, lajurTuju: l }; }); // tuju = tempat berhenti (x) kalau sedang dipanggil
  }

  perbarui(dt, orang) {
    if (!(dt > 0)) return; // orang = [{x, z}] yang mungkin sedang menyeberang
    for (const m of this.mobil) {
      if (m.lajurTuju !== m.lajur && !this.mobil.some(o => o !== m && o.lajur === m.lajurTuju && Math.abs(o.x - m.x) < o.px + m.px + 2.5)) m.lajur = m.lajurTuju; m.z = dekati(m.z, LAJUR[m.lajur].z, 1.4, dt);
      let batas = 60; const depan = m.arah * m.x + m.px;
      for (const o of this.mobil) if (o !== m && o.lajur === m.lajur) { let d = m.arah * o.x - o.px - depan; if (d < -UJUNG) d += UJUNG * 2; if (d > -.5) batas = Math.min(batas, d - 2.2); }
      if (m.tuju !== null) { const d = m.arah * (m.tuju - m.x); if (d > -3) batas = Math.min(batas, d - .1); }
      for (const o of orang) if (Math.abs(o.z) < 9.7 && Math.abs(o.z - m.z) < 2.1) { const d = m.arah * o.x - depan; if (d > -m.px * 1.2) batas = Math.min(batas, d - 2.4); }
      const aman = batas <= 0 ? 0 : Math.sqrt(2 * 5.5 * batas); m.v = aman < m.v ? Math.max(aman, m.v - 13 * dt, 0) : Math.min(m.maks, aman, m.v + 2.6 * dt); if (batas <= 0) m.v = dekati(m.v, 0, 20, dt);
      m.x += m.arah * m.v * dt; if (m.arah * m.x > UJUNG) m.x -= m.arah * UJUNG * 2;
    }
  }

  // Pemain tidak bisa menembus mobil. p = {x, z}
  dorong(p, r) { let kena = false; for (const m of this.mobil) { const dx = p.x - m.x, dz = p.z - m.z, a = m.px + r, b = m.pz + r; if (Math.abs(dx) < a && Math.abs(dz) < b) { kena = true; if (b - Math.abs(dz) < a - Math.abs(dx)) p.z = m.z + Math.sign(dz || 1) * b; else p.x = m.x + Math.sign(dx || 1) * a; } } return kena; }
}
