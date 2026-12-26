// Langit, matahari, bulan, awan, dan pergantian siang-malam. Jam-nya sendiri diatur di folder waktu.
import * as T from 'three';
import { seragam } from '../inti/bahan.js';
import { BENTUK } from '../inti/cetak.js';
import { acakBerbenih, campur, halus, TAU } from '../inti/mat.js';

// Tiap baris: jam, langit atas, kaki langit, warna cahaya, kuat cahaya, teduh dari atas, teduh dari tanah, kuat teduh
const JADWAL = [
  [0, 0x0f1838, 0x3a4470, 0xa9bcf0, .8, 0x6c7bc0, 0x565072, 1.6],
  [4.6, 0x16204a, 0x5d5a86, 0xa9bcf0, .65, 0x7480c4, 0x5e5274, 1.55],
  [6, 0x6a8fbd, 0xecc6a4, 0xffc796, 1.5, 0xb6b9e2, 0xc99a84, 1.5],
  [8, 0x6b9cc4, 0xe6e6dc, 0xffeccd, 2.2, 0xbfd0ee, 0xd9bd98, 1.6],
  [12, 0x5f95c2, 0xe0e7e8, 0xfff6e6, 2.45, 0xc4d6f0, 0xdcc4a0, 1.65],
  [15.5, 0x6a99c2, 0xebe3d1, 0xffeccb, 2.3, 0xc0ccea, 0xdcbd96, 1.6],
  [17.2, 0x6d86b0, 0xeebd90, 0xffbe7e, 1.9, 0xbdaedd, 0xd0987c, 1.5],
  [18.7, 0x37407f, 0xc97f86, 0xd99ab4, .55, 0x8a84c4, 0x86637e, 1.4],
  [20, 0x121b42, 0x434a7a, 0xa9bcf0, .75, 0x707dc4, 0x5a5276, 1.6],
  [24, 0x0f1838, 0x3a4470, 0xa9bcf0, .8, 0x6c7bc0, 0x565072, 1.6],
];

export class Langit {
  constructor(adegan) {
    this.adegan = adegan; this.arah = new T.Vector3(0, 1, 0); this.matahari = new T.Vector3(); this.bulan = new T.Vector3(); this.w = new T.Color();
    this.cahaya = new T.DirectionalLight(0xffffff, 2); this.teduh = new T.HemisphereLight(0xffffff, 0xffffff, 1.3); adegan.add(this.cahaya, this.cahaya.target, this.teduh); adegan.fog = new T.Fog(0xffffff, 60, 330);
    this.u = { atas: { value: new T.Color() }, bawah: { value: new T.Color() }, matahari: { value: this.matahari }, bulan: { value: this.bulan }, malam: seragam.malam, waktu: seragam.waktu };
    this.kubah = new T.Mesh(new T.SphereGeometry(480, 32, 20), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 atas, bawah, matahari, bulan; uniform float malam, waktu; varying vec3 vA;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 a = normalize(vA); vec3 c = mix(bawah, atas, smoothstep(-.04, .55, a.y)); float siang = 1. - malam, r = acos(clamp(dot(a, matahari), -1., 1.));
          c += vec3(1.,.8,.5) * (.38 * exp(-r * 5.) + .25 * exp(-r * 16.)) * siang; c = mix(c, vec3(1.,.97,.86), smoothstep(.052, .046, r) * siang);
          float m = acos(clamp(dot(a, bulan), -1., 1.)), m2 = acos(clamp(dot(a, normalize(bulan + vec3(.022,.018,0.))), -1., 1.)); c += vec3(.5,.6,.9) * .22 * exp(-m * 9.) * malam; c = mix(c, vec3(1.,.97,.88), smoothstep(.046, .042, m) * smoothstep(.038, .043, m2) * malam);
          if (malam > .05 && a.y > 0.) { vec2 q = vec2(atan(a.z, a.x) * 30., a.y * 38.), g = floor(q); float b = h(g); vec2 p = fract(q) - .5 - (vec2(h(g + 3.), h(g + 7.)) - .5) * .7; c += vec3(1.,.96,.86) * step(.80, b) * smoothstep(.06 + .05 * h(g + 1.), 0., length(p)) * malam * (.6 + .4 * sin(waktu * (1. + b * 2.) + b * 90.)); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); this.kubah.renderOrder = -10; this.kubah.frustumCulled = false; adegan.add(this.kubah); this.#awan();
  }

  #awan() { // awan gumpal ala latar anime
    const acak = acakBerbenih(5), n = 12, isi = 9, bahan = new T.MeshBasicMaterial({ fog: false }); this.uTerang = { value: new T.Color() }; this.uGelap = { value: new T.Color() };
    bahan.onBeforeCompile = s => { s.uniforms.terang = this.uTerang; s.uniforms.gelap = this.uGelap; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = normal.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; uniform vec3 terang, gelap;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(gelap, terang, smoothstep(-.35, .35, vT));'); };
    this.awan = new T.InstancedMesh(BENTUK.bola(14), bahan, n * isi); this.awan.frustumCulled = false; this.bagian = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + acak.antara(-.2, .2), r = acak.antara(290, 380), y = acak.antara(85, 160), u = acak.antara(.7, 1.6); for (let j = 0; j < isi; j++) { const q = (j - (isi - 1) / 2) * 8 * u; this.bagian.push({ a, r, y, q, s: (15 - Math.abs(j - 4) * 2.8) * u * acak.antara(.75, 1.15), d: acak.antara(-1, 5) * u, k: acak.antara(-7, 7) }); } } this.adegan.add(this.awan);
  }

