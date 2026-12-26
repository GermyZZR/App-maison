// Suivi santé personnel, en dehors de l'agenda familial.
// Chaque personne a son carnet : rendez-vous médicaux, cycle (règles), notes.
// Avec un code, le carnet est chiffré (AES-GCM, clé dérivée du code par PBKDF2) avant d'être
// enregistré et synchronisé : sans le code, ni la tablette, ni Dropbox ne peuvent le lire.
// Les données déchiffrées restent en mémoire, jamais dans le stockage.

const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (u) => btoa(String.fromCharCode.apply(null, new Uint8Array(u)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const ITER = 120000;
const RELOCK_MS = 3 * 60000;
const DAY = 864e5;
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MSHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const WD = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const FLOWS = [['l', 'Léger'], ['m', 'Moyen'], ['f', 'Abondant']];

async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(data, key, salt) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data)));
  return { v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
}
async function unseal(rec, key) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(rec.iv) }, key, unb64(rec.ct));
  return JSON.parse(dec.decode(pt));
}

const blank = () => ({ appts: [], periods: [], notes: [], cycleOn: false });
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const days = (a, b) => Math.round((b - a) / DAY);
const fmt = (s) => { const d = parse(s); return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MSHORT[d.getMonth()]; };
const uid = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- état en mémoire ----------
const open = {};   // id membre -> carnet déchiffré
const keys = {};   // id membre -> { key, salt } tant que c'est déverrouillé
let lastUse = Date.now();
let pinBuf = '', pinErr = '', busy = false, started = false, comp = null;

function lockAll() { Object.keys(open).forEach((k) => delete open[k]); Object.keys(keys).forEach((k) => delete keys[k]); pinBuf = ''; pinErr = ''; }

function recOf(m) { return (comp.state.health || {})[m]; }
const isLocked = (m) => { const r = recOf(m); return !!(r && r.ct); };

function book(m) {
  if (open[m]) return open[m];
  const r = recOf(m);
  if (!r) return blank();
  if (r.ct) return null; // verrouillé
  return Object.assign(blank(), r.data || {});
}

async function save(m, data) {
  open[m] = data;
  const k = keys[m];
  const rec = k ? await seal(data, k.key, k.salt) : { v: 1, data };
  rec.t = Date.now();
  comp.setState({ health: Object.assign({}, comp.state.health || {}, { [m]: rec }) });
}

function edit(m, fn) {
  const b = book(m); if (!b) return;
  const n = JSON.parse(JSON.stringify(b));
  fn(n);
  lastUse = Date.now();
  save(m, n);
}

// ---------- cycle ----------
function cycleStats(b) {
  const ps = (b.periods || []).slice().sort((a, c) => (a.start < c.start ? -1 : 1));
  const lens = [];
  for (let i = 1; i < ps.length; i++) { const l = days(parse(ps[i - 1].start), parse(ps[i].start)); if (l >= 15 && l <= 60) lens.push(l); }
  const recent = lens.slice(-6);
  const cyc = recent.length ? Math.round(recent.reduce((a, c) => a + c, 0) / recent.length) : 28;
  const durs = ps.filter((p) => p.end).map((p) => days(parse(p.start), parse(p.end)) + 1).filter((l) => l > 0 && l < 15).slice(-6);
  const dur = durs.length ? Math.round(durs.reduce((a, c) => a + c, 0) / durs.length) : 5;
  const last = ps[ps.length - 1] || null;
  const t = today0();
  let next = null, dayOf = 0, ongoing = false;
  if (last) {
    const s = parse(last.start);
    dayOf = days(s, t) + 1;
    ongoing = !last.end && dayOf <= 10;
    next = new Date(s.getTime() + cyc * DAY);
    while (next < t && !ongoing && days(next, t) > 3) next = new Date(next.getTime() + cyc * DAY);
  }
  const ovu = next ? new Date(next.getTime() - 14 * DAY) : null;
  return { ps, cyc, dur, last, next, dayOf, ongoing, ovu, known: lens.length };
}

