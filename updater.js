const GH_API = ['https:/', ['api', 'github', 'com'].join('.'), 'repos', 'petrishkavomid-hub', 'Beseda-', 'contents', ''].join('/');
const APK_URL = ['https:/', 'github.com', 'petrishkavomid-hub', 'Beseda-', 'releases', 'latest', 'download', 'Beseda.apk'].join('/');
const TIPS = [
  'Совет: если вы столкнулись с проблемой — напишите в раздел «Задать вопрос» в меню, поддержка ответит вам лично.',
  'Совет: смахните любое сообщение вправо, чтобы быстро ответить на него с цитатой.',
  'Совет: включите «Закрытый профиль» в настройках, чтобы скрыть описание и статус активности от посторонних.',
  'Совет: вы можете поставить любую картинку из галереи на фон переписки через меню чата.',
  'Совет: аватарка, обложка и описание сохраняются в облаке — при переустановке профиль восстановится сам.'
];
function decodeUtf8B64(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}
function isNewerVer(remote, local) {
  const r = String(remote || '').split('.').map(Number);
  const l = String(local || '').split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((r[i] || 0) > (l[i] || 0)) return true;
    if ((r[i] || 0) < (l[i] || 0)) return false;
  }
  return false;
}
export async function checkAppUpdate(currentVer) {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(GH_API + 'version.json?t=' + Date.now(), { signal: ctrl.signal });
    if (r.ok) {
      const j = await r.json();
      const d = JSON.parse(decodeUtf8B64(j.content));
      if (d.version && isNewerVer(d.version, currentVer)) {
        setTimeout(() => {
          const el = document.getElementById('upd-notes');
          if (!el) return;
          let i = 0; el.style.transition = 'opacity 0.35s ease'; el.textContent = TIPS[0];
          setInterval(() => { el.style.opacity = '0'; setTimeout(() => { i = (i + 1) % TIPS.length; el.textContent = TIPS[i]; el.style.opacity = '1'; }, 350); }, 3600);
        }, 50);
        return d;
      }
    }
  } catch (e) {}
  return null;
}
export async function downloadAndInstallApk(onProgress) {
  const Cap = window.Capacitor && window.Capacitor.Plugins;
  if (!Cap || !Cap.Filesystem || !Cap.FileOpener) { window.open(APK_URL, '_system'); return; }
  let fake = 5;
  const iv = setInterval(() => { if (fake < 92) { fake += 4; onProgress(fake); } }, 350);
  try {
    const dl = await Cap.Filesystem.downloadFile({ url: APK_URL + '?t=' + Date.now(), path: 'Beseda_update.apk', directory: 'CACHE' });
    clearInterval(iv); onProgress(100);
    await Cap.FileOpener.openFile({ path: dl.path, mimeType: 'application/vnd.android.package-archive' });
  } catch (e) { clearInterval(iv); window.open(APK_URL, '_system'); }
}
