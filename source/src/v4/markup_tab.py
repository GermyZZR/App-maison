LOCK = ''
FLAME = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>'
MIC = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
LBL = 'font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}'
INP = 'height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0'
TA = 'border:0;border-radius:14px;background:{{th.soft}};padding:12px 14px;font-size:15px;line-height:1.45;color:{{th.text}};resize:none;font-family:Inter,sans-serif'
BTN_S = 'height:52px;padding:0 18px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600'
BTN_P = 'height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600'
KNOB = '<span style="width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block"></span>'

def plate(var, size):
    return (f'<svg viewBox="0 0 120 120" width="{size}" height="{size}" aria-hidden="true" style="flex-shrink:0"><circle cx="60" cy="60" r="56" fill="#fff"/>'
            f'<ellipse cx="60" cy="62" rx="33" ry="27" fill="{{{{{var}.c}}}}"/><circle cx="47" cy="54" r="8" fill="{{{{{var}.c2}}}}"/><circle cx="66" cy="49" r="4" fill="{{{{{var}.c3}}}}"/></svg>')

def thumb(var, size, radius='50%'):
    return (f'<sc-if value="{{{{{var}.img}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{{var}.img}}}}" alt="" style="width:{size}px;height:{size}px;border-radius:{radius};object-fit:cover;flex-shrink:0;border:3px solid #fff"></sc-if>'
            f'<sc-if value="{{{{{var}.noImg}}}}" hint-placeholder-val="{{{{true}}}}">{plate(var, size)}</sc-if>')

EDITOR = f'''<sc-if value="{{{{editOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button onClick="{{{{closeEditor}}}}" aria-label="Fermer" style="position:absolute;inset:0;border:0;background:rgba(23,38,43,0.5)"></button>
  <div class="popA" style="position:absolute;left:50%;top:36px;margin-left:-400px;width:800px;max-height:728px;overflow:auto;background:{{{{th.card}}}};color:{{{{th.text}}}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
      <h2 style="font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600">{{{{eTitle}}}}</h2>
      <button onClick="{{{{togglePaste}}}}" style="{BTN_S};height:44px;font-size:14px">Remplir depuis un texte copié</button>
    </div>
    <sc-if value="{{{{ePasteOpen}}}}" hint-placeholder-val="{{{{false}}}}">
      <div style="display:flex;flex-direction:column;gap:8px;background:{{{{th.soft}}}};border-radius:18px;padding:14px">
        <div style="font-size:13px;color:{{{{th.muted}}}}">Copiez une recette depuis un site ou un message (titre, ingrédients, préparation) et collez-la ici.</div>
        <label for="e-paste" style="position:absolute;left:-9999px">Recette copiée</label>
        <textarea id="e-paste" rows="6" value="{{{{ePaste}}}}" onChange="{{{{onEPaste}}}}" style="{TA};background:{{{{th.card}}}}"></textarea>
        <div style="display:flex;justify-content:flex-end"><button onClick="{{{{applyPaste}}}}" style="{BTN_P};height:44px">Remplir la fiche</button></div>
      </div>
    </sc-if>
    <div style="display:grid;grid-template-columns:300px minmax(0,1fr);gap:20px">
      <div style="display:flex;flex-direction:column;gap:12px">
        <label for="e-t" style="{LBL}">NOM</label>
        <input id="e-t" value="{{{{eT}}}}" onChange="{{{{onET}}}}" placeholder="Ex. : Gratin de pâtes" style="{INP}">
        <label for="e-time" style="{LBL}">TEMPS</label>
        <input id="e-time" value="{{{{eTime}}}}" onChange="{{{{onETime}}}}" placeholder="Ex. : 30 min" style="{INP}">
        <div style="{LBL}">POUR</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><sc-for list="{{{{eServ}}}}" as="c" hint-placeholder-count="4"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}}">{{{{c.label}}}}</button></sc-for></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-weight:600;font-size:15px">Végétarien</span><button onClick="{{{{toggleEVeg}}}}" aria-label="Végétarien" aria-pressed="{{{{eVegPressed}}}}" style="{{{{eVegTrack}}}}">{KNOB}</button></div>
        <div style="{LBL}">COULEUR DE L'ILLUSTRATION</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><sc-for list="{{{{ePals}}}}" as="p" hint-placeholder-count="8"><button onClick="{{{{p.pick}}}}" aria-label="{{{{p.label}}}}" style="{{{{p.style}}}}"></button></sc-for></div>
        <div style="{LBL}">PHOTO DU PLAT</div>
        <div style="display:flex;align-items:center;gap:12px">
          <sc-if value="{{{{eHasImg}}}}" hint-placeholder-val="{{{{false}}}}"><img src="{{{{eImg}}}}" alt="" style="width:72px;height:72px;border-radius:16px;object-fit:cover"></sc-if>
          <label for="e-photo" style="height:48px;padding:0 16px;border-radius:14px;background:{{{{th.primary}}}};color:#fff;font-weight:600;display:flex;align-items:center;cursor:pointer">Prendre ou choisir</label>
          <input id="e-photo" type="file" accept="image/*" capture="environment" onChange="{{{{onDishPhoto}}}}" style="position:absolute;left:-9999px;width:1px;height:1px">
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <label for="e-ing" style="{LBL}">INGRÉDIENTS (UN PAR LIGNE)</label>
        <textarea id="e-ing" rows="7" value="{{{{eIng}}}}" onChange="{{{{onEIng}}}}" placeholder="250 g de farine&#10;3 œufs&#10;50 cl de lait" style="{TA}"></textarea>
        <label for="e-steps" style="{LBL}">ÉTAPES (UNE PAR LIGNE)</label>
        <textarea id="e-steps" rows="8" value="{{{{eSteps}}}}" onChange="{{{{onESteps}}}}" placeholder="Mélanger la farine et les œufs.&#10;Ajouter le lait petit à petit." style="{TA}"></textarea>
      </div>
    </div>
    <div style="display:flex;gap:10px;justify-content:flex-end;align-items:center">
      <sc-if value="{{{{eCanDel}}}}" hint-placeholder-val="{{{{false}}}}"><button onClick="{{{{deleteRecipe}}}}" style="{{{{eDelStyle}}}};margin-right:auto">{{{{eDelLabel}}}}</button></sc-if>
      <button onClick="{{{{closeEditor}}}}" style="{BTN_S}">Annuler</button>
      <button onClick="{{{{saveRecipe}}}}" style="{BTN_P}">Enregistrer</button>
    </div>
  </div>
</sc-if>
'''

