// Jalannya satu perkara: dua warga bercerita, pemain memilih saran, lalu melihat penjelasannya.
// Yang salah pertama kali masih boleh mencoba lagi (EXP separuh).
export function jalankanPerkara({ ui, u, pemeran, bunyi, coretSatu = false, selesai, pergi }) {
  const p = u.perkara, baris = [], siapa = n => pemeran.find(o => o.n === n), coret = new Set(); let salah = 0, petunjuk = false, yakin = false, terakhir = null, usai = false;
  if (coretSatu) coret.add([0, 1, 2].filter(i => i !== p.benar)[(p.id.length + u.id.length) % 2]);
  const kepala = { judul: p.judul, ringkas: p.ringkas }, bicara = n => { for (const o of pemeran) o.sikap = o.n === n ? 'bicara' : 'diam'; };
  const keluar = () => { if (!yakin) { yakin = true; return terakhir(); } usai = true; ui.perkara(null); ui.lapis.diam(); bicara(-1); pergi(); }, bawaan = () => ({ pergi: keluar, tulisanPergi: yakin ? 'Yakin, tinggalkan' : 'Pergi' });
  const cerita = i => {
    const [n, arab, indo] = p.adegan[i], o = siapa(n); if (baris.length <= i) { baris.push([o.nama, indo]); bicara(n); ui.lapis.diam(); ui.lapis.ucap(o, arab, indo, 30); }
    terakhir = () => cerita(i); ui.perkara({ ...kepala, baris, ...bawaan(), tombol: ['Lanjut', () => (i + 1 < p.adegan.length ? cerita(i + 1) : tanya())] });
  };
  const tanya = kabar => {
    ui.lapis.diam(); bicara(-1); terakhir = () => tanya(kabar); ui.perkara({ ...kepala, baris, tanya: p.tanya, kabar: petunjuk ? p.petunjuk : kabar, pilihan: p.pilihan.map((t, i) => [t, () => jawab(i), coret.has(i)]), petunjuk: petunjuk ? null : () => { petunjuk = true; tanya(); }, ...bawaan() });
  };
  const jawab = i => {
    if (i !== p.benar && !salah) { salah = 1; coret.add(i); bunyi('salah'); return tanya('Belum tepat. Coba pikirkan lagi, masih ada satu kesempatan.'); } const benar = i === p.benar, nilai = !benar ? .3 : salah ? .5 : 1; bunyi(benar ? 'benar' : 'salah');
    ui.perkara({ ...kepala, hasil: { benar, isi: [benar ? `${p.pilihan[p.benar]}.` : `Yang lebih tepat: ${p.pilihan[p.benar][0].toLowerCase()}${p.pilihan[p.benar].slice(1)}.`, p.jelas, p.akhir], sumber: p.sumber }, tombol: ['Selesai', () => { if (usai) return; usai = true; ui.perkara(null); selesai(nilai, benar); }] });
  };
  cerita(0);
}
