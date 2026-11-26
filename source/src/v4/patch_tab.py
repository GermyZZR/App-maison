import sys, re
sys.path.insert(0, '/home/claude/app/src/v4')
from markup_tab import *
D = '/home/claude/app/src/'
s = open(D + 'Main.app.v3.html', encoding='utf-8').read()
V4 = D + 'v4/'

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:100], c)
    s = s.replace(a, b)

def wrap_svg(start_marker, var, img_html):
    """Entoure le SVG d'assiette commençant par start_marker d'un choix photo / illustration."""
    global s
    i = s.index(start_marker)
    j = s.index('</svg>', i) + 6
    s = s[:i] + f'<sc-if value="{{{{{var}.img}}}}" hint-placeholder-val="{{{{false}}}}">{img_html}</sc-if><sc-if value="{{{{{var}.noImg}}}}" hint-placeholder-val="{{{{true}}}}">' + s[i:j] + '</sc-if>' + s[j:]

# ---------- markup ----------
wrap_svg('<svg viewBox="0 0 120 120" style="width:290px;height:290px', 'tonight',
         '<img src="{{tonight.img}}" alt="Photo du plat" style="width:290px;height:290px;max-height:100%;border-radius:50%;object-fit:cover;border:8px solid #fff">')
for v in ('d.midi', 'd.soir'):
    k = s.index('fill="{{' + v + '.c}}"')
    st_ = s.rfind('<svg viewBox="0 0 120 120" width="84" height="84"', 0, k)
    i = st_; j = s.index('</svg>', i) + 6
    s = s[:i] + f'<sc-if value="{{{{{v}.img}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{{v}.img}}}}" alt="" style="width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid #fff"></sc-if><sc-if value="{{{{{v}.noImg}}}}" hint-placeholder-val="{{{{true}}}}">' + s[i:j] + '</sc-if>' + s[j:]
wrap_svg('<svg viewBox="0 0 120 120" width="176" height="176"', 'recipe',
         '<img src="{{recipe.img}}" alt="Photo du plat" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:22px">')

# Repas : bouton Recettes
rep('      <button onClick="{{openGen}}"', '      <button onClick="{{openLibrary}}" style="height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600">Recettes</button>\n      <button onClick="{{openGen}}"')
# Fiche recette : Modifier / Changer ce repas
rep('font-size:13px;font-weight:600">Facile</span>\n      </div>',
    'font-size:13px;font-weight:600">Facile</span>\n      </div>\n'
    '      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><sc-if value="{{canEdit}}" hint-placeholder-val="{{true}}"><button onClick="{{editRecipe}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600">Modifier la recette</button></sc-if>'
    '<sc-if value="{{hasSlot}}" hint-placeholder-val="{{false}}"><button onClick="{{changeMeal}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600">Changer ce repas</button></sc-if></div>')
# Défis : boutique + séries
rep('<h2 style="font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600">Défis de la semaine</h2>', '<h2 style="font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600">Défis de la semaine</h2>')
rep('<span style="font-size:13px;color:#B9C6C9">★ points</span>', '<button onClick="{{openShop}}" style="height:40px;padding:0 10px;flex-shrink:0;border:0;border-radius:14px;background:rgba(255,255,255,0.12);color:#fff;font-weight:600;font-size:13px">Boutique</button>')
rep('<div style="width:52px;font-size:13px;font-weight:600">{{m.name}}</div>',
    '<div style="width:84px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:4px">{{m.name}}<sc-if value="{{m.hasStreak}}" hint-placeholder-val="{{false}}"><span style="color:#F7A35C;font-size:11px;display:flex;align-items:center;gap:1px">' + FLAME + '{{m.streak}}</span></sc-if></div>')
# Courses : micro + rayons, grille de rayons non vides
rep('placeholder="Ajouter un article…" style="width:280px', 'placeholder="Ajouter un article…" style="width:210px')
rep('      <button onClick="{{addDraft}}"', '      <button onClick="{{voiceAdd}}" aria-label="Dicter des articles" aria-pressed="{{listening2}}" style="{{micAddStyle}}">' + MIC + '</button>\n      <button onClick="{{addDraft}}"')
i = s.index('<label for="add-item"'); k = s.rfind('<div style="display:flex;gap:10px;align-items:center">', 0, i)
s = s[:k] + '<div style="display:flex;gap:10px;align-items:center">\n      <button onClick="{{openAisles}}" style="height:52px;padding:0 16px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600">Rayons</button>' + s[k + len('<div style="display:flex;gap:10px;align-items:center">'):]
rep('<div style="flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;min-height:0">\n    <sc-for list="{{cats}}"',
    '<div style="flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;min-height:0;overflow:auto;align-content:start;align-items:start">\n    <sc-if value="{{noShownCats}}" hint-placeholder-val="{{false}}"><div style="grid-column:1/-1;background:{{th.card}};border-radius:24px;padding:40px;text-align:center;font-size:17px;color:{{th.muted}}">La liste est vide. Ajoutez un article ou dictez-le avec le micro.</div></sc-if>\n    <sc-for list="{{shownCats}}"')
