import { playTone } from './sound.js';
export const FB_URL = ['https:/', ['beseda-1bfd7-default-rtdb', 'firebaseio', 'com'].join('.')].join('/');
export async function syncProfileCloud(me, db) {
  if (!me || !me.username) return;
  try {
    const safeBio = (me.bio && me.bio !== 'Error') ? me.bio : '';
    const contacts = db && db.chats ? Object.values(db.chats).filter(c => c && !c.isNews && !c.isFav && c.members).map(c => ({ id: c.id, title: c.title || '', type: c.type || '', members: c.members, pinned: Boolean(c.pinned) })) : [];
    const pub = { username: me.username, name: me.name || me.username, pass: me.pass || '', bio: safeBio, role: me.role || 'user', modLevel: Number(me.modLevel) || 0, accent: me.accent || 'white', unlockedColors: me.unlockedColors || [], priv: Boolean(me.priv), banned: Boolean(me.banned), muteUntil: Number(me.muteUntil) || 0, muteReason: me.muteReason || '', ava: me.ava || '', cover: me.cover || '', contacts, lastSeen: Date.now() };
    await fetch(FB_URL + '/users/' + me.username + '.json', { method: 'PUT', body: JSON.stringify(pub) });
  } catch (e) {}
}
export async function findUserCloud(rawQ, db, saveDB) {
  const q = rawQ.trim().toLowerCase().replace(/^@+/, '');
  if (!q) return null;
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(FB_URL + '/users/' + q + '.json?t=' + Date.now(), { signal: ctrl.signal });
    if (r.ok) { const u = await r.json(); if (u && u.username) { db.users[u.username] = { theme: 'dark', wall: 'none', ...db.users[u.username], ...u }; saveDB(); return db.users[u.username]; } }
  } catch (e) {}
  return (db.users[q] && db.users[q].username) ? db.users[q] : null;
}
export function formatPeerStatus(peer, typingUntil = 0) {
  if (typingUntil && Date.now() < typingUntil) return 'печатает...';
  if (!peer) return 'не в сети';
  if (!peer.lastSeen) return '@' + peer.username;
  if (Date.now() - peer.lastSeen < 45000) return 'в сети';
  const d = new Date(peer.lastSeen);
  return 'был(а) в сети в ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
export async function pushCloudPacket(targetUn, packet) {
  try { const pid = Date.now() + '_' + Math.floor(Math.random() * 9999); await fetch(FB_URL + '/inbox/' + targetUn + '/' + pid + '.json', { method: 'PUT', body: JSON.stringify(packet) }); } catch (e) {}
}
export function showBesedaBanner(fromTitle, text, timeStr, onTap) {
  const ban = document.getElementById('beseda-toast');
  if (!ban) return;
  document.getElementById('bt-from').textContent = fromTitle;
  document.getElementById('bt-text').textContent = text;
  document.getElementById('bt-time').textContent = timeStr || new Date().toTimeString().slice(0, 5);
  ban.classList.add('show');
  ban.onclick = () => { ban.classList.remove('show'); if (onTap) onTap(); };
  clearTimeout(ban._t);
  ban._t = setTimeout(() => ban.classList.remove('show'), 4500);
}
export async function pollCloudInbox(me, db, activeChatId, onNewData, onTyping, onOpenChat) {
  if (!me) return;
  try {
    const r = await fetch(FB_URL + '/inbox/' + me.username + '.json?t=' + Date.now());
    if (r.ok) {
      const data = await r.json();
      if (data && typeof data === 'object') {
        await fetch(FB_URL + '/inbox/' + me.username + '.json', { method: 'DELETE' });
        let changed = false;
        for (const p of Object.values(data)) {
          if (!p) continue;
          if (p.type === 'sanction') { me.muteUntil = p.muteUntil || 0; me.muteReason = p.muteReason || ''; changed = true; continue; }
          if (p.type === 'typing') { if (onTyping) onTyping(p.from, p.cid); continue; }
          if (p.type === 'clear') { if (db.chats[p.cid]) { db.chats[p.cid].msgs = []; changed = true; } continue; }
          if (p.type === 'read') { if (db.chats[p.cid]) { db.chats[p.cid].msgs.forEach(m => { if (m.from === me.username) m.read = true; }); changed = true; } continue; }
          if (p.type === 'support_alert') {
            playTone('support'); try { if (navigator.vibrate) navigator.vibrate([150, 70, 150]); } catch (e) {}
            showBesedaBanner('Поддержка Beseda (+1)', 'Новое обращение от @' + p.from + ': ' + p.text, p.time);
            fireNativeNotify('Поддержка Beseda (+1)', 'От @' + p.from + ': ' + p.text);
            continue;
          }
          if ((db.blocked || []).includes(p.from)) continue;
          if (!db.users[p.from]) await findUserCloud(p.from, db, () => {});
          const cid = p.cid || [me.username, p.from].sort().join('_');
          const isSupReply = Boolean(p.isSupportReply);
          const senderName = isSupReply ? 'Поддержка Beseda' : ((db.users[p.from] && db.users[p.from].name) || p.senderName || p.from);
          if (!db.chats[cid]) db.chats[cid] = { id: cid, title: p.chatType === 'dm' ? senderName : (p.chatTitle || senderName), type: p.chatType || 'dm', isSupport: isSupReply, members: p.members || [me.username, p.from], msgs: [], unread: 0 };
          if (!db.chats[cid].msgs.some(m => m.id === p.msg.id)) {
            db.chats[cid].msgs.push(p.msg); db.chats[cid].lastTs = Date.now(); changed = true;
            playTone(isSupReply ? 'support' : 'msg'); try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
            if (activeChatId === cid) pushCloudPacket(p.from, { type: 'read', cid });
            else {
              db.chats[cid].unread = (db.chats[cid].unread || 0) + 1;
              const bodyTxt = p.msg.sticker ? (p.msg.sticker.icon + ' ' + p.msg.sticker.text) : (p.msg.text || 'Медиафайл');
              showBesedaBanner(senderName, bodyTxt, p.msg.time, () => { if (onOpenChat) onOpenChat(cid); });
              fireNativeNotify(senderName, bodyTxt);
            }
          }
        }
        if (changed) onNewData();
      }
    }
  } catch (e) {}
}
export async function initNativeNotifyChannel() {
  try {
    const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) { await LN.requestPermissions(); if (LN.createChannel) await LN.createChannel({ id: 'beseda_msg', name: 'Сообщения Beseda', importance: 5, sound: 'default', vibration: true }); }
    else if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  } catch (e) {}
}
async function fireNativeNotify(title, body) {
  try {
    const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) await LN.schedule({ notifications: [{ id: Math.floor(Math.random() * 90000) + 1000, title, body, channelId: 'beseda_msg', schedule: { at: new Date(Date.now() + 250), allowWhileIdle: true } }] });
    else if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon.jpg' });
  } catch (e) {}
}
