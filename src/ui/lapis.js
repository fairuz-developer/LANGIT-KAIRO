// Lapisan tulisan yang menempel pada benda di dunia 3D: tanda misi, balon bicara, bunyi langkah, angka pukulan, dan awan hujan.
import * as T from 'three';
import { ikon } from './ikon.js';
import { aman } from './halaman.js';

const v = new T.Vector3(), v2 = new T.Vector3();
export class Lapis {
  constructor(akar) { this.akar = akar; this.tanda = new Map(); this.ucapan = []; this.kata = []; this.awan = null; this.darah = new Map(); this.tampak = true; this.pakaiKata = true; }
  bersih() { this.akar.innerHTML = ''; this.tanda.clear(); this.ucapan = []; this.kata = []; this.awan = null; this.darah.clear(); }
  #layar(x, y, z, k) { v.set(x, y, z).applyMatrix4(k.matrixWorldInverse); const depan = v.z < -.2; v2.copy(v).applyMatrix4(k.projectionMatrix); return { x: (v2.x + 1) / 2 * this.w, y: (1 - v2.y) / 2 * this.h, depan, jauh: -v.z }; }

  // daftar = [{ id, x, y, z, ikon, warna, judul, sub, jarak, lacak }]. Yang dilacak selalu terlihat, menempel di tepi layar kalau di luar pandangan
  aturTanda(daftar) { this.daftar = daftar; }
  ucap(benda, arab, indo, lama = 3.4) { for (const u of this.ucapan) if (u.benda === benda) u.sisa = 0; if (this.ucapan.length > 5) this.ucapan[0].sisa = 0; const e = document.createElement('div'); e.className = 'balon'; e.innerHTML = `${arab ? `<b lang="ar" dir="rtl">${aman(arab)}</b>` : ''}<span>${aman(indo)}</span>`; this.akar.append(e); this.ucapan.push({ benda, e, sisa: lama }); }
  diam(benda) { for (const u of this.ucapan) if (!benda || u.benda === benda) u.sisa = 0; }
  // Tulisan yang melompat lalu hilang. jenis: 'langkah', 'aksi', 'angka', 'luka', 'exp'
  tulis(isi, x, y, z, jenis = 'langkah') { if (jenis === 'langkah' && (!this.pakaiKata || this.kata.filter(k => k.jenis === jenis).length > 2)) return; if (this.kata.length > 14) this.kata.shift().e.remove(); const e = document.createElement('i'); e.className = 'kata-' + jenis; e.textContent = isi; e.style.setProperty('--p', `${(Math.random() - .5) * 16}deg`); this.akar.append(e); this.kata.push({ e, x, y, z, t: 0, lama: { langkah: .5, aksi: .7, angka: .75, luka: .8, exp: 1.5 }[jenis], jenis, naik: jenis === 'langkah' ? .15 : jenis === 'exp' ? .9 : .7 }); }
  aturDarah(daftar) { const ada = new Set(); for (const d of daftar) { ada.add(d.id); let q = this.darah.get(d.id); if (!q) { const e = document.createElement('div'); e.className = 'darah'; e.innerHTML = '<u></u>'; this.akar.append(e); q = { e }; this.darah.set(d.id, q); } q.d = d; q.e.firstChild.style.transform = `scaleX(${d.isi})`; } for (const [id, q] of this.darah) if (!ada.has(id)) { q.e.remove(); this.darah.delete(id); } }
  aturAwan(benda, berat) { if (!benda) { this.awan?.e.remove(); this.awan = null; return; } if (!this.awan) { const e = document.createElement('div'); e.className = 'awan'; e.innerHTML = '<svg viewBox="0 0 40 24"><path d="M10 21a7 7 0 0 1-.6-14A9.500 9.500 0 0 1 27.500 6 7.600 7.600 0 0 1 30 21z"/></svg><u></u><u></u><u></u><u></u>'; this.akar.append(e); this.awan = { e }; } this.awan.benda = benda; this.awan.e.classList.toggle('berat', berat); }

