// Bahan gambar: cahaya bertingkat ala anime, corak permukaan (bata, plester, aspal), dan garis tepi tipis.
import * as T from 'three';
import { BIDANG, PITA } from '../player/lukis.js';

// Nilai yang dipakai bersama oleh semua bahan.
export const seragam = {
  waktu: { value: 0 }, // detik berjalan
  malam: { value: 0 }, // 0 siang, 1 malam
  rinci: { value: 1 }, // 1 = corak permukaan digambar, 0 = polos (mutu rendah)
  tebal: { value: 1 }, // tebal garis tepi
  arahCahaya: { value: new T.Vector3(0, 1, 0) },
};
export const WARNA_GARIS = 0x2b2233;

// Nomor corak permukaan, ditempel ke tiap bentuk
export const CORAK = { polos: 0, plester: 1, bata: 2, beton: 3, ubin: 4, krepyak: 5, gulung: 6, kaca: 7, aspal: 8, rambut: 9, jauh: 10, pasir: 11, daun: 12, rumput: 13 };

const tangga = (...isi) => {
  const t = new T.DataTexture(new Uint8Array(isi), isi.length, 1, T.RedFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
};
const tanggaKota = tangga(0, 0, 0, 0, 70, 205, 245, 255);
const tanggaTokoh = tangga(0, 0, 0, 0, 8, 84, 222, 240, 246, 255, 255, 255);

const GLSL_CORAK = `
uniform float waktu, malam, rinci; varying vec2 vSifat; varying vec3 vDunia; varying vec3 vArahDunia;
float acakT(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float derauT(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(acakT(i), acakT(i + vec2(1,0)), f.x), mix(acakT(i + vec2(0,1)), acakT(i + vec2(1,1)), f.x), f.y); }
vec3 beriCorak(vec3 c, out float lampu){
  lampu = 0.; float j = floor(vSifat.y + .5); vec3 a = abs(vArahDunia); vec2 q = a.y > max(a.x, a.z) ? vDunia.xz : a.x > a.z ? vDunia.zy : vDunia.xy; float f = fwidth(q.x) + fwidth(q.y);
  if (j == 10.) { vec2 u = q / vec2(2.7, 3.1), g = fract(u) - vec2(.5, .52); float w = step(abs(g.x), .24) * step(abs(g.y), .25) * step(a.y, .5), n = acakT(floor(u) + 7.); lampu = w * step(.62, n); return mix(c, mix(vec3(.16,.24,.33), vec3(.42,.36,.30), step(.8, n)), w * .8); }
  if (rinci < .5 || j < .5) return c;
  if (j == 1.) { float b = derauT(q * .42) * .6 + derauT(q * 1.7) * .4; c *= .90 + .18 * b; c *= 1. - .14 * smoothstep(.58, .9, derauT(vec2(q.x * 2.6, q.y * .16 + 9.))); return c * (1. - .22 * smoothstep(1.5, 0., vDunia.y) * derauT(q * 1.9)); }
  if (j == 2.) { vec2 u = q / vec2(.25, .085); float r = floor(u.y); u.x += .5 * mod(r, 2.); vec2 g = abs(fract(u) - .5); float k = 1. - smoothstep(.03, .10, f), m = max(step(.465, g.x), step(.40, g.y)); c *= mix(1., .82 + .34 * acakT(vec2(floor(u.x), r)), k); return mix(c, vec3(.55,.46,.40), mix(.22, m * .8, k)) * (.9 + .2 * derauT(q * .5)); }
  if (j == 3.) return c * (.88 + .2 * derauT(q * 1.1) + .06 * derauT(q * 9.));
  if (j == 4.) { vec2 u = q / .42, g = abs(fract(u) - .5); float k = 1. - smoothstep(.05, .22, f); c *= mix(1., .92 + .15 * acakT(floor(u)), k); return c * (1. - .22 * k * max(step(.462, g.x), step(.462, g.y))) * (.94 + .12 * derauT(q * .6)); }
  if (j == 5.) return c * (1. - .30 * (1. - smoothstep(.02, .06, f)) * step(.62, fract(q.y / .075)));
  if (j == 6.) return c * (1. - .24 * (1. - smoothstep(.03, .10, f)) * step(.7, fract(q.y / .13)));
  if (j == 7.) return c + vec3(.20,.26,.30) * (.35 * smoothstep(.45, .55, fract((q.x * .8 + q.y) * .23)) + .2) * (1. - malam * .8);
  if (j == 8.) return c * (.90 + .16 * derauT(q * .35) + .07 * derauT(q * 7.)) * (1. - .12 * smoothstep(.70, .74, derauT(q * vec2(.11, .16) + 4.)));
  if (j == 11.) return c * (.88 + .16 * derauT(q * .22) + .08 * derauT(q * 1.8) + .05 * derauT(q * 11.));
  if (j == 12.) { float d = derauT(q * 7.) * .6 + derauT(q * 17.) * .4; return c * (.74 + .34 * smoothstep(.36, .62, d) + .16 * smoothstep(.0, .8, vArahDunia.y)); }
  if (j == 13.) return c * (.86 + .22 * derauT(q * .8) + .10 * derauT(vec2(q.x * 14., q.y * 5.)));
  return c;
}`;

function sematkan(s, tokoh) {
  Object.assign(s.uniforms, { waktu: seragam.waktu, malam: seragam.malam, rinci: seragam.rinci, arahCahaya: seragam.arahCahaya });
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 sifat; varying vec2 vSifat; varying vec3 vDunia; varying vec3 vArahDunia; uniform vec3 arahCahaya;')
    .replace('#include <project_vertex>', '#include <project_vertex>\n vSifat = sifat; vDunia = (modelMatrix * vec4(transformed, 1.)).xyz; vArahDunia = mat3(modelMatrix) * objectNormal;');
  // Seluruh tubuh tokoh teduh atau terang bersamaan, supaya wajahnya bersih seperti gambar anime.
  if (tokoh) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', T.ShaderChunk.shadowmap_vertex.replace(/shadowWorldPosition = worldPosition \+ vec4\( shadowWorldNormal \* directionalLightShadows\[ i \]\.shadowNormalBias, 0 \);/, 'shadowWorldPosition = vec4((modelMatrix * vec4(0., 1.1, 0., 1.)).xyz + arahCahaya * 1.6, 1.);'));
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\n' + GLSL_CORAK)
    .replace('#include <color_fragment>', '#include <color_fragment>\n float lampuJauh; diffuseColor.rgb = beriCorak(diffuseColor.rgb, lampuJauh); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .86);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (mix(diffuseColor.rgb, vec3(1., .72, .36), .6) * vSifat.x + vec3(1., .70, .34) * lampuJauh * .8) * malam;');
  if (tokoh) { // wajah dilukis per orang; lipatan kain dan helai rambut memakai satu gambar bersama
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvT; varying vec2 vUvT;').replace('#include <project_vertex>', '#include <project_vertex>\n vUvT = uvT;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvT; uniform sampler2D petaMuka, petaKain; uniform vec4 pitaMata, pitaMulut; uniform vec2 ekspresi;').replace('diffuseColor.rgb = beriCorak(diffuseColor.rgb, lampuJauh); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .86);', `lampuJauh = 0.; float jenis = floor(vSifat.y + .5);
      vec2 gx = dFdx(vUvT), gy = dFdy(vUvT); if (jenis == 20.) { vec2 u = vUvT; if (ekspresi.x > .5 && u.y > pitaMata.x && u.y < pitaMata.y) u += vec2(.5, ekspresi.x > 1.5 ? pitaMata.w : pitaMata.z); if (ekspresi.y > .5 && u.y > pitaMulut.x && u.y < pitaMulut.y) u += vec2(.5, ekspresi.y > 1.5 ? pitaMulut.w : pitaMulut.z); diffuseColor.rgb = textureGrad(petaMuka, u, gx, gy).rgb; }
      else if (jenis > 20.5) { vec3 k = texture2D(petaKain, vUvT).rgb / .8; k = jenis > 21.5 ? k * k : mix(vec3(1.), k, .94); diffuseColor.rgb = diffuseColor.rgb * k + max(k - 1., 0.) * (jenis > 21.5 ? .035 : .045); }`);
  }
  if (tokoh) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { vec3 V = normalize(vViewPosition); float tepi = 1. - abs(dot(V, normal)); reflectedLight.indirectDiffuse += diffuseColor.rgb * smoothstep(.62, .8, tepi) * .2; }`);
}

export function bahanKota() {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: tanggaKota });
  m.onBeforeCompile = s => sematkan(s, false);
  m.customProgramCacheKey = () => 'kota';
  return m;
}
export function bahanTokoh(muka, kain) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: tanggaTokoh }), [a, b, c, d] = muka.userData.letak, v = h => (BIDANG.atas - h) / BIDANG.lebar, tepi = .003;
  // ekspresi.x: 0 mata terbuka, 1 setengah, 2 tertutup. ekspresi.y: 0 mulut tertutup, 1 setengah, 2 terbuka
  const u = { petaMuka: { value: muka }, petaKain: { value: kain }, pitaMata: { value: new T.Vector4(v(PITA.mata[1]) + tepi, v(PITA.mata[0]) - tepi, a, b) }, pitaMulut: { value: new T.Vector4(v(PITA.mulut[1]) + tepi, v(PITA.mulut[0]) - tepi, c, d) }, ekspresi: { value: new T.Vector2() } };
  m.userData = u.ekspresi.value;
  m.onBeforeCompile = s => { sematkan(s, true); Object.assign(s.uniforms, u); };
  m.customProgramCacheKey = () => 'tokoh';
  return m;
}

// Garis tepi: bentuk yang sama, sedikit digembungkan, dan hanya sisi belakangnya yang digambar.
export function bahanGaris(tambah = 1) {
  const m = new T.MeshBasicMaterial({ color: WARNA_GARIS, side: T.BackSide });
  m.onBeforeCompile = s => {
    s.uniforms.tebal = seragam.tebal;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 arah; uniform float tebal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float jarak = max(.8, -(modelViewMatrix * vec4(position, 1.)).z); transformed += arah * (tebal * ${tambah.toFixed(2)} * .0016 * min(jarak, 34.)); }`);
  };
  m.customProgramCacheKey = () => 'garis' + tambah;
  return m;
}