function monthGrid(b, st, base, th) {
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const nDays = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const marks = {};
  st.ps.forEach((p) => {
    const s = parse(p.start), e = p.end ? parse(p.end) : new Date(s.getTime() + (p === st.last && st.ongoing ? Math.max(st.dayOf, 1) - 1 : st.dur - 1) * DAY);
    for (let d = s; d <= e; d = new Date(d.getTime() + DAY)) marks[iso(d)] = 'p';
  });
  for (let k = 0; k < 3 && st.next; k++) {
    const n = new Date(st.next.getTime() + k * st.cyc * DAY);
    for (let i = 0; i < st.dur; i++) { const d = iso(new Date(n.getTime() + i * DAY)); if (!marks[d]) marks[d] = 'q'; }
    const o = new Date(n.getTime() - 14 * DAY);
    for (let i = -5; i <= 1; i++) { const d = iso(new Date(o.getTime() + i * DAY)); if (!marks[d]) marks[d] = i === 0 ? 'o' : 'f'; }
  }
  const tIso = iso(today0());
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push({ n: '', style: 'height:30px' });
  for (let d = 1; d <= nDays; d++) {
    const k = iso(new Date(base.getFullYear(), base.getMonth(), d));
    const m = marks[k];
    const bg = m === 'p' ? '#E0607E' : m === 'q' ? '#F6C9D3' : m === 'o' ? '#3FA39A' : m === 'f' ? '#C9E8E4' : 'transparent';
    const col = m === 'p' || m === 'o' ? '#fff' : th.text;
    cells.push({ n: String(d), style: 'height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;background:' + bg + ';color:' + col + (k === tIso ? ';box-shadow:0 0 0 2px ' + th.primary : '') });
  }
  return { label: MONTHS[base.getMonth()] + ' ' + base.getFullYear(), cells };
}

