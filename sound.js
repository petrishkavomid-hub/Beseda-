let audioCtx = null;
export function isSoundOn() {
  return localStorage.getItem('beseda_sound') !== 'off';
}
export function toggleSound() {
  const next = isSoundOn() ? 'off' : 'on';
  localStorage.setItem('beseda_sound', next);
  if (next === 'on') playTone('send');
  return next === 'on';
}
export function playTone(type = 'msg') {
  if (!isSoundOn()) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = type === 'support' ? new Array(660, 990) : type === 'send' ? new Array(520, 740) : new Array(580, 880);
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.06, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.16);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.17);
    });
  } catch (e) {}
}
