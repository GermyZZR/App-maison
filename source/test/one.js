const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport({ width: 1280, height: 800 });
  p.on('console', (m) => console.log('console', m.type(), m.text()));
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.evaluateOnNewDocument(() => { window.__DBX_API = { auth: 'http://localhost:8766/auth', token: 'http://localhost:8766/oauth2/token', rpc: 'http://localhost:8766/2', content: 'http://localhost:8766/2' }; if (!localStorage.getItem('maison.dbx')) localStorage.setItem('maison.dbx', JSON.stringify({ key: 'k', refresh: 'ref' })); });
  await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 4000));
  console.log(JSON.stringify(await (await fetch('http://localhost:8766/__state')).json()).slice(0, 300));
  await b.close();
})();
