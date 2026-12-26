// Langit, matahari, bulan, awan, dan pergantian siang-malam.
import * as T from 'three';
import { seragam } from '../inti/bahan.js';
import { acakBerbenih, campur, halus, TAU } from '../inti/mat.js';
import { BENTUK } from '../inti/cetak.js';

// Tiap baris: jam, langit atas, kaki langit, warna cahaya, kuat cahaya, teduh dari atas, teduh dari tanah, kuat teduh
const JADWAL = [
  [0, 0x1b1560, 0x5a48b4, 0xa9bcff, 1.15, 0x7f7cf0, 0x5b48a8, 1.5],
  [4.6, 0x271c6e, 0x8a5cb4, 0xa9bcff, .9, 0x8878e4, 0x6a4aa0, 1.5],
  [6, 0x4a7fe6, 0xffb98c, 0xffc08a, 1.6, 0xc4aef6, 0xe89c94, 1.7],
  [8, 0x1c96f0, 0xd8f3ff, 0xffedc8, 2.25, 0xc6cdff, 0xf4c4a4, 1.85],
  [12, 0x1187ee, 0xd0f2ff, 0xfff6e2, 2.45, 0xc8d6ff, 0xf6cfa8, 1.9],
  [15.5, 0x1b90ee, 0xdcf3ff, 0xfff0cc, 2.35, 0xc6ccff, 0xf4c6a2, 1.85],
  [17.2, 0x4d6be0, 0xffc08e, 0xffc27e, 2, 0xcbaaf0, 0xea9c90, 1.75],
  [18.7, 0x3a2c92, 0xe070a0, 0xe39ade, .7, 0x9d84ea, 0x945ca6, 1.6],
  [20, 0x1f1868, 0x6550bc, 0xa9bcff, 1.05, 0x8480ee, 0x604aa8, 1.5],
  [24, 0x1b1560, 0x5a48b4, 0xa9bcff, 1.15, 0x7f7cf0, 0x5b48a8, 1.5],
];