rep('display:flex;flex-direction:column;gap:6px;min-height:0;overflow:auto">', 'display:flex;flex-direction:column;gap:6px">')
# Réglages : appareil + sauvegarde
rep('      <div style="height:1px;background:{{th.soft}};margin:4px 0"></div>\n      <div style="font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}">AJOUTER UN MEMBRE</div>',
    ME_SETTINGS + '      <div style="height:1px;background:{{th.soft}};margin:4px 0"></div>\n      <div style="font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}">AJOUTER UN MEMBRE</div>')
i = s.index('Déconnecter</button></div></sc-if>') + len('Déconnecter</button></div></sc-if>')
s = s[:i] + BACKUP + s[i:]
# Défis : jours
rep('<div style="font-size:12px;color:{{th.muted}}">{{t.who}}</div>', '<div style="font-size:12px;color:{{th.muted}}">{{t.who}} · {{t.daysLabel}}</div>')
k = s.index('taskPts}}'); e = s.index('</div>', s.index('</sc-for>', k)) + 6
s = s[:e] + '\n    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="width:56px;font-size:13px;font-weight:600;color:{{th.muted}}">Jours</span><sc-for list="{{taskDayChips}}" as="c" hint-placeholder-count="8"><button onClick="{{c.pick}}" style="{{c.style}}">{{c.label}}</button></sc-for></div>' + s[e:]
# Fenêtres
rep('<sc-if value="{{isVeille}}" hint-placeholder-val="{{false}}">', EDITOR + PICKER + SHOP + AISLES + '<sc-if value="{{isVeille}}" hint-placeholder-val="{{false}}">')
rep('<sc-if value="{{showConfetti}}"', REMINDER + '<sc-if value="{{showConfetti}}"')

# ---------- script ----------
rep("    this.state.extra = [];\n    this.cats.forEach", '''    this.baseMeals = Object.assign({}, this.meals);
    Object.assign(this.state, { myRecipes: [], editR: null, pickOpen: false, pickSlot: null, pickQ: '', slot: null, dishUrls: {}, me: '', meAsked: false,
      shopOpen: false, shopFor: null, aisleOpen: false, listening2: false, freq: {}, redeemed: [], reminder: null, remindSeen: {}, newTaskDays: [],
      aisles: ['fl', 'pain', 'bou', 'cr', 'epi', 'sur', 'boi', 'mai'], newReward: '', newRewardCost: 50,
      rewards: [{ id: 'w1', label: 'Dessert au choix', cost: 30 }, { id: 'w2', label: '30 min d’écran en plus', cost: 40 }, { id: 'w3', label: 'Choisir le film du vendredi', cost: 60 }, { id: 'w4', label: 'Soirée pizza-ciné', cost: 200 }] });
    this.state.extra = [];
    this.cats.forEach''')
rep("c.items = []; });\n", "c.items = []; });\n    this.cats.push({ id: 'bou', name: 'Viande & poisson', color: '#C0392B', tint: '#F8D3CD', items: [] }, { id: 'pain', name: 'Boulangerie', color: '#B9770E', tint: '#FBE7C6', items: [] }, { id: 'sur', name: 'Surgelés', color: '#3FB0AC', tint: '#CDEDEB', items: [] }, { id: 'boi', name: 'Boissons', color: '#8E6FD8', tint: '#E4DAF5', items: [] });\n    this.cats.forEach((c) => { if (c.id === 'mai') c.name = 'Maison & hygiène'; });\n")
for a, b in (("base: 120, role: 'Parent' }", "base: 120, role: 'Parent', wallet: 80, total: 260 }"), ("base: 145, role: 'Parent' }", "base: 145, role: 'Parent', wallet: 95, total: 310 }"),
             ("base: 90, role: 'Enfant' }", "base: 90, role: 'Enfant', wallet: 35, total: 120 }"), ("base: 110, role: 'Enfant' }", "base: 110, role: 'Enfant', wallet: 55, total: 150 }")):
    rep(a, b)
rep("    this.loadPhotos();\n", "    this.loadPhotos();\n    window.__onDishSynced = () => this.loadDish();\n    this.loadDish();\n    this.checkReminders();\n    this.remT = setInterval(() => this.checkReminders(), 30000);\n")
rep("  go(tab) {", open(V4 + 'methods.js', encoding='utf-8').read() + "  go(tab) {")
rep("    const tab = st.tab;\n", "    const tab = st.tab;\n    this.refreshMeals();\n", 1)
rep("const mi = this.meals[st.plan[i + 'm']];", "const mi = this.mealOf(st.plan[i + 'm']);")
rep("const so = this.meals[st.plan[i + 's']];", "const so = this.mealOf(st.plan[i + 's']);")
rep("const tonight = this.meals[st.plan[todayIdx + 's']];", "const tonight = this.mealOf(st.plan[todayIdx + 's']);")
rep("openMidi: () => this.setState({ recipe: mi.id }), openSoir: () => this.setState({ recipe: so.id }),",
    "openMidi: () => (mi.none ? this.setState({ pickOpen: true, pickSlot: i + 'm', pickQ: '' }) : this.setState({ recipe: mi.id, slot: i + 'm' })), openSoir: () => (so.none ? this.setState({ pickOpen: true, pickSlot: i + 's', pickQ: '' }) : this.setState({ recipe: so.id, slot: i + 's' })),")
