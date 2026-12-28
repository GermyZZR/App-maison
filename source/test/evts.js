const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  const click = (t) => p.evaluate((t) => { const x = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t); if (!x) throw new Error('no ' + t); x.click(); }, t);
  const setv = (sel, v) => p.evaluate((sel, v) => { const i = document.querySelector(sel); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
  const col = (n) => p.evaluate((n) => { const g = document.querySelector('[style*="pan-y"]'); const c = g.children[n]; return c ? c.innerText.replace(/\n+/g, ' | ') : ''; }, n);
  await click('Agenda'); await wait(400); await click('Liste'); await wait(200);
  const mon = new Date(await p.evaluate(() => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }));
  const iso = (off) => { const d = new Date(mon); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // 1) vacances sur 3 jours, journée entière (mardi → jeudi)
  await click('+ Événement'); await wait(300);
  await setv('#evt-title', 'Vacances ski'); await setv('input[aria-label="Date de début"]', iso(1)); await setv('input[aria-label="Date de fin (plusieurs jours)"]', iso(3));
  await p.evaluate(() => document.querySelector('[aria-label="Journée entière"]').click()); await wait(100);
  await click('Ajouter à l\'agenda'); await wait(400);
  console.log('mardi :', (await col(1)).slice(0, 80)); console.log('jeudi :', (await col(3)).slice(0, 80)); console.log('vendredi a vacances ?', (await col(4)).includes('Vacances'));
  // 2) foot toutes les 2 semaines le mercredi à 14:00
  await click('+ Événement'); await wait(300);
  await setv('#evt-title', 'Foot'); await setv('input[aria-label="Date de début"]', iso(2)); await setv('#evt-time', '14:00');
  await click('Toutes les 2 sem.'); await wait(100); await click('Ajouter à l\'agenda'); await wait(400);
  const w = async () => (await col(2)).includes('Foot');
  const r0 = await w(); await p.evaluate(() => document.querySelector('button[aria-label="Semaine suivante"]').click()); await wait(200);
  const r1 = await w(); await p.evaluate(() => document.querySelector('button[aria-label="Semaine suivante"]').click()); await wait(200);
  const r2 = await w();
  console.log('foot semaines 0/1/2 :', r0, r1, r2);
  // supprimer cette fois seulement (semaine +2)
  await p.evaluate(() => { const g = document.querySelector('[style*="pan-y"]'); [...g.children[2].querySelectorAll('button')].find((x) => x.textContent.includes('Foot')).click(); }); await wait(300);
  console.log('fiche :', await p.evaluate(() => (document.body.innerText.match(/Un mercredi sur deux[^\n]*/) || ['?'])[0]));
  await click('Cette fois seulement'); await wait(300);
  console.log('après « cette fois » : semaine +2 a foot ?', await w());
  await click("Aujourd'hui"); await wait(200);
  // 3) modifier le foot : 15:30 + lieu
  await p.evaluate(() => { const g = document.querySelector('[style*="pan-y"]'); [...g.children[2].querySelectorAll('button')].find((x) => x.textContent.includes('Foot')).click(); }); await wait(300);
  await click('Modifier'); await wait(300);
  console.log('formulaire pré-rempli :', await p.evaluate(() => [document.querySelector('#evt-title').value, document.querySelector('#evt-time').value].join(' ')));
  await setv('#evt-time', '15:30'); await setv('input[placeholder="Où ? (facultatif)"]', 'Stade'); await click('Enregistrer'); await wait(400);
  console.log('mercredi après modif :', (await col(2)).match(/15:30[^|]*\|[^|]*\|?[^|]*/));
  // 4) anniversaire chaque année
  await click('+ Événement'); await wait(300);
  await setv('#evt-title', 'Anniv Lou'); await setv('input[aria-label="Date de début"]', iso(4));
  await p.evaluate(() => document.querySelector('[aria-label="Journée entière"]').click()); await click('Chaque année'); await wait(100); await click('Ajouter à l\'agenda'); await wait(400);
  const st = await p.evaluate(() => JSON.parse(localStorage['maison.v1']).events.filter((e) => /Vacances|Foot|Anniv/.test(e.title)));
  console.log('stockés :', JSON.stringify(st.map((e) => [e.title, e.date, e.end, e.allDay, e.rep, e.time, (e.skip || []).length])));
  // 5) ancien événement hebdo (every) : modifier → converti
  await p.screenshot({ path: 'test/out/evts.png' });
  await p.evaluate(() => { const g = document.querySelector('[style*="pan-y"]'); g.children[0].querySelector('button[aria-label]') && [...g.children[0].querySelectorAll('button')].find((x) => /École/.test(x.textContent)).click(); }); await wait(300);
  console.log('fiche ancien hebdo :', await p.evaluate(() => (document.body.innerText.match(/Chaque lundi[^\n]*/) || ['?'])[0]));
  await click('Modifier'); await wait(300); await click('Enregistrer'); await wait(400);
  const ec = await p.evaluate(() => JSON.parse(localStorage['maison.v1']).events.find((e) => e.title === 'École'));
  console.log('École converti :', JSON.stringify(ec), '| toujours lundi :', (await col(0)).includes('École'));
  console.log('errors', errs);
  await b.close();
})();
