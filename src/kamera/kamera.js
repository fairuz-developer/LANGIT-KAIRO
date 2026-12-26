// Kamera orang ketiga: mengitari pemain, tidak menembus dinding, dan melebar saat berlari.
import * as T from 'three';
import { bedaSudut, campur, dekati, jepit } from '../inti/mat.js';

export class Kamera {
  constructor(tabrakan) { this.kamera = new T.PerspectiveCamera(55, 1, .18, 620); this.tabrakan = tabrakan; this.yaw = 0; this.pitch = .2; this.jauh = 5.4; this.nyata = 5.4; this.pusat = new T.Vector3(); this.lama = 9; this.lariHalus = 0; this.siap = false; this.putaran = 0; this.guncang = 0; this.tenang = matchMedia?.('(prefers-reduced-motion: reduce)').matches; this.titik = new T.Vector3(); this.lihat = new T.Vector3(); this.a = new T.Vector3(); this.b = new T.Vector3(); }

  putar(dx, dy) { this.yaw -= dx; this.pitch = jepit(this.pitch + dy, -.75, 1.25); this.lama = 0; this.putaran += Math.abs(dx); }
  zoom(n) { this.jauh = jepit(this.jauh * n, 2.4, 9.5); }
  // tepat di belakang pemain
  belakang(p) { this.yaw = p.arah + Math.PI; this.pitch = .2; this.siap = false; }

