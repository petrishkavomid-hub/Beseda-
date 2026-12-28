let snowCanvas = null, snowAnim = null, snowActive = false;
const SNOW_API = ['https:/', ['api', 'github', 'com'].join('.'), 'repos', 'petrishkavomid-hub', 'Beseda-', 'contents', 'holiday', 'snow.json'].join('/');


export function setSnow(on) {
  if (on === snowActive) return;
  snowActive = on;
  if (!snowActive) {
    if (snowAnim) cancelAnimationFrame(snowAnim);
    if (snowCanvas) { snowCanvas.remove(); snowCanvas = null; }
    return;
  }
  snowCanvas = document.createElement('canvas');
  snowCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:90;';
  document.body.appendChild(snowCanvas);
  const ctx = snowCanvas.getContext('2d');
  let w = snowCanvas.width = window.innerWidth, h = snowCanvas.height = window.innerHeight;
  window.addEventListener('resize', () => { if (snowCanvas) { w = snowCanvas.width = window.innerWidth; h = snowCanvas.height = window.innerHeight; } });
  const flakes = Array.from({ length: 65 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + 1, d: Math.random() * 1.1 + 0.4, s: Math.random() * 0.6 - 0.3 }));
  function draw() {
    if (!snowCanvas) return;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath();
    for (const f of flakes) {
      ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      f.y += f.d; f.x += f.s + Math.sin(f.y * 0.015) * 0.35;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w) f.x = 0; else if (f.x < 0) f.x = w;
    }
    ctx.fill(); snowAnim = requestAnimationFrame(draw);
  }
  draw();
}
export async function syncHolidaySnow() {
  try {
    const r = await fetch(SNOW_API + '?t=' + Date.now());
    if (r.ok) { const j = await r.json(); const d = JSON.parse(atob(j.content)); setSnow(Boolean(d.snow)); }
  } catch (e) {}
}
