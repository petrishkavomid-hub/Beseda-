let ctx = null;
function getCtx() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function isSoundOn() {
  return localStorage.getItem('beseda_sound') !== '0';
}
export function toggleSound() {
  const next = !isSoundOn();
  localStorage.setItem('beseda_sound', next ? '1' : '0');
  if (next) playTone('tap');
  return next;
}
export function playTone(type = 'tap') {
  if (!isSoundOn()) return;
  try {
    const c = getCtx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
    o.connect(g); g.connect(c.destination);
    if (type === 'tap') {
      o.type = 'sine'; o.frequency.setValueAtTime(620, now); o.frequency.exponentialRampToValueAtTime(300, now + 0.035);
      g.gain.setValueAtTime(0.035, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      o.start(now); o.stop(now + 0.04);
    } else if (type === 'send') {
      o.type = 'triangle'; o.frequency.setValueAtTime(420, now); o.frequency.exponentialRampToValueAtTime(840, now + 0.11);
      g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.start(now); o.stop(now + 0.13);
    } else if (type === 'msg') {
      o.type = 'sine'; o.frequency.setValueAtTime(587, now); o.frequency.setValueAtTime(880, now + 0.11);
      g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.start(now); o.stop(now + 0.3);
    }
  } catch (e) {}
}
document.addEventListener('pointerdown', e => { if (e.target.closest('button,.icon-circle,.chat-row,.set-row,.drawer-item,.nav-btn,.folder-pill')) playTone('tap'); }, { passive: true });
