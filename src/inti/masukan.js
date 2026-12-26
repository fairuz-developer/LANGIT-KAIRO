// Masukan: keyboard, mouse, dan layar sentuh diubah menjadi "niat" yang sama.
const TOMBOL = { KeyW: 'maju', ArrowUp: 'maju', KeyS: 'mundur', ArrowDown: 'mundur', KeyA: 'kiri', ArrowLeft: 'kiri', KeyD: 'kanan', ArrowRight: 'kanan', ShiftLeft: 'lari', ShiftRight: 'lari', Space: 'lompat', KeyE: 'aksi', KeyM: 'peta', KeyI: 'tas', KeyC: 'belakang', KeyJ: 'pukul', KeyQ: 'lesat', KeyF: 'sandal', KeyR: 'hentak', KeyP: 'ponsel' };

export class Masukan {
  constructor(kanvas, lapisSentuh) {
    this.kanvas = kanvas; this.tahan = new Set(); this.baru = new Set(); this.geserX = this.geserY = 0; this.cubit = 1; this.aktif = false; this.sentuh = matchMedia('(pointer: coarse)').matches; this.stik = { id: null, x: 0, y: 0, ax: 0, ay: 0 }; this.lariSentuh = false; this.jari = new Map(); this.saatJeda = null; this.saatGanti = null;
    addEventListener('keydown', e => { if (!this.aktif || e.target.closest?.('input,select,button')) return; const n = TOMBOL[e.code]; if (n) { e.preventDefault(); if (!e.repeat) this.baru.add(n); this.tahan.add(n); this.#cara(false); } });
    addEventListener('keyup', e => { const n = TOMBOL[e.code]; if (n) this.tahan.delete(n); });
    addEventListener('blur', () => this.lepas()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.lepas(); if (this.aktif) this.saatJeda?.(); } });
    document.addEventListener('pointerlockchange', () => { const k = document.pointerLockElement === kanvas; if (k && !this.aktif) { document.exitPointerLock(); return; } /* izin mengunci datang terlambat, menu sudah terbuka */ if (!k && this.terkunci && this.aktif) this.saatJeda?.(); this.terkunci = k; });
    // mouse: dikunci saat diklik; kalau browser menolak, bisa diputar sambil menahan tombol
    kanvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || !this.aktif) return; this.#cara(false); if (this.terkunci && e.button === 0) this.baru.add('pukul'); this.kunci(); this.seret = true; }); addEventListener('pointerup', () => { this.seret = false; });
    addEventListener('mousemove', e => { if (this.aktif && (this.terkunci || this.seret) && !this.sentuh) { this.geserX += Math.max(-150, Math.min(150, e.movementX)); this.geserY += Math.max(-150, Math.min(150, e.movementY)); } });
    kanvas.addEventListener('wheel', e => { e.preventDefault(); if (this.aktif) this.cubit *= Math.exp(Math.sign(e.deltaY) * .1); }, { passive: false }); kanvas.addEventListener('contextmenu', e => e.preventDefault());
    // sentuhan: separuh kiri untuk jalan, separuh kanan untuk memutar kamera, dua jari di kanan untuk zoom
    const L = lapisSentuh; const turun = e => { if (!this.aktif) return; this.#cara(true); e.preventDefault(); for (const t of e.changedTouches) if (t.clientX < innerWidth * .45 && this.stik.id === null) { Object.assign(this.stik, { id: t.identifier, x: t.clientX, y: t.clientY, ax: 0, ay: 0 }); this.gambarStik?.(this.stik); } else this.jari.set(t.identifier, [t.clientX, t.clientY]); };
    const geser = e => { e.preventDefault(); const lama = this.#rentang(); for (const t of e.changedTouches) { if (t.identifier === this.stik.id) { const R = 52, dx = t.clientX - this.stik.x, dy = t.clientY - this.stik.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / R); this.stik.ax = dx / d * k; this.stik.ay = dy / d * k; this.gambarStik?.(this.stik); continue; } const q = this.jari.get(t.identifier); if (!q) continue; if (this.jari.size === 1) { this.geserX += (t.clientX - q[0]) * 1.9; this.geserY += (t.clientY - q[1]) * 1.9; } q[0] = t.clientX; q[1] = t.clientY; } const baru = this.#rentang(); if (lama && baru) this.cubit *= lama / baru; };
    const naik = e => { for (const t of e.changedTouches) { if (t.identifier === this.stik.id) { this.stik.id = null; this.stik.ax = this.stik.ay = 0; this.lariSentuh = false; this.gambarStik?.(this.stik); } this.jari.delete(t.identifier); } };
    for (const n of [kanvas, L]) { n.addEventListener('touchstart', turun, { passive: false }); n.addEventListener('touchmove', geser, { passive: false }); n.addEventListener('touchend', naik); n.addEventListener('touchcancel', naik); }
  }
  #rentang() { if (this.jari.size !== 2) return 0; const [a, b] = [...this.jari.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  #cara(sentuh) { if (this.sentuh !== sentuh) { this.sentuh = sentuh; this.saatGanti?.(sentuh); } }
  kunci() { if (this.sentuh || document.pointerLockElement) return; try { this.kanvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* browser tidak mendukung */ } }
  lepas() { this.tahan.clear(); this.baru.clear(); this.jari.clear(); this.seret = false; this.stik.id = null; this.stik.ax = this.stik.ay = 0; this.gambarStik?.(this.stik); }
  hidup(ya) { this.aktif = ya; this.lepas(); this.geserX = this.geserY = 0; if (!ya && document.pointerLockElement) { this.terkunci = false; document.exitPointerLock(); } }

  // Niat gerak menurut arah kamera
  niat(yaw) {
    const T = this.tahan, x = (T.has('kanan') ? 1 : 0) - (T.has('kiri') ? 1 : 0) + this.stik.ax, y = (T.has('mundur') ? 1 : 0) - (T.has('maju') ? 1 : 0) + this.stik.ay, l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1, c = Math.cos(yaw), s = Math.sin(yaw);
    return { x: (x * c + y * s) * k, z: (y * c - x * s) * k, lari: T.has('lari') || (this.lariSentuh && this.stik.id !== null), lompat: this.baru.has('lompat'), tahan: T.has('lompat') };
  }
  selesai() { this.baru.clear(); this.geserX = this.geserY = 0; this.cubit = 1; }
}
