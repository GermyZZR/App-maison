/* Synchronisation Dropbox v2 : un fichier partagé, fusion élément par élément.
   - listes (membres, courses, événements…) : chaque élément porte sa date de modification, les suppressions sont mémorisées ;
   - tableaux de cases (cochés, menus…) : chaque case a sa date ;
   - valeurs simples : la plus récente gagne.
   Les photos des plats sont envoyées à part dans /App Maison/photos/. */
const ARR = ['members', 'tasks', 'events', 'extra', 'fridge', 'notes', 'maint', 'myRecipes', 'rewards', 'redeemed', 'cals', 'extEvents', 'binSched'];
const MAP = ['plan', 'locked', 'checked', 'done', 'added', 'status', 'binsDone', 'walks', 'bowls', 'freq', 'health', 'plans', 'catMap'];
const SCAL = ['kibble', 'goal', 'servings', 'defisOn', 'lastDay', 'lastWeek', 'saved', 'aisles', 'famCode', 'fullMeal'];
export const SYNC_KEYS = ARR.concat(MAP, SCAL);
const DIR = '/App Maison';
const FILE = DIR + '/maison.json';
const API = window.__DBX_API || { auth: 'https://www.dropbox.com/oauth2/authorize', token: 'https://api.dropboxapi.com/oauth2/token', rpc: 'https://api.dropboxapi.com/2', content: 'https://content.dropboxapi.com/2' };
const LS_AUTH = 'maison.dbx', LS_META = 'maison.sync2', LS_PKCE = 'maison.pkce', LS_DISH = 'maison.dishv';
const TOMB_DAYS = 60;

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const b64url = (buf) => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

// Découpe une rubrique de l'état en éléments { id: valeur }
function entriesOf(key, val) {
  const out = {};
  if (ARR.indexOf(key) >= 0) (val || []).forEach((x, i) => { if (x !== undefined) out[x && x.id != null ? String(x.id) : '#' + i] = x; });
  else if (MAP.indexOf(key) >= 0) Object.keys(val || {}).forEach((k) => { if (val[k] !== undefined) out[k] = val[k]; });
  else if (val !== undefined) out._ = val;
  return out;
}

