const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const c = await b.createBrowserContext(); const p = await c.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' }); await wait(800);
  await p.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Réglages').click()); await wait(500);
  await p.evaluate(() => { const s = [...document.querySelectorAll('section')].find((x) => x.textContent.indexOf('Membres de la famille') >= 0); s.scrollTop = 9999; });
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Connexion avec un code').click()); await wait(700);
  await p.screenshot({ path: 'test/out2/sync-tab.png' });
  const c2 = await b.createBrowserContext(); const q = await c2.newPage(); await q.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await q.goto('http://localhost:8765/', { waitUntil: 'networkidle0' }); await wait(800);
  await q.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Plus').click()); await wait(300);
  await q.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.indexOf('Réglages') >= 0).click()); await wait(400);
  await q.evaluate(() => { const m = document.querySelector('.ph-main'); const s = [...document.querySelectorAll('.pc')].find((x) => x.textContent.indexOf('Synchronisation Dropbox') >= 0); m.scrollTop = s.offsetTop - 80; });
  await wait(500); await q.screenshot({ path: 'test/out2/sync-phone.png' });
  await b.close();
})();
