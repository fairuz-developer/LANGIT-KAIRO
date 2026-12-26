// Kamera orang ketiga: mengitari pemain, tidak menembus dinding, dan melebar saat berlari.
import * as T from 'three';
import { bedaSudut, campur, dekati, jepit } from '../inti/mat.js';

export class Kamera {
  constructor(tabrakan) { this.kamera = new T.PerspectiveCamera(55, 1, .12, 620); this.tabrakan = tabrakan; this.yaw = 0; this.pitch = .2; this.jauh = 5.4; this.nyata = 5.4; this.pusat = new T.Vector3(); this.lama = 9; this.lariHalus = 0; this.siap = false; this.putaran = 0; }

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
  sudut(layar, lari = 0) { const k = this.kamera, tegak = layar > 1 ? 52 : campur(72, 52, jepit((layar - .45) / .55, 0, 1)), f = tegak + lari * 7; if (Math.abs(k.fov - f) > .02 || k.aspect !== layar) { k.fov = f; k.aspect = layar; k.updateProjectionMatrix(); } }
}