PICKER = f'''<sc-if value="{{{{pickOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button onClick="{{{{closePick}}}}" aria-label="Fermer" style="position:absolute;inset:0;border:0;background:rgba(23,38,43,0.5)"></button>
  <div class="popA" style="position:absolute;left:50%;top:40px;margin-left:-360px;width:720px;height:720px;background:{{{{th.card}}}};color:{{{{th.text}}}};border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:12px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
      <div><h2 style="font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600">{{{{pickTitle}}}}</h2><div style="font-size:13px;color:{{{{th.muted}}}}">{{{{pickSub}}}}</div></div>
      <button onClick="{{{{pickNew}}}}" style="{BTN_P};height:48px">+ Nouvelle recette</button>
    </div>
    <label for="pick-q" style="position:absolute;left:-9999px">Rechercher</label>
    <input id="pick-q" value="{{{{pickQ}}}}" onChange="{{{{onPickQ}}}}" placeholder="Rechercher une recette ou un ingrédient…" style="{INP}">
    <div style="flex:1;overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-content:start;min-height:0">
      <sc-for list="{{{{pickList}}}}" as="m" hint-placeholder-count="6">
        <button onClick="{{{{m.pick}}}}" style="border:0;text-align:left;background:{{{{m.bg}}}};color:#17262C;border-radius:18px;padding:10px 12px;display:flex;align-items:center;gap:12px;min-height:72px">
          {thumb('m', 52)}
          <span style="flex:1;min-width:0"><span style="display:block;font-weight:600;font-size:15px">{{{{m.t}}}}</span><span style="display:block;font-size:12px;color:#4A3B2A">{{{{m.time}}}}<sc-if value="{{{{m.veg}}}}" hint-placeholder-val="{{{{false}}}}"> · végétarien</sc-if><sc-if value="{{{{m.own}}}}" hint-placeholder-val="{{{{false}}}}"> · perso</sc-if></span></span>
        </button>
      </sc-for>
      <sc-if value="{{{{noPick}}}}" hint-placeholder-val="{{{{false}}}}"><div style="font-size:15px;color:{{{{th.muted}}}};padding:12px">Aucune recette trouvée.</div></sc-if>
    </div>
    <div style="display:flex;justify-content:flex-end"><button onClick="{{{{closePick}}}}" style="{BTN_S}">Fermer</button></div>
  </div>
</sc-if>
'''

