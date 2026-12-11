const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const lite of [false, true]) {
    const c = await b.createBrowserContext(); const p = await c.newPage();
    await p.setViewport({ width: 1280, height: 800 });
    await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
    const nav = (t) => p.evaluate((t) => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === t).click(), t);
    if (lite) { await nav('Réglages'); await new Promise(r=>setTimeout(r,500));
      await p.evaluate(() => document.querySelector('button[aria-label="Mode léger"]').click());
      await new Promise(r=>setTimeout(r,500));
      await p.screenshot({ path: 'test/out/lite_reglages.png' });
      console.log('class lite:', await p.evaluate(() => document.documentElement.className), 'saved:', await p.evaluate(() => JSON.parse(localStorage['maison.v1']).lite));
      await p.reload(); await p.waitForFunction(() => document.querySelector('nav button'));
      console.log('after reload:', await p.evaluate(() => document.documentElement.className));
    }
    const cdp = await p.target().createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const res = await p.evaluate(async () => {
      const out = {}; const nav = (t) => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === t);
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const t of ['Repas', 'Courses', 'Agenda', 'Famille', 'Maison', 'Réglages', 'Accueil']) { const s = performance.now(); nav(t).click(); await frame(); out[t] = Math.round(performance.now() - s); }
      out.particules = document.querySelectorAll('.fx .p').length;
      return out;
    });
    console.log(lite ? 'LÉGER' : 'NORMAL', JSON.stringify(res));
    await c.close();
  }
  await b.close();
})();
