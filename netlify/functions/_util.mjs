// Outils communs aux services
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

// Refuse les adresses locales ou privées (pour ne pas servir de passerelle vers le réseau interne)
export function safeUrl(raw, httpsOnly) {
  let u;
  try { u = new URL(raw); } catch (e) { return null; }
  if (process.env.APP_MAISON_TEST === '1' && /^https?:$/.test(u.protocol)) return u; // tests locaux uniquement
  if (!/^https?:$/.test(u.protocol) || (httpsOnly && u.protocol !== 'https:')) return null;
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h === '[::1]' || /^\[?f[cd]/.test(h)) return null;
  return u;
}

export const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 AppMaison/1.0';

export async function sha(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}
