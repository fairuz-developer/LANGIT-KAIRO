// Di HP, game dimainkan mendatar: layar dibuat penuh dulu, lalu diputar.
// Browser hanya mengizinkannya tepat setelah pemain menekan tombol, dan iPhone sama sekali tidak menyediakan perintah ini (pemain diminta memutar HP-nya sendiri).
const akar = document.documentElement, penuh = () => document.fullscreenElement || document.webkitFullscreenElement;
export const layarSentuh = () => matchMedia('(pointer: coarse)').matches;
export const tegak = () => innerHeight > innerWidth;
export const bisaMemutar = () => !!(akar.requestFullscreen || akar.webkitRequestFullscreen) && typeof screen.orientation?.lock === 'function';

export async function layarPenuh() { if (penuh()) return true; try { await (akar.requestFullscreen ? akar.requestFullscreen({ navigationUI: 'hide' }) : akar.webkitRequestFullscreen()); return true; } catch { return false; } }
export async function keluarPenuh() { try { screen.orientation?.unlock?.(); } catch { /* tidak didukung */ } if (penuh()) try { await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen()); } catch { /* sudah keluar */ } }
export const gantiPenuh = async () => (penuh() ? (await keluarPenuh(), true) : layarPenuh());
export async function mendatarkan() { if (!layarSentuh() || !bisaMemutar()) return false; await layarPenuh(); try { await screen.orientation.lock('landscape'); return true; } catch { return false; } }