  perbarui(dt, j, pusat) {
    let i = 0; while (JADWAL[i + 1][0] < j) i++; const a = JADWAL[i], b = JADWAL[i + 1], t = (j - a[0]) / (b[0] - a[0]), warna = (n, c) => c.setHex(a[n]).lerp(this.w.setHex(b[n]), t);
    warna(1, this.u.atas.value); warna(2, this.u.bawah.value); warna(3, this.cahaya.color); warna(5, this.teduh.color); warna(6, this.teduh.groundColor); this.teduh.intensity = campur(a[7], b[7], t); seragam.malam.value = 1 - halus(5.2, 6.4, j) + halus(17.9, 19.2, j); seragam.waktu.value += dt;
    // matahari terbit di timur dan terbenam di barat, condong ke selatan seperti di Mesir
    const s = (j - 6) / 12.6 * Math.PI, m = ((j - 18.4 + 24) % 24) / 11.6 * Math.PI; this.matahari.set(Math.cos(s), s > 0 && s < Math.PI ? Math.sin(s) ** .75 * 1.2 : -.4, .5).normalize(); this.bulan.set(Math.cos(m) * .8, Math.max(-.3, Math.sin(m) * .8), .5).normalize();
    const siang = j > 5.6 && j < 18.8; this.arah.copy(siang ? this.matahari : this.bulan); this.arah.y = Math.max(.34, this.arah.y); this.arah.normalize(); seragam.arahCahaya.value.copy(this.arah);
    this.cahaya.intensity = campur(a[4], b[4], t) * halus(0, .35, Math.min(Math.abs(j - 5.6), Math.abs(j - 18.8))); this.adegan.fog.color.copy(this.u.bawah.value).lerp(this.u.atas.value, .1); this.kubah.position.set(pusat.x, 0, pusat.z);
    const g = seragam.malam.value; this.uTerang.value.set(0xffffff).lerp(this.u.bawah.value, .22 + g * .55); this.uGelap.value.copy(this.u.bawah.value).lerp(this.u.atas.value, .42 + g * .2);
    const M = Langit.#m; this.bagian.forEach((q, n) => { const A = q.a + seragam.waktu.value * .0011, R = q.r + q.k; M.makeScale(q.s, q.s * .66, q.s * .8); M.setPosition(pusat.x + Math.cos(A) * R - Math.sin(A) * q.q, q.y + q.d, pusat.z + Math.sin(A) * R + Math.cos(A) * q.q); this.awan.setMatrixAt(n, M); }); this.awan.instanceMatrix.needsUpdate = true; this.#ikuti(pusat);
  }
  static #m = new T.Matrix4();

  // Bayangan hanya dihitung di sekitar pemain. Letaknya dikunci ke petak supaya tidak bergetar.
  aturBayangan(ukuran, jangkau) {
    const c = this.cahaya; c.castShadow = ukuran > 0; if (!ukuran) return; c.shadow.mapSize.set(ukuran, ukuran); c.shadow.map?.dispose(); c.shadow.map = null;
    Object.assign(c.shadow.camera, { left: -jangkau, right: jangkau, top: jangkau, bottom: -jangkau, near: 1, far: 240 }); c.shadow.camera.updateProjectionMatrix(); c.shadow.normalBias = .06; c.shadow.bias = -.0005; c.shadow.radius = 1.6; this.petakBayangan = jangkau * 2 / ukuran * 4;
  }
  #ikuti(p) { const k = this.petakBayangan || 1, x = Math.round(p.x / k) * k, z = Math.round(p.z / k) * k; this.cahaya.target.position.set(x, 0, z); this.cahaya.position.set(x, 0, z).addScaledVector(this.arah, 120); }
}
