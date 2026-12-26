// Animasi tubuh yang dihitung langsung: diam, jalan, lari, lompat, mendarat, duduk, berbicara, dan bersepeda.
import { campur, dekati, halus, jepit } from '../inti/mat.js';

const SENDI = ['pinggul', 'dada', 'kepala', 'lenganKi', 'sikuKi', 'tanganKi', 'lenganKa', 'sikuKa', 'tanganKa', 'pahaKi', 'lututKi', 'kakiKi', 'pahaKa', 'lututKa', 'kakiKa', 'kain'];
const PAHA = .43, BETIS = .42, TUMIT = .085, LENGAN = .264, HASTA = .245;
const SADEL = [.985, -.25], CONDONG = [.2, .17]; // letak pangkal paha di atas sepeda, dan condong badan

// Dua ruas (paha-betis atau lengan-hasta) dari pangkal ke ujung (turun, maju): mengembalikan [sudut ke titik, tekuk, selisih ruas pertama]
function jangkauan(turun, maju, a, b) { const d = Math.min(Math.hypot(turun, maju), a + b - .004), k = Math.acos(jepit((d * d - a * a - b * b) / (2 * a * b), -1, 1)); return [Math.atan2(maju, turun), k, Math.atan2(b * Math.sin(k), a + b * Math.cos(k))]; }

export class GerakTubuh {
  constructor(tubuh) { this.tubuh = tubuh; this.fase = 0; this.waktu = Math.random() * 9; this.kedip = 2; this.darat = 9; this.pose = Object.fromEntries(SENDI.map(s => [s, [0, 0, 0]])); this.angkat = 0; this.lean = 0; this.langkahKaki = null; }

