// Menyatukan seluruh dunia: tanah, kota, benteng, alam, langit, dan tinta.
import * as T from 'three';
import { bahanGaris, bahanKartun, seragam } from '../inti/bahan.js';
import { Langit } from './langit.js';
import { OASIS } from './peta.js';
import { buatTanah, lukisPeta } from './permukaan.js';
import { susunDunia } from './susun.js';
import { Tinta } from './tinta.js';

export function buatDunia(adegan) {
  const s = susunDunia(), bahan = bahanKartun(), garis = bahanGaris(), kota = [], garisKota = [];
  for (const c of s.petak.values()) { if (c.kosong()) continue; const [m, h] = c.jadi(bahan, garis); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.tengah = c.tengah; kota.push(m); adegan.add(m); if (h) { h.matrixAutoUpdate = false; h.userData.tengah = c.tengah; garisKota.push(h); adegan.add(h); } }
  const kanvas = lukisPeta(1024), peta = new T.CanvasTexture(kanvas); peta.colorSpace = T.SRGBColorSpace; peta.anisotropy = 4; adegan.add(buatTanah(kanvas, bahanKartun({ peta })));
  // air oasis
  const air = new T.Mesh(new T.CircleGeometry(OASIS.r + 1.2, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), waktu: seragam.waktu, malam: seragam.malam }, vertexShader: `varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){ vP = (modelMatrix * vec4(position,1.)).xyz; vec4 mvPosition = viewMatrix * vec4(vP,1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, fragmentShader: `uniform float waktu, malam; varying vec3 vP;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ float n = sin(vP.x * 1.1 + sin(vP.z * 1.4 + waktu) + waktu * .6) * sin(vP.z * 1.2 + sin(vP.x * .9 - waktu * .7)); vec3 c = mix(vec3(.05,.52,.62), vec3(.16,.72,.76), step(.1, n)); c = mix(c, vec3(.85,1.,.97), step(.82, n)); gl_FragColor = vec4(c * (1. - malam * .55), 1.);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` }));
  air.position.set(OASIS.x, -.35, OASIS.z); adegan.add(air);
  // lingkaran cahaya lampu di tanah pada malam hari
  const sinar = new T.InstancedMesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { malam: seragam.malam }, vertexShader: 'varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }', fragmentShader: 'uniform float malam; varying vec2 vU; void main(){ float r = length(vU); float t = step(r, 1.) * .4 + step(r, .72) * .3 + step(r, .4) * .3; gl_FragColor = vec4(vec3(1.,.55,.18) * t * .42 * malam, 1.); }' }), s.hiasan.cahaya.length), M = new T.Matrix4();
  s.hiasan.cahaya.forEach(([x, y, z, r], i) => { M.makeScale(r, 1, r).setPosition(x, y + .07, z); sinar.setMatrixAt(i, M); }); sinar.frustumCulled = false; adegan.add(sinar);
  const langit = new Langit(adegan), tinta = new Tinta(adegan);
  return { ...s, kota, garisKota, langit, tinta, kanvas, sinar,
    perbarui(dt, orang, kamera, mutu) {
      langit.perbarui(dt, orang); langit.ikuti(orang); tinta.perbarui(dt, orang); sinar.visible = seragam.malam.value > .02;
      for (const h of garisKota) h.visible = Math.hypot(h.userData.tengah[0] - kamera.position.x, h.userData.tengah[1] - kamera.position.z) < mutu.jarakGaris;
    } };
}
