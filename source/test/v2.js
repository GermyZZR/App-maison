const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const out = '/home/claude/app/test/out2';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  const page = async (w, hgt, mobile) => {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: hgt, isMobile: !!mobile, hasTouch: !!mobile, deviceScaleFactor: mobile ? 2 : 1 });
    p.on('pageerror', (e) => errs.push(w + ' pageerror: ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(w + ' console: ' + m.text()); });
    await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await wait(1200);
    return p;
  };
  const click = (p, sel, text) => p.evaluate((sel, t) => {
    const el = [...document.querySelectorAll(sel)].find((x) => x.textContent.trim().indexOf(t) === 0);
    if (el) el.click();
    return !!el;
  }, sel, text);
  const shot = async (p, n) => { await wait(900); await p.screenshot({ path: out + '/' + n + '.png' }); };

  // Tablette
  const t = await page(1280, 800);
  await shot(t, 't1-automne');
  await click(t, 'nav button', 'Réglages'); await wait(300);
  await t.evaluate(() => { const c = [...document.querySelectorAll('main > div')].find((d) => getComputedStyle(d).overflow === 'auto'); });
  await t.evaluate(() => { const col = [...document.querySelectorAll('div')].find((d) => d.style.overflow === 'auto' && d.textContent.indexOf('Apparence') >= 0); if (col) col.scrollTop = 200; });
  await shot(t, 't2-reglages-saisons');
  for (const [lbl, n] of [['Noël', 't3-noel'], ['Saint-Valentin', 't4-valentin'], ['Pâques', 't5-paques'], ['Halloween', 't6-halloween'], ['Nouvel An', 't7-nouvelan']]) {
    await click(t, 'button', lbl);
    await click(t, 'nav button', 'Accueil');
    await shot(t, n);
    await click(t, 'nav button', 'Réglages'); await wait(200);
  }
  await click(t, 'button', 'Hiver'); await click(t, 'nav button', 'Repas'); await shot(t, 't8-hiver-repas');
  await click(t, 'nav button', 'Réglages'); await wait(200); await click(t, 'button', 'Auto');

  // Téléphone
  const p = await page(390, 844, true);
  await shot(p, 'p1-accueil');
  for (const [lbl, n] of [['Courses', 'p2-courses'], ['Menus', 'p3-menus'], ['Agenda', 'p4-agenda'], ['Plus', 'p5-plus']]) { await click(p, 'nav button', lbl); await shot(p, n); }
  await click(p, 'button', 'Frigo'); await shot(p, 'p6-frigo');
  await click(p, 'button', 'Plus'); await click(p, 'button', 'Famille'); await shot(p, 'p7-famille');
  await click(p, 'button', 'Plus'); await click(p, 'button', 'Maison'); await shot(p, 'p8-maison');
  await click(p, 'button', 'Plus'); await click(p, 'button', 'Réglages'); await shot(p, 'p9-reglages');
  await click(p, 'button', 'Noël'); await click(p, 'nav button', 'Accueil'); await shot(p, 'p10-noel');
  await click(p, 'nav button', 'Menus'); await p.evaluate(() => document.querySelector('[aria-label^="Recette"]').click()); await shot(p, 'p11-recette');
  await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); });
  await click(p, 'nav button', 'Agenda'); await click(p, 'button', '+ Événement'); await shot(p, 'p12-ajout-evt');
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
