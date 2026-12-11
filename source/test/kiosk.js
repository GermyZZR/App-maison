const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const { execSync } = require('child_process');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const c = await b.createBrowserContext(); const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  await wait(1500);
  // Réglages
  await p.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Réglages').click());
  await wait(400);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent === '22 h → 6 h').scrollIntoView());
  await p.screenshot({ path: 'test/out/kiosk_reglages.png' });
  // nuit toute la journée pour le test + caméra
  await p.evaluate(() => document.querySelector('button[aria-label="Rallumer quand quelqu\'un passe"]').click());
  await wait(800);
  await p.evaluate(() => { const s = JSON.parse(localStorage['maison.v1']); s.nightMode = '0-24'; localStorage['maison.v1'] = JSON.stringify(s); });
  await wait(600);
  await p.evaluate(() => { const s = JSON.parse(localStorage['maison.v1']); s.nightMode = '0-24'; localStorage['maison.v1'] = JSON.stringify(s); });
  await p.reload(); await p.waitForFunction(() => document.querySelector('nav button'));
  console.log('camWake saved:', await p.evaluate(() => JSON.parse(localStorage['maison.v1']).camWake));
  // simuler 4 min sans activité
  await wait(1000);
  console.log('juste après usage, écran noir :', await p.evaluate(() => document.getElementById('nuit').style.display));
  await p.evaluate(() => window.__kiosk.sleep());
  await wait(1500);
  console.log('après inactivité, écran noir :', await p.evaluate(() => document.getElementById('nuit').style.display), '| caméra active :', await p.evaluate(() => window.__kiosk.cam()));
  await p.screenshot({ path: 'test/out/kiosk_nuit.png' });
  await wait(4000);
  console.log('mouvement devant la caméra → écran noir :', await p.evaluate(() => document.getElementById('nuit').style.display), '| caméra :', await p.evaluate(() => window.__kiosk.cam()));
  await p.evaluate(() => window.__kiosk.sleep());
  await p.evaluate(() => { const s = JSON.parse(localStorage['maison.v1']); }); 
  await p.mouse.click(640, 400); await wait(300);
  console.log('toucher → écran noir :', await p.evaluate(() => document.getElementById('nuit').style.display));
  errs.length || console.log('no errors so far');
  await b.close();
})();