  perbarui(dt, p, { ikut = false, layar = 1, miring = .2 } = {}) {
    this.lama += dt; const laju = p.laju;
    if (ikut && this.lama > .7 && laju > 1) { const d = bedaSudut(this.yaw, p.arah + Math.PI); if (Math.abs(d) < 2.5) this.yaw += d * (1 - Math.exp(-dt * .9 * Math.min(1, laju / 4))); this.pitch = dekati(this.pitch, miring, .5, dt); }
    const ty = p.y + 1.38; if (!this.siap) { this.pusat.set(p.x, ty, p.z); this.nyata = this.jauh; this.siap = true; }
    this.pusat.x = dekati(this.pusat.x, p.x, 22, dt); this.pusat.z = dekati(this.pusat.z, p.z, 22, dt); this.pusat.y = dekati(this.pusat.y, ty, p.diTanah ? 9 : 14, dt);
    const c = Math.cos(this.pitch), dx = Math.sin(this.yaw) * c, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * c, bebas = this.tabrakan.sinar(this.pusat.x, this.pusat.y, this.pusat.z, dx, dy, dz, this.jauh), tuju = Math.max(.35, bebas - .05);
    this.nyata = tuju < this.nyata ? dekati(this.nyata, tuju, 30, dt) : dekati(this.nyata, tuju, 4, dt); if (this.nyata > tuju + .35) this.nyata = tuju + .35;
    const k = this.kamera, q = { x: this.pusat.x + dx * this.nyata, z: this.pusat.z + dz * this.nyata }, y = this.pusat.y + dy * this.nyata; if (this.nyata > .9) this.tabrakan.dorong(q, .27, y - .06, y + .06); k.position.set(q.x, y, q.z); /* sedikit menjauh dari dinding di samping */ if (this.guncang > .004) { const g = this.tenang ? 0 : this.guncang; k.position.x += (Math.random() - .5) * g; k.position.y += (Math.random() - .5) * g; k.position.z += (Math.random() - .5) * g; this.guncang *= Math.exp(-9 * dt); } k.lookAt(this.pusat.x, this.pusat.y + .12, this.pusat.z);
    this.lariHalus = dekati(this.lariHalus, p.berlari ? 1 : 0, 4, dt); this.sudut(layar, this.lariHalus);
  }
  // Kamera percakapan: dari balik bahu pemain, melihat lawan bicara
  bicara(dt, p, o, layar, mulai) {
    const dx = o.x - p.x, dz = o.z - p.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, tegak = layar < 1; if (mulai) { const c = Math.cos(this.yaw - Math.atan2(uz, -ux)); this.sisi = c > 0 ? 1 : -1; this.titik.copy(this.kamera.position); this.lihat.copy(this.pusat); }
    const s = this.sisi, mx = p.x + dx * .45, mz = p.z + dz * .45, y = Math.max(p.y, o.y || 0) + 1.42, jauh = tegak ? 3.1 : 2.35; let qx = -uz * s * .86 - ux * .52, qz = ux * s * .86 - uz * .52; const q = Math.hypot(qx, qz); qx /= q; qz /= q;
    const bebas = Math.max(.9, this.tabrakan.sinar(mx, y, mz, qx, .06, qz, jauh) - .05); this.a.set(mx + qx * bebas, y + bebas * .06, mz + qz * bebas); this.b.set(p.x + dx * .62, y - (tegak ? .7 : .5), p.z + dz * .62);
    this.titik.lerp(this.a, 1 - Math.exp(-5.5 * dt)); this.lihat.lerp(this.b, 1 - Math.exp(-6.5 * dt)); this.kamera.position.copy(this.titik); this.kamera.lookAt(this.lihat); this.nyata = 9; this.sudut(layar);
  }
  // Kamera perkara: dua orang dari samping, digeser supaya tidak tertutup panel. c = titik tengah, arah = garis antara keduanya
  perkara(dt, c, arah, layar, mulai) {
    const tegak = layar < 1, jauh = tegak ? 4.3 : 3.7, y = c.y + 1.3; if (mulai) { let baik = -1; for (const [s, w] of [[0, 1.3], [.5, 1.15], [-.5, 1.15], [Math.PI, 1.3], [Math.PI + .5, 1.15], [Math.PI - .5, 1.15]]) { const a = arah + s, n = Math.min(jauh, this.tabrakan.sinar(c.x, y, c.z, Math.sin(a), .08, Math.cos(a), jauh + .4)) * w; if (n > baik) { baik = n; this.sisiPerkara = a; } } this.titik.copy(this.kamera.position); this.lihat.copy(this.pusat); }
    const a = this.sisiPerkara, d = Math.max(1.6, Math.min(jauh, this.tabrakan.sinar(c.x, y, c.z, Math.sin(a), .08, Math.cos(a), jauh + .4) - .3)), g = tegak ? 0 : d * .27, kx = Math.cos(a), kz = -Math.sin(a); this.a.set(c.x + Math.sin(a) * d + kx * g, y + d * .08, c.z + Math.cos(a) * d + kz * g); this.b.set(c.x + kx * g, y - (tegak ? d * .3 : .22), c.z + kz * g);
    this.titik.lerp(this.a, 1 - Math.exp(-4.5 * dt)); this.lihat.lerp(this.b, 1 - Math.exp(-5.5 * dt)); this.kamera.position.copy(this.titik); this.kamera.lookAt(this.lihat); this.nyata = 9; this.sudut(layar);
  }
  // Kamera lemari: dari depan tokoh, dari arah yang paling lapang
  lemari(p, layar) { const tegak = layar < 1, j = tegak ? 4.2 : 3.4, y = p.y + 1; let baik = -1, a = 0; for (let i = 0; i < 12; i++) { const s = i * Math.PI / 6, n = this.tabrakan.sinar(p.x, y, p.z, Math.sin(s), .05, Math.cos(s), j + .5) - Math.abs(bedaSudut(p.arah, s)) * .2; if (n > baik) { baik = n; a = s; } } this.arahLemari = a; const d = Math.min(j, this.tabrakan.sinar(p.x, y, p.z, Math.sin(a), .05, Math.cos(a), j + .5) - .25), g = tegak ? 0 : d * .3; this.kamera.position.set(p.x + Math.sin(a) * d + Math.cos(a) * g, y + .25, p.z + Math.cos(a) * d - Math.sin(a) * g); this.kamera.lookAt(p.x + Math.cos(a) * g, y - (tegak ? d * .24 : .02), p.z - Math.sin(a) * g); this.siap = false; this.sudut(layar); return a; }
  sudut(layar, lari = 0) { const k = this.kamera, tegak = layar > 1 ? 52 : campur(72, 52, jepit((layar - .45) / .55, 0, 1)), f = tegak + lari * 7; if (Math.abs(k.fov - f) > .02 || k.aspect !== layar) { k.fov = f; k.aspect = layar; k.updateProjectionMatrix(); } }
}
