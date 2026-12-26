// Benda padat: kotak (boleh miring) dan tabung. Dipakai pemain, kamera, dan nanti musuh serta NPC.
import { jepit } from '../inti/mat.js';
import { tinggiTanah } from './tanah.js';

const PETAK = 8, kunci = (i, j) => (i + 512) * 1024 + j + 512;

export class Tabrakan {
  constructor() { this.petak = new Map(); this.semua = []; this.jumlah = 0; this.cap = 0; }

  kotak(x, z, px, pz, putar, y0, y1) { return this.#daftar({ x, z, px, pz, c: Math.cos(putar), s: Math.sin(putar), y0, y1, jauh: Math.hypot(px, pz), cap: 0 }); }
  bulat(x, z, r, y0, y1) { return this.#daftar({ x, z, r, y0, y1, jauh: r, cap: 0 }); }

  #daftar(b) {
    this.jumlah++; this.semua.push(b);
    for (let i = Math.floor((b.x - b.jauh) / PETAK); i <= Math.floor((b.x + b.jauh) / PETAK); i++) for (let j = Math.floor((b.z - b.jauh) / PETAK); j <= Math.floor((b.z + b.jauh) / PETAK); j++) {
      const k = kunci(i, j); let isi = this.petak.get(k); if (!isi) this.petak.set(k, isi = []); isi.push(b);
    }
    return b;
  }

  // Memanggil fungsi untuk tiap benda di sekitar titik, masing-masing sekali.
  sekitar(x, z, r, fungsi) {
    const cap = ++this.cap;
    for (let i = Math.floor((x - r) / PETAK); i <= Math.floor((x + r) / PETAK); i++) for (let j = Math.floor((z - r) / PETAK); j <= Math.floor((z + r) / PETAK); j++) {
      const isi = this.petak.get(kunci(i, j)); if (!isi) continue;
      for (const b of isi) if (b.cap !== cap) { b.cap = cap; fungsi(b); }
    }
  }

  #diAtas(b, x, z, tepi) {
    const dx = x - b.x, dz = z - b.z;
    if (b.r) return dx * dx + dz * dz < (b.r + tepi) ** 2;
    return Math.abs(dx * b.c - dz * b.s) < b.px + tepi && Math.abs(dx * b.s + dz * b.c) < b.pz + tepi;
  }

  // Tinggi pijakan di bawah kaki: tanah atau bagian atas benda yang masih bisa dilangkahi.
  lantai(x, z, kaki, langkah = .38) {
    let y = tinggiTanah(x, z);
    this.sekitar(x, z, .2, b => { if (b.y1 <= kaki + langkah && b.y1 > y && this.#diAtas(b, x, z, .12)) y = b.y1; });
    return y;
  }

  // Langit-langit terdekat di atas kepala.
  atap(x, z, kepala) {
    let y = Infinity;
    this.sekitar(x, z, .2, b => { if (b.y0 >= kepala - .05 && b.y0 < y && this.#diAtas(b, x, z, .1)) y = b.y0; });
    return y;
  }

  // Mendorong lingkaran keluar dari benda. p = {x, z}. Mengembalikan true kalau menyentuh sesuatu.
  dorong(p, r, y0, y1) {
    let kena = false;
    for (let ulang = 0; ulang < 3; ulang++) {
      let gerak = false;
      this.sekitar(p.x, p.z, r, b => {
        if (b.y1 <= y0 || b.y0 >= y1) return;
        const dx = p.x - b.x, dz = p.z - b.z;
        if (b.r) { const d = Math.hypot(dx, dz), m = b.r + r; if (d < m) { const k = d > 1e-5 ? m / d : 0; p.x = b.x + (k ? dx * k : m); p.z = b.z + dz * k; gerak = true; } return; }
        let lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
        const qx = jepit(lx, -b.px, b.px), qz = jepit(lz, -b.pz, b.pz), ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
        if (d >= r) return;
        if (d > 1e-5) { lx = qx + ex / d * r; lz = qz + ez / d * r; }
        else if (b.px - Math.abs(lx) < b.pz - Math.abs(lz)) lx = Math.sign(lx || 1) * (b.px + r);
        else lz = Math.sign(lz || 1) * (b.pz + r);
        p.x = b.x + lx * b.c + lz * b.s; p.z = b.z - lx * b.s + lz * b.c; gerak = true;
      });
      if (!gerak) break; kena = true;
    }
    return kena;
  }

  // Jarak sinar sampai menabrak benda atau tanah. Dipakai kamera supaya tidak menembus dinding.
  sinar(ox, oy, oz, dx, dy, dz, maks, tebal = .22) {
    let t = maks;
    this.sekitar(ox + dx * maks / 2, oz + dz * maks / 2, maks / 2 + 1, b => {
      let a = 0, z = t;
      const iris = (o, d, lo, hi) => { if (Math.abs(d) < 1e-7) { if (o < lo || o > hi) z = -1; return; } let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; if (p > a) a = p; if (q < z) z = q; };
      iris(oy, dy, b.y0 - tebal, b.y1 + tebal);
      const px = ox - b.x, pz = oz - b.z;
      if (b.r) {
        const r = b.r + tebal, A = dx * dx + dz * dz, B = px * dx + pz * dz, C = px * px + pz * pz - r * r, D = B * B - A * C;
        if (D < 0 || A < 1e-9) return; const q = Math.sqrt(D); a = Math.max(a, (-B - q) / A); z = Math.min(z, (-B + q) / A);
      } else { iris(px * b.c - pz * b.s, dx * b.c - dz * b.s, -b.px - tebal, b.px + tebal); iris(px * b.s + pz * b.c, dx * b.s + dz * b.c, -b.pz - tebal, b.pz + tebal); }
      if (a <= z && a < t && a > 0) t = a;
    });
    for (let s = .5; s < t; s += .5) if (oy + dy * s < tinggiTanah(ox + dx * s, oz + dz * s) + tebal) return Math.max(0, s - .5);
    return t;
  }
}
