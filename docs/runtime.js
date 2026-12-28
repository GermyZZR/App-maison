/* App Maison — moteur : rend le gabarit de la maquette avec Preact, sauvegarde locale, photos, écran allumé. */

// ---------- Base de la logique (même API que la maquette) ----------
let scheduled = false;
let rerender = () => {};
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) {
    const p = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    Object.assign(this.state, p);
    schedule();
  }
  forceUpdate() { schedule(); }
}
function schedule() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => { scheduled = false; rerender(); });
}

// ---------- Gabarit -> arbre ----------
function parseTemplate(html) {
  const doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const conv = (n) => {
    if (n.nodeType === 3) {
      const v = n.nodeValue;
      if (!v.trim()) return v.indexOf('\n') >= 0 ? null : { t: 'x', v: ' ' };
      return { t: 'x', v: v.replace(/\s+/g, ' ') };
    }
    if (n.nodeType !== 1) return null;
    const tag = n.tagName.toLowerCase();
    const kids = Array.prototype.map.call(n.childNodes, conv).filter(Boolean);
    if (tag === 'sc-if') return { t: 'if', v: n.getAttribute('value'), k: kids };
    if (tag === 'sc-for') return { t: 'for', l: n.getAttribute('list'), as: n.getAttribute('as'), k: kids };
    const attrs = [];
    for (const a of n.attributes) attrs.push([a.name, a.value]);
    return { t: 'e', tag: n.namespaceURI === 'http://www.w3.org/2000/svg' ? n.tagName : tag, a: attrs, k: kids };
  };
  return Array.prototype.map.call(doc.body.childNodes, conv).filter(Boolean);
}

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
function look(path, scope) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
  const parts = path.split('.');
  let v = scope[parts[0]];
  for (let i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]];
  return v;
}
function val(s, scope) {
  if (s == null) return s;
  const m = s.match(WHOLE);
  if (m) return look(m[1], scope);
  if (s.indexOf('{{') < 0) return s;
  return s.replace(HOLE, (_, p) => { const v = look(p, scope); return v == null ? '' : String(v); });
}

function build(h, nodes, scope) {
  const out = [];
  for (const n of nodes) {
    if (n.t === 'x') {
      if (n.v.indexOf('{{') < 0) { out.push(n.v); continue; }
      const m = n.v.trim().match(WHOLE);
      if (m && n.v.trim() === n.v) { const v = look(m[1], scope); out.push(v == null ? '' : String(v)); continue; }
      out.push(val(n.v, scope));
    } else if (n.t === 'if') {
      if (val(n.v, scope)) out.push(...build(h, n.k, scope));
    } else if (n.t === 'for') {
      const list = val(n.l, scope) || [];
      list.forEach((item, i) => {
        const sc = Object.create(scope);
        sc[n.as] = item;
        sc.$index = i;
        out.push(...build(h, n.k, sc));
      });
    } else {
      const props = {};
      let type = null;
      for (const [k, v] of n.a) if (k === 'type') type = v;
      for (const [k, raw] of n.a) {
        let key = k;
        const v = val(raw, scope);
        if (k === 'onclick') key = 'onClick';
        else if (k === 'onkeydown') key = 'onKeyDown';
        else if (k === 'onchange') key = (n.tag === 'input' && type !== 'file' && type !== 'checkbox') || n.tag === 'textarea' ? 'onInput' : 'onChange';
        if (key.indexOf('hint-') === 0) continue;
        props[key] = v;
      }
      out.push(h(n.tag, props, ...build(h, n.k, scope)));
    }
  }
  return out;
}

