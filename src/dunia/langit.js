// Langit, matahari, bulan, awan tipis, kabut debu, dan pergantian siang-malam. Jam-nya sendiri diatur di folder waktu.
import * as T from 'three';
import { seragam } from '../inti/bahan.js';
import { LAPIS_MAKRO } from '../inti/corak.js';
import { campur, halus } from '../inti/mat.js';

// Tiap baris: jam, langit atas, kaki langit (juga warna kabut), kabut di arah matahari, cahaya, kuat cahaya, teduh dari atas, teduh dari tanah, kuat teduh, pencahayaan kamera
const JADWAL = [
  [0, 0x0c1638, 0x2a345c, 0x344274, 0xa9bdf4, 1.5, 0x6478b8, 0x5a4a58, 2.5, 1.06],
  [4.6, 0x141e48, 0x4e4a74, 0x6e5c7e, 0xa9bdf4, 1.2, 0x6a7cba, 0x5a4a5a, 2.4, 1.04],
  [6, 0x6f86ac, 0xe8b18a, 0xffc07a, 0xffb27a, 2.6, 0xa9a6c8, 0xb98a68, 2.13, 1],
  [8, 0x7fa3c4, 0xe9d2b2, 0xffe2b0, 0xffdcae, 4.3, 0xb6c2dc, 0xcfa680, 2.34, .95],
  [12, 0x6f9cc6, 0xe3dac6, 0xfff0d0, 0xfff0d8, 4.9, 0xbccbe4, 0xd2ae86, 2.41, .9],
  [15, 0x7c9fc0, 0xe9d2ae, 0xffe6b0, 0xffe2b0, 4.6, 0xb8c0d8, 0xcfa478, 2.27, .95],
  [16.6, 0x8b93ac, 0xeab78c, 0xffc888, 0xffc184, 4.2, 0xb4aec6, 0xc78f68, 2.13, 1],
  [17.8, 0x7a6f92, 0xe29a78, 0xffab6a, 0xff9f5e, 3.2, 0xa693b2, 0xb47a62, 1.99, 1.05],
  [18.7, 0x3a3a6c, 0xa8687a, 0xd8806a, 0xd98a90, 1, 0x7a70ac, 0x745064, 2.2, 1.06],
  [20, 0x101a3e, 0x323a64, 0x3c4a7a, 0xa9bdf4, 1.5, 0x687cbc, 0x604e5a, 2.5, 1.06],
  [24, 0x0c1638, 0x2a345c, 0x344274, 0xa9bdf4, 1.5, 0x6478b8, 0x5a4a58, 2.5, 1.06],
];

