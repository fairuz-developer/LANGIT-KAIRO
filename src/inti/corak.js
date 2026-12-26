// Corak permukaan: bata, batu, plester, aspal, dan lainnya. Tidak ada gambar yang diunduh.
// Semuanya dilukis kartu grafis satu kali saat game dibuka, lalu dipakai berulang seperti wallpaper.
import * as T from 'three';

// Nomor corak yang ditempel ke tiap bentuk (lihat cetak.js)
export const CORAK = { polos: 0, plester: 1, bata: 2, beton: 3, ubin: 4, krepyak: 5, gulung: 6, kaca: 7, aspal: 8, rambut: 9, jauh: 10, pasir: 11, daun: 12, rumput: 13, batu: 14, konblok: 15, kayu: 16, kisi: 17, kain: 18, cat: 19, muka: 20, baju: 21, helai: 22, makro: 23, ukir: 24 };
// Tiap lapis: nomor corak, lebar satu petak (meter), dan kedalaman relief
const LAPIS = [
  [CORAK.plester, 4, 1], [CORAK.bata, 2.1, 1], [CORAK.beton, 3, .8], [CORAK.ubin, 4, 1], [CORAK.krepyak, .64, 1], [CORAK.gulung, 1, 1], [CORAK.aspal, 7, 1], [CORAK.pasir, 5, 1],
  [CORAK.daun, 1.5, 1], [CORAK.rumput, 3, 1], [CORAK.batu, 3.6, 1], [CORAK.konblok, 1.8, 1], [CORAK.kayu, 1.6, 1], [CORAK.kisi, .62, 1], [CORAK.kain, 1.2, 1], [CORAK.makro, 23, 0], [CORAK.ukir, 1.5, 1],
];
export const JUMLAH = LAPIS.length, LAPIS_MAKRO = LAPIS.findIndex(l => l[0] === CORAK.makro);
// Tabel kecil supaya pelukis tahu lapis dan ukuran petak dari nomor corak
export const tabelLapis = Array(32).fill(0).map((_, n) => { const i = LAPIS.findIndex(l => l[0] === n); return new T.Vector2(i, i < 0 ? 1 : 1 / LAPIS[i][1]); });