  // Jurus: ditumpangkan di atas gerak biasa. a = { n: nama, u: kemajuan 0..1 }
  #jurus(a, S, P) {
    const n = a.n, u = a.u, k = n === 'ancang' || n === 'laga' ? Math.min(1, u) : u < .38 ? halus(0, .38, u) : 1 - halus(.42, 1, u), jaga = (q, m) => { S('lengan' + q, -.72, 0, m * .1); S('siku' + q, -1.75, 0, -m * .55); S('tangan' + q, 0); };
    if (n === 'bawa') { for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('lengan' + q, -.55, 0, m * .04); S('siku' + q, -1.05, 0, -m * .12); S('tangan' + q, 0); } return; }
    if (n === 'laga') { jaga('Ki', 1); jaga('Ka', -1); P.dada[0] += .1; for (const q of ['Ki', 'Ka']) { P['paha' + q][0] -= .16; P['lutut' + q][0] += .3; } return; }
    if (n === 'pukul0' || n === 'pukul1') { const m = n === 'pukul0' ? 1 : -1, q = m > 0 ? 'Ki' : 'Ka', r = m > 0 ? 'Ka' : 'Ki'; jaga(r, -m); S('lengan' + q, campur(-.5, -1.62, k), 0, campur(m * .25, -m * .16, k)); S('siku' + q, campur(-2, -.04, k)); S('tangan' + q, 0); P.dada[1] = -m * campur(-.3, .62, k); P.dada[0] = .12 + .12 * k; P.pinggul[1] = -m * .28 * k; P.kepala[1] = m * .4 * k; P['paha' + r][0] -= .5 * k; P['lutut' + r][0] += .45 * k; return; }
    if (n === 'pukul2') { jaga('Ki', 1); jaga('Ka', -1); S('pahaKa', campur(-.7, -1.72, k), 0, 0); S('lututKa', campur(1.7, .06, k)); S('kakiKa', -.2); S('pahaKi', -.1); S('lututKi', .24); P.pinggul[0] = -.32 * k; P.dada[0] = -.12 * k; P.kepala[0] = .3 * k; return; }
    if (n === 'lempar') { S('lenganKa', campur(-2.9, -1.05, halus(.2, .5, u)), 0, -.15); S('sikuKa', campur(-1.5, -.1, halus(.2, .5, u))); jaga('Ki', 1); P.dada[1] = campur(-.5, .4, halus(.15, .5, u)); return; }
    if (n === 'hentak') { const t = halus(0, .38, u), d = halus(.38, .5, u), v = t - d; S('pahaKa', -1.6 * v); S('lututKa', 1.9 * v); for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('lengan' + q, -.4 - 1.9 * v, 0, m * (.4 + .6 * d * (1 - halus(.6, 1, u)))); S('siku' + q, -.7); } P.dada[0] = -.2 * v + .35 * d * (1 - halus(.6, 1, u)); return; }
    if (n === 'lesat') { P.dada[0] = .5; P.pinggul[0] = .3; P.kepala[0] = -.6; S('pahaKi', -1.2); S('lututKi', .9); S('pahaKa', .75); S('lututKa', .5); S('lenganKi', .9, 0, .3); S('lenganKa', .9, 0, -.3); S('sikuKi', -.3); S('sikuKa', -.3); return; }
    if (n === 'ancang') { S('lenganKa', .75 * k, 0, -.55); S('sikuKa', -2.1); jaga('Ki', 1); P.dada[1] = -.55 * k; P.dada[0] = -.08; P['pahaKi'][0] -= .3; P['lututKi'][0] += .4; return; }
    if (n === 'kena') { P.dada[0] = -.42 * k; P.kepala[0] = -.3 * k; for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('lengan' + q, -.9 * k, 0, m * .75 * k); S('siku' + q, -.7); } return; }
    if (n === 'rebah') { S('dada', .1); S('kepala', .25); for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('lengan' + q, -.3, 0, m * 1.15); S('siku' + q, -.5); S('paha' + q, -.35 - m * .2, 0, m * .16); S('lutut' + q, .55 + m * .25); } }
  }

  // k: { laju, diTanah, vy, belok, sikap } — belok = kecepatan putar badan, sikap = 'duduk' | 'bicara' | 'jaga' | 'sepeda' (dengan kayuh = putaran pedal, kemudi = belok setang)
  perbarui(dt, k) {
    const { tulang } = this.tubuh, P = this.pose, t = this.waktu += dt, laju = k.laju, jalan = halus(.15, 1.6, laju), lari = halus(3, 5.6, laju), S = (n, x = 0, y = 0, z = 0) => { P[n][0] = x; P[n][1] = y; P[n][2] = z; };
    const lalu = this.fase; if (k.diTanah) this.fase += dt * laju / campur(.74, 1.36, lari) * Math.PI; const f = this.fase, s = Math.sin(f), c = Math.cos(f);
    if (k.diTanah && laju > .8 && Math.floor(lalu / Math.PI) !== Math.floor(f / Math.PI)) this.langkahKaki?.(lari);
    if (k.diTanah && !this.tadiTanah) this.darat = k.vyLalu < -4 ? 0 : 9; this.tadiTanah = k.diTanah; this.darat += dt;
    let cepat = 16;
    if (k.sikap === 'setir') { const n = Math.sin(t * 31) * .006; cepat = 14; S('pinggul', -.04); S('dada', .16 + n, 0, 0); S('kepala', -.08, jepit(k.belok * .22, -.4, .4)); for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('paha' + q, -1.38, 0, m * .16); S('lutut' + q, 1.2); S('kaki' + q, .1); S('lengan' + q, -.86 - m * jepit(k.belok * .16, -.24, .24), 0, m * .02); S('siku' + q, -.42); S('tangan' + q, 0); }
    } else if (k.sikap === 'duduk') {
      const n = Math.sin(t * 1.7); cepat = 7; S('pinggul', -.08); S('dada', .1 + .01 * n); S('kepala', -.02, .35 * Math.sin(t * .31) * Math.sin(t * .17 + 2)); for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('paha' + q, -1.42, 0, m * .09); S('lutut' + q, 1.45); S('kaki' + q, 0); S('lengan' + q, -.2, 0, m * .02); S('siku' + q, -.92, 0, -m * .3); S('tangan' + q, -.35); }
    } else if (k.sikap === 'sepeda') { // kaki mengikuti pedal dan tangan memegang setang
      this.lamaSepeda = (this.lamaSepeda || 0) + dt; cepat = Math.min(70, 9 + this.lamaSepeda * 60); const sk = this.tubuh.skala, [a1, a2] = CONDONG, py = SADEL[0] + .03 * sk, by = py + sk * (.195 * Math.cos(a1) + .265 * Math.cos(a1 + a2)), bz = SADEL[1] + sk * (.195 * Math.sin(a1) + .265 * Math.sin(a1 + a2)); S('pinggul', a1); S('dada', a2, -.35 * k.kemudi); S('kepala', -a1 - a2 + .06, .5 * k.kemudi);
      for (const [q, m] of [['Ki', 1], ['Ka', -1]]) {
        const p = k.kayuh + (m > 0 ? Math.PI : 0), [f, t, u] = jangkauan((SADEL[0] - (.39 + .165 * Math.cos(p))) / sk, (-.145 + .165 * Math.sin(p) - SADEL[1]) / sk, PAHA, BETIS); S('paha' + q, -(f + u) - a1, 0, m * .05); S('lutut' + q, t); S('kaki' + q, f + u - t + .12 - .14 * Math.sin(p));
        const [g, e, v] = jangkauan((by - 1.075) / sk, (.15 - m * .27 * Math.sin(k.kemudi) - bz) / sk, LENGAN, HASTA); S('lengan' + q, -(g - v) - a1 - a2, 0, m * .13); S('siku' + q, -e, 0, -m * .05); S('tangan' + q, .25);
      }
    } else if (k.diTanah) {
      const A = campur(.46, .86, lari) * jalan, nafas = Math.sin(t * 2.1), lk = campur(.95, 1.8, lari) * jalan, maju = .16 * lari;
      for (const [q, u, v] of [['Ki', s, c], ['Ka', -s, -c]]) {
        const ayun = Math.max(0, v), paha = -A * u - maju - .32 * lari * ayun, lutut = .06 + .12 * lari + lk * ayun ** 1.3 + .18 * jalan * Math.max(0, -v) * Math.max(0, u);
        S('paha' + q, paha, 0, q === 'Ki' ? .03 : -.03); S('lutut' + q, lutut); S('kaki' + q, jepit(-(paha + lutut) * .75 + .55 * lari * Math.max(0, -u) * ayun, -.6, .7));
        const m = q === 'Ki' ? 1 : -1; S('lengan' + q, campur(.55, .95, lari) * jalan * u + .05 * (1 - jalan), 0, m * (-.085 + .13 * lari + .02 * nafas * (1 - jalan))); S('siku' + q, -(.16 + .12 * jalan + 1.25 * lari + .25 * jalan * Math.max(0, -u)), 0, -m * .12 * lari); S('tangan' + q, -.1, 0, 0);
      }
      S('pinggul', .05 * lari, -.13 * s * jalan, .035 * c * jalan * (1 - lari)); S('dada', .03 * jalan + .2 * lari + .012 * nafas * (1 - jalan), .2 * s * jalan, 0); const tengok = k.tenang ? 0 : Math.sin(t * .37) * Math.sin(t * .23 + 1) * (1 - jalan); S('kepala', -.03 * jalan - .2 * lari + .02 * Math.sin(t * 2.1 - .6) * (1 - jalan), -.09 * s * jalan + .5 * tengok, .03 * tengok);
      if (k.sikap === 'bicara') { const g = Math.sin(t * 3.1), h = Math.sin(t * 2.3 + 1); S('lenganKa', -.35 - .12 * g, 0, -.1); S('sikuKa', -1.15 - .3 * h, 0, .25); S('tanganKa', .1 + .2 * g); P.kepala[0] += .06 * Math.sin(t * 4.2); P.kepala[1] *= .1; cepat = 7; }
      else if (k.sikap === 'jaga') { for (const [q, m] of [['Ki', 1], ['Ka', -1]]) { S('lengan' + q, -.45, 0, m * .06); S('siku' + q, -1.35, 0, -m * .75); } cepat = 7; }
      if (this.darat < .24) { const d = Math.sin(this.darat / .24 * Math.PI) * (1 - .5 * jalan); for (const q of ['Ki', 'Ka']) { P['paha' + q][0] -= .75 * d; P['lutut' + q][0] += 1.35 * d; P['kaki' + q][0] -= .6 * d; P['lengan' + q][2] += (q === 'Ki' ? .5 : -.5) * d; } P.dada[0] += .28 * d; cepat = 30; }
      this.lean = dekati(this.lean, jepit(-k.belok * .045 * lari - k.belok * .015 * jalan, -.22, .22), 8, dt);
    } else {
      const naik = halus(-3, 4, k.vy); cepat = 13;
      S('pahaKi', campur(-.45, -1.15, naik), 0, .06); S('lututKi', campur(.65, 1.5, naik)); S('kakiKi', .35); S('pahaKa', campur(.15, .3, naik), 0, -.06); S('lututKa', campur(.5, .75, naik)); S('kakiKa', .5);
      const kibas = Math.sin(t * 16) * .1 * (1 - naik); S('lenganKi', campur(-.3, -1.3, naik), 0, campur(1.25, .5, naik) + kibas); S('lenganKa', campur(-.3, .5, naik), 0, -campur(1.25, .7, naik) - kibas); S('sikuKi', -.6); S('sikuKa', -.7); S('tanganKi'); S('tanganKa'); S('pinggul', .05); S('dada', campur(.16, .02, naik)); S('kepala', campur(.2, -.12, naik)); this.lean = dekati(this.lean, 0, 6, dt);
    }
    if (k.aksi) { this.#jurus(k.aksi, S, P); cepat = k.aksi.n === 'laga' || k.aksi.n === 'bawa' ? 12 : 34; }
    S('kain', .03 + .3 * jalan * (.3 + .7 * lari) + Math.sin(t * 7) * .05 * jalan + (k.diTanah ? 0 : jepit(-k.vy * .07, -.1, .8)), 0, Math.sin(f) * .06 * jalan); cepat = Math.max(cepat, laju * 3.2);
    for (const n of SENDI) { const r = tulang[n].rotation, p = P[n]; r.set(dekati(r.x, p[0], cepat, dt), dekati(r.y, p[1], cepat, dt), dekati(r.z, p[2] + (n === 'pinggul' ? this.lean : 0), cepat, dt)); }
    // pinggul naik-turun supaya kaki terendah selalu pas di tanah
    const jangkau = q => { const a = tulang['paha' + q].rotation.x + tulang.pinggul.rotation.x, b = a + tulang['lutut' + q].rotation.x; return Math.cos(a) * PAHA + Math.cos(b) * BETIS + TUMIT + .03; };
    if (k.sikap !== 'sepeda') this.lamaSepeda = 0; { const z = k.sikap === 'sepeda' ? SADEL[1] / this.tubuh.skala : 0, p = tulang.pinggul; p.position.z = dekati(p.position.z, p.userData.asal.z + z, 12, dt); }
    if (k.sikap === 'sepeda') { const sk = this.tubuh.skala; this.angkat = dekati(this.angkat, SADEL[0] / sk + .03 - tulang.pinggul.userData.asal.y, 14, dt); tulang.pinggul.position.y = tulang.pinggul.userData.asal.y + this.angkat; this.lean = 0; } else if (k.sikap === 'duduk' || k.sikap === 'setir') { this.angkat = dekati(this.angkat, -.43, 7, dt); tulang.pinggul.position.y = tulang.pinggul.userData.asal.y + this.angkat; } else {
    const tuju = k.diTanah ? Math.max(jangkau('Ki'), jangkau('Ka')) + .05 * lari * Math.abs(c) - .965 : -.02; this.angkat = dekati(this.angkat, tuju, k.diTanah ? 26 : 10, dt); tulang.pinggul.position.y = tulang.pinggul.userData.asal.y + this.angkat; }
    // mulut bergerak saat berbicara
    const bicara = k.sikap === 'bicara' ? .5 + .5 * Math.sin(t * 15) * Math.sin(t * 4.3) : 0; this.tubuh.ekspresi.y = bicara > .66 ? 2 : bicara > .3 ? 1 : 0;
    // kedipan mata
    this.kedip -= dt; if (this.kedip < -.14) this.kedip = 1.6 + Math.random() * 3.2; const buka = this.kedip < 0 ? 1 - Math.sin(-this.kedip / .14 * Math.PI) * .92 : 1; this.tubuh.ekspresi.x = buka < .35 ? 2 : buka < .8 ? 1 : 0;
  }
}
