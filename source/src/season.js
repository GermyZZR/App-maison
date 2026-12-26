import { kioskExtras } from './kiosk.js';
import { healthExtras } from './health.js';
/* Thèmes de saison et effets visuels */
const HEART = 'M12 21s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 10c0 6.1-8 11-8 11z';
const LEAF = 'M12 2c4 3 7 7 7 11a7 7 0 0 1-6 6.9V22h-2v-2.1A7 7 0 0 1 5 13c0-4 3-8 7-11z';
const PETAL = 'M12 3c4 3 5 8 0 18C7 11 8 6 12 3z';
const EGG = 'M12 2c4 0 7 7 7 12a7 7 0 0 1-14 0c0-5 3-12 7-12z';
const BAND = 'M5.3 12.6l2.2-1.8 2.2 1.8 2.3-1.8 2.2 1.8 2.2-1.8 2.3 1.8v2.2l-2.3-1.8-2.2 1.8-2.2-1.8-2.3 1.8-2.2-1.8-2.2 1.8z';
const NOTE = 'M9 18a3 3 0 1 1-2-2.8V5l11-2v11a3 3 0 1 1-2-2.8V6.4L9 8z';
const BAT = 'M12 10.5c.8-1.6 1.6-2 1.6-2l.4 1.6c1.8-1.3 4.6-1.8 8-.9-1.8.9-2.7 2.7-2.7 4.5-1.8-.9-3.6-.9-4.5.9-.9-.9-1.8-.9-2.8-.9s-1.9 0-2.8.9c-.9-1.8-2.7-1.8-4.5-.9 0-1.8-.9-3.6-2.7-4.5 3.4-.9 6.2-.4 8 .9l.4-1.6s.8.4 1.6 2z';

const P = (primary, primaryDark, accent, soft) => ({ primary, primaryDark, accent, soft });
const ETE = P('#14304A', '#24507A', '#F7B733', '#EEF4F7');
const SEASONS = {
  noel: { name: 'Noël', pal: P('#1F3B2E', '#2F5A45', '#E8B04B', '#F1F2EC'), fx: { garland: true, snow: 18 } },
  nouvelan: { name: 'Nouvel An', pal: P('#1B1F3A', '#2C3366', '#E8C15A', '#EFF0F5'), fx: { bursts: ['#E8C15A', '#FFFFFF', '#F28CA6', '#8EC5E8'], sparkle: 12 } },
  hiver: { name: 'Hiver', pal: P('#1E3448', '#2E4E6B', '#8EC5E8', '#EEF3F7'), fx: { snow: 30 } },
  valentin: { name: 'Saint-Valentin', pal: P('#3A1C2E', '#5E3150', '#F28CA6', '#F8EEF1'), fx: { rise: { n: 14, d: HEART, colors: ['#E5536B', '#F28CA6', '#F7B7C6'] } } },
  paques: { name: 'Pâques', pal: P('#2F4A3A', '#46694F', '#F2C14E', '#F3F6EC'), fx: { rise: { n: 10, d: EGG, d2: BAND, colors: ['#F7C6D9', '#BDE3F2', '#FBE29F', '#C9E7C0', '#D9C8F0'], colors2: ['#E58FB0', '#6FB3D6', '#E9B949', '#7FBF74', '#A98AD9'] }, fall: { n: 8, d: PETAL, colors: ['#F9C9D4', '#FFFFFF'] } } },
  printemps: { name: 'Printemps', pal: P('#2E4A3A', '#46694F', '#F4A6B8', '#F1F5EE'), fx: { fall: { n: 18, d: PETAL, colors: ['#F4A6B8', '#F9C9D4', '#FFFFFF'] } } },
  musique: { name: 'Fête de la musique', pal: ETE, fx: { rise: { n: 14, d: NOTE, colors: ['#F7B733', '#5B8DEF', '#E66B5B', '#6FA37F'] } } },
  juillet: { name: '14 Juillet', pal: P('#14304A', '#24507A', '#F28B7D', '#EEF2F7'), fx: { bursts: ['#3F6FD8', '#FFFFFF', '#E5533D'] } },
  ete: { name: 'Été', pal: ETE, fx: { sparkle: 18 } },
  automne: { name: 'Automne', pal: P('#3A2A1E', '#5A4230', '#E8873A', '#F5EFE8'), fx: { fall: { n: 16, d: LEAF, colors: ['#D9822B', '#C0502B', '#E3B23C', '#9C5B2E'] } } },
  halloween: { name: 'Halloween', pal: P('#2A1E33', '#45325A', '#F28C28', '#F3EEF2'), fx: { bats: 6, fall: { n: 8, d: LEAF, colors: ['#F28C28', '#9C5B2E'] } } }
};
const ORDER = ['noel', 'nouvelan', 'hiver', 'valentin', 'paques', 'printemps', 'musique', 'ete', 'juillet', 'automne', 'halloween'];

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
export function seasonOf(d) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  const day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((day0 - easter(d.getFullYear())) / 864e5);
  if (md >= 1201 && md <= 1226) return 'noel';
  if (md >= 1227 || md <= 102) return 'nouvelan';
  if (diff >= -7 && diff <= 1) return 'paques';
  if (md >= 210 && md <= 214) return 'valentin';
  if (md >= 1025 && md <= 1031) return 'halloween';
  if (md === 621) return 'musique';
  if (md === 713 || md === 714) return 'juillet';
  if (md >= 1221 || md <= 319) return 'hiver';
  if (md <= 620) return 'printemps';
  if (md <= 922) return 'ete';
  return 'automne';
}
function greetingOf(d) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - easter(d.getFullYear())) / 864e5);
  if (md === 1224 || md === 1225) return 'Joyeux Noël';
  if (md === 1231) return 'Bon réveillon';
  if (md === 101) return 'Bonne année';
  if (md === 214) return 'Joyeuse Saint-Valentin';
  if (diff === 0 || diff === 1) return 'Joyeuses Pâques';
  if (md === 1031) return 'Joyeux Halloween';
  if (md === 621) return 'Bonne fête de la musique';
  if (md === 714) return 'Bon 14 juillet';
  return '';
}
const current = (st) => (st.seasonPreview && SEASONS[st.seasonPreview] ? st.seasonPreview : seasonOf(new Date()));

