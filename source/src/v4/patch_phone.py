import sys
sys.path.insert(0, '/home/claude/app/src/v4')
from markup_tab import FLAME, MIC, X, KNOB, plate
D = '/home/claude/app/src/'
s = open(D + 'phone.v3.html', encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:100], c)
    s = s.replace(a, b)

def wrap_var(var, size, img_style):
    global s
    k = s.index('fill="{{' + var + '.c}}"')
    i = s.rfind('<svg viewBox="0 0 120 120"', 0, k); j = s.index('</svg>', i) + 6
    s = s[:i] + f'<sc-if value="{{{{{var}.img}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{{var}.img}}}}" alt="" style="{img_style}"></sc-if><sc-if value="{{{{{var}.noImg}}}}" hint-placeholder-val="{{{{true}}}}">' + s[i:j] + '</sc-if>' + s[j:]

wrap_var('tonight', 76, 'width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid #fff;flex-shrink:0')
wrap_var('d.midi', 44, 'width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0')
wrap_var('d.soir', 44, 'width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0')
wrap_var('recipe', 128, 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:20px')

rep('<button onClick="{{openGen}}" class="btn btn-a" style="flex:1;padding:0 10px">Menus auto</button>',
    '<button onClick="{{openLibrary}}" class="btn" style="flex:1;padding:0 8px;background:var(--card);color:var(--text)">Recettes</button><button onClick="{{openGen}}" class="btn btn-a" style="flex:1;padding:0 8px">Menus auto</button>')
rep('<button onClick="{{weekCourses}}" class="btn btn-p" style="flex:1;padding:0 10px">Courses semaine</button>',
    '<button onClick="{{weekCourses}}" class="btn btn-p" style="flex:1;padding:0 8px">Courses</button>')
rep('{{servings}} personnes</span></div>\n',
    '{{servings}} personnes</span></div>\n    <div class="row" style="gap:8px;flex-wrap:wrap"><sc-if value="{{canEdit}}" hint-placeholder-val="{{true}}"><button onClick="{{editRecipe}}" class="btn btn-s" style="height:44px;font-size:14px">Modifier</button></sc-if><sc-if value="{{hasSlot}}" hint-placeholder-val="{{false}}"><button onClick="{{changeMeal}}" class="btn btn-s" style="height:44px;font-size:14px">Changer ce repas</button></sc-if></div>\n')
rep('    <button onClick="{{addDraft}}" class="btn btn-p">Ajouter</button>',
    '    <button onClick="{{voiceAdd}}" aria-label="Dicter des articles" aria-pressed="{{listening2}}" style="{{micAddStyle}};width:48px;height:48px">' + MIC + '</button>\n    <button onClick="{{addDraft}}" class="btn btn-p">Ajouter</button>')
rep('<h2>Défis du jour</h2><span style="font-size:13px;color:#B9C6C9">objectif {{goal}} ★</span>',
    '<h2>{{pDefisTitle}}</h2><button onClick="{{openShop}}" style="height:40px;padding:0 12px;border:0;border-radius:12px;background:rgba(255,255,255,0.12);color:#fff;font-weight:600;font-size:13px">Boutique ★</button>')
rep('{{m.name}} · {{m.pts}} ★</span>', '{{m.name}} · {{m.pts}} ★<sc-if value="{{m.hasStreak}}" hint-placeholder-val="{{false}}"> · 🔥{{m.streak}}</sc-if></span>'.replace('🔥', ''))
rep('<sc-for list="{{tasks}}" as="t" hint-placeholder-count="4">', '<sc-for list="{{pTasks}}" as="t" hint-placeholder-count="4">')
rep('<span style="display:block;font-size:12px;color:#B9C6C9">{{t.who}}</span>', '<span style="display:block;font-size:12px;color:#B9C6C9">{{t.whoLabel}}</span>')

ME = '''  <section class="pc">
    <h2>Ce téléphone est à…</h2>
    <div class="mut">Vos mots, événements et défis vous seront attribués automatiquement.</div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{meChips}}" as="c" hint-placeholder-count="5"><button onClick="{{c.pick}}" style="{{c.style}}">{{c.name}}</button></sc-for></div>
  </section>
'''
rep('<sc-if value="{{pIsSettings}}" hint-placeholder-val="{{false}}">\n', '<sc-if value="{{pIsSettings}}" hint-placeholder-val="{{false}}">\n' + ME)
rep('    <button onClick="{{resetDemo}}" style="{{resetStyle}}">{{resetLabel}}</button>\n  </section>',
    '    <button onClick="{{resetDemo}}" style="{{resetStyle}}">{{resetLabel}}</button>\n  </section>\n  <section class="pc">\n    <h2>Sauvegarde</h2>\n    <div class="row" style="gap:8px;flex-wrap:wrap"><button onClick="{{exportBackup}}" class="btn btn-p">Exporter</button><label for="p-restore" class="btn btn-s" style="display:flex;align-items:center;cursor:pointer">Restaurer</label><input id="p-restore" type="file" accept="application/json,.json" onChange="{{importBackup}}" class="sr"></div>\n  </section>')

TA = 'border:0;border-radius:14px;background:var(--soft);padding:12px 14px;font-size:16px;line-height:1.45;color:var(--text);resize:none;font-family:Inter,sans-serif'
SHEETS = f'''
<sc-if value="{{{{editOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button class="scrim" onClick="{{{{closeEditor}}}}" aria-label="Fermer"></button>
  <div class="sheet" style="max-height:94%">
    <div class="row" style="justify-content:space-between"><h2 style="font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600">{{{{eTitle}}}}</h2><button onClick="{{{{togglePaste}}}}" class="btn btn-s" style="height:40px;font-size:13px;padding:0 12px">Coller un texte</button></div>
    <sc-if value="{{{{ePasteOpen}}}}" hint-placeholder-val="{{{{false}}}}"><label for="pe-paste" class="sr">Recette copiée</label><textarea id="pe-paste" rows="5" value="{{{{ePaste}}}}" onChange="{{{{onEPaste}}}}" placeholder="Collez ici une recette copiée…" style="{TA}"></textarea><button onClick="{{{{applyPaste}}}}" class="btn btn-p">Remplir la fiche</button></sc-if>
    <label for="pe-t" class="lbl">NOM</label><input id="pe-t" class="inp" style="flex:none" value="{{{{eT}}}}" onChange="{{{{onET}}}}" placeholder="Ex. : Gratin de pâtes">
    <label for="pe-time" class="lbl">TEMPS</label><input id="pe-time" class="inp" style="flex:none" value="{{{{eTime}}}}" onChange="{{{{onETime}}}}" placeholder="Ex. : 30 min">
    <div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{{{eServ}}}}" as="c" hint-placeholder-count="4"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}}">{{{{c.label}}}}</button></sc-for></div>
    <div class="row" style="justify-content:space-between"><span style="font-weight:600;font-size:15px">Végétarien</span><button onClick="{{{{toggleEVeg}}}}" aria-label="Végétarien" aria-pressed="{{{{eVegPressed}}}}" style="{{{{eVegTrack}}}}"><span class="knob"></span></button></div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{{{ePals}}}}" as="p" hint-placeholder-count="8"><button onClick="{{{{p.pick}}}}" aria-label="{{{{p.label}}}}" style="{{{{p.style}}}}"></button></sc-for></div>
    <div class="row"><sc-if value="{{{{eHasImg}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{eImg}}}}" alt="" style="width:64px;height:64px;border-radius:14px;object-fit:cover"></sc-if><label for="pe-photo" class="btn btn-p" style="display:flex;align-items:center;cursor:pointer">Photo du plat</label><input id="pe-photo" type="file" accept="image/*" capture="environment" onChange="{{{{onDishPhoto}}}}" class="sr"></div>
    <label for="pe-ing" class="lbl">INGRÉDIENTS (UN PAR LIGNE)</label><textarea id="pe-ing" rows="6" value="{{{{eIng}}}}" onChange="{{{{onEIng}}}}" style="{TA}"></textarea>
    <label for="pe-steps" class="lbl">ÉTAPES (UNE PAR LIGNE)</label><textarea id="pe-steps" rows="6" value="{{{{eSteps}}}}" onChange="{{{{onESteps}}}}" style="{TA}"></textarea>
    <div class="row"><sc-if value="{{{{eCanDel}}}}" hint-placeholder-val="{{{{false}}}}"><button onClick="{{{{deleteRecipe}}}}" style="{{{{eDelStyle}}}}">{{{{eDelLabel}}}}</button></sc-if><button onClick="{{{{closeEditor}}}}" class="btn btn-s" style="flex:1">Annuler</button><button onClick="{{{{saveRecipe}}}}" class="btn btn-p" style="flex:1">Enregistrer</button></div>
  </div>
</sc-if>

<sc-if value="{{{{pickOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button class="scrim" onClick="{{{{closePick}}}}" aria-label="Fermer"></button>
  <div class="sheet" style="max-height:92%;height:92%">
    <div class="row" style="justify-content:space-between"><div><h2 style="font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600">{{{{pickTitle}}}}</h2><div class="mut">{{{{pickSub}}}}</div></div><button onClick="{{{{pickNew}}}}" class="btn btn-p" style="height:44px;padding:0 12px">+ Nouvelle</button></div>
    <label for="pp-q" class="sr">Rechercher</label><input id="pp-q" class="inp" style="flex:none" value="{{{{pickQ}}}}" onChange="{{{{onPickQ}}}}" placeholder="Rechercher…">
    <sc-for list="{{{{pickList}}}}" as="m" hint-placeholder-count="6">
      <button onClick="{{{{m.pick}}}}" style="border:0;text-align:left;background:{{{{m.bg}}}};color:#17262C;border-radius:16px;padding:8px 12px;display:flex;align-items:center;gap:12px;min-height:60px">
        <sc-if value="{{{{m.img}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{m.img}}}}" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0"></sc-if><sc-if value="{{{{m.noImg}}}}" hint-placeholder-val="{{{{true}}}}">{plate('m', 44)}</sc-if>
        <span style="flex:1;min-width:0"><span style="display:block;font-weight:600;font-size:15px">{{{{m.t}}}}</span><span style="display:block;font-size:12px;color:#4A3B2A">{{{{m.time}}}}<sc-if value="{{{{m.veg}}}}" hint-placeholder-val="{{{{false}}}}"> · végétarien</sc-if><sc-if value="{{{{m.own}}}}" hint-placeholder-val="{{{{false}}}}"> · perso</sc-if></span></span>
      </button>
    </sc-for>
    <button onClick="{{{{closePick}}}}" class="btn btn-s">Fermer</button>
  </div>
</sc-if>

<sc-if value="{{{{shopOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button class="scrim" onClick="{{{{closeShop}}}}" aria-label="Fermer"></button>
  <div class="sheet" style="max-height:92%">
    <div class="row" style="justify-content:space-between"><h2 style="font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600">Boutique des récompenses</h2><button onClick="{{{{closeShop}}}}" aria-label="Fermer" style="width:44px;height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--text);display:flex;align-items:center;justify-content:center">{X}</button></div>
    <sc-for list="{{{{shopMembers}}}}" as="m" hint-placeholder-count="4">
      <div class="row" style="background:var(--soft);border-radius:16px;padding:10px 12px">
        <span style="width:36px;height:36px;border-radius:50%;background:{{{{m.tint}}}};color:#17262C;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">{{{{m.initial}}}}</span>
        <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:15px">{{{{m.name}}}} · {{{{m.wallet}}}} ★</div><div class="mut" style="font-size:12px">{{{{m.badgeLine}}}}</div></div>
        <sc-if value="{{{{m.hasStreak}}}}" hint-placeholder-val="{{{{false}}}}"><span style="display:flex;align-items:center;gap:3px;color:#C2410C;font-weight:700;font-size:13px">{FLAME}{{{{m.streak}}}} j</span></sc-if>
      </div>
    </sc-for>
    <div class="lbl">RÉCOMPENSES</div>
    <sc-for list="{{{{shopR}}}}" as="w" hint-placeholder-count="4">
      <div style="display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--soft);padding-bottom:10px">
        <div class="row"><span style="flex:1;font-weight:600;font-size:15px">{{{{w.label}}}}</span><span style="font-weight:700">{{{{w.cost}}}} ★</span><button onClick="{{{{w.choose}}}}" class="btn btn-a" style="height:40px;padding:0 12px;font-size:13px">Échanger</button></div>
        <sc-if value="{{{{w.open}}}}" hint-placeholder-val="{{{{false}}}}"><div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{{{w.buyers}}}}" as="b" hint-placeholder-count="4"><button onClick="{{{{b.buy}}}}" style="{{{{b.style}}}}">{{{{b.name}}}}</button></sc-for></div></sc-if>
      </div>
    </sc-for>
    <sc-if value="{{{{hasRedeemed}}}}" hint-placeholder-val="{{{{false}}}}"><div class="lbl">DERNIERS ÉCHANGES</div><sc-for list="{{{{redeemedList}}}}" as="g" hint-placeholder-count="3"><div class="row" style="justify-content:space-between;font-size:14px"><span>{{{{g.text}}}}</span><span class="mut">−{{{{g.cost}}}} ★</span></div></sc-for></sc-if>
  </div>
</sc-if>

<sc-if value="{{{{meAsk}}}}" hint-placeholder-val="{{{{false}}}}">
  <button class="scrim" onClick="{{{{skipMe}}}}" aria-label="Plus tard"></button>
  <div class="sheet">
    <h2 style="font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600">Qui utilise ce téléphone ?</h2>
    <div class="mut">Vos mots, événements et défis seront attribués automatiquement. Modifiable dans Réglages.</div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><sc-for list="{{{{meChips}}}}" as="c" hint-placeholder-count="5"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}};height:48px;font-size:15px">{{{{c.name}}}}</button></sc-for></div>
    <button onClick="{{{{skipMe}}}}" class="btn btn-s">Plus tard</button>
  </div>
</sc-if>

<sc-if value="{{{{hasReminder}}}}" hint-placeholder-val="{{{{false}}}}"><div class="popA" role="alert" style="position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 10px);background:var(--accent);color:#17262C;border-radius:20px;padding:12px 14px;display:flex;align-items:center;gap:12px;box-shadow:0 12px 30px rgba(0,0,0,0.25);z-index:20"><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:800;letter-spacing:1.2px">{{{{remTitle}}}}</div><div style="font-size:16px;font-weight:700">{{{{remText}}}}</div></div><button onClick="{{{{dismissRem}}}}" style="height:44px;padding:0 14px;border:0;border-radius:14px;background:#17262B;color:#FFFFFF;font-weight:700">OK</button></div></sc-if>
'''
rep('<sc-if value="{{showConfetti}}"', SHEETS + '<sc-if value="{{showConfetti}}"')
open(D + 'phone.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))
