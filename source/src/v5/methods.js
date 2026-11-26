  // ===== v5 : import de recette par lien, agendas Google, notifications =====
  api(path) { return (window.__API || '/api') + path; }
  importFromUrl() {
    const e = this.state.editR;
    const url = (e && e.url || '').trim();
    if (!/^https?:\/\//i.test(url)) { this.toastMsg('Collez l’adresse complète de la recette (https://…)'); return; }
    this.editSet({ importing: true });
    fetch(this.api('/recette?url=' + encodeURIComponent(url)))
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!ok) throw new Error(j.error || 'Import impossible');
        const cur = this.state.editR;
        this.editSet({ importing: false, t: j.t || cur.t, time: j.time || cur.time, serv: j.serv || cur.serv, ing: (j.ing || []).join('\n') || cur.ing, steps: (j.steps || []).join('\n') || cur.steps, url: '' });
        this.toastMsg('Recette importée depuis ' + (j.source || 'le site') + ' : vérifiez avant d’enregistrer');
        if (j.image && window.PhotoStore && window.PhotoStore.dishPut) {
          const id = cur.id, ts = Date.now();
          fetch(this.api('/image?url=' + encodeURIComponent(j.image)))
            .then((r) => { if (!r.ok) throw new Error('img'); return r.blob(); })
            .then((b) => window.PhotoStore.dishPut(id, b))
            .then(() => { if (this.state.editR && this.state.editR.id === id) this.editSet({ photo: ts }); if (window.__queueDish) window.__queueDish(id, ts); this.loadDish(); })
            .catch(() => {});
        }
      })
      .catch((err) => { this.editSet({ importing: false }); this.toastMsg(err.message === 'Failed to fetch' ? 'Import indisponible ici (fonctionne sur le site Netlify)' : err.message); });
  }
  parseICS(text) {
    const lines = String(text).replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
    const evs = [];
    let cur = null;
    lines.forEach((l) => {
      if (l === 'BEGIN:VEVENT') { cur = { EXDATE: [] }; return; }
      if (l === 'END:VEVENT') { if (cur) evs.push(cur); cur = null; return; }
      if (!cur) return;
      const i = l.indexOf(':');
      if (i < 0) return;
      const key = l.slice(0, i), val = l.slice(i + 1), name = key.split(';')[0];
      if (name === 'EXDATE') val.split(',').forEach((v) => cur.EXDATE.push(v.slice(0, 8)));
      else cur[name] = { key, val };
    });
    return evs;
  }
  icsDate(p) {
    const v = p.val;
    const y = +v.slice(0, 4), mo = +v.slice(4, 6) - 1, d = +v.slice(6, 8);
    if (/VALUE=DATE(?!-)/.test(p.key) || /^\d{8}$/.test(v)) return { date: new Date(y, mo, d), allDay: true };
    const h = +v.slice(9, 11), mi = +v.slice(11, 13);
    return { date: v.slice(-1) === 'Z' ? new Date(Date.UTC(y, mo, d, h, mi)) : new Date(y, mo, d, h, mi), allDay: false };
  }
  icsWeek(text, cal, idx) {
    const unesc = (s) => String(s || '').replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\').trim();
    const mon = this.weekMonday();
    const week = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
    const ymd = (d) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    const CODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
    const evs = this.parseICS(text);
    const moved = {};
    evs.forEach((e) => { if (e['RECURRENCE-ID'] && e.UID) { const d = this.icsDate(e['RECURRENCE-ID']).date; (moved[e.UID.val] = moved[e.UID.val] || {})[ymd(d)] = true; } });
    const out = [];
    evs.forEach((e) => {
      if (!e.DTSTART || (e.STATUS && e.STATUS.val === 'CANCELLED')) return;
      const st = this.icsDate(e.DTSTART);
      const s0 = new Date(st.date.getFullYear(), st.date.getMonth(), st.date.getDate());
      const rr = {};
      if (e.RRULE) e.RRULE.val.split(';').forEach((kv) => { const p = kv.split('='); rr[p[0]] = p[1]; });
      const until = rr.UNTIL ? +rr.UNTIL.slice(0, 8) : 0;
      const n = Math.max(1, parseInt(rr.INTERVAL || '1', 10));
      const ex = {};
      e.EXDATE.forEach((v) => { ex[+v] = true; });
      week.forEach((d, i) => {
        const k = ymd(d);
        let hit = false;
        if (!e.RRULE) hit = k === ymd(s0);
        else if (k >= ymd(s0) && (!until || k <= until) && !ex[k] && !(e.UID && !e['RECURRENCE-ID'] && moved[e.UID.val] && moved[e.UID.val][k])) {
          const days = Math.round((d - s0) / 864e5);
          if (rr.FREQ === 'DAILY') hit = days % n === 0;
          else if (rr.FREQ === 'WEEKLY') hit = (rr.BYDAY ? rr.BYDAY.split(',').map((x) => x.slice(-2)).indexOf(CODES[i]) >= 0 : d.getDay() === s0.getDay()) && Math.floor(days / 7) % n === 0;
          else if (rr.FREQ === 'MONTHLY') hit = d.getDate() === s0.getDate();
          else if (rr.FREQ === 'YEARLY') hit = d.getDate() === s0.getDate() && d.getMonth() === s0.getMonth();
        }
        if (!hit) return;
        const t = st.allDay ? 'Journée' : String(st.date.getHours()).padStart(2, '0') + ':' + String(st.date.getMinutes()).padStart(2, '0');
        out.push({ id: 'g' + idx + '-' + (e.UID ? e.UID.val : unesc(e.SUMMARY && e.SUMMARY.val)).replace(/[^a-zA-Z0-9]/g, '').slice(-24) + '-' + k, ext: true, every: false,
          date: this.iso(d), day: i, time: t, title: unesc(e.SUMMARY && e.SUMMARY.val) || 'Événement', place: unesc(e.LOCATION && e.LOCATION.val).split(',')[0], who: cal.who || 'all' });
      });
    });
    return out;
  }
  refreshCals(manual) {
    const cals = this.state.cals || [];
    if (!cals.length) { if (manual) this.toastMsg('Ajoutez d’abord un agenda'); if ((this.state.extEvents || []).length) this.setState({ extEvents: [] }); return; }
    this.setState({ calStatus: 'Mise à jour…' });
    Promise.all(cals.map((c, i) => fetch(this.api('/ics?url=' + encodeURIComponent(c.url)))
      .then((r) => { if (!r.ok) throw new Error('ics'); return r.text(); })
      .then((txt) => this.icsWeek(txt, c, i))
      .catch(() => null)))
      .then((lists) => {
        const okLists = lists.filter(Boolean);
        if (!okLists.length) { this.setState({ calStatus: 'Agendas injoignables (vérifiez le lien, ou le site Netlify)' }); return; }
        const all = [].concat.apply([], okLists);
        const d = new Date();
        this.setState({ extEvents: all, calStatus: 'Mis à jour à ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' · ' + all.length + ' événement' + (all.length > 1 ? 's' : '') + ' cette semaine' + (okLists.length < lists.length ? ' (un agenda n’a pas répondu)' : '') });
        if (manual) this.toastMsg('Agendas Google mis à jour');
      });
  }
  addCal() {
    const url = (this.state.calDraft || '').trim();
    if (!/^https?:\/\//i.test(url)) { this.toastMsg('Collez l’adresse secrète au format iCal (https://…)'); return; }
    const who = this.state.calWho || 'all';
    this.setState({ cals: (this.state.cals || []).concat([{ id: 'c' + Date.now(), url, who }]), calDraft: '' });
    setTimeout(() => this.refreshCals(true), 50);
  }
  b64key(b64) {
    const pad = '='.repeat((4 - (b64.length % 4)) % 4);
    const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
  }
  async enablePush() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { this.toastMsg('Notifications non prises en charge ici'); return; }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { this.toastMsg('Notifications refusées dans le navigateur'); return; }
      const reg = await navigator.serviceWorker.ready;
      const k = await (await fetch(this.api('/push'))).json();
      if (!k.publicKey) throw new Error('clé');
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.b64key(k.publicKey) });
      const r = await fetch(this.api('/push'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'subscribe', code: this.state.famCode, sub: sub.toJSON(), who: this.state.me || '' }) });
      if (!r.ok) throw new Error('abonnement');
      this.setState({ pushOn: true, pushEndpoint: sub.endpoint });
      this.chime('success');
      this.toastMsg('Notifications activées sur cet appareil');
    } catch (e) { this.toastMsg('Activation impossible ici (fonctionne sur le site Netlify installé)'); }
  }
  async disablePush() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch(this.api('/push'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'unsubscribe', code: this.state.famCode, endpoint: sub.endpoint }) });
        await sub.unsubscribe();
      }
    } catch (e) {}
    this.setState({ pushOn: false, pushEndpoint: '' });
    this.toastMsg('Notifications désactivées');
  }
  notifyFamily(title, body, tag) {
    if (!this.state.famCode) return;
    try {
      fetch(this.api('/push'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'notify', code: this.state.famCode, title, body, tag, exceptEndpoint: this.state.pushEndpoint || '' }) }).catch(() => {});
    } catch (e) {}
  }
