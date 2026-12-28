import { CREATOR_USER, ICONS, t, copyUsername, getBadgeHTML, renderAvaMedia, pickAvatarMedia, renderProfileTab, renderSettingsTab, openAdminPanel, openSheet, showDialog } from './settings.js';
import { checkAppUpdate, downloadAndInstallApk, syncProfileCloud, findUserCloud, formatPeerStatus, pushCloudPacket, pollCloudInbox, initNativeNotifyChannel } from './cloud.js';
import { openFullMedia, openMessageActions, startMediaRecord, finishMediaRecord, renderSharedMediaTabs } from './media.js';
import { openCreateMenu, openChannelOrGroupProfile } from './channels.js';
import { renderStickerPicker } from './stickers.js';
import { playTone } from './sound.js';
import { syncHolidaySnow } from './snow.js';
const APP_VER = '1.1.0', DEV_PASS = 'beseda777';
const SVG = {
  burger: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>',
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  dots: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  clip: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>',
  mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0014 0M12 19v3"/></svg>',
  cam: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
  play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>',
  pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  chats: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>'
};
document.getElementById('btn-burger').innerHTML = SVG.burger;
['btn-chat-back', 'btn-peer-back'].forEach(id => document.getElementById(id).innerHTML = SVG.back);
document.getElementById('btn-chat-menu').innerHTML = SVG.dots;
document.getElementById('btn-search-toggle').innerHTML = SVG.search;
document.getElementById('btn-attach').innerHTML = SVG.clip;
document.getElementById('btn-mic').innerHTML = SVG.mic;
document.getElementById('btn-circle').innerHTML = SVG.cam;
let db = JSON.parse(localStorage.getItem('beseda_db') || '{"users":{},"chats":{},"logs":[],"reports":[],"tickets":[],"blocked":[]}');
if (!db.tickets) db.tickets = []; if (!db.blocked) db.blocked = [];
let savedAccounts = JSON.parse(localStorage.getItem('beseda_accs') || '[]');
let me = null, activeChatId = null, authMode = 'login', replyTo = null, draftImg = null, activeNav = 'chats', activeFolder = 'all', drawerAccOpen = false, typingMap = {}, lastTypingSent = 0;
const nowTime = () => new Date().toTimeString().slice(0, 5);
if (!db.chats['news']) db.chats['news'] = { id: 'news', title: 'Beseda News', bio: 'Официальный канал новостей, обновлений и правил мессенджера Beseda.', username: 'beseda_news', isNews: true, type: 'channel', msgs: [{ id: 1, from: CREATOR_USER, text: 'Добро пожаловать в Beseda! Официальный канал новостей и обновлений.', time: nowTime(), usersReact: {} }] };
function saveDB() { localStorage.setItem('beseda_db', JSON.stringify(db)); syncProfileCloud(me); }
setInterval(() => {
  pollCloudInbox(me, db, activeChatId, () => { localStorage.setItem('beseda_db', JSON.stringify(db)); renderChatList(); if (activeChatId) renderMessages(); }, (fromUn, cid) => {
    typingMap[cid] = Date.now() + 4000;
    renderChatList();
    if (activeChatId === cid) document.getElementById('peer-status').textContent = 'печатает...';
  });
}, 2000);
setInterval(() => { syncProfileCloud(me); syncHolidaySnow(); }, 10000);
async function boot() {
  const fill = document.getElementById('loader-fill'), st = document.getElementById('splash-status');
  fill.style.width = '55%';
  const upd = await checkAppUpdate(APP_VER);
  fill.style.width = '100%';
  if (upd) {
    st.textContent = 'Доступна версия v' + upd.version;
    document.getElementById('upd-ver').textContent = 'v' + upd.version; document.getElementById('upd-notes').textContent = upd.notes || '';
    document.getElementById('upd-card').style.display = 'block';
    document.getElementById('btn-upd-now').onclick = async () => {
      document.getElementById('upd-btns').style.display = 'none';
      document.getElementById('upd-prog-box').style.display = 'block';
      try {
        await downloadAndInstallApk(pct => { document.getElementById('upd-pct').textContent = pct + '%'; document.getElementById('upd-fill').style.width = pct + '%'; });
      } catch (e) { document.getElementById('upd-btns').style.display = 'flex'; }
    };
    document.getElementById('btn-upd-skip').onclick = () => { document.getElementById('upd-card').style.display = 'none'; checkSession(); };
    return;
  }
  st.textContent = 'Подключено • v' + APP_VER;
  setTimeout(checkSession, 200);
}
function checkSession() {
  syncHolidaySnow();
  const saved = localStorage.getItem('beseda_session');
  if (saved && db.users[saved]) {
    me = db.users[saved];
    if (me.banned) return showDialog({ title: 'Доступ ограничен', text: 'Ваш аккаунт заблокирован модерацией.' });
    if (me.pin) return showPinLock();
    openMain();
  } else document.getElementById('auth-card').style.display = 'block';
}
function showPinLock() {
  document.getElementById('splash').style.display = 'none';
  const lock = document.getElementById('pin-lock'), pad = document.getElementById('pin-pad'), dots = document.querySelectorAll('#pin-dots span');
  lock.style.display = 'flex'; let code = ''; pad.innerHTML = '';
  ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k => {
    const b = document.createElement('button'); b.textContent = k; if (!k) b.style.visibility = 'hidden';
    b.onclick = () => {
      if (k === '⌫') code = code.slice(0, -1); else if (code.length < 4) code += k;
      dots.forEach((d, i) => d.classList.toggle('filled', i < code.length));
      if (code.length === 4) { if (code === me.pin) { lock.style.display = 'none'; openMain(); } else { code = ''; dots.forEach(d => d.classList.remove('filled')); } }
    };
    pad.appendChild(b);
  });
}
boot();
document.getElementById('t-login').onclick = e => { authMode = 'login'; e.target.classList.add('active'); document.getElementById('t-reg').classList.remove('active'); document.getElementById('in-name').style.display = 'none'; document.getElementById('in-user').placeholder = 'Ваш @юзернейм'; };
document.getElementById('t-reg').onclick = e => { authMode = 'reg'; e.target.classList.add('active'); document.getElementById('t-login').classList.remove('active'); document.getElementById('in-name').style.display = 'block'; document.getElementById('in-user').placeholder = 'Придумайте @юзернейм'; };
document.getElementById('btn-auth').onclick = async () => {
  const uname = document.getElementById('in-user').value.trim().toLowerCase().replace(/^@+/, '');
  const pass = document.getElementById('in-pass').value.trim(), err = document.getElementById('auth-err');
  if (uname.length < 3 || pass.length < 3) { err.textContent = 'Минимум 3 символа'; return; }
  if (uname === CREATOR_USER && pass !== DEV_PASS) { err.textContent = 'Неверный пароль Создателя'; return; }
  const existing = db.users[uname] || await findUserCloud(uname, db, saveDB);
  if (authMode === 'reg') {
    if (existing) { err.textContent = 'Этот @юзернейм уже занят'; return; }
    const isDev = uname === CREATOR_USER, dispName = document.getElementById('in-name').value.trim() || (isDev ? 'Derek Stealth' : uname);
    me = { username: uname, name: dispName, pass, role: isDev ? 'creator' : 'user', theme: 'dark', accent: isDev ? 'red' : 'white', wall: 'none', bio: '', pin: '', priv: false, banned: false, unlockedColors: isDev ? ['red','green','gold'] : [] };
    db.users[uname] = me; db.chats['fav_' + uname] = { id: 'fav_' + uname, title: 'Избранное', bio: 'Личные заметки и файлы', isFav: true, msgs: [] };
    saveDB();
  } else {
    if (uname === CREATOR_USER && !existing) {
      me = { username: CREATOR_USER, name: 'Derek Stealth', pass: DEV_PASS, role: 'creator', theme: 'dark', accent: 'red', wall: 'none', bio: '', pin: '', priv: false, banned: false, unlockedColors: ['red','green','gold'] };
      db.users[uname] = me; db.chats['fav_' + uname] = { id: 'fav_' + uname, title: 'Избранное', bio: 'Личные заметки и файлы', isFav: true, msgs: [] }; saveDB();
    } else if (!existing || (existing.pass && existing.pass !== pass)) { err.textContent = 'Неверный @юзернейм или пароль'; return; }
    else { me = existing; if (me.banned) { err.textContent = 'Аккаунт заблокирован модерацией'; return; } }
  }
  if (!savedAccounts.includes(uname)) { savedAccounts.push(uname); localStorage.setItem('beseda_accs', JSON.stringify(savedAccounts)); }
  localStorage.setItem('beseda_session', uname); openMain();
};
function applyAppearance() { document.body.className = (me.theme === 'light' ? 'theme-light' : 'theme-dark') + ' accent-' + (me.accent || 'white'); }
async function openMain() {
  applyAppearance(); document.getElementById('splash').style.display = 'none'; document.getElementById('main-screen').style.display = 'flex';
  await initNativeNotifyChannel();
  renderFolders(); renderBottomNav(); switchNav('chats'); syncProfileCloud(me); syncHolidaySnow();
}

