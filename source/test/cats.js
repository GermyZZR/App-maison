const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, m, lab, rec, gen] of [[1280, 800, false, 'Repas', 'Recettes', 'Menus auto'], [390, 844, true, 'Menus', 'Recettes', 'Menus auto']]) {
    const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.setViewport({ width: w, height: h, isMobile: m, hasTouch: m });
    await p.goto('http://localhost:8765/'); await wait(1500);
    const click = (t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t); if (!x) throw new Error('no ' + t); x.click(); }, t);
    const names = () => p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /min|h/.test(b.textContent) && b.querySelector('b')).map((b) => b.textContent.trim().slice(0, 40)));
    await click(lab); await wait(300); await click(rec); await wait(300);
    await click('Thermomix'); await wait(200);
    const t = await names();
    await click('Air fryer'); await wait(200);
    const a = await names();
    console.log(m ? 'TEL' : 'TAB', 'Thermomix :', t.length, '| Air fryer :', a.length, '|', a[0]);
    await p.screenshot({ path: 'test/out/cats_' + (m ? 'tel' : 'tab') + '.png' });
    await click('Fermer').catch(() => {}); await p.keyboard.press('Escape'); await wait(200);
    await p.close();
  }
  // menus auto sans Thermomix ni air fryer
  const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await wait(1500);
  const click = (t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t); x.click(); }, t);
  await click('Repas'); await wait(300); await click('Menus auto'); await wait(300);
  await p.evaluate(() => { document.querySelector('[aria-label="Recettes Thermomix"]').click(); });
  await p.evaluate(() => { document.querySelector('[aria-label="Recettes air fryer"]').click(); }); await wait(200);
  await p.screenshot({ path: 'test/out/cats_gen.png' });
  await p.evaluate(() => { [...document.querySelectorAll('button')].filter((b) => /Générer/.test(b.textContent)).pop().click(); }); await wait(500);
  const ids = await p.evaluate(() => JSON.parse(localStorage['maison.v1']).plan);
  console.log('menus auto sans appareils → aucun t*/a* :', !Object.values(ids).some((x) => /^[ta]\d+$/.test(x)), '| pas de dessert :', !Object.values(ids).some((x) => ['x3', 't9', 'a9', 't10'].includes(x)));
  console.log('errors', errs);
  await b.close();
})();