// ---------- Photos (IndexedDB) ----------
const PhotoStore = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('maison-photos', 2);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains('p')) r.result.createObjectStore('p', { keyPath: 'id' });
      if (!r.result.objectStoreNames.contains('d')) r.result.createObjectStore('d', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  let urls = [];
  let dishUrls = [];
  const shrink = async (file, max) => {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, (max || 1920) / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
      return blob || file;
    } catch (e) { return file; }
  };
  const tx = (db, mode, fn, store) => new Promise((res, rej) => {
    const t = db.transaction(store || 'p', mode);
    const r = fn(t.objectStore(store || 'p'));
    t.oncomplete = () => res(r && r.result);
    t.onerror = () => rej(t.error);
  });
  return {
    async add(files) {
      const db = await open();
      for (const f of files) {
        const blob = await shrink(f);
        await tx(db, 'readwrite', (s) => s.put({ id: Date.now() + '-' + Math.random().toString(36).slice(2), blob }));
      }
    },
    async list() {
      const db = await open();
      const all = await tx(db, 'readonly', (s) => s.getAll());
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = (all || []).map((x) => URL.createObjectURL(x.blob));
      return urls;
    },
    async clear() {
      const db = await open();
      await tx(db, 'readwrite', (s) => s.clear());
    },
    // Photos des plats (une par recette)
    async dishPut(id, file, raw) {
      const db = await open();
      const blob = raw ? file : await shrink(file, 1280);
      await tx(db, 'readwrite', (s) => s.put({ id, blob }), 'd');
      return blob;
    },
    async dishGet(id) {
      const db = await open();
      const x = await tx(db, 'readonly', (s) => s.get(id), 'd');
      return x ? x.blob : null;
    },
    async dishAll() {
      const db = await open();
      const all = await tx(db, 'readonly', (s) => s.getAll(), 'd');
      dishUrls.forEach((u) => URL.revokeObjectURL(u));
      dishUrls = [];
      const out = {};
      (all || []).forEach((x) => { const u = URL.createObjectURL(x.blob); dishUrls.push(u); out[x.id] = u; });
      return out;
    }
  };
})();
window.PhotoStore = PhotoStore;

// ---------- Sauvegarde locale + passage au jour suivant ----------
const STORE = 'maison.v1';
const KEYS = ['cals', 'extEvents', 'famCode', 'pushOn', 'pushEndpoint', 'calWho', 'myRecipes', 'me', 'meAsked', 'aisles', 'freq', 'rewards', 'redeemed', 'remindSeen', 'seasonTheme', 'seasonFx', 'seasonPreview', 'lite', 'nightMode', 'camWake', 'ecoDelay', 'offDelay', 'health', 'plans', 'catMap', 'catV', 'members', 'tasks', 'events', 'plan', 'locked', 'checked', 'extra', 'done', 'added', 'palette', 'dark', 'veilleMenu', 'veilleDelay',
  'source', 'defisOn', 'goal', 'servings', 'hidden', 'fridge', 'saved', 'notes', 'status', 'photo', 'binsDone', 'maint', 'walks', 'bowls',
  'kibble', 'sounds', 'autoRead', 'genQuick', 'genVeg', 'genFridge', 'genTmx', 'genAir', 'lastDay', 'lastWeek'];
const pad2 = (n) => String(n).padStart(2, '0');
const isoDay = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const mondayOf = (d) => { const m = new Date(d); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return isoDay(m); };

function rollover(st) {
  const now = new Date();
  const today = isoDay(now);
  const week = mondayOf(now);
  if (!st.lastDay) { st.lastDay = today; st.lastWeek = week; return false; }
  if (st.lastDay === today) return false;
  const days = Math.max(0, Math.round((Date.parse(today) - Date.parse(st.lastDay)) / 864e5));
  const bank = {};
  (st.tasks || []).forEach((t) => { if (st.done && st.done[t.id]) bank[t.who] = (bank[t.who] || 0) + t.pts; });
  const newWeek = st.lastWeek !== week;
  st.members = (st.members || []).map((m) => Object.assign({}, m, { base: newWeek ? 0 : (m.base || 0) + (bank[m.id] || 0) }));
  st.done = {}; st.walks = {}; st.bowls = {}; st.binsDone = {}; st.added = {};
  st.fridge = (st.fridge || []).map((f) => Object.assign({}, f, { days: f.days - days }));
  st.maint = (st.maint || []).map((m) => Object.assign({}, m, { ago: m.ago + days }));
  st.kibble = Math.max(0, (st.kibble || 0) - days);
  st.events = (st.events || []).filter((e) => e.every || !e.date || (e.rep ? !e.until || e.until >= week : (e.end || e.date) >= week));
  if (newWeek && st.plans) {
    // la semaine prévue à l'avance devient la semaine en cours ; les semaines passées sont oubliées
    const w = st.plans[week];
    if (w) { st.plan = Object.assign({}, w.plan || {}); st.locked = Object.assign({}, w.locked || {}); }
    const keep = {}; Object.keys(st.plans).forEach((k) => { if (k > week) keep[k] = st.plans[k]; });
    st.plans = keep;
  }
  st.lastDay = today;
  st.lastWeek = week;
  return true;
}
function loadSaved() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
let saveT = null;
let onSaved = null;
function saveSoon(st) {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const o = {};
    KEYS.forEach((k) => { if (k in st) o[k] = st[k]; });
    try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) {}
    if (onSaved) onSaved(st);
  }, 400);
}

