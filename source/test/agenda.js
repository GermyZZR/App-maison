const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 800, hasTouch: true });
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('nav button'));
  const nav = (t) => p.evaluate((t) => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === t).click(), t);
  const btn = (sel) => p.evaluate((sel) => document.querySelector(sel).click(), sel);
  const head = () => p.evaluate(() => [...document.querySelectorAll('main h1')].find((h) => h.textContent.includes('Agenda')).parentElement.parentElement.innerText.replace(/\s+/g, ' ').slice(0, 120));
  await nav('Agenda'); await wait(500); await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Liste').click()); await wait(200);
  console.log('1', await head());
  await p.screenshot({ path: 'test/out/ag_now.png' });
  await btn('button[aria-label="Semaine suivante"]'); await wait(300);
  console.log('2', await head());
  // choisir le jeudi de la semaine prochaine, ajouter un événement
  await p.evaluate(() => [...document.querySelectorAll('button[aria-pressed]')].find((x) => x.textContent.startsWith('Jeu')).click()); await wait(200);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '+ Événement').click()); await wait(300);
  await p.type('input[placeholder]', 'Vétérinaire');
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Ajouter à l\'agenda').click()); await wait(400);
  console.log('3 évènement semaine prochaine visible :', await p.evaluate(() => document.querySelector('main').innerText.includes('Vétérinaire')));
  await p.screenshot({ path: 'test/out/ag_next.png' });
  // swipe vers la droite -> semaine courante
  await p.evaluate(() => {
    const g = document.querySelector('[style*="pan-y"]');
    const mk = (x, y) => new Touch({ identifier: 1, target: g, clientX: x, clientY: y });
    g.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [mk(800, 500)], changedTouches: [mk(800, 500)] }));
    const mv = new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [mk(1000, 505)], changedTouches: [mk(1000, 505)] });
    g.dispatchEvent(mv); window.__mvPrevented = mv.defaultPrevented;
    g.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [mk(1000, 505)] }));
  }); await wait(300);
  console.log('glisser horizontal bloqué pour le navigateur :', await p.evaluate(() => window.__mvPrevented));
  await p.screenshot({ path: 'test/out/ag_swipe.png' });
  console.log('4 après glisser :', await head(), '| Vétérinaire visible :', await p.evaluate(() => document.querySelector('main').innerText.includes('Vétérinaire')));
  // date picker -> 25/12/2026
  await p.evaluate(() => { const i = document.querySelector('input[type=date]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '2026-12-25'); i.dispatchEvent(new Event('input', { bubbles: true })); });
  await wait(300);
  console.log('5 date choisie :', await head());
  await p.screenshot({ path: 'test/out/ag_noel.png' });
  await nav('Accueil'); await wait(200); await nav('Agenda'); await wait(300);
  console.log('6 retour :', await head());
  console.log('errors', errs);
  await b.close();
})();
