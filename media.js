import { CREATOR_USER } from './settings.js';
export const BESEDA_PACK = [
  { icon: '⚡', label: 'Топ' }, { icon: '🖤', label: 'Сердце' }, { icon: '✦', label: 'Чётко' }, { icon: '◈', label: 'Факт' },
  { icon: '😆', label: 'Смех' }, { icon: '👁', label: 'Шок' }, { icon: '💧', label: 'Грусть' }, { icon: '💢', label: 'Злость' },
  { icon: '👏', label: 'Браво' }, { icon: '★', label: 'Звезда' }, { icon: '▲', label: 'Взлёт' }, { icon: '◉', label: 'Вижу' },
  { icon: '❖', label: 'Секрет' }, { icon: '◆', label: 'Люкс' }, { icon: '☾', label: 'Ночь' }, { icon: '✺', label: 'Искра' },
  { icon: '✔', label: 'Принято' }, { icon: '✖', label: 'Нет' }, { icon: '≈', label: 'Вайб' }, { icon: '♛', label: 'Статус' }
];
export function openFullMedia(type, src) {
  const mv = document.getElementById('media-viewer'), img = document.getElementById('mv-img'), cBox = document.getElementById('mv-circle-box'), vid = document.getElementById('mv-vid'), dl = document.getElementById('mv-dl');
  img.style.display = 'none'; cBox.style.display = 'none'; vid.pause();
  dl.href = src; dl.download = type === 'img' ? 'beseda_photo.jpg' : 'beseda_circle.webm';
  if (type === 'img') { img.src = src; img.style.display = 'block'; }
  else { vid.src = src; vid.muted = false; cBox.style.display = 'block'; vid.play(); cBox.onclick = () => { if (vid.paused) vid.play(); else vid.pause(); }; }
  mv.style.display = 'flex';
  document.getElementById('mv-close').onclick = () => { vid.pause(); mv.style.display = 'none'; };
}
export function openMessageActions(m, me, chat, openSheet, showDialog, onUpdate, onReply) {
  const strip = BESEDA_PACK.map(p => '<button class="react-big" data-ic="' + p.icon + '">' + p.icon + '<span>' + p.label + '</span></button>').join('');
  const canDel = m.from === me.username || me.username === CREATOR_USER || me.role === 'moder';
  openSheet('Сообщение', '<div class="react-strip">' + strip + '</div><div class="btn-row"><button class="btn-ghost" id="act-reply">Ответить</button><button class="btn-ghost" id="act-copy">Скопировать</button>' + (canDel ? '<button class="btn-ghost" id="act-del" style="color:#ef4444;">Удалить</button>' : '') + '</div>');
  document.querySelectorAll('.react-big').forEach(btn => btn.onclick = () => { m.usersReact = m.usersReact || {}; const ic = btn.dataset.ic; if (m.usersReact[me.username] === ic) delete m.usersReact[me.username]; else m.usersReact[me.username] = ic; document.getElementById('sub-modal').style.display = 'none'; onUpdate(); });
  document.getElementById('act-reply').onclick = () => { document.getElementById('sub-modal').style.display = 'none'; onReply((m.text || 'Медиа').slice(0, 36)); };
  document.getElementById('act-copy').onclick = () => { if (m.text) navigator.clipboard.writeText(m.text); document.getElementById('sub-modal').style.display = 'none'; };
  if (document.getElementById('act-del')) document.getElementById('act-del').onclick = () => { chat.msgs = chat.msgs.filter(x => x.id !== m.id); document.getElementById('sub-modal').style.display = 'none'; onUpdate(); };
}
let mediaRec = null, recChunks = [], recStart = 0, recInt = null, activeStream = null, cancelFlag = false, liveTranscript = '';
const fmtSec = s => '0:' + (s < 10 ? '0' + s : s);
function killStream() { if (activeStream) { activeStream.getTracks().forEach(t => t.stop()); activeStream = null; } clearInterval(recInt); }
export async function startMediaRecord(type, showDialog, onSend) {
  try {
    killStream(); recChunks = []; cancelFlag = false; recStart = Date.now(); liveTranscript = '';
    activeStream = await navigator.mediaDevices.getUserMedia(type === 'video' ? { audio: { echoCancellation: true, noiseSuppression: true }, video: { facingMode: 'user' } } : { audio: { echoCancellation: true, noiseSuppression: true } });
    document.getElementById('chat-footer').style.display = 'none'; document.getElementById('rec-bar').style.display = 'flex'; document.getElementById('rec-timer').textContent = '0:00';
    if (type === 'video') { document.getElementById('live-circle-vid').srcObject = activeStream; document.getElementById('live-circle-time').textContent = '0:00'; document.getElementById('live-circle-box').style.display = 'block'; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (type === 'audio' && SR) { try { const sr = new SR(); sr.lang = 'ru-RU'; sr.continuous = true; sr.onresult = ev => { liveTranscript = Array.from(ev.results).map(r => r[0].transcript).join(' '); }; sr.start(); } catch (e) {} }
    recInt = setInterval(() => { const t = fmtSec(Math.floor((Date.now() - recStart) / 1000)); document.getElementById('live-circle-time').textContent = t; document.getElementById('rec-timer').textContent = t; }, 300);
    mediaRec = new MediaRecorder(activeStream); mediaRec.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    mediaRec.onstop = () => {
      killStream(); document.getElementById('live-circle-box').style.display = 'none'; document.getElementById('rec-bar').style.display = 'none'; document.getElementById('chat-footer').style.display = 'flex';
      if (cancelFlag) return;
      const sec = Math.max(1, Math.round((Date.now() - recStart) / 1000)), blob = new Blob(recChunks, { type: type === 'video' ? 'video/webm' : 'audio/webm' }), rd = new FileReader();
      rd.onload = () => { onSend(type === 'video' ? { video: rd.result, text: '' } : { audio: rd.result, dur: fmtSec(sec), transcript: liveTranscript || 'Голосовое сообщение (' + fmtSec(sec) + ')', text: '' }); recChunks = []; };
      rd.readAsDataURL(blob);
    };
    mediaRec.start();
  } catch (e) { killStream(); showDialog({ title: 'Доступ', text: 'Разрешите доступ к камере и микрофону в Настройках.' }); }
}
export function finishMediaRecord(cancel = false) { cancelFlag = cancel; if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); else killStream(); }
