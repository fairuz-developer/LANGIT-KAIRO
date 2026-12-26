// Kamera orang ketiga: mengitari pemain, tidak menembus dinding, dan melebar saat berlari.
import * as T from 'three';
import { bedaSudut, campur, dekati, jepit } from '../inti/mat.js';

export class Kamera {
  constructor(tabrakan) { this.kamera = new T.PerspectiveCamera(55, 1, .18, 620); this.tabrakan = tabrakan; this.yaw = 0; this.pitch = .2; this.jauh = 5.4; this.nyata = 5.4; this.pusat = new T.Vector3(); this.lama = 9; this.lariHalus = 0; this.siap = false; this.putaran = 0; this.titik = new T.Vector3(); this.lihat = new T.Vector3(); this.a = new T.Vector3(); this.b = new T.Vector3(); }

  putar(dx, dy) { this.yaw -= dx; this.pitch = jepit(this.pitch + dy, -.75, 1.25); this.lama = 0; this.putaran += Math.abs(dx); }
  zoom(n) { this.jauh = jepit(this.jauh * n, 2.4, 9.5); }
  // tepat di belakang pemain
  belakang(p) { this.yaw = p.arah + Math.PI; this.pitch = .2; this.siap = false; }

  perbarui(dt, p, { ikut = false, layar = 1 } = {}) {
    this.lama += dt; const laju = p.laju;
    if (ikut && this.lama > .7 && laju > 1) { const d = bedaSudut(this.yaw, p.arah + Math.PI); if (Math.abs(d) < 2.5) this.yaw += d * (1 - Math.exp(-dt * .9 * Math.min(1, laju / 4))); this.pitch = dekati(this.pitch, .2, .5, dt); }
    const ty = p.y + 1.38; if (!this.siap) { this.pusat.set(p.x, ty, p.z); this.nyata = this.jauh; this.siap = true; }
    this.pusat.x = dekati(this.pusat.x, p.x, 22, dt); this.pusat.z = dekati(this.pusat.z, p.z, 22, dt); this.pusat.y = dekati(this.pusat.y, ty, p.diTanah ? 9 : 14, dt);
    const c = Math.cos(this.pitch), dx = Math.sin(this.yaw) * c, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * c, bebas = this.tabrakan.sinar(this.pusat.x, this.pusat.y, this.pusat.z, dx, dy, dz, this.jauh), tuju = Math.max(.35, bebas - .05);
    this.nyata = tuju < this.nyata ? dekati(this.nyata, tuju, 30, dt) : dekati(this.nyata, tuju, 4, dt); if (this.nyata > tuju + .35) this.nyata = tuju + .35;
    const k = this.kamera; k.position.set(this.pusat.x + dx * this.nyata, this.pusat.y + dy * this.nyata, this.pusat.z + dz * this.nyata); k.lookAt(this.pusat.x, this.pusat.y + .12, this.pusat.z);
    this.lariHalus = dekati(this.lariHalus, p.berlari ? 1 : 0, 4, dt); this.sudut(layar, this.lariHalus);
  }
  // Kamera percakapan: dari balik bahu pemain, melihat lawan bicara
  bicara(dt, p, o, layar, mulai) {
    const dx = o.x - p.x, dz = o.z - p.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, tegak = layar < 1; if (mulai) { const c = Math.cos(this.yaw - Math.atan2(uz, -ux)); this.sisi = c > 0 ? 1 : -1; this.titik.copy(this.kamera.position); this.lihat.copy(this.pusat); }
    const s = this.sisi, mx = p.x + dx * .45, mz = p.z + dz * .45, y = Math.max(p.y, o.y || 0) + 1.42, jauh = tegak ? 3.1 : 2.35; let qx = -uz * s * .86 - ux * .52, qz = ux * s * .86 - uz * .52; const q = Math.hypot(qx, qz); qx /= q; qz /= q;
    const bebas = Math.max(.9, this.tabrakan.sinar(mx, y, mz, qx, .06, qz, jauh) - .05); this.a.set(mx + qx * bebas, y + bebas * .06, mz + qz * bebas); this.b.set(p.x + dx * .62, y - (tegak ? .7 : .5), p.z + dz * .62);
    this.titik.lerp(this.a, 1 - Math.exp(-5.5 * dt)); this.lihat.lerp(this.b, 1 - Math.exp(-6.5 * dt)); this.kamera.position.copy(this.titik); this.kamera.lookAt(this.lihat); this.nyata = 9; this.sudut(layar);
  }
  sudut(layar, lari = 0) { const k = this.kamera, tegak = layar > 1 ? 52 : campur(72, 52, jepit((layar - .45) / .55, 0, 1)), f = tegak + lari * 7; if (Math.abs(k.fov - f) > .02 || k.aspect !== layar) { k.fov = f; k.aspect = layar; k.updateProjectionMatrix(); } }
}
