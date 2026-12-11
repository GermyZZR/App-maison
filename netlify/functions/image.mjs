// Récupère l'image d'une recette importée (pour la garder comme photo du plat)
import { json, safeUrl, UA, cors } from './_util.mjs';
export default cors(async (req) => {
  const u = safeUrl(new URL(req.url).searchParams.get('url') || '');
  if (!u) return json({ error: 'Lien invalide' }, 400);
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) return json({ error: 'Pas une image' }, 422);
    const buf = await r.arrayBuffer();
    if (buf.byteLength > 6 * 1024 * 1024) return json({ error: 'Image trop lourde' }, 413);
    return new Response(buf, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' } });
  } catch (e) { return json({ error: 'Image injoignable' }, 502); }
});
