// Bahan bergaya kartun: warna bertingkat, arsiran tinta di tempat teduh, dan garis tepi tebal.
import * as T from 'three';

// Nilai yang dipakai bersama oleh semua bahan.
export const seragam = {
  waktu: { value: 0 },      // detik berjalan
  malam: { value: 0 },      // 0 siang, 1 malam
  arsir: { value: 1 },      // kuat arsiran tinta
  tebal: { value: 1 },      // tebal garis tepi
};
export const WARNA_GARIS = 0x2a1440;

const tangga = new T.DataTexture(new Uint8Array([0, 0, 0, 0, 150, 235, 255, 255]), 8, 1, T.RedFormat);
tangga.minFilter = tangga.magFilter = T.NearestFilter; tangga.needsUpdate = true;

const VERT = `attribute float nyala; varying float vNyala; varying vec3 vDunia; varying vec3 vArahDunia;`;

export function bahanKartun({ peta = null, tepiCahaya = 0 } = {}) {
  const arsiran = tepiCahaya ? '0.' : peta ? '.55' : '1.'; // tokoh tanpa arsiran, tanah lebih tipis
  const m = new T.MeshToonMaterial({ vertexColors: !peta, map: peta, gradientMap: tangga });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { waktu: seragam.waktu, malam: seragam.malam, arsir: seragam.arsir });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vNyala = nyala; vDunia = (modelMatrix * vec4(transformed, 1.)).xyz; vArahDunia = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float waktu, malam, arsir; varying float vNyala; varying vec3 vDunia; varying vec3 vArahDunia;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { // arsiran tinta: garis miring halus hanya di bagian teduh
          float terang = dot(reflectedLight.directDiffuse, vec3(.333)) / (dot(diffuseColor.rgb, vec3(.333)) + .02);
          vec3 a = abs(vArahDunia); vec2 q = a.y > max(a.x, a.z) ? vDunia.xz : a.x > a.z ? vDunia.zy : vDunia.xy;
          float g = (q.x + q.y) * 7., f = fwidth(g), pola = smoothstep(.34 - f, .34 + f, abs(fract(g) - .5));
          float kuat = arsir * ${arsiran} * (1. - smoothstep(.02, .2, terang)) * (1. - smoothstep(.16, .42, f)) * (1. - malam * .8);
          reflectedLight.indirectDiffuse *= 1. - .2 * pola * kuat;
          ${tepiCahaya ? `reflectedLight.indirectDiffuse += diffuseColor.rgb * smoothstep(.62, .7, 1. - abs(dot(normalize(vViewPosition), normal))) * ${tepiCahaya.toFixed(2)};` : ''}
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vNyala > 0. ? mix(diffuseColor.rgb, vec3(1., .66, .25), .55) * vNyala * malam * 1.1 : diffuseColor.rgb * -vNyala * (.45 + .25 * malam);`);
  };
  m.customProgramCacheKey = () => 'kartun' + tepiCahaya + !!peta;
  return m;
}

// Garis tepi: bentuk yang sama, sedikit digembungkan, dan hanya sisi belakangnya yang digambar.
export function bahanGaris(tambah = 1) {
  const m = new T.MeshBasicMaterial({ color: WARNA_GARIS, side: T.BackSide });
  m.onBeforeCompile = s => {
    s.uniforms.tebal = seragam.tebal;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 arah; uniform float tebal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float jarak = max(1.2, -(modelViewMatrix * vec4(position, 1.)).z); transformed += arah * (tebal * ${tambah.toFixed(2)} * .0030 * min(jarak, 48.)); }`);
  };
  m.customProgramCacheKey = () => 'garis' + tambah;
  return m;
}

// Tinta ajaib: aliran bertingkat yang bergerak. pita = true untuk pita di udara.
export function bahanTinta({ warna = 0x35208a, tepi = 0x8f6bff, pita = false, lebar = 1 } = {}) {
  return new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: !pita, fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { warna: { value: new T.Color(warna) }, tepi: { value: new T.Color(tepi) }, lebar: { value: lebar }, waktu: { value: 0 } }]),
    vertexShader: `varying vec2 vUv; varying vec3 vP;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vP = (modelMatrix * vec4(position,1.)).xyz; vec4 mvPosition = viewMatrix * vec4(vP,1.); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform vec3 warna, tepi; uniform float waktu, lebar; varying vec2 vUv; varying vec3 vP;
      #include <common>
      #include <fog_pars_fragment>
      float gel(vec2 p){ return sin(p.x + sin(p.y * 1.3 + waktu * .7)) * sin(p.y * .9 + sin(p.x * 1.7 - waktu * .5)); }
      void main(){
        ${pita ? `float a = abs(vUv.y - .5) * 2., n = .5 + .5 * sin(vUv.x * 60. - waktu * 2.2 + sin(vUv.y * 9.) * 1.6), sikat = .5 + .5 * sin(vUv.y * 34. + vUv.x * 7.);
          float ujung = smoothstep(0., .08, vUv.x) * (1. - smoothstep(.72, 1., vUv.x));
          float ada = step(a + sikat * .22 * (1.3 - ujung) + n * .10, ujung * .98); if (ada < .5) discard;
          float t = step(.72, 1. - a + n * .12) * .5 + step(.93, n * (1. - a * .5)) * .5; vec3 c = mix(warna, tepi, t * .75); float alfa = .94;`
      : `float r = vUv.x, n = gel(vP.xz * 1.6) * .5 + .5; float t = step(.86, r + n * .06) * .8 + step(.74, n) * step(r, .8) * .35; vec3 c = mix(warna, tepi, t); float alfa = 1.;`}
        gl_FragColor = vec4(c, alfa);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}