function openDrawer() {
  const dr = document.getElementById('side-drawer'), isCreator = me.username === CREATOR_USER || me.role === 'creator', isModer = me.role === 'moder';
  const admCnt = ((db.tickets || []).filter(t => !t.closed).length) + ((db.reports || []).length);
  const admBadge = admCnt > 0 ? '<span class="count-pill">' + admCnt + '</span>' : '';
  const covBg = me.cover ? 'background-image:url(\'' + me.cover + '\')' : 'background:linear-gradient(135deg,#050507,#27090c)';
  const accsHTML = savedAccounts.map(un => { const u = db.users[un]; return u ? '<div class="drawer-item" style="padding:8px 10px;" data-sw="' + un + '"><div class="ava-circle" style="width:32px;height:32px;font-size:13px;">' + renderAvaMedia(u) + '</div><span style="flex:1;">' + u.name + (un === me.username ? ' ✓' : '') + '</span></div>' : ''; }).join('');
  dr.innerHTML = '<div class="drawer-top" style="' + covBg + '"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><div class="ava-circle" id="dr-ava-tap" style="width:58px;height:58px;font-size:22px;cursor:pointer;">' + renderAvaMedia(me) + '</div><button id="dr-acc-toggle" class="icon-circle">' + (drawerAccOpen ? '▲' : '▼') + '</button></div><div style="font-size:16px;font-weight:800;cursor:pointer;" id="dr-name-tap">' + me.name + getBadgeHTML(me) + '</div><div style="font-size:12px;color:#d4d4d8;margin-top:4px;">@' + me.username + '<button class="copy-pill" id="dr-copy-un">Копировать</button></div></div>' + (drawerAccOpen ? '<div class="drawer-acc-list">' + accsHTML + '<div class="drawer-item" id="dr-add-acc" style="padding:10px;color:var(--accent);">+ Создать аккаунт</div></div>' : '') + ((isCreator || isModer) ? '<div class="drawer-item" id="dr-admin">' + ICONS.shield + '<span>' + (isCreator ? 'Панель Создателя' : 'Панель модерации') + '</span>' + admBadge + '</div>' : '') + '<div class="drawer-item" id="dr-prof">' + ICONS.user + '<span>' + t('profile') + '</span></div><div class="drawer-item" id="dr-fav">' + ICONS.edit + '<span>' + t('fav') + '</span></div><div class="drawer-item" id="dr-set">' + ICONS.slid + '<span>' + t('settings') + '</span></div><div class="drawer-item" id="dr-sup">' + ICONS.help + '<span>' + t('ask') + '</span></div>';
  document.getElementById('dr-copy-un').onclick = e => { e.stopPropagation(); copyUsername(me.username); };
  document.getElementById('dr-ava-tap').onclick = () => pickAvatarMedia(me, () => { saveDB(); openDrawer(); renderChatList(); });
  document.getElementById('dr-name-tap').onclick = async () => { const n = await showDialog({ title: t('accName'), input: true, defVal: me.name, confirmText: 'OK', cancelText: '✕' }); if (n && n.length >= 2) { me.name = n; saveDB(); openDrawer(); renderChatList(); } };
  document.getElementById('dr-acc-toggle').onclick = () => { drawerAccOpen = !drawerAccOpen; openDrawer(); };
  document.querySelectorAll('[data-sw]').forEach(el => el.onclick = () => { localStorage.setItem('beseda_session', el.dataset.sw); me = db.users[el.dataset.sw]; closeDrawer(); openMain(); });
  if (document.getElementById('dr-add-acc')) document.getElementById('dr-add-acc').onclick = () => { closeDrawer(); document.getElementById('main-screen').style.display = 'none'; document.getElementById('splash').style.display = 'flex'; document.getElementById('auth-card').style.display = 'block'; };
  if (document.getElementById('dr-admin')) document.getElementById('dr-admin').onclick = () => { closeDrawer(); openAdminPanel(me, db, saveDB, nowTime, sendTicketReply); };
  document.getElementById('dr-prof').onclick = () => { closeDrawer(); switchNav('profile'); };
  document.getElementById('dr-fav').onclick = () => { closeDrawer(); openChat('fav_' + me.username); };
  document.getElementById('dr-set').onclick = () => { closeDrawer(); switchNav('settings'); };
  document.getElementById('dr-sup').onclick = () => { closeDrawer(); openSupportChat(); };
  document.getElementById('drawer-mask').style.display = 'block'; requestAnimationFrame(() => dr.classList.add('open'));
}
function closeDrawer() { document.getElementById('side-drawer').classList.remove('open'); document.getElementById('drawer-mask').style.display = 'none'; }
document.getElementById('btn-burger').onclick = openDrawer; document.getElementById('drawer-mask').onclick = closeDrawer;
function renderFolders() {
  const fb = document.getElementById('folder-bar'), folders = [{ id: 'all', t: t('allChats') }, { id: 'dm', t: t('dm') }, { id: 'group', t: t('grp') }];
  fb.innerHTML = folders.map(f => '<button class="folder-pill ' + (activeFolder === f.id ? 'active' : '') + '" data-f="' + f.id + '">' + f.t + '</button>').join('');
  fb.querySelectorAll('.folder-pill').forEach(b => b.onclick = () => { activeFolder = b.dataset.f; renderFolders(); renderChatList(); });
}
function renderBottomNav() {
  const nav = document.getElementById('bottom-nav'), tabs = [{ id: 'chats', ic: SVG.chats, t: t('chats') }, { id: 'contacts', ic: ICONS.user, t: t('contacts') }, { id: 'settings', ic: ICONS.slid, t: t('settings') }, { id: 'profile', ic: ICONS.edit, t: t('profile') }];
  nav.innerHTML = tabs.map(x => '<button class="nav-btn ' + (activeNav === x.id ? 'active' : '') + '" data-nav="' + x.id + '">' + x.ic + '<span>' + x.t + '</span></button>').join('');
  nav.querySelectorAll('.nav-btn').forEach(b => b.onclick = () => switchNav(b.dataset.nav));
}
function switchNav(tab) {
  activeNav = tab; renderBottomNav();
  document.getElementById('folder-bar').style.display = tab === 'chats' ? 'flex' : 'none';
  document.getElementById('fab-create').style.display = tab === 'chats' ? 'flex' : 'none';
  document.getElementById('btn-search-toggle').style.display = (tab === 'chats' || tab === 'contacts') ? 'inline-flex' : 'none';
  document.getElementById('search-bar').style.display = 'none';
  document.getElementById('search-input').placeholder = t('searchPh');
  document.getElementById('in-msg').placeholder = t('msg');
  const body = document.getElementById('main-tab-body'), title = document.getElementById('main-hdr-title');
  if (tab === 'chats') { title.textContent = 'Beseda'; renderChatList(); }
  else if (tab === 'contacts') {
    title.textContent = t('contacts');
    const peers = Object.values(db.users).filter(u => u.username !== me.username);
    body.innerHTML = peers.map(u => '<div class="chat-row" data-un="' + u.username + '"><div class="ava-circle">' + renderAvaMedia(u) + '</div><div class="chat-meta"><div class="chat-title">' + u.name + getBadgeHTML(u) + '</div><div class="chat-preview">' + formatPeerStatus(u) + '</div></div></div>').join('') || '<div style="padding:20px;color:var(--muted);text-align:center;">' + t('searchPh') + '</div>';
    body.querySelectorAll('[data-un]').forEach(r => r.onclick = () => startDirectChat(r.dataset.un));
  } else if (tab === 'settings') { title.textContent = t('settings'); renderSettingsTab(body, me, db, () => { saveDB(); applyAppearance(); }, () => openAdminPanel(me, db, saveDB, nowTime, sendTicketReply), openSupportChat, () => { renderFolders(); renderBottomNav(); switchNav('settings'); }); }
  else if (tab === 'profile') { title.textContent = t('profile'); renderProfileTab(body, me, () => { saveDB(); applyAppearance(); }, () => switchNav('settings')); }
}
const wallsMap = { none: '#000000', grad1: 'linear-gradient(160deg,#09090b,#1c1917)', grad2: 'linear-gradient(160deg,#090d16,#172554)', grad3: 'linear-gradient(160deg,#180909,#450a0a)' };
function renderChatList() {
  if (activeNav !== 'chats') return;
  const list = document.getElementById('main-tab-body'); list.innerHTML = '';
  const dynChats = Object.values(db.chats).filter(c => c && !c.isNews && !c.isFav && !String(c.id).startsWith('tic_') && c.members && c.members.includes(me.username));
  dynChats.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.lastTs || 0) - (a.lastTs || 0));
  let items = [db.chats['news'], db.chats['fav_' + me.username], ...dynChats];
  if (activeFolder === 'dm') items = items.filter(c => c && c.members && c.members.length === 2 && !c.type);
  if (activeFolder === 'group') items = items.filter(c => c && (c.isNews || c.type === 'group' || c.type === 'channel'));
  items.forEach((c, idx) => {
    if (!c) return;
    const last = c.msgs[c.msgs.length - 1];
    let title = c.isFav ? t('fav') : c.title, badge = '', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : renderAvaMedia(c, (title || 'B')[0]);
    if (c.isNews || c.type === 'channel') badge = '<span class="moder-badge">✓</span>';
    if (c.members && !c.type) { const peer = db.users[c.members.find(u => u !== me.username)]; if (peer) { title = peer.name; badge = getBadgeHTML(peer); ava = renderAvaMedia(peer); } }
    const pinMark = c.pinned ? '📌 ' : '';
    const unreadPill = (c.unread || 0) > 0 ? '<span class="count-pill">' + c.unread + '</span>' : '';
    const isTyping = typingMap[c.id] && Date.now() < typingMap[c.id];
    const prevTxt = isTyping ? '<span class="online-dot">печатает...</span>' : (last ? (last.sticker ? last.sticker.icon + ' ' + last.sticker.text : (last.text || 'Медиафайл')) : 'Нет сообщений');
    const row = document.createElement('div'); row.className = 'chat-row'; row.style.animationDelay = (idx * 0.03) + 's';
    row.innerHTML = '<div class="ava-circle">' + ava + '</div><div class="chat-meta"><div class="chat-top-row"><span class="chat-title">' + pinMark + title + badge + '</span><span class="chat-time">' + (last ? last.time : '') + '</span></div><div class="chat-bot-row"><span class="chat-preview">' + prevTxt + '</span>' + unreadPill + '</div></div>';
    row.onclick = () => openChat(c.id); list.appendChild(row);
  });
}
document.getElementById('fab-create').onclick = () => openCreateMenu(me, db, saveDB, renderChatList, openChat);
function startDirectChat(peerUn) {
  const cid = [me.username, peerUn].sort().join('_');
  if (!db.chats[cid]) db.chats[cid] = { id: cid, members: [me.username, peerUn], msgs: [], lastTs: Date.now(), unread: 0 };
  saveDB(); openChat(cid);
}
document.getElementById('btn-search-toggle').onclick = () => { const sb = document.getElementById('search-bar'); sb.style.display = sb.style.display === 'none' ? 'block' : 'none'; };
document.getElementById('search-input').oninput = async e => {
  const q = e.target.value.trim().toLowerCase().replace(/^@+/, ''), res = document.getElementById('search-result'); res.innerHTML = '';
  if (q.length < 2) return;
  res.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:4px;">Поиск @' + q + '...</div>';
  const found = await findUserCloud(q, db, saveDB);
  if (!found || found.username === me.username) { res.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:4px;">Пользователь @' + q + ' не найден</div>'; return; }
  res.innerHTML = ''; const row = document.createElement('div'); row.className = 'chat-row';
  row.innerHTML = '<div class="ava-circle">' + renderAvaMedia(found) + '</div><div class="chat-meta"><div class="chat-title">' + found.name + getBadgeHTML(found) + '</div><div class="chat-preview">' + formatPeerStatus(found) + '</div></div>';
  row.onclick = () => { document.getElementById('search-bar').style.display = 'none'; startDirectChat(found.username); }; res.appendChild(row);
};
function applyChatWallpaper(area) {
  if (me.customWall) { area.style.background = 'url(\'' + me.customWall + '\') center/cover no-repeat'; return; }
  area.style.background = me.theme === 'light' ? '#f4f4f6' : (wallsMap[me.wall] || '#000000');
}
function triggerMediaDownload(dataUrl, filename) {
  try {
    const a = document.createElement('a'); a.href = dataUrl; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 200);
    showDialog({ title: 'Сохранение', text: 'Файл «' + filename + '» сохранён в Загрузки.' });
  } catch (e) { openFullMedia(filename.endsWith('.webm') ? 'video' : 'img', dataUrl); }
}
function openChat(cid) {
  activeChatId = cid; const c = db.chats[cid], area = document.getElementById('msg-area');
  c.unread = 0; applyChatWallpaper(area);
  let title = c.isFav ? t('fav') : c.title, badge = '', sub = t('online'), ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : renderAvaMedia(c, (title || 'B')[0]), peerUn = null;
  if (c.isNews || c.type === 'channel') { badge = '<span class="moder-badge">✓</span>'; sub = c.isNews ? 'официальный канал' : 'канал'; }
  else if (c.type === 'group') sub = (c.members || []).length + ' участников';
  else if (c.isFav) sub = 'личные заметки';
  else if (c.members) {
    peerUn = c.members.find(u => u !== me.username);
    const peer = db.users[peerUn];
    if (peer) { title = peer.name; badge = getBadgeHTML(peer); sub = formatPeerStatus(peer, typingMap[cid]); ava = renderAvaMedia(peer); }
    if (peerUn) {
      pushCloudPacket(peerUn, { type: 'read', cid });
      findUserCloud(peerUn, db, saveDB).then(fresh => { if (fresh && activeChatId === cid) { document.getElementById('peer-name').textContent = fresh.name; document.getElementById('peer-status').textContent = formatPeerStatus(fresh, typingMap[cid]); } });
    }
  }
  document.getElementById('peer-name').textContent = title; document.getElementById('peer-badge').innerHTML = badge;
  document.getElementById('peer-status').textContent = sub; document.getElementById('peer-ava').innerHTML = ava;
  document.getElementById('m-pin').textContent = c.pinned ? 'Открепить чат' : 'Закрепить чат';
  document.getElementById('m-pin').style.display = (c.isNews || c.isFav) ? 'none' : 'block';
  const isBlocked = peerUn && (db.blocked || []).includes(peerUn);
  document.getElementById('m-block').style.display = peerUn ? 'block' : 'none';
  document.getElementById('m-block').textContent = isBlocked ? 'Разблокировать' : 'Заблокировать';
  const canPost = c.isNews ? (me.username === CREATOR_USER || me.role === 'moder') : (c.type === 'channel' ? c.owner === me.username : !isBlocked);
  document.getElementById('blocked-bar').style.display = isBlocked ? 'flex' : 'none';
  document.getElementById('chat-footer').style.display = canPost ? 'flex' : 'none';
  saveDB(); renderChatList(); renderMessages(); document.getElementById('chat-screen').classList.add('open');
}
function attachSwipeReply(bubble, m) {
  let sx = 0, dx = 0;
  bubble.addEventListener('touchstart', e => { sx = e.touches[0].clientX; dx = 0; bubble.style.transition = 'none'; }, { passive: true });
  bubble.addEventListener('touchmove', e => { dx = e.touches[0].clientX - sx; if (dx > 0 && dx < 85) bubble.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
  bubble.addEventListener('touchend', () => {
    bubble.style.transition = 'transform 0.18s ease'; bubble.style.transform = 'translateX(0)';
    if (dx > 48) { replyTo = m.sticker ? (m.sticker.icon + ' ' + m.sticker.text) : (m.text || 'Медиафайл'); document.getElementById('reply-txt').textContent = 'Ответ: ' + replyTo; document.getElementById('reply-preview').style.display = 'flex'; inMsg.focus(); }
  });
}
function renderMessages() {
  const c = db.chats[activeChatId], area = document.getElementById('msg-area'); area.innerHTML = '';
  const now = Date.now(); c.msgs = c.msgs.filter(m => !m.exp || m.exp > now);
  c.msgs.forEach(m => {
    const isChannel = c.isNews || c.type === 'channel', isMe = m.from === me.username && !isChannel;
    const b = document.createElement('div');
    b.className = 'msg-bubble' + (m.sticker ? ' msg-sticker' : '') + (m.video ? ' circle-msg' : '') + (isChannel ? ' news-post' : isMe ? ' me' : '');
    let media = '';
    if (m.sticker) media = '<div class="stk-ico ' + m.sticker.anim + '">' + m.sticker.icon + '</div><div class="stk-lbl">' + m.sticker.text + '</div>';
    else if (m.img) media = '<img class="msg-img" src="' + m.img + '"/><button class="dl-chip" data-dl="img">Скачать ↓</button>';
    else if (m.video) media = '<div class="video-circle-wrap"><video autoplay loop muted playsinline src="' + m.video + '"></video></div><button class="dl-chip" data-dl="vid">Скачать ↓</button>';
    else if (m.audio) { const bars = Array.from({ length: 16 }, (_, i) => '<span style="height:' + (6 + ((i * 7) % 14)) + 'px"></span>').join(''); media = '<div class="voice-player"><button class="vp-play">' + SVG.play + '</button><div class="vp-wave">' + bars + '</div><span class="vp-time">' + (m.dur || '0:02') + '</span></div><button class="stt-btn">А→Я</button><div class="stt-txt" style="display:none;">' + (m.transcript || 'Голосовое сообщение') + '</div>'; }
    const counts = {}; Object.values(m.usersReact || {}).forEach(ic => counts[ic] = (counts[ic] || 0) + 1);
    const rList = Object.entries(counts).map(([k, v]) => '<span class="react-chip">' + k + ' ' + v + '</span>').join('');
    const ticks = isMe ? '<span class="' + (m.read ? 'ticks-read' : 'ticks-unread') + '">✓✓</span>' : '';
    b.innerHTML = (m.quote ? '<div class="msg-quote">' + m.quote + '</div>' : '') + media + '<div>' + (m.text || '') + '</div><div class="msg-reacts">' + rList + '</div><div class="msg-info">' + m.time + ' ' + ticks + '</div>';
    attachSwipeReply(b, m);
    b.querySelectorAll('.dl-chip').forEach(btn => btn.onclick = e => { e.stopPropagation(); triggerMediaDownload(btn.dataset.dl === 'vid' ? m.video : m.img, btn.dataset.dl === 'vid' ? 'beseda_circle.webm' : 'beseda_photo.jpg'); });
    if (m.img) b.querySelector('.msg-img').onclick = e => { e.stopPropagation(); openFullMedia('img', m.img); };
    if (m.video) b.querySelector('.video-circle-wrap').onclick = e => { e.stopPropagation(); openFullMedia('video', m.video); };
    if (m.audio) { const au = new Audio(m.audio), btn = b.querySelector('.vp-play'), wv = b.querySelector('.vp-wave'), sttB = b.querySelector('.stt-btn'), sttT = b.querySelector('.stt-txt'); btn.onclick = e => { e.stopPropagation(); if (au.paused) { au.play(); btn.innerHTML = SVG.pause; wv.classList.add('playing'); } else { au.pause(); btn.innerHTML = SVG.play; wv.classList.remove('playing'); } }; au.onended = () => { btn.innerHTML = SVG.play; wv.classList.remove('playing'); }; sttB.onclick = e => { e.stopPropagation(); sttT.style.display = sttT.style.display === 'none' ? 'block' : 'none'; }; }
    b.onclick = e => { e.stopPropagation(); openMessageActions(m, me, c, openSheet, showDialog, () => { saveDB(); renderMessages(); renderChatList(); }, q => { replyTo = q; document.getElementById('reply-txt').textContent = 'Ответ: ' + q; document.getElementById('reply-preview').style.display = 'flex'; inMsg.focus(); }); };
    area.appendChild(b);
  });
  area.scrollTop = area.scrollHeight;
}
function sendMessage(payload) {
  const c = db.chats[activeChatId]; if (!c) return;
  const msgObj = { id: Date.now(), from: me.username, time: nowTime(), exp: c.ttl ? Date.now() + c.ttl * 1000 : null, quote: replyTo, usersReact: {}, read: false, ...payload };
  c.msgs.push(msgObj); c.lastTs = Date.now(); playTone('send');
  if (c.members) c.members.filter(u => u !== me.username).forEach(u => pushCloudPacket(u, { from: me.username, senderName: me.name, cid: c.type ? c.id : [me.username, u].sort().join('_'), chatTitle: c.title || me.name, chatType: c.type || 'dm', members: c.members, msg: msgObj }));
  if (c.isSupport && payload.text) { db.tickets.push({ id: Date.now(), from: me.username, chatId: c.id, text: payload.text, time: nowTime(), closed: false }); pushCloudPacket(CREATOR_USER, { from: me.username, senderName: me.name, cid: 'tic_' + me.username, chatTitle: 'Тикет @' + me.username, chatType: 'dm', members: [CREATOR_USER, me.username], msg: msgObj }); }
  replyTo = null; document.getElementById('reply-preview').style.display = 'none'; saveDB(); renderMessages(); renderChatList();
}
function sendTicketReply(ticket, ansText) { const msg = { id: Date.now(), from: CREATOR_USER, time: nowTime(), usersReact: {}, text: 'Ответ поддержки: ' + ansText }; if (db.chats[ticket.chatId]) db.chats[ticket.chatId].msgs.push(msg); pushCloudPacket(ticket.from, { from: CREATOR_USER, senderName: 'Поддержка Beseda', cid: ticket.chatId, chatTitle: 'Поддержка Beseda', msg }); saveDB(); if (activeChatId === ticket.chatId) renderMessages(); }
document.getElementById('reply-cancel').onclick = () => { replyTo = null; document.getElementById('reply-preview').style.display = 'none'; };
const inMsg = document.getElementById('in-msg'), btnSend = document.getElementById('btn-send'), btnMic = document.getElementById('btn-mic'), btnCir = document.getElementById('btn-circle');
function updateInputButtons() { const has = Boolean(inMsg.value.trim() || draftImg); btnSend.style.display = has ? 'inline-flex' : 'none'; btnMic.style.display = has ? 'none' : 'inline-flex'; btnCir.style.display = has ? 'none' : 'inline-flex'; }
inMsg.oninput = () => {
  updateInputButtons();
  const c = db.chats[activeChatId];
  if (c && c.members && Date.now() - lastTypingSent > 2500) {
    lastTypingSent = Date.now();
    c.members.filter(u => u !== me.username).forEach(u => pushCloudPacket(u, { type: 'typing', from: me.username, cid: c.type ? c.id : [me.username, u].sort().join('_') }));
  }
};
function closeChatPopups() { document.getElementById('sticker-panel').style.display = 'none'; document.getElementById('chat-menu-drop').style.display = 'none'; document.getElementById('attach-menu').style.display = 'none'; }
document.getElementById('msg-area').onclick = closeChatPopups;
btnSend.onpointerdown = e => e.preventDefault();
btnSend.onclick = () => { const txt = inMsg.value.trim(); if (!txt && !draftImg) return; const imgToSend = draftImg; draftImg = null; document.getElementById('draft-media-bar').style.display = 'none'; inMsg.value = ''; updateInputButtons(); closeChatPopups(); sendMessage(imgToSend ? { img: imgToSend, text: txt } : { text: txt }); inMsg.focus(); };
document.getElementById('draft-img-cancel').onclick = () => { draftImg = null; document.getElementById('draft-media-bar').style.display = 'none'; updateInputButtons(); };
document.getElementById('btn-sticker').onclick = e => { e.stopPropagation(); document.getElementById('chat-menu-drop').style.display = 'none'; document.getElementById('attach-menu').style.display = 'none'; const sp = document.getElementById('sticker-panel'); if (sp.style.display === 'none') { renderStickerPicker(sp, st => { sp.style.display = 'none'; sendMessage({ sticker: st, text: '' }); }, em => { inMsg.value += em; updateInputButtons(); inMsg.focus(); }); sp.style.display = 'block'; } else sp.style.display = 'none'; };
document.getElementById('btn-attach').onclick = e => { e.stopPropagation(); document.getElementById('sticker-panel').style.display = 'none'; document.getElementById('chat-menu-drop').style.display = 'none'; const m = document.getElementById('attach-menu'); m.style.display = m.style.display === 'none' ? 'flex' : 'none'; };
['in-gallery', 'in-file'].forEach(id => { const el = document.getElementById(id); if (el) el.onchange = e => { document.getElementById('attach-menu').style.display = 'none'; const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { if (f.type.startsWith('image/')) { draftImg = r.result; document.getElementById('draft-img-prev').src = draftImg; document.getElementById('draft-media-bar').style.display = 'flex'; updateInputButtons(); } else sendMessage({ text: 'Документ: ' + f.name }); e.target.value = ''; }; r.readAsDataURL(f); }; });
document.getElementById('in-chat-wall').onchange = e => { closeChatPopups(); const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { me.customWall = r.result; saveDB(); applyChatWallpaper(document.getElementById('msg-area')); e.target.value = ''; }; r.readAsDataURL(f); };
btnMic.onclick = () => startMediaRecord('audio', showDialog, sendMessage);
btnCir.onclick = () => startMediaRecord('video', showDialog, sendMessage);
document.getElementById('btn-rec-cancel').onclick = () => finishMediaRecord(true);
document.getElementById('btn-rec-send').onclick = () => finishMediaRecord(false);
document.getElementById('btn-chat-back').onclick = () => { finishMediaRecord(true); closeChatPopups(); activeChatId = null; document.getElementById('chat-screen').classList.remove('open'); };
document.getElementById('btn-peer-back').onclick = () => document.getElementById('peer-screen').classList.remove('open');
document.getElementById('btn-chat-menu').onclick = e => { e.stopPropagation(); document.getElementById('sticker-panel').style.display = 'none'; document.getElementById('attach-menu').style.display = 'none'; const d = document.getElementById('chat-menu-drop'); d.style.display = d.style.display === 'none' ? 'flex' : 'none'; };
document.getElementById('m-pin').onclick = () => { closeChatPopups(); const c = db.chats[activeChatId]; c.pinned = !c.pinned; saveDB(); renderChatList(); openChat(activeChatId); };
document.getElementById('m-timer').onclick = async () => { closeChatPopups(); const s = parseInt(await showDialog({ title: 'Автоудаление', text: 'Через сколько секунд удалять сообщения (0 — выкл):', input: true, defVal: '10', confirmText: 'Применить', cancelText: 'Отмена' })); if (!isNaN(s)) { db.chats[activeChatId].ttl = s; saveDB(); } };
document.getElementById('m-clear').onclick = async () => { closeChatPopups(); const c = db.chats[activeChatId]; if (c.isNews && me.username !== CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Очистить официальный канал может только Создатель.' }); if (await showDialog({ title: 'Очистка чата', text: 'Удалить всю историю сообщений у обоих участников?', confirmText: 'Очистить', cancelText: 'Отмена' })) { c.msgs = []; if (c.members) c.members.filter(u => u !== me.username).forEach(u => pushCloudPacket(u, { type: 'clear', cid: c.id })); saveDB(); renderMessages(); renderChatList(); } };
document.getElementById('m-report').onclick = async () => { closeChatPopups(); const r = await showDialog({ title: 'Пожаловаться', text: 'Опишите причину жалобы:', input: true, confirmText: 'Отправить', cancelText: 'Отмена' }); if (r) { db.reports.push({ id: Date.now(), from: me.username, chat: activeChatId, reason: r }); saveDB(); showDialog({ title: 'Отправлено', text: 'Жалоба передана модераторам Beseda.' }); } };
function toggleBlockPeer() { const c = db.chats[activeChatId]; if (!c || !c.members) return; const peerUn = c.members.find(u => u !== me.username); if (!peerUn) return; db.blocked = db.blocked || []; const idx = db.blocked.indexOf(peerUn); if (idx >= 0) db.blocked.splice(idx, 1); else db.blocked.push(peerUn); saveDB(); openChat(activeChatId); }
document.getElementById('m-block').onclick = () => { closeChatPopups(); toggleBlockPeer(); };
document.getElementById('btn-unblock').onclick = toggleBlockPeer;
document.getElementById('chat-header-profile').onclick = async e => {
  if (e.target.closest('#btn-chat-back')) return;
  const c = db.chats[activeChatId];
  if (c.isNews || c.type === 'channel' || c.type === 'group') {
    openChannelOrGroupProfile(c, me, db, saveDB, () => { openChat(c.id); renderChatList(); }, delId => { delete db.chats[delId]; saveDB(); document.getElementById('peer-screen').classList.remove('open'); document.getElementById('chat-screen').classList.remove('open'); renderChatList(); });
    return;
  }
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
};
function openSupportChat() { const sid = 'sup_' + me.username; if (!db.chats[sid]) db.chats[sid] = { id: sid, title: 'Поддержка Beseda', bio: 'Официальная служба поддержки Beseda.', username: 'beseda_support', isSupport: true, msgs: [{ id: 1, from: CREATOR_USER, text: 'Здравствуйте! Напишите ваш вопрос — он сразу поступит в панель модерации и Создателю.', time: nowTime(), usersReact: {} }] }; saveDB(); openChat(sid); }
document.getElementById('sheet-close').onclick = () => document.getElementById('sub-modal').style.display = 'none';
let touchX = 0; document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => { if (touchX < 42 && e.changedTouches[0].clientX - touchX > 80) handleBackNav(); }, { passive: true });
function handleBackNav() { if (document.getElementById('media-viewer').style.display !== 'none') { document.getElementById('mv-vid').pause(); document.getElementById('media-viewer').style.display = 'none'; return true; } if (document.getElementById('crop-screen').style.display !== 'none') { document.getElementById('crop-screen').style.display = 'none'; return true; } if (document.getElementById('sub-modal').style.display !== 'none') { document.getElementById('sub-modal').style.display = 'none'; return true; } if (document.getElementById('peer-screen').classList.contains('open')) { document.getElementById('peer-screen').classList.remove('open'); return true; } if (document.getElementById('chat-screen').classList.contains('open')) { document.getElementById('btn-chat-back').click(); return true; } if (document.getElementById('side-drawer').classList.contains('open')) { closeDrawer(); return true; } return false; }
window.addEventListener('popstate', () => { if (handleBackNav()) history.pushState(null, ''); }); history.pushState(null, '');
