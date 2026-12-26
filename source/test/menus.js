const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  const click = (t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t); if (!x) throw new Error('no ' + t); x.click(); }, t);
  const aria = (l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l);
  const cells = () => p.evaluate(() => [...document.querySelectorAll('main button[aria-label^="Recette"]')].map((b) => b.getAttribute('aria-label').replace('Recette : ', '')));
  await click('Repas'); await wait(400);
  const cur = await cells();
  console.log('cette semaine :', cur.slice(0, 3).join(' | '));
  await aria('Semaine suivante'); await wait(300);
  console.log('semaine prochaine (vide) :', (await cells()).every((t) => t === 'À choisir'), '|', await p.evaluate(() => document.querySelector('main').innerText.slice(0, 60).replace(/\n/g, ' ')));
  // menus automatiques pour la semaine prochaine
  await click('Menus auto'); await wait(300);
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].filter((b) => /Générer/.test(b.textContent)).pop(); x.click(); }); await wait(500);
  const nxt = await cells();
  console.log('semaine prochaine générée :', nxt.filter((t) => t !== 'À choisir').length, 'repas');
  await p.screenshot({ path: 'test/out/menus_next.png' });
  // retirer un repas
  await p.evaluate(() => document.querySelector('main button[aria-label^="Recette"]').click()); await wait(300);
  await click('Retirer du menu'); await wait(300);
  console.log('après retrait, 1er repas :', (await cells())[0]);
  await aria('Semaine précédente'); await wait(300);
  console.log('semaine en cours inchangée :', JSON.stringify((await cells())) === JSON.stringify(cur));
  // vider (2 touches) sur la semaine prochaine
  await aria('Semaine suivante'); await wait(200);
  await click('Vider'); await wait(200); await click('Confirmer ?'); await wait(300);
  console.log('semaine prochaine vidée :', (await cells()).every((t) => t === 'À choisir'));
  // regénérer puis simuler le passage à la semaine suivante
  await click('Menus auto'); await wait(300);
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].filter((b) => /Générer/.test(b.textContent)).pop(); x.click(); }); await wait(800);
  const planned = await cells();
  await p.evaluate(() => {
    const s = JSON.parse(localStorage['maison.v1']);
    const keys = Object.keys(s.plans || {});
    // on fait croire que la semaine prévue est la semaine en cours : on recule lastWeek/lastDay et on renomme la clé
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const iso = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    s.plans = { [iso(d)]: s.plans[keys[0]] };
    const prev = new Date(d); prev.setDate(prev.getDate() - 7);
    s.lastWeek = iso(prev); s.lastDay = iso(prev);
    localStorage['maison.v1'] = JSON.stringify(s);
    window.__k = keys;
  });
  await p.reload(); await p.waitForFunction(() => document.querySelector('nav button'));
  await click('Repas'); await wait(400);
  console.log('nouvelle semaine = menus prévus :', JSON.stringify(await cells()) === JSON.stringify(planned), '| plans restants :', await p.evaluate(() => Object.keys(JSON.parse(localStorage['maison.v1']).plans || {}).length));
  console.log('errors', errs);
  await b.close();
})();