// ---------- valeurs pour l'écran ----------
export function healthExtras(c, v) {
  comp = c;
  if (!started) {
    started = true;
    // reverrouillage : en quittant l'écran, en veille, ou après 3 min sans s'en servir
    setInterval(() => {
      if (!Object.keys(keys).length) return;
      if (c.state.tab !== 'sante' || window.__dormant || Date.now() - lastUse > RELOCK_MS) { lockAll(); c.setState({}); }
    }, 5000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { lockAll(); } });
  }
  const st = c.state, th = v.th;
  // sans membres enregistrés, un carnet « Moi » propre à l'appareil… mais synchronisé comme les autres
  const real = (st.members || []).filter((m) => m && m.id && m.name);
  const members = real.length ? real : [{ id: '_moi', name: 'Moi' }];
  const sel = members.some((m) => m.id === st.hWho) ? st.hWho : (members.some((m) => m.id === st.me) ? st.me : members[0].id);
  const mem = members.find((m) => m.id === sel);
  const locked = isLocked(sel) && !open[sel];
  const b = locked ? null : book(sel);
  const chip = (on) => 'height:44px;padding:0 16px;border-radius:14px;font-weight:600;font-size:14px;border:0;display:flex;align-items:center;gap:6px;' + (on ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.card + ';color:' + th.text);
  const set = (k) => (e) => c.setState({ [k]: e && e.target ? e.target.value : e });
  const touch = () => { lastUse = Date.now(); };

  const out = {
    hHasMember: true, hNoMembers: !real.length,
    hMembers: members.map((m) => ({ label: m.name, lock: isLocked(m.id) && !open[m.id], pick: () => { pinBuf = ''; pinErr = ''; c.setState({ hWho: m.id, hForm: '' }); }, style: chip(m.id === sel) })),
    hName: mem.name, hLocked: locked, hOpen: !locked, hHasPin: isLocked(sel) || !!keys[sel],
    hPinDots: [0, 1, 2, 3].map((i) => ({ style: 'width:18px;height:18px;border-radius:50%;' + (i < pinBuf.length ? 'background:' + th.primary : 'border:2px solid ' + th.muted) })),
    hPinErr: pinErr, hPinHasErr: !!pinErr, hPinBusy: busy,
    hPad: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => ({
      k, empty: !k, full: !!k,
      press: async () => {
        if (busy) return;
        if (k === '⌫') { pinBuf = pinBuf.slice(0, -1); c.setState({}); return; }
        if (pinBuf.length >= 4) return;
        pinBuf += k; pinErr = ''; c.setState({});
        if (pinBuf.length === 4) {
          busy = true; c.setState({});
          const r = recOf(sel);
          try {
            const salt = unb64(r.salt), key = await deriveKey(pinBuf, salt);
            open[sel] = Object.assign(blank(), await unseal(r, key));
            keys[sel] = { key, salt }; lastUse = Date.now();
          } catch (e) { pinErr = 'Code incorrect'; }
          pinBuf = ''; busy = false; c.setState({});
        }
      }
    })),
    hLock: () => { lockAll(); c.setState({}); },
    hForm: st.hForm || '',
    hFormPin: st.hForm === 'pin', hFormAppt: st.hForm === 'appt', hFormPeriod: st.hForm === 'period', hFormNote: st.hForm === 'note',
    hShowPin: () => c.setState({ hForm: 'pin', hPin1: '', hPin2: '', hPinMsg: '' }),
    hCancel: () => c.setState({ hForm: '' }),
    hPin1: st.hPin1 || '', hPin2: st.hPin2 || '', onHPin1: set('hPin1'), onHPin2: set('hPin2'), hPinMsg: st.hPinMsg || '',
    hSavePin: async () => {
      const a = (c.state.hPin1 || '').trim(), z = (c.state.hPin2 || '').trim();
      if (!/^\d{4}$/.test(a)) { c.setState({ hPinMsg: 'Le code doit faire 4 chiffres' }); return; }
      if (a !== z) { c.setState({ hPinMsg: 'Les deux codes sont différents' }); return; }
      const data = book(sel) || blank();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      keys[sel] = { key: await deriveKey(a, salt), salt };
      await save(sel, data);
      c.setState({ hForm: '', hPin1: '', hPin2: '' });
      c.toastMsg && c.toastMsg('Carnet de ' + mem.name + ' protégé par un code');
    },
    hRemovePin: async () => {
      if (!open[sel]) return;
      delete keys[sel];
      await save(sel, open[sel]);
      c.setState({ hForm: '' });
      c.toastMsg && c.toastMsg('Code retiré : le carnet n’est plus chiffré');
    }
  };
  if (!b) return out;

  // rendez-vous
  const tIso = iso(today0());
  const appts = (b.appts || []).slice().sort((a, z) => ((a.date + a.time) < (z.date + z.time) ? -1 : 1));
  const up = appts.filter((a) => a.date >= tIso), past = appts.filter((a) => a.date < tIso).reverse().slice(0, 4);
  const mkA = (a, old) => ({
    when: fmt(a.date) + (a.time ? ' · ' + a.time : ''), title: a.what || 'Rendez-vous', sub: [a.doc, a.place].filter(Boolean).join(' · '), hasSub: !!(a.doc || a.place),
    rel: old ? '' : (a.date === tIso ? "Aujourd'hui" : days(today0(), parse(a.date)) === 1 ? 'Demain' : 'Dans ' + days(today0(), parse(a.date)) + ' j'), hasRel: !old,
    del: () => edit(sel, (n) => { n.appts = n.appts.filter((x) => x.id !== a.id); }),
    style: 'display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:' + th.soft + (old ? ';opacity:.6' : '')
  });
  Object.assign(out, {
    hAppts: up.map((a) => mkA(a, false)), hPast: past.map((a) => mkA(a, true)), hNoAppt: !up.length, hHasPast: past.length > 0,
    hShowAppt: () => { touch(); c.setState({ hForm: 'appt', haDate: tIso, haTime: '', haWhat: '', haDoc: '', haPlace: '' }); },
    haDate: st.haDate || tIso, haTime: st.haTime || '', haWhat: st.haWhat || '', haDoc: st.haDoc || '', haPlace: st.haPlace || '',
    onHaDate: set('haDate'), onHaTime: set('haTime'), onHaWhat: set('haWhat'), onHaDoc: set('haDoc'), onHaPlace: set('haPlace'),
    hSaveAppt: () => {
      const s = c.state; if (!s.haDate) return;
      edit(sel, (n) => { n.appts.push({ id: uid(), date: s.haDate, time: s.haTime || '', what: (s.haWhat || '').trim(), doc: (s.haDoc || '').trim(), place: (s.haPlace || '').trim() }); });
      c.setState({ hForm: '' });
    }
  });

  // cycle
  const cs = cycleStats(b);
  const t0 = today0();
  const base = new Date(t0.getFullYear(), t0.getMonth() + (st.hMonth || 0), 1);
  const g = monthGrid(b, cs, base, th);
  const nextTxt = cs.next ? (cs.ongoing ? 'Règles en cours · jour ' + cs.dayOf : (days(t0, cs.next) <= 0 ? 'Règles attendues maintenant' : 'Prochaines règles vers le ' + cs.next.getDate() + ' ' + MONTHS[cs.next.getMonth()] + ' (dans ' + days(t0, cs.next) + ' j)')) : 'Note le premier jour de tes règles pour démarrer';
  Object.assign(out, {
    hCycleOn: !!b.cycleOn, hCycleOff: !b.cycleOn,
    hCycleToggle: () => edit(sel, (n) => { n.cycleOn = !n.cycleOn; }),
    hNext: nextTxt,
    hCycInfo: cs.last ? (cs.ongoing ? '' : 'Jour ' + cs.dayOf + ' du cycle · ') + 'cycle moyen ' + cs.cyc + ' j · règles ' + cs.dur + ' j' + (cs.known < 2 ? ' (estimation, à affiner)' : '') : '',
    hHasCycInfo: !!cs.last,
    hFertile: cs.ovu && !cs.ongoing && cs.ovu > t0 ? 'Période fertile estimée du ' + new Date(cs.ovu.getTime() - 5 * DAY).getDate() + ' au ' + new Date(cs.ovu.getTime() + DAY).getDate() + ' ' + MSHORT[new Date(cs.ovu.getTime() + DAY).getMonth()] : '',
    hMonthLabel: g.label, hCells: g.cells,
    hPrevM: () => { touch(); c.setState({ hMonth: (c.state.hMonth || 0) - 1 }); }, hNextM: () => { touch(); c.setState({ hMonth: (c.state.hMonth || 0) + 1 }); },
    hOngoing: cs.ongoing, hNotOngoing: !cs.ongoing,
    hStartToday: () => edit(sel, (n) => { if (!n.periods.some((p) => p.start === tIso)) n.periods.push({ id: uid(), start: tIso, end: '', flow: 'm' }); }),
    hEndToday: () => edit(sel, (n) => { const l = n.periods.slice().sort((a, z) => (a.start < z.start ? -1 : 1)).pop(); if (l && !l.end) { const p = n.periods.find((x) => x.id === l.id); p.end = tIso; } }),
    hShowPeriod: () => { touch(); c.setState({ hForm: 'period', hpStart: tIso, hpEnd: '', hpFlow: 'm', hpNote: '' }); },
    hpStart: st.hpStart || tIso, hpEnd: st.hpEnd || '', hpNote: st.hpNote || '', onHpStart: set('hpStart'), onHpEnd: set('hpEnd'), onHpNote: set('hpNote'),
    hFlows: FLOWS.map(([k, l]) => ({ label: l, pick: () => c.setState({ hpFlow: k }), style: chip((st.hpFlow || 'm') === k).replace('height:44px', 'height:38px') })),
    hSavePeriod: () => {
      const s = c.state; if (!s.hpStart) return;
      edit(sel, (n) => { n.periods = n.periods.filter((p) => p.start !== s.hpStart); n.periods.push({ id: uid(), start: s.hpStart, end: s.hpEnd && s.hpEnd >= s.hpStart ? s.hpEnd : '', flow: s.hpFlow || 'm', note: (s.hpNote || '').trim() }); });
      c.setState({ hForm: '' });
    },
    hPeriods: cs.ps.slice().reverse().slice(0, 4).map((p) => ({
      label: fmt(p.start) + (p.end ? ' → ' + fmt(p.end) : ' (en cours)'),
      sub: (FLOWS.find((f) => f[0] === p.flow) || ['', ''])[1] + (p.note ? ' · ' + p.note : ''),
      del: () => edit(sel, (n) => { n.periods = n.periods.filter((x) => x.id !== p.id); })
    })),
    hHasPeriods: cs.ps.length > 0
  });

  // notes (symptômes, traitements, vaccins, mesures…)
  const notes = (b.notes || []).slice().sort((a, z) => (a.date < z.date ? 1 : -1)).slice(0, 8);
  Object.assign(out, {
    hNotes: notes.map((n) => ({ when: fmt(n.date), text: n.text, del: () => edit(sel, (x) => { x.notes = x.notes.filter((y) => y.id !== n.id); }) })),
    hNoNotes: !notes.length,
    hShowNote: () => { touch(); c.setState({ hForm: 'note', hnDate: tIso, hnText: '' }); },
    hnDate: st.hnDate || tIso, hnText: st.hnText || '', onHnDate: set('hnDate'), onHnText: set('hnText'),
    hSaveNote: () => {
      const s = c.state, tx = (s.hnText || '').trim(); if (!tx) return;
      edit(sel, (n) => { n.notes.push({ id: uid(), date: s.hnDate || tIso, text: tx }); });
      c.setState({ hForm: '' });
    }
  });
  return out;
}
