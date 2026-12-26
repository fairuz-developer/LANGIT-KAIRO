// Lapisan layar laga: batang tenaga, tanda "!", dan kata-kata komik, digambar di kanvas 2D.
import { V3, clamp } from './core.js';
const v = new V3();
export class Layar {
  constructor(G, cv) { this.G = G; this.cv = cv; this.on = false; }
  titik(x, y, z) { v.set(x, y, z).project(this.G.cam); return v.z > 1 ? null : [(v.x * .5 + .5) * this.w, (.5 - v.y * .5) * this.h]; }
  gambar() {
    const G = this.G, A = G.aksi, ada = A.l.length > 0 || A.pop.length > 0 || !!G.gel; if (!ada) { if (this.on) { this.cv.style.display = 'none'; this.on = false; } return; } if (!this.on) { this.cv.style.display = 'block'; this.on = true; }
    const dpr = Math.min(1.5, devicePixelRatio || 1), w = this.w = innerWidth, h = this.h = innerHeight, cv = this.cv; if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr | 0; cv.height = h * dpr | 0; } const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const u = clamp(Math.min(w, h * 1.5) / 1000, .62, 1.15);
    if (!G.cine) for (const e of A.l) {
      if (['siaga', 'dibawa', 'kalah'].includes(e.st)) continue; const p = e.p.pos, d = Math.hypot(p.x - G.cam.position.x, p.z - G.cam.position.z); if (d > 40) continue; const t = this.titik(p.x, p.y + (e.st === 'jatuh' ? .9 : 2.02), p.z); if (!t) continue; const s = u * clamp(7 / d, .45, 1.25), bw = (e.max > 120 ? 150 : 84) * s, bh = 10 * s;
      if (e.st !== 'lari') { e.hv = (e.hv ?? 1) + (clamp(e.hp / e.max) - (e.hv ?? 1)) * .16; const x = t[0] - bw / 2, y = t[1] - bh, sk = bh * .6, kotak = (a, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + sk, y); g.lineTo(x + sk + bw * a, y); g.lineTo(x + bw * a, y + bh); g.lineTo(x, y + bh); g.closePath(); g.fill(); }; g.lineWidth = 5 * s; g.strokeStyle = '#140c26'; g.beginPath(); g.moveTo(x + sk, y); g.lineTo(x + sk + bw, y); g.lineTo(x + bw, y + bh); g.lineTo(x, y + bh); g.closePath(); g.stroke(); kotak(1, '#3a2452'); kotak(e.hv, '#fff'); kotak(clamp(e.hp / e.max), e === A.T ? '#ff5c7a' : '#c4506e'); if (e.nama) this.teks(e.nama, t[0], y - 13 * s, 19 * s, '#fff8ef'); }
      else if (e === A.bisa?.e) this.teks('SERGAP!', t[0], t[1] - 8 * s, 30 * s, '#3fdcc8');
      if (e.st === 'ancang') { const k = 1 + Math.sin(e.t * 26) * .12; this.teks('!', t[0], t[1] - 38 * s, 62 * s * k, '#ff4d3a'); } if (e.st === 'pusing') for (let i = 0; i < 3; i++) { const a = e.t * 5 + i * 2.09; this.teks('★', t[0] + Math.cos(a) * 26 * s, t[1] - 20 * s + Math.sin(a) * 7 * s, 20 * s, '#ffd24a'); }
    }
    if (G.gel && !G.cine) this.balon(G.gel);
    for (const q of A.pop) { const t = this.titik(q.x, q.y + q.t * .5, q.z); if (!t) continue; const k = q.t < .09 ? .4 + q.t / .09 * .9 : 1.3 - Math.min(.3, (q.t - .09) * 2); g.save(); g.globalAlpha = clamp((.75 - q.t) * 5); g.translate(t[0], t[1]); g.rotate(q.r * Math.PI / 180); this.teks(q.s, 0, 0, 44 * u * k * q.b, q.c); g.restore(); }
  }
  // balon kata ala komik di atas kepala orang yang bicara
  balon(q) {
    const G = this.G, g = this.cv.getContext('2d'), w = this.w, h = this.h, p = q.p.pos, u = clamp(Math.min(w, h * 1.6) / 1050, .78, 1.12), d = Math.hypot(p.x - G.cam.position.x, p.z - G.cam.position.z), t = this.titik(p.x, p.y + (q.p.L.H < .8 ? 1.5 : 2.05), p.z); if (d > 60) return; const f = 17 * u, mw = Math.min(300 * u, w * .7); g.font = `700 ${f}px Cairo`; if (!q.b || q.bw !== mw) { q.bw = mw; q.b = ['']; for (const k of q.s.split(' ')) { const i = q.b.length - 1, c = q.b[i] ? q.b[i] + ' ' + k : k; if (g.measureText(c).width > mw) q.b.push(k); else q.b[i] = c; } }
    const lh = f * 1.32, nf = 16 * u, W = Math.max(...q.b.map(s => g.measureText(s).width), 60) + 30 * u, H = q.b.length * lh + nf + 20 * u; let x = t ? t[0] : w / 2, y = t ? t[1] - 14 * u - H : 74; const luar = !t || t[0] < -20 || t[0] > w + 20; x = clamp(x, W / 2 + 10, w - W / 2 - 10); y = clamp(y, 58, h * .56 - H); const k = Math.min(1, q.t * 9), s = k < 1 ? .6 + k * .45 : 1, r = 13 * u; g.save(); g.globalAlpha = Math.min(1, k, (q.T - q.t) * 5); g.translate(x, y + H); g.scale(s, s); g.beginPath(); g.roundRect(-W / 2, -H, W, H, r); g.lineWidth = 7 * u; g.strokeStyle = '#140c26'; g.fillStyle = '#fff8ef'; g.stroke(); if (!luar && t[1] > y + H) { const tx = clamp(t[0] - x, -W / 2 + 22 * u, W / 2 - 22 * u), e = () => { g.beginPath(); g.moveTo(tx - 9 * u, -3); g.lineTo(tx + 1, 13 * u); g.lineTo(tx + 10 * u, -3); }; e(); g.stroke(); e(); g.fill(); } g.beginPath(); g.roundRect(-W / 2, -H, W, H, r); g.fill();
    g.fillStyle = '#c2304f'; g.font = `400 ${nf}px Lalezar`; g.fillText(q.n, 0, -H + 9 * u + nf * .5); g.fillStyle = '#1b1033'; g.font = `700 ${f}px Cairo`; q.b.forEach((s, i) => g.fillText(s, 0, -H + nf + 13 * u + lh * (i + .5))); g.restore();
  }
  teks(s, x, y, px, c) { const g = this.cv.getContext('2d'); g.font = `400 ${px}px Lalezar`; g.strokeStyle = '#140c26'; g.lineWidth = px * .24; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
}
