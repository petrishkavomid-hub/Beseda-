import { CREATOR_USER, ICONS, getBadgeHTML, renderAvaMedia, pickAvatarMedia, renderProfileTab, renderSettingsTab, openBotBuilder, openAdminPanel, openSheet, showDialog } from './settings.js';
import { checkAppUpdate, syncProfileCloud, findUserCloud, pushCloudPacket, pollCloudInbox } from './cloud.js';
import { openMessageActions, startMediaRecord, finishMediaRecord } from './media.js';
const APP_VER = '1.0.4', DEV_PASS = 'beseda777';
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
function saveDB() { localStorage.setItem('beseda_db', JSON.stringify(db)); syncProfileCloud(me); }
setInterval(() => pollCloudInbox(me, db, () => { localStorage.setItem('beseda_db', JSON.stringify(db)); renderChatList(); if (activeChatId) renderMessages(); }), 2500);
async function boot() {
  const fill = document.getElementById('loader-fill'), st = document.getElementById('splash-status');
  fill.style.width = '55%';
  const upd = await checkAppUpdate(APP_VER);
  fill.style.width = '100%';
  if (upd) {
    st.textContent = `Доступна версия v${upd.version}`;
    document.getElementById('upd-ver').textContent = 'v' + upd.version; document.getElementById('upd-notes').textContent = upd.notes || '';
    document.getElementById('upd-card').style.display = 'block';
    document.getElementById('btn-upd-now').onclick = () => window.open('https://github.com', '_system');
    document.getElementById('btn-upd-skip').onclick = () => { document.getElementById('upd-card').style.display = 'none'; checkSession(); };
    return;
  }
  st.textContent = 'Подключено • v' + APP_VER;
  setTimeout(checkSession, 200);
}
