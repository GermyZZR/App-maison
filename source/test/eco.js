const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800 });
  // batterie simulée : 64 %, pas en charge
  await p.evaluateOnNewDocument(() => { const bt = new EventTarget(); bt.level = 0.64; bt.charging = false; navigator.getBattery = () => Promise.resolve(bt); window.__bt = bt; });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  await wait(1500);
  await p.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Réglages').click()); await wait(400);
  await p.evaluate(() => [...document.querySelectorAll('div')].find((x) => x.textContent.startsWith('ÉCONOMIE DE BATTERIE')).scrollIntoView({ block: 'center' })); await wait(300);
  await p.screenshot({ path: 'test/out/eco_reglages.png' });
  console.log('réglages :', await p.evaluate(() => [...document.querySelectorAll('div')].find((x) => x.textContent.startsWith('ÉCONOMIE DE BATTERIE')).textContent));
  // choisir 2 min puis 5 min d'extinction
  await p.evaluate(() => { const r = [...document.querySelectorAll('span')].find((x) => x.textContent === 'Écran noir après').parentElement; [...r.querySelectorAll('button')].find((x) => x.textContent === '2 min').click(); });
  await p.evaluate(() => { const r = [...document.querySelectorAll('span')].find((x) => x.textContent === 'Puis éteindre après').parentElement; [...r.querySelectorAll('button')].find((x) => x.textContent === '5 min').click(); });
  await wait(600);
  const st = await p.evaluate(() => { const s = JSON.parse(localStorage['maison.v1']); return [s.ecoDelay, s.offDelay]; });
  console.log('enregistré ecoDelay/offDelay :', st);
  // simuler 3 min d'inactivité : on recule l'heure du dernier toucher via l'horloge
  await p.evaluate(() => { const real = Date.now; const off = 3 * 60000; Date.now = () => real() + off; });
  await wait(16000);
  console.log('écran noir :', await p.evaluate(() => document.getElementById('nuit').style.display), '| app masquée :', await p.evaluate(() => getComputedStyle(document.getElementById('stage')).display), '| texte :', await p.evaluate(() => document.getElementById('nuit').innerText.replace(/\n/g, ' / ')));
  await p.screenshot({ path: 'test/out/eco_noir.png' });
  // 6 min plus tard -> extinction réelle (verrou rendu)
  await p.evaluate(() => { const real = Date.now; Date.now = () => real() + 6 * 60000; });
  await wait(16000);
  console.log('après 6 min de noir :', await p.evaluate(() => [window.__allowSleep, window.__wakeState]));
  // en charge : pas d'extinction
  await p.mouse.click(640, 400); await wait(500);
  console.log('toucher → noir :', await p.evaluate(() => document.getElementById('nuit').style.display), '| verrou :', await p.evaluate(() => [window.__allowSleep, window.__wakeState]));
  // batterie faible -> mode léger auto
  await p.evaluate(() => { window.__bt.level = 0.2; window.__bt.dispatchEvent(new Event('levelchange')); }); await wait(500);
  console.log('batterie 20 % → mode léger auto :', await p.evaluate(() => document.documentElement.classList.contains('lite')));
  console.log('errors', errs);
  await b.close();
})();
