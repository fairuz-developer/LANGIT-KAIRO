// Layar membuat tokoh: empat langkah, dengan tokoh 3D yang langsung berubah.
import { WARNA_IRIS } from '../player/muka.js';
import { KULIT, LATAR, NAMA_WARNA, PILIHAN, RUPA_AWAL, WARNA_BAWAH, WARNA_KAIN, WARNA_RAMBUT, rupaAcak } from '../player/rupa.js';
import { bersihkanNama } from '../save/simpan.js';

const LANGKAH = ['Tokoh', 'Wajah', 'Pakaian', 'Diri'];
const hex = w => '#' + w.toString(16).padStart(6, '0');
const aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pilih = (nama, judul, isi, kini) => `<fieldset><legend>${judul}</legend><div class="pilih">${isi.map((t, i) => `<label><input type="radio" name="${nama}" value="${i}" ${i === kini ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const warna = (nama, judul, isi, nm, kini) => `<fieldset><legend>${judul}</legend><div class="warna">${isi.map((w, i) => `<label title="${nm[i]}"><input type="radio" name="${nama}" value="${i}" aria-label="${nm[i]}" ${i === kini ? 'checked' : ''}><span style="background:${hex(w)}"></span></label>`).join('')}</div></fieldset>`;
const centang = (nama, judul, ada) => `<label class="centang"><input type="checkbox" name="${nama}" ${ada ? 'checked' : ''}><span>${judul}</span></label>`;

export function buatTokoh(akar, awal, { ubah, fokus, selesai, batal }) {
  let rupa = { ...awal.rupa }, langkah = 0, nama = awal.nama, latar = awal.latar; const simpanan = { [rupa.jk]: rupa };
  const isi = () => {
    const L = rupa.jk === 'L'; return [
      `<fieldset><legend>Jenis kelamin</legend><div class="pilih">${[['L', 'Laki-laki'], ['P', 'Perempuan']].map(([k, n]) => `<label><input type="radio" name="jk" value="${k}" ${k === rupa.jk ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>${pilih('badan', 'Bentuk badan', PILIHAN.badan, rupa.badan)}${pilih('tinggi', 'Tinggi badan', PILIHAN.tinggi, rupa.tinggi)}`,
      `${warna('kulit', 'Warna kulit', KULIT, NAMA_WARNA.kulit, rupa.kulit)}${pilih('wajah', 'Bentuk wajah', PILIHAN.wajah, rupa.wajah)}${pilih('mata', 'Mata', PILIHAN.mata, rupa.mata)}${warna('iris', 'Warna mata', WARNA_IRIS, NAMA_WARNA.iris, rupa.iris)}${pilih('alis', 'Alis', PILIHAN.alis, rupa.alis)}${pilih('hidung', 'Hidung', PILIHAN.hidung, rupa.hidung)}${pilih('mulut', 'Mulut', PILIHAN.mulut, rupa.mulut)}${pilih('rambut', L ? 'Gaya rambut' : 'Gaya kerudung', PILIHAN['rambut' + rupa.jk], rupa.rambut)}${warna('warnaRambut', L ? 'Warna rambut' : 'Warna kerudung', L ? WARNA_RAMBUT : WARNA_KAIN, L ? NAMA_WARNA.rambut : NAMA_WARNA.kain, rupa.warnaRambut)}`,
      `${pilih('baju', 'Baju', PILIHAN['baju' + rupa.jk], rupa.baju)}${warna('warnaBaju', 'Warna baju', WARNA_KAIN, NAMA_WARNA.kain, rupa.warnaBaju)}${!L && rupa.baju === 1 ? '' : warna('warnaBawah', 'Warna celana', WARNA_BAWAH, NAMA_WARNA.bawah, rupa.warnaBawah)}<fieldset><legend>Aksesori</legend><div class="deret">${centang('kacamata', 'Kacamata', rupa.kacamata)}${L ? centang('peci', 'Peci', rupa.peci) : ''}${centang('tas', 'Ransel', rupa.tas)}</div></fieldset>`,
      `<label class="isian">Nama<input id="nama" type="text" maxlength="14" value="${aman(nama)}" enterkeyhint="done" spellcheck="false" autocomplete="off" placeholder="Tulis namamu"></label><p id="salah" role="alert"></p><fieldset><legend>Latar belakang</legend><div class="latar">${LATAR.map(l => `<label><input type="radio" name="latar" value="${l.id}" ${l.id === latar ? 'checked' : ''}><span><b>${l.nama}</b>${l.isi}</span></label>`).join('')}</div></fieldset>`,
    ][langkah];
  };
  const gambar = () => {
    akar.innerHTML = `<form class="pembuat" autocomplete="off"><header><h2>Siapa kamu?</h2><button type="button" id="acak">Acak</button></header><nav>${LANGKAH.map((n, i) => `<button type="button" data-l="${i}" ${i === langkah ? 'aria-current="step"' : ''}>${n}</button>`).join('')}</nav><div class="isi">${isi()}</div><footer><button type="button" id="kembali">Kembali</button><button class="utama">${langkah < 3 ? 'Lanjut' : 'Mulai di Kairo'}</button></footer></form>`;
    const f = akar.querySelector('form'), q = s => akar.querySelector(s); fokus(langkah === 1 ? 'wajah' : 'badan');
    f.addEventListener('change', e => { const t = e.target, k = t.name; if (!k) return; if (k === 'latar') { latar = t.value; return; } if (k === 'jk') { simpanan[rupa.jk] = rupa; rupa = simpanan[t.value] || { ...RUPA_AWAL[t.value], kulit: rupa.kulit }; } else rupa = { ...rupa, [k]: t.type === 'checkbox' ? t.checked : +t.value }; ubah(rupa); if (k === 'baju' && rupa.jk === 'P') { gambar(); q(`[name=baju]:checked`).focus(); } });
    q('#nama')?.addEventListener('input', e => { nama = e.target.value; q('#salah').textContent = ''; });
    f.addEventListener('submit', e => { e.preventDefault(); if (langkah < 3) return pindah(langkah + 1); const n = bersihkanNama(nama); if (!n) { q('#salah').textContent = 'Isi namamu dulu, minimal satu huruf.'; q('#nama').focus(); return; } q('#nama').blur(); selesai({ nama: n, latar, rupa }); });
    q('#kembali').onclick = () => (langkah ? pindah(langkah - 1) : batal()); q('#acak').onclick = () => { rupa = rupaAcak(Math.random, rupa.jk); ubah(rupa); gambar(); q('#acak').focus(); }; akar.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => pindah(+b.dataset.l)));
  };
  const pindah = n => { langkah = n; gambar(); akar.querySelector(`[data-l="${n}"]`).focus({ focusVisible: false }); }; gambar(); ubah(rupa);
}
