const http = require('http');
const files = {}; const revs = {}; const log = [];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, Dropbox-API-Arg', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const send = (code, obj, raw) => { res.writeHead(code, Object.assign({ 'Content-Type': raw ? 'application/octet-stream' : 'application/json' }, cors)); res.end(raw ? obj : JSON.stringify(obj)); };
    const u = req.url;
    if (u === '/__state') { const f = files['/App Maison/maison.json']; return send(200, { rev: revs['/App Maison/maison.json'] || 0, file: f && JSON.parse(f.toString()), photos: Object.keys(files).filter((k) => k.indexOf('/photos/') > 0), log }); }
    if (u === '/__noscope') { global.NOSCOPE = !global.NOSCOPE; return send(200, { noscope: global.NOSCOPE }); }
    if (global.NOSCOPE && u.indexOf('/2/files/') === 0) return send(401, { error_summary: 'missing_scope/', error: { '.tag': 'missing_scope', required_scope: 'files.content.write' } });
    if (u === '/__reset') { Object.keys(files).forEach((k) => delete files[k]); Object.keys(revs).forEach((k) => delete revs[k]); log.length = 0; return send(200, {}); }
    if (u === '/oauth2/token') { const q = new URLSearchParams(body.toString()); if (q.get('grant_type') === 'authorization_code' && !q.get('code_verifier')) return send(400, { error: 'invalid_grant', error_description: 'invalid code verifier' }); return send(200, Object.assign({ access_token: 'acc' + Date.now(), expires_in: 14400 }, q.get('grant_type') === 'authorization_code' ? { refresh_token: 'ref' + Date.now() } : {})); }
    if (u === '/2/files/get_metadata') { const p = JSON.parse(body.toString()).path; log.push('meta'); return files[p] ? send(200, { rev: 'r' + revs[p] }) : send(409, { error_summary: 'path/not_found/' }); }
    const arg = req.headers['dropbox-api-arg'] ? JSON.parse(req.headers['dropbox-api-arg']) : {};
    if (u === '/2/files/download') { log.push('down' + (arg.path.indexOf('photos') > 0 ? '-photo' : '')); return files[arg.path] ? send(200, files[arg.path], true) : send(409, {}); }
    if (u === '/2/files/upload') {
      const p = arg.path, m = arg.mode, cur = revs[p] || 0;
      if ((m['.tag'] === 'add' && files[p]) || (m['.tag'] === 'update' && m.update !== 'r' + cur)) { log.push('conflict'); return send(409, { error_summary: 'path/conflict/' }); }
      files[p] = body; revs[p] = cur + 1; log.push('up' + (p.indexOf('photos') > 0 ? '-photo' : ' r' + revs[p]));
      return send(200, { rev: 'r' + revs[p] });
    }
    send(404, {});
  });
}).listen(8766, () => console.log('mock on 8766'));
