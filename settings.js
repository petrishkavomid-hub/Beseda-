export const CREATOR_ID = '@10001';
const ICONS = {
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z"/></svg>`,
  user: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>`,
  edit: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  lock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`,
  slid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  help: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`,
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
  if (user.id === CREATOR_ID || user.role === 'creator') return `<span class="creator-badge"><img src="icon.jpg" class="creator-3d-icon" />Создатель</span>`;
  if (user.role === 'moder') return `<span class="moder-badge">${ICONS.shield} Модератор</span>`;
  return '';
}
export function renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport) {
  const body = document.getElementById('settings-body'), isCreator = me.id === CREATOR_ID || me.role === 'creator', isModer = me.role === 'moder';
  const row = (id, ic, title, sub, right = '›') => `<div class="set-row" id="${id}"><div class="set-row-left"><div class="set-row-icon">${ic}</div><div class="set-row-text"><b>${title}</b><span>${sub}</span></div></div><small>${right}</small></div>`;
  body.innerHTML = `
    <div class="profile-card">
      <label class="prof-ava" title="Сменить фото">${me.ava ? `<img src="${me.ava}"/>` : me.name[0]}<input type="file" id="set-ava-in" accept="image/*" hidden /></label>
      <div style="flex:1;min-width:0;"><div style="font-size:17px;font-weight:800;">${me.name}${getBadgeHTML(me)}</div><div style="font-size:12px;color:var(--muted);margin-top:2px;">@${me.username} • ID: <b>${me.id}</b></div><div style="font-size:12px;color:var(--muted);margin-top:4px;">${me.bio || 'Описание профиля не заполнено'}</div></div>
    </div>
    ${(isCreator || isModer) ? `<div class="set-group">${row('open-admin-row', ICONS.shield, isCreator ? 'Панель Создателя' : 'Панель модерации', 'Управление пользователями, жалобами и логами')}</div>` : ''}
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
      ${row('set-pin-row', ICONS.lock, 'Код-пароль (PIN)', me.pin ? 'Защита активна' : 'Выключен')}
      ${row('set-perms-row', ICONS.slid, 'Разрешения и память', 'Камера, микрофон, буфер доставки')}
      ${row('set-support-row', ICONS.help, 'Задать вопрос', 'Техподдержка Beseda')}
      ${row('set-about-row', ICONS.info, 'О приложении Beseda', 'Версия 1.0.2')}
      ${row('logout-row', ICONS.out, 'Выйти из аккаунта', '@' + me.username, '')}
    </div>`;
  const styles = [
    { id: 'white', name: 'Монохром', free: true },
    { id: 'red', name: 'Рубин', free: false },
    { id: 'green', name: 'Изумруд', free: false },
    { id: 'gold', name: 'Янтарь', free: false }
  ];
  const walls = [
    { id: 'none', css: '#000000' },
    { id: 'grad1', css: 'linear-gradient(160deg,#09090b,#1c1917)' },
    { id: 'grad2', css: 'linear-gradient(160deg,#090d16,#172554)' },
    { id: 'grad3', css: 'linear-gradient(160deg,#180909,#450a0a)' }
  ];
  const cWrap = document.getElementById('color-dots');
  styles.forEach(c => {
    const unlocked = c.free || isCreator || (me.unlockedColors || []).includes(c.id);
    const b = document.createElement('button');
    b.className = 'mono-pill' + ((me.accent || 'white') === c.id ? ' active' : '') + (!unlocked ? ' locked' : '');
    b.innerHTML = `${unlocked ? '' : ICONS.smLock}<span>${c.name}</span>`;
    b.onclick = () => {
      if (!unlocked) return showDialog({ title: 'Доступ ограничен', text: 'Этот стиль оформления выдается Создателем.' });
      me.accent = c.id; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport);
    };
    cWrap.appendChild(b);
  });
  const wWrap = document.getElementById('wall-grid');
  walls.forEach(w => {
    const b = document.createElement('div');
    b.className = 'wall-box' + ((me.wall || 'none') === w.id ? ' active' : '');
    b.style.background = w.css;
    b.onclick = () => { me.wall = w.id; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); };
    wWrap.appendChild(b);
  });
  document.getElementById('set-ava-in').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { me.ava = r.result; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); }; r.readAsDataURL(f);
  };
  document.getElementById('edit-name-row').onclick = async () => {
    const n = await showDialog({ title: 'Имя аккаунта', input: true, defVal: me.name, confirmText: 'Сохранить', cancelText: 'Отмена' });
    if (n && n.length >= 2) { me.name = n; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); }
  };
  document.getElementById('edit-bio-row').onclick = async () => {
    const b = await showDialog({ title: 'О себе', input: true, defVal: me.bio || '', placeholder: 'Краткое описание профиля', confirmText: 'Сохранить', cancelText: 'Отмена' });
    if (b !== null) { me.bio = b; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); }
  };
  document.getElementById('toggle-theme-row').onclick = () => {
    me.theme = me.theme === 'light' ? 'dark' : 'light'; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport);
  };
  document.getElementById('set-pin-row').onclick = async () => {
    if (me.pin) {
      const ok = await showDialog({ title: 'Код-пароль', text: 'Отключить защиту PIN-кодом при входе?', confirmText: 'Отключить', cancelText: 'Отмена' });
      if (ok) { me.pin = ''; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); }
    } else {
      const p = await showDialog({ title: 'Новый PIN-код', text: 'Введите 4 цифры для защиты входа:', input: true, placeholder: '0000', confirmText: 'Установить', cancelText: 'Отмена' });
      if (p && /^\d{4}$/.test(p)) { me.pin = p; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin, onOpenSupport); }
    }
  };
  document.getElementById('set-perms-row').onclick = () => openSheet('Разрешения и память', `
    <div class="mod-card"><b>Камера и Микрофон</b><small>Используются только в момент удержания кнопки записи и отключаются сразу после отправки.</small></div>
    <div class="mod-card"><b>Буфер доставки</b><small>Медиафайлы и кружки автоматически очищаются из буфера сразу после появления в чате.</small></div>
    <button class="btn-accent" id="req-perm-btn">Проверить доступ (без удержания)</button>`);
  document.getElementById('set-support-row').onclick = onOpenSupport;
  document.getElementById('set-about-row').onclick = () => openSheet('О приложении Beseda', `
    <div class="about-p"><b>Beseda (Беседа)</b> — современный Android-мессенджер, созданный для быстрого, удобного и приватного общения. Наша задача — предоставить пользователям комфортное цифровое пространство, в котором можно свободно общаться, обмениваться файлами, делиться моментами и сохранять важную информацию без лишнего информационного шума.</div>
    <div class="about-h">Возможности Beseda</div>
    <div class="about-p">В приложении доступны личные переписки, отправка фотографий, видео, документов и других файлов, голосовые сообщения, видеокружки, быстрые реакции, а также отображение статусов «в сети» и «печатает...». Для личных заметок, сохранения важных сообщений и файлов предусмотрен раздел «Избранное».</div>
    <div class="about-p">Пользователи могут настраивать аватар, имя, описание профиля, обои чатов и цветовые схемы интерфейса. Дополнительные функции позволяют очищать историю переписки у обоих участников, устанавливать таймер автоматического удаления сообщений и защищать доступ к приложению с помощью PIN-кода.</div>
    <div class="about-h">Приватность и безопасность</div>
    <div class="about-p">Поиск собеседников осуществляется исключительно по точному @юзернейму, что позволяет избежать нежелательных контактов. Система постоянных цифровых ID обеспечивает точную идентификацию аккаунтов внутри платформы. Для поддержания порядка предусмотрена система жалоб на спам и работа команды модерации.</div>
    <div class="about-h">Beseda News и философия</div>
    <div class="about-p">Внутри приложения предусмотрен официальный системный канал Beseda News для публикации новостей, обновлений и правил платформы. Beseda — пространство для общения. Без лишнего. С заботой о приватности.</div>`);
  document.getElementById('logout-row').onclick = () => { localStorage.removeItem('beseda_session'); location.reload(); };
  if (document.getElementById('open-admin-row')) document.getElementById('open-admin-row').onclick = onOpenAdmin;
}
export function openSheet(title, html) {
  document.getElementById('sheet-title').textContent = title;
  document.getElementById('sheet-body').innerHTML = html;
  document.getElementById('sub-modal').style.display = 'flex';
  const rBtn = document.getElementById('req-perm-btn');
  if (rBtn) rBtn.onclick = () => navigator.mediaDevices.getUserMedia({ audio: true, video: true }).then(s => { s.getTracks().forEach(t => t.stop()); showDialog({ title: 'Доступ разрешен', text: 'Камера и микрофон проверены и сразу отключены.' }); }).catch(() => showDialog({ title: 'Внимание', text: 'Разрешите доступ к камере и микрофону в настройках телефона.' }));
}
