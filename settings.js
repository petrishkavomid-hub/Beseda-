import { isSoundOn, toggleSound } from './sound.js';
export const CREATOR_USER = 'derek_stealth';
export const LANGS = {
  ru: { name: 'Русский', chats: 'Чаты', contacts: 'Контакты', settings: 'Настройки', profile: 'Профиль', fav: 'Избранное', ask: 'Задать вопрос', lang: 'Язык интерфейса', sound: 'Звуки в приложении', soundOn: 'Включены', soundOff: 'Выключены', about: 'О приложении Beseda', out: 'Выйти из аккаунта', msg: 'Сообщение...', accName: 'Имя аккаунта', bio: 'О себе', addBio: 'Добавить информацию', cov: 'Обложка профиля', covSet: 'Установлена', covPick: 'Выбрать картинку', theme: 'Тема оформления', themeL: 'Светлая', themeD: 'Тёмная AMOLED', style: 'Акцентный стиль', wall: 'Фон переписки', pin: 'Код-пароль (PIN)', pinOn: 'Защита активна', pinOff: 'Выключен', perms: 'Разрешения и память', edit: 'Изменить', photoVid: 'Фото / Видео', online: 'в сети', allChats: 'Все чаты', dm: 'Личные', grp: 'Группы и каналы', searchPh: 'Поиск по @юзернейму...' },
  en: { name: 'English', chats: 'Chats', contacts: 'Contacts', settings: 'Settings', profile: 'Profile', fav: 'Saved Messages', ask: 'Ask a Question', lang: 'Language', sound: 'App Sounds', soundOn: 'Enabled', soundOff: 'Muted', about: 'About Beseda', out: 'Log Out', msg: 'Message...', accName: 'Account Name', bio: 'Bio', addBio: 'Add bio', cov: 'Profile Cover', covSet: 'Set', covPick: 'Choose image', theme: 'Theme', themeL: 'Light', themeD: 'Dark AMOLED', style: 'Accent Style', wall: 'Chat Wallpaper', pin: 'Passcode (PIN)', pinOn: 'Active', pinOff: 'Off', perms: 'Permissions & Storage', edit: 'Edit', photoVid: 'Photo / Video', online: 'online', allChats: 'All Chats', dm: 'Private', grp: 'Groups & Channels', searchPh: 'Search by @username...' },
  kk: { name: 'Қазақша', chats: 'Чаттар', contacts: 'Контактілер', settings: 'Баптаулар', profile: 'Профиль', fav: 'Таңдаулы', ask: 'Сұрақ қою', lang: 'Интерфейс тілі', sound: 'Қосымша дыбыстары', soundOn: 'Қосулы', soundOff: 'Өшірулі', about: 'Beseda туралы', out: 'Шығу', msg: 'Хабарлама...', accName: 'Аккаунт аты', bio: 'Өзім туралы', addBio: 'Ақпарат қосу', cov: 'Профиль мұқабасы', covSet: 'Орнатылған', covPick: 'Сурет таңдау', theme: 'Безендіру тақырыбы', themeL: 'Жарық', themeD: 'Қара AMOLED', style: 'Акцент стилі', wall: 'Чат фоны', pin: 'PIN-код', pinOn: 'Қосулы', pinOff: 'Өшірулі', perms: 'Рұқсаттар мен жад', edit: 'Өзгерту', photoVid: 'Фото / Видео', online: 'желіде', allChats: 'Барлық чаттар', dm: 'Жеке', grp: 'Топтар мен арналар', searchPh: '@юзернейм бойынша іздеу...' },
  be: { name: 'Беларуская', chats: 'Чаты', contacts: 'Кантакты', settings: 'Налады', profile: 'Профіль', fav: 'Абранае', ask: 'Задаць пытанне', lang: 'Мова інтэрфейсу', sound: 'Гукі ў праграме', soundOn: 'Уключаны', soundOff: 'Выключаны', about: 'Пра Beseda', out: 'Выйсці', msg: 'Паведамленне...', accName: 'Імя акаўнта', bio: 'Пра сябе', addBio: 'Дадаць інфармацыю', cov: 'Вокладка профілю', covSet: 'Усталявана', covPick: 'Абраць карцінку', theme: 'Тэма афармлення', themeL: 'Светлая', themeD: 'Цёмная AMOLED', style: 'Акцэнтны стыль', wall: 'Фон перапіскі', pin: 'Код-пароль (PIN)', pinOn: 'Абарона актыўная', pinOff: 'Выключаны', perms: 'Дазволы і памяць', edit: 'Змяніць', photoVid: 'Фота / Відэа', online: 'у сетцы', allChats: 'Усе чаты', dm: 'Асабістыя', grp: 'Групы і каналы', searchPh: 'Пошук па @юзернейму...' },
  de: { name: 'Deutsch', chats: 'Chats', contacts: 'Kontakte', settings: 'Einstellungen', profile: 'Profil', fav: 'Gespeichert', ask: 'Frage stellen', lang: 'Sprache', sound: 'App-Töne', soundOn: 'Aktiviert', soundOff: 'Aus', about: 'Über Beseda', out: 'Abmelden', msg: 'Nachricht...', accName: 'Kontoname', bio: 'Über mich', addBio: 'Info hinzufügen', cov: 'Titelbild', covSet: 'Festgelegt', covPick: 'Bild wählen', theme: 'Design', themeL: 'Hell', themeD: 'Dunkel AMOLED', style: 'Akzentstil', wall: 'Chat-Hintergrund', pin: 'PIN-Code', pinOn: 'Aktiv', pinOff: 'Aus', perms: 'Berechtigungen', edit: 'Bearbeiten', photoVid: 'Foto / Video', online: 'online', allChats: 'Alle Chats', dm: 'Privat', grp: 'Gruppen & Kanäle', searchPh: 'Nach @Benutzername suchen...' }
};
export const t = k => (LANGS[localStorage.getItem('beseda_lang') || 'ru'] || LANGS.ru)[k] || LANGS.ru[k] || k;
export function copyUsername(un) {
  const tag = '@' + un.replace(/^@+/, '');
  try { navigator.clipboard.writeText(tag); } catch (e) {}
  showDialog({ title: 'Скопировано', text: tag + ' скопирован в буфер обмена.' });
}
export const ICONS = {
  shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z"/></svg>',
  user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>',
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
  slid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>',
  info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  help: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
  out: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  smLock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>'
};
export function renderAvaMedia(u, fallback = 'B') {
  if (!u) return fallback;
  if (u.avaVideo) return '<video autoplay loop muted playsinline src="' + u.avaVideo + '"></video>';
  if (u.ava) return '<img src="' + u.ava + '"/>';
  return (u.name || u.title || fallback)[0].toUpperCase();
}
export function openPhotoCropper(file, wide = false) {
  return new Promise(resolve => {
    const scr = document.getElementById('crop-screen'), cv = document.getElementById('crop-canvas'), stg = document.getElementById('crop-stage'), rng = document.getElementById('crop-ring'), ctx = cv.getContext('2d');
    const zm = document.getElementById('crop-zoom'), img = new Image();
    cv.width = wide ? 310 : 260; cv.height = wide ? 120 : 260;
    stg.className = 'crop-stage' + (wide ? ' wide' : ''); rng.className = 'crop-ring' + (wide ? ' wide' : '');
    document.getElementById('crop-title').textContent = wide ? 'Редактор обложки' : 'Редактор аватарки';
    let scale = 1, rot = 0, ox = 0, oy = 0, drag = false, sx = 0, sy = 0;
    const draw = () => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.save(); ctx.translate(cv.width / 2 + ox, cv.height / 2 + oy); ctx.rotate(rot * Math.PI / 180); const r = Math.max(cv.width / img.width, cv.height / img.height) * scale; ctx.drawImage(img, -img.width * r / 2, -img.height * r / 2, img.width * r, img.height * r); ctx.restore(); };
    img.onload = () => { zm.value = '1'; scr.style.display = 'flex'; draw(); };
    img.src = URL.createObjectURL(file);
    zm.oninput = () => { scale = parseFloat(zm.value); draw(); };
    cv.onpointerdown = e => { drag = true; sx = e.clientX - ox; sy = e.clientY - oy; };
    cv.onpointermove = e => { if (drag) { ox = e.clientX - sx; oy = e.clientY - sy; draw(); } };
    cv.onpointerup = () => drag = false;
    document.getElementById('crop-rot').onclick = () => { rot = (rot + 90) % 360; draw(); };
    document.getElementById('crop-cancel').onclick = () => { scr.style.display = 'none'; resolve(null); };
    document.getElementById('crop-save').onclick = () => { scr.style.display = 'none'; resolve(cv.toDataURL('image/jpeg', 0.88)); };
  });
}

