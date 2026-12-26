import { CREATOR_USER, ICONS, renderAvaMedia, pickAvatarMedia, openSheet, showDialog } from './settings.js';
export function openCreateMenu(me, db, saveDB, renderChatList, openChat) {
  openSheet('Создать', '<div class="set-group"><div class="set-row" id="fab-new-dm"><b>Личное сообщение</b><small>Поиск по @юзернейму ›</small></div><div class="set-row" id="fab-new-grp"><b>Создать группу</b><small>Общий чат для друзей ›</small></div><div class="set-row" id="fab-new-chn"><b>Создать канал</b><small>Публичный или частный канал ›</small></div></div>');
  document.getElementById('fab-new-dm').onclick = () => { document.getElementById('sub-modal').style.display = 'none'; document.getElementById('search-bar').style.display = 'block'; document.getElementById('search-input').focus(); };
  document.getElementById('fab-new-grp').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новая группа', input: true, placeholder: 'Название группы', confirmText: 'Далее', cancelText: 'Отмена' });
    if (!title) return;
    const raw = await showDialog({ title: 'Участники', text: 'Введите @юзернеймы через запятую:', input: true, placeholder: '@friend1, @friend2', confirmText: 'Создать', cancelText: 'Отмена' });
    const members = [me.username, ...(raw || '').split(',').map(s => s.trim().toLowerCase().replace(/^@+/, '')).filter(Boolean)];
    const cid = 'grp_' + Date.now();
    db.chats[cid] = { id: cid, title, bio: 'Группа в Beseda', type: 'group', owner: me.username, members: [...new Set(members)], msgs: [{ id: 1, from: me.username, text: 'Группа «' + title + '» создана', time: new Date().toTimeString().slice(0, 5), usersReact: {} }] };
    saveDB(); renderChatList(); openChat(cid);
  };
  document.getElementById('fab-new-chn').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новый канал', input: true, placeholder: 'Название канала', confirmText: 'Далее', cancelText: 'Отмена' });
    if (!title) return;
    const un = await showDialog({ title: 'Ссылка канала', text: 'Придумайте публичный @юзернейм канала:', input: true, placeholder: 'my_channel', confirmText: 'Создать', cancelText: 'Отмена' });
    const cleanUn = (un || 'ch_' + Date.now()).toLowerCase().replace(/^@+/, '');
    const cid = 'chn_' + cleanUn;
    db.chats[cid] = { id: cid, title, username: cleanUn, bio: 'Канал в Beseda', type: 'channel', owner: me.username, members: [me.username], msgs: [{ id: 1, from: me.username, text: 'Канал «' + title + '» запущен', time: new Date().toTimeString().slice(0, 5), usersReact: {} }] };
    saveDB(); renderChatList(); openChat(cid);
  };
}
export function openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat) {
  const body = document.getElementById('peer-profile-body');
  const isOwner = c.isNews ? (me.username === CREATOR_USER || me.role === 'moder') : (c.owner === me.username || me.username === CREATOR_USER);
  const ava = c.isNews ? '<img src="icon.jpg"/>' : renderAvaMedia(c, (c.title || 'B')[0]);
  const subsCount = c.isNews ? Object.keys(db.users).length : (c.members || []).length;
  body.innerHTML = '<div class="profile-hero-covered"><div class="cover-banner"></div><div class="peer-hero-ava" id="ch-ava-tap" style="cursor:pointer;">' + ava + '</div><div style="font-size:20px;font-weight:800;">' + c.title + '<span class="moder-badge">✓</span></div><div style="font-size:12px;color:var(--muted);margin-top:3px;">' + (c.type === 'group' ? subsCount + ' участников' : 'публичный канал • ' + subsCount + ' подписчиков') + '</div></div>' +
    (isOwner ? '<div class="peer-actions-grid" style="grid-template-columns:repeat(3,1fr);"><button class="peer-act-card" id="ch-edit-ava">' + ICONS.user + '<span>Фото</span></button><button class="peer-act-card" id="ch-edit-info">' + ICONS.edit + '<span>Изменить</span></button><button class="peer-act-card" id="ch-del-btn" style="color:#ef4444;">' + ICONS.out + '<span>Удалить</span></button></div>' : '') +
    '<div class="set-group"><div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Описание</small><span>' + (c.bio || 'Описание не заполнено') + '</span></div>' + (c.username ? '<div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Ссылка-приглашение</small><span style="color:#38bdf8;">@' + c.username + '</span></div>' : '') + '<div class="set-row"><b>Администраторы</b><small>@' + (c.owner || CREATOR_USER) + '</small></div></div>';
  if (isOwner) {
    ['ch-ava-tap', 'ch-edit-ava'].forEach(id => document.getElementById(id).onclick = () => pickAvatarMedia(c, () => { saveDB(); onRefreshChat(); openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat); }));
    document.getElementById('ch-edit-info').onclick = async () => {
      const t = await showDialog({ title: 'Название', input: true, defVal: c.title, confirmText: 'Далее', cancelText: 'Отмена' });
      if (t && t.length >= 2) c.title = t;
      const b = await showDialog({ title: 'Описание', input: true, defVal: c.bio || '', confirmText: 'Сохранить', cancelText: 'Пропустить' });
      if (b !== null) c.bio = b;
      saveDB(); onRefreshChat(); openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat);
    };
    document.getElementById('ch-del-btn').onclick = async () => {
      if (c.isNews) return showDialog({ title: 'Запрещено', text: 'Официальный канал нельзя удалить.' });
      if (await showDialog({ title: 'Удаление', text: 'Удалить «' + c.title + '» безвозвратно?', confirmText: 'Удалить', cancelText: 'Отмена' })) { onDeleteChat(c.id); }
    };
  }
  document.getElementById('peer-screen').classList.add('open');
}
