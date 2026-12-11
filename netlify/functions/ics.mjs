// Relais pour lire un agenda Google (adresse secrète au format iCal) depuis l'app
import { json, safeUrl, UA, cors } from './_util.mjs';
export default cors(async (req) => {
  const u = safeUrl(new URL(req.url).searchParams.get('url') || '', true);
  if (!u) return json({ error: 'Lien invalide (https obligatoire)' }, 400);
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    const text = await r.text();
    if (!r.ok || text.indexOf('BEGIN:VCALENDAR') < 0) return json({ error: 'Ce lien ne renvoie pas un agenda iCal' }, 422);
    return new Response(text, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
  } catch (e) { return json({ error: 'Agenda injoignable' }, 502); }
});