SHOP = f'''<sc-if value="{{{{shopOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button onClick="{{{{closeShop}}}}" aria-label="Fermer" style="position:absolute;inset:0;border:0;background:rgba(23,38,43,0.5)"></button>
  <div class="popA" style="position:absolute;left:50%;top:36px;margin-left:-390px;width:780px;max-height:728px;overflow:auto;background:{{{{th.card}}}};color:{{{{th.text}}}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;align-items:center;justify-content:space-between"><h2 style="font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600">Boutique des récompenses</h2><button onClick="{{{{closeShop}}}}" aria-label="Fermer" style="width:44px;height:44px;border:0;border-radius:14px;background:{{{{th.soft}}}};color:{{{{th.text}}}};display:flex;align-items:center;justify-content:center">{X}</button></div>
    <div style="font-size:14px;color:{{{{th.muted}}}}">Chaque défi rapporte des étoiles dans la cagnotte de chacun. On les échange ici contre une récompense.</div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
      <sc-for list="{{{{shopMembers}}}}" as="m" hint-placeholder-count="4">
        <div style="background:{{{{th.soft}}}};border-radius:18px;padding:12px 14px;display:flex;align-items:center;gap:12px">
          <span style="width:40px;height:40px;border-radius:50%;background:{{{{m.tint}}}};color:#17262C;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">{{{{m.initial}}}}</span>
          <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:16px">{{{{m.name}}}} · {{{{m.wallet}}}} ★</div><div style="font-size:12px;color:{{{{th.muted}}}}">{{{{m.badgeLine}}}}</div></div>
          <sc-if value="{{{{m.hasStreak}}}}" hint-placeholder-val="{{{{false}}}}"><span style="display:flex;align-items:center;gap:3px;color:#C2410C;font-weight:700;font-size:14px">{FLAME.replace('12','16',2)}{{{{m.streak}}}} j</span></sc-if>
        </div>
      </sc-for>
    </div>
    <div style="{LBL}">RÉCOMPENSES</div>
    <sc-for list="{{{{shopR}}}}" as="w" hint-placeholder-count="4">
      <div style="border-bottom:1px solid {{{{th.soft}}}};padding-bottom:10px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;align-items:center;gap:12px">
          <span style="flex:1;font-weight:600;font-size:16px">{{{{w.label}}}}</span>
          <span style="font-weight:700;font-size:15px">{{{{w.cost}}}} ★</span>
          <button onClick="{{{{w.choose}}}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{{{th.accent}}}};color:#17262C;font-weight:700">Échanger</button>
          <button onClick="{{{{w.remove}}}}" aria-label="Supprimer {{{{w.label}}}}" style="width:44px;height:44px;border:0;border-radius:14px;background:{{{{th.soft}}}};color:{{{{th.text}}}};display:flex;align-items:center;justify-content:center">{X}</button>
        </div>
        <sc-if value="{{{{w.open}}}}" hint-placeholder-val="{{{{false}}}}"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="font-size:13px;color:{{{{th.muted}}}};font-weight:600">Pour qui ?</span><sc-for list="{{{{w.buyers}}}}" as="b" hint-placeholder-count="4"><button onClick="{{{{b.buy}}}}" style="{{{{b.style}}}}">{{{{b.name}}}}</button></sc-for></div></sc-if>
      </div>
    </sc-for>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <label for="new-rw" style="position:absolute;left:-9999px">Nouvelle récompense</label>
      <input id="new-rw" value="{{{{newReward}}}}" onChange="{{{{onNewReward}}}}" placeholder="Nouvelle récompense…" style="{INP};flex:1">
      <sc-for list="{{{{rewardCosts}}}}" as="c" hint-placeholder-count="4"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}}">{{{{c.label}}}}</button></sc-for>
      <button onClick="{{{{addReward}}}}" style="{BTN_P};height:48px">Ajouter</button>
    </div>
    <sc-if value="{{{{hasRedeemed}}}}" hint-placeholder-val="{{{{false}}}}">
      <div style="{LBL}">DERNIERS ÉCHANGES</div>
      <sc-for list="{{{{redeemedList}}}}" as="g" hint-placeholder-count="3"><div style="display:flex;justify-content:space-between;font-size:14px"><span>{{{{g.text}}}}</span><span style="color:{{{{th.muted}}}}">−{{{{g.cost}}}} ★</span></div></sc-for>
    </sc-if>
  </div>
</sc-if>
'''

