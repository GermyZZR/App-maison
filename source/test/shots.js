const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
(async () => {
  const out = process.argv[2] || '/home/claude/app/test/out';
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1200));
  const shot = async (name) => { await new Promise((r) => setTimeout(r, 700)); await page.screenshot({ path: out + '/' + name + '.png' }); };
  const nav = async (label) => {
    const ok = await page.evaluate((l) => {
      const b = [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === l);
      if (b) b.click();
      return !!b;
    }, label);
    if (!ok) errs.push('nav missing ' + label);
  };
  const clickText = async (t) => page.evaluate((t) => {
    const b = [...document.querySelectorAll('button,label')].find((x) => x.textContent.trim().indexOf(t) === 0);
    if (b) b.click();
    return !!b;
  }, t);
  await shot('01-accueil');
  for (const [l, n] of [['Agenda', '02-agenda'], ['Repas', '03-repas'], ['Courses', '04-courses'], ['Frigo', '05-frigo'], ['Famille', '06-famille'], ['Maison', '07-maison'], ['Réglages', '08-reglages']]) { await nav(l); await shot(n); }
  await nav('Repas'); await clickText('Menus automatiques'); await shot('09-generation');
  await clickText('Générer ma semaine'); await shot('10-repas-genere');
  await page.evaluate(() => document.querySelector('[aria-label^="Recette"]').click()); await shot('11-recette');
  await clickText('Lancer le mode cuisine'); await shot('12-cuisine');
  await clickText('Quitter');
  await nav('Accueil');
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /★$/.test(x.textContent.trim())); if (b) b.click(); });
  await new Promise((r) => setTimeout(r, 250)); await page.screenshot({ path: out + '/13-defi-confettis.png' });
  await nav('Réglages'); await clickText('Gérer les défis'); await shot('14-gerer-defis');
  await clickText('Fermer');
  await nav('Agenda'); await page.evaluate(() => document.querySelector('[aria-label*=", "]').click()); await shot('15-evenement');
  await clickText('Fermer');
  await nav('Veille'); await shot('16-veille');
  await page.reload({ waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1000));
  const persisted = await page.evaluate(() => !!localStorage.getItem('maison.v1'));
  await page.setViewport({ width: 1340, height: 760 }); await shot('17-autre-format');
  console.log('persisted', persisted);
  console.log(errs.join('\n') || 'no errors');
  await browser.close();
})();