rep("openTonight: () => this.setState({ recipe: tonight.id }),", "openTonight: () => (tonight.none ? this.setState({ pickOpen: true, pickSlot: todayIdx + 's', pickQ: '' }) : this.setState({ recipe: tonight.id, slot: todayIdx + 's' })),")
rep("closeRecipe: () => { this.hush(); this.setState({ recipe: null }); },", "closeRecipe: () => { this.hush(); this.setState({ recipe: null, slot: null }); },")
rep("this.meals[plan[k]].veg", "this.mealOf(plan[k]).veg", 2)
rep("const all = Object.keys(this.meals).map((id) => this.meals[id]);", "const all = Object.keys(this.meals).map((id) => this.meals[id]).filter((m) => !m.none);")
rep("      const r = this.meals[st.plan[k]];\n      r.ing.forEach((x, i) =>", "      const r = this.mealOf(st.plan[k]);\n      if (r.none) return;\n      this.ingOf(r).forEach((x, i) =>")
rep("add.push({ id, label: x, qty: '', cat: 'epi', tag: r.t });", "add.push({ id, label: x, qty: '', cat: this.classify(x), tag: r.t });")
rep("r.ing.join(', ')", "this.ingOf(r).join(', ')", 2)
rep("{ id, label: l, qty: '', cat: 'epi', tag: '' }", "{ id, label: l, qty: '', cat: this.classify(l), tag: '' }")
rep("const items = r.ing.map((x, i) => ({ id: 'r-' + r.id + '-' + i, label: x, qty: '', cat: 'epi', tag: r.t }))", "const items = this.ingOf(r).map((x, i) => ({ id: 'r-' + r.id + '-' + i, label: x, qty: '', cat: this.classify(x), tag: r.t }))")
rep("const recipe = r ? Object.assign({}, r, { steps:", "const recipe = r ? Object.assign({}, r, { ing: this.ingOf(r), steps:")
rep("bg: '#fff', c: '#fff', c2: '#fff', c3: '#fff', ing: [], steps: [] };", "bg: '#fff', c: '#fff', c2: '#fff', c3: '#fff', ing: [], steps: [], img: '', noImg: true };")
rep("const tasks = st.tasks.filter((t) => mem[t.who])", "const tasks = st.tasks.filter((t) => mem[t.who] && (!t.days || !t.days.length || t.days.indexOf(todayIdx) >= 0))")
rep("        who: mem[t.who].name,\n", "        who: mem[t.who].name, whoId: t.who,\n")
rep(".map((s) => ({ name: s.m.name, pts: s.pts, bar:", ".map((s) => ({ name: s.m.name, pts: s.pts, streak: this.streakOf(s.m), hasStreak: this.streakOf(s.m) > 1, bar:")
rep("const cats = this.cats.map((c) => {", "const cats = this.orderedCats().map((c) => {")
rep("if (on) this.chime('tick'); }", "if (on) { this.chime('tick'); const it = this.state.extra.filter((x) => x.id === id)[0]; if (it) this.bumpFreq(it.label); } }")
rep("  toggleTask(t, done) {\n    this.setState({ done: Object.assign({}, this.state.done, { [t.id]: !done }) });\n", '''  toggleTask(t, done) {
    this.setState({ done: Object.assign({}, this.state.done, { [t.id]: !done }) });
    const today = this.dayKey();
    this.updateMember(t.who, (m) => {
      m.wallet = Math.max(0, (m.wallet || 0) + (done ? -t.pts : t.pts));
      m.total = Math.max(0, (m.total || 0) + (done ? -t.pts : t.pts));
      if (!done && m.lastActive !== today) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        m.streak = m.lastActive === this.dayKey(y) ? (m.streak || 0) + 1 : 1;
        m.best = Math.max(m.best || 0, m.streak);
        m.lastActive = today;
      }
      return m;
    });
''')
rep("    this.setState({ tasks: st.tasks.concat([{ id: 't' + Date.now(), label: l, who, pts: st.newTaskPts }]), newTask: '' });",
    "    this.setState({ tasks: st.tasks.concat([{ id: 't' + Date.now(), label: l, who, pts: st.newTaskPts, days: (st.newTaskDays || []).slice() }]), newTask: '', newTaskDays: [] });")
rep("    return {\n      isHome", open(V4 + 'vals.js', encoding='utf-8').read() + "    return {\n      isHome")
rep("      sourceLabel: (SOURCES.filter((x) => x.id === st.source)[0] || SOURCES[0]).label\n    };",
    "      sourceLabel: (SOURCES.filter((x) => x.id === st.source)[0] || SOURCES[0]).label,\n" + open(V4 + 'ret.js', encoding='utf-8').read() + "    };")
open(D + 'Main.app.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))
