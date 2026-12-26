/* Valeurs propres au mode téléphone (calculées à partir de celles de la tablette) */
export function phoneExtras(comp, v) {
  const st = comp.state, th = v.th, tab = st.tab;
  const known = ['courses', 'repas', 'agenda', 'plus', 'frigo', 'famille', 'maison', 'sante', 'settings'];
  const isHome = known.indexOf(tab) < 0;
  const sub = ['frigo', 'famille', 'maison', 'sante', 'settings'].indexOf(tab) >= 0;
  const navS = (on) => 'flex:1;min-width:0;height:58px;border:0;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;font-weight:600;' + (on ? 'background:' + th.accent + ';color:#17262C' : 'background:transparent;color:#B9C6C9');
  const ti = (new Date().getDay() + 6) % 7;
  const LONG = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const dayStyle = (i) => (i === ti ? 'box-shadow:inset 0 0 0 3px ' + th.accent : '');
  const TITLES = { courses: 'Courses', repas: 'Menus', agenda: 'Agenda', plus: 'Plus', frigo: 'Frigo & anti-gaspi', famille: 'Famille', maison: 'Maison & animaux', sante: 'Suivi santé', settings: 'Réglages' };
  const out = v.bins.filter((b) => b.out && !b.done)[0];
  return {
    pIsHome: isHome, pIsCourses: tab === 'courses', pIsRepas: tab === 'repas', pIsAgenda: tab === 'agenda', pIsPlus: tab === 'plus',
    pIsFrigo: tab === 'frigo', pIsFamille: tab === 'famille', pIsMaison: tab === 'maison', pIsSante: tab === 'sante', pIsSettings: tab === 'settings',
    pSub: sub, pNoSub: !sub, pTitle: TITLES[tab] || (v.greeting + (v.meName ? ' ' + v.meName : '') + ' !'),
    pNavHome: navS(isHome), pNavCourses: navS(tab === 'courses'), pNavRepas: navS(tab === 'repas'), pNavAgenda: navS(tab === 'agenda'), pNavPlus: navS(tab === 'plus' || sub),
    goPlus: () => comp.go('plus'), pBack: () => comp.go('plus'),
    pDays: v.days.map((d, i) => Object.assign({}, d, { long: LONG[i] + ' ' + d.n, today: d.isToday, pStyle: d.isToday ? dayStyle(i) : dayStyle(-1) })),
    pAgenda: v.agendaDays.map((d, i) => Object.assign({}, d, { long: LONG[i] + ' ' + d.n, today: d.isToday, pStyle: d.isToday ? dayStyle(i) : (d.isSel ? dayStyle(-1) + ';box-shadow:inset 0 0 0 3px var(--accent)' : dayStyle(-1)) })),
    pCats: v.cats.filter((c) => c.items.length),
    noCats: !v.cats.some((c) => c.items.length),
    noToday: !v.events.length,
    pNotes: v.notes.map((n) => Object.assign({}, n, { pStyle: n.style.replace(/transform:rotate\([^)]*\)/, '').replace('min-height:150px', 'min-height:0').replace('padding:18px', 'padding:14px 16px') })),
    noteCount: v.notes.length + ' mot' + (v.notes.length > 1 ? 's' : ''),
    hasIdeas: v.ideas.length > 0,
    binHint: out ? 'Poubelle à sortir ce soir' : 'Poubelles, entretien, chien',
    goSettings: () => comp.go('settings'),
    pTasks: v.tasks.slice().sort((a, b) => (b.whoId === st.me) - (a.whoId === st.me)).map((t) => Object.assign({}, t, { whoLabel: t.whoId === st.me ? 'Moi' : t.who })),
    pDefisTitle: st.me ? 'Mes défis du jour' : 'Défis du jour'
  };
}