export class Langit {
  constructor(adegan) {
    this.adegan = adegan; this.jam = 16; this.jalan = true; this.menitPerHari = 14;
    this.cahaya = new T.DirectionalLight(0xffffff, 2); this.teduh = new T.HemisphereLight(0xffffff, 0xffffff, 1.3); this.cahaya.target = new T.Object3D(); adegan.add(this.cahaya, this.cahaya.target, this.teduh);
    adegan.fog = new T.Fog(0xffffff, 60, 330); this.arah = new T.Vector3(0, 1, 0); this.matahari = new T.Vector3(); this.bulan = new T.Vector3();
    this.u = { atas: { value: new T.Color() }, bawah: { value: new T.Color() }, matahari: { value: this.matahari }, bulan: { value: this.bulan }, malam: seragam.malam, waktu: seragam.waktu };
    this.kubah = new T.Mesh(new T.SphereGeometry(480, 32, 20), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 atas, bawah, matahari, bulan; uniform float malam, waktu; varying vec3 vA;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 a = normalize(vA); float t = smoothstep(-.02, .62, a.y); float n = 9., s = t * n, k = (floor(s) + smoothstep(.35, .65, fract(s))) / n;
          vec3 c = mix(bawah, atas, pow(clamp(k, 0., 1.), .7));
          float d = dot(a, matahari), siang = 1. - malam; // matahari bergerigi seperti stempel tinta
          vec3 u = normalize(cross(matahari, vec3(0.,0.,1.))), v = cross(matahari, u); float sud = atan(dot(a,u), dot(a,v)), r = acos(clamp(d, -1., 1.));
          c = mix(c, mix(bawah, vec3(1.,.93,.7), .6), step(r, .125 + .012 * sin(sud * 16. + waktu * .25)) * .5 * siang); c = mix(c, vec3(1.,.95,.72), step(r, .075) * siang);
          float m = acos(clamp(dot(a, bulan), -1., 1.)), m2 = acos(clamp(dot(a, normalize(bulan + vec3(.028,.022,0.))), -1., 1.)); c = mix(c, vec3(1.,.97,.85), step(m, .06) * step(.05, m2) * malam);
          if (malam > .05 && a.y > 0.) { vec2 q = vec2(atan(a.z, a.x) * 26., a.y * 34.), g = floor(q); float b = h(g); vec2 p = fract(q) - .5 - (vec2(h(g + 3.), h(g + 7.)) - .5) * .6; float z = step(.86, b) * step(abs(p.x) * 1.4 + abs(p.y), .05 + .07 * h(g + 1.)) ; c = mix(c, vec3(1.,.95,.8), z * malam * (.55 + .45 * sin(waktu * (1. + b * 2.) + b * 90.))); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); this.kubah.renderOrder = -10; this.kubah.frustumCulled = false; adegan.add(this.kubah);
    this.#awan(); this.w = [new T.Color(), new T.Color()]; this.perbarui(0, { x: 0, y: 0, z: 0 });
  }

  #awan() {
    const acak = acakBerbenih(5), n = 11, isi = 7, bahan = new T.MeshBasicMaterial({ fog: false }); bahan.onBeforeCompile = s => {
      s.uniforms.terang = this.uAwan = { value: new T.Color(0xffffff) }; s.uniforms.gelap = this.uAwan2 = { value: new T.Color(0xcfd8ff) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = normal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; uniform vec3 terang, gelap;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(gelap, terang, smoothstep(-.12, -.02, vT));'); };
    this.awan = new T.InstancedMesh(BENTUK.bola(12), bahan, n * isi); this.awan.frustumCulled = false; this.bagian = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + acak.antara(-.2, .2), r = acak.antara(250, 330), y = acak.antara(75, 135), u = acak.antara(.8, 1.7); for (let j = 0; j < isi; j++) { const q = (j - (isi - 1) / 2) * 9 * u; this.bagian.push({ a, r, y, q, s: (15 - Math.abs(j - 3) * 3.2) * u * acak.antara(.8, 1.1), d: acak.antara(-3, 3), laju: .0016 }); } }
    this.adegan.add(this.awan);
  }

  perbarui(dt, pusat) {
    if (this.jalan) this.jam = (this.jam + dt * 24 / (this.menitPerHari * 60)) % 24;
    const j = this.jam; let i = 0; while (JADWAL[i + 1][0] < j) i++; const a = JADWAL[i], b = JADWAL[i + 1], t = (j - a[0]) / (b[0] - a[0]), warna = (n, c) => c.setHex(a[n]).lerp(this.w[0].setHex(b[n]), t);
    warna(1, this.u.atas.value); warna(2, this.u.bawah.value); warna(3, this.cahaya.color); warna(5, this.teduh.color); warna(6, this.teduh.groundColor); this.teduh.intensity = campur(a[7], b[7], t);
    const malam = 1 - halus(5.2, 6.4, j) + halus(18, 19.2, j); seragam.malam.value = malam; seragam.waktu.value += dt;
    const s = (j - 6) / 12.6 * Math.PI, m = ((j - 18.4 + 24) % 24) / 11.6 * Math.PI; // matahari terbit di timur, terbenam di barat
    this.matahari.set(Math.cos(s), s > 0 && s < Math.PI ? Math.sin(s) ** .7 * 1.25 : -.4, .42).normalize(); this.bulan.set(Math.cos(m) * .8, Math.max(-.3, Math.sin(m) * .8), .5).normalize();
    const siang = j > 5.6 && j < 18.8; this.arah.copy(siang ? this.matahari : this.bulan); this.arah.y = Math.max(.32, this.arah.y); this.arah.normalize();
    const ganti = Math.min(Math.abs(j - 5.6), Math.abs(j - 18.8)); this.cahaya.intensity = campur(a[4], b[4], t) * halus(0, .35, ganti);
    this.adegan.fog.color.copy(this.u.bawah.value).lerp(this.u.atas.value, .12); this.kubah.position.set(pusat.x, 0, pusat.z);
    if (this.uAwan) { this.uAwan.value.set(0xffffff).lerp(this.u.bawah.value, .25 + malam * .5); this.uAwan2.value.copy(this.u.bawah.value).lerp(this.u.atas.value, .45); }
    const M = Langit.#m; this.bagian.forEach((q, n) => { const A = q.a + seragam.waktu.value * q.laju; M.makeScale(q.s, q.s * .62, q.s * .8); M.setPosition(pusat.x + Math.cos(A) * q.r - Math.sin(A) * q.q, q.y + q.d, pusat.z + Math.sin(A) * q.r + Math.cos(A) * q.q); this.awan.setMatrixAt(n, M); }); this.awan.instanceMatrix.needsUpdate = true;
  }
  static #m = new T.Matrix4();

  // Bayangan hanya dihitung di sekitar pemain. Letaknya dikunci ke petak supaya tidak bergetar.
  aturBayangan(ukuran, jangkau) {
    const c = this.cahaya; c.castShadow = ukuran > 0; if (!ukuran) return; c.shadow.mapSize.set(ukuran, ukuran); c.shadow.map?.dispose(); c.shadow.map = null;
    Object.assign(c.shadow.camera, { left: -jangkau, right: jangkau, top: jangkau, bottom: -jangkau, near: 1, far: 260 }); c.shadow.camera.updateProjectionMatrix(); c.shadow.normalBias = .05; c.shadow.bias = -.0004; c.shadow.radius = 1.2; this.kunciPetak = jangkau * 2 / ukuran * 4;
  }
  ikuti(p) { const k = this.kunciPetak || 1, x = Math.round(p.x / k) * k, y = Math.round(p.y / k) * k, z = Math.round(p.z / k) * k; this.cahaya.target.position.set(x, y, z); this.cahaya.position.set(x, y, z).addScaledVector(this.arah, 130); }
}
