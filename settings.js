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
