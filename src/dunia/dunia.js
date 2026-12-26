// Menyatukan seluruh dunia yang terlihat: kota, papan nama, lampu, dan langit.
import * as T from 'three';
import { bahanKota, seragam } from '../inti/bahan.js';
import { Langit } from './langit.js';
import { susunKota } from './nasrCity.js';
import { KumpulanPapan } from './papan.js';
import { hitungTeduh } from './teduh.js';
import { Daun } from './daun.js';

const LUAS = [-172, -134, 172, 140]; // daerah peta teduh

export function buatDunia(adegan) {
  const papan = new KumpulanPapan(), s = susunKota(papan), bahan = bahanKota(), besarKota = [], kecilKota = [];
  const pasang = (m, tengah) => { m.matrixAutoUpdate = false; m.userData.tengah = tengah; adegan.add(m); return m; };
  for (const c of s.petak.values()) { const [m] = c.jadi(bahan); m.castShadow = m.receiveShadow = true; besarKota.push(pasang(m, c.tengah)); if (m.userData.kecil) { m.userData.kecil.receiveShadow = true; kecilKota.push(pasang(m.userData.kecil, c.tengah)); } }
  pasang(s.lantai.jadi(bahan)[0]).receiveShadow = true; pasang(s.jauh.jadi(bahan)[0]); adegan.add(papan.jadi(seragam));
  { const { w, h, isi } = hitungTeduh(s.padat.semua, LUAS), t = new T.DataTexture(isi, w, h); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; seragam.petaTeduh.value = t; seragam.letakTeduh.value.set(LUAS[0], LUAS[1], 1 / (LUAS[2] - LUAS[0]), 1 / (LUAS[3] - LUAS[1])); }
  // lingkaran cahaya lampu jalan di tanah pada malam hari
  const sinar = new T.InstancedMesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { malam: seragam.malam }, vertexShader: 'varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }', fragmentShader: 'uniform float malam; varying vec2 vU; void main(){ float r = 1. - min(1., length(vU)); gl_FragColor = vec4(vec3(1.,.60,.24) * (r * r * .60 + smoothstep(0., .5, r) * .10) * malam, 1.); }' }), s.cahaya.length), M = new T.Matrix4();
  s.cahaya.forEach(([x, z, r], i) => { M.makeScale(r, 1, r).setPosition(x, .19, z); sinar.setMatrixAt(i, M); }); sinar.frustumCulled = false; adegan.add(sinar);
  const langit = new Langit(adegan), daun = new Daun(adegan, s.padat);
  return { ...s, besarKota, kecilKota, langit, sinar, daun,
    // yang jauh tidak perlu digambar
    saring(x, z, mutu) { const jarak = h => Math.hypot(h.userData.tengah[0] - x, h.userData.tengah[1] - z); for (const h of besarKota) h.visible = jarak(h) < mutu.pandang; for (const h of kecilKota) h.visible = jarak(h) < mutu.jarakKecil; },
    perbarui(dt, jam, orang, kamera, mutu) { langit.perbarui(dt, jam, orang); sinar.visible = seragam.malam.value > .02; daun.perbarui(dt, orang, mutu); this.saring(kamera.position.x, kamera.position.z, mutu); } };
}
