// Mencari hal terdekat yang bisa diajak berinteraksi: orang, bangku, papan bacaan, atau titik lain (pintu kelas, halte, sepeda).
import { bedaSudut } from '../inti/mat.js';
import { BACAAN } from './papanBaca.js';

export class Interaksi {
  constructor(warga, bangku) { this.warga = warga; this.bangku = bangku; this.kini = null; this.titik = []; this.sumber = []; } // titik = [{ x, z, r, buat }], buat() boleh mengembalikan null. sumber = fungsi yang mengembalikan daftar titik saat itu

  perbarui(p, kenal) {
    let baik = null, nilai = Infinity;
    const coba = (x, z, r, buat, berat = 0) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > r) return; const s = Math.abs(bedaSudut(p.arah, Math.atan2(dx, dz))); if (d > .9 && s > 1.7) return; const v = d + s * .55 + berat; if (v < nilai) { const b = buat(); if (b) { nilai = v; baik = b; } } };
    for (const o of this.warga.isi) if (!o.dalam) coba(o.x, o.z, 2.3, () => ({ jenis: 'orang', orang: o, tombol: o.lalu ? 'Sapa' : 'Bicara', label: o.lalu ? 'menyapa' : kenal[o.id] ? `bicara dengan ${o.nama}` : `bicara dengan ${o.peran.toLowerCase()}` }), -.4);
    for (const [x, z, putar] of this.bangku) if (!this.warga.isi.some(o => o.sikap === 'duduk' && Math.hypot(o.x - x, o.z - z) < .6)) coba(x, z, 1.6, () => ({ jenis: 'bangku', x, z, putar, tombol: 'Duduk', label: 'duduk' }));
    for (const b of BACAAN) coba(b.x, b.z, b.r, () => ({ jenis: 'papan', papan: b, tombol: 'Baca', label: b.label.toLowerCase() }));
    for (const t of this.titik) coba(t.x, t.z, t.r, t.buat, t.berat ?? .3); for (const f of this.sumber) for (const t of f()) coba(t.x, t.z, t.r, t.buat, t.berat ?? -.6);
    return this.kini = baik;
  }
}
