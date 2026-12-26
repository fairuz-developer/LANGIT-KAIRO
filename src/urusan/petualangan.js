// Pengatur petualangan: menyatukan urusan warga, laga, tuktuk, naskah, peti, rute, dan kemajuan pemain dengan dunia dan layar.
// Aturan mainnya ada di berkas masing-masing (urusan.js, laga.js, tuktuk.js, kemajuan.js). Di sini semuanya disambungkan.
import { bedaSudut, dekati, jepit } from '../inti/mat.js';
import { TEMPAT, permukaan } from '../dunia/peta.js';
import { Penanda } from '../dunia/penanda.js';
import { Boneka, RUPA_HAROMI, RUPA_KARKUR } from '../laga/boneka.js';
import { Laga } from '../laga/laga.js';
import { ANTARAN, PANGKALAN, SEWA_TUKTUK, Tuktuk } from '../kendaraan/tuktuk.js';
import { TampilTuktuk } from '../kendaraan/tampilTuktuk.js';
import { SIARAN, namaLagu } from '../audio/radio.js';
import { LEMBAR } from '../kemajuan/naskah.js';
import { KEKUATAN, LENCANA, SUASANA, TARGET } from '../kemajuan/kemajuan.js';
import { tulisLE } from '../ekonomi/dompet.js';
import { HAROMI, KIRIM, KORBAN, LOKAL, MINGGIR, MUMET, PELAJAR, PENUMPANG, TERPUKUL } from '../dialog/celetukan.js';
import { JENIS_URUSAN, Urusan } from './urusan.js';
import { PEMERAN } from './perkara.js';
import { PETI } from './tempatPeti.js';
import { Jalur } from '../npc/jalur.js';