window.__seasonPal = (st) => (st.seasonTheme ? SEASONS[current(st)].pal : null);
window.__seasonGreet = () => greetingOf(new Date());

function rng(seed) {
  let a = 0;
  for (let i = 0; i < seed.length; i++) a = (a * 31 + seed.charCodeAt(i)) | 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const cache = {};
function buildFx(key, phone) {
  const id = key + (phone ? 'p' : 't');
  if (cache[id]) return cache[id];
  const fx = SEASONS[key].fx;
  const r = rng(id);
  const k = phone ? 0.6 : 1;
  const parts = [];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const num = (a, b) => a + r() * (b - a);
  if (fx.snow) {
    for (let i = 0; i < Math.round(fx.snow * k); i++) {
      const s = num(5, 11), dur = num(9, 17);
      parts.push({ cls: 'p fall', svg: false, style: 'left:' + num(0, 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;border-radius:50%;background:#FFFFFF;box-shadow:0 0 3px rgba(70,100,130,0.55);opacity:' + num(0.55, 0.95).toFixed(2) + ';--dx:' + num(-40, 40).toFixed(0) + 'px;--rot:0deg;animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + num(0, dur).toFixed(1) + 's' });
    }
  }
  if (fx.sparkle) {
    for (let i = 0; i < Math.round(fx.sparkle * k); i++) {
      const s = num(4, 8), dur = num(8, 14);
      parts.push({ cls: 'p rise', svg: false, style: 'left:' + num(0, 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;border-radius:50%;background:' + pick(['#F7C948', '#FFE08A', '#FFFFFF']) + ';box-shadow:0 0 8px rgba(247,201,72,0.9);--op:' + num(0.5, 0.9).toFixed(2) + ';--dx:' + num(-30, 30).toFixed(0) + 'px;animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + num(0, dur).toFixed(1) + 's' });
    }
  }
  const shapes = (spec, cls, smin, smax, dmin, dmax) => {
    for (let i = 0; i < Math.round(spec.n * k); i++) {
      const s = num(smin, smax), dur = num(dmin, dmax), ci = Math.floor(r() * spec.colors.length);
      parts.push({ cls: 'p ' + cls, svg: true, d: spec.d, d2: spec.d2 || '', color: spec.colors[ci], color2: spec.colors2 ? spec.colors2[ci] : 'none',
        style: 'left:' + num(0, 97).toFixed(1) + '%;width:' + s.toFixed(0) + 'px;height:' + s.toFixed(0) + 'px;--op:' + num(0.6, 0.9).toFixed(2) + ';opacity:' + num(0.7, 0.95).toFixed(2) + ';--dx:' + num(-60, 60).toFixed(0) + 'px;--rot:' + num(-540, 540).toFixed(0) + 'deg;animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + num(0, dur).toFixed(1) + 's' });
    }
  };
  if (fx.fall) shapes(fx.fall, 'fall', 14, 26, 10, 18);
  if (fx.rise) shapes(fx.rise, 'rise', 18, 30, 11, 18);
  if (fx.bats) {
    for (let i = 0; i < Math.round(fx.bats * k); i++) {
      const s = num(26, 40), dur = num(9, 16);
      parts.push({ cls: 'p fly', svg: true, d: BAT, d2: '', color: '#2A1E33', color2: 'none', style: 'left:0;top:' + num(4, 45).toFixed(0) + '%;width:' + s.toFixed(0) + 'px;height:' + s.toFixed(0) + 'px;--dy:' + num(-60, 60).toFixed(0) + 'px;opacity:0.85;animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + num(0, dur).toFixed(1) + 's' });
    }
  }
  const bursts = [];
  if (fx.bursts) {
    const spots = phone ? [[25, 14], [70, 22], [45, 34]] : [[18, 16], [42, 9], [64, 20], [84, 11], [30, 30]];
    spots.forEach((sp, j) => {
      const delay = (j * 0.9 + r() * 0.6).toFixed(2), col = fx.bursts;
      const dots = [];
      for (let q = 0; q < 14; q++) dots.push({ style: '--a:' + (q * (360 / 14)).toFixed(0) + 'deg;--r:-' + (phone ? 50 : 72) + 'px;background:' + col[(q + j) % col.length] + ';box-shadow:0 0 6px ' + col[(q + j) % col.length] + ';animation-delay:' + delay + 's' });
      bursts.push({ style: 'left:' + sp[0] + '%;top:' + sp[1] + '%', dots });
    });
  }
  let garPath = '', bulbs = [];
  const garH = phone ? 30 : 38;
  if (fx.garland) {
    const n = phone ? 5 : 10, w = 1000 / n;
    garPath = 'M0 6';
    for (let i = 0; i < n; i++) garPath += ' Q' + (i * w + w / 2).toFixed(0) + ' 34 ' + ((i + 1) * w).toFixed(0) + ' 6';
    const cols = ['#E5533D', '#F2C14E', '#4FA36B', '#5B8DEF', '#F28CA6'];
    let c = 0;
    for (let i = 0; i < n; i++) {
      [0.25, 0.5, 0.75].forEach((t) => {
        const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 34 + t * t * 6;
        const col = cols[c % cols.length];
        const sz = phone ? 8 : 10;
        bulbs.push({ style: 'left:calc(' + ((i + t) / n * 100).toFixed(2) + '% - ' + sz / 2 + 'px);top:' + (y / 40 * garH - 2).toFixed(1) + 'px;width:' + sz + 'px;height:' + (sz + 3) + 'px;background:' + col + ';box-shadow:0 0 10px ' + col + ';animation-delay:' + ((c % 5) * 0.32).toFixed(2) + 's' });
        c++;
      });
    }
  }
  return (cache[id] = { fxParts: parts, bursts, garPath, bulbs, fxGarland: !!fx.garland, garStyle: 'position:absolute;left:0;top:0;width:100%;height:' + garH + 'px;overflow:visible' });
}

export function seasonExtras(comp, v, phone) {
  const st = comp.state, th = v.th;
  const key = current(st);
  const track = (on) => 'width:56px;height:32px;border-radius:16px;border:0;padding:3px;display:flex;flex-shrink:0;' + (on ? 'background:' + th.accent + ';justify-content:flex-end' : 'background:#8A979A;justify-content:flex-start');
  const chip = (on) => 'height:36px;padding:0 12px;border-radius:12px;font-weight:600;font-size:13px;border:0;' + (on ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.soft + ';color:' + th.text);
  let fx = st.seasonFx ? buildFx(key, phone) : null;
  try { document.documentElement.classList.toggle('lite', !!(st.lite || window.__lowBat)); } catch (e) {}
  if (fx && (st.lite || window.__lowBat)) fx = Object.assign({}, fx, { fxParts: fx.fxParts.filter((_, i) => i % 3 === 0), bursts: fx.bursts.slice(0, 2) });
  return Object.assign(kioskExtras(comp, v), healthExtras(comp, v), {
    fxOn: !!fx,
    fxBox: phone ? '--fall:110vh;--w:120vw' : '--fall:860px;--w:1400px',
    seasonName: SEASONS[key].name + (st.seasonPreview ? ' (aperçu)' : ''),
    seasonTrack: track(st.seasonTheme), seasonPressed: st.seasonTheme ? 'true' : 'false', toggleSeason: () => comp.setState({ seasonTheme: !comp.state.seasonTheme }),
    fxTrack: track(st.seasonFx), fxPressed: st.seasonFx ? 'true' : 'false', toggleFx: () => comp.setState({ seasonFx: !comp.state.seasonFx }),
    liteTrack: track(st.lite), litePressed: st.lite ? 'true' : 'false', toggleLite: () => comp.setState({ lite: !comp.state.lite }),
    seasonChips: [['', 'Auto']].concat(ORDER.map((k) => [k, SEASONS[k].name])).map(([k, l]) => ({ label: l, pick: () => comp.setState({ seasonPreview: k }), style: chip((st.seasonPreview || '') === k) }))
  }, fx || { fxParts: [], bursts: [], bulbs: [], garPath: '', fxGarland: false, garStyle: '' });
}
