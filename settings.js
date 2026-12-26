export const CREATOR_USER = 'derek_stealth';
export const ICONS = {
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z"/></svg>`,
  user: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>`,
  edit: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  lock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`,
  slid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  help: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`,
  bot: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 2v6M8 14h.01M16 14h.01"/></svg>`,
  out: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>`,
  smLock: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`
};
export function showDialog({ title = 'Beseda', text = '', input = false, placeholder = '', defVal = '', confirmText = 'OK', cancelText = '' }) {
  return new Promise(resolve => {
    const mask = document.getElementById('dialog-mask'), inp = document.getElementById('dlg-input'), btns = document.getElementById('dlg-btns');
    document.getElementById('dlg-title').textContent = title; document.getElementById('dlg-text').textContent = text;
    inp.style.display = input ? 'block' : 'none'; inp.placeholder = placeholder; inp.value = defVal; btns.innerHTML = '';
    if (cancelText) { const bC = document.createElement('button'); bC.className = 'btn-ghost'; bC.textContent = cancelText; bC.onclick = () => { mask.style.display = 'none'; resolve(null); }; btns.appendChild(bC); }
    const bO = document.createElement('button'); bO.className = 'btn-accent'; bO.textContent = confirmText;
    bO.onclick = () => { mask.style.display = 'none'; resolve(input ? inp.value.trim() : true); }; btns.appendChild(bO);
    mask.style.display = 'flex'; if (input) setTimeout(() => inp.focus(), 50);
  });
}
export function getBadgeHTML(user) {
  if (!user) return '';
  if (user.username === CREATOR_USER || user.role === 'creator') return `<span class="creator-badge"><img src="icon.jpg" class="creator-3d-icon" />Создатель</span>`;
  if (user.role === 'moder') return `<span class="moder-badge">${ICONS.shield} Модератор</span>`;
  if (user.isBot) return `<span class="moder-badge">БОТ</span>`;
  return '';
}
export function openSheet(title, html) {
  document.getElementById('sheet-title').textContent = title;
  document.getElementById('sheet-body').innerHTML = html;
  document.getElementById('sub-modal').style.display = 'flex';
}
export function renderProfileTab(container, me, onSave, onGoSettings) {
  container.innerHTML = `<div class="settings-body">
    <div class="profile-hero">
      <label class="prof-ava" title="Выбрать фото">${me.ava ? `<img src="${me.ava}"/>` : me.name[0]}<input type="file" id="prof-ava-in" accept="image/*" hidden /></label>
      <div style="font-size:20px;font-weight:800;">${me.name}${getBadgeHTML(me)}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:3px;">@${me.username} • в сети</div>
    </div>
    <div class="peer-actions-grid" style="grid-template-columns:repeat(3,1fr);">
      <label class="peer-act-card">${ICONS.user}<span>Выбрать фото</span><input type="file" id="prof-ava-btn" accept="image/*" hidden /></label>
      <button class="peer-act-card" id="prof-edit-btn">${ICONS.edit}<span>Изменить</span></button>
      <button class="peer-act-card" id="prof-set-btn">${ICONS.slid}<span>Настройки</span></button>
    </div>
    <div class="set-group">
      <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>О себе</small><span>${me.bio || 'Нажмите «Изменить», чтобы рассказать о себе'}</span></div>
      <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Имя пользователя</small><span>@${me.username}</span></div>
    </div>
  </div>`;
  ['prof-ava-in', 'prof-ava-btn'].forEach(id => document.getElementById(id).onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { me.ava = r.result; onSave(); renderProfileTab(container, me, onSave, onGoSettings); }; r.readAsDataURL(f);
  });
  document.getElementById('prof-edit-btn').onclick = async () => {
    const n = await showDialog({ title: 'Имя в чате', input: true, defVal: me.name, confirmText: 'Далее', cancelText: 'Отмена' });
    if (n && n.length >= 2) me.name = n;
    const b = await showDialog({ title: 'О себе', input: true, defVal: me.bio || '', placeholder: 'Описание профиля', confirmText: 'Сохранить', cancelText: 'Пропустить' });
    if (b !== null) me.bio = b;
    onSave(); renderProfileTab(container, me, onSave, onGoSettings);
  };
  document.getElementById('prof-set-btn').onclick = onGoSettings;
}
export function renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport) {
  const isCreator = me.username === CREATOR_USER || me.role === 'creator', isModer = me.role === 'moder';
  const row = (id, ic, title, sub, right = '›') => `<div class="set-row" id="${id}"><div class="set-row-left"><div class="set-row-icon">${ic}</div><div class="set-row-text"><b>${title}</b><span>${sub}</span></div></div><small>${right}</small></div>`;
  container.innerHTML = `<div class="settings-body">
    ${(isCreator || isModer) ? `<div class="set-group">${row('open-admin-row', ICONS.shield, isCreator ? 'Панель Создателя' : 'Панель модерации', 'Тикеты поддержки, жалобы, назначение модеров')}</div>` : ''}
    <div class="set-group">
      ${row('edit-name-row', ICONS.user, 'Имя аккаунта', me.name)}
      ${row('edit-bio-row', ICONS.edit, 'О себе', me.bio || 'Добавить информацию')}
      ${row('toggle-theme-row', ICONS.moon, 'Тема оформления', me.theme === 'light' ? 'Светлая' : 'Тёмная AMOLED')}
      <div class="set-row" style="border-bottom:none;padding-bottom:2px;"><div class="set-row-left"><div class="set-row-icon">${ICONS.slid}</div><div class="set-row-text"><b>Акцентный стиль</b><span>${isCreator ? 'Все стили открыты' : 'Базовый и выданные'}</span></div></div></div>
      <div class="mono-pills" id="color-dots"></div>
      <div class="set-row" style="border-bottom:none;padding-bottom:2px;"><div class="set-row-left"><div class="set-row-icon">${ICONS.moon}</div><div class="set-row-text"><b>Фон переписки</b><span>Обои диалогов</span></div></div></div>
      <div class="wall-grid" id="wall-grid"></div>
    </div>
    <div class="set-group">
      ${row('open-bots-row', ICONS.bot, 'Мои боты (BotFather)', 'Создание и настройка своих ботов')}
      ${row('set-pin-row', ICONS.lock, 'Код-пароль (PIN)', me.pin ? 'Защита активна' : 'Выключен')}
      ${row('set-perms-row', ICONS.slid, 'Разрешения и память', 'Камера, микрофон, буфер доставки')}
      ${row('set-support-row', ICONS.help, 'Задать вопрос', 'Написать в техподдержку Beseda')}
      ${row('set-about-row', ICONS.info, 'О приложении Beseda', 'Версия 1.0.3')}
      ${row('logout-row', ICONS.out, 'Выйти из аккаунта', '@' + me.username, '')}
    </div></div>`;
  const styles = [{ id: 'white', name: 'Монохром', free: true }, { id: 'red', name: 'Рубин', free: false }, { id: 'green', name: 'Изумруд', free: false }, { id: 'gold', name: 'Янтарь', free: false }];
  const walls = [{ id: 'none', css: '#000000' }, { id: 'grad1', css: 'linear-gradient(160deg,#09090b,#1c1917)' }, { id: 'grad2', css: 'linear-gradient(160deg,#090d16,#172554)' }, { id: 'grad3', css: 'linear-gradient(160deg,#180909,#450a0a)' }];
  const cWrap = document.getElementById('color-dots');
  styles.forEach(c => {
    const unlocked = c.free || isCreator || (me.unlockedColors || []).includes(c.id);
    const b = document.createElement('button'); b.className = 'mono-pill' + ((me.accent || 'white') === c.id ? ' active' : '') + (!unlocked ? ' locked' : '');
    b.innerHTML = `${unlocked ? '' : ICONS.smLock}<span>${c.name}</span>`;
    b.onclick = () => { if (!unlocked) return showDialog({ title: 'Доступ ограничен', text: 'Этот стиль выдается Создателем.' }); me.accent = c.id; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); };
    cWrap.appendChild(b);
  });
  const wWrap = document.getElementById('wall-grid');
  walls.forEach(w => {
    const b = document.createElement('div'); b.className = 'wall-box' + ((me.wall || 'none') === w.id ? ' active' : ''); b.style.background = w.css;
    b.onclick = () => { me.wall = w.id; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); };
    wWrap.appendChild(b);
  });
  document.getElementById('edit-name-row').onclick = async () => { const n = await showDialog({ title: 'Имя аккаунта', input: true, defVal: me.name, confirmText: 'Сохранить', cancelText: 'Отмена' }); if (n && n.length >= 2) { me.name = n; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); } };
  document.getElementById('edit-bio-row').onclick = async () => { const b = await showDialog({ title: 'О себе', input: true, defVal: me.bio || '', confirmText: 'Сохранить', cancelText: 'Отмена' }); if (b !== null) { me.bio = b; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); } };
  document.getElementById('toggle-theme-row').onclick = () => { me.theme = me.theme === 'light' ? 'dark' : 'light'; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); };
  document.getElementById('set-pin-row').onclick = async () => {
    if (me.pin) { if (await showDialog({ title: 'Код-пароль', text: 'Отключить защиту PIN-кодом?', confirmText: 'Отключить', cancelText: 'Отмена' })) { me.pin = ''; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); } }
    else { const p = await showDialog({ title: 'Новый PIN-код', text: 'Введите 4 цифры:', input: true, placeholder: '0000', confirmText: 'Установить', cancelText: 'Отмена' }); if (p && /^\d{4}$/.test(p)) { me.pin = p; onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenBots, onOpenSupport); } }
  };
  document.getElementById('set-perms-row').onclick = () => openSheet('Разрешения и память', `<div class="mod-card"><b>Камера и Микрофон</b><small>Используются строго во время записи и отключаются сразу после.</small></div><div class="mod-card"><b>Буфер доставки</b><small>Медиафайлы моментально очищаются после доставки.</small></div><button class="btn-accent" id="req-perm-btn">Проверить доступ</button>`);
  document.getElementById('set-support-row').onclick = onOpenSupport;
  document.getElementById('open-bots-row').onclick = onOpenBots;
  document.getElementById('set-about-row').onclick = () => openSheet('О приложении Beseda', `<div class="about-p"><b>Beseda (Беседа)</b> — современный Android-мессенджер, созданный для быстрого, удобного и приватного общения. Наша задача — предоставить пользователям комфортное цифровое пространство, в котором можно свободно общаться, обмениваться файлами, делиться моментами и сохранять важную информацию без лишнего информационного шума.</div><div class="about-h">Возможности Beseda</div><div class="about-p">В приложении доступны личные переписки, отправка фотографий, видео, документов и других файлов, голосовые сообщения, видеокружки, быстрые реакции, а также отображение статусов «в сети» и «печатает...». Для личных заметок, сохранения важных сообщений и файлов предусмотрен раздел «Избранное».</div><div class="about-h">Приватность и безопасность</div><div class="about-p">Поиск собеседников осуществляется исключительно по точному @юзернейму, что позволяет избежать нежелательных контактов. Для поддержания порядка предусмотрена система жалоб на спам и работа команды модерации. Beseda — пространство для общения. Без лишнего. С заботой о приватности.</div>`);
  document.getElementById('logout-row').onclick = () => { localStorage.removeItem('beseda_session'); location.reload(); };
  if (document.getElementById('open-admin-row')) document.getElementById('open-admin-row').onclick = onOpenAdmin;
}
export function openBotBuilder(me, db, onSave, onOpenChat) {
  const myBots = Object.values(db.users).filter(u => u.isBot && u.owner === me.username);
  const listHTML = myBots.map(b => `<div class="mod-card" style="flex-direction:row;justify-content:space-between;align-items:center;"><div><b>${b.name}</b><br/><small>@${b.username}</small></div><button class="btn-ghost" data-bot="${b.username}" style="padding:6px 10px;">Открыть</button></div>`).join('') || '<small style="color:var(--muted);">У вас пока нет созданных ботов</small>';
  openSheet('Мои боты (BotFather)', `<div class="mod-card"><b>Создать нового бота</b><input id="bot-name" placeholder="Имя бота (например: Помощник)" /><input id="bot-user" placeholder="Юзернейм бота (оканчивается на _bot)" /><input id="bot-welcome" placeholder="Приветственное сообщение на /start" /><button class="btn-accent" id="btn-create-bot">Создать бота</button></div><div style="font-weight:700;margin-top:4px;">Ваши боты (${myBots.length})</div>${listHTML}`);
  document.querySelectorAll('[data-bot]').forEach(b => b.onclick = () => { document.getElementById('sub-modal').style.display = 'none'; onOpenChat(b.dataset.bot); });
  document.getElementById('btn-create-bot').onclick = async () => {
    const name = document.getElementById('bot-name').value.trim();
    let uname = document.getElementById('bot-user').value.trim().toLowerCase().replace(/^@+/, '');
    const welcome = document.getElementById('bot-welcome').value.trim() || 'Привет! Я автоматический бот в Beseda.';
    if (name.length < 2 || uname.length < 4) return showDialog({ title: 'Ошибка', text: 'Введите имя и @юзернейм бота.' });
    if (!uname.endsWith('_bot')) uname += '_bot';
    if (db.users[uname]) return showDialog({ title: 'Занято', text: 'Этот @юзернейм бота уже существует.' });
    db.users[uname] = { username: uname, name, isBot: true, owner: me.username, bio: 'Автоматический бот Beseda', welcome };
    onSave(); openBotBuilder(me, db, onSave, onOpenChat);
  };
}
export function openAdminPanel(me, db, onSave, nowTime, onReplyTicket) {
  if (me.username !== CREATOR_USER && me.role !== 'moder') return;
  const isCreator = me.username === CREATOR_USER;
  const modList = Object.values(db.users).filter(u => u.role === 'moder').map(u => `@${u.username}`).join(', ') || 'Нет';
  const tickets = (db.tickets || []).filter(t => !t.closed);
  const ticketsHTML = tickets.map(t => `<div class="mod-card"><div style="display:flex;justify-content:space-between;"><b>От @${t.from}</b><small>${t.time}</small></div><div style="font-size:13px;">${t.text}</div><div class="btn-row"><button class="btn-accent" data-rep="${t.id}" style="padding:7px;">Ответить</button><button class="btn-ghost" data-cls="${t.id}" style="padding:7px;">Закрыть</button></div></div>`).join('') || '<small style="color:var(--muted);">Новых обращений нет</small>';
  openSheet(isCreator ? 'Панель Создателя' : 'Панель модерации', `
    <div class="mod-card"><b>Управление по @юзернейму</b><small>Модераторы: ${modList}</small>
      <input id="adm-user" placeholder="Введите @юзернейм пользователя" />
      <div class="btn-row">
        ${isCreator ? `<button class="btn-accent" id="adm-mod">Модератор +/-</button><button class="btn-ghost" id="adm-col">Стили</button>` : ''}
        <button class="btn-ghost" id="adm-ban" style="color:#ef4444;">Бан +/-</button>
      </div>
    </div>
    <div style="font-weight:800;margin-top:4px;">Обращения в поддержку (${tickets.length})</div>${ticketsHTML}
    <div class="mod-card"><b>Жалобы (${db.reports.length})</b>${db.reports.map(r => `<small>@${r.from}: ${r.reason}</small>`).join('') || '<small>Жалоб нет</small>'}</div>
    ${isCreator ? `<div class="mod-card"><b>Журнал действий (Логи)</b>${db.logs.slice(-8).map(l => `<small>${l}</small>`).join('') || '<small>Логи пусты</small>'}</div>` : ''}`);
  const log = txt => { db.logs.push(`${nowTime()} [@${me.username}] ${txt}`); onSave(); };
  const getTarget = () => db.users[document.getElementById('adm-user').value.trim().toLowerCase().replace(/^@+/, '')];
  if (document.getElementById('adm-mod')) document.getElementById('adm-mod').onclick = () => {
    const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Пользователь не найден.' });
    u.role = u.role === 'moder' ? 'user' : 'moder'; log(`${u.role === 'moder' ? 'Назначил модератором' : 'Снял модератора'} @${u.username}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket);
  };
  if (document.getElementById('adm-col')) document.getElementById('adm-col').onclick = () => {
    const u = getTarget(); if (!u) return showDialog({ title: 'Ошибка', text: 'Пользователь не найден.' });
    u.unlockedColors = ['red','green','gold']; log(`Открыл эксклюзивные стили для @${u.username}`); showDialog({ title: 'Готово', text: `Стили открыты для @${u.username}` });
  };
  document.getElementById('adm-ban').onclick = () => {
    const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Невозможно применить.' });
    u.banned = !u.banned; log(`${u.banned ? 'Заблокировал' : 'Разблокировал'} @${u.username}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket);
  };
  document.querySelectorAll('[data-rep]').forEach(b => b.onclick = async () => {
    const t = db.tickets.find(x => x.id == b.dataset.rep); if (!t) return;
    const ans = await showDialog({ title: `Ответ для @${t.from}`, text: t.text, input: true, placeholder: 'Текст ответа...', confirmText: 'Отправить', cancelText: 'Отмена' });
    if (ans) { onReplyTicket(t, ans); t.closed = true; log(`Ответил на тикет @${t.from}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); }
  });
  document.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => { const t = db.tickets.find(x => x.id == b.dataset.cls); if (t) { t.closed = true; onSave(); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); } });
}
