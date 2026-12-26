// Merakit satu tokoh dari rupa: kerangka tulang + kulit + lukisan wajah. Ada versi rinci (dekat) dan ringkas (jauh).
import * as T from 'three';
import { bahanTokoh } from '../inti/bahan.js';
import { gelap, Jahit, NOMOR, TULANG } from './jahit.js';
import { Kepala } from './kepala.js';
import { gambarKain, lukisWajah } from './lukis.js';
import { susunMuka } from './muka.js';
import { badan, kaki, leher, lengan, ransel } from './pakaian.js';
import { KULIT, WARNA_BAWAH, WARNA_KAIN, WARNA_RAMBUT } from './rupa.js';

const UBAN = 0xaaa7a6;
function jahit(r, rinci) {
  const j = new Jahit(rinci), P = r.jk === 'P', muka = susunMuka(r), k = new Kepala(muka), kulit = KULIT[r.kulit], warna = r.kain ?? WARNA_KAIN[r.warnaBaju], L = [.94, 1, 1.12][r.badan], jubah = r.jubah || (P && r.baju === 1), bawah = jubah ? gelap(warna, .55) : WARNA_BAWAH[r.warnaBawah], rambut = r.uban ? UBAN : WARNA_RAMBUT[r.warnaRambut] ?? WARNA_RAMBUT[0], sidik = r.sidik || 1, u = { P, L, warna, kulit, jubah, bawah, sepatu: r.sepatu ?? (P ? 0x5e463b : r.jubah ? 0x4a372c : 0xf1eff0), n: rinci ? 30 : 15 };
  kaki(j, u); badan(j, r, u); lengan(j, r, u); leher(j, kulit, P); k.jahit(j, kulit);
  if (P) k.kerudung(j, r.rambut, r.kerudung ?? WARNA_KAIN[r.warnaRambut]); else { k.telinga(j, kulit); k.rambut(j, r.peci || r.sorban ? 3 : r.rambut, rambut, kulit, sidik, r.peci || r.sorban); }
  if (r.janggut) k.janggut(j, r.janggut, r.uban ? UBAN : 0x1d181c, sidik); if (r.kacamata) k.kacamata(j, r.bingkai || 0); if (r.peci) k.peci(j, r.kopiah); if (r.sorban) k.sorban(j); if (r.tas) ransel(j, r.warnaTas ?? (P ? 0x7a5145 : 0x2a4a3a), P, L);
  return j.jadi();
}
function lukis(r, ukuran) { const P = r.jk === 'P', rambut = r.uban ? 0x9b9896 : P ? 0x2a1d1c : WARNA_RAMBUT[r.warnaRambut] ?? WARNA_RAMBUT[0]; return lukisWajah(susunMuka(r), { kulit: KULIT[r.kulit], iris: r.iris ?? 0, rambut: P ? rambut : r.uban ? rambut : WARNA_RAMBUT[0], alis: r.uban ? 0x8f8c8a : gelap(rambut, .8), bibir: P ? 0xb4474d : 0xa9524c, kumis: r.kumis, janggut: r.janggut, cukur: r.cukur, uban: r.uban }, ukuran); }

export function buatTubuh(asal, { ukuran = 512, jauh = false } = {}) {
  const batik = asal.batik || asal.baju === (asal.jk === 'P' ? 3 : 4), rupa = batik ? { ...asal, baju: 0, batik } : asal; // batik = potongan kemeja atau tunik dengan motif
  const g = jahit(rupa, 1), ringkas = jauh ? jahit(rupa, 0) : null, muka = lukis(rupa, ukuran), bahan = bahanTokoh(muka, gambarKain());
  const akar = new T.Group(), tulang = {}, daftar = TULANG.map(([n, induk, p]) => { const b = new T.Bone(); b.name = n; const q = induk ? TULANG[NOMOR[induk]][2] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.userData.asal = b.position.clone(); tulang[n] = b; if (induk) tulang[induk].add(b); return b; });
  akar.add(tulang.pinggul); akar.updateMatrixWorld(true); const rangka = new T.Skeleton(daftar), skala = [.955, 1, 1.045][rupa.tinggi] * (rupa.jk === 'P' ? .945 : 1), kulit = []; akar.scale.setScalar(skala);
  { const m = new T.SkinnedMesh(g, bahan); m.bind(rangka, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; akar.add(m); kulit.push(m); }
  bahan.userData.batik.value = batik ? 1 : 0; return { rupa: asal, akar, tulang, skala, kulit, ekspresi: bahan.userData, dekat(ya) { const q = ya || !ringkas ? g : ringkas; if (kulit[0].geometry !== q) kulit[0].geometry = q; }, buang() { rangka.dispose(); g.dispose(); ringkas?.dispose(); muka.dispose(); bahan.dispose(); } };
}
