import { playTone } from './sound.js';
export const CLOUD_URL = 'https://kvdb.io';
export async function checkAppUpdate(currentVer) {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 2500);
    const r = await fetch('https://githubusercontent.com' + Date.now(), { signal: ctrl.signal });
    if (r.ok) { const d = await r.json(); if (d.version && d.version !== currentVer) return d; }
  } catch (e) {}
  return null;
}
export async function syncProfileCloud(me) {
  if (!me) return;
  try { await fetch(CLOUD_URL + '/user_' + me.username, { method: 'POST', body: JSON.stringify({ username: me.username, name: me.name, bio: me.bio || '', role: me.role, ava: me.ava || '', cover: me.cover || '' }) }); } catch (e) {}
}
export async function findUserCloud(q, db, saveDB) {
  if (db.users[q]) return db.users[q];
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3000);
    const r = await fetch(CLOUD_URL + '/user_' + q, { signal: ctrl.signal });
    if (r.ok) { const u = await r.json(); if (u && u.username) { db.users[u.username] = u; saveDB(); return u; } }
  } catch (e) {}
  return null;
}
export async function pushCloudPacket(targetUn, packet) {
  try {
    const key = CLOUD_URL + '/inbox_' + targetUn;
    let box = []; try { const r = await fetch(key); if (r.ok) box = await r.json(); } catch (e) {}
    if (!Array.isArray(box)) box = []; box.push(packet);
    await fetch(key, { method: 'POST', body: JSON.stringify(box) });
  } catch (e) {}
}
export async function pollCloudInbox(me, db, activeChatId, onNewData) {
  if (!me) return;
  try {
    const key = CLOUD_URL + '/inbox_' + me.username; const r = await fetch(key);
    if (r.ok) {
      const box = await r.json();
      if (Array.isArray(box) && box.length > 0) {
        await fetch(key, { method: 'POST', body: '[]' });
        for (const p of box) {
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
            else { db.chats[cid].unread = (db.chats[cid].unread || 0) + 1; try { if ('Notification' in window && Notification.permission === 'granted') new Notification(p.chatTitle || p.from, { body: p.msg.text || 'Новое сообщение', icon: 'icon.jpg' }); } catch (e) {} }
          }
        }
        onNewData();
      }
    }
  } catch (e) {}
}
