let ctx = null;
function getCtx() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function isSoundOn() { return localStorage.getItem('beseda_sound') !== '0'; }
export function toggleSound() { const next = !isSoundOn(); localStorage.setItem('beseda_sound', next ? '1' : '0'); if (next) playTone('tap'); return next; }
export function playTone(type = 'tap') {
  if (!isSoundOn()) return;
  try {
    const c = getCtx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
    o.connect(g); g.connect(c.destination);
    if (type === 'tap') {
      o.type = 'sine'; o.frequency.setValueAtTime(750, now); o.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      o.start(now); o.stop(now + 0.05);
    } else if (type === 'send') {
      o.type = 'triangle'; o.frequency.setValueAtTime(480, now); o.frequency.exponentialRampToValueAtTime(960, now + 0.13);
      g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      o.start(now); o.stop(now + 0.15);
    } else if (type === 'msg') {
      o.type = 'sine'; o.frequency.setValueAtTime(660, now); o.frequency.setValueAtTime(990, now + 0.11);
      g.gain.setValueAtTime(0.26, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      o.start(now); o.stop(now + 0.34);
    }
  } catch (e) {}
}
document.addEventListener('pointerdown', e => { if (e.target.closest('button,.icon-circle,.chat-row,.set-row,.drawer-item,.nav-btn,.folder-pill,.stk-cell')) playTone('tap'); }, { passive: true });
