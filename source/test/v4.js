const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
const out = '/home/claude/app/test/out4';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  const mk = async (w, h, mobile) => {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
    await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    p.on('pageerror', (e) => errs.push((mobile ? 'P ' : 'T ') + e.message));
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push((mobile ? 'P ' : 'T ') + m.text()); });
    await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' }); await wait(900);
    return p;
  };
  const click = (p, sel, t) => p.evaluate((sel, t) => { const el = [...document.querySelectorAll(sel)].find((x) => x.textContent.trim().indexOf(t) === 0); if (el) el.click(); return !!el; }, sel, t);
  const shot = async (p, n) => { await wait(700); await p.screenshot({ path: out + '/' + n + '.png' }); };
  const type = async (p, sel, txt) => { await p.focus(sel); await p.keyboard.type(txt); };
  const T = await mk(1280, 800, false);
  const ok = (n, v) => console.log(n, v ? 'OK' : 'ÉCHEC');

  await click(T, 'nav button', 'Repas'); await click(T, 'button', 'Recettes'); await shot(T, '01-bibliotheque');
  await click(T, 'button', '+ Nouvelle recette'); await wait(300);
  await click(T, 'button', 'Remplir depuis un texte copié'); await wait(200);
  await type(T, '#e-paste', "Tarte aux poireaux\nPréparation : 45 min\nIngrédients\n- 1 pâte brisée\n- 3 poireaux\n- 2 œufs\n- 20 cl de crème\nPréparation\n1. Faire fondre les poireaux émincés 15 min.\n2. Battre les œufs avec la crème.\n3. Garnir la pâte et cuire 30 min à 180 °C.");
  await click(T, 'button', 'Remplir la fiche'); await wait(300);
  const input = await T.$('#e-photo'); await input.uploadFile('/home/claude/app/test/plat.jpg'); await wait(1500);
  await shot(T, '02-editeur');
  await click(T, 'button', 'Enregistrer'); await wait(400);
  let st = await T.evaluate(() => JSON.parse(localStorage.getItem('maison.v1') || '{}'));
  await wait(600); st = await T.evaluate(() => JSON.parse(localStorage.getItem('maison.v1')));
  const tr = (st.myRecipes || [])[0] || {};
  ok('recette collée : ' + tr.t + ' | ' + (tr.ing || []).length + ' ingr. | ' + (tr.steps || []).length + ' étapes | ' + tr.time + ' | photo ' + !!tr.photo, tr.t === 'Tarte aux poireaux' && tr.ing.length === 4 && tr.steps.length === 3 && !!tr.photo);
  // mettre la recette au menu de lundi soir via "Changer ce repas"
  await T.evaluate(() => document.querySelectorAll('[aria-label^="Recette"]')[1].click()); await wait(400);
  await click(T, 'button', 'Changer ce repas'); await wait(300);
  await T.evaluate(() => { const i = document.querySelector('#pick-q'); }); await type(T, '#pick-q', 'poireau'); await wait(300);
  await click(T, 'button', 'Tarte aux poireaux'); await wait(500);
  await shot(T, '03-fiche-photo');
  st = await T.evaluate(() => JSON.parse(localStorage.getItem('maison.v1')));
  ok('menu lundi soir = tarte, verrouillé', st.plan['0s'] === tr.id && st.locked['0s']);
  await click(T, 'button', 'Fermer la recette'); await T.evaluate(() => document.querySelector('[aria-label="Fermer la recette"]') && document.querySelector('[aria-label="Fermer la recette"]').click());
  await shot(T, '04-repas-photo');
  // quantités : 8 personnes
  await click(T, 'nav button', 'Réglages'); await wait(300);
  for (let i = 0; i < 4; i++) await T.evaluate(() => document.querySelector('[aria-label="Une personne de plus"]').click());
  await click(T, 'nav button', 'Repas'); await wait(200);
  await T.evaluate(() => document.querySelectorAll('[aria-label^="Recette"]')[1].click()); await wait(400);
  const ing = await T.evaluate(() => [...document.querySelectorAll('aside div')].map((d) => d.textContent).filter((t) => /poireaux|pâte brisée/.test(t) && t.length < 30));
  ok('quantités x2 (8 pers.) : ' + ing.join(' / '), ing.some((t) => t.indexOf('6 poireaux') >= 0));
  await T.evaluate(() => document.querySelector('[aria-label="Fermer la recette"]').click());
  // courses : rayons auto
  await T.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Courses').click()); await wait(300);
  for (const it of ['Steak haché', 'Baguette', 'Lait de coco', 'Glaces vanille', 'Jus d’orange', 'Lessive']) { await type(T, '#add-item', it); await T.keyboard.press('Enter'); await wait(150); }
  await shot(T, '05-courses-rayons');
  st = await T.evaluate(() => JSON.parse(localStorage.getItem('maison.v1')));
  const cat = (l) => (st.extra.filter((x) => x.label === l)[0] || {}).cat;
  ok('rayons : steak=' + cat('Steak haché') + ' baguette=' + cat('Baguette') + ' coco=' + cat('Lait de coco') + ' glaces=' + cat('Glaces vanille') + ' jus=' + cat('Jus d’orange') + ' lessive=' + cat('Lessive'),
    cat('Steak haché') === 'bou' && cat('Baguette') === 'pain' && cat('Lait de coco') === 'epi' && cat('Glaces vanille') === 'sur' && cat('Jus d’orange') === 'boi' && cat('Lessive') === 'mai');
  await click(T, 'button', 'Rayons'); await shot(T, '06-ordre-rayons');
  await T.evaluate(() => document.querySelector('[aria-label="Descendre Fruits & légumes"]').click()); await wait(200);
  await click(T, 'button', 'Terminé');
  // défis : cocher -> cagnotte + série, boutique
  await T.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Accueil').click()); await wait(300);
  await T.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /★$/.test(x.textContent.trim()) && x.textContent.indexOf('Tom') >= 0); b.click(); });
  await wait(600);
  await click(T, 'button', 'Boutique'); await wait(300);
  await shot(T, '07-boutique');
  await T.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.textContent.trim() === 'Échanger')[0].click()); await wait(200);
  await click(T, 'button', 'Tom ('); await wait(1200);
  st = await T.evaluate(() => JSON.parse(localStorage.getItem('maison.v1')));
  const tom = st.members.filter((m) => m.id === 'tom')[0];
  ok('cagnotte Tom 55 +10 -30 = ' + tom.wallet + ' | série ' + tom.streak, tom.wallet === 35 && tom.streak === 1);
  await click(T, 'button', '') ; await T.evaluate(() => document.querySelector('[aria-label="Fermer"]').click());
  // rappel : événement dans 5 min
  await T.evaluate(() => [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Agenda').click()); await wait(200);
  await click(T, 'button', '+ Événement'); await wait(200);
  await type(T, '#evt-title', 'Dentiste');
  const t5 = await T.evaluate(() => { const d = new Date(Date.now() + 5 * 60000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); });
  await T.evaluate((v) => { const i = document.querySelector('#evt-time'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }, t5);
  await click(T, 'button', "Ajouter à l'agenda"); await wait(300);
  await T.reload({ waitUntil: 'networkidle0' }); await wait(1500);
  await shot(T, '08-rappel');
  const rem = await T.evaluate(() => !!document.querySelector('[role="alert"]'));
  ok('bandeau de rappel affiché', rem);
  // téléphone
  const P = await mk(390, 844, true);
  await shot(P, 'p1-qui-suis-je');
  await click(P, 'button', 'Lou'); await wait(300);
  await shot(P, 'p2-accueil-lou');
  await click(P, 'nav button', 'Menus'); await click(P, 'button', 'Recettes'); await shot(P, 'p3-bibliotheque');
  await click(P, 'button', '+ Nouvelle'); await shot(P, 'p4-editeur');
  await click(P, 'button', 'Annuler');
  await click(P, 'nav button', 'Accueil'); await click(P, 'button', 'Boutique'); await shot(P, 'p5-boutique');
  console.log(errs.filter((e) => !/agent|proxy|google/.test(e)).join('\n') || 'no errors');
  await b.close();
})();
