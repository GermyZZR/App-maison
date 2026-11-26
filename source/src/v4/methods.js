  // ===== v4 : recettes perso, qui suis-je, défis ludiques, courses malines, sauvegarde, rappels =====
  foodPal(key) {
    const P = {
      tomato: ['#E5533D', '#F4A340', '#5E9B5E', '#FBE0D8'], cream: ['#F2D49B', '#C98B4A', '#5E9B5E', '#FBEFD9'],
      green: ['#8CC084', '#E8C547', '#3F7D4F', '#E3F1DE'], curry: ['#E9A23B', '#F3D28A', '#5E9B5E', '#FCEBD0'],
      fish: ['#F3A88E', '#F7E3A1', '#4F8F5E', '#FCE6DD'], soup: ['#D98943', '#F1C27D', '#5B8F5B', '#F8E4CF'],
      pasta: ['#E8C26A', '#D9583F', '#5E9B5E', '#FBF0D2'], berry: ['#B5577A', '#F0A0B8', '#6FA37F', '#F6DEE6']
    };
    return P[key] || P.cream;
  }
  refreshMeals() {
    const m = Object.assign({}, this.baseMeals);
    (this.state.myRecipes || []).forEach((r) => {
      const p = this.foodPal(r.pal);
      const base = this.baseMeals[r.id];
      m[r.id] = {
        id: r.id, t: r.t || 'Sans titre', time: r.time || '', ing: r.ing || [], steps: r.steps || [], serv: r.serv || 4,
        c: p[0], c2: p[1], c3: p[2], bg: p[3], pal: r.pal || 'cream', veg: !!r.veg, quick: this.stepDur(r.time || '') <= 1800 && !!r.time,
        uses: base ? base.uses : [], own: !base, photo: r.photo || 0
      };
    });
    m.none = { id: 'none', t: 'À choisir', time: '', ing: [], steps: [], serv: 4, c: '#D5DCD9', c2: '#C2CBC7', c3: '#AFBAB5', bg: '#E6EBE9', veg: false, quick: true, uses: [], none: true };
    const urls = this.state.dishUrls || {};
    Object.keys(m).forEach((id) => { const x = m[id]; x.img = urls[id] || ''; x.noImg = !x.img; if (!x.serv) x.serv = 4; });
    this.meals = m;
  }
  mealOf(id) { return this.meals[id] || this.meals.none; }
  scaleIng(s, f) {
    if (Math.abs(f - 1) < 0.01) return s;
    return String(s).replace(/^(\d+(?:[.,]\d+)?|½|¼|¾)(\s*)/, (m0, n, sp) => {
      const v = n === '½' ? 0.5 : n === '¼' ? 0.25 : n === '¾' ? 0.75 : parseFloat(n.replace(',', '.'));
      let x = v * f;
      x = x >= 100 ? Math.round(x / 10) * 10 : (x >= 10 ? Math.round(x) : Math.round(x * 2) / 2);
      return String(x).replace('.', ',') + sp;
    });
  }
  ingOf(r) { const f = (this.state.servings || 4) / (r.serv || 4); return (r.ing || []).map((x) => this.scaleIng(x, f)); }
  loadDish() {
    if (!window.PhotoStore || !window.PhotoStore.dishAll) return;
    window.PhotoStore.dishAll().then((urls) => this.setState({ dishUrls: urls })).catch(() => {});
  }
  openEditor(id) {
    const r = id ? this.mealOf(id) : null;
    const nid = r && !r.none ? r.id : 'u' + Date.now().toString(36);
    this.setState({
      editR: { id: nid, isNew: !r || r.none, own: !r || r.none || !!r.own, t: r && !r.none ? r.t : '', time: r && !r.none ? r.time : '', serv: r && !r.none ? (r.serv || 4) : 4,
        veg: r && !r.none ? !!r.veg : false, pal: r && !r.none ? (r.pal || 'cream') : 'cream', ing: r && !r.none ? r.ing.join('\n') : '', steps: r && !r.none ? r.steps.join('\n') : '',
        photo: r && !r.none ? (r.photo || 0) : 0, paste: '', pasteOpen: false, del: false },
      pickOpen: false
    });
  }
  editSet(patch) { this.setState({ editR: Object.assign({}, this.state.editR, patch) }); }
  parseRecipeText(txt) {
    const lines = String(txt || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return null;
    const out = { t: lines[0].replace(/^recette\s*:?\s*/i, ''), ing: [], steps: [], time: '' };
    const all = lines.join(' ').toLowerCase();
    const tm = all.match(/(\d+\s*h(?:\s*\d+)?|\d+\s*min(?:utes)?)/);
    if (tm) out.time = tm[1].replace('minutes', 'min');
    let mode = 'ing';
    lines.slice(1).forEach((l) => {
      const low = l.toLowerCase();
      if (/^ingr[ée]dients?\b/.test(low)) { mode = 'ing'; return; }
      if (/^(pr[ée]paration|instructions?|[ée]tapes?|d[ée]roul[ée]|m[ée]thode)\b/.test(low)) { mode = 'steps'; return; }
      if (/^(temps|cuisson|repos|portions?|personnes?|pour \d)/.test(low) && l.length < 60) return;
      if (mode === 'ing' && l.length > 70) mode = 'steps';
      const clean = l.replace(/^[-•*·▪◦–]\s*/, '').replace(/^([ée]tape\s*)?\d+\s*[.):-]\s*/i, mode === 'steps' ? '' : '$&');
      if (clean) out[mode === 'ing' ? 'ing' : 'steps'].push(mode === 'steps' ? clean.replace(/^([ée]tape\s*)?\d+\s*[.):-]\s*/i, '') : clean);
    });
    return out;
  }
  applyPaste() {
    const p = this.parseRecipeText(this.state.editR.paste);
    if (!p) return;
    const e = this.state.editR;
    this.editSet({ t: p.t || e.t, time: p.time || e.time, ing: p.ing.join('\n') || e.ing, steps: p.steps.join('\n') || e.steps, pasteOpen: false, paste: '' });
    this.toastMsg('Recette remplie : vérifiez avant d’enregistrer');
  }
  onDishPhoto(ev) {
    const f = ev && ev.target && ev.target.files && ev.target.files[0];
    if (ev && ev.target) ev.target.value = '';
    if (!f || !window.PhotoStore || !window.PhotoStore.dishPut) return;
    const id = this.state.editR.id;
    const ts = Date.now();
    window.PhotoStore.dishPut(id, f).then(() => {
      this.editSet({ photo: ts });
      if (window.__queueDish) window.__queueDish(id, ts);
      this.loadDish();
      this.toastMsg('Photo ajoutée');
    }).catch(() => this.toastMsg('Photo impossible à enregistrer'));
  }
  saveRecipe() {
    const e = this.state.editR;
    const t = (e.t || '').trim();
    if (!t) { this.toastMsg('Donnez un nom à la recette'); return; }
    const lines = (s) => String(s || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const rec = { id: e.id, t, time: (e.time || '').trim(), serv: e.serv || 4, veg: !!e.veg, pal: e.pal || 'cream', ing: lines(e.ing), steps: lines(e.steps) };
    if (e.photo) rec.photo = e.photo;
    const list = (this.state.myRecipes || []).filter((x) => x.id !== e.id).concat([rec]);
    const patch = { myRecipes: list, editR: null };
    if (this.state.pickSlot && e.isNew) {
      patch.plan = Object.assign({}, this.state.plan, { [this.state.pickSlot]: e.id });
      patch.locked = Object.assign({}, this.state.locked, { [this.state.pickSlot]: true });
      patch.pickSlot = null;
    }
    this.setState(patch);
    this.chime('success');
    this.toastMsg(e.isNew ? 'Nouvelle recette : ' + t : 'Recette enregistrée');
  }
  deleteRecipe() {
    const e = this.state.editR;
    if (!e.del) { this.editSet({ del: true }); return; }
    this.setState({ myRecipes: (this.state.myRecipes || []).filter((x) => x.id !== e.id), editR: null, recipe: null });
    this.toastMsg(e.own ? 'Recette supprimée' : 'Recette d’origine rétablie');
  }
  pickRecipe(id) {
    const slot = this.state.pickSlot;
    if (!slot) { this.setState({ pickOpen: false, recipe: id, slot: null }); return; }
    this.setState({ plan: Object.assign({}, this.state.plan, { [slot]: id }), locked: Object.assign({}, this.state.locked, { [slot]: true }), pickOpen: false, pickSlot: null, recipe: id, slot });
    this.chime('tick');
    this.toastMsg('Menu modifié : ' + this.mealOf(id).t);
  }
  setMe(id) {
    const p = { me: id, meAsked: true };
    if (id) { p.noteWho = id; p.evtWho = id; p.newTaskWho = id; }
    this.setState(p);
  }
  updateMember(id, fn) { this.setState({ members: this.state.members.map((m) => (m.id === id ? fn(Object.assign({}, m)) : m)) }); }
  dayKey(d) { return this.iso(d || new Date()); }
  streakOf(m) {
    const today = this.dayKey();
    const y = new Date(); y.setDate(y.getDate() - 1);
    return (m.lastActive === today || m.lastActive === this.dayKey(y)) ? (m.streak || 0) : 0;
  }
  badgesOf(m) {
    const b = [];
    const tot = m.total || 0, best = Math.max(m.best || 0, this.streakOf(m));
    if (tot >= 50) b.push('Apprenti');
    if (tot >= 200) b.push('Pilier de la maison');
    if (tot >= 500) b.push('Légende');
    if (best >= 3) b.push('En série');
    if (best >= 7) b.push('Semaine parfaite');
    if (best >= 30) b.push('Inarrêtable');
    return b;
  }
  redeem(rw, mid) {
    const m = this.state.members.filter((x) => x.id === mid)[0];
    if (!m || (m.wallet || 0) < rw.cost) { this.toastMsg('Pas assez d’étoiles'); return; }
    this.updateMember(mid, (x) => { x.wallet = (x.wallet || 0) - rw.cost; return x; });
    this.setState({ redeemed: [{ id: 'g' + Date.now(), who: mid, label: rw.label, cost: rw.cost, at: this.dayKey() }].concat(this.state.redeemed || []).slice(0, 30), shopFor: null });
    this.chime('success');
    this.party();
    this.toastMsg(m.name + ' a gagné : ' + rw.label + ' !');
  }
  classify(label) {
    const l = ' ' + String(label || '').toLowerCase() + ' ';
    const R = [
      ['epi', /lait de coco|lait d'amande|lait d’avoine|sauce|coulis|bouillon|conserve|en boîte|boîtes? de|farine|sucre|riz|pâtes\b|spaghetti|lentilles|semoule|quinoa|huile|vinaigre|moutarde|ketchup|mayonnaise|épice|curry|cumin|sel\b|poivre|levure|chocolat|céréales|biscuit|confiture|nutella|miel|café|thé |galettes? de blé|tortilla|chips|haricots rouges|pois chiches|lait de|soja/],
      ['sur', /surgel|glace\b|glaces\b|frites|petits pois surgelés/],
      ['boi', /\beau\b|eaux|jus\b|soda|\bvin\b|bière|sirop|coca|limonade|boisson/],
      ['mai', /vaisselle|éponge|papier|lessive|savon|shampo|dentifrice|poubelle|croquette|litière|nettoyant|essuie|mouchoir|couche|gel douche|déodorant|javel|sopalin|pile\b|piles\b|ampoule/],
      ['bou', /poulet|bœuf|boeuf|porc|veau|agneau|steak|viande|haché|saumon|cabillaud|poisson|crevette|jambon|lardon|saucisse|chorizo|charcuterie|dinde|canard|filet|thon frais|merguez|rôti/],
      ['pain', /\bpain\b|baguette|brioche|croissant|viennoiserie|pain de mie/],
      ['cr', /\blait\b|beurre|crème|yaourt|yogourt|fromage|emmental|parmesan|mozzarella|cheddar|raclette|œuf|oeuf|comté|chèvre|feta|ricotta|mascarpone|skyr|\bpâte\b|pâte brisée|pâte feuilletée|pâte à pizza|béchamel/],
      ['fl', /pomme|poire|banane|orange|citron|fraise|raisin|kiwi|tomate|salade|carotte|courgette|aubergine|poivron|oignon|échalote|\bail\b|patate|potiron|courge|champignon|épinard|brocoli|chou|poireau|haricots verts|concombre|avocat|persil|coriandre|basilic|herbe|aneth|thym|fruit|légume|mangue|ananas|melon|pêche|abricot|clémentine|radis|navet|céleri|betterave|cerise|framboise|myrtille|laitue|roquette|gingembre|menthe/]
    ];
    for (const [cat, re] of R) if (re.test(l)) return cat;
    return 'epi';
  }
  orderedCats() {
    const order = this.state.aisles || [];
    return this.cats.slice().sort((a, b) => {
      const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }
  moveAisle(id, dir) {
    const order = this.orderedCats().map((c) => c.id);
    const i = order.indexOf(id), j = i + dir;
    if (j < 0 || j >= order.length) return;
    const t = order[i]; order[i] = order[j]; order[j] = t;
    this.setState({ aisles: order });
  }
  bumpFreq(label) {
    const k = String(label || '').toLowerCase().trim();
    if (!k || /^\d/.test(k)) return;
    const f = Object.assign({}, this.state.freq || {});
    f[k] = { l: label, n: ((f[k] && f[k].n) || 0) + 1 };
    this.setState({ freq: f });
  }
  addItems(labels) {
    const have = {};
    this.state.extra.forEach((x) => { if (!this.state.checked[x.id]) have[x.label.toLowerCase()] = true; });
    const add = labels.map((l) => l.trim()).filter((l) => l && !have[l.toLowerCase()]).map((l, i) => ({ id: 'x' + Date.now() + i, label: l.charAt(0).toUpperCase() + l.slice(1), qty: '', cat: this.classify(l), tag: '' }));
    if (add.length) this.setState({ extra: this.state.extra.concat(add) });
    return add.length;
  }
  voiceAdd() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.toastMsg('Dictée indisponible dans ce navigateur'); return; }
    if (this.state.listening2) { try { this.rec2 && this.rec2.stop(); } catch (e) {} this.setState({ listening2: false }); return; }
    try {
      const rec = new SR();
      rec.lang = 'fr-FR'; rec.interimResults = false; rec.continuous = false;
      rec.onresult = (e) => {
        let t = (e.results[0] && e.results[0][0] && e.results[0][0].transcript || '').toLowerCase();
        t = t.replace(/^(ajoute[rz]?|ajouter|mets|met|il faut|il nous faut|achète[rz]?|acheter|rajoute[rz]?)\s+/, '');
        const parts = t.split(/\s*(?:,|\bet\b|\bpuis\b|\bavec\b)\s*/).map((p) => p.replace(/^(du|de la|de l'|de l’|des|de|d'|d’|un|une|le|la|les|l'|l’)\s*/, '').trim()).filter(Boolean);
        const n = this.addItems(parts);
        this.chime('tick');
        this.toastMsg(n ? 'Ajouté : ' + parts.join(', ') : 'Déjà dans la liste');
      };
      rec.onerror = () => { this.setState({ listening2: false }); this.toastMsg('Micro indisponible'); };
      rec.onend = () => this.setState({ listening2: false });
      this.rec2 = rec;
      rec.start();
      this.setState({ listening2: true });
    } catch (e) { this.toastMsg('Micro indisponible'); }
  }
  exportBackup() {
    const data = window.__exportState ? window.__exportState() : {};
    const blob = new Blob([JSON.stringify({ app: 'App Maison', at: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'app-maison-sauvegarde-' + this.dayKey() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    this.toastMsg('Sauvegarde téléchargée');
  }
  importBackup(ev) {
    const f = ev && ev.target && ev.target.files && ev.target.files[0];
    if (ev && ev.target) ev.target.value = '';
    if (!f) return;
    f.text().then((txt) => {
      const j = JSON.parse(txt);
      if (!j || !j.data || !window.__importState) throw new Error('format');
      window.__importState(j.data);
      this.chime('success');
      this.toastMsg('Sauvegarde restaurée');
    }).catch(() => this.toastMsg('Ce fichier n’est pas une sauvegarde valide'));
  }
  checkReminders() {
    const st = this.state;
    const now = new Date();
    const day = this.dayKey(now);
    const mins = now.getHours() * 60 + now.getMinutes();
    const ti = (now.getDay() + 6) % 7;
    const seen = st.remindSeen || {};
    const names = {}; st.members.forEach((m) => { names[m.id] = m.name; });
    let rem = null;
    this.eventsThisWeek().filter((e) => e.day === ti).forEach((e) => {
      const p = String(e.time || '').split(':');
      const em = parseInt(p[0], 10) * 60 + parseInt(p[1] || '0', 10);
      const key = 'ev:' + e.id + ':' + day;
      if (!rem && !seen[key] && em - mins >= 0 && em - mins <= 15) rem = { key, title: em - mins <= 1 ? 'C’est maintenant' : 'Dans ' + (em - mins) + ' min', text: e.title + (names[e.who] ? ' — ' + names[e.who] : '') };
    });
    if (!rem && mins >= 19 * 60) {
      const BINS = [{ id: 'om', name: 'les ordures ménagères', days: [0, 3] }, { id: 'tri', name: 'le bac jaune', days: [2] }, { id: 'verts', name: 'les déchets verts', days: [5] }];
      BINS.forEach((b) => {
        const tomorrow = (ti + 1) % 7;
        const key = 'bin:' + b.id + ':' + day;
        if (!rem && b.days.indexOf(tomorrow) >= 0 && !(st.binsDone || {})[b.id] && !seen[key]) rem = { key, title: 'Ce soir', text: 'Penser à sortir ' + b.name };
      });
    }
    const cur = st.reminder ? st.reminder.key : '';
    if ((rem ? rem.key : '') !== cur) {
      this.setState({ reminder: rem });
      if (rem) this.chime('success');
    }
  }
