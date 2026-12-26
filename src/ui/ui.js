// Semua tampilan di atas dunia 3D: judul, info saat bermain, percakapan, peta, dan menu.
import './gaya.css';
import { LATAR } from '../player/rupa.js';
import { WARGA } from '../npc/daftar.js';
import { buatTokoh } from './buatTokoh.js';
import { Peta } from './peta.js';
import { aman, halamanKuliah, halamanTas, halamanUang } from './halaman.js';
import { tulisLE } from '../ekonomi/dompet.js';
import { BARANG } from '../toko/barang.js';
import { hargaKini } from '../toko/toko.js';
import { ikon, wajahHati } from './ikon.js';
import { Lapis } from './lapis.js';
import { beranda, HALAMAN } from './ponsel.js';
import { gantiPenuh, layarSentuh } from '../inti/mendatar.js';


export class UI {
  constructor(akar) {
    const jurus = (id, gambar, nama, kunci) => `<button id="${id}" aria-label="${nama}"><i>${ikon(gambar)}</i><kbd>${kunci}</kbd></button>`;
    akar.innerHTML = `
      <div id="lapis" aria-hidden="true"></div><div id="tepiGelap" aria-hidden="true"></div>
      <div id="hud" hidden>
        <div id="kiri"><button id="bukaPeta" aria-label="Buka peta"><canvas id="petaKecil" width="264" height="264"></canvas></button>
          <div id="papanDiri"><div id="status"><button id="muka" aria-label="Buka profil"><span></span><b id="level">1</b></button><div><p><b id="hari"></b><span id="jam"></span><button id="dompet" aria-label="Buka uang">${ikon('uang')}<b id="uang"></b></button></p><div class="batang nyawa" id="nyawa" role="meter" aria-label="Nyawa" aria-valuemin="0"><u></u></div><div class="batang exp" id="exp" role="meter" aria-label="Pengalaman" aria-valuemin="0"><u></u></div></div></div><section id="tugas" aria-live="polite"></section></div></div>
        <div id="pojok"><button id="ponsel" aria-label="Ponsel">${ikon('ponsel')}</button><button id="bukaTas" aria-label="Tas">${ikon('tas')}<span id="kenyang" role="meter" aria-label="Rasa kenyang" aria-valuemin="0" aria-valuemax="100"><u></u></span></button><button id="jeda" aria-label="Jeda dan pengaturan">${ikon('jeda')}</button></div>
        <div id="bos" hidden><b></b><div class="batang"><u></u></div></div>
        <p id="ajakan" hidden><kbd>E</kbd><span></span></p>
        <div id="tenaga" role="meter" aria-label="Tenaga lari" aria-valuemin="0" aria-valuemax="100"><i>${ikon('tenaga')}</i><div><u></u></div></div>
        <div id="jurus">${jurus('tHentak', 'petir', 'Hentakan', 'R')}${jurus('tSandal', 'sandal', 'Lempar sandal', 'F')}${jurus('tLompat', 'lompat', 'Lompat', 'Spasi')}${jurus('tLesat', 'lesat', 'Melesat dan lari', 'Q')}${jurus('tPukul', 'kepal', 'Pukul', 'J')}</div>
      </div>
      <div id="sentuh" hidden><div id="stik"><i></i></div><button id="tAksi" class="lonjong" hidden></button></div>
      <div id="pesan" role="status" aria-live="polite"></div><div id="kilas" aria-live="polite"></div>
      <section id="bicara" hidden aria-live="polite"></section><aside id="perkara" hidden aria-live="polite"></aside>
      <main id="judul" hidden></main><div id="buat" hidden></div><div id="panel" hidden></div>
      <div id="gelap" hidden><p></p></div>
      <div id="putar" role="dialog" aria-label="Putar HP" hidden><i>${ikon('putar')}</i><b>Putar HP-mu ke samping</b><span></span><div><button id="putarkan" class="utama">Putarkan layar</button><button id="tegakSaja" class="kedua">Main tegak saja</button></div></div>
      <div id="muat"><b>Cairo Life</b><span>Menyiapkan kota…</span></div>`;
    this.$ = id => akar.querySelector('#' + id); this.akar = akar; this.tulisan = {}; this.sentuh = false; this.lapis = new Lapis(this.$('lapis'));
  }
  // Besar satu rem dalam piksel, untuk menghitung ruang yang terpakai papan info
  ukuran() { return this.rem ??= parseFloat(getComputedStyle(document.documentElement).fontSize); }
  aturPeta(gedung) { this.peta = new Peta(gedung); }
  teks(id, isi) { if (this.tulisan[id] !== isi) { this.tulisan[id] = isi; this.$(id).textContent = isi; } }
  terapkan(atur) { const g = document.documentElement; g.style.setProperty('--teks', atur.teks); g.classList.toggle('kontras', atur.kontras); this.lapis.pakaiKata = atur.kata; this.rem = null; }