  perbarui(dt, kamera, w, h, sisi) { // sisi = ruang yang terpakai papan info: { atas, bawah, kiri, kanan }
    this.w = w; this.h = h; const letak = (e, p, op = 1) => { e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; e.style.opacity = op; };
    const ada = new Set(), papan = []; for (const d of (this.tampak && this.daftar) || []) {
      const p = this.#layar(d.x, d.y + .35, d.z, kamera); let tepi = !p.depan || p.x < sisi.kiri || p.x > w - sisi.kanan || p.y < sisi.atas || p.y > h - sisi.bawah; const sudut = p.depan && p.x < sisi.papanX && p.y < sisi.papanY; if ((tepi || sudut) && !d.lacak) continue; if (sudut) { p.y = sisi.papanY + 14; tepi = p.x < sisi.kiri; } ada.add(d.id); let q = this.tanda.get(d.id); if (!q) { const e = document.createElement('div'); e.innerHTML = '<i></i><p><b></b><em></em><small></small></p><s></s>'; this.akar.append(e); q = { e, isi: '' }; this.tanda.set(d.id, q); }
      const isi = d.ikon + d.warna + d.judul + (d.sub || ''), m = `${Math.round(d.jarak)} m`; if (q.isi !== isi) { q.isi = isi; q.e.firstChild.innerHTML = ikon(d.ikon); q.e.querySelector('b').textContent = d.judul; q.e.querySelector('small').textContent = d.sub || ''; } if (q.m !== m) { q.m = m; q.e.querySelector('em').textContent = m; } const kelas = `tanda ${d.warna}${tepi ? ' tepi' : ''}${d.lacak ? ' lacak' : ''}${d.jarak > 45 && !d.lacak ? ' jauh' : ''}`; if (q.kelas !== kelas) q.e.className = q.kelas = kelas;
      if (tepi) { const cx = w / 2, cy = h * .48; let dx = p.x - cx, dy = p.y - cy; if (!p.depan) { dx = (dx > 0 ? -1 : 1) * w; dy = -h * .06; } /* di belakang: menempel di sisi kiri atau kanan */ const l = q.e.offsetWidth / 2 + 6, a = dx > 0 ? w - sisi.kanan - l : sisi.kiri + l, k = Math.min(Math.abs((a - cx) / (dx || 1e-3)), Math.abs(((dy > 0 ? h - sisi.bawah : sisi.atas) - cy) / (dy || 1e-3))); p.x = cx + dx * k; p.y = cy + dy * k; }
      const L = q.e.offsetWidth / 2, H = q.e.offsetHeight || 34; for (const o of papan) if (Math.abs(o.x - p.x) < o.L + L + 4 && Math.abs(o.y - p.y) < H + 4) p.y = o.y - H - 5; papan.push({ x: p.x, y: p.y, L }); if (p.x - L < sisi.papanX && p.y < sisi.papanY + H) p.y = sisi.papanY + H; letak(q.e, p, d.jarak < 2.2 && !d.lacak ? .55 : 1);
    } for (const [id, q] of this.tanda) if (!ada.has(id)) { q.e.remove(); this.tanda.delete(id); }
    for (const u of this.ucapan) { u.sisa -= dt; const b = u.benda, p = this.#layar(b.x, (b.y || 0) + (b.tinggiBalon || 2.02), b.z, kamera), d = p.jauh; const l = u.e.offsetWidth / 2 + 8; p.x = Math.min(w - (sisi.panel || 0) - l, Math.max(l, p.x)); for (const o of papan) if (Math.abs(o.x - p.x) < o.L + l && p.y > o.y - 40 && p.y - u.e.offsetHeight < o.y) p.y = o.y - 40; p.y = Math.max(u.e.offsetHeight + 8, p.y); letak(u.e, p, u.sisa < .3 ? Math.max(0, u.sisa / .3) : 1); u.e.style.display = p.depan && d < 26 ? '' : 'none'; if (u.sisa <= 0) u.e.remove(); } this.ucapan = this.ucapan.filter(u => u.sisa > 0);
    for (const k of this.kata) { k.t += dt; const u = k.t / k.lama, p = this.#layar(k.x, k.y + k.naik * Math.min(1, u * 1.6), k.z, kamera); k.e.style.display = p.depan ? '' : 'none'; letak(k.e, p, u > .65 ? Math.max(0, (1 - u) / .35) : 1); if (u >= 1) k.e.remove(); } this.kata = this.kata.filter(k => k.t < k.lama);
    for (const q of this.darah.values()) { const p = this.#layar(q.d.x, q.d.y + 2.05, q.d.z, kamera); q.e.style.display = p.depan ? '' : 'none'; letak(q.e, p); }
    if (this.awan) { const b = this.awan.benda, p = this.#layar(b.x, b.y + 2.25, b.z, kamera); this.awan.e.style.display = p.depan && this.tampak ? '' : 'none'; const s = Math.min(1.25, 5.4 / Math.max(2, p.jauh)); this.awan.e.style.transform = `translate(${p.x}px, ${p.y}px) scale(${s})`; }
  }
}
