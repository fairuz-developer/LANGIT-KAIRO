// Badan untuk tokoh yang muncul sesaat: haromi dan warga yang sedang berurusan. Dibuat saat pertama kali diperlukan.
import { buatTubuh } from '../player/tubuh.js';
import { GerakTubuh } from '../player/gerakTubuh.js';
import { dekati } from '../inti/mat.js';

export class Boneka {
  constructor(adegan, rupa) { this.t = buatTubuh(rupa, { ukuran: 256, jauh: true }); this.g = new GerakTubuh(this.t); this.rebah = 0; this.sisa = 0; this.t.akar.rotation.order = 'YXZ'; this.t.akar.visible = false; adegan.add(this.t.akar); }
  sembunyi() { this.t.akar.visible = false; }
  // k = { x, y, z, arah, laju, belok, sikap, aksi, rebah }
  atur(dt, k, kamera) {
    const d = Math.hypot(k.x - kamera.position.x, k.z - kamera.position.z), a = this.t.akar; a.visible = d < 85; if (!a.visible) return; this.rebah = dekati(this.rebah, k.rebah ? 1 : 0, k.rebah ? 11 : 6, dt); this.sisa += dt; if (d < 24 || (this.giliran = !this.giliran)) { this.g.perbarui(Math.min(this.sisa, .1), { laju: k.laju || 0, diTanah: true, vy: 0, vyLalu: 0, belok: k.belok || 0, sikap: k.sikap, aksi: k.rebah ? { n: 'rebah', u: 1 } : k.aksi }); this.sisa = 0; }
    a.position.set(k.x, k.y + this.rebah * .13, k.z); a.rotation.set(-this.rebah * 1.5, k.arah, 0); this.t.dekat(d < 13); this.t.kulit[0].castShadow = d < 30;
  }
}
export const RUPA_HAROMI = [
  { jk: 'L', kulit: 2, wajah: 2, mata: 3, alis: 4, hidung: 3, mulut: 1, iris: 0, rambut: 3, baju: 2, warnaBaju: 7, warnaBawah: 1, cukur: .9, tas: false, badan: 1, tinggi: 1, sidik: 401 },
  { jk: 'L', kulit: 1, wajah: 4, mata: 4, alis: 4, hidung: 2, mulut: 2, iris: 1, rambut: 2, baju: 3, warnaBaju: 3, warnaBawah: 4, cukur: .7, tas: false, badan: 0, tinggi: 2, sidik: 402 },
  { jk: 'L', kulit: 3, wajah: 1, mata: 3, alis: 2, hidung: 4, mulut: 1, iris: 0, rambut: 0, baju: 2, warnaBaju: 5, warnaBawah: 2, janggut: .5, tas: false, badan: 2, tinggi: 0, sidik: 403 },
];
export const RUPA_KARKUR = { jk: 'L', kulit: 2, wajah: 3, mata: 4, alis: 4, hidung: 4, mulut: 1, iris: 0, rambut: 3, baju: 2, warnaBaju: 3, warnaBawah: 1, kumis: true, janggut: .9, tas: false, badan: 2, tinggi: 2, sidik: 404 };