  // ---------- layar judul dan pembuat tokoh ----------
  layarJudul(data, { lanjut, baru, atur }) {
    const e = this.$('judul'); for (const n of ['hud', 'sentuh', 'buat', 'perkara']) this.$(n).hidden = true; this.lapis.bersih(); this.lapis.aturTanda([]); e.hidden = false;
    e.innerHTML = `<div><h1>Cairo Life</h1><p>A Thousand Stories in a Foreign Land</p></div><div class="tombol">${data.main ? `<button class="utama" id="jLanjut">Lanjutkan<small>${aman(data.nama)}, hari ke-${data.main.hari}</small></button>` : ''}<button class="${data.main ? 'kedua' : 'utama'}" id="jBaru">Mulai baru</button><button class="kedua" id="jAtur">Pengaturan</button></div>`;
    this.$('jBaru').onclick = () => { if (data.main && !this.$('jBaru').dataset.yakin) { this.$('jBaru').dataset.yakin = 1; this.$('jBaru').innerHTML = 'Ya, mulai baru<small>Simpanan lama akan diganti</small>'; return; } e.hidden = true; baru(); }; if (data.main) this.$('jLanjut').onclick = () => { e.hidden = true; lanjut(); }; this.$('jAtur').onclick = atur; (this.$('jLanjut') || this.$('jBaru')).focus({ focusVisible: false });
  }
  layarBuat(data, aksi) { const e = this.$('buat'); e.hidden = false; const tutup = f => v => { e.hidden = true; e.innerHTML = ''; f(v); }; buatTokoh(e, data, { ...aksi, selesai: tutup(aksi.selesai), batal: tutup(aksi.batal) }); }