AISLES = f'''<sc-if value="{{{{aisleOpen}}}}" hint-placeholder-val="{{{{false}}}}">
  <button onClick="{{{{closeAisles}}}}" aria-label="Fermer" style="position:absolute;inset:0;border:0;background:rgba(23,38,43,0.5)"></button>
  <div class="popA" style="position:absolute;left:50%;top:60px;margin-left:-250px;width:500px;background:{{{{th.card}}}};color:{{{{th.text}}}};border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:8px">
    <h2 style="font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600">Ordre des rayons</h2>
    <div style="font-size:13px;color:{{{{th.muted}}}};margin-bottom:4px">Rangez les rayons dans l'ordre de votre magasin : la liste suivra votre parcours.</div>
    <sc-for list="{{{{aisleRows}}}}" as="a" hint-placeholder-count="8">
      <div style="display:flex;align-items:center;gap:10px;min-height:50px">
        <span style="width:26px;font-weight:700;color:{{{{th.muted}}}}">{{{{a.n}}}}</span>
        <span style="width:30px;height:30px;border-radius:10px;background:{{{{a.tint}}}};display:flex;align-items:center;justify-content:center"><span style="width:10px;height:10px;border-radius:50%;background:{{{{a.color}}}}"></span></span>
        <span style="flex:1;font-weight:600;font-size:15px">{{{{a.name}}}}</span>
        <button onClick="{{{{a.up}}}}" aria-label="Monter {{{{a.name}}}}" style="{{{{a.upStyle}}}}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
        <button onClick="{{{{a.down}}}}" aria-label="Descendre {{{{a.name}}}}" style="{{{{a.downStyle}}}}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
      </div>
    </sc-for>
    <div style="display:flex;justify-content:flex-end;margin-top:6px"><button onClick="{{{{closeAisles}}}}" style="{BTN_P}">Terminé</button></div>
  </div>
</sc-if>
'''

REMINDER = '''<sc-if value="{{hasReminder}}" hint-placeholder-val="{{false}}"><div class="popA" role="alert" style="position:absolute;left:50%;top:18px;margin-left:-260px;width:520px;background:{{th.accent}};color:#17262C;border-radius:22px;padding:14px 16px;display:flex;align-items:center;gap:14px;box-shadow:0 14px 34px rgba(0,0,0,0.25);z-index:20"><span style="width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,0.55);display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg></span><div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:800;letter-spacing:1.2px">{{remTitle}}</div><div style="font-size:17px;font-weight:700">{{remText}}</div></div><button onClick="{{dismissRem}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:#17262B;color:#FFFFFF;font-weight:700">OK</button></div></sc-if>
'''

ME_SETTINGS = f'''      <div style="height:1px;background:{{{{th.soft}}}};margin:4px 0"></div>
      <div style="{LBL}">CET APPAREIL EST UTILISÉ PAR</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><sc-for list="{{{{meChips}}}}" as="c" hint-placeholder-count="5"><button onClick="{{{{c.pick}}}}" style="{{{{c.style}}}}">{{{{c.name}}}}</button></sc-for></div>
'''

BACKUP = f'''
      <div style="height:1px;background:{{{{th.soft}}}};margin:6px 0"></div>
      <div style="{LBL}">SAUVEGARDE</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button onClick="{{{{exportBackup}}}}" style="height:44px;padding:0 16px;border:0;border-radius:14px;background:{{{{th.primary}}}};color:#fff;font-weight:600">Exporter une sauvegarde</button>
        <label for="restore" style="height:44px;padding:0 16px;border-radius:14px;background:{{{{th.soft}}}};color:{{{{th.text}}}};font-weight:600;display:flex;align-items:center;cursor:pointer">Restaurer</label>
        <input id="restore" type="file" accept="application/json,.json" onChange="{{{{importBackup}}}}" style="position:absolute;left:-9999px;width:1px;height:1px">
      </div>'''