export function createSync(comp, schedule) {
  const auth = load(LS_AUTH, {});
  const S = load(LS_META, { E: {}, R: {}, rev: null, linked: false, init: false });
  const dishV = load(LS_DISH, {});
  const pk0 = load(LS_PKCE, null);
  const ui = { key: auth.key || '', code: '', manual: !!(pk0 && pk0.manual && Date.now() - (pk0.at || 0) < 15 * 60000), status: '', busy: false };
  let again = false, pushT = null, firstDone = null;
  const connected = () => !!auth.refresh;
  const saveAuth = () => store(LS_AUTH, auth);
  const saveMeta = () => store(LS_META, S);
  const setStatus = (s) => { ui.status = s; schedule(); };

  // Première ouverture : l'état actuel sert de référence, sans être marqué comme modifié
  if (!S.init) {
    SYNC_KEYS.forEach((k) => {
      const e = entriesOf(k, comp.state[k]);
      S.E[k] = {};
      Object.keys(e).forEach((id) => { S.E[k][id] = { t: 0, h: JSON.stringify(e[id]) }; });
    });
    S.init = true;
    saveMeta();
  }

  // Repère les éléments modifiés / ajoutés / supprimés localement
  function track(st) {
    const now = Date.now();
    let dirty = false;
    SYNC_KEYS.forEach((k) => {
      if (!(k in st)) return;
      const cur = entriesOf(k, st[k]);
      const E = S.E[k] || (S.E[k] = {});
      Object.keys(cur).forEach((id) => {
        const h = JSON.stringify(cur[id]);
        const e = E[id];
        if (!e || e.del || e.h !== h) { E[id] = { t: now, h }; dirty = true; }
      });
      Object.keys(E).forEach((id) => {
        if (!(id in cur) && !E[id].del) { E[id] = { t: now, del: true }; dirty = true; }
        else if (E[id].del && now - E[id].t > TOMB_DAYS * 864e5) delete E[id];
      });
    });
    return dirty;
  }

  // Applique les éléments distants plus récents
  function merge(remote, adoptAll) {
    const re = (remote && remote.e) || {};
    let changed = false;
    SYNC_KEYS.forEach((k) => {
      const rk = re[k];
      if (!rk) return;
      const E = S.E[k] || (S.E[k] = {});
      const R = S.R[k] || (S.R[k] = {});
      const cur = entriesOf(k, comp.state[k]);
      let touched = false;
      if (adoptAll) {
        Object.keys(E).forEach((id) => { if (!(id in rk)) { delete cur[id]; delete E[id]; touched = true; } });
      }
      Object.keys(rk).forEach((id) => {
        const r = rk[id];
        R[id] = r.t;
        const l = E[id];
        if (adoptAll || !l || r.t > l.t) {
          if (r.del) { if (id in cur) { delete cur[id]; touched = true; } E[id] = { t: r.t, del: true }; }
          else { const h = JSON.stringify(r.v); if (!l || l.h !== h || l.del) touched = true; cur[id] = r.v; E[id] = { t: r.t, h }; }
        }
      });
      if (!touched) return;
      changed = true;
      if (ARR.indexOf(k) >= 0) {
        const order = (comp.state[k] || []).map((x, i) => (x && x.id != null ? String(x.id) : '#' + i));
        Object.keys(rk).forEach((id) => { if (order.indexOf(id) < 0) order.push(id); });
        comp.state[k] = (adoptAll ? Object.keys(rk) : order).filter((id) => id in cur).map((id) => cur[id]);
      } else if (MAP.indexOf(k) >= 0) comp.state[k] = cur;
      else if ('_' in cur) comp.state[k] = cur._;
    });
    return changed;
  }
  const needPush = () => SYNC_KEYS.some((k) => { const E = S.E[k] || {}, R = S.R[k] || {}; return Object.keys(E).some((id) => E[id].t > (R[id] || 0)); });
  function buildDoc() {
    const e = {};
    SYNC_KEYS.forEach((k) => {
      const E = S.E[k] || {};
      e[k] = {};
      Object.keys(E).forEach((id) => { if (!E[id].del && E[id].h === undefined) return; e[k][id] = E[id].del ? { t: E[id].t, del: true } : { t: E[id].t, v: JSON.parse(E[id].h) }; });
    });
    return JSON.stringify({ v: 2, app: 'App Maison', e });
  }

  // ---- Connexion Dropbox (PKCE) ----
  const redirectUri = () => location.origin + location.pathname;
  async function startAuth(manual) {
    const key = (ui.key || '').trim();
    if (!key) { setStatus('Indiquez d’abord la clé de l’application Dropbox.'); return; }
    auth.key = key; saveAuth();
    // un 2e appui dans les 15 min réutilise la même demande : un code déjà affiché par Dropbox reste valable
    const old = load(LS_PKCE, null);
    const reuse = old && old.key === key && !!old.manual === !!manual && Date.now() - (old.at || 0) < 15 * 60000;
    const verifier = reuse ? old.verifier : b64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const state = reuse ? old.state : b64url(crypto.getRandomValues(new Uint8Array(12)));
    store(LS_PKCE, { verifier, state, manual: !!manual, key, at: reuse ? old.at : Date.now() });
    const q = new URLSearchParams({ client_id: key, response_type: 'code', code_challenge: challenge, code_challenge_method: 'S256', token_access_type: 'offline', state });
    if (!manual) q.set('redirect_uri', redirectUri());
    const url = API.auth + '?' + q.toString();
    if (manual) {
      ui.manual = true; setStatus('Autorisez l’accès dans Dropbox, copiez le code, puis revenez ici et collez-le ci-dessous.');
      const w = window.open(url, '_blank');
      if (!w) location.href = url; // ouverture bloquée : on y va dans cet onglet, le code restera attendu au retour
    }
    else location.href = url;
  }
  async function exchange(code, withRedirect) {
    const p = load(LS_PKCE, null);
    if (!p) throw new Error('aucune demande en cours : touchez « Connexion avec un code » puis recommencez.');
    if (p.key && auth.key && p.key !== auth.key) throw new Error('la clé a changé depuis la demande : retouchez « Connexion avec un code ».');
    const body = new URLSearchParams({ code: code.trim(), grant_type: 'authorization_code', code_verifier: p.verifier, client_id: auth.key });
    if (withRedirect) body.set('redirect_uri', redirectUri());
    const r = await fetch(API.token, { method: 'POST', body });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.refresh_token) {
      const d = String(j.error_description || j.error || '');
      if (/code doesn't exist|invalid_grant|expired/i.test(d)) throw new Error('code refusé (déjà utilisé, expiré ou issu d’une autre demande). Retouchez « Connexion avec un code », autorisez, puis collez le nouveau code tout de suite.');
      if (/code_verifier|verifier/i.test(d)) throw new Error('le code ne correspond pas à cette demande. Retouchez « Connexion avec un code » une seule fois, puis collez le code affiché.');
      if (/client_id|app/i.test(d)) throw new Error('clé d’application incorrecte : vérifiez l’App key.');
      throw new Error(d || ('Dropbox a refusé le code (erreur ' + r.status + ')'));
    }
    auth.refresh = j.refresh_token; auth.access = j.access_token; auth.exp = Date.now() + (j.expires_in || 14400) * 1000;
    saveAuth();
    localStorage.removeItem(LS_PKCE);
    S.linked = false; S.rev = null; S.R = {}; saveMeta();
    ui.manual = false; ui.code = '';
  }
  async function token(force) {
    if (!force && auth.access && auth.exp > Date.now() + 60000) return auth.access;
    const r = await fetch(API.token, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: auth.refresh, client_id: auth.key }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) { const e = new Error('auth'); e.auth = true; throw e; }
    auth.access = j.access_token; auth.exp = Date.now() + (j.expires_in || 14400) * 1000; saveAuth();
    return auth.access;
  }
  async function call(fn) {
    let tok = await token();
    let r = await fn(tok);
    if (r.status === 401) { tok = await token(true); r = await fn(tok); }
    return r;
  }
  const rpc = (path, arg) => call((t) => fetch(API.rpc + path, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(arg) }));
  // traduit une réponse d'erreur Dropbox en explication claire
  async function fail(r, what) {
    let t = ''; try { t = await r.text(); } catch (x) {}
    const e = new Error(what + ' ' + r.status + ' ' + t.slice(0, 160));
    if (/missing_scope/.test(t)) e.why = 'Permissions Dropbox manquantes. Dans la console Dropbox, onglet Permissions : cochez files.metadata.read, files.content.read et files.content.write, cliquez sur Submit, puis ici « Déconnecter » et « Connecter Dropbox » à nouveau.';
    else if (/invalid_access_token|expired_access_token/.test(t) || r.status === 401) { e.auth = true; }
    else if (/insufficient_space/.test(t)) e.why = 'Dropbox est plein : libérez de la place.';
    else if (/disallowed_name|malformed_path/.test(t)) e.why = 'Chemin de fichier refusé par Dropbox (' + what + ').';
    else if (r.status === 400 && /app.*disabled|app_id/i.test(t)) e.why = 'Application Dropbox désactivée ou clé incorrecte : vérifiez l’App key.';
    else if (r.status === 429) e.why = 'Dropbox demande de patienter (trop de requêtes). Nouvel essai bientôt.';
    else e.why = 'Dropbox a répondu « ' + (t.replace(/[{}"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || ('erreur ' + r.status)) + ' ».';
    throw e;
  }
  const getMeta = async () => {
    const r = await rpc('/files/get_metadata', { path: FILE });
    if (r.status === 409) { const t = await r.clone().text().catch(() => ''); if (/not_found/.test(t)) return null; return fail(r, 'lecture'); }
    if (!r.ok) return fail(r, 'lecture');
    return r.json();
  };
  const downloadRaw = (path) => call((t) => fetch(API.content + '/files/download', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Dropbox-API-Arg': JSON.stringify({ path }) } }));
  const uploadRaw = (path, body, mode) => call((t) => fetch(API.content + '/files/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/octet-stream', 'Dropbox-API-Arg': JSON.stringify({ path, mode, autorename: false, mute: true }) }, body }));

  // ---- Photos des plats ----
  const pending = load('maison.dishq', {});
  const savePending = () => store('maison.dishq', pending);
  window.__queueDish = (id, ts) => { dishV[id] = ts; store(LS_DISH, dishV); pending[id] = ts; savePending(); if (connected()) { clearTimeout(pushT); pushT = setTimeout(cycle, 1500); } };
  async function syncDishes() {
    if (!window.PhotoStore || !window.PhotoStore.dishGet) return;
    for (const id of Object.keys(pending)) {
      const blob = await window.PhotoStore.dishGet(id);
      if (blob) {
        const r = await uploadRaw(DIR + '/photos/' + id + '.jpg', blob, { '.tag': 'overwrite' });
        if (!r.ok) await fail(r, 'photo');
      }
      delete pending[id]; savePending();
    }
    let got = false;
    for (const r of comp.state.myRecipes || []) {
      if (!r.photo || dishV[r.id] === r.photo || pending[r.id]) continue;
      const res = await downloadRaw(DIR + '/photos/' + r.id + '.jpg');
      if (res.ok) { await window.PhotoStore.dishPut(r.id, await res.blob(), true); got = true; }
      dishV[r.id] = r.photo; store(LS_DISH, dishV);
    }
    if (got && window.__onDishSynced) window.__onDishSynced();
  }

  async function cycle() {
    if (!connected()) return;
    if (ui.busy) { again = true; return; }
    ui.busy = true;
    try {
      track(comp.state);
      for (let attempt = 0; attempt < 4; attempt++) {
        const meta = await getMeta();
        let changed = false;
        if (meta && meta.rev !== S.rev) {
          const res = await downloadRaw(FILE);
          if (!res.ok) await fail(res, 'téléchargement');
          const remote = JSON.parse(await res.text());
          if (remote && remote.v === 2) changed = merge(remote, !S.linked);
          S.rev = meta.rev;
          S.linked = true;
        }
        if (changed) { schedule(); if (comp.toastMsg && S.announce) comp.toastMsg('Mis à jour depuis un autre appareil'); }
        if (meta && !needPush()) break;
        const up = await uploadRaw(FILE, buildDoc(), meta ? { '.tag': 'update', update: meta.rev } : { '.tag': 'add' });
        if (up.status === 409) { const t = await up.clone().text().catch(() => ''); if (/conflict|update/.test(t) && !/missing_scope|insufficient/.test(t)) { S.rev = null; continue; } await fail(up, 'envoi'); }
        if (!up.ok) await fail(up, 'envoi');
        const j = await up.json();
        S.rev = j.rev;
        SYNC_KEYS.forEach((k) => { const E = S.E[k] || {}; const R = S.R[k] || (S.R[k] = {}); Object.keys(E).forEach((id) => { R[id] = E[id].t; }); });
        S.linked = true;
        break;
      }
      await syncDishes();
      S.announce = true;
      saveMeta();
      ui.status = 'Synchronisé à ' + hm(new Date());
    } catch (e) {
      console.warn('sync', e && e.message);
      if (e.auth) { auth.refresh = ''; auth.access = ''; saveAuth(); ui.status = 'Connexion Dropbox expirée : reconnectez-vous.'; }
      else ui.status = navigator.onLine === false ? 'Hors ligne : les modifications partiront au retour du réseau.' : (e && e.why ? 'Synchro impossible : ' + e.why : 'Synchro impossible pour l’instant (' + ((e && e.message) || 'erreur') .slice(0, 60) + '), nouvel essai bientôt.');
    } finally {
      ui.busy = false;
      schedule();
      if (firstDone) { const f = firstDone; firstDone = null; f(); }
      if (again) { again = false; setTimeout(cycle, 400); }
    }
  }

  return {
    connected,
    onLocalSave(st) {
      if (track(st)) {
        saveMeta();
        if (connected()) { clearTimeout(pushT); pushT = setTimeout(cycle, 1500); }
      }
    },
    async start(onFirst) {
      const q = new URLSearchParams(location.search);
      if (q.get('dbkey')) { auth.key = q.get('dbkey'); ui.key = auth.key; saveAuth(); }
      const p = load(LS_PKCE, null);
      if (q.get('code') && p && q.get('state') === p.state) {
        try { await exchange(q.get('code'), true); ui.status = 'Dropbox connecté !'; }
        catch (e) { ui.status = 'Échec de connexion : ' + e.message; }
      }
      if (q.get('code') || q.get('dbkey') || q.get('error')) history.replaceState(null, '', location.pathname);
      if (connected()) {
        firstDone = onFirst;
        const guard = setTimeout(() => { if (firstDone) { const f = firstDone; firstDone = null; f(); } }, 6000);
        cycle().then(() => clearTimeout(guard));
      } else onFirst();
      let slow = 0;
      setInterval(() => { if (window.__dormant && (++slow % 6)) return; if (connected() && document.visibilityState === 'visible') cycle(); }, 20000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') cycle(); });
      window.addEventListener('online', () => cycle());
    },
    extras(v) {
      const th = v.th;
      const btn = (kind) => 'height:44px;padding:0 16px;border:0;border-radius:14px;font-weight:600;font-size:14px;flex-shrink:0;' + (kind === 'p' ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.soft + ';color:' + th.text);
      const on = connected();
      return {
        syncConnected: on, syncNotConnected: !on,
        syncStatus: ui.status || (on ? 'Connecté à Dropbox' : 'Non connecté : les données restent sur cet appareil.'),
        syncManual: ui.manual && !on,
        dbKey: ui.key, onDbKey: (e) => { ui.key = e.target.value; schedule(); },
        dbCode: ui.code, onDbCode: (e) => { ui.code = e.target.value; schedule(); },
        connectDropbox: () => startAuth(false), connectManual: () => startAuth(true),
        submitCode: async () => {
          if (!ui.code.trim()) return;
          try { await exchange(ui.code.replace(/\s+/g, ''), false); setStatus('Dropbox connecté !'); cycle(); }
          catch (e) { setStatus('Échec de connexion : ' + e.message); }
        },
        syncNow: () => { ui.status = 'Synchronisation…'; schedule(); cycle(); },
        disconnectDropbox: () => { auth.refresh = ''; auth.access = ''; saveAuth(); S.linked = false; S.rev = null; S.R = {}; saveMeta(); setStatus('Déconnecté : les données restent sur cet appareil.'); },
        syncBtnP: btn('p'), syncBtnS: btn('s'),
        syncInput: 'height:48px;border:0;border-radius:14px;background:' + th.soft + ';padding:0 14px;font-size:15px;color:' + th.text + ';min-width:0;flex:none',
        syncInputRow: 'height:48px;border:0;border-radius:14px;background:' + th.soft + ';padding:0 14px;font-size:15px;color:' + th.text + ';min-width:0;flex:1'
      };
    }
  };
}