  // ---------- saat bermain ----------
  mainkan(sentuh) { this.$('hud').hidden = false; this.aturSentuh(sentuh); }
  aturSentuh(ya) { this.sentuh = ya; this.akar.classList.toggle('pakaiSentuh', ya); this.$('sentuh').hidden = !ya || this.$('hud').hidden; this.tulisan.ajakan = null; }
  sembunyikan(ya) { this.$('hud').hidden = ya; this.lapis.tampak = !ya; this.$('sentuh').hidden = ya || !this.sentuh; }
  // t = tugas utama, daftar = [[teks, hitungan, beres]], sela = urusan yang sedang dikerjakan { judul, isi, ikon }
  tugas(t, daftar = [], sela = null) { const k = JSON.stringify([t?.judul, t?.petunjuk, daftar, sela]); if (this.tulisan.tugas === k) return; this.tulisan.tugas = k; const e = this.$('tugas'); e.hidden = !t && !daftar.length && !sela; e.innerHTML = `${sela ? `<h2>${ikon(sela.ikon)}${aman(sela.judul)}</h2><p>${aman(sela.isi)}</p>` : t ? `<h2>${ikon('sasaran')}${aman(t.judul)}</h2><p>${aman(t.petunjuk)}</p>` : ''}<ul>${daftar.map(([n, h, b]) => `<li class="${b ? 'beres' : ''}"><i>${b ? ikon('cek') : ''}</i>${aman(n)}<b>${h}</b></li>`).join('')}</ul>`; }
  ajakan(a) { // muncul hanya kalau ada yang bisa dilakukan
    const k = a ? a.tombol + a.label : ''; if (this.tulisan.ajakan === k) return; this.tulisan.ajakan = k; const e = this.$('ajakan'), b = this.$('tAksi'); e.hidden = !a || this.sentuh; b.hidden = !a || !this.sentuh; if (a) { e.lastElementChild.textContent = `Tekan E untuk ${a.label}`; b.textContent = a.tombol; }
  }
  tenaga(nilai, lelah) { const e = this.$('tenaga'), v = Math.round(nilai); if (this.tulisan.t === v + lelah) return; this.tulisan.t = v + lelah; e.classList.toggle('ada', v < 100); e.classList.toggle('lelah', lelah); e.setAttribute('aria-valuenow', v); e.querySelector('u').style.transform = `scaleX(${v / 100})`; }
  dompet(uang, kenyang) { this.teks('uang', tulisLE(uang)); const v = Math.round(kenyang); if (this.tulisan.k === v) return; this.tulisan.k = v; const e = this.$('kenyang'); e.setAttribute('aria-valuenow', v); e.classList.toggle('kurang', v < 20); this.$('bukaTas').classList.toggle('kurang', v < 20); e.querySelector('u').style.height = v + '%'; }
  // k = Kemajuan: muka, level, nyawa, dan EXP
  diri(k, hati) { this.teks('level', String(k.level)); if (this.tulisan.hati !== hati) { this.tulisan.hati = hati; this.$('muka').firstChild.innerHTML = wajahHati(hati); this.$('muka').title = k.suasana.nama; } for (const [id, n, m] of [['nyawa', k.nyawa, k.maksNyawa], ['exp', k.exp, k.perlu]]) { const v = Math.round(n); if (this.tulisan[id] === v + '/' + m) continue; this.tulisan[id] = v + '/' + m; const e = this.$(id); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuemax', m); e.firstChild.style.transform = `scaleX(${v / m})`; if (id === 'nyawa') e.classList.toggle('kurang', v / m < .35); } }
  bos(nama, isi) { const e = this.$('bos'); e.hidden = !nama; if (!nama) return; e.firstChild.textContent = nama; e.querySelector('u').style.transform = `scaleX(${isi})`; }
  // jeda = { lesat, sandal, hentak } sisa waktu 0..1
  jeda(id, sisa, mati) { const e = this.$(id), v = Math.ceil(sisa * 40) / 40, k = v + '' + mati; if (e.dataset.k === k) return; e.dataset.k = k; e.style.setProperty('--sisa', v); e.classList.toggle('tunggu', v > 0 || !!mati); }
  // Tombol berubah menurut kegiatan: jalan, sepeda, tuktuk, atau naik (jadi penumpang)
  mode(n) { if (this.tulisan.mode === n) return; this.tulisan.mode = n; const J = this.$('jurus'); J.dataset.mode = n; const ganti = (id, gambar, nama, kunci) => { const b = this.$(id); b.querySelector('i').innerHTML = ikon(gambar); b.querySelector('kbd').textContent = kunci; b.setAttribute('aria-label', nama); }; if (n === 'tuktuk') { ganti('tLompat', 'klakson', 'Klakson', 'Spasi'); ganti('tLesat', 'lesat', 'Pacu', 'Shift'); ganti('tSandal', 'radio', 'Radio', 'F'); } else if (n === 'sepeda') { ganti('tLompat', 'bel', 'Bel', 'Spasi'); ganti('tLesat', 'lesat', 'Kayuh kencang', 'Shift'); } else { ganti('tLompat', 'lompat', 'Lompat', 'Spasi'); ganti('tLesat', 'lesat', 'Melesat dan lari', 'Q'); ganti('tSandal', 'sandal', 'Lempar sandal', 'F'); } }
  luka() { const e = this.$('tepiGelap'); e.classList.remove('luka'); void e.offsetWidth; e.classList.add('luka'); }
  // Judul besar yang muncul sebentar di tengah layar
  kilas(judul, atas = '', bawah = '', lama = 2100) { const e = this.$('kilas'); e.innerHTML = `<div>${atas ? `<small>${aman(atas)}</small>` : ''}<b>${aman(judul)}</b>${bawah ? `<span>${aman(bawah)}</span>` : ''}</div>`; clearTimeout(this.waktuKilas); this.waktuKilas = setTimeout(() => { e.innerHTML = ''; }, lama); e.firstChild.style.animationDuration = lama + 'ms'; }
  pesan(isi, lama = 3400) { const w = this.$('pesan'); if ([...w.children].some(p => p.textContent === isi)) return; const p = document.createElement('p'); p.textContent = isi; while (w.children.length > 1) w.firstChild.remove(); w.append(p); setTimeout(() => p.classList.add('pergi'), lama); setTimeout(() => p.remove(), lama + 400); }

  bersihkanPesan() { this.$('pesan').innerHTML = ''; }
  // Layar menghitam sebentar untuk berpindah tempat. saatGelap() dijalankan ketika layar sudah hitam.
  async gelap(teks, saatGelap) { const e = this.$('gelap'), tidur = d => new Promise(r => setTimeout(r, d)); e.firstChild.textContent = teks; e.hidden = false; await tidur(30); e.classList.add('hitam'); await tidur(420); saatGelap(); await tidur(teks ? 800 : 160); e.classList.remove('hitam'); await tidur(380); e.hidden = true; }

  // ---------- percakapan ----------
  bicara({ nama, peran, isi, pilihan, lanjut, tulisanLanjut = 'Lanjut', coret = -1 }) { // satu kalimat, lalu tombol lanjut atau daftar pilihan (coret = nomor pilihan yang dicoret buku)
    const e = this.$('bicara'); e.hidden = false; e.innerHTML = `<header><b>${aman(nama)}</b><span>${aman(peran)}</span></header><p>${aman(isi)}</p>${pilihan ? `<ol>${pilihan.map(([t, , sudah], i) => `<li><button data-i="${i}" class="${sudah ? 'sudah' : ''}" ${i === coret ? 'disabled' : ''}><kbd>${i + 1}</kbd><span dir="auto">${aman(t)}</span></button></li>`).join('')}</ol>` : `<button class="utama" id="bLanjut">${tulisanLanjut}</button>`}`;
    this.pilihan = pilihan ? pilihan.map((q, i) => (i === coret ? () => {} : q[1])) : [lanjut]; e.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => this.pilihan[+b.dataset.i]())); if (!pilihan) this.$('bLanjut').onclick = lanjut; e.querySelector('button:not(:disabled)').focus({ focusVisible: false });
  }
  // Menyusun kata: ketuk kata satu per satu, ketuk lagi untuk mengembalikannya
  susun({ nama, peran, isi, kata, jawab }) {
    const e = this.$('bicara'), urut = []; e.hidden = false;
    const tampil = fokus => {
      const tombol = (i, k) => `<button data-kata="${i}" class="${k}">${aman(kata[i])}</button>`; e.innerHTML = `<header><b>${aman(nama)}</b><span>${aman(peran)}</span></header><p>${aman(isi)}</p><div class="susunan" dir="rtl" lang="ar">${urut.map(i => tombol(i, 'terpilih')).join('') || '<span>…</span>'}</div><div class="kata" dir="rtl" lang="ar">${kata.map((_, i) => tombol(i, urut.includes(i) ? 'dipakai' : '')).join('')}</div><button class="utama" id="bLanjut" ${urut.length > 1 ? '' : 'disabled'}>Jawab</button>`;
      const ketuk = i => { const n = urut.indexOf(i); n < 0 ? urut.push(i) : urut.splice(n, 1); this.saatKetuk?.(); tampil(i); }; this.pilihan = kata.map((_, i) => () => ketuk(i)); e.querySelectorAll('[data-kata]').forEach(b => (b.onclick = () => ketuk(+b.dataset.kata))); this.$('bLanjut').onclick = () => jawab(urut.map(i => kata[i])); e.querySelector(`.kata [data-kata="${fokus}"]`).focus({ focusVisible: false });
    }; tampil(0);
  }
  tombolBicara(kode) { const wadah = ['bicara', 'perkara'].map(this.$).find(e => !e.hidden); if (!wadah) return false; const n = /^(?:Digit|Numpad)([1-9])$/.exec(kode); if (n) { this.pilihan[n[1] - 1]?.(); return true; } if (kode === 'KeyE' && this.pilihan.length === 1) { this.pilihan[0](); return true; } if (kode === 'ArrowDown' || kode === 'ArrowUp') { const b = [...wadah.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); b[(i + (kode === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); return true; } return false; }
  selesaiBicara() { this.$('bicara').hidden = true; this.$('bicara').innerHTML = ''; }

  // ---------- perkara: panel di samping, sementara orangnya beradegan di dunia ----------
  // q = { judul, ringkas, baris: [[nama, isi]], tanya, pilihan: [[teks, fungsi, coret]], hasil: { benar, isi: [] , sumber }, tombol: [teks, fungsi], petunjuk, pergi }
  perkara(q) {
    const e = this.$('perkara'); if (!q) { e.hidden = true; e.innerHTML = ''; return; } e.hidden = false;
    e.innerHTML = `<header><small>${ikon('timbang')}Perkara</small><h2>${aman(q.judul)}</h2></header><div class="isi">${q.hasil ? '' : `<p class="ringkas">${aman(q.ringkas)}</p>`}${(q.baris || []).map(([n, t]) => `<p class="ujar"><b>${aman(n)}</b>${aman(t)}</p>`).join('')}${q.kabar ? `<p class="kabarPerkara">${aman(q.kabar)}</p>` : ''}${q.tanya ? `<p class="tanya">${aman(q.tanya)}</p><ol>${q.pilihan.map(([t, , coret], i) => `<li><button type="button" data-i="${i}" ${coret ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${aman(t)}</span></button></li>`).join('')}</ol>` : ''}${q.hasil ? `<p class="hasil ${q.hasil.benar ? 'tepat' : ''}">${ikon(q.hasil.benar ? 'cek' : 'catatan')}${q.hasil.benar ? 'Tepat' : 'Yang lebih tepat'}</p>${q.hasil.isi.map(t => `<p>${aman(t)}</p>`).join('')}<p class="sumber">${aman(q.hasil.sumber)}</p>` : ''}</div>
      <footer>${q.petunjuk ? '<button type="button" class="kedua" data-p="petunjuk">Petunjuk</button>' : ''}${q.pergi ? `<button type="button" class="kedua" data-p="pergi">${aman(q.tulisanPergi || 'Pergi')}</button>` : ''}${q.tombol ? `<button type="button" class="utama" data-p="lanjut">${aman(q.tombol[0])}</button>` : ''}</footer>`;
    this.pilihan = q.tanya ? q.pilihan.map(p => (p[2] ? () => {} : p[1])) : [q.tombol[1]]; e.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => this.pilihan[+b.dataset.i]())); const f = { petunjuk: q.petunjuk, pergi: q.pergi, lanjut: q.tombol?.[1] }; e.querySelectorAll('[data-p]').forEach(b => (b.onclick = f[b.dataset.p])); const isi = e.querySelector('.isi'); isi.scrollTop = q.hasil || !q.baris ? 0 : isi.scrollHeight; (e.querySelector('[data-i]:not(:disabled)') || e.querySelector('[data-p=lanjut]') || e.querySelector('button')).focus({ focusVisible: false, preventScroll: true });
  }

