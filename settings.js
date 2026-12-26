export const CREATOR_ID = '@10001';
const SHIELD_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z"/></svg>`;
export function showDialog({ title = 'Beseda', text = '', input = false, placeholder = '', defVal = '', confirmText = 'OK', cancelText = '' }) {
  return new Promise(resolve => {
    const mask = document.getElementById('dialog-mask'), inp = document.getElementById('dlg-input'), btns = document.getElementById('dlg-btns');
    document.getElementById('dlg-title').textContent = title;
    document.getElementById('dlg-text').textContent = text;
    inp.style.display = input ? 'block' : 'none';
    inp.placeholder = placeholder; inp.value = defVal;
    btns.innerHTML = '';
    if (cancelText) {
      const bCancel = document.createElement('button'); bCancel.className = 'btn-ghost'; bCancel.textContent = cancelText;
      bCancel.onclick = () => { mask.style.display = 'none'; resolve(null); };
      btns.appendChild(bCancel);
    }
    const bOk = document.createElement('button'); bOk.className = 'btn-accent'; bOk.textContent = confirmText;
    bOk.onclick = () => { mask.style.display = 'none'; resolve(input ? inp.value.trim() : true); };
    btns.appendChild(bOk);
    mask.style.display = 'flex';
    if (input) setTimeout(() => inp.focus(), 50);
  });
}
export function getBadgeHTML(user) {
  if (!user) return '';
  if (user.id === CREATOR_ID || user.role === 'creator') {
    return `<span class="creator-badge"><img src="icon.jpg" class="creator-3d-icon" />Создатель</span>`;
  }
  if (user.role === 'moder') {
    return `<span class="moder-badge">${SHIELD_SVG} Модератор</span>`;
  }
  return '';
}
export function renderSettingsScreen(me, db, onSave, onOpenAdmin) {
  const body = document.getElementById('settings-body');
  const isCreator = me.id === CREATOR_ID || me.role === 'creator';
  const isModer = me.role === 'moder';
  const colors = [
    { id: 'white', hex: '#ffffff', free: true },
    { id: 'red', hex: '#dc2626', free: false },
    { id: 'green', hex: '#16a34a', free: false },
    { id: 'gold', hex: '#d97706', free: false }
  ];
  const walls = [
    { id: 'none', css: '#000000' },
    { id: 'grad1', css: 'linear-gradient(160deg,#09090b,#1c1917)' },
    { id: 'grad2', css: 'linear-gradient(160deg,#090d16,#172554)' },
    { id: 'grad3', css: 'linear-gradient(160deg,#180909,#450a0a)' }
  ];
  body.innerHTML = `
    <div class="profile-card">
      <label class="prof-ava" title="Сменить фото">${me.ava ? `<img src="${me.ava}"/>` : me.name[0]}<input type="file" id="set-ava-in" accept="image/*" hidden /></label>
      <div style="flex:1;min-width:0;">
        <div style="font-size:17px;font-weight:800;">${me.name}${getBadgeHTML(me)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px;">@${me.username} • ID: <b>${me.id}</b></div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">${me.bio || 'Нажмите ниже, чтобы добавить описание о себе'}</div>
      </div>
    </div>
    ${(isCreator || isModer) ? `<div class="set-group"><div class="set-row" id="open-admin-row" style="border:1px solid var(--border);border-radius:16px;"><b style="display:flex;align-items:center;gap:6px;">${SHIELD_SVG} ${isCreator ? 'Панель Создателя' : 'Панель модерации'}</b><small>Управление ›</small></div></div>` : ''}
    <div class="set-group">
      <div class="set-row" id="edit-name-row"><span>Имя в чате</span><small>${me.name} ›</small></div>
      <div class="set-row" id="edit-bio-row"><span>О себе</span><small>${me.bio ? 'Изменить' : 'Добавить'} ›</small></div>
      <div class="set-row" id="toggle-theme-row"><span>Тема оформления</span><small>${me.theme === 'light' ? 'Светлая' : 'Тёмная AMOLED'} ›</small></div>
      <div class="set-row"><span>Акцентный цвет ${isCreator ? '(Все открыты)' : ''}</span></div>
      <div class="color-dots" id="color-dots"></div>
      <div class="set-row"><span>Обои чатов</span></div>
      <div class="wall-grid" id="wall-grid"></div>
    </div>
    <div class="set-group">
      <div class="set-row" id="set-pin-row"><span>PIN-код при входе</span><small>${me.pin ? 'Включен' : 'Выключен'} ›</small></div>
      <div class="set-row" id="set-perms-row"><span>Разрешения приложения</span><small>Камера, Микрофон ›</small></div>
      <div class="set-row" id="set-about-row"><span>О приложении Beseda</span><small>Версия 1.0.1 ›</small></div>
      <div class="set-row" id="logout-row" style="color:#ef4444;"><span>Выйти из аккаунта</span></div>
    </div>`;
  const cWrap = document.getElementById('color-dots');
  colors.forEach(c => {
    const unlocked = c.free || isCreator || (me.unlockedColors || []).includes(c.id);
    const d = document.createElement('div');
    d.className = 'c-dot' + (me.accent === c.id ? ' active' : '') + (!unlocked ? ' locked' : '');
    d.style.background = c.hex;
    d.onclick = async () => {
      if (!unlocked) return showDialog({ title: 'Доступ ограничен', text: 'Этот акцентный цвет выдается Создателем.' });
      me.accent = c.id; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin);
    };
    cWrap.appendChild(d);
  });
  const wWrap = document.getElementById('wall-grid');
  walls.forEach(w => {
    const b = document.createElement('div');
    b.className = 'wall-box' + ((me.wall || 'none') === w.id ? ' active' : '');
    b.style.background = w.css;
    b.onclick = () => { me.wall = w.id; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); };
    wWrap.appendChild(b);
  });
  document.getElementById('set-ava-in').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { me.ava = r.result; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); };
    r.readAsDataURL(f);
  };
  document.getElementById('edit-name-row').onclick = async () => {
    const n = await showDialog({ title: 'Имя в чате', input: true, defVal: me.name, confirmText: 'Сохранить', cancelText: 'Отмена' });
    if (n && n.length >= 2) { me.name = n; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); }
  };
  document.getElementById('edit-bio-row').onclick = async () => {
    const b = await showDialog({ title: 'О себе', input: true, defVal: me.bio || '', placeholder: 'Краткое описание профиля', confirmText: 'Сохранить', cancelText: 'Отмена' });
    if (b !== null) { me.bio = b; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); }
  };
  document.getElementById('toggle-theme-row').onclick = () => {
    me.theme = me.theme === 'light' ? 'dark' : 'light'; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin);
  };
  document.getElementById('set-pin-row').onclick = async () => {
    if (me.pin) {
      const ok = await showDialog({ title: 'PIN-код', text: 'Отключить защиту PIN-кодом при входе?', confirmText: 'Отключить', cancelText: 'Отмена' });
      if (ok) { me.pin = ''; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); }
    } else {
      const p = await showDialog({ title: 'Новый PIN-код', text: 'Введите 4 цифры для защиты входа:', input: true, placeholder: '0000', confirmText: 'Установить', cancelText: 'Отмена' });
      if (p && /^\d{4}$/.test(p)) { me.pin = p; onSave(); renderSettingsScreen(me, db, onSave, onOpenAdmin); }
    }
  };
  document.getElementById('set-perms-row').onclick = () => openSheet('Разрешения', `
    <div class="mod-card"><b>Камера и Микрофон</b><small>Используются для записи голосовых сообщений и видеокружков. Медиа передаются напрямую и моментально удаляются из буфера доставки.</small></div>
    <div class="mod-card"><b>Галерея и Файлы</b><small>Раздельный доступ к фото/видео из галереи и документам.</small></div>
    <button class="btn-accent" id="req-perm-btn">Проверить и разрешить доступ</button>`);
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
  if (rBtn) rBtn.onclick = () => navigator.mediaDevices.getUserMedia({ audio: true, video: true }).then(() => showDialog({ title: 'Готово', text: 'Доступ к камере и микрофону разрешен.' })).catch(() => showDialog({ title: 'Внимание', text: 'Разрешите доступ к камере и микрофону в настройках телефона.' }));
}

