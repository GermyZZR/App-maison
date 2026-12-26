const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const state = () => fetch('http://localhost:8766/__state').then((r) => r.json());
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  const device = async (name, w, h, mobile) => {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
    await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    await p.evaluateOnNewDocument(() => {
      window.__DBX_API = { auth: 'http://localhost:8766/auth', token: 'http://localhost:8766/oauth2/token', rpc: 'http://localhost:8766/2', content: 'http://localhost:8766/2' };
      if (!localStorage.getItem('maison.dbx')) localStorage.setItem('maison.dbx', JSON.stringify({ key: 'k', refresh: 'ref' }));
    });
    await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' }); await wait(2500); return p;
  };
  const click = (p, t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t || b.textContent.trim().startsWith(t)); if (!x) throw new Error('no ' + t); x.click(); }, t);
  const type = async (p, ph, v) => { await p.evaluate((ph, v) => { const i = document.querySelector('[placeholder="' + ph + '"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }, ph, v); await wait(80); };
  const A = await device('tablette', 1280, 800, false);
  await click(A, 'Santé'); await wait(300); await click(A, 'Maman'); await wait(200);
  await click(A, '+ Ajouter'); await wait(200);
  await type(A, 'Motif (contrôle, vaccin…)', 'Gynécologue'); await click(A, 'Enregistrer'); await wait(300);
  await click(A, 'Code'); await wait(200); await type(A, 'Code', '2468'); await type(A, 'Confirmer', '2468'); await click(A, 'Enregistrer'); await wait(4000);
  const f = await state();
  const raw = JSON.stringify(f.file);
  console.log('Dropbox : carnet présent :', /"ct"/.test(raw), '| motif lisible dans Dropbox :', raw.includes('Gynécologue'));
  const B = await device('telephone', 390, 844, true);
  await wait(2500);
  await click(B, 'Plus tard').catch(() => {}); await wait(200);
  await click(B, 'Plus'); await wait(300); await click(B, 'Santé'); await wait(300); await click(B, 'Maman'); await wait(300);
  console.log('téléphone : verrouillé :', await B.evaluate(() => document.body.innerText.includes('Carnet de Maman')));
  for (const k of '2468') await click(B, k); await wait(2500);
  console.log('téléphone : déchiffré avec le code :', await B.evaluate(() => document.body.innerText.includes('Gynécologue')));
  console.log('errors', errs);
  await b.close();
})();
