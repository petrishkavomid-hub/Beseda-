import { CREATOR_USER, ICONS, copyUsername, getBadgeHTML, renderAvaMedia, openSheet, showDialog } from './settings.js';
import { findUserCloud, formatPeerStatus } from './cloud.js';
import { openFullMedia, openMessageActions, renderSharedMediaTabs } from './media.js';
import { openChannelOrGroupProfile } from './channels.js';
const wallsMap = { none: '#000000', grad1: 'linear-gradient(160deg,#09090b,#1c1917)', grad2: 'linear-gradient(160deg,#090d16,#172554)', grad3: 'linear-gradient(160deg,#180909,#450a0a)' };
const PLAY_ICO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
const PAUSE_ICO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
export function applyChatWallpaper(me, area) {
  if (me.customWall) { area.style.background = 'url(\'' + me.customWall + '\') center/cover no-repeat'; return; }
  area.style.background = me.theme === 'light' ? '#f4f4f6' : (wallsMap[me.wall] || '#000000');
}
export function triggerMediaDownload(dataUrl, filename) {
  try {
    const a = document.createElement('a'); a.href = dataUrl; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 200);
    showDialog({ title: 'Сохранение', text: 'Файл «' + filename + '» сохранён в Загрузки.' });
  } catch (e) { openFullMedia(filename.endsWith('.webm') ? 'video' : 'img', dataUrl); }
}
function attachSwipeReply(bubble, m, onReply) {
  let sx = 0, dx = 0;
  bubble.addEventListener('touchstart', e => { sx = e.touches[0].clientX; dx = 0; bubble.style.transition = 'none'; }, { passive: true });
  bubble.addEventListener('touchmove', e => { dx = e.touches[0].clientX - sx; if (dx > 0 && dx < 85) bubble.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
  bubble.addEventListener('touchend', () => {
    bubble.style.transition = 'transform 0.18s ease'; bubble.style.transform = 'translateX(0)';
    if (dx > 48) onReply(m.sticker ? (m.sticker.icon + ' ' + m.sticker.text) : (m.text || 'Медиафайл'));
  });
}
export function renderChatMessages(c, me, onChanged, onReply) {
  const area = document.getElementById('msg-area'); area.innerHTML = '';
  const now = Date.now(); c.msgs = c.msgs.filter(m => !m.exp || m.exp > now);
  c.msgs.forEach(m => {
    const isChannel = c.isNews || c.type === 'channel', isMe = m.from === me.username && !isChannel;
    const b = document.createElement('div');
    b.className = 'msg-bubble' + (m.sticker ? ' msg-sticker' : '') + (m.video ? ' circle-msg' : '') + (isChannel ? ' news-post' : isMe ? ' me' : '');
    let media = '';
    if (m.sticker) media = '<div class="stk-ico ' + m.sticker.anim + '">' + m.sticker.icon + '</div><div class="stk-lbl">' + m.sticker.text + '</div>';
    else if (m.img) media = '<img class="msg-img" src="' + m.img + '"/><button class="dl-chip" data-dl="img">Скачать ↓</button>';
    else if (m.video) media = '<div class="video-circle-wrap"><video autoplay loop muted playsinline src="' + m.video + '"></video></div><button class="dl-chip" data-dl="vid">Скачать ↓</button>';
    else if (m.audio) { const bars = Array.from({ length: 16 }, (_, i) => '<span style="height:' + (6 + ((i * 7) % 14)) + 'px"></span>').join(''); media = '<div class="voice-player"><button class="vp-play">' + PLAY_ICO + '</button><div class="vp-wave">' + bars + '</div><span class="vp-time">' + (m.dur || '0:02') + '</span></div><button class="stt-btn">А→Я</button><div class="stt-txt" style="display:none;">' + (m.transcript || 'Голосовое сообщение') + '</div>'; }
    const counts = {}; Object.values(m.usersReact || {}).forEach(ic => counts[ic] = (counts[ic] || 0) + 1);
    const rList = Object.entries(counts).map(([k, v]) => '<span class="react-chip">' + k + ' ' + v + '</span>').join('');
    const ticks = isMe ? '<span class="' + (m.read ? 'ticks-read' : 'ticks-unread') + '">✓✓</span>' : '';
    b.innerHTML = (m.quote ? '<div class="msg-quote">' + m.quote + '</div>' : '') + media + '<div>' + (m.text || '') + '</div><div class="msg-reacts">' + rList + '</div><div class="msg-info">' + m.time + ' ' + ticks + '</div>';
    attachSwipeReply(b, m, onReply);
    b.querySelectorAll('.dl-chip').forEach(btn => btn.onclick = e => { e.stopPropagation(); triggerMediaDownload(btn.dataset.dl === 'vid' ? m.video : m.img, btn.dataset.dl === 'vid' ? 'beseda_circle.webm' : 'beseda_photo.jpg'); });
    if (m.img) b.querySelector('.msg-img').onclick = e => { e.stopPropagation(); openFullMedia('img', m.img); };
    if (m.video) b.querySelector('.video-circle-wrap').onclick = e => { e.stopPropagation(); openFullMedia('video', m.video); };
    if (m.audio) { const au = new Audio(m.audio), btn = b.querySelector('.vp-play'), wv = b.querySelector('.vp-wave'), sttB = b.querySelector('.stt-btn'), sttT = b.querySelector('.stt-txt'); btn.onclick = e => { e.stopPropagation(); if (au.paused) { au.play(); btn.innerHTML = PAUSE_ICO; wv.classList.add('playing'); } else { au.pause(); btn.innerHTML = PLAY_ICO; wv.classList.remove('playing'); } }; au.onended = () => { btn.innerHTML = PLAY_ICO; wv.classList.remove('playing'); }; sttB.onclick = e => { e.stopPropagation(); sttT.style.display = sttT.style.display === 'none' ? 'block' : 'none'; }; }
    b.onclick = e => { e.stopPropagation(); openMessageActions(m, me, c, openSheet, showDialog, onChanged, onReply); };
    area.appendChild(b);
  });
  area.scrollTop = area.scrollHeight;
}
export async function openPeerOrChannelInfo(c, me, db, saveDB, onRefreshChat, onDeleteChat) {
  if (c.isNews || c.type === 'channel' || c.type === 'group') { openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat); return; }
  const body = document.getElementById('peer-profile-body');
  let title = c.title, uname = c.username || 'beseda', bio = c.bio || 'Описание не указано', ava = c.isFav ? '★' : (title || 'B')[0], badge = '', cov = '', isPriv = false, stTxt = '';
  if (c.members) {
    const peerUn = c.members.find(u => u !== me.username);
    const peer = await findUserCloud(peerUn, db, saveDB) || db.users[peerUn];
    if (peer) { title = peer.name; uname = peer.username; bio = (peer.bio && peer.bio !== 'Error') ? peer.bio : 'Пользователь Beseda'; ava = renderAvaMedia(peer); badge = getBadgeHTML(peer); cov = peer.cover || ''; isPriv = Boolean(peer.priv); stTxt = formatPeerStatus(peer); }
  }
  const covStyle = cov ? 'background-image:url(\'' + cov + '\')' : 'background:linear-gradient(135deg,#050507,#27272a)';
  const privHTML = '<div class="set-group"><div class="priv-box">' + ICONS.lock + '<b>Закрытый профиль</b><span>Пользователь скрыл личную информацию и статус активности</span></div></div>';
  const openHTML = '<div class="set-group"><div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>О себе</small><span>' + bio + '</span></div><div class="set-row" id="peer-copy-row" style="cursor:pointer;"><div class="set-row-left"><div class="set-row-text"><small>Username</small><b>@' + uname + '</b></div></div><small>Копировать</small></div></div>';
  body.innerHTML = '<div class="profile-hero-covered"><div class="cover-banner" style="' + covStyle + '"></div><div class="peer-hero-ava">' + (isPriv ? '🔒' : ava) + '</div><div style="font-size:19px;font-weight:800;">' + title + badge + '</div><div style="font-size:12px;color:var(--muted);margin-top:4px;">@' + uname + '<button class="copy-pill" id="peer-copy-top">Копировать</button>' + (isPriv ? '' : ' • ' + stTxt) + '</div></div>' + (isPriv ? privHTML : openHTML) + '<div id="peer-shared-box"></div>';
  renderSharedMediaTabs(document.getElementById('peer-shared-box'), c);
  document.getElementById('peer-copy-top').onclick = () => copyUsername(uname);
  if (document.getElementById('peer-copy-row')) document.getElementById('peer-copy-row').onclick = () => copyUsername(uname);
  document.getElementById('peer-screen').classList.add('open');
}
