import os, re, json, shutil, time, zipfile
from PIL import Image, ImageDraw

ROOT = '/home/claude/app'
SRC = ROOT + '/src/Main.app.html'
DIST = ROOT + '/dist'
NM = '/home/claude/build/node_modules'
VERSION = time.strftime('%Y%m%d-%H%M%S')

shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(DIST + '/fonts'); os.makedirs(DIST + '/icons')
s = open(SRC, encoding='utf-8').read()

css = s[s.index('<style>', s.index('<helmet>')) + 7: s.index('</style>', s.index('<helmet>'))]
tpl = s[s.index('</helmet>') + 9: s.index('</x-dc>')]
tpl = tpl.replace('overflow:hidden;position:relative;border-radius:28px', 'overflow:hidden;position:relative', 1)
m = re.search(r'<script type="text/x-dc" data-dc-script[^>]*>(.*?)</script>', s, re.S)
logic = m.group(1)

# fonts
fcss = []
for fam, weights in (('outfit', (400, 500, 600, 700)), ('inter', (400, 500, 600, 700))):
    for w in weights:
        c = open(f'{NM}/@fontsource/{fam}/{w}.css', encoding='utf-8').read()
        blocks = re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', c, re.S)
        for name, block in blocks:
            if not (name.endswith(f'latin-{w}-normal') or name.endswith(f'latin-ext-{w}-normal')):
                continue
            fn = name + '.woff2'
            shutil.copy(f'{NM}/@fontsource/{fam}/files/{fn}', f'{DIST}/fonts/{fn}')
            block = re.sub(r'src: [^;]+;', f"src: url(fonts/{fn}) format('woff2');", block)
            fcss.append(block)
if not fcss:  # format @fontsource changé : on reprend les polices déjà publiées
    REF = '/home/claude/app-maison/docs'
    for fn in os.listdir(REF + '/fonts'):
        shutil.copy(REF + '/fonts/' + fn, DIST + '/fonts/' + fn)
    fcss = [open(REF + '/fonts.css', encoding='utf-8').read()]
open(DIST + '/fonts.css', 'w').write('\n'.join(fcss))

shutil.copy(NM + '/preact/dist/preact.module.js', DIST + '/preact.module.js')
for f in ('runtime.js', 'season.js', 'phone.js', 'sync.js', 'kiosk.js', 'qrcode.js', 'health.js', 'recipes.js', 'dishart.js'):
    shutil.copy(ROOT + '/src/' + f, DIST + '/' + f)
phone_tpl = open(ROOT + '/src/phone.html', encoding='utf-8').read().replace('<!--FX-->', open(ROOT + '/src/fx.html', encoding='utf-8').read())

app = ("import { h, render } from './preact.module.js';\n"
       "import { DCLogic, boot } from './runtime.js';\n"
       "import { seasonExtras } from './season.js';\n"
       "import { phoneExtras } from './phone.js';\n"
       "import { createSync } from './sync.js';\n"
       "import EXTRA_RECIPES from './recipes.js';\n"
       "import './dishart.js';\n"
       "window.__EXTRA_RECIPES = EXTRA_RECIPES;\n"
       + logic +
       "\nconst TEMPLATE = " + json.dumps(tpl, ensure_ascii=False) + ";\n"
       "const PHONE = " + json.dumps(phone_tpl, ensure_ascii=False) + ";\n"
       "boot(h, render, Component, TEMPLATE, PHONE, seasonExtras, phoneExtras, createSync);\n")
open(DIST + '/app.js', 'w', encoding='utf-8').write(app)

index = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#17262B">
<meta name="robots" content="noindex, nofollow">
<meta name="mobile-web-app-capable" content="yes">
<script>
(function(){{try{{
  var inApp=function(){{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||document.fullscreenElement||document.webkitFullscreenElement;}};
  var go=function(){{
    if(inApp()||Math.min(innerWidth,innerHeight)<560)return;
    var el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;
    if(f){{try{{var r=f.call(el,{{navigationUI:'hide'}});if(r&&r.catch)r.catch(function(){{}});}}catch(e){{}}}}
  }};
  document.addEventListener('pointerdown',go,true);
  document.addEventListener('touchend',go,true);
}}catch(e){{}}}})();
</script>
<script>
// Android 8 et plus ancien : l'installation « app » plante sur certaines tablettes (Huawei).
// Sans manifeste, Chrome crée un simple raccourci, qui s'ouvre dans Chrome puis passe en plein écran au premier toucher.
(function(){{ var m = /Android ([0-9]+)/.exec(navigator.userAgent); if (m && +m[1] < 10) return;
  var l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }})();
