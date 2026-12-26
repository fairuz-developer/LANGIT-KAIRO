// Animasi tubuh yang dihitung langsung: diam, jalan, lari, lompat, jatuh, mendarat.
import { bedaSudut, campur, dekati, halus, jepit, TAU } from '../inti/mat.js';

const SENDI = ['pinggul', 'dada', 'kepala', 'lenganKi', 'sikuKi', 'tanganKi', 'lenganKa', 'sikuKa', 'tanganKa', 'pahaKi', 'lututKi', 'kakiKi', 'pahaKa', 'lututKa', 'kakiKa', 'kainKi'];
const PAHA = .34, BETIS = .34, TUMIT = .09;

export class GerakTubuh {
  constructor(tubuh) { this.tubuh = tubuh; this.fase = 0; this.waktu = Math.random() * 9; this.kedip = 2; this.darat = 9; this.pose = Object.fromEntries(SENDI.map(s => [s, [0, 0, 0]])); this.angkat = 0; this.lean = 0; this.langkahKaki = null; }

  // k: { laju, diTanah, vy, belok } — belok = kecepatan putar badan
  perbarui(dt, k) {
    const { tulang } = this.tubuh, P = this.pose, t = this.waktu += dt, laju = k.laju, jalan = halus(.15, 1.6, laju), lari = halus(3.8, 6.6, laju), S = (n, x = 0, y = 0, z = 0) => { P[n][0] = x; P[n][1] = y; P[n][2] = z; };
    const lalu = this.fase; if (k.diTanah) this.fase += dt * laju / campur(.72, 1.28, lari) * Math.PI; const f = this.fase, s = Math.sin(f), c = Math.cos(f);
    if (k.diTanah && laju > .8 && Math.floor(lalu / Math.PI) !== Math.floor(f / Math.PI)) this.langkahKaki?.(lari);
    if (k.diTanah && !this.tadiTanah) this.darat = k.vyLalu < -4 ? 0 : 9; this.tadiTanah = k.diTanah; this.darat += dt;
    let cepat = 16;
    if (k.diTanah) {
      const A = campur(.5, .92, lari) * jalan, nafas = Math.sin(t * 2.1), lk = campur(1, 1.75, lari) * jalan, maju = .16 * lari;
      for (const [q, u, v] of [['Ki', s, c], ['Ka', -s, -c]]) {
        const ayun = Math.max(0, v), paha = -A * u - maju - .32 * lari * ayun, lutut = .06 + .12 * lari + lk * ayun ** 1.3 + .18 * jalan * Math.max(0, -v) * Math.max(0, u);
        S('paha' + q, paha, 0, q === 'Ki' ? .03 : -.03); S('lutut' + q, lutut); S('kaki' + q, jepit(-(paha + lutut) * .75 + .55 * lari * Math.max(0, -u) * ayun, -.6, .7));
        const m = q === 'Ki' ? 1 : -1; S('lengan' + q, campur(.55, .95, lari) * jalan * u + .05 * (1 - jalan), 0, m * (.1 + .05 * lari + .02 * nafas * (1 - jalan))); S('siku' + q, -(.2 + .12 * jalan + 1.25 * lari + .25 * jalan * Math.max(0, -u)), 0, -m * .12 * lari); S('tangan' + q, -.1, 0, 0);
      }
      S('pinggul', .05 * lari, -.13 * s * jalan, .035 * c * jalan * (1 - lari)); S('dada', .03 * jalan + .2 * lari + .012 * nafas * (1 - jalan), .2 * s * jalan, 0); const tengok = Math.sin(t * .37) * Math.sin(t * .23 + 1) * (1 - jalan); S('kepala', -.03 * jalan - .2 * lari + .02 * Math.sin(t * 2.1 - .6) * (1 - jalan), -.09 * s * jalan + .5 * tengok, .03 * tengok);
      if (this.darat < .24) { const d = Math.sin(this.darat / .24 * Math.PI) * (1 - .5 * jalan); for (const q of ['Ki', 'Ka']) { P['paha' + q][0] -= .75 * d; P['lutut' + q][0] += 1.35 * d; P['kaki' + q][0] -= .6 * d; P['lengan' + q][2] += (q === 'Ki' ? .5 : -.5) * d; } P.dada[0] += .28 * d; cepat = 30; }
      this.lean = dekati(this.lean, jepit(-k.belok * .045 * lari - k.belok * .015 * jalan, -.22, .22), 8, dt);
    } else {
      const naik = halus(-3, 4, k.vy); cepat = 13;
      S('pahaKi', campur(-.45, -1.15, naik), 0, .06); S('lututKi', campur(.65, 1.5, naik)); S('kakiKi', .35); S('pahaKa', campur(.15, .3, naik), 0, -.06); S('lututKa', campur(.5, .75, naik)); S('kakiKa', .5);
      const kibas = Math.sin(t * 16) * .1 * (1 - naik); S('lenganKi', campur(-.3, -1.3, naik), 0, campur(1.25, .5, naik) + kibas); S('lenganKa', campur(-.3, .5, naik), 0, -campur(1.25, .7, naik) - kibas); S('sikuKi', -.6); S('sikuKa', -.7); S('tanganKi'); S('tanganKa'); S('pinggul', .05); S('dada', campur(.16, .02, naik)); S('kepala', campur(.2, -.12, naik)); this.lean = dekati(this.lean, 0, 6, dt);
    }
    S('kainKi', .12 + .5 * jalan * (.5 + .5 * lari) + Math.sin(t * 7) * .08 * jalan + (k.diTanah ? 0 : jepit(-k.vy * .09, -.3, 1)), 0, Math.sin(f) * .1 * jalan); cepat = Math.max(cepat, laju * 3.2);
    for (const n of SENDI) { const r = tulang[n].rotation, p = P[n]; r.set(dekati(r.x, p[0], cepat, dt), dekati(r.y, p[1], cepat, dt), dekati(r.z, p[2] + (n === 'pinggul' ? this.lean : 0), cepat, dt)); }
    // pinggul naik-turun supaya kaki terendah selalu pas di tanah
    const jangkau = q => { const a = tulang['paha' + q].rotation.x + tulang.pinggul.rotation.x, b = a + tulang['lutut' + q].rotation.x; return Math.cos(a) * PAHA + Math.cos(b) * BETIS + TUMIT + .03; };
    const tuju = k.diTanah ? Math.max(jangkau('Ki'), jangkau('Ka')) + .05 * lari * Math.abs(c) - .8 : -.02; this.angkat = dekati(this.angkat, tuju, k.diTanah ? 26 : 10, dt); tulang.pinggul.position.y = tulang.pinggul.userData.asal.y + this.angkat;
    // kedipan mata
    this.kedip -= dt; if (this.kedip < -.14) this.kedip = 1.6 + Math.random() * 3.2; const buka = this.kedip < 0 ? 1 - Math.sin(-this.kedip / .14 * Math.PI) * .92 : 1; tulang.mataKi.scale.y = tulang.mataKa.scale.y = buka;
  }
}
