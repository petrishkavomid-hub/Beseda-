import { CREATOR_USER, ICONS, copyUsername, renderAvaMedia, pickAvatarMedia, pickCoverImage, openSheet, showDialog } from './settings.js';
import { renderSharedMediaTabs } from './media.js';
export function openCreateMenu(me, db, saveDB, renderChatList, openChat) {
  openSheet('Создать', '<div class="set-group"><div class="set-row" id="cr-grp"><div class="set-row-left"><div class="set-row-icon">' + ICONS.user + '</div><div class="set-row-text"><b>Новая группа</b><span>Общение нескольких участников</span></div></div><small>›</small></div><div class="set-row" id="cr-chn"><div class="set-row-left"><div class="set-row-icon">' + ICONS.edit + '</div><div class="set-row-text"><b>Новый канал</b><span>Публикация постов для подписчиков</span></div></div><small>›</small></div></div>');
  document.getElementById('cr-grp').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новая группа', text: 'Название группы:', input: true, confirmText: 'Создать', cancelText: '✕' });
    if (!title || title.length < 2) return;
    const id = 'grp_' + Date.now();
    db.chats[id] = { id, title, type: 'group', owner: me.username, members: [me.username], bio: 'Группа в Beseda', msgs: [], lastTs: Date.now() };
    saveDB(); renderChatList(); openChat(id);
  };
  document.getElementById('cr-chn').onclick = async () => {
    document.getElementById('sub-modal').style.display = 'none';
    const title = await showDialog({ title: 'Новый канал', text: 'Название канала:', input: true, confirmText: 'Далее', cancelText: '✕' });
    if (!title || title.length < 2) return;
    const rawUn = await showDialog({ title: 'Публичная ссылка', text: 'Придумайте @юзернейм канала:', input: true, placeholder: 'my_channel', confirmText: 'Создать', cancelText: '✕' });
    const un = (rawUn || ('ch_' + Date.now())).toLowerCase().replace(/[^a-z0-9_]/g, '');
    const id = 'chn_' + Date.now();
    db.chats[id] = { id, title, username: un, type: 'channel', owner: me.username, members: [me.username], bio: 'Канал в Beseda', msgs: [], lastTs: Date.now() };
    saveDB(); renderChatList(); openChat(id);
  };
}
export function openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat) {
  const body = document.getElementById('peer-profile-body');
  const isOwner = c.isNews ? (me.username === CREATOR_USER) : (c.owner === me.username || me.username === CREATOR_USER);
  const ava = c.isNews ? '<img src="icon.jpg"/>' : renderAvaMedia(c, (c.title || 'B')[0]);
  const covStyle = c.cover ? 'background-image:url(\'' + c.cover + '\')' : 'background:linear-gradient(135deg,#050507,#27090c)';
  const membersList = (c.members || []).map(un => { const u = db.users[un]; return '<div class="set-row"><b>' + (u ? u.name : un) + '</b><small>@' + un + (un === c.owner ? ' • владелец' : '') + '</small></div>'; }).join('');
  body.innerHTML = '<div class="profile-hero-covered"><div class="cover-banner" style="' + covStyle + '">' + (isOwner ? '<button class="cover-edit-btn" id="ch-cov-btn">Обложка</button>' : '') + '</div><div class="peer-hero-ava" id="ch-ava-tap" style="cursor:' + (isOwner ? 'pointer' : 'default') + ';">' + ava + '</div><div style="font-size:19px;font-weight:800;">' + c.title + '</div><div style="font-size:12px;color:var(--muted);margin-top:3px;">' + (c.type === 'channel' ? 'Канал' : 'Группа') + (c.username ? ' • @' + c.username : '') + '</div></div>' +
    (isOwner ? '<div class="peer-actions-grid" style="grid-template-columns:repeat(3,1fr);"><button class="peer-act-card" id="ch-ava-btn">' + ICONS.user + '<span>Фото / Видео</span></button><button class="peer-act-card" id="ch-edit-btn">' + ICONS.edit + '<span>Изменить</span></button><button class="peer-act-card" id="ch-del-btn" style="color:#ef4444;">' + ICONS.out + '<span>Удалить</span></button></div>' : '') +
    '<div class="set-group"><div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Описание</small><span>' + (c.bio || 'Описание не указано') + '</span></div>' + (c.username ? '<div class="set-row" id="ch-copy-un" style="cursor:pointer;"><div class="set-row-left"><div class="set-row-text"><b>@' + c.username + '</b><span>Нажмите, чтобы скопировать ссылку</span></div></div><small>Копировать</small></div>' : '') + '</div>' +
    (c.type === 'group' ? '<div class="set-group"><div class="set-row" id="ch-add-mem" style="cursor:pointer;"><b>+ Добавить участника по @юзернейму</b><small>›</small></div>' + membersList + '</div>' : '') +
    '<div id="ch-shared-box"></div>';
  renderSharedMediaTabs(document.getElementById('ch-shared-box'), c);
  if (document.getElementById('ch-copy-un')) document.getElementById('ch-copy-un').onclick = () => copyUsername(c.username);
  if (isOwner) {
    const upd = () => { saveDB(); onRefreshChat(); openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat); };
    document.getElementById('ch-cov-btn').onclick = () => pickCoverImage(c, upd);
    ['ch-ava-tap', 'ch-ava-btn'].forEach(id => document.getElementById(id).onclick = () => pickAvatarMedia(c, upd));
    document.getElementById('ch-edit-btn').onclick = async () => {
      const nt = await showDialog({ title: 'Название', input: true, defVal: c.title, confirmText: 'Далее', cancelText: '✕' });
      if (nt && nt.length >= 2) c.title = nt;
      const nb = await showDialog({ title: 'Описание', input: true, defVal: c.bio || '', confirmText: 'OK', cancelText: '✕' });
      if (nb !== null) c.bio = nb;
      upd();
    };
    document.getElementById('ch-del-btn').onclick = async () => { if (c.isNews) return showDialog({ title: 'Ошибка', text: 'Официальный канал нельзя удалить.' }); if (await showDialog({ title: 'Удаление', text: 'Удалить навсегда?', confirmText: 'Удалить', cancelText: '✕' })) onDeleteChat(c.id); };
  }
  if (document.getElementById('ch-add-mem')) document.getElementById('ch-add-mem').onclick = async () => { const un = (await showDialog({ title: 'Добавить участника', text: 'Введите @юзернейм:', input: true, confirmText: 'Добавить', cancelText: '✕' }) || '').toLowerCase().replace(/^@+/, ''); if (un && !c.members.includes(un)) { c.members.push(un); saveDB(); openChannelOrGroupProfile(c, me, db, saveDB, onRefreshChat, onDeleteChat); } };
  document.getElementById('peer-screen').classList.add('open');
}
