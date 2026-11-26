    const PALS = ['tomato', 'cream', 'green', 'curry', 'fish', 'soup', 'pasta', 'berry'];
    const er = st.editR;
    const DL = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const freqList = Object.keys(st.freq || {}).map((k) => st.freq[k]).sort((a, b) => b.n - a.n).slice(0, 6).map((x) => x.l);
    const usualList = freqList.length >= 3 ? freqList : ['Pain', 'Lait', 'Œufs', 'Café', 'Jambon', 'Fromage râpé'];
    const allRecipes = Object.keys(this.meals).map((id) => this.meals[id]).filter((m) => !m.none).sort((a, b) => a.t.localeCompare(b.t, 'fr'));
    const pq = (st.pickQ || '').toLowerCase().trim();
    const pickList = allRecipes.filter((m) => !pq || m.t.toLowerCase().indexOf(pq) >= 0 || m.ing.join(' ').toLowerCase().indexOf(pq) >= 0)
      .map((m) => ({ id: m.id, t: m.t, time: m.time || '—', veg: m.veg, own: m.own, img: m.img, noImg: m.noImg, c: m.c, c2: m.c2, c3: m.c3, bg: m.bg, pick: () => this.pickRecipe(m.id) }));
    const buyStyle = (ok) => 'height:40px;padding:0 12px;border-radius:12px;font-weight:600;font-size:13px;border:0;' + (ok ? 'background:' + th.accent + ';color:#17262C' : 'background:' + th.soft + ';color:' + th.muted + ';opacity:0.55');
    const shopMembers = st.members.map((m) => {
      const b = this.badgesOf(m);
      return { name: m.name, initial: m.initial, tint: m.tint, wallet: m.wallet || 0, streak: this.streakOf(m), hasStreak: this.streakOf(m) > 0, badgeCount: b.length, badgeLine: b.join(' · ') || 'Pas encore de badge' };
    });
    const shopR = (st.rewards || []).map((rw) => ({
      label: rw.label, cost: rw.cost, open: st.shopFor === rw.id,
      choose: () => this.setState({ shopFor: this.state.shopFor === rw.id ? null : rw.id }),
      remove: () => this.setState({ rewards: this.state.rewards.filter((x) => x.id !== rw.id) }),
      buyers: st.members.map((m) => ({ name: m.name + ' (' + (m.wallet || 0) + ' ★)', style: buyStyle((m.wallet || 0) >= rw.cost), buy: () => this.redeem(rw, m.id) }))
    }));
    const arrowS = (ok) => 'width:44px;height:44px;border:0;border-radius:14px;display:flex;align-items:center;justify-content:center;background:' + th.soft + ';color:' + th.text + ';' + (ok ? '' : 'opacity:0.3');
    const oc = this.orderedCats();
    const aisleRows = oc.map((c, i) => ({ name: c.name, color: c.color, tint: c.tint, n: i + 1, up: () => this.moveAisle(c.id, -1), down: () => this.moveAisle(c.id, 1), upStyle: arrowS(i > 0), downStyle: arrowS(i < oc.length - 1) }));
    const meName = (st.members.filter((m) => m.id === st.me)[0] || {}).name || '';
