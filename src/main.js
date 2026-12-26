// Titik mulai: menyiapkan semua bagian lalu menjalankan putaran permainan.
import * as T from 'three';
import { Grafis, tebakMutu } from './inti/grafis.js';
import { Masukan } from './inti/masukan.js';
import { seragam } from './inti/bahan.js';
import { bedaSudut } from './inti/mat.js';
import { buatDunia } from './dunia/dunia.js';
import { MULAI, namaWilayah } from './dunia/peta.js';
import { Pemain } from './player/player.js';
import { buatTubuh } from './player/tubuh.js';
import { GerakTubuh } from './player/gerakTubuh.js';
import { Kamera } from './kamera/kamera.js';
import { UI } from './ui/ui.js';
import { Latihan } from './ui/latihan.js';
import { muat, simpan } from './save/simpan.js';

const kanvas = document.getElementById('layar'), ui = new UI(document.getElementById('ui')), data = muat();

async function mulai() {
  ui.terapkan(data.atur);
  const grafis = new Grafis(kanvas), dunia = buatDunia(grafis.adegan), { langit, tabrakan } = dunia;
  const pemain = new Pemain(tabrakan), kamera = new Kamera(tabrakan), masukan = new Masukan(kanvas, ui.$('sentuh')), latihan = new Latihan();
  const game = { grafis, dunia, pemain, kamera, masukan, ui, latihan, data, keadaan: 'awal', manual: false }; let tokoh = null, wilayah = '', mutu = data.atur.mutu || tebakMutu();

  // bayangan bulat sederhana di bawah kaki, selalu ada supaya tempat mendarat jelas
  const bayang = new T.Mesh(new T.CircleGeometry(.36, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x2a1440, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); grafis.adegan.add(bayang);

  const pakai = jenis => { if (tokoh) grafis.adegan.remove(tokoh.akar); tokoh = buatTubuh(jenis); tokoh.gerak = new GerakTubuh(tokoh); grafis.adegan.add(tokoh.akar); game.tokoh = tokoh; };
  const terapkan = () => { ui.terapkan(data.atur); seragam.tebal.value = data.atur.garis; };
  const aturMutu = n => { mutu = n; grafis.atur(n, langit); }; game.aturMutu = aturMutu;

  const keAwal = () => { game.keadaan = 'awal'; masukan.hidup(false); pemain.taruh(MULAI.x, MULAI.z); pemain.arah = 0.35; langit.jam = 9.4; langit.jalan = false; ui.layarAwal(data, { pilih: pakai, mulai: diri => { Object.assign(data, diri); simpan(data); pakai(diri.jenis); main(); ui.pesan(`Ahlan, ${diri.nama}! Selamat datang di Kota Lama.`); } }); };
  const main = () => { game.keadaan = 'main'; pemain.taruh(MULAI.x, MULAI.z); pemain.arah = MULAI.arah; kamera.belakang(pemain); langit.jalan = true; ui.mainkan(masukan.sentuh); ui.aturLatihan(latihan, masukan.sentuh); masukan.hidup(true); kanvas.focus(); masukan.kunci(); };
  const jeda = () => { if (game.keadaan !== 'main') return; game.keadaan = 'jeda'; masukan.hidup(false);
    ui.menu(data, mutu, { lanjut: () => { game.keadaan = 'main'; masukan.hidup(true); kanvas.focus(); masukan.kunci(); }, ubah: (k, v) => { data.atur[k] = v; simpan(data); if (k === 'mutu') aturMutu(v); else terapkan(); }, waktu: j => { langit.jam = j; }, keAwal }); };
  Object.assign(game, { keAwal, main, jeda });

  masukan.saatJeda = jeda; ui.$('jeda').onclick = jeda; addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (game.keadaan === 'main') jeda(); else if (ui.menuTerbuka) ui.tutupMenu(); });
  masukan.saatGanti = s => { if (game.keadaan === 'main') { ui.$('sentuh').hidden = !s; ui.aturLatihan(latihan, s); } };
  masukan.gambarStik = s => { const e = ui.$('stik'); e.hidden = s.id === null; e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; e.firstChild.style.transform = `translate(${s.ax * 44}px, ${s.ay * 44}px)`; };
  const tekan = (id, turun, naik) => { const b = ui.$(id); b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); turun(); }, { passive: false }); b.addEventListener('touchend', e => { e.preventDefault(); naik?.(); }); b.addEventListener('touchcancel', () => naik?.()); };
  tekan('tLompat', () => { masukan.baru.add('lompat'); masukan.tahan.add('lompat'); }, () => masukan.tahan.delete('lompat')); tekan('tLari', () => { masukan.lariSentuh = !masukan.lariSentuh; ui.$('tLari').classList.toggle('nyala', masukan.lariSentuh); });

  // Satu langkah permainan
  game.langkah = dt => {
    const m = game.keadaan === 'main';
    if (m) {
      const p = .0024 * data.atur.peka; if (masukan.geserX || masukan.geserY) kamera.putar(masukan.geserX * p, masukan.geserY * p * (data.atur.balikY ? -1 : 1)); if (masukan.cubit !== 1) kamera.zoom(masukan.cubit); if (masukan.baru.has('belakang')) kamera.yaw += bedaSudut(kamera.yaw, pemain.arah + Math.PI);
      pemain.perbarui(dt, game.niat?.() || masukan.niat(kamera.yaw)); masukan.selesai(); kamera.perbarui(dt, pemain, { ikut: masukan.sentuh && data.atur.kameraIkut, layar: grafis.layar });
      const w = namaWilayah(pemain.x, pemain.z, pemain.y); if (w !== wilayah) { wilayah = w; ui.teks('wilayah', w); }
      const j = Math.floor(langit.jam), n = Math.floor(langit.jam % 1 * 6) * 10; ui.teks('jam', `${String(j).padStart(2, '0')}.${String(n).padStart(2, '0')}`); ui.tenaga(pemain.tenaga, pemain.lelah); ui.teks('petunjuk', pemain.diBatas ? 'Kabut tinta terlalu pekat. Jalan ini belum terbuka.' : pemain.lelah ? 'Kehabisan tenaga, jalan dulu sebentar.' : '');
      const beres = latihan.perbarui(dt, pemain, kamera, wilayah); if (beres) { ui.aturLatihan(latihan, masukan.sentuh); if (latihan.selesai.size === 5) ui.pesan('Semua latihan selesai. Jelajahi Kairo sesukamu!', 4500); else if (beres === 'benteng') ui.pesan('Kamu sampai di Benteng Tua!'); }
    } else if (game.keadaan === 'awal') { // kamera layar awal menatap tokoh dan bukit di kejauhan
      const k = kamera.kamera, tegak = grafis.layar < 1, t = seragam.waktu.value; k.position.set(pemain.x + (tegak ? .1 : 1.1) + Math.sin(t * .22) * .12, 1.32, pemain.z + (tegak ? 5.4 : 3.7)); k.lookAt(pemain.x + (tegak ? 0 : -.75), tegak ? .62 : 1.42, pemain.z - 2); kamera.sudut(grafis.layar);
    }
    if (game.keadaan !== 'jeda') { tokoh.gerak.perbarui(dt, { laju: pemain.laju, diTanah: pemain.diTanah, vy: pemain.vy, vyLalu: pemain.vyLalu, belok: pemain.belok }); }
    tokoh.akar.position.set(pemain.x, pemain.y, pemain.z); tokoh.akar.rotation.y = pemain.arah; tokoh.akar.visible = !(m && kamera.nyata < .95);
    const lantai = tabrakan.lantai(pemain.x, pemain.z, pemain.y, .1), t = pemain.y - lantai; bayang.position.set(pemain.x, lantai + .025, pemain.z); bayang.scale.setScalar(Math.max(.35, 1 - t * .16)); bayang.visible = tokoh.akar.visible;
    dunia.perbarui(game.keadaan === 'jeda' ? 0 : dt, pemain, kamera.kamera, grafis.mutu);
  };
  game.gambar = () => grafis.r.render(grafis.adegan, kamera.kamera);

  addEventListener('resize', () => grafis.ukur()); grafis.saatHilang = () => ui.gagal('Gambar terputus', 'Perangkat menghentikan tampilan 3D. Muat ulang halaman ini untuk melanjutkan.');
  pakai(data.jenis || 'ikhwan'); aturMutu(mutu); terapkan(); keAwal(); game.langkah(.016); game.gambar(); ui.$('muat').hidden = true; if (new URLSearchParams(location.search).has('uji')) window.game = game;
  let lalu = performance.now(); grafis.r.setAnimationLoop(w => { const dt = Math.max(0, (w - lalu) / 1000); lalu = w; if (game.manual) return; game.langkah(Math.min(dt, .1)); game.gambar(); grafis.pantau(dt); });
}

mulai().catch(e => { console.error(e); ui.gagal('Game belum bisa dibuka', 'Browser ini perlu WebGL 2. Coba perbarui browser, atau buka dengan Chrome, Edge, Firefox, atau Safari terbaru.'); });
