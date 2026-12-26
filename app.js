import { CREATOR_USER, ICONS, getBadgeHTML, renderAvaMedia, pickAvatarMedia, renderProfileTab, renderSettingsTab, openBotBuilder, openAdminPanel, openSheet, showDialog } from './settings.js';
const APP_VER = '1.0.4', DEV_PASS = 'beseda777', CLOUD_URL = 'https://kvdb.io';
const SVG = {
  burger: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>`,
  back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
  dots: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>`,
  mic: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0014 0M12 19v3"/></svg>`,
  cam: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`,
  play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>`,
  pause: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
  chats: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>`
};
const BESEDA_PACK = [
  { icon: '⚡', label: 'Топ' }, { icon: '🖤', label: 'Сердце' }, { icon: '✦', label: 'Чётко' }, { icon: '◈', label: 'Факт' },
  { icon: '😆', label: 'Смех' }, { icon: '👁', label: 'Шок' }, { icon: '💧', label: 'Грусть' }, { icon: '💢', label: 'Злость' },
  { icon: '👏', label: 'Браво' }, { icon: '★', label: 'Звезда' }, { icon: '▲', label: 'Взлёт' }, { icon: '◉', label: 'Вижу' },
  { icon: '❖', label: 'Секрет' }, { icon: '◆', label: 'Люкс' }, { icon: '☾', label: 'Ночь' }, { icon: '✺', label: 'Искра' },
  { icon: '✔', label: 'Принято' }, { icon: '✖', label: 'Нет' }, { icon: '≈', label: 'Вайб' }, { icon: '♛', label: 'Статус' }
];
document.getElementById('btn-burger').innerHTML = SVG.burger;
['btn-chat-back', 'btn-peer-back'].forEach(id => document.getElementById(id).innerHTML = SVG.back);
document.getElementById('btn-chat-menu').innerHTML = SVG.dots;
document.getElementById('btn-search-toggle').innerHTML = SVG.search;
document.getElementById('btn-attach').innerHTML = SVG.clip;
document.getElementById('btn-mic').innerHTML = SVG.mic;
document.getElementById('btn-circle').innerHTML = SVG.cam;
let db = JSON.parse(localStorage.getItem('beseda_db') || '{"users":{},"chats":{},"logs":[],"reports":[],"tickets":[]}');
if (!db.tickets) db.tickets = [];
let savedAccounts = JSON.parse(localStorage.getItem('beseda_accs') || '[]');
let me = null, activeChatId = null, authMode = 'login', replyTo = null, activeNav = 'chats', activeFolder = 'all', drawerAccOpen = false;
const nowTime = () => new Date().toTimeString().slice(0, 5);
if (!db.chats['news']) db.chats['news'] = { id: 'news', title: 'Beseda News', bio: 'Официальный канал новостей, обновлений и правил мессенджера Beseda.', username: 'beseda_news', isNews: true, type: 'channel', msgs: [{ id: 1, from: CREATOR_USER, text: 'Добро пожаловать в Beseda! Официальный канал новостей и обновлений.', time: nowTime(), usersReact: {} }] };
function saveDB() { localStorage.setItem('beseda_db', JSON.stringify(db)); syncProfileCloud(); }
async function syncProfileCloud() {
  if (!me) return;
  try {
    const pub = { username: me.username, name: me.name, bio: me.bio || '', role: me.role, ava: me.ava || '', cover: me.cover || '' };
    await fetch(`${CLOUD_URL}/user_${me.username}`, { method: 'POST', body: JSON.stringify(pub) });
  } catch (e) {}
}
async function findUserCloud(q) {
  if (db.users[q]) return db.users[q];
  try { const r = await fetch(`${CLOUD_URL}/user_${q}`); if (r.ok) { const u = await r.json(); if (u && u.username) { db.users[u.username] = u; saveDB(); return u; } } } catch (e) {}
  return null;
}
async function pushCloudPacket(targetUn, packet) {
  try {
    const key = `${CLOUD_URL}/inbox_${targetUn}`;
    let box = []; try { const r = await fetch(key); if (r.ok) box = await r.json(); } catch (e) {}
    if (!Array.isArray(box)) box = [];
    box.push(packet);
    await fetch(key, { method: 'POST', body: JSON.stringify(box) });
  } catch (e) {}
}
async function pollCloudInbox() {
  if (!me) return;
  try {
    const key = `${CLOUD_URL}/inbox_${me.username}`;
    const r = await fetch(key);
    if (r.ok) {
      const box = await r.json();
      if (Array.isArray(box) && box.length > 0) {
        // Мгновенно стираем пакеты (кружки, фото, лица, тексты) с сервера сразу при получении!
        await fetch(key, { method: 'POST', body: '[]' });
        for (const p of box) {
          if (p.type === 'clear') { if (db.chats[p.cid]) db.chats[p.cid].msgs = []; continue; }
          if (!db.users[p.from]) await findUserCloud(p.from);
          const cid = p.cid || [me.username, p.from].sort().join('_');
          if (!db.chats[cid]) db.chats[cid] = { id: cid, title: p.chatTitle || p.from, type: p.chatType || 'dm', members: p.members || [me.username, p.from], msgs: [] };
          if (!db.chats[cid].msgs.some(m => m.id === p.msg.id)) db.chats[cid].msgs.push(p.msg);
        }
        localStorage.setItem('beseda_db', JSON.stringify(db));
        renderChatList();
        if (activeChatId) renderMessages();
      }
    }
  } catch (e) {}
}
setInterval(pollCloudInbox, 2500);
async function boot() {
  const fill = document.getElementById('loader-fill'), st = document.getElementById('splash-status');
  try {
    fill.style.width = '55%';
    const r = await fetch(`https://githubusercontent.com{Date.now()}`);
    if (r.ok) {
      const d = await r.json();
      if (d.version && d.version !== APP_VER) {
        fill.style.width = '100%'; st.textContent = `Доступна версия v${d.version}`;
        document.getElementById('upd-ver').textContent = 'v' + d.version; document.getElementById('upd-notes').textContent = d.notes || '';
        document.getElementById('upd-card').style.display = 'block';
        document.getElementById('btn-upd-now').onclick = () => window.open('https://github.com', '_system');
        document.getElementById('btn-upd-skip').onclick = () => { document.getElementById('upd-card').style.display = 'none'; checkSession(); };
        return;
      }
    }
  } catch (e) {}
  fill.style.width = '100%'; st.textContent = 'Подключено • v' + APP_VER;
  setTimeout(checkSession, 280);
}
function checkSession() {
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
document.getElementById('t-login').onclick = e => { authMode = 'login'; e.target.classList.add('active'); document.getElementById('t-reg').classList.remove('active'); document.getElementById('in-name').style.display = 'none'; };
document.getElementById('t-reg').onclick = e => { authMode = 'reg'; e.target.classList.add('active'); document.getElementById('t-login').classList.remove('active'); document.getElementById('in-name').style.display = 'block'; };
document.getElementById('btn-auth').onclick = async () => {
  const uname = document.getElementById('in-user').value.trim().toLowerCase().replace(/^@+/, '');
  const pass = document.getElementById('in-pass').value.trim(), err = document.getElementById('auth-err');
  if (uname.length < 3 || pass.length < 3) { err.textContent = 'Минимум 3 символа'; return; }
  if (uname === CREATOR_USER && pass !== DEV_PASS) { err.textContent = 'Неверный пароль Создателя'; return; }
  const existing = db.users[uname] || await findUserCloud(uname);
  if (authMode === 'reg') {
    if (existing) { err.textContent = 'Этот @юзернейм уже занят'; return; }
    const isDev = uname === CREATOR_USER, dispName = document.getElementById('in-name').value.trim() || (isDev ? 'Derek Stealth' : uname);
    me = { username: uname, name: dispName, pass, role: isDev ? 'creator' : 'user', theme: 'dark', accent: isDev ? 'red' : 'white', wall: 'none', bio: '', pin: '', banned: false, unlockedColors: isDev ? ['red','green','gold'] : [] };
    db.users[uname] = me; db.chats['fav_' + uname] = { id: 'fav_' + uname, title: 'Избранное', bio: 'Личные заметки и файлы', isFav: true, msgs: [] };
    saveDB();
  } else {
    if (uname === CREATOR_USER && !existing) {
      me = { username: CREATOR_USER, name: 'Derek Stealth', pass: DEV_PASS, role: 'creator', theme: 'dark', accent: 'red', wall: 'none', bio: '', pin: '', banned: false, unlockedColors: ['red','green','gold'] };
      db.users[uname] = me; db.chats['fav_' + uname] = { id: 'fav_' + uname, title: 'Избранное', bio: 'Личные заметки и файлы', isFav: true, msgs: [] }; saveDB();
    } else if (!existing || (existing.pass && existing.pass !== pass)) { err.textContent = 'Неверный @юзернейм или пароль'; return; }
    else { me = existing; if (me.banned) { err.textContent = 'Аккаунт заблокирован модерацией'; return; } }
  }
  if (!savedAccounts.includes(uname)) { savedAccounts.push(uname); localStorage.setItem('beseda_accs', JSON.stringify(savedAccounts)); }
  localStorage.setItem('beseda_session', uname); openMain();
};
function applyAppearance() { document.body.className = `${me.theme === 'light' ? 'theme-light' : 'theme-dark'} accent-${me.accent || 'white'}`; }
function openMain() { applyAppearance(); document.getElementById('splash').style.display = 'none'; document.getElementById('main-screen').style.display = 'flex'; renderFolders(); renderBottomNav(); switchNav('chats'); syncProfileCloud(); }
function openDrawer() {
  const dr = document.getElementById('side-drawer'), isCreator = me.username === CREATOR_USER || me.role === 'creator', isModer = me.role === 'moder';
  const accsHTML = savedAccounts.map(un => {
    const u = db.users[un]; if (!u) return '';
    return `<div class="drawer-item" style="padding:8px 10px;border:none;" data-sw="${un}"><div class="ava-circle" style="width:32px;height:32px;font-size:13px;">${renderAvaMedia(u)}</div><span style="flex:1;">${u.name} ${un === me.username ? '✓' : ''}</span></div>`;
  }).join('');
  dr.innerHTML = `
    <div class="drawer-top">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div class="ava-circle" id="dr-ava-tap" title="Сменить аву" style="width:58px;height:58px;font-size:22px;cursor:pointer;">${renderAvaMedia(me)}</div>
        <button id="dr-acc-toggle" class="icon-circle">${drawerAccOpen ? '▲' : '▼'}</button>
      </div>
      <div style="font-size:16px;font-weight:800;cursor:pointer;" id="dr-name-tap">${me.name}${getBadgeHTML(me)}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:2px;">@${me.username}</div>
    </div>
    ${drawerAccOpen ? `<div class="drawer-acc-list">${accsHTML}<div class="drawer-item" id="dr-add-acc" style="padding:8px 10px;border:none;color:var(--accent);">+ Добавить аккаунт / Твинк</div></div>` : ''}
    ${(isCreator || isModer) ? `<div class="drawer-item" id="dr-admin">${ICONS.shield}<span>${isCreator ? 'Панель Создателя' : 'Панель модерации'}</span></div>` : ''}
    <div class="drawer-item" id="dr-prof">${ICONS.user}<span>Мой профиль</span></div>
    <div class="drawer-item" id="dr-fav">${ICONS.edit}<span>Избранное</span></div>
    <div class="drawer-item" id="dr-bots">${ICONS.bot}<span>Мои боты</span></div>
    <div class="drawer-item" id="dr-set">${ICONS.slid}<span>Настройки</span></div>
    <div class="drawer-item" id="dr-sup">${ICONS.help}<span>Задать вопрос</span></div>`;
  document.getElementById('dr-ava-tap').onclick = () => pickAvatarMedia(me, () => { saveDB(); openDrawer(); renderChatList(); });
  document.getElementById('dr-name-tap').onclick = async () => { const n = await showDialog({ title: 'Имя в чате', input: true, defVal: me.name, confirmText: 'Сохранить', cancelText: 'Отмена' }); if (n && n.length >= 2) { me.name = n; saveDB(); openDrawer(); renderChatList(); } };
  document.getElementById('dr-acc-toggle').onclick = () => { drawerAccOpen = !drawerAccOpen; openDrawer(); };
  document.querySelectorAll('[data-sw]').forEach(el => el.onclick = () => { localStorage.setItem('beseda_session', el.dataset.sw); me = db.users[el.dataset.sw]; closeDrawer(); openMain(); });
  if (document.getElementById('dr-add-acc')) document.getElementById('dr-add-acc').onclick = () => { closeDrawer(); document.getElementById('main-screen').style.display = 'none'; document.getElementById('splash').style.display = 'flex'; document.getElementById('auth-card').style.display = 'block'; };
  if (document.getElementById('dr-admin')) document.getElementById('dr-admin').onclick = () => { closeDrawer(); openAdminPanel(me, db, saveDB, nowTime, sendTicketReply); };
  document.getElementById('dr-prof').onclick = () => { closeDrawer(); switchNav('profile'); };
  document.getElementById('dr-fav').onclick = () => { closeDrawer(); openChat('fav_' + me.username); };
  document.getElementById('dr-bots').onclick = () => { closeDrawer(); openBotBuilder(me, db, saveDB, startDirectChat); };
  document.getElementById('dr-set').onclick = () => { closeDrawer(); switchNav('settings'); };
  document.getElementById('dr-sup').onclick = () => { closeDrawer(); openSupportChat(); };
  document.getElementById('drawer-mask').style.display = 'block';
  requestAnimationFrame(() => dr.classList.add('open'));
}
function closeDrawer() { document.getElementById('side-drawer').classList.remove('open'); document.getElementById('drawer-mask').style.display = 'none'; }
document.getElementById('btn-burger').onclick = openDrawer;
document.getElementById('drawer-mask').onclick = closeDrawer;
function renderFolders() {
  const fb = document.getElementById('folder-bar');
  const folders = [{ id: 'all', t: 'Все чаты' }, { id: 'dm', t: 'Личные' }, { id: 'group', t: 'Группы и каналы' }, { id: 'bot', t: 'Боты' }];
  fb.innerHTML = folders.map(f => `<button class="folder-pill ${activeFolder === f.id ? 'active' : ''}" data-f="${f.id}">${f.t}</button>`).join('');
  fb.querySelectorAll('.folder-pill').forEach(b => b.onclick = () => { activeFolder = b.dataset.f; renderFolders(); renderChatList(); });
}
function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  const tabs = [{ id: 'chats', ic: SVG.chats, t: 'Чаты' }, { id: 'contacts', ic: ICONS.user, t: 'Контакты' }, { id: 'settings', ic: ICONS.slid, t: 'Настройки' }, { id: 'profile', ic: ICONS.edit, t: 'Профиль' }];
  nav.innerHTML = tabs.map(x => `<button class="nav-btn ${activeNav === x.id ? 'active' : ''}" data-nav="${x.id}">${x.ic}<span>${x.t}</span></button>`).join('');
  nav.querySelectorAll('.nav-btn').forEach(b => b.onclick = () => switchNav(b.dataset.nav));
}
function switchNav(tab) {
  activeNav = tab; renderBottomNav();
  document.getElementById('folder-bar').style.display = tab === 'chats' ? 'flex' : 'none';
  document.getElementById('fab-create').style.display = tab === 'chats' ? 'flex' : 'none';
  const body = document.getElementById('main-tab-body'), title = document.getElementById('main-hdr-title');
  if (tab === 'chats') { title.textContent = 'Beseda'; renderChatList(); }
  else if (tab === 'contacts') {
    title.textContent = 'Контакты';
    const peers = Object.values(db.users).filter(u => u.username !== me.username && !u.isBot);
    body.innerHTML = peers.map(u => `<div class="chat-row" data-un="${u.username}"><div class="ava-circle">${renderAvaMedia(u)}</div><div class="chat-meta"><div class="chat-title">${u.name}${getBadgeHTML(u)}</div><div class="chat-preview">@${u.username}</div></div></div>`).join('') || '<div style="padding:20px;color:var(--muted);text-align:center;">Нажмите поиск сверху, чтобы найти собеседника по @юзернейму</div>';
    body.querySelectorAll('[data-un]').forEach(r => r.onclick = () => startDirectChat(r.dataset.un));
  } else if (tab === 'settings') {
    title.textContent = 'Настройки';
    renderSettingsTab(body, me, db, () => { saveDB(); applyAppearance(); }, () => openAdminPanel(me, db, saveDB, nowTime, sendTicketReply), () => openBotBuilder(me, db, saveDB, startDirectChat), openSupportChat);
  } else if (tab === 'profile') {
    title.textContent = 'Профиль';
    renderProfileTab(body, me, () => { saveDB(); applyAppearance(); }, () => switchNav('settings'));
  }
}
const wallsMap = { none: '#000000', grad1: 'linear-gradient(160deg,#09090b,#1c1917)', grad2: 'linear-gradient(160deg,#090d16,#172554)', grad3: 'linear-gradient(160deg,#180909,#450a0a)' };
function renderChatList() {
  if (activeNav !== 'chats') return;
  const list = document.getElementById('main-tab-body'); list.innerHTML = '';
  let items = [db.chats['news'], db.chats['fav_' + me.username], ...Object.values(db.chats).filter(c => !c.isNews && !c.isFav && c.members && c.members.includes(me.username))];
  if (activeFolder === 'dm') items = items.filter(c => c && c.members && c.members.length === 2 && !c.type && !(db.users[c.members.find(u => u !== me.username)] || {}).isBot);
  if (activeFolder === 'group') items = items.filter(c => c && (c.isNews || c.type === 'group' || c.type === 'channel'));
  if (activeFolder === 'bot') items = items.filter(c => c && c.members && (db.users[c.members.find(u => u !== me.username)] || {}).isBot);
  items.forEach((c, idx) => {
    if (!c) return;
    const last = c.msgs[c.msgs.length - 1];
    let title = c.title, badge = '', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : (title || 'B')[0];
    if (c.isNews || c.type === 'channel') badge = `<span class="moder-badge">✓</span>`;
    if (c.members && !c.type) {
      const peer = db.users[c.members.find(u => u !== me.username)];
      if (peer) { title = peer.name; badge = getBadgeHTML(peer); ava = renderAvaMedia(peer); }
    }
    const row = document.createElement('div'); row.className = 'chat-row'; row.style.animationDelay = `${idx * 0.03}s`;
    row.innerHTML = `<div class="ava-circle">${ava}</div><div class="chat-meta"><div class="chat-top-row"><span class="chat-title">${title}${badge}</span><span class="chat-time">${last ? last.time : ''}</span></div><div class="chat-preview">${last ? (last.text || 'Медиафайл') : 'Нет сообщений'}</div></div>`;
    row.onclick = () => openChat(c.id); list.appendChild(row);
  });
}
document.getElementById('fab-create').onclick = () => {
  openSheet('Создать', `<div class="set-group"><div class="set-row" id="fab-new-dm"><b>Личное сообщение</b><small>Поиск по @юзернейму ›</small></div><div class="set-row" id="fab-new-grp"><b>Создать группу</b><small>Общий чат для друзей ›</small></div><div class="set-row" id="fab-new-chn"><b>Создать канал</b><small>Публичный или частный канал ›</small></div></div>`);
  document.getElementById('fab-new-dm').onclick = () => { document.getElementById('sub-modal').style.display = 'none'; document.getElementById('search-bar').style.display = 'block'; document.getElementById('search-input').focus(); };
  document.getElementById('fab-new-grp').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новая группа', input: true, placeholder: 'Название группы', confirmText: 'Далее', cancelText: 'Отмена' });
    if (!title) return;
    const raw = await showDialog({ title: 'Участники', text: 'Введите @юзернеймы через запятую:', input: true, placeholder: '@friend1, @friend2', confirmText: 'Создать', cancelText: 'Отмена' });
    const members = [me.username, ...(raw || '').split(',').map(s => s.trim().toLowerCase().replace(/^@+/, '')).filter(Boolean)];
    const cid = 'grp_' + Date.now();
    db.chats[cid] = { id: cid, title, type: 'group', owner: me.username, members: [...new Set(members)], msgs: [{ id: 1, from: me.username, text: `Группа «${title}» создана`, time: nowTime(), usersReact: {} }] };
    saveDB(); renderChatList(); openChat(cid);
  };
  document.getElementById('fab-new-chn').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новый канал', input: true, placeholder: 'Название канала', confirmText: 'Далее', cancelText: 'Отмена' });
    if (!title) return;
    const un = await showDialog({ title: 'Ссылка канала', text: 'Придумайте публичный @юзернейм канала:', input: true, placeholder: 'my_channel', confirmText: 'Создать', cancelText: 'Отмена' });
    const cleanUn = (un || 'ch_' + Date.now()).toLowerCase().replace(/^@+/, '');
    const cid = 'chn_' + cleanUn;
    db.chats[cid] = { id: cid, title, username: cleanUn, type: 'channel', owner: me.username, members: [me.username], msgs: [{ id: 1, from: me.username, text: `Канал «${title}» запущен`, time: nowTime(), usersReact: {} }] };
    saveDB(); renderChatList(); openChat(cid);
  };
};
function startDirectChat(peerUn) {
  const cid = [me.username, peerUn].sort().join('_');
  if (!db.chats[cid]) {
    const peer = db.users[peerUn];
    db.chats[cid] = { id: cid, members: [me.username, peerUn], msgs: peer && peer.isBot ? [{ id: 1, from: peerUn, text: peer.welcome || 'Привет!', time: nowTime(), usersReact: {} }] : [] };
    saveDB();
  }
  openChat(cid);
}
document.getElementById('btn-search-toggle').onclick = () => { const sb = document.getElementById('search-bar'); sb.style.display = sb.style.display === 'none' ? 'block' : 'none'; };
document.getElementById('search-input').oninput = async e => {
  const q = e.target.value.trim().toLowerCase().replace(/^@+/, ''), res = document.getElementById('search-result'); res.innerHTML = '';
  if (q.length < 2) return;
  res.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:4px;">Поиск @${q}...</div>`;
  const found = await findUserCloud(q);
  if (!found || found.username === me.username) { res.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:4px;">Пользователь @${q} не найден</div>`; return; }
  res.innerHTML = '';
  const row = document.createElement('div'); row.className = 'chat-row';
  row.innerHTML = `<div class="ava-circle">${renderAvaMedia(found)}</div><div class="chat-meta"><div class="chat-title">${found.name}${getBadgeHTML(found)}</div><div class="chat-preview">@${found.username}</div></div>`;
  row.onclick = () => { document.getElementById('search-bar').style.display = 'none'; startDirectChat(found.username); };
  res.appendChild(row);
};
function openChat(cid) {
  activeChatId = cid; const c = db.chats[cid], area = document.getElementById('msg-area');
  area.style.background = me.theme === 'light' ? '#f4f4f6' : (wallsMap[me.wall] || '#000000');
  let title = c.title, badge = '', sub = 'в сети', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : (title || 'B')[0];
  if (c.isNews || c.type === 'channel') { badge = `<span class="moder-badge">✓</span>`; sub = c.isNews ? 'официальный канал' : 'канал'; }
  else if (c.type === 'group') { sub = `${(c.members || []).length} участников`; }
  else if (c.isFav) { sub = 'личные заметки'; }
  else if (c.members) {
    const peer = db.users[c.members.find(u => u !== me.username)];
    if (peer) { title = peer.name; badge = getBadgeHTML(peer); sub = peer.isBot ? 'бот' : `@${peer.username} • в сети`; ava = renderAvaMedia(peer); }
  }
  document.getElementById('peer-name').textContent = title; document.getElementById('peer-badge').innerHTML = badge;
  document.getElementById('peer-status').textContent = sub; document.getElementById('peer-ava').innerHTML = ava;
  const canPost = c.isNews ? (me.username === CREATOR_USER || me.role === 'moder') : (c.type === 'channel' ? c.owner === me.username : true);
  document.getElementById('chat-footer').style.display = canPost ? 'flex' : 'none';
  renderMessages(); document.getElementById('chat-screen').classList.add('open');
}
document.getElementById('chat-header-profile').onclick = e => {
  if (e.target.closest('#btn-chat-back')) return;
  const c = db.chats[activeChatId], body = document.getElementById('peer-profile-body');
  let title = c.title, uname = c.username || 'beseda', bio = c.bio || 'Описание не указано', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : (title || 'B')[0], badge = c.isNews ? '<span class="moder-badge">✓</span>' : '', cov = '';
  if (c.members && !c.type) {
    const peer = db.users[c.members.find(u => u !== me.username)];
    if (peer) { title = peer.name; uname = peer.username; bio = peer.bio || 'Пользователь Beseda'; ava = renderAvaMedia(peer); badge = getBadgeHTML(peer); cov = peer.cover || ''; }
  }
  const covStyle = cov ? `background-image:url('${cov}')` : `background:linear-gradient(135deg,#18181b,#27272a)`;
  body.innerHTML = `<div class="profile-hero-covered"><div class="cover-banner" style="${covStyle}"></div><div class="peer-hero-ava">${ava}</div><div style="font-size:19px;font-weight:800;">${title}${badge}</div><div style="font-size:12px;color:var(--muted);margin-top:3px;">@${uname}</div></div><div class="peer-actions-grid"><button class="peer-act-card" id="pp-chat">${SVG.clip}<span>Чат</span></button><button class="peer-act-card" id="pp-mute">${SVG.mic}<span>Звук</span></button><button class="peer-act-card" id="pp-clear">${SVG.dots}<span>Очистить</span></button><button class="peer-act-card" id="pp-rep" style="color:#ef4444;">${ICONS.shield}<span>Жалоба</span></button></div><div class="set-group"><div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>О себе</small><span>${bio}</span></div><div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Имя пользователя</small><span>@${uname}</span></div></div>`;
  document.getElementById('pp-chat').onclick = () => document.getElementById('peer-screen').classList.remove('open');
  document.getElementById('pp-mute').onclick = () => showDialog({ title: 'Уведомления', text: 'Режим уведомлений переключен.' });
  document.getElementById('pp-clear').onclick = () => { document.getElementById('m-clear').click(); document.getElementById('peer-screen').classList.remove('open'); };
  document.getElementById('pp-rep').onclick = () => { document.getElementById('peer-screen').classList.remove('open'); document.getElementById('m-report').click(); };
  document.getElementById('peer-screen').classList.add('open');
};
function renderMessages() {
  const c = db.chats[activeChatId], area = document.getElementById('msg-area'); area.innerHTML = '';
  const now = Date.now(); c.msgs = c.msgs.filter(m => !m.exp || m.exp > now);
  c.msgs.forEach(m => {
    const isChannel = c.isNews || c.type === 'channel', isMe = m.from === me.username && !isChannel;
    const b = document.createElement('div'); b.className = 'msg-bubble' + (isChannel ? ' news-post' : isMe ? ' me' : '');
    let media = '';
    if (m.img) media = `<img src="${m.img}" style="max-width:210px;border-radius:10px;display:block;margin-bottom:4px;"/>`;
    else if (m.video) media = `<div class="video-circle-wrap"><video autoplay loop muted playsinline src="${m.video}"></video></div>`;
    else if (m.audio) {
      const bars = Array.from({ length: 16 }, (_, i) => `<span style="height:${6 + ((i * 7) % 14)}px"></span>`).join('');
      media = `<div class="voice-player"><button class="vp-play">${SVG.play}</button><div class="vp-wave">${bars}</div><span class="vp-time">${m.dur || '0:02'}</span></div>`;
    }
    const counts = {}; Object.values(m.usersReact || {}).forEach(ic => counts[ic] = (counts[ic] || 0) + 1);
    const rList = Object.entries(counts).map(([k, v]) => `<span class="react-chip">${k} ${v}</span>`).join('');
    b.innerHTML = `${m.quote ? `<div class="msg-quote">${m.quote}</div>` : ''}${media}<div>${m.text || ''}</div><div class="msg-reacts">${rList}</div><div class="msg-info">${m.time} ${isMe ? '✓✓' : ''}</div>`;
    if (m.audio) { const au = new Audio(m.audio), btn = b.querySelector('.vp-play'), wv = b.querySelector('.vp-wave'); btn.onclick = e => { e.stopPropagation(); if (au.paused) { au.play(); btn.innerHTML = SVG.pause; wv.classList.add('playing'); } else { au.pause(); btn.innerHTML = SVG.play; wv.classList.remove('playing'); } }; au.onended = () => { btn.innerHTML = SVG.play; wv.classList.remove('playing'); }; }
    if (m.video) { const v = b.querySelector('video'); b.querySelector('.video-circle-wrap').onclick = e => { e.stopPropagation(); v.muted = !v.muted; }; }
    b.onclick = () => openMessageActions(m); area.appendChild(b);
  });
  area.scrollTop = area.scrollHeight;
}
function openMessageActions(m) {
  const strip = BESEDA_PACK.map(p => `<button class="react-big" data-ic="${p.icon}">${p.icon}<span>${p.label}</span></button>`).join('');
  const canDel = m.from === me.username || me.username === CREATOR_USER || me.role === 'moder';
  openSheet('Сообщение', `<div class="react-strip">${strip}</div><div class="btn-row"><button class="btn-ghost" id="act-reply">Ответить</button><button class="btn-ghost" id="act-copy">Скопировать</button>${canDel ? `<button class="btn-ghost" id="act-del" style="color:#ef4444;">Удалить</button>` : ''}</div>`);
  document.querySelectorAll('.react-big').forEach(btn => btn.onclick = () => { m.usersReact = m.usersReact || {}; const ic = btn.dataset.ic; if (m.usersReact[me.username] === ic) delete m.usersReact[me.username]; else m.usersReact[me.username] = ic; saveDB(); renderMessages(); document.getElementById('sub-modal').style.display = 'none'; });
  document.getElementById('act-reply').onclick = () => { replyTo = (m.text || 'Медиа').slice(0, 36); document.getElementById('reply-txt').textContent = 'Ответ: ' + replyTo; document.getElementById('reply-preview').style.display = 'flex'; document.getElementById('sub-modal').style.display = 'none'; };
  document.getElementById('act-copy').onclick = () => { if (m.text) navigator.clipboard.writeText(m.text); document.getElementById('sub-modal').style.display = 'none'; };
  if (document.getElementById('act-del')) document.getElementById('act-del').onclick = () => { db.chats[activeChatId].msgs = db.chats[activeChatId].msgs.filter(x => x.id !== m.id); saveDB(); renderMessages(); renderChatList(); document.getElementById('sub-modal').style.display = 'none'; };
}
function sendMessage(payload) {
  const c = db.chats[activeChatId]; if (!c) return;
  const msgObj = { id: Date.now(), from: me.username, time: nowTime(), exp: c.ttl ? Date.now() + c.ttl * 1000 : null, quote: replyTo, usersReact: {}, ...payload };
  c.msgs.push(msgObj);
  if (c.members) c.members.filter(u => u !== me.username).forEach(u => pushCloudPacket(u, { from: me.username, cid: c.type ? c.id : [me.username, u].sort().join('_'), chatTitle: c.title || me.name, chatType: c.type || 'dm', members: c.members, msg: msgObj }));
  if (c.isSupport && payload.text) { db.tickets.push({ id: Date.now(), from: me.username, chatId: c.id, text: payload.text, time: nowTime(), closed: false }); pushCloudPacket(CREATOR_USER, { from: me.username, cid: 'sup_' + me.username, chatTitle: 'Тикет @' + me.username, chatType: 'dm', members: [CREATOR_USER, me.username], msg: msgObj }); }
  replyTo = null; document.getElementById('reply-preview').style.display = 'none'; saveDB(); renderMessages(); renderChatList();
}
function sendTicketReply(ticket, ansText) { const msg = { id: Date.now(), from: CREATOR_USER, time: nowTime(), usersReact: {}, text: `Ответ поддержки: ${ansText}` }; if (db.chats[ticket.chatId]) db.chats[ticket.chatId].msgs.push(msg); pushCloudPacket(ticket.from, { from: CREATOR_USER, cid: ticket.chatId, chatTitle: 'Поддержка Beseda', msg }); saveDB(); if (activeChatId === ticket.chatId) renderMessages(); }
document.getElementById('reply-cancel').onclick = () => { replyTo = null; document.getElementById('reply-preview').style.display = 'none'; };
const inMsg = document.getElementById('in-msg'), btnSend = document.getElementById('btn-send');
inMsg.oninput = () => { btnSend.style.display = inMsg.value.trim() ? 'inline-flex' : 'none'; };
btnSend.onclick = () => { const txt = inMsg.value.trim(); if (!txt) return; inMsg.value = ''; btnSend.style.display = 'none'; sendMessage({ text: txt }); };
document.getElementById('btn-attach').onclick = () => { const m = document.getElementById('attach-menu'); m.style.display = m.style.display === 'none' ? 'flex' : 'none'; };
['in-gallery', 'in-file'].forEach(id => document.getElementById(id).onchange = e => { document.getElementById('attach-menu').style.display = 'none'; const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { sendMessage(f.type.startsWith('image/') ? { img: r.result, text: '' } : { text: `Документ: ${f.name}` }); e.target.value = ''; }; r.readAsDataURL(f); });
let mediaRec = null, recChunks = [], recStart = 0, recInt = null, activeStream = null, cancelFlag = false;
const fmtSec = s => `0:${s < 10 ? '0' + s : s}`;
function killStream() { if (activeStream) { activeStream.getTracks().forEach(t => t.stop()); activeStream = null; } clearInterval(recInt); }
async function toggleRecord(type) {
  try {
    killStream(); recChunks = []; cancelFlag = false; recStart = Date.now();
    activeStream = await navigator.mediaDevices.getUserMedia(type === 'video' ? { audio: { echoCancellation: true, noiseSuppression: true }, video: { facingMode: 'user' } } : { audio: { echoCancellation: true, noiseSuppression: true } });
    document.getElementById('chat-footer').style.display = 'none'; document.getElementById('rec-bar').style.display = 'flex'; document.getElementById('rec-timer').textContent = '0:00';
    if (type === 'video') { document.getElementById('live-circle-vid').srcObject = activeStream; document.getElementById('live-circle-time').textContent = '0:00'; document.getElementById('live-circle-box').style.display = 'block'; }
    recInt = setInterval(() => { const t = fmtSec(Math.floor((Date.now() - recStart) / 1000)); document.getElementById('live-circle-time').textContent = t; document.getElementById('rec-timer').textContent = t; }, 300);
    mediaRec = new MediaRecorder(activeStream); mediaRec.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    mediaRec.onstop = () => { killStream(); document.getElementById('live-circle-box').style.display = 'none'; document.getElementById('rec-bar').style.display = 'none'; document.getElementById('chat-footer').style.display = 'flex'; if (cancelFlag) return; const sec = Math.max(1, Math.round((Date.now() - recStart) / 1000)), blob = new Blob(recChunks, { type: type === 'video' ? 'video/webm' : 'audio/webm' }), rd = new FileReader(); rd.onload = () => { sendMessage(type === 'video' ? { video: rd.result, text: '' } : { audio: rd.result, dur: fmtSec(sec), text: '' }); recChunks = []; }; rd.readAsDataURL(blob); };
    mediaRec.start();
  } catch (e) { killStream(); showDialog({ title: 'Доступ', text: 'Разрешите доступ к камере и микрофону в Настройках.' }); }
}
document.getElementById('btn-mic').onclick = () => toggleRecord('audio');
document.getElementById('btn-circle').onclick = () => toggleRecord('video');
document.getElementById('btn-rec-cancel').onclick = () => { cancelFlag = true; if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); else killStream(); };
document.getElementById('btn-rec-send').onclick = () => { cancelFlag = false; if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); };
document.getElementById('btn-chat-back').onclick = () => { cancelFlag = true; if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); document.getElementById('chat-screen').classList.remove('open'); };
document.getElementById('btn-peer-back').onclick = () => document.getElementById('peer-screen').classList.remove('open');
document.getElementById('btn-chat-menu').onclick = () => { const d = document.getElementById('chat-menu-drop'); d.style.display = d.style.display === 'none' ? 'flex' : 'none'; };
document.getElementById('m-timer').onclick = async () => { document.getElementById('chat-menu-drop').style.display = 'none'; const s = parseInt(await showDialog({ title: 'Автоудаление', text: 'Через сколько секунд удалять сообщения (0 — выкл):', input: true, defVal: '10', confirmText: 'Применить', cancelText: 'Отмена' })); if (!isNaN(s)) { db.chats[activeChatId].ttl = s; saveDB(); } };
document.getElementById('m-clear').onclick = async () => { document.getElementById('chat-menu-drop').style.display = 'none'; const c = db.chats[activeChatId]; if (c.isNews && me.username !== CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Очистить официальный канал может только Создатель.' }); if (await showDialog({ title: 'Очистка чата', text: 'Удалить всю историю сообщений у обоих участников?', confirmText: 'Очистить', cancelText: 'Отмена' })) { c.msgs = []; if (c.members) c.members.filter(u => u !== me.username).forEach(u => pushCloudPacket(u, { type: 'clear', cid: c.id })); saveDB(); renderMessages(); renderChatList(); } };
document.getElementById('m-report').onclick = async () => { document.getElementById('chat-menu-drop').style.display = 'none'; const r = await showDialog({ title: 'Пожаловаться', text: 'Опишите причину жалобы:', input: true, confirmText: 'Отправить', cancelText: 'Отмена' }); if (r) { db.reports.push({ id: Date.now(), from: me.username, chat: activeChatId, reason: r }); saveDB(); showDialog({ title: 'Отправлено', text: 'Жалоба передана модераторам Beseda.' }); } };
function openSupportChat() { const sid = 'sup_' + me.username; if (!db.chats[sid]) db.chats[sid] = { id: sid, title: 'Поддержка Beseda', bio: 'Официальная служба поддержки Beseda.', username: 'beseda_support', isSupport: true, msgs: [{ id: 1, from: CREATOR_USER, text: 'Здравствуйте! Напишите ваш вопрос — он сразу поступит в панель модерации и Создателю.', time: nowTime(), usersReact: {} }] }; saveDB(); openChat(sid); }
document.getElementById('sheet-close').onclick = () => document.getElementById('sub-modal').style.display = 'none';
let touchX = 0;
document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => { if (touchX < 38 && e.changedTouches[0].clientX - touchX > 85) handleBackNav(); }, { passive: true });
function handleBackNav() {
  if (document.getElementById('crop-screen').style.display !== 'none') { document.getElementById('crop-screen').style.display = 'none'; return true; }
  if (document.getElementById('sub-modal').style.display !== 'none') { document.getElementById('sub-modal').style.display = 'none'; return true; }
  if (document.getElementById('peer-screen').classList.contains('open')) { document.getElementById('peer-screen').classList.remove('open'); return true; }
  if (document.getElementById('chat-screen').classList.contains('open')) { document.getElementById('btn-chat-back').click(); return true; }
  if (document.getElementById('side-drawer').classList.contains('open')) { closeDrawer(); return true; }
  return false;
}
window.addEventListener('popstate', () => { if (handleBackNav()) history.pushState(null, ''); });
history.pushState(null, '');
