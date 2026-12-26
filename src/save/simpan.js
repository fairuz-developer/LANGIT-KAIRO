// Menyimpan permainan di browser (localStorage).
import { rapikanRupa, LATAR } from '../player/rupa.js';
import { BATAS } from '../dunia/peta.js';
import { rapikanKehidupan } from '../hidup/kehidupan.js';

const KUNCI = 'cairo-life-1';

// Nama: huruf dari bahasa apa pun, spasi, dan tanda ' . -  Paling panjang 14 huruf.
export const bersihkanNama = s => [...String(s ?? '').normalize('NFC').replace(/[\u2018\u2019`]/g, "'").replace(/[^\p{L}\p{M} '.-]/gu, '').replace(/\s+/g, ' ').replace(/^[ '.-]+/, '')].slice(0, 14).join('').trim();

const objek = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), angka = (v, lo, hi, asal) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : asal);

// Data yang rusak atau dari versi lama dibetulkan, supaya permainan tetap bisa dibuka.
export function rapikan(d) {
  const a = objek(d), t = objek(a.atur), m = objek(a.main), k = {};
  for (const [id, v] of Object.entries(objek(m.kenal))) if (/^[a-z]{2,12}$/.test(id)) k[id] = { kali: Math.round(angka(v?.kali, 1, 9999, 1)), hari: Math.round(angka(v?.hari, 1, 99999, 1)), topik: Array.isArray(v?.topik) ? v.topik.filter(n => Number.isInteger(n) && n >= 0 && n < 9) : [] };
  const nama = bersihkanNama(a.nama), ada = !!nama && a.main && typeof a.main === 'object';
  return {
    versi: 1, nama, rupa: rapikanRupa(a.rupa), latar: LATAR.some(l => l.id === a.latar) ? a.latar : LATAR[0].id,
    main: ada ? { hari: Math.round(angka(m.hari, 1, 99999, 1)), jam: angka(m.jam, 0, 23.999, 8), x: angka(m.x, BATAS.x0, BATAS.x1, null), z: angka(m.z, BATAS.z0, BATAS.z1, null), arah: angka(m.arah, -100, 100, 0), kenal: k, tugas: Array.isArray(m.tugas) ? m.tugas.filter(s => typeof s === 'string') : [], ...rapikanKehidupan(m) } : null,
    atur: { mutu: ['rendah', 'sedang', 'tinggi'].includes(t.mutu) ? t.mutu : '', teks: angka(t.teks, .85, 1.5, 1), kontras: t.kontras === true, peka: angka(t.peka, .3, 2.5, 1), balikY: t.balikY === true, kameraIkut: t.kameraIkut !== false, mendatar: t.mendatar !== false, suara: angka(t.suara, 0, 1, .8), suasana: angka(t.suasana, 0, 1, .7), bisu: t.bisu === true, kata: t.kata !== false },
  };
}
export function muat() { try { return rapikan(JSON.parse(localStorage.getItem(KUNCI))); } catch { return rapikan(null); } }
export function simpan(d) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); return true; } catch { return false; } }
