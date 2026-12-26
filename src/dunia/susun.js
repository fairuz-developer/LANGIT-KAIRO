// Menyusun kota, benteng, dan alam menjadi petak-petak 40 meter.
// Berkas ini tidak menggambar apa pun, jadi bisa diuji tanpa browser.
import { Cetak } from '../inti/cetak.js';
import { Tabrakan } from './tabrakan.js';
import { bangunKota } from './kotaLama.js';
import { bangunAlam, bangunBenteng } from './benteng.js';

const PETAK = 40;

export function susunDunia() {
  const petak = new Map(), tabrakan = new Tabrakan(), hiasan = { cahaya: [] };
  const cetakDi = (x, z) => { const k = `${Math.floor(x / PETAK)},${Math.floor(z / PETAK)}`; let c = petak.get(k); if (!c) { petak.set(k, c = new Cetak()); c.tengah = [(Math.floor(x / PETAK) + .5) * PETAK, (Math.floor(z / PETAK) + .5) * PETAK]; } return c; };
  const rumah = bangunKota(cetakDi, tabrakan, hiasan); bangunBenteng(cetakDi, tabrakan, hiasan); bangunAlam(cetakDi, tabrakan, hiasan);
  return { petak, tabrakan, hiasan, rumah };
}

