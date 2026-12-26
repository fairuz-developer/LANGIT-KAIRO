// Peta teduh: dilihat dari atas, seberapa tertutup tiap titik kota oleh dinding di sekitarnya.
// Dipakai supaya kaki dinding dan gang sempit terlihat lebih gelap, seperti di dunia nyata.
const M = 2; // titik per meter

export function hitungTeduh(benda, [x0, z0, x1, z1]) {
  const w = Math.round((x1 - x0) * M), h = Math.round((z1 - z0) * M), dekat = new Float32Array(w * h), luas = new Float32Array(w * h);
  for (const b of benda) {
    const t = b.y1 - Math.max(0, b.y0); if (b.y0 > 1 || t < .5 || (b.r && b.r < .3)) continue; const r = b.r || Math.hypot(b.px, b.pz), tinggi = Math.min(1, t / 9);
    for (let j = Math.max(0, Math.floor((b.z - r - z0) * M)); j < Math.min(h, (b.z + r - z0) * M); j++) for (let i = Math.max(0, Math.floor((b.x - r - x0) * M)); i < Math.min(w, (b.x + r - x0) * M); i++) {
      const dx = x0 + (i + .5) / M - b.x, dz = z0 + (j + .5) / M - b.z; if (b.r ? dx * dx + dz * dz > b.r * b.r : Math.abs(dx * b.c - dz * b.s) > b.px || Math.abs(dx * b.s + dz * b.c) > b.pz) continue; const k = j * w + i; dekat[k] = Math.max(dekat[k], Math.min(1, t)); luas[k] = Math.max(luas[k], tinggi);
    }
  }
  const kabur = (a, r) => { const q = new Float32Array(a.length), n = r * 2 + 1; for (let ulang = 0; ulang < 2; ulang++) { for (let j = 0; j < h; j++) { let s = 0; for (let i = -r; i < w; i++) { if (i + r < w) s += a[j * w + i + r]; if (i - r - 1 >= 0) s -= a[j * w + i - r - 1]; if (i >= 0) q[j * w + i] = s / n; } } for (let i = 0; i < w; i++) { let s = 0; for (let j = -r; j < h; j++) { if (j + r < h) s += q[(j + r) * w + i]; if (j - r - 1 >= 0) s -= q[(j - r - 1) * w + i]; if (j >= 0) a[j * w + i] = s / n; } } } return a; };
  kabur(dekat, 1); kabur(luas, 9); const isi = new Uint8Array(w * h * 4);
  for (let k = 0; k < w * h; k++) { const i = k % w, j = (k / w) | 0, tepi = i < 2 || j < 2 || i > w - 3 || j > h - 3; isi[k * 4] = tepi ? 0 : Math.min(255, dekat[k] * 255); isi[k * 4 + 1] = tepi ? 0 : Math.min(255, luas[k] * 300); isi[k * 4 + 3] = 255; }
  return { w, h, isi };
}
