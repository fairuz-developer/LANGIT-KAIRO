// Menggambar warga. Hanya yang dekat yang tampil, dan yang jauh digerakkan lebih jarang supaya ringan.
import * as T from 'three';
import { buatTubuh } from '../player/tubuh.js';
import { GerakTubuh } from '../player/gerakTubuh.js';

export class TampilWarga {
  constructor(adegan, warga, padat) { this.warga = warga; this.padat = padat; this.badan = new Map(); this.pandang = new T.Frustum(); this.m = new T.Matrix4(); this.bola = new T.Sphere(new T.Vector3(), 1.3); this.giliran = 0; for (const o of warga.isi) { const t = buatTubuh(o.rupa, { ukuran: o.nama ? 384 : 256, jauh: true }), b = { t, g: new GerakTubuh(t), sisa: 0 }; b.g.langkahKaki = () => this.saatLangkah?.(o); t.akar.visible = false; adegan.add(t.akar); this.badan.set(o, b); } }
  perbarui(dt, kamera, mutu, sepi = null) { // sepi: orang di sekitar titik ini disembunyikan
    const c = kamera.position; this.giliran++; this.m.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); this.pandang.setFromProjectionMatrix(this.m);
    const urut = this.warga.isi.filter(o => !o.dalam && !(sepi && Math.hypot(o.x - sepi.x, o.z - sepi.z) < 9)).map(o => [Math.hypot(o.x - c.x, o.z - c.z), o]).sort((a, b) => a[0] - b[0]), tampil = new Set(urut.slice(0, mutu.orang).filter(([d]) => d < Math.min(95, mutu.pandang * .4)).map(q => q[1]));
    let n = 0; for (const [o, b] of this.badan) {
      if (!tampil.has(o)) { b.t.akar.visible = false; continue; } const y = o.ikut ? o.ikut.y : this.padat.lantai(o.x, o.z, o.y || .3, .3); o.y = o.ikut ? y : o.y ? o.y + (y - o.y) * Math.min(1, dt * 12) : y; const d = Math.hypot(o.x - c.x, o.z - c.z); this.bola.center.set(o.x, o.y + .9, o.z); const terlihat = this.pandang.intersectsSphere(this.bola); b.t.akar.visible = d > .95 && (terlihat || d < 14); /* yang menempel di kamera disembunyikan */ b.sisa += dt; n++;
      const jeda = !terlihat ? 6 : d > 45 ? 4 : d > 22 ? 2 : 1; if (this.giliran % jeda === n % jeda) { b.g.perbarui(Math.min(b.sisa, .1), { laju: o.laju, diTanah: true, vy: 0, vyLalu: 0, belok: o.belok, sikap: o.sikap === 'diam' || o.laju > .5 ? null : o.sikap }); b.sisa = 0; }
      const s = Math.sin(o.arah), k = Math.cos(o.arah), maju = o.sikap === 'duduk' ? .06 : 0; b.t.akar.position.set(o.x + s * maju, o.y, o.z + k * maju); b.t.akar.rotation.y = o.arah; b.rinci = d < mutu.orang * (b.rinci ? .52 : .44) + 3; b.t.dekat(b.rinci); b.t.kulit[0].castShadow = d < 30;
    }
  }
}
