import { playTone } from './sound.js';
export const FB_URL = ['https:/', ['beseda-1bfd7-default-rtdb', 'firebaseio', 'com'].join('.')].join('/');
const GH_API = ['https:/', ['api', 'github', 'com'].join('.'), 'repos', 'petrishkavomid-hub', 'Beseda-', 'contents', ''].join('/');
export async function checkAppUpdate(currentVer) {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(GH_API + 'version.json?t=' + Date.now(), { signal: ctrl.signal });
    if (r.ok) { const j = await r.json(); const d = JSON.parse(atob(j.content)); if (d.version && d.version !== currentVer) return d; }
  } catch (e) {}
  return null;
}
export async function syncProfileCloud(me) {
  if (!me || !me.username) return;
  try {
    const safeBio = (me.bio && me.bio !== 'Error') ? me.bio : '';
    const pub = { username: me.username, name: me.name || me.username, bio: safeBio, role: me.role || 'user', priv: Boolean(me.priv), lastSeen: Date.now() };
    await fetch(FB_URL + '/users/' + me.username + '.json', { method: 'PUT', body: JSON.stringify(pub) });
  } catch (e) {}
}
export async function findUserCloud(rawQ, db, saveDB) {
  const q = rawQ.trim().toLowerCase().replace(/^@+/, '');
  if (!q) return null;
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(FB_URL + '/users/' + q + '.json?t=' + Date.now(), { signal: ctrl.signal });
    if (r.ok) {
      const u = await r.json();
      if (u && u.username) { db.users[u.username] = { ...db.users[u.username], ...u }; saveDB(); return db.users[u.username]; }
    }
  } catch (e) {}
  return (db.users[q] && db.users[q].username) ? db.users[q] : null;
}
export function formatPeerStatus(peer) {
  if (!peer) return 'не в сети';
  if (!peer.lastSeen) return '@' + peer.username;
  if (Date.now() - peer.lastSeen < 45000) return 'в сети';
  const d = new Date(peer.lastSeen);
  return 'был(а) в сети в ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
export async function pushCloudPacket(targetUn, packet) {
  try {
    const pid = Date.now() + '_' + Math.floor(Math.random() * 9999);
    await fetch(FB_URL + '/inbox/' + targetUn + '/' + pid + '.json', { method: 'PUT', body: JSON.stringify(packet) });
  } catch (e) {}
}
export async function pollCloudInbox(me, db, activeChatId, onNewData) {
  if (!me) return;
  try {
    const url = FB_URL + '/inbox/' + me.username + '.json?t=' + Date.now();
    const r = await fetch(url);
    if (r.ok) {
      const data = await r.json();
      if (data && typeof data === 'object') {
        await fetch(FB_URL + '/inbox/' + me.username + '.json', { method: 'DELETE' });
        for (const p of Object.values(data)) {
          if (!p) continue;
          if (p.type === 'clear') { if (db.chats[p.cid]) db.chats[p.cid].msgs = []; continue; }
          if (p.type === 'read') { if (db.chats[p.cid]) db.chats[p.cid].msgs.forEach(m => { if (m.from === me.username) m.read = true; }); continue; }
          if ((db.blocked || []).includes(p.from)) continue;
          if (!db.users[p.from]) await findUserCloud(p.from, db, () => {});
          const cid = p.cid || [me.username, p.from].sort().join('_');
          if (!db.chats[cid]) db.chats[cid] = { id: cid, title: p.chatTitle || p.from, type: p.chatType || 'dm', members: p.members || [me.username, p.from], msgs: [], unread: 0 };
          if (!db.chats[cid].msgs.some(m => m.id === p.msg.id)) {
            db.chats[cid].msgs.push(p.msg); db.chats[cid].lastTs = Date.now();
            playTone('msg'); try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
            if (activeChatId === cid) pushCloudPacket(p.from, { type: 'read', cid });
            else { db.chats[cid].unread = (db.chats[cid].unread || 0) + 1; fireNativeNotify(p.chatTitle || p.from, p.msg.text || 'Новое сообщение'); }
          }
        }
        onNewData();
      }
    }
  } catch (e) {}
}
export async function initNativeNotifyChannel() {
  try {
    const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) {
      await LN.requestPermissions();
      if (LN.createChannel) await LN.createChannel({ id: 'beseda_msg', name: 'Сообщения Beseda', importance: 5, sound: 'default', vibration: true });
    } else if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  } catch (e) {}
}
async function fireNativeNotify(title, body) {
  try {
    const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) await LN.schedule({ notifications: [{ id: Math.floor(Math.random() * 90000) + 1000, title, body, channelId: 'beseda_msg', schedule: { at: new Date(Date.now() + 100) } }] });
    else if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon.jpg' });
  } catch (e) {}
}
