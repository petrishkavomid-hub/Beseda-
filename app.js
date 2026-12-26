import { CREATOR_ID, getBadgeHTML, renderSettingsScreen, openSheet } from './settings.js';
const APP_VER = '1.0.0', DEV_USER = 'derek_stealth', DEV_PASS = 'beseda777';
const SVG = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  gear: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
  clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>`,
  mic: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0014 0M12 19v3"/></svg>`,
  cam: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`
};
document.getElementById('btn-search-toggle').innerHTML = SVG.search;
document.getElementById('btn-settings').innerHTML = SVG.gear;
document.getElementById('btn-mic').innerHTML = SVG.mic;
document.getElementById('btn-circle').innerHTML = SVG.cam;
document.querySelector('label[title="Фото/Файл"]').childNodes[0].replaceWith(Object.assign(document.createElement('span'), { innerHTML: SVG.clip }));
let db = JSON.parse(localStorage.getItem('beseda_db') || '{"users":{},"chats":{},"logs":[],"reports":[]}');
let me = null, activeChatId = null, authMode = 'login';
if (!db.chats['news']) db.chats['news'] = { id: 'news', title: 'Beseda News', isNews: true, msgs: [{ id: 1, from: CREATOR_ID, name: 'Beseda News', text: 'Добро пожаловать в Beseda! Официальный канал новостей и обновлений.', time: '00:00', reacts: { '🔥': 12 } }] };
function saveDB() { localStorage.setItem('beseda_db', JSON.stringify(db)); }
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
        document.getElementById('btn-upd-now').onclick = () => location.reload(true);
        document.getElementById('btn-upd-skip').onclick = () => { document.getElementById('upd-card').style.display = 'none'; checkSession(); };
        return;
      }
    }
  } catch (e) {}
  fill.style.width = '100%'; st.textContent = 'Подключено • v' + APP_VER;
  setTimeout(checkSession, 350);
}
function checkSession() {
  const saved = localStorage.getItem('beseda_session');
  if (saved && db.users[saved]) { me = db.users[saved]; if (me.banned) return alert('Ваш аккаунт заблокирован модерацией.'); if (me.pin) return showPinLock(); openMain(); }
  else document.getElementById('auth-card').style.display = 'block';
}
function showPinLock() {
  document.getElementById('splash').style.display = 'none';
  const lock = document.getElementById('pin-lock'), pad = document.getElementById('pin-pad'), dots = document.querySelectorAll('#pin-dots span');
  lock.style.display = 'flex'; let code = '';
  pad.innerHTML = '';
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
document.getElementById('btn-auth').onclick = () => {
  const uname = document.getElementById('in-user').value.trim().toLowerCase().replace(/^@/, '');
  const pass = document.getElementById('in-pass').value.trim(), err = document.getElementById('auth-err');
  if (uname.length < 3 || pass.length < 3) { err.textContent = 'Минимум 3 символа'; return; }
  if (uname === DEV_USER && pass !== DEV_PASS) { err.textContent = 'Неверный пароль Создателя'; return; }
  const existing = Object.values(db.users).find(u => u.username === uname);
  if (authMode === 'reg') {
    if (existing) { err.textContent = 'Этот @юзернейм уже занят!'; return; }
    const isDev = uname === DEV_USER;
    const newId = isDev ? CREATOR_ID : '#' + (10002 + Object.keys(db.users).length);
    const dispName = document.getElementById('in-name').value.trim() || (isDev ? 'Derek Stealth' : uname);
    me = { id: newId, username: uname, name: dispName, pass, role: isDev ? 'creator' : 'user', theme: 'dark', accent: isDev ? 'red' : 'white', wall: 'none', bio: '', pin: '', banned: false, unlockedColors: [] };
    db.users[me.id] = me; db.chats['fav_' + me.id] = { id: 'fav_' + me.id, title: 'Избранное', isFav: true, msgs: [] };
    saveDB();
  } else {
    if (uname === DEV_USER && !existing) {
      me = { id: CREATOR_ID, username: DEV_USER, name: 'Derek Stealth', pass: DEV_PASS, role: 'creator', theme: 'dark', accent: 'red', wall: 'none', bio: '', pin: '', banned: false, unlockedColors: ['red','green','gold'] };
      db.users[me.id] = me; db.chats['fav_' + me.id] = { id: 'fav_' + me.id, title: 'Избранное', isFav: true, msgs: [] }; saveDB();
    } else if (!existing || existing.pass !== pass) { err.textContent = 'Неверный @юзернейм или пароль'; return; }
    else { me = existing; if (me.banned) { err.textContent = 'Аккаунт заблокирован модерацией'; return; } }
  }
  localStorage.setItem('beseda_session', me.id); openMain();
};
function applyAppearance() {
  document.body.className = `${me.theme === 'light' ? 'theme-light' : 'theme-dark'} accent-${me.accent || 'white'}`;
}
function openMain() {
  applyAppearance();
  document.getElementById('splash').style.display = 'none';
  document.getElementById('main-screen').style.display = 'flex';
  renderChatList();
}
function renderChatList() {
  const list = document.getElementById('chat-list'); list.innerHTML = '';
  const items = [db.chats['news'], db.chats['fav_' + me.id], ...Object.values(db.chats).filter(c => !c.isNews && !c.isFav && c.members && c.members.includes(me.id))];
  items.forEach(c => {
    if (!c) return;
    const last = c.msgs[c.msgs.length - 1];
    let title = c.title, badge = '', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : title[0];
    if (c.isNews) badge = `<span class="moder-badge">✓</span>`;
    if (c.members) {
      const peerId = c.members.find(id => id !== me.id), peer = db.users[peerId];
      if (peer) { title = peer.name; badge = getBadgeHTML(peer); ava = peer.ava ? `<img src="${peer.ava}"/>` : peer.name[0]; }
    }
    const row = document.createElement('div'); row.className = 'chat-row';
    row.innerHTML = `<div class="ava-circle">${ava}</div><div class="chat-meta"><div class="chat-top-row"><span class="chat-title">${title}${badge}</span><span class="chat-time">${last ? last.time : ''}</span></div><div class="chat-preview">${last ? last.text : 'Нет сообщений'}</div></div>`;
    row.onclick = () => openChat(c.id);
    list.appendChild(row);
  });
}
document.getElementById('btn-search-toggle').onclick = () => { const sb = document.getElementById('search-bar'); sb.style.display = sb.style.display === 'none' ? 'block' : 'none'; };
document.getElementById('search-input').oninput = e => {
  const q = e.target.value.trim().toLowerCase().replace(/^@/, ''), res = document.getElementById('search-result'); res.innerHTML = '';
  if (!q) return;
  const found = Object.values(db.users).find(u => u.username === q && u.id !== me.id);
  if (!found) { res.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:4px;">Пользователь @${q} не найден</div>`; return; }
  const row = document.createElement('div'); row.className = 'chat-row';
  row.innerHTML = `<div class="ava-circle">${found.ava ? `<img src="${found.ava}"/>` : found.name[0]}</div><div class="chat-meta"><div class="chat-title">${found.name}${getBadgeHTML(found)}</div><div class="chat-preview">@${found.username} • ID: ${found.id}</div></div>`;
  row.onclick = () => {
    const cid = [me.id, found.id].sort().join('_');
    if (!db.chats[cid]) db.chats[cid] = { id: cid, members: [me.id, found.id], msgs: [] };
    saveDB(); document.getElementById('search-bar').style.display = 'none'; openChat(cid);
  };
  res.appendChild(row);
};
const wallsMap = { none: '#000000', grad1: 'linear-gradient(160deg,#09090b,#1c1917)', grad2: 'linear-gradient(160deg,#090d16,#172554)', grad3: 'linear-gradient(160deg,#180909,#450a0a)' };
function openChat(cid) {
  activeChatId = cid; const c = db.chats[cid], area = document.getElementById('msg-area');
  area.style.background = me.theme === 'light' ? '#f4f4f6' : (wallsMap[me.wall] || '#000000');
  let title = c.title, badge = '', sub = 'в сети', ava = c.isNews ? '<img src="icon.jpg"/>' : c.isFav ? '★' : title[0];
  if (c.isNews) { badge = `<span class="moder-badge">✓</span>`; sub = 'официальный канал'; }
  else if (c.isFav) { sub = 'личные заметки и файлы'; }
  else if (c.members) {
    const peer = db.users[c.members.find(id => id !== me.id)];
    if (peer) { title = peer.name; badge = getBadgeHTML(peer); sub = `@${peer.username} • в сети`; ava = peer.ava ? `<img src="${peer.ava}"/>` : peer.name[0]; }
  }
  document.getElementById('peer-name').textContent = title; document.getElementById('peer-badge').innerHTML = badge;
  document.getElementById('peer-status').textContent = sub; document.getElementById('peer-ava').innerHTML = ava;
  document.getElementById('chat-footer').style.display = (c.isNews && me.id !== CREATOR_ID) ? 'none' : 'flex';
  renderMessages();
  document.getElementById('chat-screen').classList.add('open');
}
function renderMessages() {
  const c = db.chats[activeChatId], area = document.getElementById('msg-area'); area.innerHTML = '';
  const now = Date.now();
  c.msgs = c.msgs.filter(m => !m.exp || m.exp > now);
  c.msgs.forEach(m => {
    const b = document.createElement('div'); b.className = 'msg-bubble' + (m.from === me.id && !c.isNews ? ' me' : '');
    let mediaHTML = '';
    if (m.img) mediaHTML = `<img src="${m.img}" style="max-width:210px;border-radius:10px;display:block;margin-bottom:4px;"/>`;
    else if (m.audio) mediaHTML = `<audio controls src="${m.audio}" style="max-width:210px;height:34px;"></audio>`;
    else if (m.video) mediaHTML = `<video autoplay loop muted playsinline src="${m.video}" class="video-circle"></video>`;
    const rList = Object.entries(m.reacts || {}).map(([k, v]) => `<span class="react-chip">${k} ${v}</span>`).join('');
    b.innerHTML = `${mediaHTML}<div>${m.text || ''}</div><div class="msg-reacts">${rList}</div><div class="msg-info">${m.time}</div>`;
    b.onclick = () => { m.reacts = m.reacts || {}; m.reacts['🔥'] = (m.reacts['🔥'] || 0) + 1; saveDB(); renderMessages(); };
    area.appendChild(b);
  });
  area.scrollTop = area.scrollHeight;
}
function sendMessage(payload) {
  const c = db.chats[activeChatId]; if (!c) return;
  const tm = new Date().toTimeString().slice(0, 5);
  const exp = c.ttl ? Date.now() + c.ttl * 1000 : null;
  c.msgs.push({ id: Date.now(), from: me.id, time: tm, exp, reacts: {}, ...payload });
  saveDB(); renderMessages(); renderChatList();
  if (exp) setTimeout(() => { if (activeChatId === c.id) renderMessages(); }, c.ttl * 1000 + 100);
}
const inMsg = document.getElementById('in-msg'), btnSend = document.getElementById('btn-send');
inMsg.oninput = () => { btnSend.style.display = inMsg.value.trim() ? 'inline-flex' : 'none'; };
btnSend.onclick = () => { if (!inMsg.value.trim()) return; sendMessage({ text: inMsg.value.trim() }); inMsg.value = ''; btnSend.style.display = 'none'; };
document.getElementById('in-file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { sendMessage(f.type.startsWith('image/') ? { img: r.result, text: '' } : { text: `📄 Файл: ${f.name}` }); e.target.value = ''; };
  r.readAsDataURL(f);
};
// Запись голосовых сообщений и видеокружков с мгновенной очисткой буфера
let mediaRec = null, recChunks = [], recType = 'audio';
async function startRec(type) {
  try {
    recType = type; recChunks = [];
    const stream = await navigator.mediaDevices.getUserMedia(type === 'video' ? { audio: true, video: { facingMode: 'user' } } : { audio: true });
    mediaRec = new MediaRecorder(stream);
    mediaRec.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    mediaRec.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(recChunks, { type: type === 'video' ? 'video/webm' : 'audio/webm' });
      const rd = new FileReader();
      rd.onload = () => { sendMessage(type === 'video' ? { video: rd.result, text: '' } : { audio: rd.result, text: 'Голосовое сообщение' }); recChunks = []; };
      rd.readAsDataURL(blob);
    };
    mediaRec.start(); document.getElementById('rec-overlay').style.display = 'block';
  } catch (e) { alert('Разрешите доступ к камере и микрофону в Настройках'); }
}
function stopRec() { if (mediaRec && mediaRec.state !== 'inactive') { mediaRec.stop(); document.getElementById('rec-overlay').style.display = 'none'; } }
['btn-mic', 'btn-circle'].forEach(id => {
  const el = document.getElementById(id), tp = id === 'btn-circle' ? 'video' : 'audio';
  el.onpointerdown = () => startRec(tp); el.onpointerup = stopRec;
});
// Меню чата, свайп назад и Панель Создателя / Модератора
document.getElementById('btn-chat-back').onclick = () => document.getElementById('chat-screen').classList.remove('open');
document.getElementById('btn-chat-menu').onclick = () => { const d = document.getElementById('chat-menu-drop'); d.style.display = d.style.display === 'none' ? 'flex' : 'none'; };
document.getElementById('m-timer').onclick = () => { const s = parseInt(prompt('Автоудаление сообщений (секунд, 0 - выкл):', '10')); if (!isNaN(s)) { db.chats[activeChatId].ttl = s; saveDB(); alert(s ? `Таймер: ${s} сек.` : 'Автоудаление выключено'); } document.getElementById('chat-menu-drop').style.display = 'none'; };
document.getElementById('m-clear').onclick = () => { if (!db.chats[activeChatId].isNews) { db.chats[activeChatId].msgs = []; saveDB(); renderMessages(); renderChatList(); } document.getElementById('chat-menu-drop').style.display = 'none'; };
document.getElementById('m-report').onclick = () => { const r = prompt('Причина жалобы:'); if (r) { db.reports.push({ id: Date.now(), from: me.id, chat: activeChatId, reason: r }); saveDB(); alert('Жалоба отправлена модераторам'); } document.getElementById('chat-menu-drop').style.display = 'none'; };
document.getElementById('btn-settings').onclick = () => { renderSettingsScreen(me, db, () => { saveDB(); applyAppearance(); renderChatList(); }, openAdminPanel); document.getElementById('settings-screen').classList.add('open'); };
document.getElementById('btn-set-back').onclick = () => document.getElementById('settings-screen').classList.remove('open');
document.getElementById('sheet-close').onclick = () => document.getElementById('sub-modal').style.display = 'none';
function openAdminPanel() {
  if (me.id !== CREATOR_ID && me.role !== 'moder') return;
  const isCreator = me.id === CREATOR_ID;
  openSheet(isCreator ? 'Панель Создателя' : 'Панель модерации', `
    <div class="mod-card"><b>Управление по цифровому ID (например #10002)</b>
      <input id="adm-id" placeholder="Введите ID пользователя (#10002)" />
      <div class="btn-row">
        ${isCreator ? `<button class="btn-accent" id="adm-mod">Модератор</button><button class="btn-ghost" id="adm-col">Выдать цвета</button>` : ''}
        <button class="btn-ghost" id="adm-ban" style="color:#ef4444;">Бан / Разбан</button>
      </div>
    </div>
    <div class="mod-card"><b>Активные жалобы (${db.reports.length})</b>${db.reports.map(r => `<small>От ${r.from}: ${r.reason}</small>`).join('') || '<small>Жалоб нет</small>'}</div>
    ${isCreator ? `<div class="mod-card"><b>Журнал действий (Логи)</b>${db.logs.slice(-8).map(l => `<small>${l}</small>`).join('') || '<small>Логи пусты</small>'}</div>` : ''}`);
  const log = txt => { db.logs.push(`${new Date().toTimeString().slice(0,5)} [${me.id}] ${txt}`); saveDB(); };
  if (document.getElementById('adm-mod')) document.getElementById('adm-mod').onclick = () => { const u = db.users[document.getElementById('adm-id').value.trim()]; if (!u) return alert('ID не найден'); u.role = u.role === 'moder' ? 'user' : 'moder'; log(`Изменил роль модератора для ${u.id}`); openAdminPanel(); };
  if (document.getElementById('adm-col')) document.getElementById('adm-col').onclick = () => { const u = db.users[document.getElementById('adm-id').value.trim()]; if (!u) return alert('ID не найден'); u.unlockedColors = ['red','green','gold']; log(`Выдал цвета для ${u.id}`); alert('Цвета открыты!'); };
  document.getElementById('adm-ban').onclick = () => { const u = db.users[document.getElementById('adm-id').value.trim()]; if (!u || u.id === CREATOR_ID) return alert('Нельзя'); u.banned = !u.banned; log(`${u.banned ? 'Заблокировал' : 'Разблокировал'} ${u.id}`); openAdminPanel(); };
}
