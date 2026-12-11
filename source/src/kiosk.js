// Mode « tablette murale » : économie de batterie.
//  - écran noir + app figée après X min sans toucher (veille éco) et la nuit
//  - puis extinction réelle de l'écran par Android après Y min (sauf en charge)
//  - réveil au toucher, par la caméra (option) ou à l'arrivée d'un rappel
// Tout reste dans l'app : rien d'extérieur.
import qrcode from './qrcode.js';
const NIGHTS = [['', 'Désactivé'], ['22-6', '22 h → 6 h'], ['23-7', '23 h → 7 h'], ['0-6', 'Minuit → 6 h']];
const AWAKE_MS = 3 * 60000;
const ECOS = [[0, 'Jamais'], [2, '2 min'], [5, '5 min'], [10, '10 min'], [20, '20 min']];
const OFFS = [[0, 'Jamais'], [5, '5 min'], [15, '15 min'], [30, '30 min'], [60, '1 h']];

let started = false, comp = null, overlay = null, clock = null, batEl = null, awakeUntil = 0, darkSince = 0, lastRem = '', bat = null;
let cam = null, video = null, canvas = null, ctx = null, prev = null, camTimer = null;

function nightNow(mode, d) {
  if (!mode) return false;
  const [a, b] = mode.split('-').map(Number);
  const h = d.getHours() + d.getMinutes() / 60;
  return a > b ? (h >= a || h < b) : (h >= a && h < b);
}

function wake() {
  awakeUntil = Date.now() + AWAKE_MS; if (comp) comp.lastAct = Date.now();
  if (window.__allowSleep) { window.__allowSleep = false; if (window.__keepAwake) window.__keepAwake(); }
  tick();
}
const charging = () => !!(bat && bat.charging);

function makeOverlay() {
  overlay = document.createElement('div');
  overlay.id = 'nuit';
  overlay.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;background:#000;z-index:9999;display:none;align-items:center;justify-content:center;flex-direction:column;cursor:none';
  clock = document.createElement('div');
  clock.style.cssText = 'font:600 72px Outfit,sans-serif;color:#2A2A2A;letter-spacing:2px';
  const hint = document.createElement('div');
  hint.textContent = 'Touchez l’écran pour afficher l’app';
  hint.style.cssText = 'font:500 16px Inter,sans-serif;color:#222;margin-top:10px';
  batEl = document.createElement('div');
  batEl.style.cssText = 'font:500 14px Inter,sans-serif;color:#262626;margin-top:18px';
  overlay.append(clock, hint, batEl);
  overlay.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); wake(); }, true);
  document.body.appendChild(overlay);
}

// ---------- Détection de mouvement (image minuscule 32×24, très peu de calcul) ----------
async function camStart() {
  if (cam || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  try {
    cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 160, height: 120, frameRate: { ideal: 3, max: 5 } }, audio: false });
  } catch (e) { cam = null; return; }
  video = document.createElement('video');
  video.muted = true; video.playsInline = true; video.srcObject = cam;
  try { await video.play(); } catch (e) {}
  canvas = document.createElement('canvas'); canvas.width = 32; canvas.height = 24;
  ctx = canvas.getContext('2d', { willReadFrequently: true });
  prev = null;
  camTimer = setInterval(sniff, 800);
}
function camStop() {
  clearInterval(camTimer); camTimer = null; prev = null;
  if (cam) cam.getTracks().forEach((t) => t.stop());
  cam = null; video = null;
}
function sniff() {
  if (!video || video.readyState < 2) return;
  ctx.drawImage(video, 0, 0, 32, 24);
  const d = ctx.getImageData(0, 0, 32, 24).data;
  const cur = new Uint8Array(768);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) cur[j] = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
  if (prev) {
    let n = 0;
    for (let j = 0; j < 768; j++) if (Math.abs(cur[j] - prev[j]) > 22) n++;
    if (n > 30) wake();
  }
  prev = cur;
}

function tick() {
  if (!comp || !overlay) return;
  const st = comp.state;
  const now = new Date(), t = Date.now();
  const busy = window.__busy && window.__busy();
  if (comp.lastAct) awakeUntil = Math.max(awakeUntil, comp.lastAct + AWAKE_MS);
  // nouveau rappel (rendez-vous, poubelles) : on réveille l'écran
  const rk = st.reminder ? st.reminder.key : '';
  if (rk && rk !== lastRem) { lastRem = rk; if (darkSince) { wake(); return; } }
  if (!rk) lastRem = '';
  const night = nightNow(st.nightMode, now) && t > awakeUntil;
  const eco = st.ecoDelay > 0 && t - (comp.lastAct || 0) > st.ecoDelay * 60000;
  const dark = !window.__isPhone && !busy && (night || eco);
  if (dark && !darkSince) darkSince = t;
  if (!dark) darkSince = 0;
  window.__dormant = dark;
  overlay.style.display = dark ? 'flex' : 'none';
  document.documentElement.classList.toggle('dormant', dark);
  if (dark) {
    clock.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    batEl.textContent = bat ? 'Batterie ' + Math.round(bat.level * 100) + ' %' + (bat.charging ? ' · en charge' : '') : '';
    // extinction réelle par Android (le verrou « écran allumé » est rendu), sauf en charge
    const off = st.offDelay > 0 && t - darkSince > st.offDelay * 60000 && !charging();
    if (off && !window.__allowSleep) { window.__allowSleep = true; if (window.__releaseWake) window.__releaseWake(); }
  }
  const wantCam = dark && st.camWake && document.visibilityState === 'visible';
  if (wantCam && !cam) camStart(); else if (!wantCam && cam) camStop();
}

