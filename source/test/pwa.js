const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await new Promise((r) => setTimeout(r, 2000));
  const info = await p.evaluate(async () => ({ ctrl: !!navigator.serviceWorker.controller, caches: await caches.keys(), n: (await (await caches.open((await caches.keys())[0])).keys()).length }));
  const man = await p.evaluate(async () => { const r = await fetch('manifest.webmanifest'); return r.ok; });
  await p.setOfflineMode(true);
  await p.reload({ waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 1500));
  const offline = await p.evaluate(() => document.querySelectorAll('nav button').length);
  console.log(JSON.stringify(info), 'manifest', man, 'offline nav buttons', offline, errs.join(' | ') || 'no errors');
  await b.close();
})();
