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
export function renderAvaMedia(u, fallback = 'B') {
  if (!u) return fallback;
  if (u.avaVideo) return `<video autoplay loop muted playsinline src="${u.avaVideo}"></video>`;
  if (u.ava) return `<img src="${u.ava}"/>`;
  return (u.name || fallback)[0].toUpperCase();
}
export function openPhotoCropper(file) {
  return new Promise(resolve => {
    const scr = document.getElementById('crop-screen'), cv = document.getElementById('crop-canvas'), ctx = cv.getContext('2d');
    const zm = document.getElementById('crop-zoom'), img = new Image();
    let scale = 1, rot = 0, ox = 0, oy = 0, drag = false, sx = 0, sy = 0;
    const draw = () => {
      ctx.clearRect(0, 0, 260, 260); ctx.save(); ctx.translate(130 + ox, 130 + oy); ctx.rotate(rot * Math.PI / 180);
      const r = Math.max(260 / img.width, 260 / img.height) * scale;
      ctx.drawImage(img, -img.width * r / 2, -img.height * r / 2, img.width * r, img.height * r); ctx.restore();
    };
    img.onload = () => { zm.value = '1'; scr.style.display = 'flex'; draw(); };
    img.src = URL.createObjectURL(file);
    zm.oninput = () => { scale = parseFloat(zm.value); draw(); };
    cv.onpointerdown = e => { drag = true; sx = e.clientX - ox; sy = e.clientY - oy; };
    cv.onpointermove = e => { if (drag) { ox = e.clientX - sx; oy = e.clientY - sy; draw(); } };
    cv.onpointerup = () => drag = false;
    document.getElementById('crop-rot').onclick = () => { rot = (rot + 90) % 360; draw(); };
    document.getElementById('crop-cancel').onclick = () => { scr.style.display = 'none'; resolve(null); };
    document.getElementById('crop-save').onclick = () => { scr.style.display = 'none'; resolve(cv.toDataURL('image/jpeg', 0.86)); };
  });
}
export async function pickAvatarMedia(me, onDone) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*';
  inp.onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.type.startsWith('video/')) {
      if (f.size > 4500000) return showDialog({ title: 'Видео слишком большое', text: 'Выберите короткое видео до 5 секунд.' });
      const rd = new FileReader(); rd.onload = () => { me.avaVideo = rd.result; me.ava = ''; onDone(); }; rd.readAsDataURL(f);
    } else {
      const cropped = await openPhotoCropper(f);
      if (cropped) { me.ava = cropped; me.avaVideo = ''; onDone(); }
    }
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
export function pickCoverImage(me, onDone) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => { me.cover = rd.result; onDone(); }; rd.readAsDataURL(f);
  };
  inp.click();
}
export function renderProfileTab(container, me, onSave, onGoSettings) {
  const covStyle = me.cover ? `background-image:url('${me.cover}')` : `background:linear-gradient(135deg,#18181b,#3f0d12)`;
  container.innerHTML = `<div class="settings-body">
    <div class="profile-hero-covered">
      <div class="cover-banner" style="${covStyle}"><button class="cover-edit-btn" id="prof-cov-btn">Обложка</button></div>
      <div class="prof-ava" id="prof-ava-tap" title="Выбрать фото или видео">${renderAvaMedia(me)}</div>
      <div style="font-size:20px;font-weight:800;cursor:pointer;" id="prof-name-tap">${me.name}${getBadgeHTML(me)}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:3px;">@${me.username} • в сети</div>
    </div>
    <div class="peer-actions-grid" style="grid-template-columns:repeat(3,1fr);">
      <button class="peer-act-card" id="prof-ava-btn">${ICONS.user}<span>Фото / Видео</span></button>
      <button class="peer-act-card" id="prof-edit-btn">${ICONS.edit}<span>Изменить</span></button>
      <button class="peer-act-card" id="prof-set-btn">${ICONS.slid}<span>Настройки</span></button>
    </div>
    <div class="set-group">
      <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>О себе</small><span>${me.bio || 'Нажмите «Изменить», чтобы рассказать о себе'}</span></div>
      <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;"><small>Имя пользователя</small><span>@${me.username}</span></div>
    </div>
  </div>`;
  const refresh = () => { onSave(); renderProfileTab(container, me, onSave, onGoSettings); };
  document.getElementById('prof-cov-btn').onclick = () => pickCoverImage(me, refresh);
  ['prof-ava-tap', 'prof-ava-btn'].forEach(id => document.getElementById(id).onclick = () => pickAvatarMedia(me, refresh));
  document.getElementById('prof-name-tap').onclick = async () => { const n = await showDialog({ title: 'Имя в чате', input: true, defVal: me.name, confirmText: 'Сохранить', cancelText: 'Отмена' }); if (n && n.length >= 2) { me.name = n; refresh(); } };
  document.getElementById('prof-edit-btn').onclick = async () => {
    const n = await showDialog({ title: 'Имя в чате', input: true, defVal: me.name, confirmText: 'Далее', cancelText: 'Отмена' });
    if (n && n.length >= 2) me.name = n;
    const b = await showDialog({ title: 'О себе', input: true, defVal: me.bio || '', placeholder: 'Описание профиля', confirmText: 'Сохранить', cancelText: 'Пропустить' });
    if (b !== null) me.bio = b;
    refresh();
  };
  document.getElementById('prof-set-btn').onclick = onGoSettings;
}
      <input id="adm-user" placeholder="Введите @юзернейм пользователя" />
      <div class="btn-row">${isCreator ? `<button class="btn-accent" id="adm-mod">Модератор +/-</button><button class="btn-ghost" id="adm-col">Стили</button>` : ''}<button class="btn-ghost" id="adm-ban" style="color:#ef4444;">Бан +/-</button></div>
    </div>
    <div style="font-weight:800;margin-top:4px;">Обращения в поддержку (${tickets.length})</div>${ticketsHTML}
    <div class="mod-card"><b>Жалобы (${db.reports.length})</b>${db.reports.map(r => `<small>@${r.from}: ${r.reason}</small>`).join('') || '<small>Жалоб нет</small>'}</div>
    ${isCreator ? `<div class="mod-card"><b>Журнал действий (Логи)</b>${db.logs.slice(-8).map(l => `<small>${l}</small>`).join('') || '<small>Логи пусты</small>'}</div>` : ''}`);
  const log = txt => { db.logs.push(`${nowTime()} [@${me.username}] ${txt}`); onSave(); };
  const getTarget = () => db.users[document.getElementById('adm-user').value.trim().toLowerCase().replace(/^@+/, '')];
  if (document.getElementById('adm-mod')) document.getElementById('adm-mod').onclick = () => { const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Пользователь не найден.' }); u.role = u.role === 'moder' ? 'user' : 'moder'; log(`${u.role === 'moder' ? 'Назначил модератором' : 'Снял модератора'} @${u.username}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); };
  if (document.getElementById('adm-col')) document.getElementById('adm-col').onclick = () => { const u = getTarget(); if (!u) return showDialog({ title: 'Ошибка', text: 'Пользователь не найден.' }); u.unlockedColors = ['red','green','gold']; log(`Открыл эксклюзивные стили для @${u.username}`); showDialog({ title: 'Готово', text: `Стили открыты для @${u.username}` }); };
  document.getElementById('adm-ban').onclick = () => { const u = getTarget(); if (!u || u.username === CREATOR_USER) return showDialog({ title: 'Ошибка', text: 'Невозможно применить.' }); u.banned = !u.banned; log(`${u.banned ? 'Заблокировал' : 'Разблокировал'} @${u.username}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); };
  document.querySelectorAll('[data-rep]').forEach(b => b.onclick = async () => { const t = db.tickets.find(x => x.id == b.dataset.rep); if (!t) return; const ans = await showDialog({ title: `Ответ для @${t.from}`, text: t.text, input: true, placeholder: 'Текст ответа...', confirmText: 'Отправить', cancelText: 'Отмена' }); if (ans) { onReplyTicket(t, ans); t.closed = true; log(`Ответил на тикет @${t.from}`); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); } });
  document.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => { const t = db.tickets.find(x => x.id == b.dataset.cls); if (t) { t.closed = true; onSave(); openAdminPanel(me, db, onSave, nowTime, onReplyTicket); } });
}