function start(c) {
  started = true; comp = c;
  if (!c.lastAct) c.lastAct = Date.now();
  window.__onBip = () => c.setState({});
  makeOverlay();
  setInterval(tick, 15000);
  // la tablette rallumée au bouton : on repart de l'app éveillée
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (window.__allowSleep || darkSince)) wake(); else tick(); });
  if (navigator.getBattery) navigator.getBattery().then((b) => {
    bat = b;
    const upd = () => { const low = !b.charging && b.level < 0.3; if (low !== !!window.__lowBat) { window.__lowBat = low; c.setState({}); } tick(); };
    b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd); upd();
  }).catch(() => {});
  // l'app ne se recharge pas pour une mise à jour pendant qu'on cuisine ou qu'on saisit quelque chose
  window.__kiosk = { sleep() { awakeUntil = 0; comp.lastAct = 0; tick(); }, cam: () => !!cam };
  window.__busy = () => { const s = comp.state; return !!(s.cook || s.timerRunning || s.addEvt || s.genOpen); };
}

// ---------- Partage de l'installation ----------
let qrCache = { url: '', img: '' };
function shareUrl() {
  let key = '';
  try { key = (JSON.parse(localStorage.getItem('maison.dbx') || '{}') || {}).key || ''; } catch (e) {}
  return location.origin + location.pathname + (key ? '?dbkey=' + encodeURIComponent(key) : '');
}
function qrImg(url) {
  if (qrCache.url === url) return qrCache.img;
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  qrCache = { url, img: q.createDataURL(6, 2) };
  return qrCache.img;
}

export function kioskExtras(c, v) {
  if (!started) start(c);
  else setTimeout(tick, 0);
  const st = c.state, th = v.th;
  const track = (on) => 'width:56px;height:32px;border-radius:16px;border:0;padding:3px;display:flex;flex-shrink:0;' + (on ? 'background:' + th.accent + ';justify-content:flex-end' : 'background:#8A979A;justify-content:flex-start');
  const chip = (on) => 'height:40px;padding:0 14px;border-radius:12px;font-weight:600;font-size:14px;border:0;' + (on ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.soft + ';color:' + th.text);
  const url = shareUrl();
  const say = (t) => (c.toastMsg ? c.toastMsg(t) : c.setState({ toast: t }));
  return {
    ecos: ECOS.map(([k, l]) => ({ label: l, pick: () => c.setState({ ecoDelay: k }), style: chip((st.ecoDelay || 0) === k) })),
    offs: OFFS.map(([k, l]) => ({ label: l, pick: () => c.setState({ offDelay: k }), style: chip((st.offDelay || 0) === k) })),
    batInfo: bat ? Math.round(bat.level * 100) + ' %' + (bat.charging ? ' · en charge' : ' · sur batterie') + (window.__lowBat ? ' · mode léger automatique' : '') : 'inconnue',
    wakeState: window.__isPhone ? 'non (téléphone)' : (window.__wakeState || 'en attente'),
    shareQr: qrImg(url),
    shareHasKey: url.indexOf('dbkey=') > 0,
    shareLink: async () => {
      const text = 'Notre app Maison : ouvre ce lien dans Chrome, puis menu ⋮ → « Ajouter à l’écran d’accueil ».';
      try { if (navigator.share) { await navigator.share({ title: 'App Maison', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); say('Lien copié : colle-le dans un message'); } catch (e) { say(url); }
    },
    canInstall: !!window.__bip,
    installHere: async () => { const e = window.__bip; if (!e) return; window.__bip = null; try { e.prompt(); await e.userChoice; } catch (er) {} c.setState({}); },
    nights: NIGHTS.map(([k, l]) => ({ label: l, pick: () => c.setState({ nightMode: k }), style: chip((st.nightMode || '') === k) })),
    camTrack: track(st.camWake), camPressed: st.camWake ? 'true' : 'false',
    toggleCam: async () => {
      if (!st.camWake) {
        // demande l'autorisation tout de suite (geste de l'utilisateur), puis coupe la caméra
        try { const s = await navigator.mediaDevices.getUserMedia({ video: true }); s.getTracks().forEach((t) => t.stop()); }
        catch (e) { c.setState({ toast: 'Caméra refusée : autorise-la dans les réglages du site' }); return; }
      }
      c.setState({ camWake: !c.state.camWake });
    }
  };
}