const GLSL = `precision highp float; varying vec2 vU; uniform int lapis;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, w), b = mod(i + 1., w); return mix(mix(h(a), h(vec2(b.x, a.y)), f.x), mix(h(vec2(a.x, b.y)), h(b), f.x), f.y); }
float fb(vec2 u, float s, float g){ float a = 0., k = .5; for (int i = 0; i < 6; i++) { a += k * n(u * s + g, s); s *= 2.; k *= .5; g += 7.; } return a; }
float urat(vec2 u, float s, float g, float t){ return 1. - smoothstep(0., t, abs(fb(u, s, g) - .5)); }
// kotak bersusun: nx kolom, ny baris, geser tiap baris. Hasil: jarak ke tepi, nomor
vec4 susun(vec2 u, float nx, float ny, float geser){ float r = floor(u.y * ny); vec2 q = vec2(u.x * nx + geser * mod(r, 2.), u.y * ny), id = vec2(mod(floor(q.x), nx), r), f = fract(q); return vec4(min(f.x, 1. - f.x) / nx, min(f.y, 1. - f.y) / ny, id); }
// hasil: x terang (.5 = biasa), y campuran warna kedua (adukan, lumut, lubang), z tinggi relief dalam satuan petak
vec3 lukis(vec2 u){
  if (lapis == 0) { float b = fb(u, 3., 0.), c = fb(u, 24., 5.), k = smoothstep(.62, .66, fb(u, 4., 31.)); float r = urat(u, 5., 60., .006) * smoothstep(.5, .6, fb(u, 3., 77.)); return vec3(.5 + (b - .5) * .36 + (c - .5) * .20 - r * .16, k * .55, (c - .5) * .006 - k * .0035 - r * .002); }
  if (lapis == 1) { u += (vec2(fb(u, 24., 3.), fb(u, 24., 9.)) - .5) * .004; vec4 s = susun(u, 8., 26., .5); float a = h(s.zw + 3.), d = min(s.x, s.y), m = 1. - smoothstep(.0026, .0056, d), g = fb(u, 48., 2.); return vec3(.5 + (a - .5) * .34 + step(.86, h(s.zw + 41.)) * -.15 + (g - .5) * .30, m, smoothstep(.001, .008, d) * .006 + (g - .5) * .003 + a * .0014); }
  if (lapis == 2) { float b = fb(u, 4., 0.), c = fb(u, 32., 4.), p = smoothstep(.72, .80, n(u * 64., 64.)); return vec3(.5 + (b - .5) * .30 + (c - .5) * .22 - p * .1, 0., (c - .5) * .003 - p * .002); }
  if (lapis == 3) { u += (vec2(fb(u, 8., 3.), fb(u, 8., 9.)) - .5) * .005; vec4 s = susun(u, 7., 7., .5); float a = h(s.zw + 5.), d = min(s.x, s.y), m = 1. - smoothstep(.0012, .0040, d), g = fb(u, 32., 2.), r = urat(u, 6., 20., .005) * step(.66, h(s.zw + 17.)); return vec3(.5 + (a - .5) * .20 + (g - .5) * .26 - r * .14, max(m, r * .5), smoothstep(.0, .006, d) * .0035 + (h(s.zw + 60.) - .5) * .001 + (g - .5) * .0014 - r * .002); }
  if (lapis == 4) { float y = fract(u.y * 9.), b = n(u * vec2(4., 64.), 64.); return vec3(.38 + .24 * y + (b - .5) * .1, 1. - smoothstep(.0, .13, y), y * .018); }
  if (lapis == 5) { float y = fract(u.y * 8.); return vec3(.5 + .12 * sin(y * 6.283) + (fb(u, 16., 1.) - .5) * .16, 0., .010 * (.5 - .5 * cos(y * 6.283))); }
  if (lapis == 6) { float g = h(floor(u * 512.)), c = fb(u, 64., 3.), b = fb(u, 3., 8.), r = urat(u, 5., 12., .0045) * smoothstep(.46, .58, fb(u, 3., 44.)), t = smoothstep(.60, .612, fb(u, 3., 90.)); return vec3(.5 + (g - .5) * .16 + (c - .5) * .24 + (b - .5) * .24 - t * .09, r, (c - .5) * .0020 + (g - .5) * .0004 - r * .003); }
  if (lapis == 7) { float b = fb(u, 5., 0.), c = fb(u, 40., 3.), k = smoothstep(.74, .8, n(u * 72., 72.)); return vec3(.5 + (b - .5) * .34 + (c - .5) * .26 + k * .16, 0., (b - .5) * .012 + (c - .5) * .004 + k * .002); }
  if (lapis == 8) { float a = 0., t = 0.; for (int i = 0; i < 3; i++) { float s = 9. + float(i) * 5.; vec2 q = u * s, c = floor(q); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 e = c + vec2(x, y), w = mod(e, s); vec2 o = e + .5 + (vec2(h(w + 1.), h(w + 2.)) - .5) * .8; float r = h(w + 9.) * 6.28; vec2 d = q - o; d = vec2(d.x * cos(r) + d.y * sin(r), d.y * cos(r) - d.x * sin(r)); float l = 1. - smoothstep(.36, .46, length(d * vec2(1., 2.1))), z = h(w + float(i) * 3.); if (l > .1 && z > t) { t = z; a = z * .7 + .3 + (.5 - abs(d.y)) * .2 - .3 * (1. - smoothstep(.0, .05, abs(d.y))); } } } return vec3(.14 + a * .56, 1. - step(.05, t), t * .03); }
  if (lapis == 9) { float a = n(u * vec2(150., 40.), 200.), b = fb(u, 6., 2.), c = n(u * vec2(256., 90.) + 7., 512.); return vec3(.30 + a * .22 + c * .20 + (b - .5) * .3, smoothstep(.56, .70, fb(u, 5., 40.)), (a + c) * .004); }
  if (lapis == 10) { u += (vec2(fb(u, 12., 3.), fb(u, 12., 9.)) - .5) * .006; float r = floor(u.y * 9.), nx = 4. + floor(h(vec2(r, 7.)) * 3.), x = u.x * nx + h(vec2(r, 1.)), k = mod(floor(x), nx), f = fract(x), y = fract(u.y * 9.); float d = min(min(f, 1. - f) / nx, min(y, 1. - y) / 9.), a = h(vec2(k, r) + 3.), g = fb(u, 22., 2.), p = smoothstep(.66, .78, n(u * 60., 60.)); return vec3(.5 + (a - .5) * .28 + (g - .5) * .30 - p * .08, 1. - smoothstep(.0020, .0055, d), smoothstep(.0008, .012, d) * .011 + (g - .5) * .008 + (a - .5) * .003 - p * .002); }
  if (lapis == 11) { vec4 s = susun(u, 9., 13., .5); float a = h(s.zw + 5.), e = min(s.x * 1.4, s.y), m = 1. - smoothstep(.004, .010, e), g = fb(u, 40., 2.); return vec3(.5 + (a - .5) * .30 + (g - .5) * .2, m, sqrt(smoothstep(.0, .03, e)) * .011 + (g - .5) * .002); }
  if (lapis == 12) { float p = floor(u.x * 8.), f = fract(u.x * 8.), g = n(vec2(u.x * 128., u.y * 6. + h(vec2(p, 2.)) * 9.), 128.) * .6 + n(vec2(u.x * 256., u.y * 14.), 256.) * .4, m = 1. - smoothstep(.02, .06, min(f, 1. - f)); return vec3(.5 + (h(vec2(p, 4.)) - .5) * .2 + (g - .5) * .3, m, smoothstep(.0, .08, min(f, 1. - f)) * .006 + g * .002); }
  if (lapis == 13) { vec2 q = fract(u * 6.) - .5; float r = length(q), bola = 1. - smoothstep(.17, .21, r), batang = max(1. - smoothstep(.055, .08, abs(q.x)), 1. - smoothstep(.055, .08, abs(q.y))), v = max(bola, batang); return vec3(.5 + (fb(u, 16., 1.) - .5) * .3, 1. - v, max(bola * sqrt(max(0., .05 - r * r)) * .12, batang * .012)); }
  if (lapis == 14) { float a = n(vec2(u.x * 160., u.y * 160.), 160.), l = sin(u.x * 6.283 * 2. + fb(u, 4., 2.) * 5.); return vec3(.5 + (a - .5) * .10 + l * .05, 0., l * .006); }
  if (lapis == 15) { float a = fb(u, 5., 0.), b = fb(vec2(u.x, u.y * .12), 9., 12.); return vec3(a, smoothstep(.52, .74, fb(u * vec2(1., .125), 32., 3.) * .6 + b * .4), fb(u, 11., 50.)); }
  vec2 q = abs(fract(u * 2.) - .5); float z = abs(q.x + q.y - .5), b = abs(max(q.x, q.y) - .25), k = max(1. - smoothstep(.03, .06, z), 1. - smoothstep(.03, .06, b)); return vec3(.5 + (fb(u, 20., 2.) - .5) * .24, (1. - k) * .55, k * .016 + (fb(u, 20., 2.) - .5) * .004);
}
void main(){ vec3 a = lukis(vU); if (lapis == ${LAPIS_MAKRO}) { gl_FragColor = vec4(a, 1.); return; } float e = 1. / 512.; vec2 g = vec2(lukis(fract(vU + vec2(e, 0.))).z - lukis(fract(vU - vec2(e, 0.))).z, lukis(fract(vU + vec2(0., e))).z - lukis(fract(vU - vec2(0., e))).z) / (2. * e); g = clamp(-g, -1., 1.); gl_FragColor = vec4(a.xy, g * .5 + .5); }`;

// Satu susunan gambar berlapis yang dipakai bersama. r,g = terang dan campuran; b,a = arah relief.
let hasil = null;
export function lukisCorak(r, ukuran = 512) {
  if (hasil) return hasil.texture;
  hasil = new T.WebGLArrayRenderTarget(ukuran, ukuran, JUMLAH, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: Math.min(4, r.capabilities.getMaxAnisotropy()) });
  const u = { lapis: { value: 0 } }, b = new T.ShaderMaterial({ uniforms: u, depthTest: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: GLSL }), m = new T.Mesh(new T.PlaneGeometry(2, 2), b), s = new T.Scene(), k = new T.Camera(); m.frustumCulled = false; s.add(m);
  const lama = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; for (let i = 0; i < JUMLAH; i++) { u.lapis.value = i; r.setRenderTarget(hasil, i); r.render(s, k); } r.setRenderTarget(lama); r.shadowMap.autoUpdate = auto; b.dispose(); m.geometry.dispose(); return hasil.texture;
}
