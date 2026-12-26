// Bahan gambar: cahaya lembut, relief batu dan bata, teduh di sudut-sudut, pantulan kaca, dan kabut hangat.
import * as T from 'three';
import { BIDANG, PITA } from '../player/lukis.js';
import { CORAK, LAPIS_MAKRO, tabelLapis } from './corak.js';

export { CORAK };
const V = (x, y, z) => ({ value: new T.Vector3(x, y, z) }), W = h => ({ value: new T.Color(h) });
// Nilai yang dipakai bersama oleh semua bahan. Warna langit dan kabut diatur di dunia/langit.js.
export const seragam = {
  waktu: { value: 0 }, // detik berjalan
  malam: { value: 0 }, // 0 siang, 1 malam
  rinci: { value: 1 }, // 1 = relief dan noda digambar, 0 = hemat (mutu rendah)
  arahCahaya: V(0, 1, 0), warnaCahaya: W(0xffffff),
  kabutWarna: W(0xe8d3b4), kabutSurya: W(0xffd9a0), langitAtas: W(0x88aacc), kabutJauh: { value: 320 },
  petaCorak: { value: null }, petaTeduh: { value: null }, letakTeduh: { value: new T.Vector4(0, 0, 1, 1) }, // letak: x0, z0, 1/lebar, 1/tinggi
  tabel: { value: tabelLapis },
};

const KABUT = `uniform vec3 kabutWarna, kabutSurya, langitAtas, arahCahaya, warnaCahaya; uniform float kabutJauh;
vec3 warnaKaki(vec3 a){ float s = max(0., dot(a, arahCahaya)); return mix(kabutWarna, kabutSurya, .65 * s * s * s * s); }
vec3 berkabut(vec3 c, vec3 dunia){ vec3 v = dunia - cameraPosition; float d = length(v); vec3 a = v / max(d, .001); float k = 1. - exp(-pow(d / kabutJauh * 1.9, 1.6)); k *= 1. - .45 * smoothstep(6., 60., dunia.y); return mix(c, warnaKaki(a), clamp(k, 0., 1.)); }`;

const DASAR = `uniform float waktu, malam, rinci; uniform mediump sampler2DArray petaCorak; uniform sampler2D petaTeduh; uniform vec4 letakTeduh; uniform vec2 tabel[32];
varying vec2 vSifat; varying vec3 vDunia; varying vec3 vArahDunia; ${KABUT}
float acakT(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 teduhKota(vec3 p, vec3 n){ vec2 u = (p.xz + n.xz * .5 - letakTeduh.xy) * letakTeduh.zw; return texture2D(petaTeduh, u).rg; }`;

// Corak permukaan untuk kota. Letaknya mengikuti dunia, jadi bata di dua rumah tetap sama besar.
const PERMUKAAN = `
vec3 permukaan(vec3 c, vec3 p, vec3 n, out vec3 tonjol, out float lampu, out float kilap, out float gelapUap){
  tonjol = vec3(0.); lampu = 0.; kilap = 0.; gelapUap = 1.; float j = floor(vSifat.y + .5); vec3 a = abs(n), sx, sy; vec2 q;
  if (a.y > max(a.x, a.z)) { q = p.xz; sx = vec3(1.,0.,0.); sy = vec3(0.,0.,1.); } else if (a.x > a.z) { q = p.zy; sx = vec3(0.,0.,1.); sy = vec3(0.,1.,0.); } else { q = p.xy; sx = vec3(1.,0.,0.); sy = vec3(0.,1.,0.); }
  if (j == 10.) { vec2 u = q / vec2(2.7, 3.1), g = fract(u) - vec2(.5, .52); float w = step(abs(g.x), .24) * step(abs(g.y), .25) * step(a.y, .5), r = acakT(floor(u) + 7.); lampu = w * step(.62, r); c *= .9 + .2 * acakT(floor(u) + 19.); return mix(c, mix(vec3(.10,.12,.14), vec3(.30,.24,.18), step(.8, r)), w * .8); }
  if (j == 7.) { kilap = 1.; return c * (.8 + .4 * acakT(floor(q / vec2(1.3, 1.6)))); }
  if (j == 19.) { kilap = .55; return c; }
  vec2 t = tabel[int(j)]; if (t.x < 0. || j < .5) return c;
  vec4 s = texture(petaCorak, vec3(q * t.y, t.x)); float terang = s.r * 2.;
  vec3 dua = j == 1. ? c * vec3(.70, .62, .54) : j == 2. ? vec3(.36, .29, .23) : j == 12. ? c * .56 : j == 13. ? vec3(.33, .25, .13) : j == 8. ? c * .42 : j == 17. ? c * .10 : j == 24. ? c * .62 : c * .46;
  c = mix(c * terang, dua, s.g * (j == 8. ? .8 : .9)); gelapUap = 1. - s.g * (j == 17. ? .8 : .25);
  if (rinci > .5) {
    tonjol = (sx * (s.b - .5) + sy * (s.a - .5)) * 2.; vec4 m = texture(petaCorak, vec3(q / 23., float(${LAPIS_MAKRO}))); c *= .80 + .40 * m.r;
    if (a.y < .5 && j != 12.) { c = mix(c, c * vec3(.62, .55, .48), m.g * .55); c *= mix(vec3(.66, .60, .55), vec3(1.), smoothstep(-.1, 1.1 + m.b, p.y)); }
  }
  return c;
}`;

