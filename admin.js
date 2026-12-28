import { CREATOR_USER, ICONS, openSheet, showDialog } from './settings.js';
import { FB_URL, findUserCloud, pushCloudPacket } from './cloud.js';
export const MOD_LEVELS = { 1: 'Стажёр', 2: 'Модератор', 3: 'Старший модератор' };
let selectedModLvl = 1;
export function getModLevel(u) {
  if (!u) return 0;
  if (u.username === CREATOR_USER || u.role === 'creator') return 4;
  if (u.role === 'moder') return Number(u.modLevel) || 2;
  return 0;
}
async function pushAdminLog(me, text) {
  const lvl = getModLevel(me) === 4 ? 'Создатель' : (MOD_LEVELS[getModLevel(me)] || 'Модератор');
  const entry = { id: Date.now(), ts: new Date().toTimeString().slice(0, 5), actor: me.username, lvl, text };
  try { await fetch(FB_URL + '/admin_logs/' + entry.id + '.json', { method: 'PUT', body: JSON.stringify(entry) }); } catch (e) {}
}
async function fetchAdminData() {
  const res = { mods: [], tickets: [], reports: [], logs: [] };
  try {
    const [uR, tR, lR] = await Promise.all([
      fetch(FB_URL + '/users.json?t=' + Date.now()),
      fetch(FB_URL + '/support_tickets.json?t=' + Date.now()),
      fetch(FB_URL + '/admin_logs.json?t=' + Date.now())
    ]);
    if (uR.ok) { const uObj = await uR.json(); if (uObj) res.mods = Object.values(uObj).filter(u => u && u.role === 'moder'); }
    if (tR.ok) { const tObj = await tR.json(); if (tObj) res.tickets = Object.values(tObj).filter(t => t && !t.closed).reverse(); }
    if (lR.ok) { const lObj = await lR.json(); if (lObj) res.logs = Object.values(lObj).filter(Boolean).sort((a, b) => b.id - a.id).slice(0, 40); }
  } catch (e) {}
  return res;
}
export async function syncTicketCloud(ticket) { try { await fetch(FB_URL + '/support_tickets/' + ticket.id + '.json', { method: 'PUT', body: JSON.stringify(ticket) }); } catch (e) {} }
export async function syncReportCloud(rep) { try { await fetch(FB_URL + '/admin_reports/' + rep.id + '.json', { method: 'PUT', body: JSON.stringify(rep) }); } catch (e) {} }
export async function openAdminHub(me, db, saveDB, onReplyTicket) {
  const lvl = getModLevel(me);
  if (lvl < 1) return;
  openSheet(lvl === 4 ? 'Панель Создателя' : 'Модерация • ' + MOD_LEVELS[lvl], '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">Загрузка данных из облака...</div>');
  const data = await fetchAdminData();
  const rR = await fetch(FB_URL + '/admin_reports.json?t=' + Date.now()).catch(() => null);
  if (rR && rR.ok) { const rObj = await rR.json(); if (rObj) data.reports = Object.values(rObj).filter(Boolean).reverse(); }
  const seenLogId = Number(localStorage.getItem('beseda_logs_seen') || 0);
  const newLogsCnt = data.logs.filter(l => l.id > seenLogId).length;
  const card = (id, ic, title, sub, cnt = 0) => '<div class="adm-hub-card" id="' + id + '"><div class="adm-hub-ic">' + ic + '</div><div style="flex:1;"><div style="font-size:14px;font-weight:800;">' + title + '</div><div style="font-size:11px;color:var(--muted);margin-top:2px;">' + sub + '</div></div>' + (cnt > 0 ? '<span class="count-pill">' + cnt + '</span>' : '<small style="color:var(--muted);">›</small>') + '</div>';
  openSheet(lvl === 4 ? 'Панель Создателя' : 'Модерация • ' + MOD_LEVELS[lvl],
    '<div class="adm-lvl-pill">Ваш уровень доступа: <b>' + (lvl === 4 ? 'Создатель (Полный)' : 'Уровень ' + lvl + ' — ' + MOD_LEVELS[lvl]) + '</b></div>' +
    (lvl >= 3 ? card('hub-mods', ICONS.shield, 'Модераторы', lvl === 4 ? 'Назначение, снятие и 3 уровня прав' : 'Управление стажёрами и состав', data.mods.length) : '') +
    (lvl >= 2 ? card('hub-users', ICONS.user, 'Пользователи и санкции', 'Временный мут, размут, бан и стили') : '') +
    card('hub-tickets', ICONS.help, 'Обращения в поддержку', 'Ответы пользователям в реальном времени', data.tickets.length) +
    card('hub-reports', ICONS.info, 'Жалобы', 'Проверка нарушений в чатах', data.reports.length) +
    card('hub-logs', ICONS.slid, 'Логи модерации', 'Все действия команды в реальном времени', newLogsCnt)
  );
  if (document.getElementById('hub-mods')) document.getElementById('hub-mods').onclick = () => openModsSection(me, db, saveDB, onReplyTicket);
  if (document.getElementById('hub-users')) document.getElementById('hub-users').onclick = () => openUsersSection(me, db, saveDB, onReplyTicket);
  document.getElementById('hub-tickets').onclick = () => openTicketsSection(me, db, saveDB, data.tickets, onReplyTicket);
  document.getElementById('hub-reports').onclick = () => openReportsSection(me, db, saveDB, data.reports, onReplyTicket);
  document.getElementById('hub-logs').onclick = () => { if (data.logs[0]) localStorage.setItem('beseda_logs_seen', String(data.logs[0].id)); openLogsSection(me, db, saveDB, data.logs, onReplyTicket); };
}
async function openModsSection(me, db, saveDB, onReplyTicket) {
  const lvl = getModLevel(me), data = await fetchAdminData();
  const btnCls = l => (selectedModLvl === l ? 'btn-accent' : 'btn-ghost');
  const listHTML = data.mods.map(m => '<div class="mod-card"><div style="display:flex;justify-content:space-between;align-items:center;"><b>' + m.name + ' (@' + m.username + ')</b><span class="moder-badge blue-mod" style="margin:0;">Ур. ' + (m.modLevel || 2) + ' • ' + (MOD_LEVELS[m.modLevel || 2]) + '</span></div><small>Назначил: @' + (m.modBy || CREATOR_USER) + (m.modDate ? ' • ' + m.modDate : '') + '</small>' + (lvl === 4 || (lvl === 3 && (m.modLevel || 2) === 1) ? '<button class="btn-ghost" data-unmod="' + m.username + '" style="padding:6px;color:#ef4444;margin-top:4px;">Снять права модератора</button>' : '') + '</div>').join('') || '<small style="color:var(--muted);">Назначенных модераторов пока нет</small>';
  openSheet('Модераторы', '<button class="btn-ghost" id="adm-back" style="width:100%;margin-bottom:8px;">‹ Назад в меню</button>' +
    '<div class="mod-card"><b>Назначить модератора</b><input id="mod-un" placeholder="Введите @юзернейм" />' +
    '<div class="btn-row" style="margin-top:6px;"><button class="' + btnCls(1) + '" data-setlvl="1">1: Стажёр</button>' + (lvl === 4 ? '<button class="' + btnCls(2) + '" data-setlvl="2">2: Модер</button><button class="' + btnCls(3) + '" data-setlvl="3">3: Старший</button>' : '') + '</div>' +
    '<small style="margin-top:4px;">1 — Тикеты/жалобы • 2 — Мут/размут • 3 — Бан/стажёры</small></div>' +
    '<div style="font-weight:800;font-size:13px;margin:6px 0;">Действующие модераторы (' + data.mods.length + ')</div>' + listHTML
  );
  document.getElementById('adm-back').onclick = () => openAdminHub(me, db, saveDB, onReplyTicket);
  document.querySelectorAll('[data-setlvl]').forEach(b => b.onclick = async () => {
    selectedModLvl = Number(b.dataset.setlvl);
    const un = document.getElementById('mod-un').value.trim().toLowerCase().replace(/^@+/, '');
    const u = await findUserCloud(un, db, saveDB);
    if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Пользователь @' + un + ' не найден в базе.' });
    u.role = 'moder'; u.modLevel = selectedModLvl; u.modBy = me.username; u.modDate = new Date().toLocaleDateString('ru-RU');
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushAdminLog(me, 'Назначил @' + u.username + ' на уровень ' + selectedModLvl + ' (' + MOD_LEVELS[selectedModLvl] + ')');
    openModsSection(me, db, saveDB, onReplyTicket);
  });
  document.querySelectorAll('[data-unmod]').forEach(b => b.onclick = async () => {
    const u = await findUserCloud(b.dataset.unmod, db, saveDB); if (!u) return;
    u.role = 'user'; u.modLevel = 0;
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushAdminLog(me, 'Снял права модератора с @' + u.username);
    openModsSection(me, db, saveDB, onReplyTicket);
  });
}
async function openUsersSection(me, db, saveDB, onReplyTicket) {
  const lvl = getModLevel(me);
  openSheet('Пользователи и санкции', '<button class="btn-ghost" id="adm-back" style="width:100%;margin-bottom:8px;">‹ Назад в меню</button>' +
    '<div class="mod-card"><b>Управление пользователем</b><input id="usr-un" placeholder="Введите @юзернейм" />' +
    '<div class="btn-row" style="margin-top:6px;"><button class="btn-ghost" id="usr-mute">Мут (время)</button><button class="btn-ghost" id="usr-unmute">Размут</button></div>' +
    (lvl >= 3 ? '<div class="btn-row" style="margin-top:6px;"><button class="btn-ghost" id="usr-ban" style="color:#ef4444;">Бан / Разбан</button>' + (lvl === 4 ? '<button class="btn-ghost" id="usr-styles">Выдать стили</button>' : '') + '</div>' : '') +
    '</div>'
  );
  document.getElementById('adm-back').onclick = () => openAdminHub(me, db, saveDB, onReplyTicket);
  const getTarget = async () => { const un = document.getElementById('usr-un').value.trim().toLowerCase().replace(/^@+/, ''); return un ? await findUserCloud(un, db, saveDB) : null; };
  document.getElementById('usr-mute').onclick = async () => {
    const u = await getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Невозможно применить.' });
    const mins = parseInt(await showDialog({ title: 'Временный мут @' + u.username, text: 'На сколько минут ограничить отправку сообщений?', input: true, defVal: '30', confirmText: 'Далее', cancelText: '✕' }));
    if (isNaN(mins) || mins <= 0) return;
    const reason = await showDialog({ title: 'Причина мута', input: true, defVal: 'Нарушение правил чата', confirmText: 'Выдать мут', cancelText: '✕' }) || 'Нарушение правил';
    u.muteUntil = Date.now() + mins * 60000; u.muteReason = reason;
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushCloudPacket(u.username, { type: 'sanction', muteUntil: u.muteUntil, muteReason: reason });
    await pushAdminLog(me, 'Выдал мут @' + u.username + ' на ' + mins + ' мин. Причина: ' + reason);
    showDialog({ title: 'Готово', text: '@' + u.username + ' ограничен на ' + mins + ' мин.' });
  };
  document.getElementById('usr-unmute').onclick = async () => {
    const u = await getTarget(); if (!u) return showDialog({ title: 'Ошибка', text: 'Пользователь не найден.' });
    u.muteUntil = 0; u.muteReason = '';
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushCloudPacket(u.username, { type: 'sanction', muteUntil: 0, muteReason: '' });
    await pushAdminLog(me, 'Снял мут с @' + u.username);
    showDialog({ title: 'Готово', text: 'Мут с @' + u.username + ' снят.' });
  };
  if (document.getElementById('usr-ban')) document.getElementById('usr-ban').onclick = async () => {
    const u = await getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Невозможно.' });
    u.banned = !u.banned;
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushAdminLog(me, (u.banned ? 'Заблокировал @' : 'Разблокировал @') + u.username);
    showDialog({ title: 'Готово', text: '@' + u.username + (u.banned ? ' заблокирован.' : ' разблокирован.') });
  };
  if (document.getElementById('usr-styles')) document.getElementById('usr-styles').onclick = async () => {
    const u = await getTarget(); if (!u) return showDialog({ title: 'Ошибка', text: 'Не найден.' });
    u.unlockedColors = ['red', 'green', 'gold'];
    await fetch(FB_URL + '/users/' + u.username + '.json', { method: 'PUT', body: JSON.stringify(u) });
    await pushAdminLog(me, 'Открыл эксклюзивные стили для @' + u.username);
    showDialog({ title: 'Готово', text: 'Стили открыты для @' + u.username });
  };
}
function openTicketsSection(me, db, saveDB, tickets, onReplyTicket) {
  const listHTML = tickets.map(t => '<div class="mod-card"><div style="display:flex;justify-content:space-between;"><b>От @' + t.from + '</b><small>' + t.time + '</small></div><div style="font-size:13px;margin:4px 0;">' + t.text + '</div><div class="btn-row"><button class="btn-accent" data-rep="' + t.id + '" style="padding:7px;">Ответить</button><button class="btn-ghost" data-cls="' + t.id + '" style="padding:7px;">Закрыть</button></div></div>').join('') || '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">Активных обращений нет</div>';
  openSheet('Обращения (' + tickets.length + ')', '<button class="btn-ghost" id="adm-back" style="width:100%;margin-bottom:8px;">‹ Назад в меню</button>' + listHTML);
  document.getElementById('adm-back').onclick = () => openAdminHub(me, db, saveDB, onReplyTicket);
  document.querySelectorAll('[data-rep]').forEach(b => b.onclick = async () => {
    const t = tickets.find(x => String(x.id) === b.dataset.rep); if (!t) return;
    const ans = await showDialog({ title: 'Ответ @' + t.from, text: t.text, input: true, confirmText: 'Отправить', cancelText: '✕' });
    if (ans) { onReplyTicket(t, ans); t.closed = true; await syncTicketCloud(t); await pushAdminLog(me, 'Ответил на тикет @' + t.from); openTicketsSection(me, db, saveDB, tickets.filter(x => !x.closed), onReplyTicket); }
  });
  document.querySelectorAll('[data-cls]').forEach(b => b.onclick = async () => {
    const t = tickets.find(x => String(x.id) === b.dataset.cls); if (!t) return;
    t.closed = true; await syncTicketCloud(t); await pushAdminLog(me, 'Закрыл тикет @' + t.from);
    openTicketsSection(me, db, saveDB, tickets.filter(x => !x.closed), onReplyTicket);
  });
}
function openReportsSection(me, db, saveDB, reports, onReplyTicket) {
  const listHTML = reports.map(r => '<div class="mod-card"><div style="display:flex;justify-content:space-between;"><b>От @' + r.from + '</b><small>' + (r.time || '') + '</small></div><div style="font-size:13px;">Чат: ' + r.chat + ' • Причина: ' + r.reason + '</div></div>').join('') || '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">Жалоб пока нет</div>';
  openSheet('Жалобы (' + reports.length + ')', '<button class="btn-ghost" id="adm-back" style="width:100%;margin-bottom:8px;">‹ Назад в меню</button>' + listHTML);
  document.getElementById('adm-back').onclick = () => openAdminHub(me, db, saveDB, onReplyTicket);
}
function openLogsSection(me, db, saveDB, logs, onReplyTicket) {
  const listHTML = logs.map(l => '<div class="mod-card" style="padding:10px 12px;"><div style="display:flex;justify-content:space-between;"><b style="font-size:12px;">@' + l.actor + ' • ' + l.lvl + '</b><small>' + l.ts + '</small></div><div style="font-size:12px;color:var(--muted);margin-top:2px;">' + l.text + '</div></div>').join('') || '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">Логи пока пусты</div>';
  openSheet('Логи в реальном времени', '<button class="btn-ghost" id="adm-back" style="width:100%;margin-bottom:8px;">‹ Назад в меню</button>' + listHTML);
  document.getElementById('adm-back').onclick = () => openAdminHub(me, db, saveDB, onReplyTicket);
}
