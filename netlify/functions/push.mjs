// Notifications sur les téléphones (Web Push).
//   GET  /api/push            -> clé publique (créée automatiquement la première fois)
//   POST /api/push {action:'subscribe', code, sub, who}
//   POST /api/push {action:'unsubscribe', code, endpoint}
//   POST /api/push {action:'notify', code, title, body, tag, exceptEndpoint}
// "code" est le code famille partagé par la synchro : seuls les appareils de la même famille se notifient entre eux.
import webpush from 'web-push';
import { getStore } from '@netlify/blobs';
import { json, sha, cors } from './_util.mjs';

async function keys(store) {
  let k = await store.get('vapid', { type: 'json' });
  if (!k) { k = webpush.generateVAPIDKeys(); await store.setJSON('vapid', k); }
  return k;
}

export default cors(async (req) => {
  const store = getStore({ name: 'maison-push', consistency: 'strong' });
  const k = await keys(store);
  if (req.method === 'GET') return json({ publicKey: k.publicKey });
  let body;
  try { body = await req.json(); } catch (e) { return json({ error: 'Requête illisible' }, 400); }
  if (!body.code || String(body.code).length < 12) return json({ error: 'Code famille manquant' }, 400);
  const key = 'subs-' + (await sha(String(body.code)));
  const subs = (await store.get(key, { type: 'json' })) || [];
  if (body.action === 'subscribe') {
    if (!body.sub || !body.sub.endpoint) return json({ error: 'Abonnement invalide' }, 400);
    const list = subs.filter((s) => s.sub.endpoint !== body.sub.endpoint).concat([{ sub: body.sub, who: body.who || '', at: Date.now() }]).slice(-30);
    await store.setJSON(key, list);
    return json({ ok: true, count: list.length });
  }
  if (body.action === 'unsubscribe') {
    await store.setJSON(key, subs.filter((s) => s.sub.endpoint !== body.endpoint));
    return json({ ok: true });
  }
  if (body.action === 'notify') {
    webpush.setVapidDetails('mailto:app-maison@example.invalid', k.publicKey, k.privateKey);
    const payload = JSON.stringify({ title: String(body.title || 'App Maison').slice(0, 80), body: String(body.body || '').slice(0, 200), tag: String(body.tag || '') });
    const keep = [];
    let sent = 0;
    await Promise.all(subs.map(async (s) => {
      if (body.exceptEndpoint && s.sub.endpoint === body.exceptEndpoint) { keep.push(s); return; }
      try { await webpush.sendNotification(s.sub, payload, { TTL: 3600 }); sent++; keep.push(s); }
      catch (e) { if (e.statusCode !== 404 && e.statusCode !== 410) keep.push(s); }
    }));
    if (keep.length !== subs.length) await store.setJSON(key, keep);
    return json({ ok: true, sent });
  }
  return json({ error: 'Action inconnue' }, 400);
});
