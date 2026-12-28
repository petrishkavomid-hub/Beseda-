export const REACTIONS = [
  { icon: '👍', label: 'Класс' }, { icon: '❤️', label: 'Люблю' }, { icon: '🔥', label: 'Огонь' },
  { icon: '😂', label: 'Смех' }, { icon: '😮', label: 'Вау' }, { icon: '😢', label: 'Грусть' }, { icon: '🙏', label: 'Спасибо' }
];
export function openFullMedia(type, src) {
  const mv = document.getElementById('media-viewer'), img = document.getElementById('mv-img'), box = document.getElementById('mv-circle-box'), vid = document.getElementById('mv-vid'), dl = document.getElementById('mv-dl');
  img.style.display = 'none'; box.style.display = 'none'; vid.pause();
  if (type === 'img') { img.src = src; img.style.display = 'block'; dl.href = src; dl.download = 'beseda_photo.jpg'; }
  else { vid.src = src; box.style.display = 'block'; vid.play(); dl.href = src; dl.download = 'beseda_circle.webm'; }
  mv.style.display = 'flex';
  document.getElementById('mv-close').onclick = () => { vid.pause(); mv.style.display = 'none'; };
}
export function openMessageActions(m, me, chat, openSheet, showDialog, onChanged, onReply) {
  const canEdit = m.from === me.username && m.text && !m.sticker;
  const rStrip = '<div class="react-strip">' + REACTIONS.map(r => '<button class="react-big" data-ric="' + r.icon + '">' + r.icon + '<span>' + r.label + '</span></button>').join('') + '</div>';
  openSheet('Сообщение', rStrip + '<div class="set-group"><div class="set-row" id="ma-reply"><b>Ответить</b><small>›</small></div>' + (m.text ? '<div class="set-row" id="ma-copy"><b>Скопировать текст</b><small>›</small></div>' : '') + (canEdit ? '<div class="set-row" id="ma-edit"><b>Изменить текст</b><small>›</small></div>' : '') + '<div class="set-row" id="ma-del" style="color:#ef4444;"><b>Удалить сообщение</b><small>›</small></div></div>');
  document.querySelectorAll('[data-ric]').forEach(btn => btn.onclick = () => {
    m.usersReact = m.usersReact || {};
    if (m.usersReact[me.username] === btn.dataset.ric) delete m.usersReact[me.username]; else m.usersReact[me.username] = btn.dataset.ric;
    document.getElementById('sub-modal').style.display = 'none'; onChanged();
  });
  document.getElementById('ma-reply').onclick = () => { document.getElementById('sub-modal').style.display = 'none'; onReply(m.sticker ? (m.sticker.icon + ' ' + m.sticker.text) : (m.text || 'Медиафайл')); };
  if (document.getElementById('ma-copy')) document.getElementById('ma-copy').onclick = () => { navigator.clipboard.writeText(m.text); document.getElementById('sub-modal').style.display = 'none'; };
  if (document.getElementById('ma-edit')) document.getElementById('ma-edit').onclick = async () => { document.getElementById('sub-modal').style.display = 'none'; const nv = await showDialog({ title: 'Редактировать', input: true, defVal: m.text, confirmText: 'Сохранить', cancelText: '✕' }); if (nv && nv !== m.text) { m.text = nv + ' (изм.)'; onChanged(); } };
  document.getElementById('ma-del').onclick = () => { const idx = chat.msgs.indexOf(m); if (idx >= 0) chat.msgs.splice(idx, 1); document.getElementById('sub-modal').style.display = 'none'; onChanged(); };
}
let activeRecorder = null, activeStream = null, recChunks = [], recTimerInt = null, recSec = 0, recCanceled = false, currentFacing = 'user';
export async function startMediaRecord(kind, showDialog, onSend) {
  try {
    if (activeStream) activeStream.getTracks().forEach(t => t.stop());
    const constraints = kind === 'video' ? { video: { facingMode: currentFacing, width: 320, height: 320 }, audio: true } : { audio: true };
    activeStream = await navigator.mediaDevices.getUserMedia(constraints);
    recChunks = []; recSec = 0; recCanceled = false;
    activeRecorder = new MediaRecorder(activeStream);
    activeRecorder.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    activeRecorder.onstop = () => {
      activeStream.getTracks().forEach(t => t.stop()); activeStream = null;
      document.getElementById('rec-bar').style.display = 'none'; document.getElementById('chat-footer').style.display = 'flex';
      const box = document.getElementById('live-circle-box'); if (box) box.style.display = 'none';
      if (recCanceled || recChunks.length === 0) return;
      const blob = new Blob(recChunks, { type: kind === 'video' ? 'video/webm' : 'audio/webm' });
      const rd = new FileReader();
      rd.onload = () => { const mm = Math.floor(recSec / 60), ss = String(recSec % 60).padStart(2, '0'); onSend(kind === 'video' ? { video: rd.result, dur: mm + ':' + ss } : { audio: rd.result, dur: mm + ':' + ss }); };
      rd.readAsDataURL(blob);
    };
    document.getElementById('chat-footer').style.display = 'none'; document.getElementById('rec-bar').style.display = 'flex';
    const lbl = document.getElementById('rec-timer'); lbl.textContent = '0:00';
    if (kind === 'video') {
      const box = document.getElementById('live-circle-box'), vid = document.getElementById('live-circle-vid'), flipBtn = document.getElementById('btn-flip-cam');
      vid.srcObject = activeStream; vid.style.transform = currentFacing === 'user' ? 'scaleX(-1)' : 'none';
      box.style.display = 'block'; document.getElementById('live-circle-time').textContent = '0:00';
      if (flipBtn) flipBtn.onclick = e => { e.stopPropagation(); currentFacing = currentFacing === 'user' ? 'environment' : 'user'; recCanceled = true; activeRecorder.stop(); setTimeout(() => startMediaRecord('video', showDialog, onSend), 150); };
    }
    clearInterval(recTimerInt);
    recTimerInt = setInterval(() => { recSec++; const txt = Math.floor(recSec / 60) + ':' + String(recSec % 60).padStart(2, '0'); lbl.textContent = txt; if (kind === 'video') document.getElementById('live-circle-time').textContent = txt; }, 1000);
    activeRecorder.start();
  } catch (e) { showDialog({ title: 'Нет доступа', text: 'Разрешите доступ к камере и микрофону.' }); }
}
export function finishMediaRecord(cancel = false) {
  recCanceled = cancel; clearInterval(recTimerInt);
  if (activeRecorder && activeRecorder.state !== 'inactive') activeRecorder.stop();
}
export function renderSharedMediaTabs(container, chat) {
  const msgs = (chat && chat.msgs) || [];
  const media = msgs.filter(m => m.img || m.video), files = msgs.filter(m => m.text && m.text.startsWith('Документ:')), voices = msgs.filter(m => m.audio);
  container.innerHTML = '<div class="tab-switch" style="margin-top:8px;"><button class="active" data-sm="m">Медиа (' + media.length + ')</button><button data-sm="f">Файлы (' + files.length + ')</button><button data-sm="v">Голосовые (' + voices.length + ')</button></div><div id="sm-content"></div>';
  const out = container.querySelector('#sm-content');
  const draw = tab => {
    container.querySelectorAll('[data-sm]').forEach(b => b.classList.toggle('active', b.dataset.sm === tab));
    if (tab === 'm') {
      out.innerHTML = media.length ? '<div class="shared-grid">' + media.map((m, i) => m.img ? '<div class="sg-item" data-mi="' + i + '"><img src="' + m.img + '"/></div>' : '<div class="sg-item" data-mi="' + i + '"><video muted playsinline src="' + m.video + '"></video><span class="sg-tag">' + (m.dur || '0:03') + '</span></div>').join('') + '</div>' : '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px;">Нет фото и кружков</div>';
      out.querySelectorAll('[data-mi]').forEach(el => el.onclick = () => { const m = media[el.dataset.mi]; openFullMedia(m.img ? 'img' : 'video', m.img || m.video); });
    } else if (tab === 'f') out.innerHTML = files.length ? '<div class="set-group">' + files.map(m => '<div class="set-row"><b>' + m.text.replace('Документ: ', '') + '</b><small>' + m.time + '</small></div>').join('') + '</div>' : '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px;">Нет файлов</div>';
    else out.innerHTML = voices.length ? '<div class="set-group">' + voices.map(m => '<div class="set-row"><b>Голосовое сообщение</b><small>' + (m.dur || '0:02') + ' • ' + m.time + '</small></div>').join('') + '</div>' : '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px;">Нет голосовых</div>';
  };
  container.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => draw(b.dataset.sm));
  draw('m');
}
