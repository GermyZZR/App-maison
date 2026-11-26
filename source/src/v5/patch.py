import sys
D = '/home/claude/app/src/'
V = D + 'v5/'
LBL = 'font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}'
INP = 'height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0'

# ================= tablette =================
s = open(D + 'Main.app.v4.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:100], c)
    s = s.replace(a, b)

IMPORT_TAB = f'''    <div style="display:flex;gap:8px;align-items:center;background:{{{{th.soft}}}};border-radius:18px;padding:10px">
      <label for="e-url" style="position:absolute;left:-9999px">Lien de la recette</label>
      <input id="e-url" value="{{{{eUrl}}}}" onChange="{{{{onEUrl}}}}" placeholder="Importer depuis un lien : Marmiton, 750g, Cuisine AZ…" style="{INP};flex:1;background:{{{{th.card}}}}">
      <button onClick="{{{{importUrl}}}}" style="height:48px;padding:0 18px;border:0;border-radius:14px;background:{{{{th.primary}}}};color:#fff;font-weight:600;flex-shrink:0">{{{{importLabel}}}}</button>
    </div>
'''
rep('    <sc-if value="{{ePasteOpen}}" hint-placeholder-val="{{false}}">\n      <div style="display:flex;flex-direction:column;gap:8px;background:{{th.soft}}',
    IMPORT_TAB + '    <sc-if value="{{ePasteOpen}}" hint-placeholder-val="{{false}}">\n      <div style="display:flex;flex-direction:column;gap:8px;background:{{th.soft}}')

CAL_PUSH_TAB = f'''
      <div style="height:1px;background:{{{{th.soft}}}};margin:6px 0"></div>
      <div style="{LBL}">AGENDAS GOOGLE</div>
      <div style="font-size:13px;color:{{{{th.muted}}}}">Dans Google Agenda (sur ordinateur) : Paramètres de l'agenda → « Adresse secrète au format iCal ». Collez-la ici.</div>
      <sc-for list="{{{{calRows}}}}" as="c" hint-placeholder-count="1">
        <div style="display:flex;align-items:center;gap:10px;min-height:44px"><span style="flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{{{c.label}}}}</span><button onClick="{{{{c.remove}}}}" aria-label="Retirer cet agenda" style="width:44px;height:44px;border:0;border-radius:14px;background:{{{{th.soft}}}};color:{{{{th.text}}}};font-weight:700">×</button></div>
      </sc-for>
      <label for="cal-url" style="position:absolute;left:-9999px">Adresse iCal</label>
      <input id="cal-url" value="{{{{calDraft}}}}" onChange="{{{{onCalDraft}}}}" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics" style="{INP};flex:none">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="font-size:13px;font-weight:600;color:{{{{th.muted}}}}">Agenda de :</span><sc-for list="{{{{calWhoChips}}}}" as="c" hint-placeholder-count="5"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}}">{{{{c.name}}}}</button></sc-for></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button onClick="{{{{addCal}}}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{{{th.primary}}}};color:#fff;font-weight:600">Ajouter l'agenda</button><button onClick="{{{{refreshCalsNow}}}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{{{th.soft}}}};color:{{{{th.text}}}};font-weight:600">Actualiser</button><span style="font-size:13px;color:{{{{th.muted}}}}">{{{{calStatus}}}}</span></div>
      <div style="height:1px;background:{{{{th.soft}}}};margin:6px 0"></div>
      <div style="{LBL}">NOTIFICATIONS</div>
      <div style="font-size:13px;color:{{{{th.muted}}}}">La tablette prévient les téléphones (rendez-vous, poubelles, nouveaux mots). À activer sur chaque téléphone.</div>
      <div style="display:flex;gap:10px;align-items:center"><button onClick="{{{{togglePush}}}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{{{th.primary}}}};color:#fff;font-weight:600">{{{{pushBtn}}}}</button><span style="font-size:13px;color:{{{{th.muted}}}}">{{{{pushStatus}}}}</span></div>'''
i = s.index('Déconnecter</button></div></sc-if>') + len('Déconnecter</button></div></sc-if>')
s = s[:i] + CAL_PUSH_TAB + s[i:]
# suppression impossible pour les événements Google
i = s.index('<button onClick="{{deleteEvt}}"'); j = s.index('</button>', i) + 9
s = s[:i] + '<sc-if value="{{evtCanDel}}" hint-placeholder-val="{{true}}">' + s[i:j] + '</sc-if>' + s[j:]

rep("    Object.assign(this.state, { myRecipes: [],", "    Object.assign(this.state, { cals: [], extEvents: [], calDraft: '', calWho: 'all', calStatus: '', famCode: '', pushOn: false, pushEndpoint: '' });\n    Object.assign(this.state, { myRecipes: [],")
rep("    this.checkReminders();\n    this.remT = setInterval(() => this.checkReminders(), 30000);\n",
    "    this.checkReminders();\n    this.remT = setInterval(() => this.checkReminders(), 30000);\n"
    "    setTimeout(() => { if (!this.state.famCode) this.setState({ famCode: Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('') }); }, 8000);\n"
    "    if (!window.__isPhone) { setTimeout(() => this.refreshCals(false), 3000); this.calT = setInterval(() => this.refreshCals(false), 30 * 60000); }\n")
rep("  go(tab) {", open(V + 'methods.js', encoding='utf-8').read() + "  go(tab) {")
rep("return (this.state.events || []).map((e) => {", "return (this.state.events || []).concat(this.state.extEvents || []).map((e) => {")
rep("const selE = st.evtSel ? (st.events || []).filter((e) => e.id === st.evtSel)[0] : null;", "const selE = st.evtSel ? (st.events || []).concat(st.extEvents || []).filter((e) => e.id === st.evtSel)[0] : null;")
rep("      if (rem) this.chime('success');", "      if (rem) { this.chime('success'); if (!window.__isPhone) this.notifyFamily(rem.title, rem.text, rem.key); }")
rep("    this.chime('success');\n    this.toastMsg('Mot épinglé sur le tableau');",
    "    this.chime('success');\n    this.toastMsg('Mot épinglé sur le tableau');\n    const au = (this.state.members.filter((m) => m.id === this.state.noteWho)[0] || {}).name;\n    this.notifyFamily('Nouveau mot' + (au ? ' de ' + au : ''), t, 'note');")
RET = '''      eUrl: er ? (er.url || '') : '', onEUrl: (e) => this.editSet({ url: e.target.value }), importUrl: () => this.importFromUrl(), importLabel: er && er.importing ? 'Import…' : 'Importer',
      calRows: (st.cals || []).map((c) => ({ label: ((mem[c.who] || mem.all).name) + ' · ' + c.url.replace(/^https:\\/\\//, '').slice(0, 46) + '…', remove: () => this.setState({ cals: this.state.cals.filter((x) => x.id !== c.id), extEvents: (this.state.extEvents || []).filter((x) => x.id.indexOf('g' + this.state.cals.indexOf(c) + '-') !== 0) }) })),
      calDraft: st.calDraft, onCalDraft: (e) => this.setState({ calDraft: e.target.value }), addCal: () => this.addCal(), refreshCalsNow: () => this.refreshCals(true),
      calWhoChips: st.members.concat([mem.all]).map((m) => ({ name: m.name, pick: set('calWho', m.id), style: chip((st.calWho || 'all') === m.id) })),
      calStatus: st.calStatus || ((st.cals || []).length ? '' : 'Aucun agenda relié'),
      togglePush: () => (this.state.pushOn ? this.disablePush() : this.enablePush()), pushBtn: st.pushOn ? 'Désactiver' : 'Activer sur cet appareil',
      pushStatus: st.pushOn ? 'Activées sur cet appareil' : 'Désactivées sur cet appareil',
      evtCanDel: !(selE && selE.ext), evtSelInfo: selE ? ((mem[selE.who] || mem.all).name + (selE.place ? ' · ' + selE.place : '') + (selE.ext ? ' · depuis Google Agenda' : '')) : '',
'''
rep("      dismissRem: () => {", RET + "      dismissRem: () => {")
open(D + 'Main.app.html', 'w', encoding='utf-8').write(s)
print('tablette ok', len(s))

# ================= téléphone =================
s = open(D + 'phone.v4.html', encoding='utf-8').read()
rep('    <sc-if value="{{ePasteOpen}}" hint-placeholder-val="{{false}}"><label for="pe-paste"',
    '    <div class="row"><label for="pe-url" class="sr">Lien de la recette</label><input id="pe-url" class="inp" value="{{eUrl}}" onChange="{{onEUrl}}" placeholder="Importer depuis un lien…"><button onClick="{{importUrl}}" class="btn btn-p">{{importLabel}}</button></div>\n    <sc-if value="{{ePasteOpen}}" hint-placeholder-val="{{false}}"><label for="pe-paste"')
CAL_PH = '''  <section class="pc">
    <h2>Notifications</h2>
    <div class="mut">Rendez-vous, poubelles et nouveaux mots, même quand l'app est fermée.</div>
    <div class="row" style="flex-wrap:wrap;gap:8px"><button onClick="{{togglePush}}" class="btn btn-p">{{pushBtn}}</button><span class="mut">{{pushStatus}}</span></div>
  </section>
  <section class="pc">
    <h2>Agendas Google</h2>
    <div class="mut">Collez l'« adresse secrète au format iCal » de l'agenda (Google Agenda sur ordinateur → paramètres de l'agenda).</div>
    <sc-for list="{{calRows}}" as="c" hint-placeholder-count="1"><div class="row"><span style="flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{c.label}}</span><button onClick="{{c.remove}}" aria-label="Retirer cet agenda" class="btn btn-s" style="width:44px;padding:0">×</button></div></sc-for>
    <label for="p-cal" class="sr">Adresse iCal</label><input id="p-cal" class="inp" style="flex:none" value="{{calDraft}}" onChange="{{onCalDraft}}" placeholder="https://calendar.google.com/…/basic.ics">
    <div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{calWhoChips}}" as="c" hint-placeholder-count="5"><button onClick="{{c.pick}}" style="{{c.style}}">{{c.name}}</button></sc-for></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button onClick="{{addCal}}" class="btn btn-p">Ajouter</button><button onClick="{{refreshCalsNow}}" class="btn btn-s">Actualiser</button></div>
    <div class="mut">{{calStatus}}</div>
  </section>
'''
a = "  <section class=\"pc\">\n    <h2>Données d'exemple</h2>"
rep(a, CAL_PH + a)
i = s.index('<button onClick="{{deleteEvt}}"'); j = s.index('</button>', i) + 9
s = s[:i] + '<sc-if value="{{evtCanDel}}" hint-placeholder-val="{{true}}">' + s[i:j] + '</sc-if>' + s[j:]
open(D + 'phone.html', 'w', encoding='utf-8').write(s)
print('téléphone ok', len(s))
