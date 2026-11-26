const puppeteer = require('/home/claude/build/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => { localStorage.setItem('maison.v1', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('maison.v1')||'{}'), { seasonPreview: 'noel' }))); });
  await p.reload({ waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 800));
  console.log(await p.evaluate(() => { const s = document.querySelector('.fx svg'); if (!s) return 'none'; const r = s.getBoundingClientRect(); const pth = s.querySelector('path'); return JSON.stringify({ w: r.width, h: r.height, ns: s.namespaceURI, pns: pth && pth.namespaceURI, d: pth && pth.getAttribute('d').slice(0,40), ve: pth && pth.getAttribute('vector-effect'), box: pth && JSON.stringify(pth.getBBox()) }); }));
  await p.screenshot({ path: 'test/out2/gar.png', clip: { x: 0, y: 0, width: 700, height: 80 } });
  await b.close();
})();