export class Langit {
  constructor(adegan) {
    this.adegan = adegan; this.arah = new T.Vector3(0, 1, 0); this.matahari = new T.Vector3(); this.bulan = new T.Vector3(); this.w = new T.Color(); this.pajanan = 1;
    this.cahaya = new T.DirectionalLight(0xffffff, 2); this.teduh = new T.HemisphereLight(0xffffff, 0xffffff, 1.3); adegan.add(this.cahaya, this.cahaya.target, this.teduh);
    this.u = { atas: seragam.langitAtas, bawah: seragam.kabutWarna, surya: seragam.kabutSurya, corak: seragam.petaCorak, matahari: { value: this.matahari }, bulan: { value: this.bulan }, arah: seragam.arahCahaya, malam: seragam.malam, waktu: seragam.waktu };
    this.kubah = new T.Mesh(new T.SphereGeometry(480, 32, 20), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 atas, bawah, surya, matahari, bulan, arah; uniform float malam, waktu; uniform mediump sampler2DArray corak; varying vec3 vA;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 a = normalize(vA); float siang = 1. - malam, k = max(0., dot(a, arah)); vec3 kaki = mix(bawah, surya, .65 * k * k * k * k), c = mix(kaki, atas, smoothstep(.02, .62, a.y));
          if (a.y > .015) { vec2 q = a.xz / (a.y + .16) * .085 + waktu * .00022; float d = texture(corak, vec3(q * vec2(.55, 1.5), float(${LAPIS_MAKRO}))).r * .62 + texture(corak, vec3(q * vec2(1.9, 5.2) + .3, float(${LAPIS_MAKRO}))).r * .38; float w = smoothstep(.47, .74, d) * smoothstep(.02, .20, a.y); vec3 awan = mix(mix(kaki, vec3(1.), .30) * 1.10, surya * 1.25, k * k * .7); c = mix(c, awan, w * (.72 - .45 * malam)); }
          float r = acos(clamp(dot(a, matahari), -1., 1.)); c += surya * (.55 * exp(-r * 6.) + .5 * exp(-r * 20.)) * siang; c = mix(c, vec3(4., 3.4, 2.4), smoothstep(.036, .030, r) * siang);
          float m = acos(clamp(dot(a, bulan), -1., 1.)), m2 = acos(clamp(dot(a, normalize(bulan + vec3(.022,.018,0.))), -1., 1.)); c += vec3(.10,.13,.24) * exp(-m * 9.) * malam; c = mix(c, vec3(1.,.96,.84), smoothstep(.036, .033, m) * smoothstep(.030, .035, m2) * malam);
          if (malam > .05 && a.y > 0.) { vec2 q = vec2(atan(a.z, a.x) * 30., a.y * 38.), g = floor(q); float b = h(g); vec2 p = fract(q) - .5 - (vec2(h(g + 3.), h(g + 7.)) - .5) * .7; c += vec3(1.,.94,.82) * step(.80, b) * smoothstep(.05 + .04 * h(g + 1.), 0., length(p)) * malam * (.5 + .3 * sin(waktu * (1. + b * 2.) + b * 90.)); }
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.kubah.renderOrder = 10; this.kubah.frustumCulled = false; adegan.add(this.kubah); // digambar terakhir supaya bagian yang tertutup gedung tidak dihitung
  }

  perbarui(dt, j, pusat) {
    let i = 0; while (JADWAL[i + 1][0] < j) i++; const a = JADWAL[i], b = JADWAL[i + 1], t = (j - a[0]) / (b[0] - a[0]), warna = (n, c) => c.setHex(a[n]).lerp(this.w.setHex(b[n]), t);
    warna(1, this.u.atas.value); warna(2, this.u.bawah.value); warna(3, this.u.surya.value); warna(4, this.cahaya.color); warna(6, this.teduh.color); warna(7, this.teduh.groundColor); this.teduh.intensity = campur(a[8], b[8], t); this.pajanan = campur(a[9], b[9], t); seragam.malam.value = 1 - halus(5.2, 6.4, j) + halus(17.9, 19.2, j); seragam.waktu.value += dt;
    // matahari terbit di timur dan terbenam di barat, condong ke selatan seperti di Mesir
    const s = (j - 6) / 12.6 * Math.PI, m = ((j - 18.4 + 24) % 24) / 11.6 * Math.PI; this.matahari.set(Math.cos(s), s > 0 && s < Math.PI ? Math.sin(s) ** .75 : -.4, .55).normalize(); this.bulan.set(Math.cos(m) * .8, Math.max(-.3, Math.sin(m) * .8), .5).normalize();
    const siang = j > 5.6 && j < 18.8; this.arah.copy(siang ? this.matahari : this.bulan); this.arah.y = Math.max(.34, this.arah.y); this.arah.normalize(); seragam.arahCahaya.value.copy(this.arah);
    const redup = halus(0, .35, Math.min(Math.abs(j - 5.6), Math.abs(j - 18.8))); this.cahaya.intensity = campur(a[5], b[5], t) * redup; seragam.warnaCahaya.value.copy(this.cahaya.color).multiplyScalar(this.cahaya.intensity / 3); this.kubah.position.set(pusat.x, 0, pusat.z); this.#ikuti(pusat);
  }

  // Bayangan hanya dihitung di sekitar pemain. Letaknya dikunci ke petak supaya tidak bergetar.
  aturBayangan(ukuran, jangkau) {
    const c = this.cahaya; c.castShadow = ukuran > 0; if (!ukuran) return; c.shadow.mapSize.set(ukuran, ukuran); c.shadow.map?.dispose(); c.shadow.map = null;
    Object.assign(c.shadow.camera, { left: -jangkau, right: jangkau, top: jangkau, bottom: -jangkau, near: 1, far: 260 }); c.shadow.camera.updateProjectionMatrix(); c.shadow.normalBias = .05; c.shadow.bias = -.0006; c.shadow.radius = 2; this.petakBayangan = jangkau * 2 / ukuran * 4;
  }
  #ikuti(p) { const k = this.petakBayangan || 1, x = Math.round(p.x / k) * k, z = Math.round(p.z / k) * k; this.cahaya.target.position.set(x, 0, z); this.cahaya.position.set(x, 0, z).addScaledVector(this.arah, 130); }
}
