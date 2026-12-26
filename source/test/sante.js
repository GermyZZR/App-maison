const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  const click = (t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t); if (!x) throw new Error('no button ' + t); x.click(); }, t);
  const type = async (ph, v) => { await p.evaluate((ph, v) => { const i = document.querySelector('[placeholder="' + ph + '"]'); const set = Object.getOwnPropertyDescriptor(i.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set; set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }, ph, v); await wait(80); };
  const setDate = async (idx, v) => { await p.evaluate((idx, v) => { const i = [...document.querySelectorAll('main input[type=date]')][idx]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }, idx, v); await wait(80); };
  await click('Santé'); await wait(400);
  await click('Maman'); await wait(200);
  // rendez-vous
  await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === '+ Ajouter')[0].click()); await wait(200);
  await setDate(0, '2027-01-08');
  await p.evaluate(() => { const i = document.querySelector('main input[type=time]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '14:30'); i.dispatchEvent(new Event('input', { bubbles: true })); });
  await type('Motif (contrôle, vaccin…)', 'Contrôle annuel'); await type('Praticien', 'Dr Martin'); await type('Lieu', 'Cabinet du Parc');
  await click('Enregistrer'); await wait(300);
  // cycle
  await click('Activer le suivi du cycle'); await wait(200);
  for (const [s, e] of [['2026-10-02', '2026-10-06'], ['2026-10-31', '2026-11-04'], ['2026-11-29', '2026-12-04']]) {
    await click('Saisir des dates'); await wait(150); await setDate(0, s); await setDate(1, e); await click('Enregistrer'); await wait(200);
  }
  // note
  await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === '+ Ajouter')[1].click()); await wait(200);
  await type('Ex. : fièvre 38,5 °C, Doliprane 500 à 19 h', 'Rappel vaccin tétanos fait'); await click('Enregistrer'); await wait(300);
  console.log('cycle :', await p.evaluate(() => [...document.querySelectorAll('main div')].map((d) => d.textContent).find((t) => /Prochaines règles|Règles attendues/.test(t) && t.length < 80)));
  await p.screenshot({ path: 'test/out/sante_open.png' });
  // code
  await click('Code'); await wait(200);
  await type('Code', '1234'); await type('Confirmer', '1234'); await click('Enregistrer'); await wait(1500);
  const stored = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage['maison.v1']).health));
  console.log('stockage chiffré :', /"ct"/.test(stored), '| texte en clair absent :', !/Martin|tétanos|2026-10/.test(stored));
  await click('Verrouiller'); await wait(300);
  await p.screenshot({ path: 'test/out/sante_locked.png' });
  for (const k of '9999') await click(k); await wait(1500);
  console.log('mauvais code :', await p.evaluate(() => document.querySelector('main').innerText.includes('Code incorrect')));
  for (const k of '1234') await click(k); await wait(1500);
  console.log('bon code → RDV visible :', await p.evaluate(() => document.querySelector('main').innerText.includes('Dr Martin')));
  // quitter l'écran → reverrouillé
  await click('Accueil'); await wait(6000); await click('Santé'); await wait(300);
  console.log('reverrouillé en quittant :', await p.evaluate(() => !document.querySelector('main').innerText.includes('Dr Martin') && document.querySelector('main').innerText.includes('Carnet de')));
  // rechargement : toujours chiffré
  await p.reload(); await p.waitForFunction(() => document.querySelector('nav button'));
  await click('Santé'); await wait(300); await click('Maman'); await wait(200);
  console.log('après rechargement verrouillé :', await p.evaluate(() => document.querySelector('main').innerText.includes('Carnet de')));
  console.log('errors', errs);
  await b.close();
})();
