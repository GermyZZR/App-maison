const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const { execSync } = require('child_process');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 30000 });
  await wait(1500);
  const v1 = await p.evaluate(async () => (await caches.keys()).join());
  console.log('version installée :', v1);
  await p.evaluate(() => { window.__marque = 1; });
  execSync('cd /home/claude/app && python3 build.py', { stdio: 'ignore' });
  // nouvelle version en ligne : simule l'appui sur une touche (usage en cours)
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  await p.mouse.click(640, 400);
  await wait(6000);
  console.log('pendant l’usage, pas de rechargement :', await p.evaluate(() => window.__marque === 1));
  let toastSeen = false; for (let i = 0; i < 40 && !toastSeen; i++) { await wait(500); toastSeen = await p.evaluate(() => [...document.querySelectorAll('div')].some((d) => d.textContent === '✨ App mise à jour')).catch(() => false); }
  console.log('message « App mise à jour » vu :', toastSeen);
  const reloaded = await p.evaluate(() => window.__marque !== 1);
  const toast = await p.evaluate(() => [...document.querySelectorAll('div')].some((d) => d.textContent === '✨ App mise à jour'));
  console.log('rechargé après inactivité :', reloaded, '| message :', toast, '| version :', await p.evaluate(async () => (await caches.keys()).join()));
  await p.screenshot({ path: 'test/out/maj.png' });
  await b.close();
})();
