import { playTone } from './sound.js';
export const FB_URL = ['https:/', ['beseda-1bfd7-default-rtdb', 'firebaseio', 'com'].join('.')].join('/');
const GH_API = ['https:/', ['api', 'github', 'com'].join('.'), 'repos', 'petrishkavomid-hub', 'Beseda-', 'contents', ''].join('/');
const APK_URL = ['https:/', 'github.com', 'petrishkavomid-hub', 'Beseda-', 'releases', 'latest', 'download', 'Beseda.apk'].join('/');
function decodeBase64Utf8(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}
export async function checkAppUpdate(currentVer) {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(GH_API + 'version.json?t=' + Date.now(), { signal: ctrl.signal });
    if (r.ok) { const j = await r.json(); const d = JSON.parse(decodeBase64Utf8(j.content)); if (d.version && d.version !== currentVer) return d; }
  } catch (e) {}
  return null;
}
export async function downloadAndInstallApk(onProgress) {
  const Cap = window.Capacitor && window.Capacitor.Plugins;
  if (!Cap || !Cap.Filesystem || !Cap.FileOpener) { window.open(APK_URL, '_system'); return; }
  const resp = await fetch(APK_URL + '?t=' + Date.now());
  const total = parseInt(resp.headers.get('content-length') || '0', 10);
  const reader = resp.body.getReader();
  const chunks = []; let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); received += value.length;
    onProgress(total ? Math.min(99, Math.round((received / total) * 100)) : Math.min(95, Math.round(received / 48000)));
  }
  const blob = new Blob(chunks, { type: 'application/vnd.android.package-archive' });
  const base64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
  onProgress(100);
  const saved = await Cap.Filesystem.writeFile({ path: 'Beseda_update.apk', data: base64, directory: 'CACHE' });
  await Cap.FileOpener.openFile({ path: saved.uri, mimeType: 'application/vnd.android.package-archive' });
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
    if (r.ok) { const u = await r.json(); if (u && u.username) { db.users[u.username] = { ...db.users[u.username], ...u }; saveDB(); return db.users[u.username]; } }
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
export async function pollCloudInbox(me, db, activeChatId, onNewData, onTyping) {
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
          if (p.type === 'typing') { if (onTyping) onTyping(p.from, p.cid); continue; }
          if (p.type === 'clear') { if (db.chats[p.cid]) { db.chats[p.cid].msgs = []; changed = true; } continue; }
          if (p.type === 'read') { if (db.chats[p.cid]) { db.chats[p.cid].msgs.forEach(m => { if (m.from === me.username) m.read = true; }); changed = true; } continue; }
          if ((db.blocked || []).includes(p.from)) continue;
          if (!db.users[p.from]) await findUserCloud(p.from, db, () => {});
          const cid = p.cid || [me.username, p.from].sort().join('_');
          const senderName = (db.users[p.from] && db.users[p.from].name) || p.senderName || p.from;
          if (!db.chats[cid]) db.chats[cid] = { id: cid, title: p.chatType === 'dm' ? senderName : (p.chatTitle || senderName), type: p.chatType || 'dm', members: p.members || [me.username, p.from], msgs: [], unread: 0 };
          if (!db.chats[cid].msgs.some(m => m.id === p.msg.id)) {
            db.chats[cid].msgs.push(p.msg); db.chats[cid].lastTs = Date.now(); changed = true;
            playTone('msg'); try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
            if (activeChatId === cid) pushCloudPacket(p.from, { type: 'read', cid });
            else { db.chats[cid].unread = (db.chats[cid].unread || 0) + 1; fireNativeNotify(senderName, p.msg.text || 'Новое сообщение'); }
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
    if (LN) await LN.schedule({ notifications: [{ id: Math.floor(Math.random() * 90000) + 1000, title, body, channelId: 'beseda_msg', schedule: { at: new Date(Date.now() + 100) } }] });
    else if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon.jpg' });
  } catch (e) {}
}