const KILAP = `{ vec3 vw = normalize(cameraPosition - vDunia), nw = normalize(vArahDunia), h2 = normalize(vw + arahCahaya); float fr = pow(1. - max(0., dot(vw, nw)), 4.); vec3 r = reflect(-vw, nw), lg = mix(warnaKaki(r), langitAtas, smoothstep(.0, .5, r.y));
  lg = mix(lg, kabutWarna * .32, smoothstep(.06, -.14, r.y)); reflectedLight.directDiffuse += (lg * mix(.10, .52, fr) + warnaCahaya * pow(max(0., dot(nw, h2)), 140.) * 1.4) * kilap; }`;

const semua = new Set();
const pakaiSeragam = s => { for (const k in seragam) s.uniforms[k] = seragam[k]; };
// Bahan lain (papan nama, gambar biasa) cukup ikut berkabut
export function ikutKabut(m, nama = 'kabut') {
  const lama = m.onBeforeCompile; m.fog = false; m.onBeforeCompile = (s, r) => { lama?.call(m, s, r); pakaiSeragam(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKabut;').replace('#include <project_vertex>', '#include <project_vertex>\n vKabut = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vKabut; ${KABUT}`).replace('#include <opaque_fragment>', 'outgoingLight = berkabut(outgoingLight, vKabut);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => nama; return m;
}

function sematkan(s, { tokoh = false, lokal = false } = {}) {
  pakaiSeragam(s);
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 sifat; varying vec2 vSifat; varying vec3 vDunia; varying vec3 vArahDunia;${lokal ? ' varying vec3 vLokal, vArahLokal;' : ''}`)
    .replace('#include <project_vertex>', `#include <project_vertex>\n vSifat = sifat; { vec4 dd = vec4(transformed, 1.); vec3 nn = objectNormal;\n#ifdef USE_INSTANCING\n dd = instanceMatrix * dd; nn = mat3(instanceMatrix) * nn;\n#endif\n vDunia = (modelMatrix * dd).xyz; vArahDunia = mat3(modelMatrix) * nn; }${lokal ? ' vLokal = position; vArahLokal = normal;' : ''}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${DASAR}${lokal ? ' varying vec3 vLokal, vArahLokal;' : ''}\n${tokoh ? '' : PERMUKAAN}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 tonjol; float lampuJauh, kilap, celah; diffuseColor.rgb = permukaan(diffuseColor.rgb, ${lokal ? 'vLokal, normalize(vArahLokal)' : 'vDunia, normalize(vArahDunia)'}, tonjol, lampuJauh, kilap, celah);`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (mix(diffuseColor.rgb, vec3(1., .66, .30), .62) * vSifat.x * 1.3 + vec3(1., .66, .30) * lampuJauh * .9) * malam;')
    // teduh: makin dekat dinding dan makin dalam di gang, makin gelap
    .replace('#include <aomap_fragment>', `{ vec2 td = teduhKota(vDunia, vArahDunia); float dasar = smoothstep(${tokoh ? '3.' : '.35'}, .0, vDunia.y), tinggi = smoothstep(13., 0., vDunia.y); float ao = (1. - td.r * ${tokoh ? '.25' : '.62'} * dasar) * (1. - td.g * .60 * tinggi) * celah; reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix(1., celah, .6); }\n if (kilap > .01) ${KILAP}`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(vec3(dot(outgoingLight, vec3(.3, .59, .11))), outgoingLight, .86); outgoingLight = berkabut(outgoingLight, vDunia);\n#include <opaque_fragment>').replace('#include <fog_fragment>', '');
  if (!lokal) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (dot(tonjol, tonjol) > .0001) normal = normalize(normal + (viewMatrix * vec4(tonjol, 0.)).xyz * faceDirection);');
}

// lokal = coraknya menempel di benda (kendaraan yang bergerak), bukan di dunia
export function bahanKota({ lokal = false } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, fog: false }); m.onBeforeCompile = s => sematkan(s, { lokal }); m.customProgramCacheKey = () => 'kota' + lokal; semua.add(m); return m;
}
export function bahanTokoh(muka, kain) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, fog: false }), [a, b, c, d] = muka.userData.letak, v = h => (BIDANG.atas - h) / BIDANG.lebar, tepi = .003;
  // ekspresi.x: 0 mata terbuka, 1 setengah, 2 tertutup. ekspresi.y: 0 mulut tertutup, 1 setengah, 2 terbuka
  const u = { petaMuka: { value: muka }, petaKain: { value: kain }, pitaMata: { value: new T.Vector4(v(PITA.mata[1]) + tepi, v(PITA.mata[0]) - tepi, a, b) }, pitaMulut: { value: new T.Vector4(v(PITA.mulut[1]) + tepi, v(PITA.mulut[0]) - tepi, c, d) }, ekspresi: { value: new T.Vector2() }, sakit: { value: 0 }, batik: { value: 0 } };
  m.userData = u.ekspresi.value; m.userData.sakit = u.sakit; m.userData.batik = u.batik;
  m.onBeforeCompile = s => {
    sematkan(s, { tokoh: true }); Object.assign(s.uniforms, u); // wajah dilukis per orang; lipatan kain dan helai rambut memakai satu gambar bersama
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvT; varying vec2 vUvT; varying vec3 vAsal;').replace('#include <project_vertex>', '#include <project_vertex>\n vUvT = uvT; vAsal = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvT; varying vec3 vAsal; uniform float batik; uniform sampler2D petaMuka, petaKain; uniform vec4 pitaMata, pitaMulut; uniform vec2 ekspresi; uniform float sakit;')
      .replace(/diffuseColor\.rgb = permukaan\([^;]*;/, `tonjol = vec3(0.); lampuJauh = 0.; kilap = 0.; celah = 1.; float jenis = floor(vSifat.y + .5);
      vec2 gx = dFdx(vUvT), gy = dFdy(vUvT); if (jenis == 20.) { vec2 u = vUvT; if (ekspresi.x > .5 && u.y > pitaMata.x && u.y < pitaMata.y) u += vec2(.5, ekspresi.x > 1.5 ? pitaMata.w : pitaMata.z); if (ekspresi.y > .5 && u.y > pitaMulut.x && u.y < pitaMulut.y) u += vec2(.5, ekspresi.y > 1.5 ? pitaMulut.w : pitaMulut.z); diffuseColor.rgb = textureGrad(petaMuka, u, gx, gy).rgb; }
      else if (jenis > 20.5) { if (batik > .5 && jenis < 21.5 && vAsal.y > .84 && vAsal.y < 1.5) { // motif kawung: kelopak berpotongan dengan titik di tengah
        vec2 b = vec2(abs(vAsal.x) > .2 ? vAsal.z + vAsal.x * .4 : vAsal.x, vAsal.y) * 17., f = fract(b) - .5, g = fract(b + .5) - .5; float d = max(length(f) - .5, -(length(g) - .5)), e = max(length(g) - .5, -(length(f) - .5)), h = min(abs(d), abs(e)), lebar = fwidth(b.y) + .02; vec3 emas = vec3(.40, .25, .11), tua = diffuseColor.rgb * .22; diffuseColor.rgb *= .62;
        diffuseColor.rgb = mix(diffuseColor.rgb, tua, smoothstep(.02, -.02, d)); diffuseColor.rgb = mix(diffuseColor.rgb, emas, smoothstep(.05 + lebar, .05, h) * .85); diffuseColor.rgb = mix(diffuseColor.rgb, emas, smoothstep(.1 + lebar, .1, length(f)) * .8); }
        vec3 k = texture2D(petaKain, vUvT).rgb / .8; k = jenis > 21.5 ? k * k : mix(vec3(1.), k, .94); diffuseColor.rgb = diffuseColor.rgb * k + max(k - 1., 0.) * (jenis > 21.5 ? .035 : .045); } diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .12, .08), sakit * .6);`)
      // cahaya merambat sedikit ke sisi teduh, dan tepi badan menangkap cahaya langit
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { vec3 Vw = normalize(vViewPosition); float tepi = pow(1. - abs(dot(Vw, normal)), 3.); reflectedLight.indirectDiffuse += diffuseColor.rgb * (mix(kabutWarna, warnaCahaya, .3) * tepi * .55); }`);
  };
  m.customProgramCacheKey = () => 'tokoh'; semua.add(m); return m;
}