export async function pickAvatarMedia(targetObj, onDone) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*';
  inp.onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.type.startsWith('video/')) {
      if (f.size > 4500000) return showDialog({ title: 'Видео слишком большое', text: 'Выберите короткое видео до 5 секунд.' });
      const rd = new FileReader(); rd.onload = () => { targetObj.avaVideo = rd.result; targetObj.ava = ''; onDone(); }; rd.readAsDataURL(f);
    } else {
      const cropped = await openPhotoCropper(f, false);
      if (cropped) { targetObj.ava = cropped; targetObj.avaVideo = ''; onDone(); }
    }
  };
  inp.click();
}
export function pickCoverImage(targetObj, onDone) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const cropped = await openPhotoCropper(f, true);
    if (cropped) { targetObj.cover = cropped; onDone(); }
  };
  inp.click();
}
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
  if (user.username === CREATOR_USER || user.role === 'creator') return '<span class="creator-badge"><img src="icon.jpg" class="creator-3d-icon" />Создатель</span>';
  if (user.role === 'moder') return '<span class="moder-badge">' + ICONS.shield + ' Модератор</span>';
  return '';
}
export function openSheet(title, html) {
  document.getElementById('sheet-title').textContent = title;
  document.getElementById('sheet-body').innerHTML = html;
  document.getElementById('sub-modal').style.display = 'flex';
}
export function renderProfileTab(container, me, onSave, onGoSettings) {
  const covStyle = me.cover ? 'background-image:url(\'' + me.cover + '\')' : 'background:linear-gradient(135deg,#050507,#27090c)';
  const safeBio = (me.bio && me.bio !== 'Error') ? me.bio : '';
  container.innerHTML = '<div class="settings-body"><div class="profile-hero-covered"><div class="cover-banner" style="' + covStyle + '"><button class="cover-edit-btn" id="prof-cov-btn">' + t('cov') + '</button></div><div class="prof-ava" id="prof-ava-tap">' + renderAvaMedia(me) + '</div><div style="font-size:20px;font-weight:800;cursor:pointer;" id="prof-name-tap">' + me.name + getBadgeHTML(me) + '</div><div style="font-size:12px;color:var(--muted);margin-top:4px;">@' + me.username + '<button class="copy-pill" id="prof-copy-top">Копировать</button> • <span class="online-dot">' + t('online') + '</span></div></div><div class="peer-actions-grid" style="grid-template-columns:repeat(3,1fr);"><button class="peer-act-card" id="prof-ava-btn">' + ICONS.user + '<span>' + t('photoVid') + '</span></button><button class="peer-act-card" id="prof-edit-btn">' + ICONS.edit + '<span>' + t('edit') + '</span></button><button class="peer-act-card" id="prof-set-btn">' + ICONS.slid + '<span>' + t('settings') + '</span></button></div><div class="set-group"><div class="set-row" id="prof-bio-row" style="cursor:pointer;"><div class="set-row-left"><div class="set-row-text"><small style="color:var(--muted);font-size:11px;">' + t('bio') + '</small><b style="margin-top:2px;">' + (safeBio || t('addBio')) + '</b></div></div><div class="set-row-icon" style="margin-right:0;">' + ICONS.edit + '</div></div><div class="set-row" id="prof-copy-row" style="cursor:pointer;"><div class="set-row-left"><div class="set-row-text"><small style="color:var(--muted);font-size:11px;">Username</small><b style="margin-top:2px;">@' + me.username + '</b></div></div><small>Копировать</small></div></div></div>';
  const refresh = () => { onSave(); renderProfileTab(container, me, onSave, onGoSettings); };
  document.getElementById('prof-cov-btn').onclick = () => pickCoverImage(me, refresh);
  ['prof-ava-tap', 'prof-ava-btn'].forEach(id => document.getElementById(id).onclick = () => pickAvatarMedia(me, refresh));
  document.getElementById('prof-name-tap').onclick = async () => { const n = await showDialog({ title: t('accName'), input: true, defVal: me.name, confirmText: 'OK', cancelText: '✕' }); if (n && n.length >= 2) { me.name = n; refresh(); } };
  document.getElementById('prof-bio-row').onclick = async () => { const b = await showDialog({ title: t('bio'), input: true, defVal: safeBio, confirmText: 'OK', cancelText: '✕' }); if (b !== null) { me.bio = b; refresh(); } };
  ['prof-copy-top', 'prof-copy-row'].forEach(id => document.getElementById(id).onclick = () => copyUsername(me.username));
  document.getElementById('prof-edit-btn').onclick = async () => {
    const n = await showDialog({ title: t('accName'), input: true, defVal: me.name, confirmText: 'Далее', cancelText: '✕' });
    if (n && n.length >= 2) me.name = n;
    const b = await showDialog({ title: t('bio'), input: true, defVal: safeBio, confirmText: 'OK', cancelText: '✕' });
    if (b !== null) me.bio = b;
    refresh();
  };
  document.getElementById('prof-set-btn').onclick = onGoSettings;
}
export function renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenSupport, onRefreshNav) {
  const isCreator = me.username === CREATOR_USER || me.role === 'creator', isModer = me.role === 'moder';
  const admCnt = ((db.tickets || []).filter(t => !t.closed).length) + ((db.reports || []).length);
  const badgeStr = admCnt > 0 ? '<span class="count-pill">' + admCnt + '</span>' : '›';
  const curLang = LANGS[localStorage.getItem('beseda_lang') || 'ru'] || LANGS.ru;
  const safeBio = (me.bio && me.bio !== 'Error') ? me.bio : '';
  const row = (id, ic, title, sub, right = '›') => '<div class="set-row" id="' + id + '"><div class="set-row-left"><div class="set-row-icon">' + ic + '</div><div class="set-row-text"><b>' + title + '</b><span>' + sub + '</span></div></div><small>' + right + '</small></div>';
  container.innerHTML = '<div class="settings-body">' +
    ((isCreator || isModer) ? '<div class="set-group">' + row('open-admin-row', ICONS.shield, isCreator ? 'Панель Создателя' : 'Панель модерации', 'Тикеты, жалобы, модераторы', badgeStr) + '</div>' : '') +
    '<div class="set-group">' +
      row('edit-name-row', ICONS.user, t('accName'), me.name) +
      row('edit-bio-row', ICONS.edit, t('bio'), safeBio || t('addBio')) +
      row('edit-cov-row', ICONS.user, t('cov'), me.cover ? t('covSet') : t('covPick')) +
      row('toggle-priv-row', ICONS.lock, 'Закрытый профиль', me.priv ? 'Включён (данные скрыты от чужих)' : 'Выключен (открыт всем)') +
      row('toggle-theme-row', ICONS.moon, t('theme'), me.theme === 'light' ? t('themeL') : t('themeD')) +
      '<div class="set-row" style="border-bottom:none;padding-bottom:2px;"><div class="set-row-left"><div class="set-row-icon">' + ICONS.slid + '</div><div class="set-row-text"><b>' + t('style') + '</b></div></div></div>' +
      '<div class="mono-pills" id="color-dots"></div>' +
      '<div class="set-row" style="border-bottom:none;padding-bottom:2px;"><div class="set-row-left"><div class="set-row-icon">' + ICONS.moon + '</div><div class="set-row-text"><b>' + t('wall') + '</b></div></div></div>' +
      '<div class="wall-grid" id="wall-grid"></div>' +
    '</div>' +
    '<div class="set-group">' +
      row('set-pin-row', ICONS.lock, t('pin'), me.pin ? t('pinOn') : t('pinOff')) +
      row('set-perms-row', ICONS.slid, t('perms'), 'Zero-Trace • Camera • Mic') +
      row('set-support-row', ICONS.help, t('ask'), 'Beseda Support') +
      row('set-lang-row', ICONS.info, t('lang'), curLang.name) +
      row('set-about-row', ICONS.info, t('about'), 'v1.0.9') +
      row('set-sound-row', ICONS.slid, t('sound'), isSoundOn() ? t('soundOn') : t('soundOff')) +
      row('logout-row', ICONS.out, t('out'), '@' + me.username, '') +
    '</div></div>';

  const styles = [{ id: 'white', name: 'Монохром', free: true }, { id: 'red', name: 'Рубин', free: false }, { id: 'green', name: 'Изумруд', free: false }, { id: 'gold', name: 'Янтарь', free: false }];
  const walls = [{ id: 'none', css: '#000000' }, { id: 'grad1', css: 'linear-gradient(160deg,#09090b,#1c1917)' }, { id: 'grad2', css: 'linear-gradient(160deg,#090d16,#172554)' }, { id: 'grad3', css: 'linear-gradient(160deg,#180909,#450a0a)' }];
  const refresh = () => { onSave(); renderSettingsTab(container, me, db, onSave, onOpenAdmin, onOpenSupport, onRefreshNav); };
  const cWrap = document.getElementById('color-dots');
  styles.forEach(c => { const unlocked = c.free || isCreator || (me.unlockedColors || []).includes(c.id); const b = document.createElement('button'); b.className = 'mono-pill' + ((me.accent || 'white') === c.id ? ' active' : '') + (!unlocked ? ' locked' : ''); b.innerHTML = (unlocked ? '' : ICONS.smLock) + '<span>' + c.name + '</span>'; b.onclick = () => { if (!unlocked) return showDialog({ title: t('style'), text: 'Выдается Создателем.' }); me.accent = c.id; refresh(); }; cWrap.appendChild(b); });
  const wWrap = document.getElementById('wall-grid');
  walls.forEach(w => { const b = document.createElement('div'); b.className = 'wall-box' + ((me.wall || 'none') === w.id ? ' active' : ''); b.style.background = w.css; b.onclick = () => { me.wall = w.id; refresh(); }; wWrap.appendChild(b); });
  document.getElementById('edit-name-row').onclick = async () => { const n = await showDialog({ title: t('accName'), input: true, defVal: me.name, confirmText: 'OK', cancelText: '✕' }); if (n && n.length >= 2) { me.name = n; refresh(); } };
  document.getElementById('edit-bio-row').onclick = async () => { const b = await showDialog({ title: t('bio'), input: true, defVal: safeBio, confirmText: 'OK', cancelText: '✕' }); if (b !== null) { me.bio = b; refresh(); } };
  document.getElementById('edit-cov-row').onclick = () => pickCoverImage(me, refresh);
  document.getElementById('toggle-priv-row').onclick = () => { me.priv = !me.priv; refresh(); };
  document.getElementById('toggle-theme-row').onclick = () => { me.theme = me.theme === 'light' ? 'dark' : 'light'; refresh(); };
  document.getElementById('set-pin-row').onclick = async () => { if (me.pin) { if (await showDialog({ title: t('pin'), text: 'Отключить PIN?', confirmText: 'OK', cancelText: '✕' })) { me.pin = ''; refresh(); } } else { const p = await showDialog({ title: t('pin'), text: '4 цифры:', input: true, placeholder: '0000', confirmText: 'OK', cancelText: '✕' }); if (p && /^\d{4}$/.test(p)) { me.pin = p; refresh(); } } };
  document.getElementById('set-perms-row').onclick = () => openSheet(t('perms'), '<div class="mod-card"><b>Zero-Trace Privacy</b><small>Аватарки, обложки и личные фото хранятся только на вашем устройстве и никогда не попадают на сторонние серверы.</small></div>');
  document.getElementById('set-support-row').onclick = onOpenSupport;
  document.getElementById('set-lang-row').onclick = () => { openSheet(t('lang'), '<div class="set-group">' + Object.entries(LANGS).map(([code, obj]) => '<div class="set-row" data-lng="' + code + '"><b>' + obj.name + '</b><small>' + ((localStorage.getItem('beseda_lang') || 'ru') === code ? '✓' : '') + '</small></div>').join('') + '</div>'); document.querySelectorAll('[data-lng]').forEach(r => r.onclick = () => { localStorage.setItem('beseda_lang', r.dataset.lng); document.getElementById('sub-modal').style.display = 'none'; if (onRefreshNav) onRefreshNav(); refresh(); }); };
  document.getElementById('set-sound-row').onclick = () => { toggleSound(); refresh(); };
  document.getElementById('set-about-row').onclick = () => openSheet(t('about'), '<div class="about-p"><b>Beseda</b> — быстрый и приватный мессенджер.</div>');
  document.getElementById('logout-row').onclick = () => { localStorage.removeItem('beseda_session'); location.reload(); };
  if (document.getElementById('open-admin-row')) document.getElementById('open-admin-row').onclick = onOpenAdmin;
}
export function openAdminPanel(me, db, onSave, nowTime, onReplyTicket) {
  if (me.username !== CREATOR_USER && me.role !== 'moder') return;
  const isCreator = me.username === CREATOR_USER;
  const modList = Object.values(db.users).filter(u => u.role === 'moder').map(u => '@' + u.username).join(', ') || 'Нет';
  const tickets = (db.tickets || []).filter(t => !t.closed);
  const ticketsHTML = tickets.map(t => '<div class="mod-card"><div style="display:flex;justify-content:space-between;"><b>От @' + t.from + '</b><small>' + t.time + '</small></div><div style="font-size:13px;">' + t.text + '</div><div class="btn-row"><button class="btn-accent" data-rep="' + t.id + '" style="padding:7px;">Ответить</button><button class="btn-ghost" data-cls="' + t.id + '" style="padding:7px;">Закрыть</button></div></div>').join('') || '<small style="color:var(--muted);">Новых обращений нет</small>';
  openSheet(isCreator ? 'Панель Создателя' : 'Панель модерации', '<div class="mod-card"><b>Управление по @юзернейму</b><small>Модераторы: ' + modList + '</small><input id="adm-user" placeholder="Введите @юзернейм" /><div class="btn-row">' + (isCreator ? '<button class="btn-accent" id="adm-mod">Модератор +/-</button><button class="btn-ghost" id="adm-col">Стили</button>' : '') + '<button class="btn-ghost" id="adm-ban" style="color:#ef4444;">Бан +/-</button></div></div><div style="font-weight:800;margin-top:4px;">Обращения (' + tickets.length + ')</div>' + ticketsHTML + '<div class="mod-card"><b>Жалобы (' + db.reports.length + ')</b>' + (db.reports.map(r => '<small>@' + r.from + ': ' + r.reason + '</small>').join('') || '<small>Жалоб нет</small>') + '</div>' + (isCreator ? '<div class="mod-card"><b>Логи</b>' + (db.logs.slice(-8).map(l => '<small>' + l + '</small>').join('') || '<small>Пусто</small>') + '</div>' : ''));
  const log = txt => { db.logs.push(nowTime() + ' [@' + me.username + '] ' + txt); onSave(); };
  const getTarget = () => db.users[document.getElementById('adm-user').value.trim().toLowerCase().replace(/^@+/, '')];
  if (document.getElementById('adm-mod')) document.getElementById('adm-mod').onclick = () => { const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Не найден.' }); u.role = u.role === 'moder' ? 'user' : 'moder'; log((u.role === 'moder' ? 'Назначил @' : 'Снял @') + u.username); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); };
  if (document.getElementById('adm-col')) document.getElementById('adm-col').onclick = () => { const u = getTarget(); if (!u) return showDialog({ title: 'Ошибка', text: 'Не найден.' }); u.unlockedColors = ['red','green','gold']; log('Стили для @' + u.username); showDialog({ title: 'Готово', text: 'Стили открыты.' }); };
  document.getElementById('adm-ban').onclick = () => { const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Невозможно.' }); u.banned = !u.banned; log((u.banned ? 'Бан @' : 'Разбан @') + u.username); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); };
  document.querySelectorAll('[data-rep]').forEach(b => b.onclick = async () => { const t = db.tickets.find(x => x.id == b.dataset.rep); if (!t) return; const ans = await showDialog({ title: 'Ответ @' + t.from, text: t.text, input: true, confirmText: 'Отправить', cancelText: '✕' }); if (ans) { onReplyTicket(t, ans); t.closed = true; log('Ответ @' + t.from); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); } });
  document.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => { const t = db.tickets.find(x => x.id == b.dataset.cls); if (t) { t.closed = true; onSave(); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); } });
}
