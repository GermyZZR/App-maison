const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const state = () => fetch('http://localhost:8766/__state').then((r) => r.json());
const live = (f, k) => Object.values((f && f.e && f.e[k]) || {}).filter((x) => !x.del).map((x) => x.v);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  const device = async (name, w, h, mobile) => {
    const ctx = await b.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    await p.evaluateOnNewDocument(() => {
      window.__DBX_API = { auth: 'http://localhost:8766/auth', token: 'http://localhost:8766/oauth2/token', rpc: 'http://localhost:8766/2', content: 'http://localhost:8766/2' };
      if (!localStorage.getItem('maison.dbx')) localStorage.setItem('maison.dbx', JSON.stringify({ key: 'k', refresh: 'ref' }));
    });
    await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await wait(1500);
    return p;
  };
  const click = (p, sel, t) => p.evaluate((sel, t) => { const el = [...document.querySelectorAll(sel)].find((x) => x.textContent.trim().indexOf(t) === 0); if (el) el.click(); return !!el; }, sel, t);
  const ls = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('maison.v1')));

  // 1. Tablette : premier appareil, crée le fichier
  const A = await device('tablette', 1280, 800, false);
  await wait(2500);
  let s = await state();
  console.log('1) fichier créé par la tablette :', !!s.file, 'rev', s.rev, '| membres :', live(s.file, 'members').map((m) => m.name).join(','));

  // 2. Téléphone avec données locales différentes : doit adopter celles de la tablette
  const B = await device('telephone', 390, 844, true);
  await B.evaluate(() => {}); await wait(2500);
  let bs = await ls(B);
  console.log('2) téléphone adopte les données partagées :', bs.members.map((m) => m.name).join(','));

  // 3. Le téléphone coche un article -> la tablette le voit
  await click(B, 'nav button', 'Courses'); await wait(300);
  await B.evaluate(() => { const b = [...document.querySelectorAll('.pc button')].find((x) => x.textContent.indexOf('Pommes') >= 0); b.click(); });
  await wait(3000);
  await click(A, 'nav button', 'Réglages'); await wait(300); await click(A, 'button', 'Synchroniser maintenant'); await wait(2000);
  let as = await ls(A);
  const pommesId = as.extra.filter((x) => x.label === 'Pommes')[0].id;
  console.log('3) tablette voit "Pommes" coché par le téléphone :', !!as.checked[pommesId]);

  // 4. Modifs simultanées sur des rubriques différentes (conflit de révision géré)
  await A.evaluate(() => { const c = [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Maison'); c.click(); });
  await wait(300);
  await A.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Midi'); b.click(); });
  await click(B, 'nav button', 'Plus'); await wait(200); await click(B, 'button', 'Famille'); await wait(300);
  await B.type('#p-note', 'Test synchro du téléphone'); await click(B, 'button', 'Épingler');
  await wait(4500);
  await click(A, 'nav button', 'Réglages'); await wait(300); await click(A, 'button', 'Synchroniser maintenant');
  await click(B, 'button', 'Plus'); await wait(200); await click(B, 'button', 'Réglages'); await wait(300); await click(B, 'button', 'Synchroniser');
  await wait(3000);
  as = await ls(A); bs = await ls(B); s = await state();
  console.log('4) promenade "Midi" (tablette) sur téléphone :', !!bs.walks.Midi, '| mot du téléphone sur tablette :', as.notes.some((n) => n.text === 'Test synchro du téléphone'));
  console.log('   fichier Dropbox cohérent :', !!(s.file.e.walks.Midi && s.file.e.walks.Midi.v), live(s.file, 'notes').some((n) => n.text === 'Test synchro du téléphone'), '| journal :', s.log.join(' '));
  // 5. Même rubrique, même instant : chacun coche un article différent
  await A.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Courses').click());
  await click(B, 'nav button', 'Courses'); await wait(400);
  await A.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.indexOf('Bananes') >= 0); b.click(); });
  await B.evaluate(() => { const b = [...document.querySelectorAll('.pc button')].find((x) => x.textContent.indexOf('Citrons') >= 0); b.click(); });
  await wait(6000);
  await click(B, 'nav button', 'Plus'); await wait(200); await click(B, 'button', 'Réglages'); await wait(300); await click(B, 'button', 'Synchroniser'); await wait(2500);
  await click(A, 'nav button', 'Réglages'); await wait(300); await click(A, 'button', 'Synchroniser maintenant'); await wait(2500);
  as = await ls(A); bs = await ls(B);
  const idOf = (st, l) => st.extra.filter((x) => x.label === l)[0].id;
  console.log('5) cochés en même temps — tablette :', !!as.checked[idOf(as, 'Bananes')], !!as.checked[idOf(as, 'Citrons')], '| téléphone :', !!bs.checked[idOf(bs, 'Bananes')], !!bs.checked[idOf(bs, 'Citrons')]);
  await A.screenshot({ path: '/home/claude/app/test/out2/sync-reglages.png' });
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
