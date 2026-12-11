// Import d'une recette depuis un lien (Marmiton, 750g, Cuisine AZ, etc.) grâce aux données schema.org "Recipe"
import { json, safeUrl, UA, cors } from './_util.mjs';

const clean = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, '’').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const isRecipe = (o) => o && (o['@type'] === 'Recipe' || (Array.isArray(o['@type']) && o['@type'].includes('Recipe')));

function findRecipe(node) {
  if (!node) return null;
  if (Array.isArray(node)) { for (const n of node) { const r = findRecipe(n); if (r) return r; } return null; }
  if (typeof node !== 'object') return null;
  if (isRecipe(node)) return node;
  if (node['@graph']) return findRecipe(node['@graph']);
  if (node.mainEntity) return findRecipe(node.mainEntity);
  return null;
}
function duration(iso) {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(String(iso || ''));
  if (!m) return '';
  const min = (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0);
  if (!min) return '';
  return min >= 60 ? Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + (min % 60) : '') : min + ' min';
}
function steps(ins) {
  const out = [];
  const walk = (x) => {
    if (!x) return;
    if (typeof x === 'string') { x.split(/\n+/).map(clean).filter(Boolean).forEach((s) => out.push(s)); return; }
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (x.itemListElement) { walk(x.itemListElement); return; }
    if (x.text) out.push(clean(x.text));
    else if (x.name) out.push(clean(x.name));
  };
  walk(ins);
  return out.filter(Boolean);
}
const imageOf = (img) => (typeof img === 'string' ? img : Array.isArray(img) ? imageOf(img[0]) : img && (img.url || img.contentUrl)) || '';

export default cors(async (req) => {
  const u = safeUrl(new URL(req.url).searchParams.get('url') || '');
  if (!u) return json({ error: 'Lien invalide' }, 400);
  let html;
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Language': 'fr-FR,fr;q=0.9' }, redirect: 'follow' });
    if (!r.ok) return json({ error: 'Le site a répondu ' + r.status }, 502);
    html = (await r.text()).slice(0, 3000000);
  } catch (e) { return json({ error: 'Site injoignable' }, 502); }
  let recipe = null;
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while (!recipe && (m = re.exec(html))) {
    try { recipe = findRecipe(JSON.parse(m[1].trim())); } catch (e) { /* bloc illisible : on passe au suivant */ }
  }
  if (!recipe) {
    const t = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i.exec(html);
    return json({ error: 'Aucune recette reconnue sur cette page', t: t ? clean(t[1]) : '' }, 422);
  }
  const yieldNum = parseInt(String(Array.isArray(recipe.recipeYield) ? recipe.recipeYield[0] : recipe.recipeYield || '').replace(/\D+/g, ' ').trim().split(' ')[0], 10);
  return json({
    t: clean(recipe.name),
    time: duration(recipe.totalTime) || duration(recipe.cookTime) || duration(recipe.prepTime),
    serv: yieldNum > 0 && yieldNum < 30 ? yieldNum : 4,
    ing: (recipe.recipeIngredient || recipe.ingredients || []).map(clean).filter(Boolean),
    steps: steps(recipe.recipeInstructions),
    image: imageOf(recipe.image),
    source: u.hostname.replace(/^www\./, '')
  });
});