  // ---------- ponsel ----------
  // k = { maju, data, latar, uang, urusan, lacak, tugas, jarak }  aksi = { buka, lacak, naik, jurusan, setelan }
  ponsel(halaman, k, aksi, tutup) {
    if (!halaman) { const e = this.#panel('Ponsel', beranda(k().maju), tutup, 'hp', 'Tutup'); e.querySelectorAll('[data-buka]').forEach(b => (b.onclick = () => { this.saatTutup = null; this.tutupPanel(); aksi.buka(b.dataset.buka); })); return e.querySelector('[data-buka]').focus({ focusVisible: false }); }
    const H = HALAMAN[halaman], e = this.#panel(H.judul, '', tutup, halaman === 'lemari' ? 'samping' : 'hp isian', 'Selesai'), isi = e.querySelector('.isi'); const tampil = (kabar, fokus) => { const lama = isi.scrollTop; isi.innerHTML = H.isi(k()); isi.scrollTop = lama; if (kabar) { const q = isi.querySelector('.kabar'); if (q) q.textContent = kabar; } for (const n of ['lacak', 'naik', 'jurusan', 'setelan']) isi.querySelectorAll(`[data-${n}]`).forEach(b => (b.onclick = () => { const p = aksi[n](b.dataset[n]); if (!e.hidden) tampil(p, `[data-${n}="${b.dataset[n]}"]`); })); if (fokus) (isi.querySelector(fokus + ':not(:disabled)') || this.$('tutupPanel')).focus({ focusVisible: false }); }; tampil();
  }

  // ---------- panel: bacaan, peta, dan menu ----------
  #panel(judul, isi, tutup, kelas = '', tombol = 'Tutup') { const e = this.$('panel'); e.hidden = false; e.className = kelas.includes('samping') ? 'disamping' : ''; document.body.classList.add('adaPanel'); if (isi.includes('class="tab"')) kelas += ' bertab'; e.innerHTML = `<div class="kertas ${kelas}" role="dialog" aria-label="${aman(judul)}"><header><h2>${aman(judul)}</h2><button type="button" id="tutupPanel" class="utama">${tombol}</button></header><div class="isi">${isi}</div></div>`; this.saatTutup = tutup; this.$('tutupPanel').onclick = () => this.tutupPanel(); this.$('tutupPanel').focus({ focusVisible: false }); return e; }
  tutupPanel() { const e = this.$('panel'); if (e.hidden) return; e.hidden = true; e.innerHTML = ''; document.body.classList.remove('adaPanel'); const f = this.saatTutup; this.saatTutup = null; f?.(); }
  get panelTerbuka() { return !this.$('panel').hidden; }
  baca(b, tutup) { this.#panel(b.judul, `${b.harga ? `<table>${b.harga.map(([n, h]) => `<tr><td>${n}</td><td>${h} LE</td></tr>`).join('')}</table>` : ''}${b.isi.map(p => `<p>${aman(p)}</p>`).join('')}`, tutup, 'kecil'); }
  // Toko: daftar barang dengan harga di tombolnya. beli(id) mengembalikan { ok, pesan }
  toko(t, k, beli, tutup) {
    const tampil = (kabar = t.sapaan, fokus) => {
      const e = this.$('panel').querySelector('.isi'), lama = e.scrollTop; e.innerHTML = `<p class="saldo"><b>${tulisLE(k.dompet.uang)}</b><span class="kabar" role="status">${aman(kabar)}</span></p><ul class="barang">${t.isi.map(id => { const b = BARANG[id], n = k.tas.jumlah(id), punya = b.satu && n > 0, h = hargaKini(b, k.potong); return `<li><span><b>${b.nama}${n && !b.satu ? `<em>di tas ${n}</em>` : ''}</b><small>${b.ket}${b.kenyang ? `. Kenyang +${b.kenyang}` : ''}</small></span><button type="button" class="utama" data-beli="${id}" aria-label="Beli ${b.nama}, ${h} LE" ${punya || !k.dompet.cukup(h) ? 'disabled' : ''}>${punya ? 'Punya' : tulisLE(h)}</button></li>`; }).join('')}</ul>`;
      e.scrollTop = lama; e.querySelectorAll('[data-beli]').forEach(b => (b.onclick = () => tampil(beli(b.dataset.beli).pesan, b.dataset.beli))); if (fokus) (e.querySelector(`[data-beli="${fokus}"]:not(:disabled)`) || this.$('tutupPanel')).focus({ focusVisible: false });
    }; this.#panel(t.nama, '', tutup, 'toko', 'Selesai'); tampil();
  }
  // tanda = [{ x, z, warna, ikon, judul, id }], saatPilih(x, z) dipanggil saat peta diketuk
  bukaPeta(p, { sasaran, rute, tanda = [], tujuan, saatPilih, saatLacak }, tutup) {
    const d = this.peta.daftar(), letak = t => { const [a, b] = this.peta.persen(t.x, t.z); return `left:${a}%;top:${b}%`; };
    this.#panel('Peta', `<div class="petaBesar"><canvas></canvas>${d.map(t => `<i style="left:${t.kiri}%;top:${t.atas}%">${t.no}</i>`).join('')}${tanda.map(t => `<button type="button" class="tegel ${t.warna}" style="${letak(t)}" data-lacak="${t.id}" aria-label="Lacak ${aman(t.judul)}">${ikon(t.ikon)}</button>`).join('')}</div><div class="sisiPeta"><p>Ketuk tempat mana saja untuk memasang tujuan.</p>${tujuan ? '<button type="button" class="kedua" id="hapusTujuan">Hapus tujuan</button>' : ''}<ol class="legenda">${d.map(t => `<li><button type="button" data-tempat="${t.x},${t.z}">${aman(t.nama)}</button></li>`).join('')}</ol></div>`, tutup, 'lebar');
    const e = this.$('panel'), k = e.querySelector('canvas'); this.peta.besar(k, p, sasaran, rute); k.onclick = v => { const r = k.getBoundingClientRect(), [x, z] = this.peta.letak((v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height); saatPilih(x, z); this.tutupPanel(); }; e.querySelectorAll('[data-tempat]').forEach(b => (b.onclick = () => { saatPilih(...b.dataset.tempat.split(',').map(Number)); this.tutupPanel(); })); e.querySelectorAll('[data-lacak]').forEach(b => (b.onclick = () => { saatLacak(b.dataset.lacak); this.tutupPanel(); })); const h = e.querySelector('#hapusTujuan'); if (h) h.onclick = () => { saatPilih(null); this.tutupPanel(); };
  }

  menu(data, mutuNama, { lanjut, ubah, waktu, keJudul, dariJudul, hidup, pakai, tab = 'tas' }) {
    const a = data.atur, pilihan = (nama, isi, kini) => `<div class="pilih" role="radiogroup">${isi.map(([k, n]) => `<label><input type="radio" name="${nama}" value="${k}" ${String(k) === String(kini) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`, kenal = data.main?.kenal || {}, teman = WARGA.filter(w => kenal[w.id]), l = LATAR.find(q => q.id === data.latar);
    const e = this.#panel(dariJudul ? 'Pengaturan' : 'Menu', `${dariJudul ? '' : `<nav class="tab">${[['tas', 'Tas'], ['uang', 'Uang'], ['kuliah', 'Kuliah'], ['kenalan', 'Kenalan'], ['atur', 'Pengaturan']].map(([k, n]) => `<button type="button" data-tab="${k}">${n}</button>`).join('')}</nav><div data-isi="tas"></div><div data-isi="uang">${halamanUang(hidup)}</div><div data-isi="kuliah">${halamanKuliah(hidup)}</div>`}
      <form data-isi="atur"><h3>Gambar</h3><div class="baris"><span>Mutu grafis<small>Turunkan kalau terasa berat</small></span>${pilihan('mutu', [['rendah', 'Rendah'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']], mutuNama)}</div>
      <h3>Suara</h3><label class="baris"><span>Bunyi dan langkah</span><input type="range" name="suara" min="0" max="1" step="0.05" value="${a.suara}"></label>
      <label class="baris"><span>Suasana kota<small>Lalu lintas, burung, dan orang ramai</small></span><input type="range" name="suasana" min="0" max="1" step="0.05" value="${a.suasana}"></label>
      <label class="baris"><span>Matikan semua suara</span><input type="checkbox" name="bisu" ${a.bisu ? 'checked' : ''}></label>
      <h3>Tampilan</h3><div class="baris"><span>Ukuran teks</span>${pilihan('teks', [[.9, 'Kecil'], [1, 'Biasa'], [1.2, 'Besar'], [1.4, 'Jumbo']], a.teks)}</div>
      <label class="baris"><span>Kontras tinggi<small>Teks putih di atas hitam pekat</small></span><input type="checkbox" name="kontras" ${a.kontras ? 'checked' : ''}></label>
      <label class="baris"><span>Tulisan bunyi<small>Kata seperti “tap” saat melangkah</small></span><input type="checkbox" name="kata" ${a.kata ? 'checked' : ''}></label>
      ${layarSentuh() ? `<label class="baris"><span>Mendatar otomatis<small>Layar HP diputar saat permainan dimulai</small></span><input type="checkbox" name="mendatar" ${a.mendatar ? 'checked' : ''}></label>` : ''}
      <h3>Kamera</h3><label class="baris"><span>Kepekaan</span><input type="range" name="peka" min="0.3" max="2.5" step="0.1" value="${a.peka}"></label>
      <label class="baris"><span>Balik arah atas-bawah</span><input type="checkbox" name="balikY" ${a.balikY ? 'checked' : ''}></label>
      <label class="baris"><span>Kamera ikut berputar<small>Di layar sentuh, kamera pelan-pelan kembali ke belakang tokoh</small></span><input type="checkbox" name="kameraIkut" ${a.kameraIkut ? 'checked' : ''}></label>
      <div class="kaki"><button type="button" id="layarPenuh">Layar penuh</button>${dariJudul ? '' : '<button type="button" id="keJudul">Simpan dan keluar ke judul</button>'}</div></form>
      ${dariJudul ? '' : `<div data-isi="kenalan"><p class="diri"><b>${aman(data.nama)}</b>${aman(l.nama)}. ${aman(l.isi)}</p>${teman.length ? teman.map(w => `<article><h3>${aman(w.nama)}<span>${w.umur} tahun</span></h3><p>${aman(w.peran)}. ${aman(w.latar)}</p><p>Sifat: ${aman(w.sifat)}.</p><p>${aman(w.tujuan)}</p><small>Bertemu ${kenal[w.id].kali} kali, terakhir hari ke-${kenal[w.id].hari}</small></article>`).join('') : '<p>Kamu belum berkenalan dengan siapa pun. Dekati seseorang dan ajak bicara.</p>'}</div>`}`, lanjut, '', dariJudul ? 'Selesai' : 'Lanjut main');
    const f = e.querySelector('form'); f.addEventListener('submit', v => v.preventDefault()); f.addEventListener('input', v => { const t = v.target, k = t.name; if (k) ubah(k, t.type === 'checkbox' ? t.checked : k === 'mutu' ? t.value : +t.value); });
    if (!dariJudul) {
      const buka = n => { this.tabTerakhir = n; e.querySelectorAll('[data-tab]').forEach(q => (q.dataset.tab === n ? q.setAttribute('aria-current', 'page') : q.removeAttribute('aria-current'))); e.querySelectorAll('[data-isi]').forEach(q => (q.hidden = q.dataset.isi !== n)); e.querySelector('.isi').scrollTop = 0; e.querySelector(`[data-tab="${n}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
      const isiTas = kabar => { const t = e.querySelector('[data-isi=tas]'); t.innerHTML = halamanTas(hidup); if (kabar) t.querySelector('.kabar').textContent = kabar; t.querySelectorAll('[data-pakai]').forEach(b => (b.onclick = () => { isiTas(pakai(b.dataset.pakai).pesan); (e.querySelector(`[data-pakai="${b.dataset.pakai}"]`) || this.$('tutupPanel')).focus({ focusVisible: false }); })); };
      isiTas(); e.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => buka(b.dataset.tab))); buka(tab);
    } e.querySelectorAll('[data-jam]').forEach(b => (b.onclick = () => { waktu(+b.dataset.jam); this.tutupPanel(); }));
    if (!dariJudul) this.$('keJudul').onclick = () => { this.saatTutup = null; this.tutupPanel(); keJudul(); }; this.$('layarPenuh').onclick = async () => { if (!await gantiPenuh()) this.pesan('Browser ini tidak mengizinkan layar penuh.'); };
  }
  gagal(judul, isi, kode = '') { const m = this.$('muat'); m.hidden = false; m.innerHTML = `<b>${aman(judul)}</b><span>${aman(isi)}</span>${kode ? `<button class="utama">Muat ulang</button><small>${aman(kode)}</small>` : ''}`; if (kode) m.querySelector('button').onclick = () => location.reload(); }
  // Di HP yang masih tegak: minta diputar. bisa = browsernya bisa memutarkan sendiri
  mintaPutar(ya, bisa) { const e = this.$('putar'); e.hidden = !ya; if (!ya) return; e.querySelector('span').textContent = bisa ? 'Game ini dimainkan mendatar.' : 'Game ini dimainkan mendatar. Kalau layarnya tidak ikut berputar, matikan dulu kunci putar layar di HP-mu.'; this.$('putarkan').hidden = !bisa; }
}