// ---------- Écran toujours allumé ----------
// Le verrou est relâché par Android à chaque sortie de l'app, ou refusé en mode économie d'énergie :
// on le redemande à chaque retour et au moindre toucher. window.__wakeState sert au diagnostic (Réglages).
let wakeSentinel = null;
async function keepAwake() {
  if (window.__isPhone || window.__allowSleep) return;
  if (!('wakeLock' in navigator)) { window.__wakeState = 'non pris en charge'; return; }
  if (wakeSentinel && !wakeSentinel.released) return;
  if (document.visibilityState !== 'visible') return;
  try {
    wakeSentinel = await navigator.wakeLock.request('screen');
    window.__wakeState = 'actif';
    const ws = wakeSentinel; ws.addEventListener('release', () => { if (wakeSentinel === ws) { wakeSentinel = null; window.__wakeState = 'relâché'; setTimeout(keepAwake, 1000); } });
  } catch (e) { wakeSentinel = null; window.__wakeState = 'refusé (' + (e && e.name || 'erreur') + ')'; }
}
setInterval(keepAwake, 30000);
window.__keepAwake = keepAwake;
window.__releaseWake = () => { const w = wakeSentinel; wakeSentinel = null; window.__wakeState = 'rendu à Android (veille)'; if (w) w.release().catch(() => {}); };
addEventListener('pointerdown', () => { if (!wakeSentinel) keepAwake(); }, true);

// ---------- Mise à l'échelle 1280×800 ----------
// La version tablette est dessinée en 800 px de haut ; sa largeur s'étire pour remplir l'écran
// (ex. onglet Chrome avec barre d'adresse : écran plus « large » que 16:10), entre 1280 et 1600 px.
function fit() {
  const W = window.innerWidth, H = window.innerHeight;
  const w = Math.max(1280, Math.min(1600, Math.round(800 * W / H)));
  const s = Math.min(W / w, H / 800);
  document.documentElement.style.setProperty('--s', String(s));
  document.documentElement.style.setProperty('--w', w + 'px');
}

export function boot(h, render, Component, tplTablet, tplPhone, seasonExtras, phoneExtras, createSync) {
  const trees = { t: parseTemplate(tplTablet), p: parseTemplate(tplPhone) };
  const stage = document.getElementById('stage');
  // Téléphone : petit écran, ou tablette en portrait. Une tablette en paysage garde toujours la version tablette,
  // même quand la barre d'adresse de Chrome réduit la hauteur disponible.
  const isPhone = () => {
    const short = Math.min(screen.width || 0, screen.height || 0) || Math.min(window.innerWidth, window.innerHeight);
    if (short < 520) return true;               // vrai téléphone
    return window.innerWidth < 860;             // tablette en portrait
  };
  let phone = isPhone();
  window.__isPhone = phone;
  document.documentElement.classList.toggle('phone', phone);
  const comp = new Component({});
  Object.assign(comp.state, { seasonTheme: true, seasonFx: true, seasonPreview: '' });
  const saved = loadSaved();
  if (saved) Object.assign(comp.state, saved);
  const sync = createSync(comp, schedule);
  window.__exportState = () => { const o = {}; KEYS.forEach((k) => { if (k in comp.state) o[k] = comp.state[k]; }); return o; };
  window.__importState = (data) => { KEYS.forEach((k) => { if (k in data && k !== 'me' && k !== 'meAsked') comp.state[k] = data[k]; }); schedule(); };
  onSaved = (st) => sync.onLocalSave(st);
  rerender = () => {
    let vals;
    try {
      vals = comp.renderVals();
      Object.assign(vals, seasonExtras(comp, vals, phone), sync.extras(vals));
      if (phone) Object.assign(vals, phoneExtras(comp, vals));
    } catch (e) { console.error(e); return; }
    render(h('div', { style: 'display:contents' }, ...build(h, phone ? trees.p : trees.t, vals)), stage);
    saveSoon(comp.state);
  };
  rerender();
  if (comp.componentDidMount) comp.componentDidMount();
  sync.start(() => { if (rollover(comp.state)) schedule(); });
  setInterval(() => { if (rollover(comp.state)) schedule(); }, 60000);
  const onResize = () => {
    fit();
    const p = isPhone();
    if (p !== phone) {
      phone = p;
      window.__isPhone = p;
      document.documentElement.classList.toggle('phone', p);
      render(null, stage);
      schedule();
    }
  };
  fit();
  window.addEventListener('resize', onResize);
  if (!phone) keepAwake();
  document.addEventListener('visibilitychange', () => { if (!window.__isPhone) keepAwake(); });
}

export { DCLogic };
