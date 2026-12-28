const GH_API = ['https:/', ['api', 'github', 'com'].join('.'), 'repos', 'petrishkavomid-hub', 'Beseda-', 'contents', ''].join('/');
const APK_URL = ['https:/', 'github.com', 'petrishkavomid-hub', 'Beseda-', 'releases', 'latest', 'download', 'Beseda.apk'].join('/');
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
    if (r.ok) { const j = await r.json(); const d = JSON.parse(decodeUtf8B64(j.content)); if (d.version && isNewerVer(d.version, currentVer)) return d; }
  } catch (e) {}
  return null;
}
export async function downloadAndInstallApk(onProgress) {
  const Cap = window.Capacitor && window.Capacitor.Plugins;
  if (!Cap || !Cap.Filesystem || !Cap.FileOpener) { window.open(APK_URL, '_system'); return; }
  const resp = await fetch(APK_URL + '?t=' + Date.now());
  const total = parseInt(resp.headers.get('content-length') || '0', 10);
  const reader = resp.body.getReader();
  const chunks = []; let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); received += value.length;
    onProgress(total ? Math.min(99, Math.round((received / total) * 100)) : Math.min(95, Math.round(received / 48000)));
  }
  const blob = new Blob(chunks, { type: 'application/vnd.android.package-archive' });
  const base64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
  onProgress(100);
  const saved = await Cap.Filesystem.writeFile({ path: 'Beseda_update.apk', data: base64, directory: 'CACHE' });
  await Cap.FileOpener.openFile({ path: saved.uri, mimeType: 'application/vnd.android.package-archive' });
}