</script>
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<title>Maison</title>
<link rel="stylesheet" href="fonts.css">
<style>
html,body{{margin:0;height:100%;background:#17262B;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}}
#stage{{position:absolute;left:50%;top:50%;width:var(--w,1280px);height:800px;transform:translate(-50%,-50%) scale(var(--s,1));transform-origin:center}}
input{{-webkit-user-select:text;user-select:text}}
input,label,section > *,.popA > *{{flex-shrink:0}}
.toast{{pointer-events:none}}
html.phone #stage{{position:fixed;left:0;top:0;right:0;bottom:0;width:auto;height:auto;transform:none}}
.sr{{position:absolute;left:-9999px}}
.ph{{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--soft);color:var(--text);font-family:Inter,sans-serif;overflow:hidden}}
.ph-head{{padding:calc(env(safe-area-inset-top) + 14px) 18px 10px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px}}
.ph-main{{flex:1;overflow:auto;padding:4px 14px 18px;display:flex;flex-direction:column;gap:12px;-webkit-overflow-scrolling:touch}}
.ph-main > *{{flex-shrink:0}}
.ph-nav{{display:flex;gap:4px;background:var(--primary);padding:6px 8px calc(env(safe-area-inset-bottom) + 6px)}}
.pc{{background:var(--card);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:10px}}
.pc h2{{font-family:Outfit,sans-serif;font-size:19px;margin:0;font-weight:600}}
.tile{{border:0;text-align:left;min-height:132px;color:var(--text);gap:6px}}
.tile .ic{{width:44px;height:44px;border-radius:14px;background:var(--soft);display:flex;align-items:center;justify-content:center;margin-bottom:4px}}
.lbl{{font-size:12px;font-weight:700;letter-spacing:1.4px;color:var(--muted)}}
.mut{{font-size:13px;color:var(--muted)}}
.row{{display:flex;align-items:center;gap:10px}}
.btn{{height:48px;padding:0 18px;border:0;border-radius:14px;font-weight:600;font-size:15px;flex-shrink:0}}
.btn-p{{background:var(--primary);color:#fff}}
.btn-a{{background:var(--accent);color:#17262C;font-weight:700}}
.btn-s{{background:var(--soft);color:var(--text)}}
.inp{{height:48px;border:0;border-radius:14px;background:var(--soft);padding:0 14px;font-size:16px;color:var(--text);min-width:0;flex:1}}
.pc .inp{{background:var(--soft)}}
.ph-main > .row .inp{{background:var(--card)}}
.knob{{width:26px;height:26px;border-radius:50%;background:#fff;display:block}}
.scrim{{position:absolute;inset:0;border:0;background:rgba(23,38,43,.5)}}
.sheet{{position:absolute;left:0;right:0;bottom:0;max-height:90%;overflow:auto;background:var(--card);color:var(--text);border-radius:26px 26px 0 0;padding:20px 18px calc(env(safe-area-inset-bottom) + 20px);display:flex;flex-direction:column;gap:12px;animation:sheetUp .28s ease both}}
.sheet > *{{flex-shrink:0}}
@keyframes sheetUp{{from{{transform:translateY(40px);opacity:0}}to{{transform:none;opacity:1}}}}
.chips{{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}}
.chips > *{{flex-shrink:0}}
.fx{{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}}
.fx .p{{position:absolute;top:0;display:block}}
.fx .p svg{{display:block}}
@keyframes fxFall{{0%{{transform:translate3d(0,-40px,0) rotate(0)}}100%{{transform:translate3d(var(--dx),var(--fall),0) rotate(var(--rot))}}}}
@keyframes fxRise{{0%{{transform:translate3d(0,var(--fall),0) scale(.7);opacity:0}}12%{{opacity:var(--op)}}85%{{opacity:var(--op)}}100%{{transform:translate3d(var(--dx),-60px,0) scale(1);opacity:0}}}}
@keyframes fxFly{{0%{{transform:translate3d(-80px,0,0)}}100%{{transform:translate3d(var(--w),var(--dy),0)}}}}
@keyframes fxFlap{{0%,100%{{transform:scaleY(1)}}50%{{transform:scaleY(.4)}}}}
@keyframes fxTwinkle{{0%,100%{{opacity:.35;transform:scale(.85)}}50%{{opacity:1;transform:scale(1.1)}}}}
@keyframes fxBurst{{0%{{transform:rotate(var(--a)) translateY(0);opacity:0}}8%{{opacity:1}}60%{{opacity:1}}100%{{transform:rotate(var(--a)) translateY(var(--r));opacity:0}}}}
.fx .fall{{animation:fxFall linear infinite}}
.fx .rise{{animation:fxRise ease-in-out infinite}}
.fx .fly{{animation:fxFly linear infinite}}
.fx .fly svg{{animation:fxFlap .35s ease-in-out infinite}}
.fx .bulb{{position:absolute;border-radius:50% 50% 45% 45%;animation:fxTwinkle 1.6s ease-in-out infinite}}
.fx .burst{{position:absolute;width:0;height:0}}
.fx .burst i{{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;animation:fxBurst 2.8s ease-out infinite}}
@media (prefers-reduced-motion:reduce){{.fx{{display:none}}}}
.fx{{contain:strict;pointer-events:none}}
html.dormant #stage{{display:none !important}}
html,body{{overscroll-behavior:none}}
html.lite *,html.lite *::before,html.lite *::after{{box-shadow:none !important;text-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important}}
html.lite main > *,html.lite .popA,html.lite .sheet{{animation:none !important}}
html.lite .fx .fly svg,html.lite .fx .bulb{{animation:none !important}}
{css}
</style>
</head>
<body>
<div id="stage"></div>
<div id="diag" style="display:none;position:fixed;inset:0;top:0;left:0;right:0;bottom:0;z-index:99;background:#17262B;color:#fff;font:16px/1.5 sans-serif;padding:24px;overflow:auto"></div>
<script>
// Diagnostic : si l'app ne démarre pas, on affiche la raison à l'écran (utile sur les vieilles tablettes)
(function () {{
  if (!window.queueMicrotask) window.queueMicrotask = function (f) {{ Promise.resolve().then(f); }};
  function show(msg) {{
    var d = document.getElementById('diag');
    if (!d || d.getAttribute('data-on')) return;
    d.setAttribute('data-on', '1');
    var m = navigator.userAgent.match(/Chrome[/](\\d+)/);
    d.innerHTML = '<h2 style="margin:0 0 12px">L’app n’a pas pu démarrer</h2><p>' + msg + '</p><p style="opacity:.75">Navigateur : ' + (m ? 'Chrome ' + m[1] : 'inconnu') + '<br>' + navigator.userAgent + '</p><p>Prends une photo de cet écran et envoie-la à Claude.</p><button onclick="location.reload()" style="font-size:18px;padding:12px 20px;border-radius:12px;border:0;margin-top:8px">Réessayer</button>';
    d.style.display = 'block';
  }}
  window.__diag = show;
  window.addEventListener('error', function (e) {{ if (!document.getElementById('stage').firstChild) show('Erreur : ' + (e.message || e.type) + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : '')); }}, true);
  window.addEventListener('unhandledrejection', function (e) {{ if (!document.getElementById('stage').firstChild) show('Erreur : ' + (e.reason && e.reason.message || e.reason)); }});
  setTimeout(function () {{ if (!document.getElementById('stage').firstChild) show('L’affichage ne s’est pas lancé après 12 secondes.'); }}, 12000);
}})();
</script>
<script nomodule>window.__diag && window.__diag('Ce navigateur est trop ancien pour l’app (modules JavaScript non pris en charge). Mets à jour Chrome depuis le Play Store.');</script>
<script type="module" src="app.js?v={VERSION}"></script>
<script>
if (/github[.]io$/.test(location.hostname)) window.__API = 'https://maisonzzr.netlify.app/api';
addEventListener('beforeinstallprompt', function(e){{ e.preventDefault(); window.__bip = e; if (window.__onBip) window.__onBip(); }});
(function(){{
  try {{ if (sessionStorage.getItem('maj')) {{ sessionStorage.removeItem('maj');
    var t = document.createElement('div'); t.textContent = '✨ App mise à jour';
    t.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#17262B;color:#fff;font:600 15px Inter,sans-serif;padding:10px 18px;border-radius:14px;z-index:10000;pointer-events:none;transition:opacity .5s';
    document.body.appendChild(t); setTimeout(function(){{ t.style.opacity = '0'; }}, 3000); setTimeout(function(){{ t.remove(); }}, 3600); }} }} catch (e) {{}}
  if (!('serviceWorker' in navigator)) return;
  var hadCtrl = !!navigator.serviceWorker.controller, reloaded = false, last = Date.now();
  ['pointerdown', 'keydown'].forEach(function(e){{ addEventListener(e, function(){{ last = Date.now(); }}, true); }});
  navigator.serviceWorker.register('sw.js').then(function(reg){{
    var chk = function(){{ reg.update().catch(function(){{}}); }};
    setInterval(chk, 2 * 60000);
    document.addEventListener('visibilitychange', function(){{ if (document.visibilityState === 'visible') chk(); }});
    addEventListener('online', chk);
  }});
  // Nouvelle version en ligne : on recharge dès que personne n'utilise l'app (pas pendant une recette ou une saisie)
  var tryReload = function(){{
    if (reloaded) return;
    var a = document.activeElement;
    var busy = (window.__busy && window.__busy()) || Date.now() - last < 15000 || (a && /INPUT|TEXTAREA/.test(a.tagName));
    if (busy && document.visibilityState === 'visible') {{ setTimeout(tryReload, 5000); return; }}
    reloaded = true;
    try {{ sessionStorage.setItem('maj', '1'); }} catch (e) {{}}
    location.reload();
  }};
  navigator.serviceWorker.addEventListener('controllerchange', function(){{ if (hadCtrl) tryReload(); else hadCtrl = true; }});
}})();
</script>
</body>
</html>
'''
open(DIST + '/index.html', 'w', encoding='utf-8').write(index)

manifest = {
    'name': 'Maison', 'short_name': 'Maison', 'lang': 'fr', 'start_url': './', 'scope': './',
    'id': './', 'display': 'standalone', 'display_override': ['fullscreen', 'standalone'], 'background_color': '#17262B', 'theme_color': '#17262B',
    'icons': [
        {'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}
    ]
}
open(DIST + '/robots.txt', 'w').write('User-agent: *\nDisallow: /\n')
open(DIST + '/manifest.webmanifest', 'w').write(json.dumps(manifest, ensure_ascii=False, indent=1))

def icon(size, maskable):
    S = 1024
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable:
        d.rectangle([0, 0, S, S], fill='#17262B')
        sc, off = 0.62, S * 0.19
    else:
        d.rounded_rectangle([0, 0, S, S], radius=230, fill='#17262B')
        sc, off = 0.74, S * 0.13
    inner = S * sc
    d.rounded_rectangle([off, off, off + inner, off + inner], radius=int(inner * 0.28), fill='#F4A340')
    k = inner / 24.0
    P = lambda x, y: (off + x * k, off + y * k)
    w = int(2.2 * k)
    d.line([P(4, 11.2), P(12, 4.8), P(20, 11.2)], fill='#17262B', width=w, joint='curve')
    d.line([P(6, 10), P(6, 19.5), P(18, 19.5), P(18, 10)], fill='#17262B', width=w, joint='curve')
    d.line([P(10.2, 19.5), P(10.2, 14.2), P(13.8, 14.2), P(13.8, 19.5)], fill='#17262B', width=w, joint='curve')
    for (x, y) in ((4, 11.2), (20, 11.2), (12, 4.8)):
        cx, cy = P(x, y); r = w / 2
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill='#17262B')
    return im.resize((size, size), Image.LANCZOS)

icon(192, False).save(DIST + '/icons/icon-192.png')
icon(512, False).save(DIST + '/icons/icon-512.png')
icon(512, True).save(DIST + '/icons/maskable-512.png')

files = ['./', 'index.html', 'app.js?v=' + VERSION, 'runtime.js', 'season.js', 'phone.js', 'sync.js', 'kiosk.js', 'qrcode.js', 'health.js', 'recipes.js', 'dishart.js', 'preact.module.js', 'fonts.css', 'manifest.webmanifest',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'] + ['fonts/' + f for f in sorted(os.listdir(DIST + '/fonts'))]
sw = f'''const CACHE = 'maison-{VERSION}';
const FILES = {json.dumps(files)};
self.addEventListener('install', (e) => {{
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, {{ cache: 'reload' }})))).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', (e) => {{
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('push', (e) => {{
  let d = {{}};
  try {{ d = e.data ? e.data.json() : {{}}; }} catch (x) {{ d = {{ title: 'App Maison', body: e.data ? e.data.text() : '' }}; }}
  e.waitUntil(self.registration.showNotification(d.title || 'App Maison', {{ body: d.body || '', tag: d.tag || undefined, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'fr', renotify: !!d.tag }}));
}});
self.addEventListener('notificationclick', (e) => {{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({{ type: 'window', includeUncontrolled: true }}).then((list) => {{
    for (const c of list) {{ if ('focus' in c) return c.focus(); }}
    return self.clients.openWindow('./');
  }}));
}});
self.addEventListener('fetch', (e) => {{
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
}});
'''
open(DIST + '/sw.js', 'w').write(sw)

# Repli CSS pour les vieux navigateurs : "inset" est complété par top/right/bottom/left
import glob as _g
for _f in _g.glob(DIST + '/*.js') + [DIST + '/index.html']:
    _s = open(_f, encoding='utf-8').read()
    _s = re.sub(r'(?<![-\w])inset:0(?![\d.])', 'top:0;right:0;bottom:0;left:0;inset:0', _s)
    open(_f, 'w', encoding='utf-8').write(_s)

zpath = ROOT + '/app-maison.zip'
if os.path.exists(zpath): os.remove(zpath)
with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, _, fs in os.walk(DIST):
        for f in fs:
            full = os.path.join(base, f)
            z.write(full, os.path.relpath(full, DIST))
print('built', VERSION, os.path.getsize(zpath) // 1024, 'KB')
