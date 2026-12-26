// Tinta ajaib yang tumpah dari Menara Naskah: pusaran di langit, genangan, tetesan, dan kabut batas dunia.
import * as T from 'three';
import { bahanTinta, seragam } from '../inti/bahan.js';
import { acakBerbenih, TAU } from '../inti/mat.js';
import { DUNIA, MENARA, BUKIT, JALAN } from './peta.js';
import { tinggiTanah } from './tanah.js';

// Empat unsur tinta: Bara (api), Nil (air), Pasir (tanah), Khamsin (angin)
export const UNSUR = { bara: { nama: 'Bara', warna: 0xff5a36, gelap: 0xa3214a }, nil: { nama: 'Nil', warna: 0x38c6ff, gelap: 0x2250b8 }, pasir: { nama: 'Pasir', warna: 0xffc445, gelap: 0xb5662a }, khamsin: { nama: 'Khamsin', warna: 0x5fe3a8, gelap: 0x17808a } };

function pita(titik, lebar) { // pita mengikuti deretan titik
  const pos = [], uv = [], idx = [], n = titik.length; for (let i = 0; i < n; i++) { const a = titik[Math.max(0, i - 1)], b = titik[Math.min(n - 1, i + 1)], d = new T.Vector3().subVectors(b, a).normalize(), s = new T.Vector3(0, 1, 0).lerp(d.clone().cross(new T.Vector3(0, 1, 0)), .35).normalize(), l = lebar(i / (n - 1)) / 2; for (const q of [-1, 1]) { const p = titik[i].clone().addScaledVector(s, q * l); pos.push(p.x, p.y, p.z); uv.push(i / (n - 1), (q + 1) / 2); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

export class Tinta {
  constructor(adegan) {
    this.bahan = []; const acak = acakBerbenih(41), bahan = o => { const m = bahanTinta(o); m.uniforms.waktu = seragam.waktu; this.bahan.push(m); return m; };
    // 1. pusaran empat warna dari puncak menara
    this.pusaran = new T.Group(); this.pusaran.position.set(MENARA.x, BUKIT.h + 17, MENARA.z);
    Object.values(UNSUR).forEach((u, i) => { const t = [], n = 110; for (let k = 0; k < n; k++) { const v = k / (n - 1), a = i / 4 * TAU + v * TAU * 1.6, r = 1.2 + v * v * 46; t.push(new T.Vector3(Math.cos(a) * r, v ** .8 * 62 + Math.sin(v * 9 + i) * 1.5, Math.sin(a) * r)); } const m = new T.Mesh(pita(t, v => 1.4 + Math.sin(v * Math.PI) * 8), bahan({ warna: u.gelap, tepi: u.warna, pita: true })); m.frustumCulled = false; this.pusaran.add(m); });
    adegan.add(this.pusaran);
    // 2. genangan tinta di jalan
    const g = this.#bercak(acak), ungu = bahan({}); this.genangan = [];
    for (const [x, z, r] of [[-9, 139, 1.5], [5.6, 104, 1.9], [-7, 58, 1.6], [3.5, 33, 1.8], [-46, 109, 1.5], [44, 93, 1.4], [15, -16, 2.2], [47, -51, 2], [-3, -80, 2.4], [16, -112, 3], [27, -116, 2.4], [-50, 60, 1.3], [58, 50, 1.3]]) { const m = new T.Mesh(g, ungu); m.position.set(x, tinggiTanah(x, z) + .05, z); m.rotation.y = acak() * TAU; m.scale.setScalar(r); const e = .8, a = new T.Vector3(tinggiTanah(x - e, z) - tinggiTanah(x + e, z), 2 * e, tinggiTanah(x, z - e) - tinggiTanah(x, z + e)).normalize(); m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), a)); adegan.add(m); this.genangan.push(m); }
    // 3. tetesan yang melayang
    const n = 64, warna = Object.values(UNSUR).map(u => new T.Color(u.warna)), bentuk = new T.SphereGeometry(1, 8, 6); { const p = bentuk.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .2) { const k = 1 - (p.getY(i) - .2) * .85; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * 1.6); } bentuk.computeVertexNormals(); }
    this.tetes = new T.InstancedMesh(bentuk, new T.MeshBasicMaterial({ color: 0xffffff }), n); this.tetes.frustumCulled = false; this.isi = [];
    for (let i = 0; i < n; i++) { const pusat = i < 24 ? [MENARA.x, MENARA.z, 13, BUKIT.h] : i < 38 ? [0, 70, 6, 0] : (() => { const j = acak.pilih(JALAN), k = Math.floor(acak() * (j.titik.length - 1)); return [...j.titik[k], 6, 0]; })(), a = acak() * TAU, r = Math.sqrt(acak()) * pusat[2]; this.isi.push({ x: pusat[0] + Math.cos(a) * r, z: pusat[1] + Math.sin(a) * r, y: pusat[3] + acak.antara(1.4, 6.5), s: acak.antara(.07, .2), f: acak() * TAU }); this.tetes.setColorAt(i, warna[i % 4]); }
    adegan.add(this.tetes);
    // 4. kabut tinta di batas dunia
    this.kabut = new T.Mesh(new T.CylinderGeometry(DUNIA.r + 3, DUNIA.r + 3, 60, 96, 1, true), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, fog: false, uniforms: { waktu: seragam.waktu, malam: seragam.malam, orang: { value: new T.Vector3() } },
      vertexShader: 'varying vec3 vP; varying vec2 vUv; void main(){ vUv = uv; vP = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.); }',
      fragmentShader: `uniform float waktu, malam; uniform vec3 orang; varying vec3 vP; varying vec2 vUv;
        void main(){ float a = vUv.x * 6.2832, ombak = .20 + .05 * sin(a * 22. + waktu * .5) + .035 * sin(a * 47. - waktu * .8) + .02 * sin(a * 91. + waktu); float dekat = 1. - smoothstep(14., 60., distance(vP, orang)); float h = vUv.y - .1 - dekat * .22;
          float s = step(h, ombak) * .42 + step(h, ombak * .72) * .25 + step(h, ombak * .45) * .22; if (s < .01) discard; vec3 c = mix(vec3(.30,.17,.62), vec3(.11,.05,.28), s * 1.1) * (1. - malam * .35); gl_FragColor = vec4(c, s * (.35 + .65 * dekat));
          #include <colorspace_fragment>
        }` })); this.kabut.position.set(DUNIA.x, 22, DUNIA.z); this.kabut.renderOrder = 5; adegan.add(this.kabut);
  }
  #bercak(acak) { const n = 40, pos = [0, 0, 0], uv = [0, 0], idx = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + .16 * Math.sin(a * 3 + 1) + .12 * Math.sin(a * 5 + 4) + .07 * Math.sin(a * 9); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); uv.push(1, 0); idx.push(0, (i + 1) % n + 1, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
  perbarui(dt, orang) {
    this.pusaran.rotation.y -= dt * .12; this.kabut.material.uniforms.orang.value.copy(orang);
    const w = seragam.waktu.value, M = Tinta.#m; this.isi.forEach((q, i) => { const s = q.s * (1 + .12 * Math.sin(w * 3 + q.f)); M.makeScale(s, s * (2 - s / q.s), s); M.setPosition(q.x + Math.sin(w * .4 + q.f) * .5, q.y + Math.sin(w * .9 + q.f) * .45, q.z + Math.cos(w * .35 + q.f) * .5); this.tetes.setMatrixAt(i, M); }); this.tetes.instanceMatrix.needsUpdate = true;
  }
  static #m = new T.Matrix4();
}