const pilih = a => a[Math.floor(Math.random() * a.length)], jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), menit = d => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}`;

export class Petualangan {
  // g = { adegan, padat, jalur, pemain, kamera, warga, lalu, ui, waktu, masukan, bunyi, suara, hidup(), data(), aksi: { selesai, kalah, perkara, catat, utama } }
  constructor(g) {
    this.g = g; this.penanda = new Penanda(g.adegan, g.padat); this.penanda.buatNaskah(LEMBAR); this.penanda.buatPeti(PETI); this.laga = new Laga(g.padat); this.tuktuk = PANGKALAN.map(p => Object.assign(new Tuktuk(g.padat, p), { asal: p })); this.tampilTuktuk = new TampilTuktuk(g.adegan, this.tuktuk);
    this.boneka = new Map(); this.antreBoneka = []; this.pakaiBoneka = new Map(); this.radio = null; this.maju = null; this.reset();
  }
  reset() {
    this.laga.bubar(); if (this.penumpang) this.penumpang.o.ikut = null; if (this.calon) this.calon.isi = []; this.setir = null; this.antar = null; this.penumpang = null; this.tujuan = null; this.lacak = null; this.arena = null; this.usai = null; this.rute = null; this.ruteKe = null; this.tungguRute = 0; this.pemeran = []; this.kilasAntre = []; this.sibukKilas = 0; this.minggir = []; this.tungguCeloteh = 6; this.mumet = 9; this.luka = 0; this.calon = { t: 0, isi: [] };
    for (const p of this.penanda.peti) p.visible = false; for (const n of this.penanda.naskah) n.visible = false; for (const b of this.boneka.values()) b.sembunyi(); this.penanda.sandal.visible = this.penanda.paket.visible = false; this.penanda.aturTiang([], this.g.pemain); this.penanda.aturPanah(null); this.tuktuk.forEach(t => this.#pulangkan(t));
  }
  // Dipanggil setiap permainan dimulai atau dilanjutkan
  mulai() { this.reset(); this.maju = this.g.hidup().maju; this.urusan = new Urusan(this.maju); this.hariPeti = 0; this.jamLalu = this.g.waktu.total; this.lx = this.g.pemain.x; this.lz = this.g.pemain.z; this.penanda.naskah.forEach((n, i) => { n.visible = !this.maju.naskah.includes(i); }); this.#hari(); }
  get pr() { return this.g.data().rupa.jk === 'P'; }
  get tegang() { return this.laga.musuh.some(m => m.hidup && m.keadaan !== 'jaga'); }

  // ---------- pengalaman, suasana hati, dan kabar ----------
  exp(n, op = {}) {
    const k = this.maju, p = this.g.pemain, naik = k.tambahExp(n); if (!op.diam) this.g.ui.lapis.tulis(`+${Math.round(n)} EXP`, p.x, p.y + 1.95, p.z, 'exp');
    if (naik) { this.kilas(`Level ${k.level}`, 'Naik level', `${naik} poin kekuatan baru`); this.g.bunyi('naikLevel'); this.penanda.hambur(p.x, p.y + .3, p.z, 0xffd25e, 22, 2.6, .07, 4); const buka = Object.values(KEKUATAN).filter(q => q.buka > k.level - naik && q.buka <= k.level); if (buka.length) this.g.ui.pesan(`Kekuatan baru terbuka: ${buka.map(q => q.nama).join(', ')}.`, 5000); }
    for (const id of k.periksaLencana()) { this.g.ui.pesan(`Lencana baru: ${LENCANA[id].nama}`, 5000); this.g.bunyi('benar', { keras: .7 }); }
  }
  kilas(...isi) { this.kilasAntre.push(isi); }
  target(id, n) { const t = this.maju.catatTarget(id, n); if (!t) return; this.g.ui.pesan(`Target hari ini tercapai: ${t.nama}`, 4200); this.g.bunyi('benar', { keras: .6 }); this.exp(t.exp, { diam: true }); if (this.maju.harian.beres.length === Object.keys(TARGET).length) { this.kilas('Semua target tuntas', 'Hari ini', '+60 EXP'); this.exp(60, { diam: true }); } }
  bantu(exp) { this.maju.jumlah.warga++; this.maju.ubahMood(9); this.exp(exp * (this.maju.jurusan === 'ushuluddin' ? 1.2 : 1)); this.target('warga', 1); }
  suasana(n) { this.maju?.ubahMood(n); }
  makan() { this.maju.ubahMood(9); this.maju.nyawa = Math.min(this.maju.maksNyawa, this.maju.nyawa + 25); }
  #hari() { const { waktu } = this.g; this.maju.gantiHari(waktu.hari); if (this.urusan.susun(waktu.hari, waktu.bagian, u => u.id === this.lacak || u === this.arena || jarak(u, this.g.pemain) < 60) && this.lacak && !this.urusan.isi.some(u => u.id === this.lacak)) this.lacak = null; if (this.hariPeti !== waktu.hari) { this.hariPeti = waktu.hari; for (const p of this.penanda.peti) p.visible = true; for (const t of this.tuktuk) if (t !== this.setir && t.sewa !== waktu.hari) t.sewa = 0; } }

  // ---------- badan tokoh sementara ----------
  #badan(kunci, rupa) { const b = this.boneka.get(kunci); if (b) return b; if (!this.antreBoneka.some(q => q[0] === kunci)) this.antreBoneka.push([kunci, rupa]); return null; }
  #peran(kunci, rupa, dt, k) { const b = this.#badan(kunci, rupa); if (!b) return; b.dipakai = true; b.atur(dt, k, this.g.kamera.kamera); }

  // ---------- tujuan dan rute ----------
  sasaran() {
    const a = this.antar; if (a) return { ...a.u.ke, judul: 'Antar ke sini', warna: 'hijau', ikon: 'paket' }; if (this.penumpang) return { ...this.penumpang.ke, judul: this.penumpang.ke.nama, warna: 'hijau', ikon: 'orang' }; if (this.tujuan) return { ...this.tujuan, judul: 'Tujuanmu', warna: 'emas', ikon: 'sasaran' };
    const u = this.lacak && this.urusan.isi.find(q => q.id === this.lacak); if (u) return { x: u.x, z: u.z, id: u.id }; const t = this.g.aksi.utama(); return t ? { ...t, judul: t.nama, warna: 'emas', ikon: 'sasaran' } : null;
  }
  aturTujuan(x, z) { if (x === null) { this.tujuan = null; return; } const p = { x, z }; this.g.padat.dorong(p, .5, .5, 1.7); this.tujuan = p; this.g.ui.pesan('Tujuan dipasang. Ikuti garis kuning.'); }
  aturLacak(id) { this.lacak = this.lacak === id ? null : id; this.tujuan = null; }
  // Rute hanya dihitung ulang kalau pemain menyimpang; selebihnya garisnya cukup dipotong dari belakang
  #jalan(dt, s) {
    this.tungguRute -= dt; if (!s) { this.rute = this.ruteKe = null; return; } const p = this.g.pemain; let r = this.rute, baru = !r || !this.ruteKe || jarak(this.ruteKe, s) > 2.5 || this.ruteRoda !== !!this.setir;
    if (!baru) { let baik = 1e9, di = 0, bx = 0, bz = 0; for (let i = 0; i + 1 < r.length && i < 6; i++) { const [a, b] = r[i], [c, d] = r[i + 1], ex = c - a, ez = d - b, t = jepit(((p.x - a) * ex + (p.z - b) * ez) / (ex * ex + ez * ez || 1), 0, 1), q = Math.hypot(a + ex * t - p.x, b + ez * t - p.z); if (q < baik - .01) { baik = q; di = i; bx = a + ex * t; bz = b + ez * t; } } if (baik > 6.5) baru = true; else { r.splice(0, di + 1, [bx, bz]); } }
    if (baru && this.tungguRute <= 0) { this.tungguRute = 1.4; const j = (this.setir ? (this.jalurRoda ??= new Jalur(this.g.padat, true)) : this.g.jalur).cari(p.x, p.z, s.x, s.z); this.ruteRoda = !!this.setir; this.ruteKe = { x: s.x, z: s.z }; this.rute = j && j.length > 1 ? [...j, [s.x, s.z]] : [[p.x, p.z], [s.x, s.z]]; }
  }

  // ---------- titik yang bisa ditekan (dibaca oleh interaksi.js) ----------
  titik() {
    if (!this.maju || this.setir || this.tegang) return []; const t = [], { pemain: p, waktu } = this.g, uang = this.g.hidup().dompet.uang;
    for (const u of this.urusan.isi) { if (u.jenis === 'perkara' && this.pemeran.some(q => q.u === u)) t.push({ x: u.x, z: u.z, r: 2.6, buat: () => ({ tombol: 'Tengahi', label: `menengahi “${u.judul}”`, lakukan: () => this.g.aksi.perkara(u) }) }); else if (u.jenis === 'antar' && !this.antar) t.push({ x: u.x, z: u.z, r: 2.2, buat: () => ({ tombol: `Ambil · ${tulisLE(u.upah)}`, label: `mengantar barang ke ${u.ke.nama}, upah ${tulisLE(u.upah)}`, lakukan: () => this.#ambil(u) }) }); }
    if (this.antar) { const k = this.antar.u.ke; t.push({ x: k.x, z: k.z, r: 2.6, berat: -2, buat: () => ({ tombol: 'Serahkan', label: 'menyerahkan barang', lakukan: () => this.#serah() }) }); }
    for (const k of this.tuktuk) if (jarak(k, p) < 4) { const milik = k.sewa === waktu.hari; t.push({ x: k.x, z: k.z, r: 2.5, buat: () => (milik ? { tombol: 'Naik', label: 'naik tuktuk', lakukan: () => this.naik(k) } : uang < SEWA_TUKTUK ? { tombol: `Tuktuk · ${tulisLE(SEWA_TUKTUK)}`, label: `sewa tuktuk ${tulisLE(SEWA_TUKTUK)}`, lakukan: () => this.g.ui.pesan('Uangmu belum cukup untuk menyewa tuktuk.') } : { tombol: `Sewa tuktuk · ${tulisLE(SEWA_TUKTUK)}`, label: `sewa tuktuk sehari, ${tulisLE(SEWA_TUKTUK)}`, lakukan: () => this.naik(k) }) }); }
    return t;
  }

  // ---------- antar barang ----------
  #ambil(u) { this.antar = { u, sisa: u.waktu }; this.lacak = null; this.tujuan = null; this.g.bunyi('kresek'); this.kilas(u.barang, 'Antar barang', `ke ${u.ke.nama}`, 1700); }
  #serah() {
    const { u, sisa } = this.antar, telat = sisa <= 0, upah = telat ? Math.round(u.upah / 2) : u.upah, { hidup, waktu, bunyi, ui, pemain: p } = this.g; this.antar = null; this.urusan.selesai(u); hidup().dompet.terima(upah, `Upah antar ${u.barang.toLowerCase()}`, waktu.hari); bunyi('koin'); ui.lapis.ucap({ x: u.ke.x, y: p.y, z: u.ke.z, tinggiBalon: 1.6 }, ...pilih(KIRIM)); ui.pesan(telat ? `Terlambat sedikit. Upahmu ${tulisLE(upah)}.` : `Tepat waktu! Upahmu ${tulisLE(upah)}.`); this.bantu(telat ? u.exp / 2 : u.exp); this.g.aksi.catat();
  }

  // ---------- perkara ----------
  // Dua pemeran berdiri berhadapan; dibaca juga oleh kamera perkara
  dudukan(u) { const a = u.arah || 0, c = Math.cos(a) * .95, s = Math.sin(a) * .95; return u.perkara.siapa.map((n, i) => { const m = i ? 1 : -1, x = u.x + c * m, z = u.z - s * m; return { n, u, x, z, y: this.g.padat.lantai(x, z, .4), arah: Math.atan2(u.x - x, u.z - z), sikap: 'diam', ...PEMERAN[n] }; }); }
  perkaraBeres(u, nilai) { this.maju.jumlah.perkara++; this.urusan.selesai(u); if (this.lacak === u.id) this.lacak = null; this.bantu(u.exp * nilai); }

  // ---------- laga ----------
  #arena(u) {
    const { padat, hidup } = this.g, bos = u.jenis === 'bos'; this.arena = u; u.mulai = false; this.laga.mulai(u.x, u.z, u.jumlah, bos); this.laga.musuh.forEach((m, i) => { m.kunci = m.J.bos ? 'karkur' : 'haromi' + (i - (bos ? 1 : 0)); m.rupa = m.J.bos ? RUPA_KARKUR : RUPA_HAROMI[(i - (bos ? 1 : 0)) % 3]; });
    if (!bos && !u.korban) { let baik = null; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = { x: u.x + Math.sin(a) * 5.5, z: u.z + Math.cos(a) * 5.5 }, r = { ...q }; padat.dorong(r, 1, .5, 1.7); const geser = Math.hypot(r.x - q.x, r.z - q.z); if (!baik || geser < baik.geser) baik = { ...r, geser }; } u.korban = { x: baik.x, z: baik.z, y: padat.lantai(baik.x, baik.z, .4), arah: Math.atan2(u.x - baik.x, u.z - baik.z), sikap: 'bicara' }; }
  }
  #menang() {
    const u = this.arena, k = this.maju, bos = u.jenis === 'bos', { ui, hidup, waktu, bunyi } = this.g; this.arena = null; this.urusan.selesai(u); if (this.lacak === u.id) this.lacak = null; k.jumlah.laga++; if (bos) k.jumlah.bos++; const upah = bos ? 120 : 25 + Math.floor(Math.random() * 4) * 5; hidup().dompet.terima(upah, bos ? 'Hadiah dari para pedagang gang' : 'Tanda terima kasih Pak Basir', waktu.hari); bunyi('koin');
    this.kilas(bos ? 'Gang aman lagi' : 'Haromi kabur!', bos ? 'Karkur menyerah' : '', `+${tulisLE(upah)}`); if (u.korban) { this.usai = { ...u.korban, sisa: 9 }; ui.lapis.ucap(this.usai, ...KORBAN.terima); } this.bantu(u.exp); this.g.aksi.catat();
  }
  #kalah() { const { hidup, waktu } = this.g, d = hidup().dompet, hilang = Math.min(20, d.uang); if (hilang) d.bayar(hilang, 'Dibawa kabur haromi', 'lain', waktu.hari); this.laga.bubar(); this.arena = null; this.maju.nyawa = Math.round(this.maju.maksNyawa * .6); this.maju.ubahMood(-12); this.g.aksi.kalah(hilang); }
  #kabarLaga() {
    const { ui, bunyi, pemain: p, kamera } = this.g, L = ui.lapis, D = this.penanda; for (const k of this.laga.kabar) {
      if (k.jenis === 'ayun') bunyi('ayun', { keras: .55, laju: k.n === 2 ? .85 : 1.05 }); else if (k.jenis === 'lesat') { bunyi('ayun', { keras: .7, laju: .7 }); L.tulis('WUSS', p.x, p.y + .5, p.z, 'aksi'); D.hambur(p.x, p.y + .1, p.z, 0xcbb391, 8, 1.6, .12, 4); } else if (k.jenis === 'lempar') bunyi('ayun', { keras: .6, laju: 1.2 }); else if (k.jenis === 'sandalJatuh') bunyi('tepok', { x: k.x, z: k.z, keras: .5 });
      else if (k.jenis === 'hentak') { D.hentakan(k.x, p.y, k.z, k.R); bunyi('hentakan'); L.tulis('BUMM!', p.x, p.y + .9, p.z, 'aksi'); kamera.guncang = .16; }
      else if (k.jenis === 'kena') { bunyi(k.keras ? 'hantamKeras' : 'hantam', { keras: .9, laju: .92 + Math.random() * .16 }); L.tulis(k.sakit, k.x + (Math.random() - .5) * .5, k.y + 1.75, k.z, 'angka'); if (k.keras) { L.tulis(pilih(['BUK!', 'PLAK!', 'DUGG!']), k.x, k.y + 1.2, k.z, 'aksi'); kamera.guncang = Math.max(kamera.guncang, .07); } D.hambur(k.x, k.y + 1.2, k.z, 0xffe6a8, k.keras ? 9 : 5, 2.2, .055, 7); if (k.kalah) { this.maju.jumlah.haromi++; const m = this.laga.musuh.find(q => q.x === k.x && q.z === k.z); if (m) L.ucap(m, ...(k.bos ? HAROMI.bosKalah : pilih(HAROMI.kalah)), 2.6); D.hambur(k.x, k.y + .2, k.z, 0xcbb391, 10, 1.8, .14, 4); } }
      else if (k.jenis === 'ancang') L.tulis('!', k.m.x, k.m.y + 2.15, k.m.z, 'luka'); else if (k.jenis === 'hindar') L.tulis('Lolos!', p.x, p.y + 1.9, p.z, 'aksi'); else if (k.jenis === 'luka') { bunyi('hantam', { keras: 1, laju: .8 }); kamera.guncang = k.bos ? .14 : .09; this.luka = .3; ui.luka(); } else if (k.jenis === 'tantang') { const m = this.laga.musuh.find(q => q.x === k.x && q.z === k.z) || k; L.ucap(m, ...(k.bos ? HAROMI.bos(this.pr) : pilih(HAROMI.tantang(this.pr)))); if (k.bos) this.kilas('Karkur', 'Kepala komplotan', '', 1500); }
    } this.laga.kabar.length = 0;
  }
  #hancur(x, z, r) { let ada = false; for (const p of this.penanda.peti) if (p.visible && Math.hypot(p.position.x - x, p.position.z - z) < r + .42) { ada = true; p.visible = false; const { x: a, y, z: b } = p.position; this.penanda.hambur(a, y + .4, b, 0x7a5230, 14, 2.6, .075, 9); this.penanda.hambur(a, y + .3, b, 0x553519, 10, 1.8, .055, 9); this.g.bunyi('pecah'); this.g.ui.lapis.tulis('KRAK!', a, y + .9, b, 'aksi'); this.maju.ubahMood(1.5); this.exp(4); } return ada; }

  // ---------- tuktuk ----------
  naik(t) {
    const { hidup, waktu, ui, bunyi, kamera, masukan } = this.g; if (t.sewa !== waktu.hari) { if (!hidup().dompet.bayar(SEWA_TUKTUK, 'Sewa tuktuk sehari', 'jalan', waktu.hari)) return; t.sewa = waktu.hari; bunyi('koin'); } bunyi('pintu'); this.setir = t; t.disetir = true; t.v = 0; this.jauhLalu = kamera.jauh; kamera.jauh = 7.6; kamera.lama = 9; this.lamaSetir = 0; this.calon.t = 0;
    if (!this.pernahSetir) { this.pernahSetir = true; ui.pesan(masukan.sentuh ? 'Geser stik untuk menyetir. Tombol merah untuk memacu.' : 'W untuk gas, Shift untuk memacu, Spasi klakson, F radio, E turun.', 6000); }
  }
  turun() {
    const t = this.setir, { padat, pemain, bunyi, kamera } = this.g; if (!t) return; if (this.penumpang) this.#turunkan(false); this.setir = null; t.disetir = false; t.v = 0; kamera.jauh = this.jauhLalu; bunyi('pintu'); const c = Math.cos(t.arah), s = Math.sin(t.arah); let baik = null; for (const [ki, mj] of [[1.15, .2], [-1.15, .2], [0, -1.9], [0, 2]]) { const q = { x: t.x + c * ki + s * mj, z: t.z - s * ki + c * mj }, a = { ...q }; padat.dorong(a, .34, .5, 1.7); if (Math.hypot(a.x - q.x, a.z - q.z) < .15) { baik = a; break; } } const arah = t.arah; pemain.taruh(baik?.x ?? t.x, baik?.z ?? t.z, t.y + .1); pemain.arah = arah; this.g.aksi.catat();
  }
  #pulangkan(t) { const a = t.asal; Object.assign(t, { x: a.x, z: a.z, arah: a.arah, v: 0, putar: 0, miring: 0, angguk: 0, sewa: 0, disetir: false }); t.y = this.g.padat.lantai(t.x, t.z, .4); }
  // Dipanggil dari putaran utama saat menyetir. Mengembalikan tulisan tombol yang tersedia
  gerakSetir(dt, niat, aksi) {
    const t = this.setir, { warga, lalu, pemain, bunyi, ui, masukan } = this.g, orang = warga.isi.filter(o => !o.dalam && !o.ikut && Math.abs(o.x - t.x) + Math.abs(o.z - t.z) < 13), tadi = t.dekatOrang, gas = Math.hypot(niat.x, niat.z) > .1; this.lamaSetir += dt; this.terhalang = t.dekatOrang && gas && Math.abs(t.v) < 1 ? (this.terhalang || 0) + dt : 0; t.perbarui(dt, niat, this.terhalang > 2 ? [] : orang, lalu.mobil); // orang yang tetap diam akhirnya dilewati pelan-pelan
    const usir = this.terhalang > .6 && this.terhalang - dt <= .6; if (t.benturan > 3.4) { bunyi('hantamKeras', { keras: .5, laju: .7 }); this.g.kamera.guncang = .1; ui.lapis.tulis('DUGG!', t.x, t.y + 1.2, t.z, 'aksi'); }
    if (masukan.baru.has('lompat') || usir || (t.dekatOrang && !tadi && t.v > 2.5)) { bunyi('klaksonTuktuk'); for (const o of orang) { const dx = o.x - t.x, dz = o.z - t.z, s = Math.sin(t.arah), c = Math.cos(t.arah), maju = dx * s + dz * c, sisi = dx * c - dz * s; if (maju > 0 && maju < 9 && Math.abs(sisi) < 1.9) { const m = Math.sign(sisi || 1); this.minggir.push({ o, x: c * m * 2.6, z: -s * m * 2.6, t: .85 }); if (Math.random() < .5) ui.lapis.ucap(o, ...pilih(MINGGIR), 1.8); } } }
    if (masukan.baru.has('sandal')) { const i = SIARAN.indexOf(this.radio) + 1; this.radio = SIARAN[i] || null; bunyi('klik'); ui.pesan(this.radio ? `Radio: ${namaLagu(this.radio)}` : 'Radio dimatikan', 2200); }
    Object.assign(pemain, { x: t.x, z: t.z, y: t.y, arah: t.arah, vx: Math.sin(t.arah) * t.v, vz: Math.cos(t.arah) * t.v, vy: 0, vyLalu: 0, diTanah: true, belok: t.putar, berlari: t.memacu, diBatas: Math.abs(t.x) > 156 || t.z < -126 || t.z > 132 });
    let a = null; const P = this.penumpang; if (!P) { const o = this.calon.isi.filter(q => !q.dalam && !q.ikut && jarak(q, t) < 4.6).sort((x, y) => jarak(x, t) - jarak(y, t))[0]; if (o && Math.abs(t.v) < 2.2) a = { tombol: 'Angkut penumpang', label: 'mengangkut penumpang', lakukan: () => this.#angkut(o) }; } else if (jarak(P.ke, t) < 8 && Math.abs(t.v) < 3.5) this.#turunkan(true); else { P.lama += dt; if (t.memacu && !P.kaget && P.lama > 3) { P.kaget = true; ui.lapis.ucap(P.o, ...PENUMPANG.ngebut); } }
    a ??= Math.abs(t.v) < 1.6 && (masukan.sentuh || this.lamaSetir > 1) ? { tombol: 'Turun', label: 'turun dari tuktuk', lakukan: () => this.turun() } : null; ui.ajakan(a); if (aksi && a) a.lakukan();
  }
  #angkut(o) { const jauh = ANTARAN.filter(a => jarak(a, o) > 55), ke = pilih(jauh.length ? jauh : ANTARAN), d = jarak(ke, o); o.titik = null; o.ikut = { x: 0, y: 0, z: 0 }; o.tuju = null; const i = this.g.warga.antre.indexOf(o); if (i >= 0) this.g.warga.antre.splice(i, 1); this.penumpang = { o, ke, upah: 8 + Math.round(d / 14) * 2, lama: 0, batas: d / 4.2 + 14 }; this.g.bunyi('pintu'); this.g.ui.lapis.ucap(o, ...PENUMPANG.naik); this.g.ui.pesan(`Antar penumpang ke ${ke.nama}. Ongkosnya ${tulisLE(this.penumpang.upah)}.`, 4500); this.calon.isi = []; }
  #turunkan(sampai) {
    const { o, ke, upah, lama, batas } = this.penumpang, t = this.setir, { padat, hidup, waktu, bunyi, ui } = this.g, q = { x: t.x + Math.cos(t.arah) * 1.5, z: t.z - Math.sin(t.arah) * 1.5 }; this.penumpang = null; padat.dorong(q, .34, .5, 1.7); o.ikut = null; o.taruh(q.x, q.z, t.arah + Math.PI / 2); o.y = padat.lantai(q.x, q.z, .4); o.sikap = 'diam'; o.tunggu = 7; o.pulang = false; if (!sampai) { ui.lapis.ucap(o, '', 'Lho, belum sampai…'); return; }
    const tip = lama < batas ? 4 : 0; hidup().dompet.terima(upah + tip, `Ongkos penumpang ke ${ke.nama}`, waktu.hari); bunyi('koin'); this.maju.jumlah.antar++; ui.lapis.ucap(o, ...PENUMPANG.turun); ui.pesan(`Penumpang membayar ${tulisLE(upah)}${tip ? `, ditambah ${tulisLE(tip)} karena cepat` : ''}.`, 4200); this.bantu(14); this.g.aksi.catat();
  }
  #calonPenumpang(dt) { if (!this.setir || this.penumpang) { this.calon.isi = []; return; } if ((this.calon.t -= dt) > 0) return; this.calon.t = 1.2; const t = this.setir; this.calon.isi = this.g.warga.isi.filter(o => o.lalu && !o.dalam && !o.ikut && !o.pulang && jarak(o, t) < 75).sort((a, b) => jarak(a, t) - jarak(b, t)).slice(0, 2); for (const o of this.calon.isi) { o.tunggu = Math.max(o.tunggu, 9); } }

  // ---------- tombol jurus. Dipanggil sebelum pemain digerakkan ----------
  tombol(niat) {
    const { masukan, pemain: p, warga, ui } = this.g, b = masukan.baru, L = this.laga, k = this.maju; L.kali.pukul = k.kaliPukul; L.kali.lesat = 1 - .2 * k.tingkat('lesat'); L.kali.sandal = 1 + .3 * k.tingkat('sandal'); L.kali.hentak = k.tingkat('hentak');
    if (b.has('pukul') && L.pukul(p) && !this.tegang) { const o = warga.isi.find(q => !q.dalam && !q.ikut && Math.hypot(q.x - p.x, q.z - p.z) < 1.3 && Math.abs(bedaSudut(p.arah, Math.atan2(q.x - p.x, q.z - p.z))) < .9); if (o) { ui.lapis.ucap(o, ...pilih(TERPUKUL(this.pr))); k.ubahMood(-3); } }
    if (b.has('lesat')) { L.lesat(p, niat); if (masukan.stik.id !== null) masukan.lariSentuh = true; } if (b.has('sandal')) L.lempar(p); if (b.has('hentak')) L.hentak(p);
    if (L.pukulan || L.gaya?.n === 'hentak') { niat.x *= .22; niat.z *= .22; } Object.assign(p.kali, { lari: k.kaliLari, tenaga: k.kaliTenaga, pulih: k.kaliPulih });
  }
  // Gerakan badan pemain yang sedang dipakai, untuk gerakTubuh.js
  get gaya() { const u = this.laga.pukulan, g = this.laga.gaya; return u ? { n: 'pukul' + u.n, u: u.t / u.P.lama } : g ? { n: g.n, u: Math.min(1, g.t / g.lama) } : this.luka > 0 ? { n: 'kena', u: 1 - this.luka / .3 } : this.tegang ? { n: 'laga', u: 1 } : this.antar && !this.setir ? { n: 'bawa', u: 1 } : null; }
  // Benda yang tidak boleh ditembus pemain: tuktuk yang parkir, peti, dan pemeran
  dorong(q, r) { for (const t of this.tuktuk) if (t !== this.setir) t.dorong(q, r); const bulat = (x, z, R) => { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz), m = R + r; if (d < m && d > 1e-4) { q.x = x + dx / d * m; q.z = z + dz / d * m; } }; for (const p of this.penanda.peti) if (p.visible) bulat(p.position.x, p.position.z, .42); for (const o of this.pemeran) bulat(o.x, o.z, .26); const k = this.arena?.korban || this.usai; if (k) bulat(k.x, k.z, .26); }

  // ---------- satu langkah saat bermain ----------
  langkah(dt, s) {
    const { pemain: p, waktu, ui, kamera, warga, hidup, bunyi } = this.g, k = this.maju, D = this.penanda, kini = waktu.total; if (!k) return; const jam = Math.max(0, kini - this.jamLalu); this.jamLalu = kini; const main = s === 'main';
    // suasana hati, nyawa, dan jarak berjalan
    const buruk = k.jalanWaktu(Math.min(jam, 14), hidup().kebutuhan.kenyang); if (buruk && main) { const f = v => `−${Math.round((1 - v) * 100)}%`; ui.pesan(`Suasana hatimu ${buruk.nama}. Lari ${f(buruk.lari)}, pukulan ${f(buruk.pukul)}, tenaga pulih ${f(buruk.pulih)}.`, 5200); ui.lapis.ucap(p, ...pilih(MUMET)); } const hati = SUASANA.indexOf(k.suasana);
    if (main) { const d = Math.hypot(p.x - this.lx, p.z - this.lz); if (!this.setir && !this.g.bersepeda() && !p.duduk && d < 1.2) { k.jumlah.meter += d; this.target('jalan', d); } if (p.duduk) k.ubahMood(dt * .7); if (hati >= 3 && (this.mumet -= dt) < 0) { this.mumet = 26; ui.lapis.ucap(p, ...pilih(MUMET)); } if (!this.tegang) this.#hari(); } this.lx = p.x; this.lz = p.z; this.luka = Math.max(0, this.luka - dt); ui.lapis.aturAwan(hati >= 2 && s !== 'naik' ? { x: p.x, y: p.y + (this.setir ? .7 : 0), z: p.z } : null, hati >= 3);
    // naskah
    if (main && !this.setir) for (const n of D.naskah) if (n.visible && Math.hypot(n.position.x - p.x, n.position.z - p.z) < 1.15 && Math.abs(n.userData.y - p.y) < 1.6) { n.visible = false; k.naskah.push(n.userData.i); bunyi('kertas'); D.hambur(n.position.x, n.position.y, n.position.z, 0xf0dfb4, 12, 1.5, .06, 3); this.kilas(`Lembar ${k.naskah.length} dari ${LEMBAR.length}`, 'Buku harian Mansur', 'Baca di Ponsel, Catatan', 2000); this.exp(12); this.target('naskah', 1); this.g.aksi.catat(); }
    // laga
    const L = this.laga, u = this.arena; if (main) { if (!u && !this.setir && !this.antar) { const a = this.urusan.isi.find(q => (q.jenis === 'laga' || q.jenis === 'bos') && jarak(q, p) < 42); if (a) this.#arena(a); } else if (u && !this.tegang && jarak(u, p) > 56) { L.bubar(); this.arena = null; } else if (u && this.tegang && jarak(u, p) > 36) { L.bubar(); this.arena = null; ui.pesan('Kamu menjauh dari haromi. Mereka masih di sana.'); }
      if (this.arena?.korban && !this.arena.teriak && jarak(this.arena.korban, p) < 17) { this.arena.teriak = true; ui.lapis.ucap(this.arena.korban, ...KORBAN.teriak); }
      L.perbarui(dt, p, n => { k.nyawa = Math.max(0, k.nyawa - n); }, (x, z, r) => this.#hancur(x, z, r)); this.#kabarLaga(); if (this.arena && !L.aktif) this.#menang(); if (k.nyawa <= 0) return this.#kalah(); }
    // badan tokoh sementara
    for (const b of this.boneka.values()) b.dipakai = false; for (const m of L.musuh) if (m.tampak) { const aksi = m.keadaan === 'ancang' ? { n: 'ancang', u: Math.min(1, m.t / m.J.ancang) } : m.keadaan === 'pukul' ? { n: 'pukul0', u: Math.min(1, m.t / .34) } : m.keadaan === 'kena' ? { n: 'kena', u: Math.min(1, m.t / .38) } : m.keadaan === 'kejar' ? { n: 'laga', u: 1 } : null; this.#peran(m.kunci, m.rupa, main ? dt : 0, { ...m, aksi, rebah: m.keadaan === 'jatuh' || m.keadaan === 'roboh' }); }
    const kb = this.arena?.korban || this.usai; if (kb) this.#peran('p6', PEMERAN[6].rupa, dt, { ...kb, laju: 0 }); if (this.usai && (this.usai.sisa -= dt) < 0) this.usai = null;
    if (main) { const dekat = this.urusan.isi.filter(q => q.jenis === 'perkara' && jarak(q, p) < 62); if (dekat.length !== this.jumlahDekat || this.pemeran.some(o => !dekat.includes(o.u)) || dekat.some(q => !this.pemeran.some(o => o.u === q))) { this.jumlahDekat = dekat.length; this.pemeran = dekat.flatMap(q => this.dudukan(q)); } } for (const o of this.pemeran) { if (main) o.sikap = Math.sin(kini * 260 + o.n * 3) > .1 ? 'bicara' : 'diam'; this.#peran('p' + o.n, o.rupa, dt, { ...o, laju: 0 }); } for (const b of this.boneka.values()) if (!b.dipakai) b.sembunyi();
    if (this.antreBoneka.length && (this.jedaBoneka = (this.jedaBoneka || 0) + 1) > 4) { this.jedaBoneka = 0; const [kunci, rupa] = this.antreBoneka.shift(); this.boneka.set(kunci, new Boneka(this.g.adegan, rupa)); }
    // penumpang dan orang yang menepi
    this.#calonPenumpang(dt); if (this.penumpang && this.setir) { const o = this.penumpang.o, t = this.setir; o.ikut.y = t.y + .42; o.x = t.x - Math.sin(t.arah) * .62; o.z = t.z - Math.cos(t.arah) * .62; o.arah = t.arah; o.laju = 0; o.belok = 0; o.sikap = 'duduk'; } for (const m of this.minggir) { m.t -= dt; if (m.o.ikut) continue; const q = { x: m.o.x + m.x * dt, z: m.o.z + m.z * dt }; this.g.padat.dorong(q, .28, .5, 1.7); m.o.x = q.x; m.o.z = q.z; } this.minggir = this.minggir.filter(m => m.t > 0);
    for (const t of this.tuktuk) if (t !== this.setir && jarak(t, t.asal) > 5 && jarak(t, p) > 80) this.#pulangkan(t); if (this.antar && main) { const lalu = this.antar.sisa; this.antar.sisa -= dt; if (lalu > 0 && this.antar.sisa <= 0) ui.pesan('Waktunya habis. Barang tetap bisa diantar, tapi upahnya separuh.', 4500); }
    // celoteh orang lewat
    if (main && !this.tegang && (this.tungguCeloteh -= dt) < 0) { this.tungguCeloteh = 7 + Math.random() * 8; const o = pilih(warga.isi.filter(q => q.lalu && !q.dalam && !q.ikut && !q.bicara && jarak(q, p) < 11)); if (o) ui.lapis.ucap(o, ...this.celoteh(o)); }
    // benda yang dibawa
    const S = L.sandal; D.sandal.visible = !!S; if (S) { D.sandal.position.set(S.x, S.y, S.z); D.sandal.rotation.set(S.t * 17, S.t * 9, 0); } D.paket.visible = !!this.antar && !this.setir && s !== 'naik'; if (D.paket.visible) { D.paket.position.set(p.x + Math.sin(p.arah) * .34, p.y + 1.08, p.z + Math.cos(p.arah) * .34); D.paket.rotation.y = p.arah; }
    // penunjuk jalan dan tanda
    const t = this.sasaran(); this.#jalan(dt, main && t && jarak(t, p) > 5 ? t : null); { const naik = this.setir || this.g.bersepeda(), d = t && !this.tujuan && !this.penumpang ? jarak(t, p) : 99; if (d > 14) this.sudahSampai = false; else if (main && naik && d < (this.setir ? 9 : 5) && !this.sudahSampai) { this.sudahSampai = true; ui.pesan('Kamu sudah sampai. Turun dulu untuk melanjutkan.', 4200); } } if (this.tujuan && jarak(this.tujuan, p) < 4) { this.tujuan = null; ui.pesan('Kamu sampai di tujuan.', 2200); } D.perbarui(dt); D.aturPanah(this.rute, p); this.#tanda(t, s); this.#layar(dt, hati);
  }
  celoteh(o) { const lokal = o.rupa.jubah || (o.rupa.jk === 'P' && o.rupa.baju === 1 && o.rupa.rambut === 2); return pilih(lokal ? LOKAL(this.pr, this.g.waktu.bagian) : PELAJAR); }
  #tanda(t, s) {
    const p = this.g.pemain, isi = [], tiang = [], tambah = (id, x, z, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d > 75 && !o.lacak) return; const y = this.g.padat.lantai(x, z, .4); isi.push({ id, x, z, y: y + (o.tinggi ?? 2.25), jarak: d, ...o }); if (!o.tanpaTiang && d < 110) tiang.push({ x, z, warna: o.warna, besar: o.besar }); };
    for (const u of this.urusan.isi) { if (this.antar?.u === u || (this.arena === u && this.tegang)) continue; const j = JENIS_URUSAN[u.jenis]; tambah(u.id, u.x, u.z, { ikon: j.ikon, warna: j.warna, judul: u.judul, sub: u.upah ? `Upah ${tulisLE(u.upah)}` : u.jenis === 'bos' ? 'Hadiah 120 LE' : '', lacak: this.lacak === u.id, besar: u.jenis === 'perkara' ? 1.7 : u.jenis === 'antar' ? 1 : 1.3 }); }
    if (t && !t.id) tambah('sasaran', t.x, t.z, { ikon: t.ikon, warna: t.warna, judul: t.judul || 'Tujuan', sub: this.antar ? `Sisa ${menit(Math.max(0, this.antar.sisa))}` : '', lacak: true, tinggi: 2.4 }); for (const o of this.calon.isi) tambah('c' + o.id, o.x, o.z, { ikon: 'orang', warna: 'hijau', judul: 'Penumpang', sub: '', lacak: false, tanpaTiang: true });
    if (!this.setir) for (const k of this.tuktuk) if (jarak(k, p) < 26 && jarak(k, p) > 2.6) tambah('t' + k.asal.nama, k.x, k.z, { ikon: 'tuktuk', warna: 'emas', judul: 'Tuktuk', sub: k.sewa === this.g.waktu.hari ? 'Sudah disewa' : tulisLE(SEWA_TUKTUK), tanpaTiang: true, tinggi: 2.1 });
    this.tanda = isi; this.penanda.aturTiang(s === 'perkara' ? [] : tiang.sort((a, b) => jarak(a, p) - jarak(b, p)).slice(0, 6), p); this.g.ui.lapis.aturTanda(isi);
  }
  // Bagian layar yang dipegang petualangan: batang musuh, jeda jurus, dan judul besar
  #layar(dt, hati) {
    const { ui } = this.g, L = this.laga, bos = L.musuh.find(m => m.J.bos && m.hidup); ui.diri(this.maju, hati); ui.lapis.aturDarah(L.musuh.filter(m => m.hidup && !m.J.bos && m.keadaan !== 'jaga').map(m => ({ id: m.kunci, x: m.x, y: m.y, z: m.z, isi: m.nyawa / m.maks }))); ui.bos(bos && bos.keadaan !== 'jaga' ? 'Karkur' : null, bos ? bos.nyawa / bos.maks : 0);
    if (this.setir) { ui.jeda('tLesat', 1 - this.setir.pacu / 100); ui.jeda('tSandal', 0); } else { ui.jeda('tLesat', L.jeda.lesat / (1.1 * L.kali.lesat)); ui.jeda('tSandal', L.jeda.sandal / 2.6); ui.jeda('tHentak', L.jeda.hentak / 13); } if ((this.sibukKilas -= dt) < 0 && this.kilasAntre.length) { const q = this.kilasAntre.shift(), lama = q[3] || 2100; ui.kilas(q[0], q[1], q[2], lama); this.sibukKilas = lama / 1000; }
  }
  // Isi kotak daftar di kiri atas
  sela() { const L = this.laga; if (this.tegang) { const n = L.musuh.filter(m => m.hidup).length; return { ikon: 'kepal', judul: this.arena?.jenis === 'bos' ? 'Kalahkan Karkur' : 'Usir haromi', isi: `Tinggal ${n} orang. Lesat untuk menghindar.` }; } if (this.antar) return { ikon: 'paket', judul: `Antar ke ${this.antar.u.ke.nama}`, isi: this.antar.sisa > 0 ? `Sisa waktu ${menit(this.antar.sisa)}` : 'Terlambat, upah tinggal separuh' }; if (this.penumpang) return { ikon: 'orang', judul: `Penumpang ke ${this.penumpang.ke.nama}`, isi: `Ongkos ${tulisLE(this.penumpang.upah)}${this.penumpang.lama < this.penumpang.batas ? '. Cepat sampai, dapat tambahan' : ''}` }; return null; }
  daftarTarget() { const h = this.maju.harian; return Object.entries(TARGET).map(([id, t]) => [t.nama, t.satuan ? `${Math.floor(h[id])}/${t.perlu}` : `${h[id]}/${t.perlu}`, h.beres.includes(id)]); }
  jejakKaki(lari) { const { pemain: p, ui } = this.g, t = permukaan(p.x, p.z), a = p.arah; ui.lapis.tulis(t === 'Tanah' ? (lari > .5 ? 'SRAK' : 'srek') : t === 'Rumput' ? 'kres' : lari > .5 ? 'DRAP' : 'tap', p.x - Math.cos(a) * .3, p.y + .1, p.z + Math.sin(a) * .3); if (lari > .5) this.penanda.hambur(p.x, p.y + .05, p.z, 0xc9b592, 2, .5, .07, 2); }
}
export const TEMPAT_KALAH = TEMPAT.rumah;
