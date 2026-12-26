// Menyatukan seluruh dunia yang terlihat: kota, papan nama, lampu, dan langit.
import * as T from 'three';
import { bahanGaris, bahanKota, seragam } from '../inti/bahan.js';
import { Langit } from './langit.js';
import { susunKota } from './nasrCity.js';
import { KumpulanPapan } from './papan.js';

export function buatDunia(adegan) {
  const papan = new KumpulanPapan(), s = susunKota(papan), bahan = bahanKota(), garis = bahanGaris(), garisKota = [], kecilKota = [];
  const pasang = (m, tengah) => { m.matrixAutoUpdate = false; m.userData.tengah = tengah; adegan.add(m); return m; };
  for (const c of s.petak.values()) { const [m, h] = c.jadi(bahan, garis); m.castShadow = m.receiveShadow = true; pasang(m, c.tengah); if (h) garisKota.push(pasang(h, c.tengah)); if (m.userData.kecil) kecilKota.push(pasang(m.userData.kecil, c.tengah)); }
  pasang(s.lantai.jadi(bahan)[0]).receiveShadow = true; pasang(s.jauh.jadi(bahan)[0]); adegan.add(papan.jadi(seragam));
  // lingkaran cahaya lampu jalan di tanah pada malam hari
  const sinar = new T.InstancedMesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { malam: seragam.malam }, vertexShader: 'varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }', fragmentShader: 'uniform float malam; varying vec2 vU; void main(){ float r = 1. - min(1., length(vU)); gl_FragColor = vec4(vec3(1.,.66,.30) * (r * r * .75 + smoothstep(0., .5, r) * .16) * malam, 1.); }' }), s.cahaya.length), M = new T.Matrix4();
  s.cahaya.forEach(([x, z, r], i) => { M.makeScale(r, 1, r).setPosition(x, .19, z); sinar.setMatrixAt(i, M); }); sinar.frustumCulled = false; adegan.add(sinar);
  const langit = new Langit(adegan);
  return { ...s, garisKota, kecilKota, langit, sinar,
    perbarui(dt, jam, orang, kamera, mutu) { langit.perbarui(dt, jam, orang); sinar.visible = seragam.malam.value > .02; const jarak = h => Math.hypot(h.userData.tengah[0] - kamera.position.x, h.userData.tengah[1] - kamera.position.z); for (const h of garisKota) h.visible = jarak(h) < mutu.jarakGaris; for (const h of kecilKota) h.visible = jarak(h) < mutu.jarakKecil; } };
}
