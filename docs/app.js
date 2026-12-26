import { h, render } from './preact.module.js';
import { DCLogic, boot } from './runtime.js';
import { seasonExtras } from './season.js';
import { phoneExtras } from './phone.js';
import { createSync } from './sync.js';

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: 'home', recipe: null, checked: {}, done: {}, extra: [], added: {}, draft: '', slide: 0, now: new Date(), palette: 'nuit', dark: false, newName: '', newColor: 4, newRole: 'Enfant', veilleMenu: true, veilleDelay: 5, ecoDelay: 10, offDelay: 15, source: 'local', defisOn: true, goal: 200, servings: 4, hidden: {}, extraEvents: [], addEvt: false, evtTitle: '', evtTime: '18:00', evtDay: 0, evtWho: 'all', cook: false, cookStep: 0, timerLeft: 0, timerBase: 0, timerRunning: false, timerDone: false, autoRead: true, speaking: false, listening: false, heard: '', voiceMsg: '', tasksOpen: false, newTask: '', newTaskWho: '', newTaskPts: 10, evtSel: null, evtEvery: false, resetArm: false, photoUrls: [], weather: null };
    const P = {
      tomato: ['#E5533D', '#F4A340', '#5E9B5E', '#FBE0D8'],
      cream: ['#F2D49B', '#C98B4A', '#5E9B5E', '#FBEFD9'],
      green: ['#8CC084', '#E8C547', '#3F7D4F', '#E3F1DE'],
      curry: ['#E9A23B', '#F3D28A', '#5E9B5E', '#FCEBD0'],
      fish: ['#F3A88E', '#F7E3A1', '#4F8F5E', '#FCE6DD'],
      soup: ['#D98943', '#F1C27D', '#5B8F5B', '#F8E4CF'],
      pasta: ['#E8C26A', '#D9583F', '#5E9B5E', '#FBF0D2'],
      berry: ['#B5577A', '#F0A0B8', '#6FA37F', '#F6DEE6']
    };
    const mk = (id, t, time, p, ing, steps) => ({ id, t, time, c: P[p][0], c2: P[p][1], c3: P[p][2], bg: P[p][3], ing, steps });
    this.days = [
      { d: 'Lun', n: '23',
        midi: mk('m1', 'Salade de lentilles', '20 min', 'green', ['250 g de lentilles vertes', '1 échalote', '2 carottes', 'Vinaigrette moutarde'], ['Cuire les lentilles 20 min.', 'Râper les carottes, ciseler l’échalote.', 'Mélanger le tout avec la vinaigrette.']),
        soir: mk('s1', 'Soupe de potiron', '40 min', 'soup', ['1 kg de potiron', '2 pommes de terre', '1 oignon', '20 cl de crème'], ['Éplucher et couper les légumes.', 'Cuire 25 min dans 1 L de bouillon.', 'Mixer avec la crème, saler, poivrer.']) },
      { d: 'Mar', n: '24',
        midi: mk('m2', 'Croque-monsieur', '15 min', 'cream', ['8 tranches de pain de mie', '4 tranches de jambon', '150 g d’emmental', 'Béchamel'], ['Monter les croques.', 'Napper de béchamel et de fromage.', 'Gratiner 10 min à 200 °C.']),
        soir: mk('s2', 'Poulet curry coco', '35 min', 'curry', ['600 g de poulet', '40 cl de lait de coco', '2 c. à s. de curry', 'Riz basmati'], ['Dorer le poulet en morceaux.', 'Ajouter curry et lait de coco ; mijoter 20 min.', 'Servir avec le riz.']) },
      { d: 'Mer', n: '25',
        midi: mk('m3', 'Quiche lorraine', '50 min', 'cream', ['1 pâte brisée', '200 g de lardons', '3 œufs', '25 cl de crème'], ['Foncer la pâte dans un moule.', 'Battre œufs et crème, ajouter les lardons.', 'Cuire 35 min à 180 °C.']),
        soir: mk('s3', 'Lasagnes maison', '1 h', 'pasta', ['12 feuilles de lasagnes', '500 g de bœuf haché', '700 g de coulis de tomate', '50 cl de béchamel', '100 g de parmesan'], ['Faire revenir la viande, ajouter le coulis ; mijoter 20 min.', 'Alterner pâtes, bolognaise et béchamel.', 'Parsemer de parmesan, cuire 35 min à 180 °C.']) },
      { d: 'Jeu', n: '26',
        midi: mk('m4', 'Wraps poulet crudités', '15 min', 'green', ['4 galettes de blé', '2 blancs de poulet', 'Salade, tomates', 'Sauce yaourt'], ['Griller le poulet en lamelles.', 'Garnir les galettes.', 'Rouler et couper en deux.']),
        soir: mk('s4', 'Saumon & riz parfumé', '25 min', 'fish', ['4 pavés de saumon', '300 g de riz basmati', '1 citron', 'Aneth'], ['Cuire le riz.', 'Poêler le saumon 4 min par face.', 'Arroser de citron, parsemer d’aneth.']) },
      { d: 'Ven', n: '27',
        midi: mk('m5', 'Pâtes au pesto', '15 min', 'pasta', ['400 g de pâtes', '1 pot de pesto', 'Parmesan', 'Tomates cerises'], ['Cuire les pâtes.', 'Mélanger avec le pesto.', 'Ajouter tomates et parmesan.']),
        soir: mk('s5', 'Pizza du vendredi', '30 min', 'tomato', ['2 pâtes à pizza', 'Sauce tomate', '2 mozzarellas', 'Jambon, champignons'], ['Étaler la pâte, napper de sauce.', 'Garnir chacun sa part.', 'Cuire 12 min à 250 °C.']) },
      { d: 'Sam', n: '28',
        midi: mk('m6', 'Burgers maison', '30 min', 'tomato', ['4 pains burger', '4 steaks hachés', 'Cheddar', 'Salade, tomate, oignon'], ['Toaster les pains.', 'Cuire les steaks, faire fondre le cheddar.', 'Monter les burgers.']),
        soir: mk('s6', 'Raclette', '20 min', 'cream', ['800 g de fromage à raclette', '1 kg de pommes de terre', 'Charcuterie', 'Cornichons'], ['Cuire les pommes de terre à la vapeur.', 'Disposer charcuterie et cornichons.', 'Allumer l’appareil et régaler.']) },
      { d: 'Dim', n: '29',
        midi: mk('m7', 'Poulet rôti & pommes de terre', '1 h 30', 'curry', ['1 poulet fermier', '1 kg de pommes de terre', 'Thym, ail', 'Beurre'], ['Beurrer et assaisonner le poulet.', 'Entourer de pommes de terre.', 'Rôtir 1 h 15 à 200 °C en arrosant.']),
        soir: mk('s7', 'Crêpes party', '30 min', 'berry', ['250 g de farine', '4 œufs', '50 cl de lait', 'Nutella, confiture, sucre'], ['Mélanger farine, œufs puis lait.', 'Laisser reposer 30 min.', 'Cuire les crêpes, garnir au choix.']) }
    ];
    this.meals = {};
    this.days.forEach((d) => { this.meals[d.midi.id] = d.midi; this.meals[d.soir.id] = d.soir; });
    [
      mk('x1', 'Gratin de courgettes', '35 min', 'green', ['4 courgettes', '20 cl de crème fraîche', '100 g d’emmental râpé', '1 gousse d’ail'], ['Couper les courgettes en rondelles et les faire revenir 5 min avec l’ail.', 'Les mettre dans un plat, napper de crème et de fromage.', 'Gratiner 25 min à 200 °C.']),
      mk('x2', 'Riz cantonais', '20 min', 'curry', ['Restes de riz cuit', '150 g de jambon en dés', '150 g de petits pois', '3 œufs', 'Sauce soja'], ['Faire une omelette fine, la couper en lanières.', 'Faire sauter riz, jambon et petits pois 8 min.', 'Ajouter l’omelette et un trait de sauce soja.']),
      mk('x3', 'Banana bread', '1 h', 'cream', ['3 bananes bien mûres', '2 œufs', '200 g de farine', '80 g de sucre', '80 g de beurre fondu', '1 sachet de levure'], ['Écraser les bananes, ajouter œufs, sucre et beurre.', 'Incorporer farine et levure.', 'Cuire 45 min à 180 °C dans un moule à cake.']),
      mk('x4', 'Pain perdu', '15 min', 'cream', ['Pain rassis', '2 œufs', '25 cl de lait', 'Sucre, cannelle', 'Beurre'], ['Battre œufs, lait, sucre et cannelle.', 'Tremper les tranches de pain.', 'Dorer 3 min par face au beurre.']),
      mk('x5', 'Chili sin carne', '40 min', 'tomato', ['2 boîtes de haricots rouges', '1 boîte de tomates concassées', '1 poivron', '1 oignon', 'Épices chili'], ['Faire revenir oignon et poivron.', 'Ajouter tomates, haricots et épices.', 'Mijoter 25 min, servir avec du riz.']),
      mk('x6', 'Risotto aux champignons', '35 min', 'cream', ['300 g de riz arborio', '250 g de champignons', '1 L de bouillon', '50 g de parmesan'], ['Nacrer le riz, ajouter les champignons.', 'Verser le bouillon louche par louche pendant 20 min.', 'Hors du feu, ajouter le parmesan.']),
      mk('x7', 'Dahl de lentilles corail', '30 min', 'curry', ['250 g de lentilles corail', '40 cl de lait de coco', '1 oignon', '2 c. à c. de curry', 'Coriandre'], ['Faire revenir l’oignon avec le curry.', 'Ajouter lentilles, lait de coco et 40 cl d’eau.', 'Cuire 20 min en remuant, parsemer de coriandre.']),
      mk('x8', 'Omelette aux restes', '15 min', 'cream', ['6 œufs', 'Jambon ou restes de légumes', 'Mozzarella', 'Herbes'], ['Battre les œufs avec les herbes.', 'Verser dans la poêle, ajouter les restes.', 'Parsemer de mozzarella et cuire 8 min à couvert.']),
      mk('x9', 'Hachis parmentier', '50 min', 'soup', ['500 g de bœuf haché', '1 kg de pommes de terre', '20 cl de lait', 'Emmental râpé'], ['Préparer une purée avec le lait.', 'Faire revenir la viande, la mettre dans un plat.', 'Couvrir de purée et de fromage, gratiner 20 min.']),
      mk('x10', 'Velouté de carottes', '30 min', 'soup', ['1 kg de carottes', '1 pomme de terre', '1 oignon', 'Cumin'], ['Éplucher et couper les légumes.', 'Cuire 20 min dans 1 L de bouillon.', 'Mixer avec une pincée de cumin.'])
    ].forEach((m) => { this.meals[m.id] = m; });
    const VEG = { m1: 1, s1: 1, m5: 1, s7: 1, x1: 1, x3: 1, x4: 1, x5: 1, x6: 1, x7: 1, x8: 1, x10: 1 };
    const USES = { x1: ['courgette', 'crème'], x2: ['riz', 'jambon', 'petits pois'], x3: ['banane'], x4: ['pain'], x7: ['lentilles'], x8: ['jambon', 'mozzarella', 'yaourt'] };
    Object.keys(this.meals).forEach((id) => { const m = this.meals[id]; m.veg = !!VEG[id]; m.quick = this.stepDur(m.time) <= 1800; m.uses = USES[id] || []; });
    const plan = {};
    this.days.forEach((d, i) => { plan[i + 'm'] = d.midi.id; plan[i + 's'] = d.soir.id; });
    Object.assign(this.state, {
      plan, locked: {}, gen: 0, genOpen: false, genQuick: true, genVeg: true, genFridge: true,
      toast: '', confetti: 0, sounds: true,
      fridge: [
        { id: 'f1', name: 'Courgettes', zone: 'frigo', days: 1 }, { id: 'f2', name: 'Crème fraîche', zone: 'frigo', days: 2 },
        { id: 'f3', name: 'Jambon', zone: 'frigo', days: 1 }, { id: 'f4', name: 'Restes de riz', zone: 'frigo', days: 0 },
        { id: 'f5', name: 'Yaourts nature', zone: 'frigo', days: 4 }, { id: 'f6', name: 'Mozzarella', zone: 'frigo', days: 6 },
        { id: 'f7', name: 'Steaks hachés', zone: 'congel', days: 60 }, { id: 'f8', name: 'Petits pois', zone: 'congel', days: 120 },
        { id: 'f9', name: 'Pâte feuilletée', zone: 'congel', days: 45 }, { id: 'f10', name: 'Bananes bien mûres', zone: 'placard', days: 1 },
        { id: 'f11', name: 'Pain rassis', zone: 'placard', days: 0 }, { id: 'f12', name: 'Lentilles corail', zone: 'placard', days: 200 }
      ],
      saved: 0, fridgeDraft: '', fridgeZone: 'frigo',
      notes: [
        { id: 'n1', who: 'maman', text: 'Bravo Lou pour ton contrôle de maths !', likes: 2 },
        { id: 'n2', who: 'papa', text: 'Penser à signer le carnet de Tom ce soir', likes: 0 },
        { id: 'n3', who: 'tom', text: 'On peut faire des crêpes dimanche ?', likes: 3 },
        { id: 'n4', who: 'lou', text: 'Je rentre à 18 h 30 après le piano', likes: 1 },
        { id: 'n5', who: 'all', text: 'Samedi : rangement du garage, tout le monde s’y met !', likes: 1 }
      ],
      noteDraft: '', noteWho: 'papa', status: { papa: 1, maman: 0, lou: 2, tom: 2 }, photo: 1,
      binsDone: {},
      maint: [
        { id: 'e1', label: 'Filtre de la hotte', every: 90, ago: 84 }, { id: 'e2', label: 'Détartrer la cafetière', every: 30, ago: 33 },
        { id: 'e3', label: 'Purger les radiateurs', every: 365, ago: 350 }, { id: 'e4', label: 'Entretien de la chaudière', every: 365, ago: 200 },
        { id: 'e5', label: 'Nettoyer le lave-vaisselle', every: 30, ago: 12 }, { id: 'e6', label: 'Piles du détecteur de fumée', every: 365, ago: 300 }
      ],
      walks: { Matin: true }, bowls: { Matin: true }, kibble: 6
    });
    this.members = [
      { id: 'papa', name: 'Papa', initial: 'P', color: '#5B8DEF', tint: '#CFE0FB', base: 120, role: 'Parent', wallet: 80, total: 260 },
      { id: 'maman', name: 'Maman', initial: 'M', color: '#E66B5B', tint: '#F8D3CD', base: 145, role: 'Parent', wallet: 95, total: 310 },
      { id: 'lou', name: 'Lou', initial: 'L', color: '#6FA37F', tint: '#D3E8D8', base: 90, role: 'Enfant', wallet: 35, total: 120 },
      { id: 'tom', name: 'Tom', initial: 'T', color: '#F4A340', tint: '#FCE3BF', base: 110, role: 'Enfant', wallet: 55, total: 150 }
    ];
    this.state.members = this.members.slice();
    this.tasks = [
      { id: 't1', label: 'Vider le lave-vaisselle', who: 'tom', pts: 10 },
      { id: 't2', label: 'Sortir le chien', who: 'lou', pts: 15 },
      { id: 't3', label: 'Ranger sa chambre', who: 'tom', pts: 20 },
      { id: 't4', label: 'Préparer le dîner', who: 'papa', pts: 25 },
      { id: 't5', label: 'Lancer une machine', who: 'maman', pts: 10 }
    ];
    this.state.tasks = this.tasks.slice();
    this.events = [
      { time: '08:15', who: 'maman', title: 'École', sub: 'Dépose Lou' },
      { time: '12:30', who: 'papa', title: 'Déjeuner client', sub: 'Paris' },
      { time: '17:30', who: 'tom', title: 'Judo', sub: 'Gymnase' },
      { time: '19:00', who: 'lou', title: 'Visio avec Mamie', sub: 'Tablette du salon' }
    ];
    const ev = (day, time, who, title, place) => ({ day, time, who, title, place });
    this.weekEvents = [
      ev(0, '08:15', 'maman', 'École', 'Dépose Lou'), ev(0, '18:00', 'lou', 'Piano', 'Conservatoire'), ev(0, '20:30', 'papa', 'Répétition', 'Studio'),
      ev(1, '09:00', 'papa', 'Réunion d’équipe', 'Bureau'), ev(1, '17:30', 'tom', 'Foot', 'Stade'),
      ev(2, '08:15', 'maman', 'École', 'Dépose Lou'), ev(2, '12:30', 'papa', 'Déjeuner client', 'Paris'), ev(2, '17:30', 'tom', 'Judo', 'Gymnase'), ev(2, '19:00', 'lou', 'Visio avec Mamie', 'Tablette du salon'),
      ev(3, '08:15', 'papa', 'École', 'Dépose Lou'), ev(3, '14:00', 'maman', 'Coiffeur', 'Centre-ville'), ev(3, '18:00', 'lou', 'Piano', 'Conservatoire'),
      ev(4, '16:30', 'tom', 'Anniversaire de Hugo', 'Chez Hugo'), ev(4, '20:00', 'all', 'Soirée pizza-ciné', 'Salon'),
      ev(5, '10:00', 'tom', 'Match de foot', 'Stade'), ev(5, '11:00', 'maman', 'Marché', 'Centre-ville'), ev(5, '15:00', 'all', 'Balade en forêt', 'Forêt'),
      ev(6, '12:30', 'all', 'Déjeuner chez Mamie', ''), ev(6, '18:00', 'papa', 'Courses drive', 'Supermarché')
    ];
    const mon0 = this.weekMonday();
    this.state.events = this.weekEvents.map((e, i) => {
      const o = Object.assign({ id: 'ev' + i, every: true }, e);
      if (e.title === 'Anniversaire de Hugo') { o.every = false; o.date = this.iso(new Date(mon0.getFullYear(), mon0.getMonth(), mon0.getDate() + e.day)); }
      return o;
    });
    this.cats = [
      { id: 'fl', name: 'Fruits & légumes', color: '#4F8F5E', tint: '#E3F1DE', items: [
        { id: 'a1', label: 'Pommes', qty: '×6' }, { id: 'a2', label: 'Bananes', qty: '' }, { id: 'a3', label: 'Potiron', qty: '1 kg' }, { id: 'a4', label: 'Salade', qty: '' }, { id: 'a5', label: 'Citrons', qty: '×3' }] },
      { id: 'cr', name: 'Crémerie', color: '#5B8DEF', tint: '#DCE7FB', items: [
        { id: 'b1', label: 'Lait', qty: '×2' }, { id: 'b2', label: 'Beurre', qty: '' }, { id: 'b3', label: 'Œufs', qty: '×12' }, { id: 'b4', label: 'Parmesan', qty: '' }, { id: 'b5', label: 'Yaourts', qty: '×8' }] },
      { id: 'epi', name: 'Épicerie', color: '#E08A1E', tint: '#FCEBD0', items: [
        { id: 'c1', label: 'Pâtes', qty: '' }, { id: 'c2', label: 'Riz basmati', qty: '' }, { id: 'c3', label: 'Lait de coco', qty: '×2' }, { id: 'c4', label: 'Coulis de tomate', qty: '' }, { id: 'c5', label: 'Farine', qty: '' }] },
      { id: 'mai', name: 'Maison', color: '#B5577A', tint: '#F6DEE6', items: [
        { id: 'd1', label: 'Liquide vaisselle', qty: '' }, { id: 'd2', label: 'Papier toilette', qty: '' }, { id: 'd3', label: 'Éponges', qty: '' }, { id: 'd4', label: 'Croquettes chien', qty: '' }] }
    ];
    this.baseMeals = Object.assign({}, this.meals);
    Object.assign(this.state, { cals: [], extEvents: [], calDraft: '', calWho: 'all', calStatus: '', famCode: '', pushOn: false, pushEndpoint: '' });
    Object.assign(this.state, { myRecipes: [], editR: null, pickOpen: false, pickSlot: null, pickQ: '', slot: null, dishUrls: {}, me: '', meAsked: false,
      shopOpen: false, shopFor: null, aisleOpen: false, listening2: false, freq: {}, redeemed: [], reminder: null, remindSeen: {}, newTaskDays: [],
      aisles: ['fl', 'pain', 'bou', 'cr', 'epi', 'sur', 'boi', 'mai'], newReward: '', newRewardCost: 50,
      rewards: [{ id: 'w1', label: 'Dessert au choix', cost: 30 }, { id: 'w2', label: '30 min d’écran en plus', cost: 40 }, { id: 'w3', label: 'Choisir le film du vendredi', cost: 60 }, { id: 'w4', label: 'Soirée pizza-ciné', cost: 200 }] });
    this.state.extra = [];
    this.cats.forEach((c) => { c.items.forEach((it) => this.state.extra.push(Object.assign({ cat: c.id, tag: '' }, it))); c.items = []; });
    this.cats.push({ id: 'bou', name: 'Viande & poisson', color: '#C0392B', tint: '#F8D3CD', items: [] }, { id: 'pain', name: 'Boulangerie', color: '#B9770E', tint: '#FBE7C6', items: [] }, { id: 'sur', name: 'Surgelés', color: '#3FB0AC', tint: '#CDEDEB', items: [] }, { id: 'boi', name: 'Boissons', color: '#8E6FD8', tint: '#E4DAF5', items: [] });
    this.cats.forEach((c) => { if (c.id === 'mai') c.name = 'Maison & hygiène'; });
    this.slides = [
      { sky: '#F2B880', sun: '#FFF1D6', m1: '#C9776B', m2: '#7E4A5A', m3: '#3A2836', caption: 'Album « Vacances d’été »' },
      { sky: '#9FCBE3', sun: '#FFFFFF', m1: '#6E9FB5', m2: '#3F6E7F', m3: '#1D3540', caption: 'Album « Montagne »' },
      { sky: '#C5DDB6', sun: '#FFF8DC', m1: '#86B07A', m2: '#4F7D4F', m3: '#22382A', caption: 'Album « Le jardin »' }
    ];
  }
  componentDidMount() {
    this.lastAct = Date.now();
    this.onAct = () => { this.lastAct = Date.now(); };
    ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, this.onAct, true));
    this.idle = setInterval(() => {
      const st = this.state;
      if (window.__isPhone || !st.veilleDelay || st.tab === 'veille' || st.cook || st.recipe || st.addEvt || st.genOpen || st.tasksOpen || st.evtSel || st.timerRunning) return;
      if (Date.now() - this.lastAct > st.veilleDelay * 60000) this.setState({ tab: 'veille', slide: 0 });
    }, 10000);
    this.loadPhotos();
    window.__onDishSynced = () => this.loadDish();
    this.loadDish();
    this.checkReminders();
    this.remT = setInterval(() => this.checkReminders(), 30000);
    setTimeout(() => { if (!this.state.famCode) this.setState({ famCode: Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('') }); }, 8000);
    if (!window.__isPhone) { setTimeout(() => this.refreshCals(false), 3000); this.calT = setInterval(() => this.refreshCals(false), 30 * 60000); }
    this.loadWeather();
    this.wx = setInterval(() => this.loadWeather(), 30 * 60000);
    this.tick = setInterval(() => {
      if (!this.state.timerRunning) return;
      const l = this.state.timerLeft - 1;
      if (l <= 0) { this.setState({ timerLeft: 0, timerRunning: false, timerDone: true }); this.alarm(); } else this.setState({ timerLeft: l });
    }, 1000);
    this.timer = setInterval(() => {
      if (window.__dormant) return; // écran noir : on ne redessine rien
      const s = { now: new Date() };
      if (this.state.tab === 'veille') s.slide = (this.state.slide + 1) % this.slideCount();
      this.setState(s);
    }, 5000);
  }
  componentWillUnmount() { clearInterval(this.timer); clearInterval(this.tick); this.stopListen(); this.hush(); }
  stepDur(txt) {
    const h = /(\d+)\s*h\s*(\d+)?/.exec(txt);
    if (h) return (parseInt(h[1], 10) * 60 + (h[2] ? parseInt(h[2], 10) : 0)) * 60;
    const m = /(\d+)\s*min/.exec(txt);
    return m ? parseInt(m[1], 10) * 60 : 0;
  }
  cookTo(i) {
    const r = this.meals[this.state.recipe];
    if (!r) return;
    const s = Math.max(0, Math.min(r.steps.length - 1, i));
    const d = this.stepDur(r.steps[s]);
    if (this.state.timerRunning && this.state.cook) this.setState({ cookStep: s });
    else this.setState({ cook: true, cookStep: s, timerLeft: d, timerBase: d, timerRunning: false, timerDone: false });
    if (this.state.autoRead) this.readStepAt(s);
  }
  speak(text, onEnd) {
    try {
      const S = window.speechSynthesis;
      if (!S || !window.SpeechSynthesisUtterance) { this.setState({ voiceMsg: 'Lecture vocale indisponible dans ce navigateur — elle fonctionnera dans l’app Android.' }); return; }
      S.cancel();
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR';
      u.rate = 0.95;
      const v = (S.getVoices() || []).filter((x) => x.lang && x.lang.indexOf('fr') === 0)[0];
      if (v) u.voice = v;
      u.onstart = () => this.setState({ speaking: true });
      u.onend = () => { this.setState({ speaking: false }); if (onEnd) onEnd(); };
      u.onerror = () => this.setState({ speaking: false });
      S.speak(u);
    } catch (e) { this.setState({ speaking: false }); }
  }
  hush() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (this.state && this.state.speaking) this.setState({ speaking: false });
  }
  readStepAt(i) {
    const r = this.meals[this.state.recipe];
    if (!r || !r.steps[i]) return;
    this.speak('Étape ' + (i + 1) + ' sur ' + r.steps.length + '. ' + r.steps[i]);
  }
  readIngredients() {
    const r = this.meals[this.state.recipe];
    if (r) this.speak('Ingrédients : ' + this.ingOf(r).join(', ') + '.');
  }
  readWholeRecipe() {
    const r = this.meals[this.state.recipe];
    if (!r) return;
    const steps = r.steps.map((x, i) => 'Étape ' + (i + 1) + '. ' + x).join(' ');
    this.speak(r.t + '. Pour ' + this.state.servings + ' personnes, temps total ' + r.time + '. Ingrédients : ' + this.ingOf(r).join(', ') + '. Préparation. ' + steps + ' Bon appétit !');
  }
  alarm() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        [0, 0.35, 0.7].forEach((t) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.frequency.value = 880;
          g.gain.setValueAtTime(0.25, ctx.currentTime + t);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
          o.connect(g); g.connect(ctx.destination);
          o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
        });
      }
    } catch (e) {}
    setTimeout(() => this.speak('Temps écoulé !'), 1100);
  }
  cookNext() {
    const r = this.meals[this.state.recipe];
    if (!r) return;
    if (this.state.cookStep >= r.steps.length - 1) {
      this.stopListen();
      this.speak('Terminé. Bon appétit !');
      this.setState({ cook: false, recipe: null, timerRunning: false });
    } else this.cookTo(this.state.cookStep + 1);
  }
  closeCook() {
    this.stopListen();
    this.hush();
    this.setState({ cook: false, timerRunning: false });
  }
  fmtLeft(t) {
    const m = Math.floor(t / 60), s = t % 60;
    if (!t) return 'Le minuteur est à zéro.';
    return 'Il reste ' + (m ? m + ' minute' + (m > 1 ? 's' : '') + (s ? ' et ' : '') : '') + (s ? s + ' seconde' + (s > 1 ? 's' : '') : '') + '.';
  }
  command(raw) {
    const t = (raw || '').toLowerCase();
    const has = (...w) => w.some((x) => t.indexOf(x) >= 0);
    const st = this.state;
    if (has('suivant', 'après', 'ensuite', 'continue')) this.cookNext();
    else if (has('précédent', 'retour', 'avant')) this.cookTo(st.cookStep - 1);
    else if (has('ingrédient')) this.readIngredients();
    else if (has('combien', 'reste', 'temps')) this.speak(this.fmtLeft(st.timerLeft));
    else if (has('pause', 'arrête le minuteur', 'stop minuteur')) { this.setState({ timerRunning: false }); this.speak('Minuteur en pause.'); }
    else if (has('minuteur', 'démarre', 'lance', 'chrono')) {
      if (st.timerLeft > 0) { this.setState({ timerRunning: true, timerDone: false }); this.speak('Minuteur lancé. ' + this.fmtLeft(st.timerLeft)); }
      else this.speak('Pas de minuteur pour cette étape. Dites « ajoute 5 minutes » ou utilisez les boutons.');
    }
    else if (has('ajoute', 'plus')) { const add = has('cinq', '5') ? 300 : 60; this.setState({ timerLeft: st.timerLeft + add, timerDone: false }); this.speak(add === 300 ? 'Cinq minutes ajoutées.' : 'Une minute ajoutée.'); }
    else if (has('répète', 'relis', 'lis', 'quoi')) this.readStepAt(st.cookStep);
    else if (has('tais', 'silence', 'chut')) this.hush();
    else if (has('quitter', 'ferme', 'sortir')) this.closeCook();
    else this.speak('Je n’ai pas compris. Dites suivant, répète, ingrédients ou lance le minuteur.');
  }
  startListen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.setState({ voiceMsg: 'La commande vocale n’est pas disponible dans ce navigateur — utilisez « Essayer » ci-dessous ; elle fonctionnera dans l’app Android.' }); return; }
    try {
      const rec = new SR();
      rec.lang = 'fr-FR';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (e) => {
        const res = e.results[e.results.length - 1];
        const txt = res && res[0] ? res[0].transcript : '';
        this.setState({ heard: txt });
        this.command(txt);
      };
      rec.onerror = (e) => {
        const blocked = e && (e.error === 'not-allowed' || e.error === 'service-not-allowed');
        if (blocked || (e && e.error === 'audio-capture')) {
          this.rec = null;
          this.setState({ listening: false, voiceMsg: 'Le micro n’est pas accessible dans cet aperçu — utilisez « Essayer » ci-dessous ; dans l’app, le micro restera à l’écoute.' });
        }
      };
      rec.onend = () => { if (this.rec === rec && this.state.listening) { try { rec.start(); } catch (x) {} } };
      this.rec = rec;
      rec.start();
      this.setState({ listening: true, voiceMsg: '', heard: '' });
    } catch (e) {
      this.setState({ listening: false, voiceMsg: 'Impossible de démarrer le micro ici — la commande vocale fonctionnera dans l’app.' });
    }
  }
  stopListen() {
    const rec = this.rec;
    this.rec = null;
    if (rec) { try { rec.stop(); } catch (e) {} }
    if (this.state && this.state.listening) this.setState({ listening: false });
  }

  toastMsg(t) {
    clearTimeout(this.toastT);
    this.setState({ toast: t });
    this.toastT = setTimeout(() => this.setState({ toast: '' }), 2600);
  }
  party() {
    clearTimeout(this.confT);
    this.setState({ confetti: this.state.confetti + 1 });
    this.confT = setTimeout(() => this.setState({ confetti: 0 }), 1900);
  }
  chime(kind) {
    if (!this.state.sounds) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = this.ctx || new AC();
      const ctx = this.ctx;
      const notes = kind === 'success' ? [523, 659, 784, 1047] : [740];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + i * 0.09;
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.26);
      });
    } catch (e) {}
  }
  toggleTask(t, done) {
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
    if (!done) {
      const m = this.state.members.filter((x) => x.id === t.who)[0];
      this.chime('success');
      this.party();
      this.toastMsg('+' + t.pts + ' ★ pour ' + (m ? m.name : 'la famille') + ' !');
    }
  }
  antiGaspi() {
    const urgent = this.state.fridge.filter((f) => f.days <= 2);
    return Object.keys(this.meals).map((id) => this.meals[id]).filter((m) => m.uses.length).map((m) => {
      const hits = urgent.filter((f) => m.uses.some((u) => f.name.toLowerCase().indexOf(u) >= 0)).map((f) => f.name);
      return { m, hits };
    }).filter((x) => x.hits.length).sort((a, b) => b.hits.length - a.hits.length).map((x) => Object.assign({}, x.m, { hits: x.hits }));
  }
  todayIdx() { return (new Date().getDay() + 6) % 7; }
  setTonight(id) {
    const k = this.todayIdx() + 's';
    this.setState({ plan: Object.assign({}, this.state.plan, { [k]: id }), locked: Object.assign({}, this.state.locked, { [k]: true }) });
    this.chime('success');
    this.toastMsg('Au menu ce soir : ' + this.meals[id].t);
  }
  generateWeek() {
    const st = this.state;
    const plan = Object.assign({}, st.plan);
    const all = Object.keys(this.meals).map((id) => this.meals[id]).filter((m) => !m.none);
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
    const used = {};
    Object.keys(st.locked).forEach((k) => { if (st.locked[k]) used[plan[k]] = true; });
    const pick = (ok) => {
      const free = shuffle(all).filter((m) => !used[m.id]);
      const m = free.filter(ok)[0] || free[0] || all[0];
      used[m.id] = true;
      return m.id;
    };
    const free = [];
    for (let i = 0; i < 7; i++) ['m', 's'].forEach((t) => { if (!st.locked[i + t]) free.push(i + t); });
    const weekday = (k) => parseInt(k, 10) < 5;
    const fits = (k) => (m) => !st.genQuick || !weekday(k) || m.quick;
    if (st.genFridge) {
      const k = this.todayIdx() + 's';
      const best = this.antiGaspi().filter((m) => !used[m.id])[0];
      if (best && free.indexOf(k) >= 0) { plan[k] = best.id; used[best.id] = true; free.splice(free.indexOf(k), 1); }
    }
    free.forEach((k) => { plan[k] = pick(fits(k)); });
    if (st.genVeg) {
      const dinners = [0, 1, 2, 3, 4, 5, 6].map((i) => i + 's');
      let vegCount = dinners.filter((k) => this.mealOf(plan[k]).veg).length;
      const swap = shuffle(dinners.filter((k) => free.indexOf(k) >= 0 && !this.mealOf(plan[k]).veg));
      while (vegCount < 2 && swap.length) {
        const k = swap.pop();
        used[plan[k]] = false;
        plan[k] = pick((m) => m.veg && fits(k)(m));
        vegCount++;
      }
    }
    const n = Object.keys(st.locked).filter((k) => st.locked[k]).length;
    this.setState({ plan, gen: st.gen + 1, genOpen: false });
    this.chime('success');
    this.toastMsg(n ? 'Semaine générée, ' + n + ' repas conservé' + (n > 1 ? 's' : '') : 'Nouvelle semaine générée !');
  }
  weekCourses() {
    const st = this.state;
    const ids = {};
    st.extra.forEach((x) => { ids[x.id] = true; });
    const add = [];
    Object.keys(st.plan).forEach((k) => {
      const r = this.mealOf(st.plan[k]);
      if (r.none) return;
      this.ingOf(r).forEach((x, i) => { const id = 'r-' + r.id + '-' + i; if (!ids[id]) { ids[id] = true; add.push({ id, label: x, qty: '', cat: this.classify(x), tag: r.t }); } });
    });
    this.setState({ extra: st.extra.concat(add), tab: 'courses', recipe: null });
    this.chime('success');
    this.toastMsg(add.length ? add.length + ' ingrédients ajoutés aux courses' : 'Tout est déjà dans la liste');
  }
  useFood(f) {
    const urgent = f.days <= 2;
    this.setState({ fridge: this.state.fridge.filter((x) => x.id !== f.id), saved: this.state.saved + (urgent ? 1 : 0) });
    if (urgent) { this.chime('success'); this.party(); this.toastMsg('Bien joué, un produit sauvé du gaspillage !'); }
    else this.chime('tick');
  }
  addFood() {
    const n = (this.state.fridgeDraft || '').trim();
    if (!n) return;
    const z = this.state.fridgeZone;
    const days = z === 'frigo' ? 5 : (z === 'congel' ? 90 : 180);
    this.setState({ fridge: this.state.fridge.concat([{ id: 'f' + Date.now(), name: n.charAt(0).toUpperCase() + n.slice(1), zone: z, days }]), fridgeDraft: '' });
    this.chime('tick');
  }
  addNote() {
    const t = (this.state.noteDraft || '').trim();
    if (!t) return;
    this.setState({ notes: [{ id: 'n' + Date.now(), who: this.state.noteWho, text: t, likes: 0 }].concat(this.state.notes), noteDraft: '' });
    this.chime('success');
    this.toastMsg('Mot épinglé sur le tableau');
    const au = (this.state.members.filter((m) => m.id === this.state.noteWho)[0] || {}).name;
    this.notifyFamily('Nouveau mot' + (au ? ' de ' + au : ''), t, 'note');
  }
  likeNote(id) {
    this.setState({ notes: this.state.notes.map((n) => (n.id === id ? Object.assign({}, n, { likes: n.likes + 1 }) : n)) });
    this.chime('tick');
  }
  doMaint(e) {
    this.setState({ maint: this.state.maint.map((x) => (x.id === e.id ? Object.assign({}, x, { ago: 0 }) : x)) });
    this.chime('success');
    this.toastMsg(e.label + ' : fait ! Prochain rappel dans ' + e.every + ' jours');
  }
  weekMonday(off) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * (off || 0));
    return d;
  }
  iso(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  eventsThisWeek(off) {
    const m = this.weekMonday(off);
    const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => this.iso(new Date(m.getFullYear(), m.getMonth(), m.getDate() + i)));
    return (this.state.events || []).concat(this.state.extEvents || []).map((e) => {
      if (e.every) return e;
      const i = dates.indexOf(e.date);
      return i >= 0 ? Object.assign({}, e, { day: i }) : null;
    }).filter(Boolean);
  }
  slideCount() {
    const n = (this.state.photoUrls || []).length;
    return n && this.state.source !== 'illus' ? n : this.slides.length;
  }
  loadPhotos() {
    if (!window.PhotoStore) return Promise.resolve();
    return window.PhotoStore.list().then((urls) => this.setState({ photoUrls: urls })).catch(() => {});
  }
  onPhotos(e) {
    const files = Array.prototype.slice.call((e && e.target && e.target.files) || []);
    if (e && e.target) e.target.value = '';
    if (!files.length || !window.PhotoStore) return;
    this.toastMsg('Import de ' + files.length + ' photo' + (files.length > 1 ? 's' : '') + '…');
    window.PhotoStore.add(files).then(() => this.loadPhotos()).then(() => {
      this.chime('success');
      this.toastMsg(files.length + (files.length > 1 ? ' photos ajoutées' : ' photo ajoutée'));
    }).catch(() => this.toastMsg('Import des photos impossible'));
  }
  clearPhotos() {
    if (window.PhotoStore) window.PhotoStore.clear().then(() => this.loadPhotos()).then(() => this.toastMsg('Photos retirées'));
  }
  loadWeather() {
    const go = (lat, lon) => fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,weather_code&timezone=auto')
      .then((r) => r.json())
      .then((j) => { if (j && j.current) this.setState({ weather: { t: Math.round(j.current.temperature_2m), c: j.current.weather_code } }); })
      .catch(() => {});
    try {
      const saved = JSON.parse(localStorage.getItem('maison.geo') || 'null');
      if (saved) { go(saved.lat, saved.lon); return; }
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition((p) => {
        const g = { lat: p.coords.latitude.toFixed(3), lon: p.coords.longitude.toFixed(3) };
        try { localStorage.setItem('maison.geo', JSON.stringify(g)); } catch (x) {}
        go(g.lat, g.lon);
      }, () => {}, { timeout: 20000, maximumAge: 86400000 });
    } catch (e) {}
  }
  addTask() {
    const st = this.state;
    const l = (st.newTask || '').trim();
    if (!l) return;
    const ids = st.members.map((m) => m.id);
    const who = ids.indexOf(st.newTaskWho) >= 0 ? st.newTaskWho : ids[0];
    if (!who) { this.toastMsg('Ajoutez d’abord un membre de la famille'); return; }
    this.setState({ tasks: st.tasks.concat([{ id: 't' + Date.now(), label: l, who, pts: st.newTaskPts, days: (st.newTaskDays || []).slice() }]), newTask: '', newTaskDays: [] });
    this.chime('tick');
  }
  resetDemoData() {
    if (!this.state.resetArm) {
      this.setState({ resetArm: true });
      clearTimeout(this.armT);
      this.armT = setTimeout(() => this.setState({ resetArm: false }), 5000);
      return;
    }
    this.setState({
      resetArm: false, members: [], tasks: [], events: [], notes: [], fridge: [], extra: [], checked: {}, done: {}, binsDone: {},
      status: {}, hidden: {}, saved: 0, added: {}, noteWho: 'all', evtWho: 'all', walks: {}, bowls: {},
      maint: this.state.maint.map((m) => Object.assign({}, m, { ago: 0 }))
    });
    this.chime('success');
    this.toastMsg('Exemples effacés : ajoutez votre famille !');
  }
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
      if (rem) { this.chime('success'); if (!window.__isPhone) this.notifyFamily(rem.title, rem.text, rem.key); }
    }
  }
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
    // plage : 8 semaines en arrière, 26 semaines en avant (pour feuilleter l'agenda)
    const mon = this.weekMonday(-8);
    const week = Array.from({ length: 34 * 7 }, (_, i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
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
      week.forEach((d) => {
        const i = (d.getDay() + 6) % 7;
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
        this.setState({ extEvents: all, calStatus: 'Mis à jour à ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' · ' + (() => { const m = this.iso(this.weekMonday()), e = this.iso(this.weekMonday(1)); const n = all.filter((x) => x.date >= m && x.date < e).length; return n + ' événement' + (n > 1 ? 's' : ''); })() + ' cette semaine' + (okLists.length < lists.length ? ' (un agenda n’a pas répondu)' : '') });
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
  go(tab) { this.setState(tab === 'agenda' && this.state.tab !== 'agenda' ? { tab, recipe: null, agWeek: 0, agDay: null } : { tab, recipe: null }); }
  addItem(label) {
    const l = (label || '').trim();
    if (!l) return;
    const id = 'x' + Date.now() + Math.floor(Math.random() * 1000);
    this.setState({ extra: this.state.extra.concat([{ id, label: l, qty: '', cat: this.classify(l), tag: '' }]), draft: '' });
  }
  toggleItem(id) { const on = !this.state.checked[id]; this.setState({ checked: Object.assign({}, this.state.checked, { [id]: on }) }); if (on) { this.chime('tick'); const it = this.state.extra.filter((x) => x.id === id)[0]; if (it) this.bumpFreq(it.label); } }
  renderVals() {
    const st = this.state;
    const tab = st.tab;
    this.refreshMeals();
    const PAL = {
      nuit: { name: 'Nuit & safran', primary: '#17262B', primaryDark: '#2C4650', accent: '#F4A340', soft: '#EEF2F0' },
      sauge: { name: 'Sauge & miel', primary: '#233D2E', primaryDark: '#3A5E48', accent: '#E9B949', soft: '#EEF3EC' },
      ocean: { name: 'Océan', primary: '#14304A', primaryDark: '#24507A', accent: '#5CC2C9', soft: '#EDF2F7' },
      framboise: { name: 'Framboise', primary: '#3A1C2E', primaryDark: '#5E3150', accent: '#F28CA6', soft: '#F6EEF1' }
    };
    const pal = (window.__seasonPal && window.__seasonPal(st)) || PAL[st.palette] || PAL.nuit;
    const th = st.dark
      ? { primary: pal.primaryDark, accent: pal.accent, soft: '#0F1517', card: '#1A2327', text: '#EEF2F0', muted: '#A3B1B4' }
      : { primary: pal.primary, accent: pal.accent, soft: pal.soft, card: '#FFFFFF', text: '#17262B', muted: '#5B6B70' };
    const chip = (on) => 'height:40px;padding:0 14px;border-radius:14px;font-weight:600;font-size:13px;border:0;' + (on ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.soft + ';color:' + th.text);
    const track = (on) => 'width:56px;height:32px;border-radius:16px;border:0;padding:3px;display:flex;flex-shrink:0;' + (on ? 'background:' + th.accent + ';justify-content:flex-end' : 'background:#8A979A;justify-content:flex-start');
    const set = (k, v) => () => this.setState({ [k]: v });
    const flip = (k) => () => this.setState({ [k]: !this.state[k] });
    const COLORS = [
      { label: 'Bleu', color: '#5B8DEF', tint: '#CFE0FB' }, { label: 'Corail', color: '#E66B5B', tint: '#F8D3CD' },
      { label: 'Vert', color: '#6FA37F', tint: '#D3E8D8' }, { label: 'Safran', color: '#F4A340', tint: '#FCE3BF' },
      { label: 'Violet', color: '#9B7BD4', tint: '#E4DAF5' }, { label: 'Turquoise', color: '#3FB0AC', tint: '#CDEDEB' }
    ];
    const SOURCES = [{ id: 'local', label: 'Photos de la tablette' }, { id: 'illus', label: 'Illustrations' }];
    const nav = (id) => 'width:80px;height:60px;border:0;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:11px;font-weight:600;' + (tab === id ? 'background:' + th.accent + ';color:#17262C' : 'background:transparent;color:#B9C6C9');
    const pad = (n) => String(n).padStart(2, '0');
    const now = st.now;
    const h = now.getHours();
    const todayIdx = (now.getDay() + 6) % 7;
    const mon = this.weekMonday();
    const wd = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
    this.days.forEach((d, i) => { d.n = String(wd[i].getDate()); });
    const monthName = (d) => d.toLocaleDateString('fr-FR', { month: 'long' });
    const weekLabel = 'Semaine du ' + wd[0].getDate() + (wd[0].getMonth() !== wd[6].getMonth() ? ' ' + monthName(wd[0]) : '') + ' au ' + wd[6].getDate() + ' ' + monthName(wd[6]);
    const mem = {};
    st.members.forEach((m) => { mem[m.id] = m; });
    mem.all = { id: 'all', name: 'Famille', initial: 'F', color: '#8A979A', tint: '#E3E7E6' };

    const genCls = st.gen % 2 ? 'popA' : 'popB';
    const lockStyle = (on) => 'position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:12px;border:0;padding:0;display:flex;align-items:center;justify-content:center;' + (on ? 'background:' + th.primary + ';color:#fff' : 'background:rgba(255,255,255,0.8);color:#17262C;opacity:0.75');
    const days = this.days.map((d, i) => {
      const mi = this.mealOf(st.plan[i + 'm']);
      const so = this.mealOf(st.plan[i + 's']);
      const lm = !!st.locked[i + 'm'];
      const ls = !!st.locked[i + 's'];
      const lock = (k) => () => this.setState({ locked: Object.assign({}, this.state.locked, { [k]: !this.state.locked[k] }) });
      return {
        d: d.d, n: d.n, midi: mi, soir: so, cls: genCls,
        headStyle: 'height:64px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;' + (i === todayIdx ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.card + ';color:' + th.text),
        openMidi: () => (mi.none ? this.setState({ pickOpen: true, pickSlot: i + 'm', pickQ: '' }) : this.setState({ recipe: mi.id, slot: i + 'm' })), openSoir: () => (so.none ? this.setState({ pickOpen: true, pickSlot: i + 's', pickQ: '' }) : this.setState({ recipe: so.id, slot: i + 's' })),
        lockMidi: lock(i + 'm'), lockSoir: lock(i + 's'), lockMidiStyle: lockStyle(lm), lockSoirStyle: lockStyle(ls),
        lockMidiLabel: (lm ? 'Déverrouiller ' : 'Garder ') + mi.t, lockSoirLabel: (ls ? 'Déverrouiller ' : 'Garder ') + so.t,
        lmPressed: lm ? 'true' : 'false', lsPressed: ls ? 'true' : 'false'
      };
    });
    const tonight = this.mealOf(st.plan[todayIdx + 's']);

    const tasks = st.tasks.filter((t) => mem[t.who] && (!t.days || !t.days.length || t.days.indexOf(todayIdx) >= 0)).map((t) => {
      const done = !!st.done[t.id];
      return Object.assign({}, t, {
        done,
        who: mem[t.who].name, whoId: t.who,
        toggle: () => this.toggleTask(t, done),
        box: 'width:26px;height:26px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;' + (done ? 'background:' + th.accent : 'border:2px solid #8A979A'),
        textStyle: 'font-weight:600;font-size:15px;' + (done ? 'text-decoration:line-through;opacity:0.6' : '')
      });
    });
    const scores = st.members.map((m) => ({ m, pts: m.base + st.tasks.filter((t) => t.who === m.id && st.done[t.id]).reduce((a, t) => a + t.pts, 0) }));
    const max = Math.max.apply(null, scores.map((s) => s.pts).concat([st.goal]));
    const board = scores.sort((a, b) => b.pts - a.pts).map((s) => ({ name: s.m.name, pts: s.pts, streak: this.streakOf(s.m), hasStreak: this.streakOf(s.m) > 1, bar: 'height:8px;border-radius:8px;background:' + s.m.color + ';width:' + Math.round(s.pts / max * 100) + '%' }));

    let remaining = 0, inCart = 0;
    const allOpen = [];
    const cats = this.orderedCats().map((c) => {
      const items = c.items.concat(st.extra.filter((x) => x.cat === c.id)).map((it) => {
        const done = !!st.checked[it.id];
        if (done) inCart++; else { remaining++; allOpen.push(it); }
        return Object.assign({ tag: '' }, it, {
          done,
          toggle: () => this.toggleItem(it.id),
          box: 'width:24px;height:24px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;' + (done ? 'background:' + c.color : 'border:2px solid #C5D0CD'),
          textStyle: 'font-size:15px;font-weight:500;' + (done ? 'text-decoration:line-through;color:#8A979A' : '')
        });
      });
      return Object.assign({}, c, { items, left: items.filter((i) => !i.done).length });
    });
    const miniList = allOpen.slice(0, 4).map((it) => ({ label: it.label, toggle: () => this.toggleItem(it.id) }));

    const r = st.recipe ? this.meals[st.recipe] : null;
    const recipe = r ? Object.assign({}, r, { ing: this.ingOf(r), steps: r.steps.map((s, i) => ({ n: i + 1, s })) }) : { t: '', time: '', bg: '#fff', c: '#fff', c2: '#fff', c3: '#fff', ing: [], steps: [], img: '', noImg: true };
    const added = !!(r && st.added[r.id]);

    const slide = this.slides[st.slide % this.slides.length];
    const photos = st.photoUrls || [];
    const usePhotos = photos.length > 0 && st.source !== 'illus';
    const nSlides = usePhotos ? photos.length : this.slides.length;
    const dots = (nSlides > 12 ? [] : Array.from({ length: nSlides })).map((s, i) => ({ style: 'height:8px;border-radius:4px;' + (i === st.slide % nSlides ? 'width:26px;background:#fff' : 'width:8px;background:rgba(255,255,255,0.55)') }));

    const allEvents = this.eventsThisWeek().filter((e) => mem[e.who]);
    const agOff = st.agWeek || 0;
    const agMon = this.weekMonday(agOff);
    const agWd = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(agMon.getFullYear(), agMon.getMonth(), agMon.getDate() + i));
    const agEvents = agOff ? this.eventsThisWeek(agOff).filter((e) => mem[e.who]) : allEvents;
    const agSel = st.agDay == null ? -1 : st.agDay;
    const agLabel = 'Semaine du ' + agWd[0].getDate() + (agWd[0].getMonth() !== agWd[6].getMonth() ? ' ' + monthName(agWd[0]) : '') + ' au ' + agWd[6].getDate() + ' ' + monthName(agWd[6]) + (agWd[6].getFullYear() !== now.getFullYear() ? ' ' + agWd[6].getFullYear() : '');
    const agRel = agOff === 0 ? 'Cette semaine' : agOff === 1 ? 'Semaine prochaine' : agOff === -1 ? 'Semaine dernière' : agOff > 0 ? 'Dans ' + agOff + ' semaines' : 'Il y a ' + (-agOff) + ' semaines';
    const agMove = (n) => () => { this.setState({ agWeek: (this.state.agWeek || 0) + n, agDay: null }); this.chime && this.chime('tap'); };
    const decorate = (e) => Object.assign({}, e, { pick: () => this.setState({ evtSel: e.id }), tint: mem[e.who].tint, color: mem[e.who].color, initial: mem[e.who].initial, sub: e.place || mem[e.who].name });
    const byTime = (a, b) => (a.time < b.time ? -1 : (a.time > b.time ? 1 : 0));
    const todayList = allEvents.filter((e) => e.day === todayIdx).sort(byTime).map(decorate);
    const agendaDays = this.days.map((d, i) => {
      const evs = agEvents.filter((e) => e.day === i && !st.hidden[e.who]).sort(byTime).map(decorate);
      const isToday = agOff === 0 && i === todayIdx, isSel = i === agSel;
      return { d: d.d, n: String(agWd[i].getDate()), events: evs, empty: evs.length === 0, isToday, isSel,
        pickDay: () => this.setState({ agDay: this.state.agDay === i ? null : i }),
        headStyle: 'height:60px;width:100%;border:0;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;' + (isToday ? 'background:' + th.primary + ';color:#fff' : 'background:' + th.card + ';color:' + th.text) + (isSel ? ';box-shadow:0 0 0 3px ' + th.accent : ''),
        colStyle: 'flex:1;background:' + th.card + ';border-radius:20px;padding:8px;display:flex;flex-direction:column;gap:8px;overflow:auto;min-height:0' + (isSel ? ';box-shadow:inset 0 0 0 3px ' + th.accent : '') };
    });
    const whoList = st.members.concat([mem.all]);
    const filters = whoList.map((m) => {
      const off = !!st.hidden[m.id];
      return { name: m.name, initial: m.initial, color: m.color, pressed: off ? 'false' : 'true',
        toggle: () => this.setState({ hidden: Object.assign({}, this.state.hidden, { [m.id]: !off }) }),
        style: 'height:44px;padding:0 16px 0 6px;border:0;border-radius:22px;display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;' + (off ? 'background:' + th.soft + ';color:' + th.muted + ';opacity:0.6' : 'background:' + m.tint + ';color:#17262C') };
    });
    const DAYL = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const evtDays = DAYL.map((l, i) => ({ label: l, full: this.days[i].d + ' ' + agWd[i].getDate(), pick: set('evtDay', i), style: chip(st.evtDay === i) + ';width:44px;padding:0' }));
    const evtWho = whoList.map((m) => ({ name: m.name, pick: set('evtWho', m.id), style: chip(st.evtWho === m.id) }));
    const cs = st.cookStep;
    const cookSteps = r ? r.steps : [];
    const last = cs >= cookSteps.length - 1;
    const mmss = (t) => pad(Math.floor(t / 60)) + ':' + pad(t % 60);
    const nLocked = Object.keys(st.locked).filter((k) => st.locked[k]).length;
    const ZONES = [{ id: 'frigo', name: 'Frigo', color: '#5B8DEF', tint: '#DCE7FB' }, { id: 'congel', name: 'Congélateur', color: '#3FB0AC', tint: '#CDEDEB' }, { id: 'placard', name: 'Placard', color: '#E08A1E', tint: '#FCEBD0' }];
    const badge = (dd) => (dd < 0 ? ['Périmé', '#F8D3CD', '#8A2A1E'] : dd <= 0 ? ['Aujourd’hui', '#F8D3CD', '#8A2A1E'] : (dd === 1 ? ['Demain', '#F8D3CD', '#8A2A1E'] : (dd <= 3 ? ['J-' + dd, '#FCE3BF', '#7A4A00'] : (dd > 30 ? ['OK', '#D3E8D8', '#2F5F3C'] : ['J-' + dd, '#D3E8D8', '#2F5F3C']))));
    const zones = ZONES.map((z) => {
      const items = st.fridge.filter((f) => f.zone === z.id).slice().sort((a, b) => a.days - b.days).map((f) => {
        const b = badge(f.days);
        return { name: f.name, badge: b[0], badgeStyle: 'display:inline-block;margin-top:4px;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700;background:' + b[1] + ';color:' + b[2], use: () => this.useFood(f), useLabel: 'Marquer « ' + f.name + ' » comme utilisé' };
      });
      return Object.assign({}, z, { items, count: items.length, empty: !items.length });
    });
    const ideas = this.antiGaspi().slice(0, 3).map((m) => Object.assign({}, m, { hitsLabel: 'Utilise : ' + m.hits.join(', ').toLowerCase(), tonightBtn: () => this.setTonight(m.id), open: () => this.setState({ recipe: m.id }) }));
    const STATUS = [{ l: 'À la maison', c: '#6FA37F' }, { l: 'Au travail', c: '#5B8DEF' }, { l: 'À l’école', c: '#E9A23B' }, { l: 'En sortie', c: '#B5577A' }, { l: 'En route', c: '#3FB0AC' }];
    const rots = ['-2deg', '1.5deg', '-1deg', '2deg', '-1.5deg', '1deg'];
    const notes = st.notes.filter((n) => mem[n.who]).map((n, i) => ({
      text: n.text, who: mem[n.who].name, initial: mem[n.who].initial, likes: n.likes,
      style: 'background:' + mem[n.who].tint + ';color:#17262C;border-radius:6px 22px 22px 22px;padding:18px;min-height:150px;display:flex;flex-direction:column;gap:12px;box-shadow:0 6px 16px rgba(23,38,43,0.12);transform:rotate(' + rots[i % rots.length] + ')',
      like: () => this.likeNote(n.id), likeLabel: 'Aimer le mot de ' + mem[n.who].name
    }));
    const whoStatus = st.members.map((m) => {
      const s = STATUS[(st.status[m.id] || 0) % STATUS.length];
      return { name: m.name, initial: m.initial, tint: m.tint, label: s.l, dot: s.c, cycle: () => { this.setState({ status: Object.assign({}, this.state.status, { [m.id]: ((this.state.status[m.id] || 0) + 1) % STATUS.length }) }); this.chime('tick'); } };
    });
    const DN = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    const BINS = [{ id: 'om', name: 'Ordures ménagères', color: '#5B6B70', days: [0, 3] }, { id: 'tri', name: 'Tri sélectif (bac jaune)', color: '#C9961A', days: [2] }, { id: 'verts', name: 'Déchets verts', color: '#4F8F5E', days: [5] }];
    const bins = BINS.map((b) => {
      const nx = Math.min.apply(null, b.days.map((d) => (d - todayIdx + 7) % 7));
      const done = !!st.binsDone[b.id];
      const out = nx === 1;
      return {
        name: b.name, color: b.color, out,
        when: nx === 0 ? 'Collecte aujourd’hui' : (out ? (done ? 'Sortie, merci !' : 'À sortir ce soir') : 'Collecte ' + DN[(todayIdx + nx) % 7]),
        whenStyle: 'font-size:13px;font-weight:600;color:' + (out && !done ? (st.dark ? '#F4B860' : '#9A5B00') : th.muted),
        toggle: () => { this.setState({ binsDone: Object.assign({}, this.state.binsDone, { [b.id]: !done }) }); if (!done) { this.chime('success'); this.toastMsg('Poubelle sortie, merci !'); } },
        btnStyle: 'height:44px;padding:0 14px;border:0;border-radius:14px;font-weight:700;font-size:13px;' + (done ? 'background:#D3E8D8;color:#2F5F3C' : 'background:' + th.accent + ';color:#17262C'),
        btnLabel: done ? 'Sortie ✓' : 'C’est fait'
      };
    });
    const maint = st.maint.slice().sort((a, b) => (b.ago / b.every) - (a.ago / a.every)).map((e) => {
      const pct = Math.min(100, Math.round(e.ago / e.every * 100));
      const left = e.every - e.ago;
      const late = left < 0;
      const col = late ? '#E66B5B' : (pct >= 85 ? '#E9A23B' : '#6FA37F');
      return {
        label: e.label,
        info: late ? 'En retard de ' + (-left) + ' j' : (left === 0 ? 'Aujourd’hui' : 'Dans ' + left + ' j'),
        infoStyle: 'font-size:13px;font-weight:600;white-space:nowrap;color:' + (late ? (st.dark ? '#FF9A8C' : '#B3261E') : th.muted),
        bar: 'height:6px;border-radius:6px;transition:width .5s ease;width:' + pct + '%;background:' + col,
        doit: () => this.doMaint(e), doLabel: 'Marquer « ' + e.label + ' » comme fait'
      };
    });
    const slotBtn = (on) => 'flex:1;height:52px;border:0;border-radius:16px;font-weight:600;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px;' + (on ? 'background:' + th.accent + ';color:#17262C' : 'background:' + th.soft + ';color:' + th.text);
    const slots = (key, labels) => labels.map((l) => {
      const on = !!st[key][l];
      return { label: l, on, pressed: on ? 'true' : 'false', style: slotBtn(on), toggle: () => { this.setState({ [key]: Object.assign({}, this.state[key], { [l]: !on }) }); if (!on) this.chime('tick'); } };
    });
    const confCols = [th.accent, '#E66B5B', '#5B8DEF', '#6FA37F', '#9B7BD4', '#F28CA6'];
    const confetti = st.confetti ? Array.from({ length: 30 }, (x, i) => ({ style: 'left:' + ((i * 37 + 5) % 100) + '%;background:' + confCols[i % confCols.length] + ';animation-delay:' + ((i % 7) * 0.07).toFixed(2) + 's;width:' + (8 + (i % 3) * 3) + 'px' })) : [];
    const hmNow = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const nxE = todayList.filter((e) => e.time >= hmNow)[0];
    const nextEvt = nxE ? nxE.time + ' · ' + nxE.title + (nxE.who !== 'all' ? ' — ' + mem[nxE.who].name : '') : 'Rien d’autre aujourd’hui';
    const selE = st.evtSel ? (st.events || []).concat(st.extEvents || []).filter((e) => e.id === st.evtSel)[0] : null;
    const wc = st.weather ? st.weather.c : -1;
    const wLabel = wc === 0 ? 'Ensoleillé' : wc === 1 ? 'Plutôt dégagé' : wc === 2 ? 'Éclaircies' : wc === 3 ? 'Couvert' : (wc === 45 || wc === 48) ? 'Brouillard' : (wc >= 51 && wc <= 57) ? 'Bruine' : (wc >= 61 && wc <= 67) ? 'Pluie' : (wc >= 71 && wc <= 77) ? 'Neige' : (wc >= 80 && wc <= 82) ? 'Averses' : (wc === 85 || wc === 86) ? 'Averses de neige' : wc >= 95 ? 'Orage' : '';
    const rainy = (wc >= 51 && wc <= 67) || (wc >= 80 && wc <= 82) || wc >= 95;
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
    return {
      isHome: tab === 'home', isRepas: tab === 'repas', isCourses: tab === 'courses', isVeille: tab === 'veille',
      navHome: nav('home'), navRepas: nav('repas'), navCourses: nav('courses'), navVeille: nav('veille'),
      goHome: () => this.go('home'), goRepas: () => this.go('repas'), goCourses: () => this.go('courses'), goVeille: () => this.go('veille'),
      clock: pad(h) + ':' + pad(now.getMinutes()),
      dateLabel: now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }),
      greeting: (window.__seasonGreet && window.__seasonGreet()) || (h < 12 ? 'Bonjour' : (h < 18 ? 'Bon après-midi' : 'Bonsoir')),
      days, tonight, openTonight: () => (tonight.none ? this.setState({ pickOpen: true, pickSlot: todayIdx + 's', pickQ: '' }) : this.setState({ recipe: tonight.id, slot: todayIdx + 's' })),
      tasks, board,
      cats, remaining, inCart, miniList,
      usual: ['Pain', 'Café', 'Jambon', 'Fromage râpé'].map((l) => ({ label: l, add: () => this.addItem(l) })),
      draft: st.draft,
      onDraft: (e) => this.setState({ draft: e.target.value }),
      onKey: (e) => { if (e.key === 'Enter') this.addItem(st.draft); },
      addDraft: () => this.addItem(st.draft),
      hasRecipe: !!r, recipe, added, notAdded: !added,
      closeRecipe: () => { this.hush(); this.setState({ recipe: null, slot: null }); },
      cartBtn: 'width:100%;height:52px;margin-top:14px;border:0;border-radius:16px;font-weight:600;font-size:15px;' + (added ? 'background:#E3F1DE;color:#2F5F3C' : 'background:' + th.primary + ';color:#fff'),
      addToCart: () => {
        if (!r) return;
        const ids = {};
        st.extra.forEach((x) => { ids[x.id] = true; });
        const items = this.ingOf(r).map((x, i) => ({ id: 'r-' + r.id + '-' + i, label: x, qty: '', cat: this.classify(x), tag: r.t })).filter((x) => !ids[x.id]);
        this.setState({ extra: st.extra.concat(items), added: Object.assign({}, st.added, { [r.id]: true }) });
      },
      slide, dots,
      weekLabel, nextEvt,
      hasWeather: !!st.weather, wTemp: st.weather ? st.weather.t + '°' : '', wLabel,
      wSun: wc === 0 || wc === 1, wRain: rainy, wCloud: !!st.weather && !(wc === 0 || wc === 1) && !rainy,
      veillePhoto: usePhotos, veilleIllus: !usePhotos, veilleImg: usePhotos ? photos[st.slide % photos.length] : '',
      veilleCaption: usePhotos ? 'Vos photos · ' + ((st.slide % photos.length) + 1) + '/' + photos.length : slide.caption,
      hasPhotos: photos.length > 0, noPhotos: !photos.length,
      dayPhoto: photos.length ? photos[(now.getDate() + st.photo) % photos.length] : '',
      photoCount: photos.length ? photos.length + ' photo' + (photos.length > 1 ? 's' : '') : 'Aucune photo pour l’instant',
      onPhotos: (e) => this.onPhotos(e), clearPhotos: () => this.clearPhotos(),
      hasCart: inCart > 0,
      hasOpen: remaining > 0,
      shareList: async () => {
        // un article par ligne, dans l'ordre des rayons : Google Keep en fait une liste à cocher (⋮ → Afficher les cases)
        const lines = cats.flatMap((c) => c.items.filter((i) => !i.done).map((i) => i.label + (i.qty ? ' (' + i.qty + ')' : '')));
        if (!lines.length) { this.toastMsg('La liste est vide'); return; }
        const d = new Date();
        const title = 'Courses du ' + d.getDate() + ' ' + ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][d.getMonth()];
        const text = lines.join('\n');
        try { if (navigator.share) { await navigator.share({ title, text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(title + '\n\n' + text); this.toastMsg('Liste copiée : colle-la dans Keep ou un message'); } catch (e) { this.toastMsg('Partage impossible sur cet appareil'); }
      },
      clearCart: () => { const c = this.state.checked; this.setState({ extra: this.state.extra.filter((x) => !c[x.id]), checked: {} }); this.chime('success'); this.toastMsg('Panier vidé'); },
      hasEvtSel: !!selE, evtSelTitle: selE ? selE.title : '',
      evtSelWhen: selE ? (selE.every ? 'Chaque ' + DN[selE.day] : 'Le ' + new Date(selE.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + ' à ' + selE.time : '',
      evtSelInfo: selE ? ((mem[selE.who] || mem.all).name + (selE.place ? ' · ' + selE.place : '')) : '',
      closeEvtSel: set('evtSel', null),
      deleteEvt: () => { const id = this.state.evtSel; this.setState({ events: this.state.events.filter((e) => e.id !== id), evtSel: null }); this.chime('tick'); this.toastMsg('Événement supprimé'); },
      evtOnce: set('evtEvery', false), evtWeekly: set('evtEvery', true), evtOnceStyle: chip(!st.evtEvery), evtWeeklyStyle: chip(st.evtEvery),
      taskCount: st.tasks.length,
      taskRows: st.tasks.filter((t) => mem[t.who]).map((t) => ({ label: t.label, pts: t.pts, who: mem[t.who].name, initial: mem[t.who].initial, tint: mem[t.who].tint, remove: () => this.setState({ tasks: this.state.tasks.filter((x) => x.id !== t.id) }) })),
      noTasks: !st.tasks.length, tasksOpen: st.tasksOpen, openTasks: set('tasksOpen', true), closeTasks: set('tasksOpen', false),
      newTask: st.newTask, onNewTask: (e) => this.setState({ newTask: e.target.value }),
      taskWho: st.members.map((m, i) => ({ name: m.name, pick: set('newTaskWho', m.id), style: chip(st.newTaskWho ? st.newTaskWho === m.id : i === 0) })),
      taskPts: [5, 10, 15, 20, 25].map((p) => ({ label: p + ' ★', pick: set('newTaskPts', p), style: chip(st.newTaskPts === p) })),
      addTask: () => this.addTask(),
      resetDemo: () => this.resetDemoData(), resetLabel: st.resetArm ? 'Confirmer ?' : 'Effacer',
      resetStyle: 'height:44px;padding:0 16px;border:0;border-radius:14px;font-weight:700;flex-shrink:0;' + (st.resetArm ? 'background:#B3261E;color:#FFFFFF' : 'background:' + th.soft + ';color:' + th.text),
      isFrigo: tab === 'frigo', isFamille: tab === 'famille', isMaison: tab === 'maison',
      navFrigo: nav('frigo'), navFamille: nav('famille'), navMaison: nav('maison'),
      goFrigo: () => this.go('frigo'), goFamille: () => this.go('famille'), goMaison: () => this.go('maison'),
      openGen: set('genOpen', true), closeGen: set('genOpen', false), genOpen: st.genOpen,
      lockedLine: nLocked ? nLocked + ' repas verrouillé' + (nLocked > 1 ? 's' : '') + ' (cadenas) ' + (nLocked > 1 ? 'seront conservés.' : 'sera conservé.') : 'Astuce : le cadenas sur un repas le garde.',
      genQuickTrack: track(st.genQuick), genQuickPressed: st.genQuick ? 'true' : 'false', toggleGenQuick: flip('genQuick'),
      genVegTrack: track(st.genVeg), genVegPressed: st.genVeg ? 'true' : 'false', toggleGenVeg: flip('genVeg'),
      genFridgeTrack: track(st.genFridge), genFridgePressed: st.genFridge ? 'true' : 'false', toggleGenFridge: flip('genFridge'),
      doGenerate: () => this.generateWeek(), weekCourses: () => this.weekCourses(),
      zones, ideas, noIdeas: !ideas.length, urgentCount: st.fridge.filter((f) => f.days <= 2).length,
      savedLabel: st.saved + ' sauvé' + (st.saved > 1 ? 's' : '') + ' cette semaine',
      fridgeDraft: st.fridgeDraft, onFridgeDraft: (e) => this.setState({ fridgeDraft: e.target.value }),
      onFridgeKey: (e) => { if (e.key === 'Enter') this.addFood(); }, addFood: () => this.addFood(),
      zoneChips: ZONES.map((z) => ({ name: z.name, pick: set('fridgeZone', z.id), style: chip(st.fridgeZone === z.id) + ';height:48px' })),
      notes, whoStatus,
      noteDraft: st.noteDraft, onNoteDraft: (e) => this.setState({ noteDraft: e.target.value }),
      onNoteKey: (e) => { if (e.key === 'Enter') this.addNote(); }, addNote: () => this.addNote(),
      noteWho: whoList.map((m) => ({ name: m.name, pick: set('noteWho', m.id), style: chip(st.noteWho === m.id) })),
      photo: this.slides[st.photo], nextPhoto: () => this.setState({ photo: (this.state.photo + 1) % this.slides.length }),
      bins, maint,
      walks: slots('walks', ['Matin', 'Midi', 'Soir']), bowls: slots('bowls', ['Matin', 'Soir']),
      walkCount: ['Matin', 'Midi', 'Soir'].filter((l) => st.walks[l]).length,
      kibble: st.kibble, kibbleBar: 'height:8px;border-radius:8px;width:' + Math.round(st.kibble / 30 * 100) + '%;background:' + (st.kibble <= 7 ? '#E9A23B' : '#6FA37F'),
      addKibble: () => { const ex = this.state.extra.filter((x) => /croquette/i.test(x.label) && !this.state.checked[x.id])[0]; if (!ex) this.setState({ extra: this.state.extra.concat([{ id: 'k' + Date.now(), label: 'Croquettes chien', qty: '', cat: 'mai', tag: '' }]) }); this.chime('tick'); this.toastMsg('Croquettes ajoutées à la liste de courses'); },
      newBag: () => { this.setState({ kibble: 30 }); this.chime('success'); this.toastMsg('Nouveau sac : environ 30 jours'); },
      showConfetti: !!st.confetti, confetti, hasToast: !!st.toast, toast: st.toast,
      soundsTrack: track(st.sounds), soundsPressed: st.sounds ? 'true' : 'false', toggleSounds: flip('sounds'),
      isAgenda: tab === 'agenda', navAgenda: nav('agenda'), goAgenda: () => this.go('agenda'),
      events: todayList.slice(0, 4), todayCount: todayList.length,
      agendaDays, filters,
      addEvt: st.addEvt,
      openAddEvt: () => this.setState({ addEvt: true, evtTitle: '', evtTime: '18:00', evtDay: agSel >= 0 ? agSel : (agOff === 0 ? todayIdx : 0), evtWho: 'all', evtEvery: false }),
      agLabel, agRel, agIsNow: agOff === 0, agNotNow: agOff !== 0, agPrev: agMove(-1), agNext: agMove(1), agToday: () => this.setState({ agWeek: 0, agDay: null }),
      agDate: this.iso(agSel >= 0 ? agWd[agSel] : (agOff === 0 ? now : agWd[0])),
      onAgDate: (e) => {
        const v = e && e.target && e.target.value; if (!v) return;
        const p = v.split('-').map(Number); const d = new Date(p[0], p[1] - 1, p[2]);
        const wk = Math.round((d - this.weekMonday()) / 864e5);
        this.setState({ agWeek: Math.floor(wk / 7), agDay: (d.getDay() + 6) % 7 });
      },
      agTs: (e) => { const t = e.touches && e.touches[0]; this._agSw = t ? [t.clientX, t.clientY] : null; },
      agTm: (e) => { const a = this._agSw, t = e.touches && e.touches[0]; if (a && t && Math.abs(t.clientX - a[0]) > Math.abs(t.clientY - a[1]) && e.cancelable) e.preventDefault(); },
      agTe: (e) => {
        const a = this._agSw, t = e.changedTouches && e.changedTouches[0]; this._agSw = null;
        if (!a || !t) return;
        const dx = t.clientX - a[0], dy = t.clientY - a[1];
        if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) agMove(dx < 0 ? 1 : -1)();
      },
      closeAddEvt: set('addEvt', false),
      evtTitle: st.evtTitle, onEvtTitle: (e) => this.setState({ evtTitle: e.target.value }),
      evtTime: st.evtTime, onEvtTime: (e) => this.setState({ evtTime: e.target.value }),
      evtDays, evtWho,
      saveEvt: () => {
        const t = (this.state.evtTitle || '').trim();
        if (!t) return;
        const m0 = this.weekMonday(this.state.agWeek || 0);
        const ev = { id: 'ev' + Date.now(), time: this.state.evtTime || '12:00', who: this.state.evtWho, title: t, place: '', every: !!this.state.evtEvery, day: this.state.evtDay };
        if (!ev.every) ev.date = this.iso(new Date(m0.getFullYear(), m0.getMonth(), m0.getDate() + this.state.evtDay));
        this.setState({ events: this.state.events.concat([ev]), addEvt: false });
        this.chime('success');
        this.toastMsg('Ajouté à l’agenda');
      },
      cook: !!(st.cook && r), openCook: () => this.cookTo(0),
      closeCook: () => this.closeCook(),
      cookNum: cs + 1, cookTotal: cookSteps.length, cookText: cookSteps[cs] || '',
      cookBars: cookSteps.map((x, i) => ({ style: 'flex:1;height:8px;border-radius:4px;background:' + (i <= cs ? th.accent : 'rgba(255,255,255,0.18)') })),
      prevStep: () => this.cookTo(cs - 1),
      readStep: () => { if (this.state.speaking) this.hush(); else this.readStepAt(cs); },
      readLabel: st.speaking ? 'Arrêter la lecture' : 'Lire l’étape',
      listenRecipe: () => { if (this.state.speaking) this.hush(); else this.readWholeRecipe(); },
      listenRecipeLabel: st.speaking ? 'Arrêter la lecture' : 'Écouter la recette',
      listenRecipeStyle: 'width:56px;height:56px;flex-shrink:0;border:0;border-radius:16px;display:flex;align-items:center;justify-content:center;' + (st.speaking ? 'background:' + th.accent + ';color:#17262C' : 'background:' + th.soft + ';color:' + th.text),
      toggleListen: () => { if (this.state.listening) this.stopListen(); else this.startListen(); },
      listening: st.listening, listenPressed: st.listening ? 'true' : 'false',
      micLabel: st.listening ? 'Micro actif' : 'Commande vocale',
      micStyle: 'height:56px;padding:0 20px;border:0;border-radius:18px;font-weight:600;font-size:16px;display:flex;align-items:center;gap:10px;' + (st.listening ? 'background:' + th.accent + ';color:#17262C' : 'background:rgba(255,255,255,0.14);color:#fff'),
      toggleAutoRead: () => this.setState({ autoRead: !this.state.autoRead }),
      autoTrack: track(st.autoRead), autoPressed: st.autoRead ? 'true' : 'false',
      heardLine: st.heard ? 'Entendu : « ' + st.heard + ' »' : 'Dites « suivant », « répète », « ingrédients », « lance le minuteur »…',
      hasVoiceMsg: !!st.voiceMsg, voiceMsg: st.voiceMsg,
      tryCmds: ['suivant', 'répète', 'ingrédients', 'lance le minuteur', 'combien de temps ?'].map((x) => ({ label: x, run: () => { this.setState({ heard: x }); this.command(x); } })),

      prevStyle: 'flex:1;height:72px;border:0;border-radius:22px;font-size:18px;font-weight:600;background:rgba(255,255,255,0.14);color:#fff;' + (cs === 0 ? 'opacity:0.4' : ''),
      nextStep: () => this.cookNext(),
      nextLabel: last ? 'Terminé — bon appétit !' : 'Étape suivante →',
      timerTitle: this.stepDur(cookSteps[cs] || '') ? 'MINUTEUR DE L’ÉTAPE' : 'MINUTEUR',
      timerLabel: mmss(st.timerLeft), timerDone: st.timerDone, timerBtn: st.timerRunning ? 'Pause' : 'Démarrer',
      timerStyle: 'font-family:Outfit,sans-serif;font-size:76px;font-weight:600;line-height:1;letter-spacing:-2px;color:' + (st.timerDone ? th.accent : '#fff'),
      toggleTimer: () => { if (this.state.timerLeft > 0) this.setState({ timerRunning: !this.state.timerRunning, timerDone: false }); },
      resetTimer: () => this.setState({ timerLeft: this.state.timerBase, timerRunning: false, timerDone: false }),
      add1: () => this.setState({ timerLeft: this.state.timerLeft + 60, timerDone: false }),
      add5: () => this.setState({ timerLeft: this.state.timerLeft + 300, timerDone: false }),
      th, isSettings: tab === 'settings', navSettings: nav('settings'), goSettings: () => this.go('settings'),
      sideMembers: st.members.slice(0, 3), hasMore: st.members.length > 3, moreCount: st.members.length - 3,
      memberCount: st.members.length,
      setMembers: st.members.map((m) => Object.assign({}, m, { remove: () => this.setState({ members: this.state.members.filter((x) => x.id !== m.id) }) })),
      newName: st.newName, onNewName: (e) => this.setState({ newName: e.target.value }),
      swatches: COLORS.map((c, i) => Object.assign({}, c, { pick: set('newColor', i), style: 'width:44px;height:44px;border-radius:50%;padding:0;background:' + c.color + ';' + (st.newColor === i ? 'border:3px solid ' + th.text + ';box-shadow:inset 0 0 0 3px ' + th.card : 'border:0') })),
      roleParent: chip(st.newRole === 'Parent'), roleEnfant: chip(st.newRole === 'Enfant'),
      pickParent: set('newRole', 'Parent'), pickEnfant: set('newRole', 'Enfant'),
      addMember: () => {
        const n = (this.state.newName || '').trim();
        if (!n) return;
        const c = COLORS[this.state.newColor];
        this.setState({ members: this.state.members.concat([{ id: 'u' + Date.now(), name: n, initial: n.charAt(0).toUpperCase(), color: c.color, tint: c.tint, base: 0, role: this.state.newRole }]), newName: '' });
      },
      palettes: Object.keys(PAL).map((k) => ({ name: PAL[k].name, primary: PAL[k].primary, accent: PAL[k].accent, pick: set('palette', k), style: 'flex:1;min-width:0;border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:8px;align-items:stretch;text-align:left;background:' + th.soft + ';color:' + th.text + ';border:3px solid ' + (st.palette === k ? th.accent : 'transparent') })),
      darkTrack: track(st.dark), darkPressed: st.dark ? 'true' : 'false', toggleDark: flip('dark'),
      menuTrack: track(st.veilleMenu), menuPressed: st.veilleMenu ? 'true' : 'false', toggleMenu: flip('veilleMenu'),
      defisTrack: track(st.defisOn), defisPressed: st.defisOn ? 'true' : 'false', toggleDefis: flip('defisOn'),
      defisOn: st.defisOn, defisOff: !st.defisOn,
      delays: [2, 5, 10, 0].map((d) => ({ label: d ? d + ' min' : 'Jamais', pick: set('veilleDelay', d), style: chip(st.veilleDelay === d) })),
      sources: SOURCES.map((x) => ({ label: x.label, pick: set('source', x.id), style: chip(st.source === x.id) })),
      goals: [100, 200, 300].map((g) => ({ label: g + ' ★', pick: set('goal', g), style: chip(st.goal === g) })),
      goal: st.goal, servings: st.servings,
      lessServ: () => this.setState({ servings: Math.max(1, this.state.servings - 1) }),
      moreServ: () => this.setState({ servings: Math.min(12, this.state.servings + 1) }),
      veilleMenu: st.veilleMenu,
      sourceLabel: (SOURCES.filter((x) => x.id === st.source)[0] || SOURCES[0]).label,
      usual: usualList.map((l) => ({ label: l, add: () => { this.addItems([l]); this.chime('tick'); } })),
      shownCats: cats.filter((c) => c.items.length), noShownCats: !cats.some((c) => c.items.length),
      openLibrary: () => this.setState({ pickOpen: true, pickSlot: null, pickQ: '' }),
      changeMeal: () => this.setState({ pickOpen: true, pickSlot: this.state.slot, pickQ: '', recipe: null }),
      hasSlot: !!st.slot, editRecipe: () => this.openEditor(this.state.recipe), canEdit: !!(r && !r.none),
      pickOpen: st.pickOpen, closePick: () => this.setState({ pickOpen: false, pickSlot: null }),
      pickQ: st.pickQ, onPickQ: (e) => this.setState({ pickQ: e.target.value }), pickList, noPick: !pickList.length,
      pickTitle: st.pickSlot ? 'Choisir le repas' : 'Toutes les recettes', pickSub: allRecipes.length + ' recettes' + (st.pickSlot ? ' · touchez pour mettre au menu' : ''),
      pickNew: () => this.openEditor(null), openNewRecipe: () => this.openEditor(null),
      editOpen: !!er, eTitle: er ? (er.isNew ? 'Nouvelle recette' : 'Modifier la recette') : '',
      eT: er ? er.t : '', eTime: er ? er.time : '', eIng: er ? er.ing : '', eSteps: er ? er.steps : '', ePaste: er ? er.paste : '',
      onET: (e) => this.editSet({ t: e.target.value }), onETime: (e) => this.editSet({ time: e.target.value }),
      onEIng: (e) => this.editSet({ ing: e.target.value }), onESteps: (e) => this.editSet({ steps: e.target.value }), onEPaste: (e) => this.editSet({ paste: e.target.value }),
      ePasteOpen: !!(er && er.pasteOpen), togglePaste: () => this.editSet({ pasteOpen: !this.state.editR.pasteOpen }), applyPaste: () => this.applyPaste(),
      eServ: [2, 4, 6, 8].map((n) => ({ label: n + ' pers.', pick: () => this.editSet({ serv: n }), style: chip(!!er && er.serv === n) })),
      eVegTrack: track(!!(er && er.veg)), eVegPressed: er && er.veg ? 'true' : 'false', toggleEVeg: () => this.editSet({ veg: !this.state.editR.veg }),
      ePals: PALS.map((k) => { const p = this.foodPal(k); return { label: 'Couleur ' + k, pick: () => this.editSet({ pal: k }), style: 'width:40px;height:40px;border-radius:50%;padding:0;flex-shrink:0;background:' + p[0] + ';' + (er && er.pal === k ? 'border:3px solid ' + th.text + ';box-shadow:inset 0 0 0 3px ' + th.card : 'border:0') }; }),
      eImg: er && (st.dishUrls || {})[er.id] ? st.dishUrls[er.id] : '', eHasImg: !!(er && (st.dishUrls || {})[er.id]), eNoImg: !(er && (st.dishUrls || {})[er.id]),
      onDishPhoto: (e) => this.onDishPhoto(e),
      saveRecipe: () => this.saveRecipe(), deleteRecipe: () => this.deleteRecipe(), closeEditor: () => this.setState({ editR: null }),
      eCanDel: !!(er && !er.isNew), eDelLabel: er ? (er.del ? 'Confirmer ?' : (er.own ? 'Supprimer' : 'Rétablir l’original')) : '',
      eDelStyle: 'height:52px;padding:0 18px;border:0;border-radius:16px;font-weight:600;' + (er && er.del ? 'background:#B3261E;color:#FFFFFF' : 'background:' + th.soft + ';color:' + th.text),
      meChips: [{ id: '', name: 'Toute la famille' }].concat(st.members).map((m) => ({ name: m.name, pick: () => this.setMe(m.id), style: chip((st.me || '') === m.id) })),
      meName, hasMe: !!meName, meAsk: !!(window.__isPhone && !st.me && !st.meAsked && st.members.length), skipMe: () => this.setState({ meAsked: true }),
      shopOpen: st.shopOpen, openShop: () => this.setState({ shopOpen: true, shopFor: null }), closeShop: () => this.setState({ shopOpen: false, shopFor: null }),
      shopMembers, shopR, noRewards: !shopR.length,
      redeemedList: (st.redeemed || []).slice(0, 5).map((g) => ({ text: ((mem[g.who] || {}).name || '?') + ' : ' + g.label, cost: g.cost })), hasRedeemed: !!(st.redeemed || []).length,
      newReward: st.newReward, onNewReward: (e) => this.setState({ newReward: e.target.value }),
      rewardCosts: [20, 50, 100, 200].map((c) => ({ label: c + ' ★', pick: set('newRewardCost', c), style: chip(st.newRewardCost === c) })),
      addReward: () => { const l = (this.state.newReward || '').trim(); if (!l) return; this.setState({ rewards: (this.state.rewards || []).concat([{ id: 'w' + Date.now(), label: l, cost: this.state.newRewardCost }]), newReward: '' }); this.chime('tick'); },
      taskRows: st.tasks.filter((t) => mem[t.who]).map((t) => ({ label: t.label, pts: t.pts, who: mem[t.who].name, initial: mem[t.who].initial, tint: mem[t.who].tint, daysLabel: t.days && t.days.length ? t.days.map((d) => DL[d]).join(' ') : 'Tous les jours', remove: () => this.setState({ tasks: this.state.tasks.filter((x) => x.id !== t.id) }) })),
      taskDayChips: [{ label: 'Tous les jours', i: -1 }].concat(DL.map((l, i) => ({ label: l, i }))).map((d) => ({ label: d.label, style: chip(d.i < 0 ? !(st.newTaskDays || []).length : (st.newTaskDays || []).indexOf(d.i) >= 0) + (d.i < 0 ? '' : ';width:40px;padding:0'),
        pick: () => { if (d.i < 0) { this.setState({ newTaskDays: [] }); return; } const cur = (this.state.newTaskDays || []).slice(); const k = cur.indexOf(d.i); if (k >= 0) cur.splice(k, 1); else cur.push(d.i); this.setState({ newTaskDays: cur.sort() }); } })),
      aisleOpen: st.aisleOpen, openAisles: set('aisleOpen', true), closeAisles: set('aisleOpen', false), aisleRows,
      voiceAdd: () => this.voiceAdd(), listening2: st.listening2,
      micAddStyle: 'width:52px;height:52px;border:0;border-radius:16px;display:flex;align-items:center;justify-content:center;flex-shrink:0;' + (st.listening2 ? 'background:' + th.accent + ';color:#17262C' : 'background:' + th.card + ';color:' + th.text),
      exportBackup: () => this.exportBackup(), importBackup: (e) => this.importBackup(e),
      hasReminder: !!st.reminder, remTitle: st.reminder ? st.reminder.title : '', remText: st.reminder ? st.reminder.text : '',
      eUrl: er ? (er.url || '') : '', onEUrl: (e) => this.editSet({ url: e.target.value }), importUrl: () => this.importFromUrl(), importLabel: er && er.importing ? 'Import…' : 'Importer',
      calRows: (st.cals || []).map((c) => ({ label: ((mem[c.who] || mem.all).name) + ' · ' + c.url.replace(/^https:\/\//, '').slice(0, 46) + '…', remove: () => this.setState({ cals: this.state.cals.filter((x) => x.id !== c.id), extEvents: (this.state.extEvents || []).filter((x) => x.id.indexOf('g' + this.state.cals.indexOf(c) + '-') !== 0) }) })),
      calDraft: st.calDraft, onCalDraft: (e) => this.setState({ calDraft: e.target.value }), addCal: () => this.addCal(), refreshCalsNow: () => this.refreshCals(true),
      calWhoChips: st.members.concat([mem.all]).map((m) => ({ name: m.name, pick: set('calWho', m.id), style: chip((st.calWho || 'all') === m.id) })),
      calStatus: st.calStatus || ((st.cals || []).length ? '' : 'Aucun agenda relié'),
      togglePush: () => (this.state.pushOn ? this.disablePush() : this.enablePush()), pushBtn: st.pushOn ? 'Désactiver' : 'Activer sur cet appareil',
      pushStatus: st.pushOn ? 'Activées sur cet appareil' : 'Désactivées sur cet appareil',
      evtCanDel: !(selE && selE.ext), evtSelInfo: selE ? ((mem[selE.who] || mem.all).name + (selE.place ? ' · ' + selE.place : '') + (selE.ext ? ' · depuis Google Agenda' : '')) : '',
      dismissRem: () => { const rr = this.state.reminder; if (!rr) return; this.setState({ reminder: null, remindSeen: Object.assign({}, this.state.remindSeen, { [rr.key]: true }) }); },
    };
  }
}

const TEMPLATE = "\n<div style=\"width:1280px;height:800px;display:flex;background:{{th.soft}};font-family:Inter,sans-serif;color:{{th.text}};overflow:hidden;position:relative\">\n\n<nav aria-label=\"Navigation principale\" style=\"width:104px;background:{{th.primary}};display:flex;flex-direction:column;align-items:center;padding:20px 0;gap:4px\">\n  <div style=\"width:52px;height:52px;border-radius:17px;background:{{th.accent}};display:flex;align-items:center;justify-content:center;margin-bottom:12px\">\n    <svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#17262B\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-6h4v6\"/></svg>\n  </div>\n  <button onClick=\"{{goHome}}\" style=\"{{navHome}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"2\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"2\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"2\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"2\"/></svg>\n    <span>Accueil</span>\n  </button>\n  <button onClick=\"{{goAgenda}}\" style=\"{{navAgenda}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>\n    <span>Agenda</span>\n  </button>\n  <button onClick=\"{{goRepas}}\" style=\"{{navRepas}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 3v8a3 3 0 0 0 6 0V3\"/><path d=\"M7 3v18\"/><path d=\"M17 3c-2 2-3 5-3 8h4V21\"/></svg>\n    <span>Repas</span>\n  </button>\n  <button onClick=\"{{goCourses}}\" style=\"{{navCourses}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6\"/><circle cx=\"10\" cy=\"20\" r=\"1.4\"/><circle cx=\"17\" cy=\"20\" r=\"1.4\"/></svg>\n    <span>Courses</span>\n  </button>\n  <button onClick=\"{{goFrigo}}\" style=\"{{navFrigo}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2.5\"/><path d=\"M6 10h12M9.5 5.5v2M9.5 13v3\"/></svg>\n    <span>Frigo</span>\n  </button>\n  <button onClick=\"{{goFamille}}\" style=\"{{navFamille}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z\"/></svg>\n    <span>Famille</span>\n  </button>\n  <button onClick=\"{{goMaison}}\" style=\"{{navMaison}}\">\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.1-.5-.5-2.1z\"/></svg>\n    <span>Maison</span>\n  </button>\n  <div style=\"margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:4px\">\n    <button onClick=\"{{goVeille}}\" style=\"{{navVeille}}\">\n      <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M3 16l5-5 4 4 3-3 6 6\"/><circle cx=\"16\" cy=\"9\" r=\"1.5\"/></svg>\n      <span>Veille</span>\n    </button>\n    <button onClick=\"{{goSettings}}\" style=\"{{navSettings}}\">\n      <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h10M20 6h0M4 12h4M14 12h6M4 18h12\"/><circle cx=\"17\" cy=\"6\" r=\"2.2\"/><circle cx=\"11\" cy=\"12\" r=\"2.2\"/><circle cx=\"19\" cy=\"18\" r=\"2.2\"/></svg>\n      <span>Réglages</span>\n    </button>\n  </div>\n</nav>\n\n<main style=\"flex:1;padding:28px 32px;display:flex;flex-direction:column;gap:20px;min-width:0\">\n\n<sc-if value=\"{{isHome}}\" hint-placeholder-val=\"{{true}}\">\n  <div style=\"display:flex;justify-content:space-between;align-items:flex-end\">\n    <div>\n      <div style=\"font-size:15px;color:{{th.muted}};font-weight:500;text-transform:capitalize\">{{dateLabel}}</div>\n      <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">{{greeting}}, la famille</h1>\n    </div>\n    <div style=\"display:flex;align-items:center;gap:20px\">\n      <sc-if value=\"{{hasWeather}}\" hint-placeholder-val=\"{{false}}\">\n      <div style=\"background:{{th.card}};border-radius:18px;padding:10px 16px;display:flex;gap:10px;align-items:center\">\n        <sc-if value=\"{{wSun}}\" hint-placeholder-val=\"{{true}}\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#E08A1E\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg></sc-if>\n        <sc-if value=\"{{wCloud}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#6E8790\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z\"/></svg></sc-if>\n        <sc-if value=\"{{wRain}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#3F7FB8\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 15z\"/><path d=\"M9 18l-1 3M13 18l-1 3M17 18l-1 3\"/></svg></sc-if>\n        <div><div style=\"font-weight:600\">{{wTemp}}</div><div style=\"font-size:12px;color:{{th.muted}}\">{{wLabel}}</div></div>\n      </div>\n      </sc-if>\n      <div style=\"font-family:Outfit,sans-serif;font-size:60px;font-weight:600;letter-spacing:-1px;line-height:1\">{{clock}}</div>\n    </div>\n  </div>\n\n  <div style=\"flex:1;display:grid;grid-template-columns:1.15fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:20px;min-height:0\">\n\n    <section style=\"grid-row:span 2;background:{{tonight.bg}};color:#17262C;border-radius:28px;padding:28px;display:flex;flex-direction:column;min-height:0\">\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#4A3B2A\">CE SOIR AU MENU</div>\n      <h2 style=\"font-family:Outfit,sans-serif;font-size:34px;margin:6px 0 4px;font-weight:600\">{{tonight.t}}</h2>\n      <div style=\"font-size:14px;color:#4A3B2A\">{{tonight.time}} · {{servings}} personnes</div>\n      <div style=\"flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:12px 0\">\n        <sc-if value=\"{{tonight.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{tonight.img}}\" alt=\"Photo du plat\" style=\"width:290px;height:290px;max-height:100%;border-radius:50%;object-fit:cover;border:8px solid #fff\"></sc-if><sc-if value=\"{{tonight.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" style=\"width:290px;height:290px;max-height:100%\" role=\"img\" aria-label=\"Illustration du plat\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><circle cx=\"60\" cy=\"60\" r=\"45\" fill=\"none\" stroke=\"#E7ECEA\" stroke-width=\"2\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{tonight.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{tonight.c2}}\"/><circle cx=\"71\" cy=\"67\" r=\"6\" fill=\"{{tonight.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{tonight.c3}}\"/><circle cx=\"52\" cy=\"72\" r=\"3\" fill=\"{{tonight.c3}}\"/><path d=\"M41 74 q19 10 38 0\" stroke=\"{{tonight.c3}}\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></svg></sc-if>\n      </div>\n      <div style=\"display:flex;gap:12px\">\n        <button onClick=\"{{openTonight}}\" style=\"flex:1;height:56px;border:0;border-radius:18px;background:{{th.primary}};color:#fff;font-weight:600;font-size:16px\">Voir la recette</button>\n        <button onClick=\"{{goRepas}}\" style=\"height:56px;padding:0 22px;border:0;border-radius:18px;background:{{th.card}};color:{{th.text}};font-weight:600\">Menus</button>\n      </div>\n    </section>\n\n    <section style=\"background:{{th.card}};border-radius:28px;padding:22px 24px;display:flex;flex-direction:column;gap:12px;min-height:0\">\n      <div style=\"display:flex;justify-content:space-between;align-items:baseline\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Aujourd'hui</h2>\n        <span style=\"font-size:13px;color:{{th.muted}}\">{{todayCount}} événements</span>\n      </div>\n      <sc-for list=\"{{events}}\" as=\"e\" hint-placeholder-count=\"4\">\n        <div style=\"display:flex;align-items:center;gap:12px\">\n          <div style=\"width:48px;font-weight:600;font-size:14px\">{{e.time}}</div>\n          <div style=\"width:34px;height:34px;border-radius:50%;background:{{e.tint}};color:#17262C;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{e.initial}}</div>\n          <div style=\"min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{e.title}}</div><div style=\"font-size:12px;color:{{th.muted}}\">{{e.sub}}</div></div>\n        </div>\n      </sc-for>\n    </section>\n\n    <section style=\"grid-row:span 2;background:{{th.primary}};color:#fff;border-radius:28px;padding:22px 24px;display:flex;flex-direction:column;gap:12px;min-height:0\">\n      <sc-if value=\"{{defisOn}}\" hint-placeholder-val=\"{{true}}\">\n      <div style=\"display:flex;justify-content:space-between;align-items:baseline\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">Défis de la semaine</h2>\n        <button onClick=\"{{openShop}}\" style=\"height:40px;padding:0 10px;flex-shrink:0;border:0;border-radius:14px;background:rgba(255,255,255,0.12);color:#fff;font-weight:600;font-size:13px\">Boutique</button>\n      </div>\n      <sc-for list=\"{{board}}\" as=\"m\" hint-placeholder-count=\"4\">\n        <div style=\"display:flex;align-items:center;gap:10px\">\n          <div style=\"width:84px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:4px\">{{m.name}}<sc-if value=\"{{m.hasStreak}}\" hint-placeholder-val=\"{{false}}\"><span style=\"color:#F7A35C;font-size:11px;display:flex;align-items:center;gap:1px\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z\"/></svg>{{m.streak}}</span></sc-if></div>\n          <div style=\"flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,0.1)\"><div style=\"{{m.bar}}\"></div></div>\n          <div style=\"width:44px;text-align:right;font-weight:700;font-size:14px\">{{m.pts}}</div>\n        </div>\n      </sc-for>\n      <div style=\"height:1px;background:rgba(255,255,255,0.12);margin:4px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#B9C6C9\">À FAIRE AUJOURD'HUI</div>\n      <sc-for list=\"{{tasks}}\" as=\"t\" hint-placeholder-count=\"5\">\n        <button onClick=\"{{t.toggle}}\" style=\"display:flex;align-items:center;gap:12px;width:100%;min-height:48px;border:0;border-radius:16px;background:rgba(255,255,255,0.06);color:#fff;padding:8px 12px;text-align:left\">\n          <span style=\"{{t.box}}\"><sc-if value=\"{{t.done}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#17262B\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if></span>\n          <span style=\"flex:1;min-width:0\"><span style=\"{{t.textStyle}}\">{{t.label}}</span><span style=\"display:block;font-size:12px;color:#B9C6C9\">{{t.who}}</span></span>\n          <span style=\"font-weight:700;color:{{th.accent}};font-size:14px\">+{{t.pts}} ★</span>\n        </button>\n      </sc-for>\n      <div style=\"margin-top:auto;background:{{th.accent}};color:#17262C;border-radius:16px;padding:12px 14px;font-size:13px;font-weight:600\">Récompense à {{goal}} ★ : soirée ciné-pizza au choix du gagnant</div>\n      </sc-if>\n      <sc-if value=\"{{defisOff}}\" hint-placeholder-val=\"{{false}}\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Défis désactivés</h2>\n        <p style=\"margin:0;color:#B9C6C9;font-size:15px;line-height:1.5\">Réactivez les défis et les points dans les Réglages pour motiver toute la famille.</p>\n        <button onClick=\"{{goSettings}}\" style=\"margin-top:auto;height:52px;border:0;border-radius:16px;background:{{th.accent}};color:#17262C;font-weight:600\">Ouvrir les Réglages</button>\n      </sc-if>\n    </section>\n\n    <section style=\"background:{{th.card}};border-radius:28px;padding:22px 24px;display:flex;flex-direction:column;gap:10px;min-height:0\">\n      <div style=\"display:flex;justify-content:space-between;align-items:baseline\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Courses</h2>\n        <span style=\"font-size:13px;color:{{th.muted}}\">{{remaining}} à acheter</span>\n      </div>\n      <sc-for list=\"{{miniList}}\" as=\"it\" hint-placeholder-count=\"4\">\n        <button onClick=\"{{it.toggle}}\" style=\"display:flex;align-items:center;gap:10px;border:0;background:transparent;padding:4px 0;text-align:left;color:{{th.text}};font-size:15px\">\n          <span style=\"width:22px;height:22px;border-radius:7px;border:2px solid #C5D0CD;flex-shrink:0\"></span>{{it.label}}\n        </button>\n      </sc-for>\n      <button onClick=\"{{goCourses}}\" style=\"margin-top:auto;height:48px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Ouvrir la liste</button>\n    </section>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isRepas}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"display:flex;justify-content:space-between;align-items:flex-end\">\n    <div>\n      <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">{{weekLabel}} · le cadenas garde un repas</div>\n      <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Menus de la semaine</h1>\n    </div>\n    <div style=\"display:flex;gap:12px\">\n      <button onClick=\"{{openLibrary}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600\">Recettes</button>\n      <button onClick=\"{{openGen}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.accent}};color:#17262C;font-weight:700;display:flex;align-items:center;gap:8px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z\"/><path d=\"M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z\"/></svg>Menus automatiques</button>\n      <button onClick=\"{{weekCourses}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Courses de la semaine</button>\n    </div>\n  </div>\n  <div style=\"flex:1;display:flex;gap:12px;min-height:0\">\n    <div style=\"width:60px;display:flex;flex-direction:column;gap:12px\">\n      <div style=\"height:64px\"></div>\n      <div style=\"flex:1;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};writing-mode:vertical-rl;transform:rotate(180deg)\">MIDI</div>\n      <div style=\"flex:1;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};writing-mode:vertical-rl;transform:rotate(180deg)\">SOIR</div>\n    </div>\n    <sc-for list=\"{{days}}\" as=\"d\" hint-placeholder-count=\"7\">\n      <div style=\"flex:1;min-width:0;display:flex;flex-direction:column;gap:12px\">\n        <div style=\"{{d.headStyle}}\"><div style=\"font-size:13px;font-weight:600\">{{d.d}}</div><div style=\"font-family:Outfit,sans-serif;font-size:24px;font-weight:600;line-height:1.1\">{{d.n}}</div></div>\n        <div class=\"{{d.cls}}\" style=\"flex:1;position:relative;display:flex;min-height:0\">\n          <button onClick=\"{{d.openMidi}}\" aria-label=\"Recette : {{d.midi.t}}\" style=\"flex:1;border:0;border-radius:22px;background:{{d.midi.bg}};padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#17262C\">\n            <sc-if value=\"{{d.midi.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{d.midi.img}}\" alt=\"\" style=\"width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid #fff\"></sc-if><sc-if value=\"{{d.midi.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"84\" height=\"84\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{d.midi.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{d.midi.c2}}\"/><circle cx=\"70\" cy=\"67\" r=\"6\" fill=\"{{d.midi.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{d.midi.c3}}\"/></svg></sc-if>\n            <span style=\"font-weight:600;font-size:14px;line-height:1.25\">{{d.midi.t}}</span>\n            <span style=\"font-size:12px;color:#4A3B2A\">{{d.midi.time}}</span>\n          </button>\n          <button onClick=\"{{d.lockMidi}}\" aria-label=\"{{d.lockMidiLabel}}\" aria-pressed=\"{{d.lmPressed}}\" style=\"{{d.lockMidiStyle}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/></svg></button>\n        </div>\n        <div class=\"{{d.cls}}\" style=\"flex:1;position:relative;display:flex;min-height:0\">\n          <button onClick=\"{{d.openSoir}}\" aria-label=\"Recette : {{d.soir.t}}\" style=\"flex:1;border:0;border-radius:22px;background:{{d.soir.bg}};padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#17262C\">\n            <sc-if value=\"{{d.soir.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{d.soir.img}}\" alt=\"\" style=\"width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid #fff\"></sc-if><sc-if value=\"{{d.soir.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"84\" height=\"84\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{d.soir.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{d.soir.c2}}\"/><circle cx=\"70\" cy=\"67\" r=\"6\" fill=\"{{d.soir.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{d.soir.c3}}\"/></svg></sc-if>\n            <span style=\"font-weight:600;font-size:14px;line-height:1.25\">{{d.soir.t}}</span>\n            <span style=\"font-size:12px;color:#4A3B2A\">{{d.soir.time}}</span>\n          </button>\n          <button onClick=\"{{d.lockSoir}}\" aria-label=\"{{d.lockSoirLabel}}\" aria-pressed=\"{{d.lsPressed}}\" style=\"{{d.lockSoirStyle}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/></svg></button>\n        </div>\n      </div>\n    </sc-for>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isCourses}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"display:flex;justify-content:space-between;align-items:flex-end\">\n    <div>\n      <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">{{remaining}} à acheter · {{inCart}} dans le panier</div>\n      <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Liste de courses</h1>\n    </div>\n    <div style=\"display:flex;gap:10px;align-items:center\">\n      <button onClick=\"{{openAisles}}\" style=\"height:52px;padding:0 16px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600\">Rayons</button>\n      <sc-if value=\"{{hasOpen}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{shareList}}\" aria-label=\"Partager la liste\" style=\"height:52px;padding:0 16px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600;display:flex;align-items:center;gap:8px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"M8.6 13.5l6.8 4M15.4 6.5l-6.8 4\"/></svg>Partager</button></sc-if>\n      <sc-if value=\"{{hasCart}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{clearCart}}\" style=\"height:52px;padding:0 16px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-weight:600\">Vider le panier ({{inCart}})</button></sc-if>\n      <label for=\"add-item\" style=\"position:absolute;left:-9999px\">Ajouter un article</label>\n      <input id=\"add-item\" value=\"{{draft}}\" onChange=\"{{onDraft}}\" onKeyDown=\"{{onKey}}\" placeholder=\"Ajouter un article…\" style=\"width:210px;height:52px;border:0;border-radius:16px;background:{{th.card}};padding:0 18px;font-size:15px;color:{{th.text}}\">\n      <button onClick=\"{{voiceAdd}}\" aria-label=\"Dicter des articles\" aria-pressed=\"{{listening2}}\" style=\"{{micAddStyle}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/></svg></button>\n      <button onClick=\"{{addDraft}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Ajouter</button>\n    </div>\n  </div>\n  <div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap\">\n    <span style=\"font-size:13px;color:{{th.muted}};font-weight:600;margin-right:4px\">Habituels :</span>\n    <sc-for list=\"{{usual}}\" as=\"u\" hint-placeholder-count=\"4\">\n      <button onClick=\"{{u.add}}\" style=\"height:40px;padding:0 16px;border:0;border-radius:20px;background:{{th.card}};color:{{th.text}};font-weight:500;font-size:14px\">+ {{u.label}}</button>\n    </sc-for>\n  </div>\n  <div style=\"flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;min-height:0;overflow:auto;align-content:start;align-items:start\">\n    <sc-if value=\"{{noShownCats}}\" hint-placeholder-val=\"{{false}}\"><div style=\"grid-column:1/-1;background:{{th.card}};border-radius:24px;padding:40px;text-align:center;font-size:17px;color:{{th.muted}}\">La liste est vide. Ajoutez un article ou dictez-le avec le micro.</div></sc-if>\n    <sc-for list=\"{{shownCats}}\" as=\"c\" hint-placeholder-count=\"4\">\n      <section style=\"background:{{th.card}};border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:6px\">\n        <div style=\"display:flex;align-items:center;gap:10px;margin-bottom:6px\">\n          <span style=\"width:36px;height:36px;border-radius:12px;background:{{c.tint}};display:flex;align-items:center;justify-content:center\"><span style=\"width:12px;height:12px;border-radius:50%;background:{{c.color}}\"></span></span>\n          <h2 style=\"font-family:Outfit,sans-serif;font-size:18px;margin:0;font-weight:600;flex:1\">{{c.name}}</h2>\n          <span style=\"font-size:13px;color:{{th.muted}};font-weight:600\">{{c.left}}</span>\n        </div>\n        <sc-for list=\"{{c.items}}\" as=\"it\" hint-placeholder-count=\"5\">\n          <button onClick=\"{{it.toggle}}\" style=\"display:flex;align-items:center;gap:10px;min-height:46px;border:0;border-radius:14px;background:transparent;padding:6px 8px;text-align:left;color:{{th.text}}\">\n            <span style=\"{{it.box}}\"><sc-if value=\"{{it.done}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if></span>\n            <span style=\"flex:1;min-width:0\"><span style=\"{{it.textStyle}}\">{{it.label}}</span><sc-if value=\"{{it.tag}}\" hint-placeholder-val=\"{{false}}\"><span style=\"display:block;font-size:11px;color:{{th.muted}}\">pour : {{it.tag}}</span></sc-if></span>\n            <span style=\"font-size:13px;color:{{th.muted}}\">{{it.qty}}</span>\n          </button>\n        </sc-for>\n      </section>\n    </sc-for>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isFrigo}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"display:flex;justify-content:space-between;align-items:flex-end;gap:16px\">\n    <div>\n      <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">{{urgentCount}} à consommer vite · {{savedLabel}}</div>\n      <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Frigo & anti-gaspi</h1>\n    </div>\n    <div style=\"display:flex;gap:8px;align-items:center\">\n      <label for=\"food-name\" style=\"position:absolute;left:-9999px\">Ajouter un produit</label>\n      <input id=\"food-name\" value=\"{{fridgeDraft}}\" onChange=\"{{onFridgeDraft}}\" onKeyDown=\"{{onFridgeKey}}\" placeholder=\"Ajouter un produit…\" style=\"width:200px;height:48px;border:0;border-radius:16px;background:{{th.card}};padding:0 16px;font-size:15px;color:{{th.text}}\">\n      <sc-for list=\"{{zoneChips}}\" as=\"z\" hint-placeholder-count=\"3\"><button onClick=\"{{z.pick}}\" style=\"{{z.style}}\">{{z.name}}</button></sc-for>\n      <button onClick=\"{{addFood}}\" style=\"height:48px;padding:0 18px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Ajouter</button>\n    </div>\n  </div>\n  <div style=\"flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.3fr);gap:16px;min-height:0\">\n    <sc-for list=\"{{zones}}\" as=\"z\" hint-placeholder-count=\"3\">\n      <section style=\"background:{{th.card}};border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:4px;min-height:0;overflow:auto\">\n        <div style=\"display:flex;align-items:center;gap:10px;margin-bottom:6px\">\n          <span style=\"width:36px;height:36px;border-radius:12px;background:{{z.tint}};display:flex;align-items:center;justify-content:center\"><span style=\"width:12px;height:12px;border-radius:50%;background:{{z.color}}\"></span></span>\n          <h2 style=\"font-family:Outfit,sans-serif;font-size:18px;margin:0;font-weight:600;flex:1\">{{z.name}}</h2>\n          <span style=\"font-size:13px;color:{{th.muted}};font-weight:600\">{{z.count}}</span>\n        </div>\n        <sc-for list=\"{{z.items}}\" as=\"f\" hint-placeholder-count=\"4\">\n          <div class=\"popA\" style=\"display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid {{th.soft}}\">\n            <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{f.name}}</div><span style=\"{{f.badgeStyle}}\">{{f.badge}}</span></div>\n            <button onClick=\"{{f.use}}\" aria-label=\"{{f.useLabel}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></button>\n          </div>\n        </sc-for>\n        <sc-if value=\"{{z.empty}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:14px;color:{{th.muted}};padding:16px 0;text-align:center\">Vide pour l'instant</div></sc-if>\n      </section>\n    </sc-for>\n    <section style=\"background:{{th.primary}};color:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto\">\n      <div>\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">Idées anti-gaspi</h2>\n        <div style=\"font-size:13px;color:#D5DEDF;margin-top:2px\">Des recettes avec ce qui se périme en premier</div>\n      </div>\n      <sc-for list=\"{{ideas}}\" as=\"m\" hint-placeholder-count=\"3\">\n        <div class=\"popA\" style=\"background:rgba(255,255,255,0.09);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:10px\">\n          <div style=\"display:flex;gap:12px;align-items:center\">\n            <span style=\"width:64px;height:64px;border-radius:16px;background:{{m.bg}};display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg viewBox=\"0 0 120 120\" width=\"54\" height=\"54\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{m.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{m.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{m.c3}}\"/></svg></span>\n            <div style=\"min-width:0\"><div style=\"font-weight:700;font-size:16px\">{{m.t}}</div><div style=\"font-size:12px;color:#D5DEDF\">{{m.time}}</div><div style=\"font-size:13px;color:{{th.accent}};font-weight:600;margin-top:2px\">{{m.hitsLabel}}</div></div>\n          </div>\n          <div style=\"display:flex;gap:8px\">\n            <button onClick=\"{{m.tonightBtn}}\" style=\"flex:1;height:44px;border:0;border-radius:14px;background:{{th.accent}};color:#17262C;font-weight:700\">Au menu ce soir</button>\n            <button onClick=\"{{m.open}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:rgba(255,255,255,0.14);color:#fff;font-weight:600\">Recette</button>\n          </div>\n        </div>\n      </sc-for>\n      <sc-if value=\"{{noIdeas}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:15px;color:#D5DEDF;line-height:1.5\">Rien ne presse : zéro gaspillage en vue. Bravo !</div></sc-if>\n    </section>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isFamille}}\" hint-placeholder-val=\"{{false}}\">\n  <div>\n    <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">Mots doux, rappels et nouvelles de chacun</div>\n    <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Tableau de la famille</h1>\n  </div>\n  <div style=\"flex:1;display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px;min-height:0\">\n    <div style=\"display:flex;flex-direction:column;gap:14px;min-height:0\">\n      <div style=\"background:{{th.card}};border-radius:22px;padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap\">\n        <label for=\"note-text\" style=\"position:absolute;left:-9999px\">Nouveau mot</label>\n        <input id=\"note-text\" value=\"{{noteDraft}}\" onChange=\"{{onNoteDraft}}\" onKeyDown=\"{{onNoteKey}}\" placeholder=\"Écrire un mot doux, un rappel…\" style=\"flex:1;min-width:220px;height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 16px;font-size:15px;color:{{th.text}}\">\n        <div style=\"display:flex;gap:6px;flex-wrap:wrap\"><sc-for list=\"{{noteWho}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n        <button onClick=\"{{addNote}}\" style=\"height:48px;padding:0 18px;border:0;border-radius:14px;background:{{th.accent}};color:#17262C;font-weight:700\">Épingler</button>\n      </div>\n      <div style=\"flex:1;overflow:auto;min-height:0;padding:10px 8px\">\n        <div style=\"display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px\">\n          <sc-for list=\"{{notes}}\" as=\"n\" hint-placeholder-count=\"5\">\n            <div class=\"popA\" style=\"{{n.style}}\">\n              <p style=\"margin:0;font-family:Outfit,sans-serif;font-size:20px;line-height:1.3;font-weight:500;flex:1\">{{n.text}}</p>\n              <div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px\">\n                <span style=\"display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600\"><span style=\"width:28px;height:28px;border-radius:50%;background:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700\">{{n.initial}}</span>{{n.who}}</span>\n                <button onClick=\"{{n.like}}\" aria-label=\"{{n.likeLabel}}\" style=\"height:40px;padding:0 12px;border:0;border-radius:20px;background:rgba(255,255,255,0.75);color:#B3261E;font-weight:700;display:flex;align-items:center;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 21s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 10c0 6.1-8 11-8 11z\"/></svg>{{n.likes}}</button>\n              </div>\n            </div>\n          </sc-for>\n        </div>\n      </div>\n    </div>\n    <div style=\"display:flex;flex-direction:column;gap:16px;min-height:0\">\n      <section style=\"background:{{th.card}};border-radius:24px;padding:18px 20px;display:flex;flex-direction:column;gap:6px\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0 0 4px;font-weight:600\">Qui est où ?</h2>\n        <sc-for list=\"{{whoStatus}}\" as=\"w\" hint-placeholder-count=\"4\">\n          <div style=\"display:flex;align-items:center;gap:10px;min-height:44px\">\n            <span style=\"width:34px;height:34px;border-radius:50%;background:{{w.tint}};color:#17262C;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{w.initial}}</span>\n            <span style=\"flex:1;font-weight:600;font-size:15px\">{{w.name}}</span>\n            <button onClick=\"{{w.cycle}}\" aria-label=\"Changer le statut de {{w.name}} : {{w.label}}\" style=\"height:40px;padding:0 12px;border:0;border-radius:20px;background:{{th.soft}};color:{{th.text}};font-weight:600;font-size:13px;display:flex;align-items:center;gap:8px\"><span style=\"width:10px;height:10px;border-radius:50%;background:{{w.dot}}\"></span>{{w.label}}</button>\n          </div>\n        </sc-for>\n      </section>\n      <section style=\"background:{{th.card}};border-radius:24px;padding:12px;display:flex;flex-direction:column;gap:10px\">\n        <sc-if value=\"{{hasPhotos}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{dayPhoto}}\" alt=\"Photo du jour\" style=\"width:100%;height:116px;border-radius:16px;display:block;object-fit:cover\"></sc-if>\n        <sc-if value=\"{{noPhotos}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 1280 800\" preserveAspectRatio=\"xMidYMid slice\" style=\"width:100%;height:116px;border-radius:16px;display:block\" role=\"img\" aria-label=\"Photo du jour (illustration)\"><rect width=\"1280\" height=\"800\" fill=\"{{photo.sky}}\"/><circle cx=\"930\" cy=\"250\" r=\"110\" fill=\"{{photo.sun}}\"/><polygon points=\"0,520 180,360 340,470 520,300 720,480 900,340 1100,470 1280,380 1280,800 0,800\" fill=\"{{photo.m1}}\"/><polygon points=\"0,610 220,480 420,580 640,450 860,590 1060,500 1280,580 1280,800 0,800\" fill=\"{{photo.m2}}\"/><polygon points=\"0,690 300,600 620,670 940,610 1280,680 1280,800 0,800\" fill=\"{{photo.m3}}\"/></svg></sc-if>\n        <div style=\"display:flex;align-items:center;justify-content:space-between;padding:0 6px 2px\">\n          <div><div style=\"font-weight:700;font-size:15px\">Photo du jour</div><div style=\"font-size:12px;color:{{th.muted}}\">{{photo.caption}}</div></div>\n          <button onClick=\"{{nextPhoto}}\" style=\"height:40px;padding:0 14px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600;font-size:13px\">Une autre</button>\n        </div>\n      </section>\n      <section style=\"background:{{th.card}};border-radius:24px;padding:18px 20px;display:flex;flex-direction:column;gap:8px\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">À venir</h2>\n        <div style=\"display:flex;justify-content:space-between;font-size:15px\"><span style=\"font-weight:600\">Anniversaire de Mamie</span><span style=\"color:{{th.muted}}\">3 déc.</span></div>\n        <div style=\"display:flex;justify-content:space-between;font-size:15px\"><span style=\"font-weight:600\">Repas de Noël</span><span style=\"color:{{th.muted}}\">25 déc.</span></div>\n      </section>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isMaison}}\" hint-placeholder-val=\"{{false}}\">\n  <div>\n    <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">Poubelles, entretien et notre compagnon à quatre pattes</div>\n    <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Maison & animaux</h1>\n  </div>\n  <div style=\"flex:1;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:20px;min-height:0\">\n    <div style=\"display:flex;flex-direction:column;gap:16px;min-height:0\">\n      <section style=\"background:{{th.card}};border-radius:24px;padding:18px 22px;display:flex;flex-direction:column;gap:6px\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0 0 4px;font-weight:600\">Poubelles</h2>\n        <sc-for list=\"{{bins}}\" as=\"b\" hint-placeholder-count=\"3\">\n          <div style=\"display:flex;align-items:center;gap:12px;min-height:50px\">\n            <span style=\"width:36px;height:36px;border-radius:11px;background:{{b.color}};display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/></svg></span>\n            <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{b.name}}</div><div style=\"{{b.whenStyle}}\">{{b.when}}</div></div>\n            <sc-if value=\"{{b.out}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{b.toggle}}\" style=\"{{b.btnStyle}}\">{{b.btnLabel}}</button></sc-if>\n          </div>\n        </sc-for>\n      </section>\n      <section style=\"flex:1;background:{{th.card}};border-radius:24px;padding:18px 22px;display:flex;flex-direction:column;gap:4px;min-height:0;overflow:auto\">\n        <div style=\"display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px\">\n          <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">Entretien de la maison</h2>\n          <span style=\"font-size:13px;color:{{th.muted}}\">Rappels automatiques</span>\n        </div>\n        <sc-for list=\"{{maint}}\" as=\"e\" hint-placeholder-count=\"6\">\n          <div style=\"display:flex;align-items:center;gap:12px;padding:6px 0\">\n            <div style=\"flex:1;min-width:0\">\n              <div style=\"display:flex;justify-content:space-between;gap:8px\"><span style=\"font-weight:600;font-size:15px\">{{e.label}}</span><span style=\"{{e.infoStyle}}\">{{e.info}}</span></div>\n              <div style=\"height:6px;border-radius:6px;background:{{th.soft}};margin-top:6px;overflow:hidden\"><div style=\"{{e.bar}}\"></div></div>\n            </div>\n            <button onClick=\"{{e.doit}}\" aria-label=\"{{e.doLabel}}\" style=\"height:40px;padding:0 14px;border:0;border-radius:12px;background:{{th.soft}};color:{{th.text}};font-weight:600;font-size:13px\">Fait</button>\n          </div>\n        </sc-for>\n      </section>\n    </div>\n    <section style=\"background:{{th.card}};border-radius:24px;padding:20px 22px;display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto\">\n      <div style=\"display:flex;align-items:center;gap:14px\">\n        <span style=\"width:60px;height:60px;border-radius:20px;background:#DCE7FB;display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"32\" height=\"32\" viewBox=\"0 0 24 24\" fill=\"#3F6E7F\" aria-hidden=\"true\"><ellipse cx=\"7\" cy=\"8\" rx=\"2\" ry=\"2.6\"/><ellipse cx=\"12\" cy=\"6\" rx=\"2\" ry=\"2.6\"/><ellipse cx=\"17\" cy=\"8\" rx=\"2\" ry=\"2.6\"/><ellipse cx=\"4.5\" cy=\"13\" rx=\"1.8\" ry=\"2.3\"/><ellipse cx=\"19.5\" cy=\"13\" rx=\"1.8\" ry=\"2.3\"/><path d=\"M12 11c3 0 6 4.5 6 7 0 2-1.8 2.6-3 2.2-1.2-.4-2-.7-3-.7s-1.8.3-3 .7C7.8 20.6 6 20 6 18c0-2.5 3-7 6-7z\"/></svg></span>\n        <div><h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Notre husky</h2><div style=\"font-size:13px;color:{{th.muted}}\">{{walkCount}}/3 promenades aujourd'hui</div></div>\n      </div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">PROMENADES</div>\n      <div style=\"display:flex;gap:8px\"><sc-for list=\"{{walks}}\" as=\"w\" hint-placeholder-count=\"3\"><button onClick=\"{{w.toggle}}\" aria-pressed=\"{{w.pressed}}\" style=\"{{w.style}}\"><sc-if value=\"{{w.on}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if>{{w.label}}</button></sc-for></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">GAMELLE</div>\n      <div style=\"display:flex;gap:8px\"><sc-for list=\"{{bowls}}\" as=\"w\" hint-placeholder-count=\"2\"><button onClick=\"{{w.toggle}}\" aria-pressed=\"{{w.pressed}}\" style=\"{{w.style}}\"><sc-if value=\"{{w.on}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if>{{w.label}}</button></sc-for></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">SANTÉ & SOINS</div>\n      <div style=\"display:flex;justify-content:space-between;align-items:center;font-size:15px\"><span style=\"font-weight:600\">Vermifuge</span><span style=\"background:#FCE3BF;color:#7A4A00;border-radius:8px;padding:3px 10px;font-size:13px;font-weight:700\">Dans 5 jours</span></div>\n      <div style=\"display:flex;justify-content:space-between;align-items:center;font-size:15px\"><span style=\"font-weight:600\">Anti-puces</span><span style=\"color:{{th.muted}}\">Dans 12 jours</span></div>\n      <div style=\"display:flex;justify-content:space-between;align-items:center;font-size:15px\"><span style=\"font-weight:600\">Brossage (période de mue)</span><span style=\"color:{{th.muted}}\">Tous les 2 jours</span></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};margin-top:4px\">CROQUETTES</div>\n      <div style=\"display:flex;align-items:center;gap:12px\">\n        <div style=\"flex:1\"><div style=\"font-weight:600;font-size:15px\">Encore environ {{kibble}} jours</div><div style=\"height:8px;border-radius:8px;background:{{th.soft}};margin-top:6px;overflow:hidden\"><div style=\"{{kibbleBar}}\"></div></div></div>\n        <button onClick=\"{{addKibble}}\" style=\"height:44px;padding:0 14px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600;font-size:13px\">Ajouter aux courses</button>\n        <button onClick=\"{{newBag}}\" style=\"height:44px;padding:0 14px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600;font-size:13px\">Nouveau sac</button>\n      </div>\n    </section>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isAgenda}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"display:flex;justify-content:space-between;align-items:flex-end\">\n    <div>\n      <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">{{agRel}}</div>\n      <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Agenda de la famille</h1>\n    </div>\n    <div style=\"display:flex;gap:8px;align-items:center\">\n      <button onClick=\"{{agPrev}}\" aria-label=\"Semaine précédente\" style=\"width:52px;height:52px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-size:24px;font-weight:700\">‹</button>\n      <div style=\"min-width:230px;text-align:center;font-weight:600;font-size:16px\">{{agLabel}}</div>\n      <button onClick=\"{{agNext}}\" aria-label=\"Semaine suivante\" style=\"width:52px;height:52px;border:0;border-radius:16px;background:{{th.card}};color:{{th.text}};font-size:24px;font-weight:700\">›</button>\n      <sc-if value=\"{{agNotNow}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{agToday}}\" style=\"height:52px;padding:0 16px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Aujourd'hui</button></sc-if>\n      <label aria-label=\"Choisir une date\" style=\"position:relative;width:52px;height:52px;border-radius:16px;background:{{th.card}};display:flex;align-items:center;justify-content:center;overflow:hidden\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"17\" rx=\"3\"/><path d=\"M3 9.5h18M8 2.5v4M16 2.5v4\"/></svg><input type=\"date\" value=\"{{agDate}}\" onChange=\"{{onAgDate}}\" style=\"position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;border:0\"></label>\n      <button onClick=\"{{openAddEvt}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">+ Événement</button>\n    </div>\n  </div>\n  <div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">\n    <span style=\"font-size:13px;color:{{th.muted}};font-weight:600;margin-right:4px\">Afficher :</span>\n    <sc-for list=\"{{filters}}\" as=\"f\" hint-placeholder-count=\"5\">\n      <button onClick=\"{{f.toggle}}\" aria-pressed=\"{{f.pressed}}\" style=\"{{f.style}}\">\n        <span style=\"width:32px;height:32px;border-radius:50%;background:#FFFFFF;color:#17262C;border:2px solid {{f.color}};font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center\">{{f.initial}}</span>{{f.name}}\n      </button>\n    </sc-for>\n  </div>\n  <div ontouchstart=\"{{agTs}}\" ontouchmove=\"{{agTm}}\" ontouchend=\"{{agTe}}\" style=\"touch-action:pan-y;flex:1;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px;min-height:0\">\n    <sc-for list=\"{{agendaDays}}\" as=\"d\" hint-placeholder-count=\"7\">\n      <div style=\"display:flex;flex-direction:column;gap:10px;min-height:0;min-width:0\">\n        <button onClick=\"{{d.pickDay}}\" aria-pressed=\"{{d.isSel}}\" style=\"{{d.headStyle}}\"><div style=\"font-size:13px;font-weight:600\">{{d.d}}</div><div style=\"font-family:Outfit,sans-serif;font-size:22px;font-weight:600;line-height:1.1\">{{d.n}}</div></button>\n        <div style=\"{{d.colStyle}}\">\n          <sc-for list=\"{{d.events}}\" as=\"e\" hint-placeholder-count=\"2\">\n            <button onClick=\"{{e.pick}}\" aria-label=\"{{e.title}}, {{e.time}}\" style=\"background:{{e.tint}};color:#17262C;border-radius:14px;padding:10px;border:0;text-align:left;width:100%;display:block\">\n              <div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px\"><span style=\"font-weight:700;font-size:13px\">{{e.time}}</span><span style=\"width:24px;height:24px;border-radius:50%;background:#FFFFFF;border:2px solid {{e.color}};font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{e.initial}}</span></div>\n              <div style=\"font-weight:600;font-size:14px;line-height:1.25;margin-top:4px\">{{e.title}}</div>\n              <div style=\"font-size:12px;color:#454C4F\">{{e.place}}</div>\n            </button>\n          </sc-for>\n          <sc-if value=\"{{d.empty}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:13px;color:{{th.muted}};text-align:center;padding:16px 4px\">Rien de prévu</div></sc-if>\n        </div>\n      </div>\n    </sc-for>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{isSettings}}\" hint-placeholder-val=\"{{false}}\">\n  <div>\n    <div style=\"font-size:15px;color:{{th.muted}};font-weight:500\">Famille, apparence et réglages de la tablette</div>\n    <h1 style=\"font-family:Outfit,sans-serif;font-size:40px;margin:4px 0 0;font-weight:600;letter-spacing:-0.5px\">Paramètres</h1>\n  </div>\n  <div style=\"flex:1;display:grid;grid-template-columns:1fr 1.25fr;gap:20px;min-height:0\">\n\n    <section style=\"background:{{th.card}};border-radius:28px;padding:22px 24px;display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto\">\n      <div style=\"display:flex;justify-content:space-between;align-items:baseline\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Membres de la famille</h2>\n        <span style=\"font-size:13px;color:{{th.muted}}\">{{memberCount}} membres</span>\n      </div>\n      <sc-for list=\"{{setMembers}}\" as=\"m\" hint-placeholder-count=\"4\">\n        <div style=\"display:flex;align-items:center;gap:12px;min-height:52px\">\n          <div style=\"width:44px;height:44px;border-radius:50%;background:{{m.tint}};color:#17262C;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{m.initial}}</div>\n          <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:16px\">{{m.name}}</div><div style=\"font-size:13px;color:{{th.muted}}\">{{m.role}}</div></div>\n          <span style=\"width:14px;height:14px;border-radius:50%;background:{{m.color}}\"></span>\n          <button onClick=\"{{m.remove}}\" aria-label=\"Retirer {{m.name}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n        </div>\n      </sc-for>\n      <div style=\"height:1px;background:{{th.soft}};margin:4px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">CET APPAREIL EST UTILISÉ PAR</div>\n      <div style=\"display:flex;gap:6px;flex-wrap:wrap\"><sc-for list=\"{{meChips}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n      <div style=\"height:1px;background:{{th.soft}};margin:4px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">AJOUTER UN MEMBRE</div>\n      <label for=\"new-member\" style=\"position:absolute;left:-9999px\">Prénom du nouveau membre</label>\n      <input id=\"new-member\" value=\"{{newName}}\" onChange=\"{{onNewName}}\" placeholder=\"Prénom…\" style=\"height:52px;border:0;border-radius:16px;background:{{th.soft}};padding:0 18px;font-size:15px;color:{{th.text}}\">\n      <div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap\">\n        <sc-for list=\"{{swatches}}\" as=\"sw\" hint-placeholder-count=\"6\">\n          <button onClick=\"{{sw.pick}}\" aria-label=\"Couleur {{sw.label}}\" style=\"{{sw.style}}\"></button>\n        </sc-for>\n      </div>\n      <div style=\"display:flex;gap:8px\">\n        <button onClick=\"{{pickParent}}\" style=\"{{roleParent}}\">Parent</button>\n        <button onClick=\"{{pickEnfant}}\" style=\"{{roleEnfant}}\">Enfant</button>\n        <button onClick=\"{{addMember}}\" style=\"margin-left:auto;height:44px;padding:0 20px;border:0;border-radius:14px;background:{{th.accent}};color:#17262C;font-weight:700\">+ Ajouter</button>\n      </div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">PHOTOS DE L'ÉCRAN DE VEILLE</div>\n      <div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap\">\n        <label for=\"photo-input\" style=\"height:44px;padding:0 16px;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600;display:flex;align-items:center;cursor:pointer\">Ajouter des photos</label>\n        <input id=\"photo-input\" type=\"file\" accept=\"image/*\" multiple onChange=\"{{onPhotos}}\" style=\"position:absolute;left:-9999px;width:1px;height:1px\">\n        <span style=\"font-size:14px;color:{{th.muted}}\">{{photoCount}}</span>\n        <sc-if value=\"{{hasPhotos}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{clearPhotos}}\" style=\"margin-left:auto;height:44px;padding:0 14px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Tout retirer</button></sc-if>\n      </div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">DONNÉES D'EXEMPLE</div>\n      <div style=\"display:flex;gap:10px;align-items:center\">\n        <div style=\"flex:1;font-size:13px;color:{{th.muted}}\">Efface la famille, l'agenda, les défis, les courses et le frigo d'exemple. Les recettes restent.</div>\n        <button onClick=\"{{resetDemo}}\" style=\"{{resetStyle}}\">{{resetLabel}}</button>\n      </div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">PARTAGER L'APP SUR UN AUTRE APPAREIL</div>\n      <div style=\"display:flex;gap:16px;align-items:center\">\n        <img src=\"{{shareQr}}\" alt=\"QR code de l'app\" width=\"132\" height=\"132\" style=\"border-radius:12px;background:#fff;flex-shrink:0;image-rendering:pixelated\">\n        <div style=\"display:flex;flex-direction:column;gap:8px;min-width:0\">\n          <div style=\"font-size:13px;color:{{th.muted}}\">Scanne ce code avec l'appareil photo du téléphone, ou envoie le lien. Ensuite, dans Chrome : menu ⋮ → « Ajouter à l'écran d'accueil ».</div>\n          <sc-if value=\"{{shareHasKey}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:13px;color:{{th.muted}}\">Le lien contient déjà la clé Dropbox : il suffira de toucher « Connecter Dropbox ».</div></sc-if>\n          <div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button onClick=\"{{shareLink}}\" style=\"{{syncBtnP}}\">Partager le lien</button><sc-if value=\"{{canInstall}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{installHere}}\" style=\"{{syncBtnS}}\">Installer sur cet appareil</button></sc-if></div>\n        </div>\n      </div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">SYNCHRONISATION DROPBOX</div>\n      <div style=\"font-size:13px;color:{{th.muted}}\">{{syncStatus}}</div>\n      <sc-if value=\"{{syncNotConnected}}\" hint-placeholder-val=\"{{true}}\">\n        <label for=\"db-key\" style=\"position:absolute;left:-9999px\">Clé de l'application Dropbox</label>\n        <input id=\"db-key\" value=\"{{dbKey}}\" onChange=\"{{onDbKey}}\" placeholder=\"Clé de l'application Dropbox (App key)\" style=\"{{syncInput}}\">\n        <div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button onClick=\"{{connectDropbox}}\" style=\"{{syncBtnP}}\">Connecter Dropbox</button><button onClick=\"{{connectManual}}\" style=\"{{syncBtnS}}\">Connexion avec un code</button></div>\n        <sc-if value=\"{{syncManual}}\" hint-placeholder-val=\"{{false}}\"><div style=\"display:flex;gap:8px\"><label for=\"db-code\" style=\"position:absolute;left:-9999px\">Code Dropbox</label><input id=\"db-code\" value=\"{{dbCode}}\" onChange=\"{{onDbCode}}\" placeholder=\"Coller le code Dropbox\" style=\"{{syncInputRow}}\"><button onClick=\"{{submitCode}}\" style=\"{{syncBtnP}}\">Valider</button></div></sc-if>\n      </sc-if>\n      <sc-if value=\"{{syncConnected}}\" hint-placeholder-val=\"{{false}}\"><div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button onClick=\"{{syncNow}}\" style=\"{{syncBtnP}}\">Synchroniser maintenant</button><button onClick=\"{{disconnectDropbox}}\" style=\"{{syncBtnS}}\">Déconnecter</button></div></sc-if>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">AGENDAS GOOGLE</div>\n      <div style=\"font-size:13px;color:{{th.muted}}\">Dans Google Agenda (sur ordinateur) : Paramètres de l'agenda → « Adresse secrète au format iCal ». Collez-la ici.</div>\n      <sc-for list=\"{{calRows}}\" as=\"c\" hint-placeholder-count=\"1\">\n        <div style=\"display:flex;align-items:center;gap:10px;min-height:44px\"><span style=\"flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\">{{c.label}}</span><button onClick=\"{{c.remove}}\" aria-label=\"Retirer cet agenda\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:700\">×</button></div>\n      </sc-for>\n      <label for=\"cal-url\" style=\"position:absolute;left:-9999px\">Adresse iCal</label>\n      <input id=\"cal-url\" value=\"{{calDraft}}\" onChange=\"{{onCalDraft}}\" placeholder=\"https://calendar.google.com/calendar/ical/…/basic.ics\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0;flex:none\">\n      <div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"font-size:13px;font-weight:600;color:{{th.muted}}\">Agenda de :</span><sc-for list=\"{{calWhoChips}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n      <div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\"><button onClick=\"{{addCal}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600\">Ajouter l'agenda</button><button onClick=\"{{refreshCalsNow}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Actualiser</button><span style=\"font-size:13px;color:{{th.muted}}\">{{calStatus}}</span></div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">NOTIFICATIONS</div>\n      <div style=\"font-size:13px;color:{{th.muted}}\">La tablette prévient les téléphones (rendez-vous, poubelles, nouveaux mots). À activer sur chaque téléphone.</div>\n      <div style=\"display:flex;gap:10px;align-items:center\"><button onClick=\"{{togglePush}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600\">{{pushBtn}}</button><span style=\"font-size:13px;color:{{th.muted}}\">{{pushStatus}}</span></div>\n      <div style=\"height:1px;background:{{th.soft}};margin:6px 0\"></div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">SAUVEGARDE</div>\n      <div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">\n        <button onClick=\"{{exportBackup}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600\">Exporter une sauvegarde</button>\n        <label for=\"restore\" style=\"height:44px;padding:0 16px;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600;display:flex;align-items:center;cursor:pointer\">Restaurer</label>\n        <input id=\"restore\" type=\"file\" accept=\"application/json,.json\" onChange=\"{{importBackup}}\" style=\"position:absolute;left:-9999px;width:1px;height:1px\">\n      </div>\n    </section>\n\n    <div style=\"display:flex;flex-direction:column;gap:16px;min-height:0;overflow:auto\">\n      <section style=\"background:{{th.card}};border-radius:28px;padding:20px 24px;display:flex;flex-direction:column;gap:12px\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Apparence</h2>\n        <div style=\"display:flex;gap:10px\">\n          <sc-for list=\"{{palettes}}\" as=\"p\" hint-placeholder-count=\"4\">\n            <button onClick=\"{{p.pick}}\" style=\"{{p.style}}\">\n              <span style=\"display:flex;height:36px;border-radius:10px;overflow:hidden\"><span style=\"flex:2;background:{{p.primary}}\"></span><span style=\"flex:1;background:{{p.accent}}\"></span></span>\n              <span style=\"font-size:13px;font-weight:600\">{{p.name}}</span>\n            </button>\n          </sc-for>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-weight:600;font-size:15px\">Mode sombre</div><div style=\"font-size:13px;color:{{th.muted}}\">Plus doux pour les yeux le soir</div></div>\n          <button onClick=\"{{toggleDark}}\" aria-label=\"Mode sombre\" aria-pressed=\"{{darkPressed}}\" style=\"{{darkTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-weight:600;font-size:15px\">Sons de réussite</div><div style=\"font-size:13px;color:{{th.muted}}\">Petite mélodie quand on coche un défi</div></div>\n          <button onClick=\"{{toggleSounds}}\" aria-label=\"Sons de réussite\" aria-pressed=\"{{soundsPressed}}\" style=\"{{soundsTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-weight:600;font-size:15px\">Thème de saison</div><div style=\"font-size:13px;color:{{th.muted}}\">Couleurs selon la saison et les fêtes · {{seasonName}}</div></div>\n          <button onClick=\"{{toggleSeason}}\" aria-label=\"Thème de saison\" aria-pressed=\"{{seasonPressed}}\" style=\"{{seasonTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-weight:600;font-size:15px\">Effets visuels</div><div style=\"font-size:13px;color:{{th.muted}}\">Neige, guirlandes, feuilles, cœurs, feux d'artifice…</div></div>\n          <button onClick=\"{{toggleFx}}\" aria-label=\"Effets visuels\" aria-pressed=\"{{fxPressed}}\" style=\"{{fxTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-weight:600;font-size:15px\">Mode léger</div><div style=\"font-size:13px;color:{{th.muted}}\">Pour une tablette plus ancienne : moins d'animations, d'ombres et d'effets</div></div>\n          <button onClick=\"{{toggleLite}}\" aria-label=\"Mode léger\" aria-pressed=\"{{litePressed}}\" style=\"{{liteTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"font-size:13px;font-weight:600;color:{{th.muted}};margin-right:2px\">Aperçu :</span><sc-for list=\"{{seasonChips}}\" as=\"c\" hint-placeholder-count=\"6\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n      </section>\n\n      <section style=\"background:{{th.card}};border-radius:28px;padding:20px 24px;display:flex;flex-direction:column;gap:10px\">\n        <h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Écran de veille</h2>\n        <div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap\">\n          <span style=\"width:120px;font-size:14px;font-weight:600\">Se lance après</span>\n          <sc-for list=\"{{delays}}\" as=\"c\" hint-placeholder-count=\"3\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n        </div>\n        <div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap\">\n          <span style=\"width:120px;font-size:14px;font-weight:600\">Photos</span>\n          <sc-for list=\"{{sources}}\" as=\"c\" hint-placeholder-count=\"3\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <span style=\"font-size:14px;font-weight:600\">Afficher le menu et le prochain rendez-vous</span>\n          <button onClick=\"{{toggleMenu}}\" aria-label=\"Afficher le menu et le prochain rendez-vous\" aria-pressed=\"{{menuPressed}}\" style=\"{{menuTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};margin-top:4px\">ÉCONOMIE DE BATTERIE · {{batInfo}}</div>\n        <div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap\">\n          <span style=\"width:120px;font-size:14px;font-weight:600\">Écran noir après</span>\n          <sc-for list=\"{{ecos}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n        </div>\n        <div style=\"font-size:13px;color:{{th.muted}}\">Sans toucher l'écran, l'app passe en noir et se fige (animations, photos, synchro ralentie). Un toucher la réveille.</div>\n        <div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap\">\n          <span style=\"width:120px;font-size:14px;font-weight:600\">Puis éteindre après</span>\n          <sc-for list=\"{{offs}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n        </div>\n        <div style=\"font-size:13px;color:{{th.muted}}\">L'écran s'éteint vraiment (grosse économie), sauf pendant la charge. Il faudra le bouton pour le rallumer. Réglez la mise en veille d'Android au plus court (15 ou 30 s).</div>\n        <div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap\">\n          <span style=\"width:120px;font-size:14px;font-weight:600\">Écran noir la nuit</span>\n          <sc-for list=\"{{nights}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\">\n          <div><div style=\"font-size:14px;font-weight:600\">Rallumer quand quelqu'un passe</div><div style=\"font-size:13px;color:{{th.muted}}\">Quand l'écran est noir, la caméra repère un passage (consomme un peu de batterie). Rien n'est enregistré ni envoyé</div></div>\n          <button onClick=\"{{toggleCam}}\" aria-label=\"Rallumer quand quelqu'un passe\" aria-pressed=\"{{camPressed}}\" style=\"{{camTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n        </div>\n        <div style=\"font-size:13px;color:{{th.muted}}\">Écran maintenu allumé par l'app : <b>{{wakeState}}</b></div>\n      </section>\n\n      <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px\">\n        <section style=\"background:{{th.card}};border-radius:28px;padding:20px 22px;display:flex;flex-direction:column;gap:10px\">\n          <div style=\"display:flex;align-items:center;justify-content:space-between\">\n            <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">Défis & points</h2>\n            <button onClick=\"{{toggleDefis}}\" aria-label=\"Activer les défis\" aria-pressed=\"{{defisPressed}}\" style=\"{{defisTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n          </div>\n          <div style=\"font-size:13px;color:{{th.muted}}\">Objectif pour la récompense</div>\n          <div style=\"display:flex;gap:6px\">\n            <sc-for list=\"{{goals}}\" as=\"c\" hint-placeholder-count=\"3\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n          </div>\n          <button onClick=\"{{openTasks}}\" style=\"height:44px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600\">Gérer les défis ({{taskCount}})</button>\n        </section>\n        <section style=\"background:{{th.card}};border-radius:28px;padding:20px 22px;display:flex;flex-direction:column;gap:10px\">\n          <h2 style=\"font-family:Outfit,sans-serif;font-size:20px;margin:0;font-weight:600\">Repas</h2>\n          <div style=\"font-size:13px;color:{{th.muted}}\">Personnes à table (quantités des recettes)</div>\n          <div style=\"display:flex;align-items:center;gap:14px\">\n            <button onClick=\"{{lessServ}}\" aria-label=\"Une personne de moins\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-size:22px;font-weight:600\">−</button>\n            <span style=\"font-family:Outfit,sans-serif;font-size:28px;font-weight:600;min-width:28px;text-align:center\">{{servings}}</span>\n            <button onClick=\"{{moreServ}}\" aria-label=\"Une personne de plus\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-size:22px;font-weight:600\">+</button>\n          </div>\n        </section>\n      </div>\n    </div>\n  </div>\n</sc-if>\n</main>\n<sc-if value=\"{{fxOn}}\" hint-placeholder-val=\"{{false}}\">\n<div class=\"fx\" aria-hidden=\"true\" style=\"{{fxBox}}\">\n  <sc-if value=\"{{fxGarland}}\" hint-placeholder-val=\"{{false}}\">\n    <svg viewBox=\"0 0 1000 40\" preserveAspectRatio=\"none\" style=\"{{garStyle}}\"><path d=\"{{garPath}}\" stroke=\"#2F4A36\" stroke-width=\"2\" fill=\"none\" vector-effect=\"non-scaling-stroke\"/></svg>\n    <sc-for list=\"{{bulbs}}\" as=\"b\" hint-placeholder-count=\"0\"><span class=\"bulb\" style=\"{{b.style}}\"></span></sc-for>\n  </sc-if>\n  <sc-for list=\"{{fxParts}}\" as=\"p\" hint-placeholder-count=\"0\"><span class=\"{{p.cls}}\" style=\"{{p.style}}\"><sc-if value=\"{{p.svg}}\" hint-placeholder-val=\"{{false}}\"><svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><path d=\"{{p.d}}\" fill=\"{{p.color}}\"/><path d=\"{{p.d2}}\" fill=\"{{p.color2}}\"/></svg></sc-if></span></sc-for>\n  <sc-for list=\"{{bursts}}\" as=\"b\" hint-placeholder-count=\"0\"><span class=\"burst\" style=\"{{b.style}}\"><sc-for list=\"{{b.dots}}\" as=\"d\" hint-placeholder-count=\"0\"><i style=\"{{d.style}}\"></i></sc-for></span></sc-for>\n</div>\n</sc-if>\n\n\n<sc-if value=\"{{hasRecipe}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeRecipe}}\" aria-label=\"Fermer la recette\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.45)\"></button>\n  <aside class=\"slideIn\" style=\"position:absolute;top:0;right:0;bottom:0;width:470px;background:{{th.card}};border-radius:28px 0 0 28px;padding:24px;display:flex;flex-direction:column;gap:16px;overflow:auto\">\n    <div style=\"position:relative;height:200px;flex-shrink:0;border-radius:22px;background:{{recipe.bg}};display:flex;align-items:center;justify-content:center\">\n      <sc-if value=\"{{recipe.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{recipe.img}}\" alt=\"Photo du plat\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;width:100%;height:100%;object-fit:cover;border-radius:22px\"></sc-if><sc-if value=\"{{recipe.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"176\" height=\"176\" role=\"img\" aria-label=\"Illustration du plat\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><circle cx=\"60\" cy=\"60\" r=\"45\" fill=\"none\" stroke=\"#E7ECEA\" stroke-width=\"2\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{recipe.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{recipe.c2}}\"/><circle cx=\"71\" cy=\"67\" r=\"6\" fill=\"{{recipe.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{recipe.c3}}\"/><path d=\"M41 74 q19 10 38 0\" stroke=\"{{recipe.c3}}\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></svg></sc-if>\n      <button onClick=\"{{closeRecipe}}\" aria-label=\"Fermer\" style=\"position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:{{th.card}};color:{{th.text}};display:flex;align-items:center;justify-content:center\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n    </div>\n    <div>\n      <h2 style=\"font-family:Outfit,sans-serif;font-size:28px;margin:0;font-weight:600\">{{recipe.t}}</h2>\n      <div style=\"display:flex;gap:8px;margin-top:10px;flex-wrap:wrap\">\n        <span style=\"background:{{th.soft}};border-radius:12px;padding:6px 12px;font-size:13px;font-weight:600\">{{recipe.time}}</span>\n        <span style=\"background:{{th.soft}};border-radius:12px;padding:6px 12px;font-size:13px;font-weight:600\">{{servings}} personnes</span>\n        <span style=\"background:{{th.soft}};border-radius:12px;padding:6px 12px;font-size:13px;font-weight:600\">Facile</span>\n      </div>\n      <div style=\"display:flex;gap:8px;margin-top:12px;flex-wrap:wrap\"><sc-if value=\"{{canEdit}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{editRecipe}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Modifier la recette</button></sc-if><sc-if value=\"{{hasSlot}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{changeMeal}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Changer ce repas</button></sc-if></div>\n      <div style=\"display:flex;gap:10px;margin-top:14px\"><button onClick=\"{{openCook}}\" style=\"flex:1;height:56px;border:0;border-radius:16px;background:{{th.accent}};color:#17262C;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;gap:10px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2.5 2.5M9 2h6\"/></svg>Lancer le mode cuisine</button><button onClick=\"{{listenRecipe}}\" aria-label=\"{{listenRecipeLabel}}\" style=\"{{listenRecipeStyle}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 9v6h4l5 4V5L8 9H4z\"/><path d=\"M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12\"/></svg></button></div>\n    </div>\n    <div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};margin-bottom:8px\">INGRÉDIENTS</div>\n      <sc-for list=\"{{recipe.ing}}\" as=\"g\" hint-placeholder-count=\"5\">\n        <div style=\"padding:7px 0;border-bottom:1px solid {{th.soft}};font-size:15px\">{{g}}</div>\n      </sc-for>\n      <button onClick=\"{{addToCart}}\" style=\"{{cartBtn}}\">\n        <sc-if value=\"{{added}}\" hint-placeholder-val=\"{{false}}\">Ajouté à la liste de courses ✓</sc-if>\n        <sc-if value=\"{{notAdded}}\" hint-placeholder-val=\"{{true}}\">Ajouter les ingrédients aux courses</sc-if>\n      </button>\n    </div>\n    <div>\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};margin-bottom:8px\">PRÉPARATION</div>\n      <sc-for list=\"{{recipe.steps}}\" as=\"s\" hint-placeholder-count=\"3\">\n        <div style=\"display:flex;gap:12px;padding:6px 0\">\n          <span style=\"width:28px;height:28px;border-radius:50%;background:{{th.primary}};color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{s.n}}</span>\n          <span style=\"font-size:15px;line-height:1.45\">{{s.s}}</span>\n        </div>\n      </sc-for>\n    </div>\n  </aside>\n</sc-if>\n\n<sc-if value=\"{{cook}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;background:{{th.primary}};color:#fff;display:flex;flex-direction:column;padding:28px 36px;gap:22px\">\n    <div style=\"display:flex;justify-content:space-between;align-items:center\">\n      <div>\n        <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#D5DEDF\">MODE CUISINE</div>\n        <div style=\"font-family:Outfit,sans-serif;font-size:28px;font-weight:600\">{{recipe.t}}</div>\n      </div>\n      <div style=\"display:flex;gap:16px;align-items:center\">\n        <span style=\"font-size:16px;font-weight:600;color:#D5DEDF\">Étape {{cookNum}} / {{cookTotal}}</span>\n        <button onClick=\"{{closeCook}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:rgba(255,255,255,0.14);color:#fff;font-weight:600\">Quitter</button>\n      </div>\n    </div>\n    <div style=\"display:flex;gap:8px\"><sc-for list=\"{{cookBars}}\" as=\"b\" hint-placeholder-count=\"3\"><span style=\"{{b.style}}\"></span></sc-for></div>\n    <div style=\"flex:1;display:flex;gap:28px;min-height:0\">\n      <div style=\"flex:1;display:flex;flex-direction:column;justify-content:center;gap:22px;min-width:0\">\n        <div style=\"width:72px;height:72px;border-radius:24px;background:{{th.accent}};color:#17262C;font-family:Outfit,sans-serif;font-size:36px;font-weight:700;display:flex;align-items:center;justify-content:center\">{{cookNum}}</div>\n        <p style=\"margin:0;font-family:Outfit,sans-serif;font-size:44px;line-height:1.25;font-weight:500\">{{cookText}}</p>\n        <div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap\">\n          <button onClick=\"{{readStep}}\" style=\"height:56px;padding:0 20px;border:0;border-radius:18px;background:rgba(255,255,255,0.14);color:#fff;font-weight:600;font-size:16px;display:flex;align-items:center;gap:10px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 9v6h4l5 4V5L8 9H4z\"/><path d=\"M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12\"/></svg>{{readLabel}}</button>\n          <button onClick=\"{{toggleListen}}\" aria-pressed=\"{{listenPressed}}\" style=\"{{micStyle}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/></svg>{{micLabel}}</button>\n          <div style=\"display:flex;align-items:center;gap:10px;margin-left:8px\">\n            <span style=\"font-size:14px;font-weight:600;color:#D5DEDF\">Lecture auto</span>\n            <button onClick=\"{{toggleAutoRead}}\" aria-label=\"Lecture automatique des étapes\" aria-pressed=\"{{autoPressed}}\" style=\"{{autoTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n          </div>\n        </div>\n        <div style=\"display:flex;flex-direction:column;gap:10px\">\n          <sc-if value=\"{{listening}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:15px;color:#D5DEDF\">J'écoute… {{heardLine}}</div></sc-if>\n          <sc-if value=\"{{hasVoiceMsg}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:14px;font-weight:600;color:{{th.accent}}\">{{voiceMsg}}</div></sc-if>\n          <div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">\n            <span style=\"font-size:13px;color:#D5DEDF;font-weight:600\">Essayer :</span>\n            <sc-for list=\"{{tryCmds}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.run}}\" style=\"height:40px;padding:0 14px;border:0;border-radius:20px;background:rgba(255,255,255,0.1);color:#fff;font-size:14px\">« {{c.label}} »</button></sc-for>\n          </div>\n        </div>\n      </div>\n      <aside style=\"width:360px;display:flex;flex-direction:column;gap:16px;min-height:0\">\n        <div style=\"background:rgba(255,255,255,0.08);border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px\">\n          <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#D5DEDF\">{{timerTitle}}</div>\n          <div style=\"{{timerStyle}}\">{{timerLabel}}</div>\n          <sc-if value=\"{{timerDone}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-weight:700;color:{{th.accent}}\">Temps écoulé !</div></sc-if>\n          <div style=\"display:flex;gap:10px\">\n            <button onClick=\"{{toggleTimer}}\" style=\"flex:1;height:52px;border:0;border-radius:16px;background:{{th.accent}};color:#17262C;font-weight:700;font-size:16px\">{{timerBtn}}</button>\n            <button onClick=\"{{resetTimer}}\" aria-label=\"Remettre le minuteur à zéro\" style=\"width:52px;height:52px;border:0;border-radius:16px;background:rgba(255,255,255,0.14);color:#fff;display:flex;align-items:center;justify-content:center\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 0 3-6.7\"/><path d=\"M3 4v5h5\"/></svg></button>\n          </div>\n          <div style=\"display:flex;gap:8px\">\n            <button onClick=\"{{add1}}\" style=\"flex:1;height:44px;border:0;border-radius:14px;background:rgba(255,255,255,0.14);color:#fff;font-weight:600\">+1 min</button>\n            <button onClick=\"{{add5}}\" style=\"flex:1;height:44px;border:0;border-radius:14px;background:rgba(255,255,255,0.14);color:#fff;font-weight:600\">+5 min</button>\n          </div>\n        </div>\n        <div style=\"flex:1;background:rgba(255,255,255,0.08);border-radius:24px;padding:18px 22px;overflow:auto;min-height:0\">\n          <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#D5DEDF;margin-bottom:6px\">INGRÉDIENTS</div>\n          <sc-for list=\"{{recipe.ing}}\" as=\"g\" hint-placeholder-count=\"4\"><div style=\"padding:5px 0;font-size:15px\">{{g}}</div></sc-for>\n        </div>\n      </aside>\n    </div>\n    <div style=\"display:flex;gap:16px\">\n      <button onClick=\"{{prevStep}}\" style=\"{{prevStyle}}\">← Étape précédente</button>\n      <button onClick=\"{{nextStep}}\" style=\"flex:2;height:72px;border:0;border-radius:22px;font-size:20px;font-weight:700;background:{{th.accent}};color:#17262C\">{{nextLabel}}</button>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{addEvt}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeAddEvt}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div style=\"position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:540px;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:28px;display:flex;flex-direction:column;gap:14px\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">Nouvel événement</h2>\n    <label for=\"evt-title\" style=\"font-size:13px;font-weight:600;color:{{th.muted}}\">Quoi ?</label>\n    <input id=\"evt-title\" value=\"{{evtTitle}}\" onChange=\"{{onEvtTitle}}\" placeholder=\"Ex. : Dentiste, anniversaire…\" style=\"height:52px;border:0;border-radius:16px;background:{{th.soft}};padding:0 18px;font-size:15px;color:{{th.text}}\">\n    <div style=\"display:flex;align-items:center;gap:6px;flex-wrap:wrap\">\n      <span style=\"width:64px;font-size:13px;font-weight:600;color:{{th.muted}}\">Jour</span>\n      <sc-for list=\"{{evtDays}}\" as=\"c\" hint-placeholder-count=\"7\"><button onClick=\"{{c.pick}}\" aria-label=\"{{c.full}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n    </div>\n    <div style=\"display:flex;align-items:center;gap:6px\">\n      <label for=\"evt-time\" style=\"width:64px;font-size:13px;font-weight:600;color:{{th.muted}}\">Heure</label>\n      <input id=\"evt-time\" type=\"time\" value=\"{{evtTime}}\" onChange=\"{{onEvtTime}}\" style=\"height:44px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}}\">\n    </div>\n    <div style=\"display:flex;align-items:center;gap:6px;flex-wrap:wrap\">\n      <span style=\"width:64px;font-size:13px;font-weight:600;color:{{th.muted}}\">Répéter</span>\n      <button onClick=\"{{evtOnce}}\" style=\"{{evtOnceStyle}}\">Une seule fois</button>\n      <button onClick=\"{{evtWeekly}}\" style=\"{{evtWeeklyStyle}}\">Chaque semaine</button>\n    </div>\n    <div style=\"display:flex;align-items:center;gap:6px;flex-wrap:wrap\">\n      <span style=\"width:64px;font-size:13px;font-weight:600;color:{{th.muted}}\">Pour</span>\n      <sc-for list=\"{{evtWho}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for>\n    </div>\n    <div style=\"display:flex;gap:10px;justify-content:flex-end;margin-top:6px\">\n      <button onClick=\"{{closeAddEvt}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Annuler</button>\n      <button onClick=\"{{saveEvt}}\" style=\"height:52px;padding:0 24px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Ajouter à l'agenda</button>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{genOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeGen}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:150px;margin-left:-290px;width:580px;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:28px;display:flex;flex-direction:column;gap:16px\">\n    <div style=\"display:flex;align-items:center;gap:14px\">\n      <span style=\"width:52px;height:52px;border-radius:17px;background:{{th.accent}};color:#17262C;display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z\"/><path d=\"M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z\"/></svg></span>\n      <div><h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">Menus automatiques</h2><div style=\"font-size:14px;color:{{th.muted}}\">Je compose la semaine. {{lockedLine}}</div></div>\n    </div>\n    <div style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <div><div style=\"font-weight:600;font-size:15px\">Rapide en semaine</div><div style=\"font-size:13px;color:{{th.muted}}\">30 min maximum du lundi au vendredi</div></div>\n      <button onClick=\"{{toggleGenQuick}}\" aria-label=\"Rapide en semaine\" aria-pressed=\"{{genQuickPressed}}\" style=\"{{genQuickTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n    </div>\n    <div style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <div><div style=\"font-weight:600;font-size:15px\">Au moins 2 dîners végétariens</div><div style=\"font-size:13px;color:{{th.muted}}\">Plus léger, plus varié</div></div>\n      <button onClick=\"{{toggleGenVeg}}\" aria-label=\"Au moins 2 dîners végétariens\" aria-pressed=\"{{genVegPressed}}\" style=\"{{genVegTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n    </div>\n    <div style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <div><div style=\"font-weight:600;font-size:15px\">Vider le frigo d'abord</div><div style=\"font-size:13px;color:{{th.muted}}\">Ce soir, une recette anti-gaspi avec ce qui se périme</div></div>\n      <button onClick=\"{{toggleGenFridge}}\" aria-label=\"Vider le frigo d'abord\" aria-pressed=\"{{genFridgePressed}}\" style=\"{{genFridgeTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button>\n    </div>\n    <div style=\"display:flex;gap:10px;justify-content:flex-end;margin-top:6px\">\n      <button onClick=\"{{closeGen}}\" style=\"height:56px;padding:0 20px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Annuler</button>\n      <button onClick=\"{{doGenerate}}\" style=\"height:56px;padding:0 26px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:700;font-size:16px\">Générer ma semaine</button>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{hasEvtSel}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeEvtSel}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:230px;margin-left:-230px;width:460px;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:12px\">\n    <div style=\"font-size:13px;font-weight:600;color:{{th.muted}}\">{{evtSelWhen}}</div>\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">{{evtSelTitle}}</h2>\n    <div style=\"font-size:15px;color:{{th.muted}}\">{{evtSelInfo}}</div>\n    <div style=\"display:flex;gap:10px;justify-content:flex-end;margin-top:8px\">\n      <button onClick=\"{{closeEvtSel}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Fermer</button>\n      <sc-if value=\"{{evtCanDel}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{deleteEvt}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:#B3261E;color:#FFFFFF;font-weight:600\">Supprimer</button></sc-if>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{tasksOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeTasks}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:60px;margin-left:-310px;width:620px;max-height:680px;overflow:auto;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:12px\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">Défis de la maison</h2>\n    <div style=\"font-size:14px;color:{{th.muted}}\">Une tâche, un responsable, des points. Les cases cochées se remettent à zéro chaque jour, les points chaque lundi.</div>\n    <sc-for list=\"{{taskRows}}\" as=\"t\" hint-placeholder-count=\"4\">\n      <div style=\"display:flex;align-items:center;gap:12px;min-height:48px;border-bottom:1px solid {{th.soft}}\">\n        <span style=\"width:34px;height:34px;border-radius:50%;background:{{t.tint}};color:#17262C;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{t.initial}}</span>\n        <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{t.label}}</div><div style=\"font-size:12px;color:{{th.muted}}\">{{t.who}} · {{t.daysLabel}}</div></div>\n        <span style=\"font-weight:700;font-size:14px\">+{{t.pts}} ★</span>\n        <button onClick=\"{{t.remove}}\" aria-label=\"Supprimer le défi {{t.label}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n      </div>\n    </sc-for>\n    <sc-if value=\"{{noTasks}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:15px;color:{{th.muted}};padding:8px 0\">Aucun défi pour l'instant : ajoutez le premier !</div></sc-if>\n    <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}};margin-top:6px\">NOUVEAU DÉFI</div>\n    <label for=\"new-task\" style=\"position:absolute;left:-9999px\">Intitulé du défi</label>\n    <input id=\"new-task\" value=\"{{newTask}}\" onChange=\"{{onNewTask}}\" placeholder=\"Ex. : Mettre la table, sortir le chien…\" style=\"height:52px;border:0;border-radius:16px;background:{{th.soft}};padding:0 18px;font-size:15px;color:{{th.text}}\">\n    <div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"width:56px;font-size:13px;font-weight:600;color:{{th.muted}}\">Qui</span><sc-for list=\"{{taskWho}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n    <div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"width:56px;font-size:13px;font-weight:600;color:{{th.muted}}\">Points</span><sc-for list=\"{{taskPts}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n    <div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"width:56px;font-size:13px;font-weight:600;color:{{th.muted}}\">Jours</span><sc-for list=\"{{taskDayChips}}\" as=\"c\" hint-placeholder-count=\"8\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n    <div style=\"display:flex;gap:10px;justify-content:flex-end;margin-top:6px\">\n      <button onClick=\"{{closeTasks}}\" style=\"height:52px;padding:0 20px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Fermer</button>\n      <button onClick=\"{{addTask}}\" style=\"height:52px;padding:0 24px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Ajouter le défi</button>\n    </div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{editOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeEditor}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:36px;margin-left:-400px;width:800px;max-height:728px;overflow:auto;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:14px\">\n    <div style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">{{eTitle}}</h2>\n      <button onClick=\"{{togglePaste}}\" style=\"height:52px;padding:0 18px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600;height:44px;font-size:14px\">Remplir depuis un texte copié</button>\n    </div>\n    <div style=\"display:flex;gap:8px;align-items:center;background:{{th.soft}};border-radius:18px;padding:10px\">\n      <label for=\"e-url\" style=\"position:absolute;left:-9999px\">Lien de la recette</label>\n      <input id=\"e-url\" value=\"{{eUrl}}\" onChange=\"{{onEUrl}}\" placeholder=\"Importer depuis un lien : Marmiton, 750g, Cuisine AZ…\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0;flex:1;background:{{th.card}}\">\n      <button onClick=\"{{importUrl}}\" style=\"height:48px;padding:0 18px;border:0;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600;flex-shrink:0\">{{importLabel}}</button>\n    </div>\n    <sc-if value=\"{{ePasteOpen}}\" hint-placeholder-val=\"{{false}}\">\n      <div style=\"display:flex;flex-direction:column;gap:8px;background:{{th.soft}};border-radius:18px;padding:14px\">\n        <div style=\"font-size:13px;color:{{th.muted}}\">Copiez une recette depuis un site ou un message (titre, ingrédients, préparation) et collez-la ici.</div>\n        <label for=\"e-paste\" style=\"position:absolute;left:-9999px\">Recette copiée</label>\n        <textarea id=\"e-paste\" rows=\"6\" value=\"{{ePaste}}\" onChange=\"{{onEPaste}}\" style=\"border:0;border-radius:14px;background:{{th.soft}};padding:12px 14px;font-size:15px;line-height:1.45;color:{{th.text}};resize:none;font-family:Inter,sans-serif;background:{{th.card}}\"></textarea>\n        <div style=\"display:flex;justify-content:flex-end\"><button onClick=\"{{applyPaste}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600;height:44px\">Remplir la fiche</button></div>\n      </div>\n    </sc-if>\n    <div style=\"display:grid;grid-template-columns:300px minmax(0,1fr);gap:20px\">\n      <div style=\"display:flex;flex-direction:column;gap:12px\">\n        <label for=\"e-t\" style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">NOM</label>\n        <input id=\"e-t\" value=\"{{eT}}\" onChange=\"{{onET}}\" placeholder=\"Ex. : Gratin de pâtes\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0\">\n        <label for=\"e-time\" style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">TEMPS</label>\n        <input id=\"e-time\" value=\"{{eTime}}\" onChange=\"{{onETime}}\" placeholder=\"Ex. : 30 min\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0\">\n        <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">POUR</div>\n        <div style=\"display:flex;gap:6px;flex-wrap:wrap\"><sc-for list=\"{{eServ}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Végétarien</span><button onClick=\"{{toggleEVeg}}\" aria-label=\"Végétarien\" aria-pressed=\"{{eVegPressed}}\" style=\"{{eVegTrack}}\"><span style=\"width:26px;height:26px;border-radius:50%;background:#FFFFFF;display:block\"></span></button></div>\n        <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">COULEUR DE L'ILLUSTRATION</div>\n        <div style=\"display:flex;gap:6px;flex-wrap:wrap\"><sc-for list=\"{{ePals}}\" as=\"p\" hint-placeholder-count=\"8\"><button onClick=\"{{p.pick}}\" aria-label=\"{{p.label}}\" style=\"{{p.style}}\"></button></sc-for></div>\n        <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">PHOTO DU PLAT</div>\n        <div style=\"display:flex;align-items:center;gap:12px\">\n          <sc-if value=\"{{eHasImg}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{eImg}}\" alt=\"\" style=\"width:72px;height:72px;border-radius:16px;object-fit:cover\"></sc-if>\n          <label for=\"e-photo\" style=\"height:48px;padding:0 16px;border-radius:14px;background:{{th.primary}};color:#fff;font-weight:600;display:flex;align-items:center;cursor:pointer\">Prendre ou choisir</label>\n          <input id=\"e-photo\" type=\"file\" accept=\"image/*\" capture=\"environment\" onChange=\"{{onDishPhoto}}\" style=\"position:absolute;left:-9999px;width:1px;height:1px\">\n        </div>\n      </div>\n      <div style=\"display:flex;flex-direction:column;gap:10px\">\n        <label for=\"e-ing\" style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">INGRÉDIENTS (UN PAR LIGNE)</label>\n        <textarea id=\"e-ing\" rows=\"7\" value=\"{{eIng}}\" onChange=\"{{onEIng}}\" placeholder=\"250 g de farine&#10;3 œufs&#10;50 cl de lait\" style=\"border:0;border-radius:14px;background:{{th.soft}};padding:12px 14px;font-size:15px;line-height:1.45;color:{{th.text}};resize:none;font-family:Inter,sans-serif\"></textarea>\n        <label for=\"e-steps\" style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">ÉTAPES (UNE PAR LIGNE)</label>\n        <textarea id=\"e-steps\" rows=\"8\" value=\"{{eSteps}}\" onChange=\"{{onESteps}}\" placeholder=\"Mélanger la farine et les œufs.&#10;Ajouter le lait petit à petit.\" style=\"border:0;border-radius:14px;background:{{th.soft}};padding:12px 14px;font-size:15px;line-height:1.45;color:{{th.text}};resize:none;font-family:Inter,sans-serif\"></textarea>\n      </div>\n    </div>\n    <div style=\"display:flex;gap:10px;justify-content:flex-end;align-items:center\">\n      <sc-if value=\"{{eCanDel}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{deleteRecipe}}\" style=\"{{eDelStyle}};margin-right:auto\">{{eDelLabel}}</button></sc-if>\n      <button onClick=\"{{closeEditor}}\" style=\"height:52px;padding:0 18px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Annuler</button>\n      <button onClick=\"{{saveRecipe}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Enregistrer</button>\n    </div>\n  </div>\n</sc-if>\n<sc-if value=\"{{pickOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closePick}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:40px;margin-left:-360px;width:720px;height:720px;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:12px\">\n    <div style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <div><h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">{{pickTitle}}</h2><div style=\"font-size:13px;color:{{th.muted}}\">{{pickSub}}</div></div>\n      <button onClick=\"{{pickNew}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600;height:48px\">+ Nouvelle recette</button>\n    </div>\n    <label for=\"pick-q\" style=\"position:absolute;left:-9999px\">Rechercher</label>\n    <input id=\"pick-q\" value=\"{{pickQ}}\" onChange=\"{{onPickQ}}\" placeholder=\"Rechercher une recette ou un ingrédient…\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0\">\n    <div style=\"flex:1;overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-content:start;min-height:0\">\n      <sc-for list=\"{{pickList}}\" as=\"m\" hint-placeholder-count=\"6\">\n        <button onClick=\"{{m.pick}}\" style=\"border:0;text-align:left;background:{{m.bg}};color:#17262C;border-radius:18px;padding:10px 12px;display:flex;align-items:center;gap:12px;min-height:72px\">\n          <sc-if value=\"{{m.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{m.img}}\" alt=\"\" style=\"width:52px;height:52px;border-radius:50%;object-fit:cover;flex-shrink:0;border:3px solid #fff\"></sc-if><sc-if value=\"{{m.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"52\" height=\"52\" aria-hidden=\"true\" style=\"flex-shrink:0\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{m.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{m.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{m.c3}}\"/></svg></sc-if>\n          <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-weight:600;font-size:15px\">{{m.t}}</span><span style=\"display:block;font-size:12px;color:#4A3B2A\">{{m.time}}<sc-if value=\"{{m.veg}}\" hint-placeholder-val=\"{{false}}\"> · végétarien</sc-if><sc-if value=\"{{m.own}}\" hint-placeholder-val=\"{{false}}\"> · perso</sc-if></span></span>\n        </button>\n      </sc-for>\n      <sc-if value=\"{{noPick}}\" hint-placeholder-val=\"{{false}}\"><div style=\"font-size:15px;color:{{th.muted}};padding:12px\">Aucune recette trouvée.</div></sc-if>\n    </div>\n    <div style=\"display:flex;justify-content:flex-end\"><button onClick=\"{{closePick}}\" style=\"height:52px;padding:0 18px;border:0;border-radius:16px;background:{{th.soft}};color:{{th.text}};font-weight:600\">Fermer</button></div>\n  </div>\n</sc-if>\n<sc-if value=\"{{shopOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeShop}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:36px;margin-left:-390px;width:780px;max-height:728px;overflow:auto;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:26px;display:flex;flex-direction:column;gap:14px\">\n    <div style=\"display:flex;align-items:center;justify-content:space-between\"><h2 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:0;font-weight:600\">Boutique des récompenses</h2><button onClick=\"{{closeShop}}\" aria-label=\"Fermer\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button></div>\n    <div style=\"font-size:14px;color:{{th.muted}}\">Chaque défi rapporte des étoiles dans la cagnotte de chacun. On les échange ici contre une récompense.</div>\n    <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px\">\n      <sc-for list=\"{{shopMembers}}\" as=\"m\" hint-placeholder-count=\"4\">\n        <div style=\"background:{{th.soft}};border-radius:18px;padding:12px 14px;display:flex;align-items:center;gap:12px\">\n          <span style=\"width:40px;height:40px;border-radius:50%;background:{{m.tint}};color:#17262C;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{m.initial}}</span>\n          <div style=\"flex:1;min-width:0\"><div style=\"font-weight:700;font-size:16px\">{{m.name}} · {{m.wallet}} ★</div><div style=\"font-size:12px;color:{{th.muted}}\">{{m.badgeLine}}</div></div>\n          <sc-if value=\"{{m.hasStreak}}\" hint-placeholder-val=\"{{false}}\"><span style=\"display:flex;align-items:center;gap:3px;color:#C2410C;font-weight:700;font-size:14px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z\"/></svg>{{m.streak}} j</span></sc-if>\n        </div>\n      </sc-for>\n    </div>\n    <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">RÉCOMPENSES</div>\n    <sc-for list=\"{{shopR}}\" as=\"w\" hint-placeholder-count=\"4\">\n      <div style=\"border-bottom:1px solid {{th.soft}};padding-bottom:10px;display:flex;flex-direction:column;gap:8px\">\n        <div style=\"display:flex;align-items:center;gap:12px\">\n          <span style=\"flex:1;font-weight:600;font-size:16px\">{{w.label}}</span>\n          <span style=\"font-weight:700;font-size:15px\">{{w.cost}} ★</span>\n          <button onClick=\"{{w.choose}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:{{th.accent}};color:#17262C;font-weight:700\">Échanger</button>\n          <button onClick=\"{{w.remove}}\" aria-label=\"Supprimer {{w.label}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:{{th.soft}};color:{{th.text}};display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n        </div>\n        <sc-if value=\"{{w.open}}\" hint-placeholder-val=\"{{false}}\"><div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center\"><span style=\"font-size:13px;color:{{th.muted}};font-weight:600\">Pour qui ?</span><sc-for list=\"{{w.buyers}}\" as=\"b\" hint-placeholder-count=\"4\"><button onClick=\"{{b.buy}}\" style=\"{{b.style}}\">{{b.name}}</button></sc-for></div></sc-if>\n      </div>\n    </sc-for>\n    <div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap\">\n      <label for=\"new-rw\" style=\"position:absolute;left:-9999px\">Nouvelle récompense</label>\n      <input id=\"new-rw\" value=\"{{newReward}}\" onChange=\"{{onNewReward}}\" placeholder=\"Nouvelle récompense…\" style=\"height:48px;border:0;border-radius:14px;background:{{th.soft}};padding:0 14px;font-size:15px;color:{{th.text}};min-width:0;flex:1\">\n      <sc-for list=\"{{rewardCosts}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for>\n      <button onClick=\"{{addReward}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600;height:48px\">Ajouter</button>\n    </div>\n    <sc-if value=\"{{hasRedeemed}}\" hint-placeholder-val=\"{{false}}\">\n      <div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:{{th.muted}}\">DERNIERS ÉCHANGES</div>\n      <sc-for list=\"{{redeemedList}}\" as=\"g\" hint-placeholder-count=\"3\"><div style=\"display:flex;justify-content:space-between;font-size:14px\"><span>{{g.text}}</span><span style=\"color:{{th.muted}}\">−{{g.cost}} ★</span></div></sc-for>\n    </sc-if>\n  </div>\n</sc-if>\n<sc-if value=\"{{aisleOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{closeAisles}}\" aria-label=\"Fermer\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;background:rgba(23,38,43,0.5)\"></button>\n  <div class=\"popA\" style=\"position:absolute;left:50%;top:60px;margin-left:-250px;width:500px;background:{{th.card}};color:{{th.text}};border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:8px\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">Ordre des rayons</h2>\n    <div style=\"font-size:13px;color:{{th.muted}};margin-bottom:4px\">Rangez les rayons dans l'ordre de votre magasin : la liste suivra votre parcours.</div>\n    <sc-for list=\"{{aisleRows}}\" as=\"a\" hint-placeholder-count=\"8\">\n      <div style=\"display:flex;align-items:center;gap:10px;min-height:50px\">\n        <span style=\"width:26px;font-weight:700;color:{{th.muted}}\">{{a.n}}</span>\n        <span style=\"width:30px;height:30px;border-radius:10px;background:{{a.tint}};display:flex;align-items:center;justify-content:center\"><span style=\"width:10px;height:10px;border-radius:50%;background:{{a.color}}\"></span></span>\n        <span style=\"flex:1;font-weight:600;font-size:15px\">{{a.name}}</span>\n        <button onClick=\"{{a.up}}\" aria-label=\"Monter {{a.name}}\" style=\"{{a.upStyle}}\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 15l6-6 6 6\"/></svg></button>\n        <button onClick=\"{{a.down}}\" aria-label=\"Descendre {{a.name}}\" style=\"{{a.downStyle}}\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 9l6 6 6-6\"/></svg></button>\n      </div>\n    </sc-for>\n    <div style=\"display:flex;justify-content:flex-end;margin-top:6px\"><button onClick=\"{{closeAisles}}\" style=\"height:52px;padding:0 22px;border:0;border-radius:16px;background:{{th.primary}};color:#fff;font-weight:600\">Terminé</button></div>\n  </div>\n</sc-if>\n<sc-if value=\"{{isVeille}}\" hint-placeholder-val=\"{{false}}\">\n  <button onClick=\"{{goHome}}\" aria-label=\"Toucher pour réveiller\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;border:0;padding:0;background:{{slide.sky}};color:#fff;text-align:left;overflow:hidden\">\n    <sc-if value=\"{{veillePhoto}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{veilleImg}}\" alt=\"\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;width:100%;height:100%;object-fit:cover\"></sc-if>\n    <sc-if value=\"{{veilleIllus}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 1280 800\" preserveAspectRatio=\"xMidYMid slice\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;width:100%;height:100%\" aria-hidden=\"true\">\n      <rect width=\"1280\" height=\"800\" fill=\"{{slide.sky}}\"/>\n      <circle cx=\"930\" cy=\"250\" r=\"90\" fill=\"{{slide.sun}}\"/>\n      <polygon points=\"0,520 180,360 340,470 520,300 720,480 900,340 1100,470 1280,380 1280,800 0,800\" fill=\"{{slide.m1}}\"/>\n      <polygon points=\"0,610 220,480 420,580 640,450 860,590 1060,500 1280,580 1280,800 0,800\" fill=\"{{slide.m2}}\"/>\n      <polygon points=\"0,690 300,600 620,670 940,610 1280,680 1280,800 0,800\" fill=\"{{slide.m3}}\"/>\n    </svg></sc-if>\n    <div style=\"position:absolute;top:32px;left:40px;display:flex;align-items:center;gap:12px\">\n      <span style=\"background:rgba(23,38,43,0.55);border-radius:14px;padding:8px 14px;font-size:14px;font-weight:500\">{{veilleCaption}}</span>\n      <span style=\"display:flex;gap:6px\"><sc-for list=\"{{dots}}\" as=\"dt\" hint-placeholder-count=\"3\"><span style=\"{{dt.style}}\"></span></sc-for></span>\n    </div>\n    <div style=\"position:absolute;left:48px;bottom:44px\">\n      <div style=\"font-family:Outfit,sans-serif;font-size:150px;font-weight:600;line-height:0.9;letter-spacing:-4px;text-shadow:0 2px 24px rgba(0,0,0,0.45)\">{{clock}}</div>\n      <div style=\"font-size:24px;font-weight:500;margin-top:12px;text-transform:capitalize;text-shadow:0 1px 12px rgba(0,0,0,0.5)\">{{dateLabel}}</div>\n    </div>\n    <sc-if value=\"{{veilleMenu}}\" hint-placeholder-val=\"{{true}}\">\n    <div style=\"position:absolute;right:48px;bottom:48px;width:330px;background:rgba(23,38,43,0.6);border-radius:24px;padding:20px 22px;display:flex;flex-direction:column;gap:12px\">\n      <div><div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#D5DEDF\">CE SOIR</div><div style=\"font-size:20px;font-weight:600\">{{tonight.t}}</div></div>\n      <div><div style=\"font-size:12px;font-weight:700;letter-spacing:1.5px;color:#D5DEDF\">PROCHAIN</div><div style=\"font-size:20px;font-weight:600\">{{nextEvt}}</div></div>\n      <div style=\"font-size:13px;color:#D5DEDF\">Touchez l'écran pour revenir</div>\n    </div>\n    </sc-if>\n  </button>\n</sc-if>\n\n\n<sc-if value=\"{{hasReminder}}\" hint-placeholder-val=\"{{false}}\"><div class=\"popA\" role=\"alert\" style=\"position:absolute;left:50%;top:18px;margin-left:-260px;width:520px;background:{{th.accent}};color:#17262C;border-radius:22px;padding:14px 16px;display:flex;align-items:center;gap:14px;box-shadow:0 14px 34px rgba(0,0,0,0.25);z-index:20\"><span style=\"width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,0.55);display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8\"/><path d=\"M10 20a2 2 0 0 0 4 0\"/></svg></span><div style=\"flex:1;min-width:0\"><div style=\"font-size:12px;font-weight:800;letter-spacing:1.2px\">{{remTitle}}</div><div style=\"font-size:17px;font-weight:700\">{{remText}}</div></div><button onClick=\"{{dismissRem}}\" style=\"height:44px;padding:0 16px;border:0;border-radius:14px;background:#17262B;color:#FFFFFF;font-weight:700\">OK</button></div></sc-if>\n<sc-if value=\"{{showConfetti}}\" hint-placeholder-val=\"{{false}}\"><div aria-hidden=\"true\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;pointer-events:none;overflow:hidden\"><sc-for list=\"{{confetti}}\" as=\"c\" hint-placeholder-count=\"0\"><span class=\"confetti\" style=\"{{c.style}}\"></span></sc-for></div></sc-if>\n<sc-if value=\"{{hasToast}}\" hint-placeholder-val=\"{{false}}\"><div class=\"toast\" role=\"status\" style=\"position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:#17262B;color:#FFFFFF;border:1px solid rgba(255,255,255,0.18);border-radius:20px;padding:14px 22px;font-weight:600;font-size:16px;display:flex;align-items:center;gap:10px;box-shadow:0 12px 30px rgba(0,0,0,0.25);white-space:nowrap\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"{{th.accent}}\" aria-hidden=\"true\"><path d=\"M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z\"/></svg>{{toast}}</div></sc-if>\n</div>\n";
const PHONE = "<div class=\"ph\" style=\"--card:{{th.card}};--soft:{{th.soft}};--text:{{th.text}};--muted:{{th.muted}};--primary:{{th.primary}};--accent:{{th.accent}}\">\n<header class=\"ph-head\">\n  <div style=\"min-width:0\">\n    <sc-if value=\"{{pSub}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{pBack}}\" style=\"border:0;background:transparent;color:var(--muted);font-weight:600;font-size:14px;padding:0 0 2px;display:flex;align-items:center;gap:2px;height:28px\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 6l-6 6 6 6\"/></svg>Plus</button></sc-if>\n    <sc-if value=\"{{pNoSub}}\" hint-placeholder-val=\"{{true}}\"><div style=\"font-size:13px;color:var(--muted);font-weight:500;text-transform:capitalize\">{{dateLabel}}</div></sc-if>\n    <h1 style=\"font-family:Outfit,sans-serif;font-size:26px;margin:2px 0 0;font-weight:600;letter-spacing:-0.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\">{{pTitle}}</h1>\n  </div>\n  <div style=\"text-align:right;flex-shrink:0\">\n    <div style=\"font-family:Outfit,sans-serif;font-size:26px;font-weight:600;line-height:1\">{{clock}}</div>\n    <sc-if value=\"{{hasWeather}}\" hint-placeholder-val=\"{{false}}\"><div class=\"mut\" style=\"margin-top:4px\">{{wTemp}} · {{wLabel}}</div></sc-if>\n  </div>\n</header>\n\n<main class=\"ph-main\">\n\n<sc-if value=\"{{pIsHome}}\" hint-placeholder-val=\"{{true}}\">\n  <button onClick=\"{{openTonight}}\" style=\"border:0;text-align:left;background:{{tonight.bg}};color:#17262C;border-radius:22px;padding:14px;display:flex;align-items:center;gap:14px\">\n    <sc-if value=\"{{tonight.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{tonight.img}}\" alt=\"\" style=\"width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid #fff;flex-shrink:0\"></sc-if><sc-if value=\"{{tonight.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"76\" height=\"76\" aria-hidden=\"true\" style=\"flex-shrink:0\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{tonight.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{tonight.c2}}\"/><circle cx=\"71\" cy=\"67\" r=\"6\" fill=\"{{tonight.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{tonight.c3}}\"/></svg></sc-if>\n    <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-size:11px;font-weight:700;letter-spacing:1.4px;color:#4A3B2A\">CE SOIR</span><span style=\"display:block;font-family:Outfit,sans-serif;font-size:21px;font-weight:600;line-height:1.2\">{{tonight.t}}</span><span style=\"display:block;font-size:13px;color:#4A3B2A;margin-top:2px\">{{tonight.time}} · {{servings}} pers.</span></span>\n    <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 6l6 6-6 6\"/></svg>\n  </button>\n  <section class=\"pc\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2>Aujourd'hui</h2><span class=\"mut\">{{todayCount}} événements</span></div>\n    <sc-for list=\"{{events}}\" as=\"e\" hint-placeholder-count=\"3\">\n      <div class=\"row\">\n        <div style=\"width:48px;font-weight:700;font-size:14px\">{{e.time}}</div>\n        <div style=\"width:30px;height:30px;border-radius:50%;background:{{e.tint}};color:#17262C;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{e.initial}}</div>\n        <div style=\"min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{e.title}}</div><div class=\"mut\" style=\"font-size:12px\">{{e.sub}}</div></div>\n      </div>\n    </sc-for>\n    <sc-if value=\"{{noToday}}\" hint-placeholder-val=\"{{false}}\"><div class=\"mut\">Rien de prévu aujourd'hui.</div></sc-if>\n  </section>\n  <sc-if value=\"{{defisOn}}\" hint-placeholder-val=\"{{true}}\">\n  <section class=\"pc\" style=\"background:var(--primary);color:#fff\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2>{{pDefisTitle}}</h2><button onClick=\"{{openShop}}\" style=\"height:40px;padding:0 12px;border:0;border-radius:12px;background:rgba(255,255,255,0.12);color:#fff;font-weight:600;font-size:13px\">Boutique ★</button></div>\n    <div class=\"chips\"><sc-for list=\"{{board}}\" as=\"m\" hint-placeholder-count=\"4\"><span style=\"background:rgba(255,255,255,0.1);border-radius:12px;padding:6px 10px;font-size:13px;font-weight:600\">{{m.name}} · {{m.pts}} ★<sc-if value=\"{{m.hasStreak}}\" hint-placeholder-val=\"{{false}}\"> · {{m.streak}}</sc-if></span></sc-for></div>\n    <sc-for list=\"{{pTasks}}\" as=\"t\" hint-placeholder-count=\"4\">\n      <button onClick=\"{{t.toggle}}\" style=\"display:flex;align-items:center;gap:12px;width:100%;min-height:52px;border:0;border-radius:16px;background:rgba(255,255,255,0.07);color:#fff;padding:8px 12px;text-align:left\">\n        <span style=\"{{t.box}}\"><sc-if value=\"{{t.done}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#17262B\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if></span>\n        <span style=\"flex:1;min-width:0\"><span style=\"{{t.textStyle}}\">{{t.label}}</span><span style=\"display:block;font-size:12px;color:#B9C6C9\">{{t.whoLabel}}</span></span>\n        <span style=\"font-weight:700;color:{{th.accent}};font-size:14px\">+{{t.pts}} ★</span>\n      </button>\n    </sc-for>\n  </section>\n  </sc-if>\n  <button onClick=\"{{goCourses}}\" class=\"pc\" style=\"border:0;text-align:left;flex-direction:row;align-items:center;color:var(--text);gap:14px\">\n    <span style=\"width:44px;height:44px;border-radius:14px;background:var(--soft);display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6\"/><circle cx=\"10\" cy=\"20\" r=\"1.4\"/><circle cx=\"17\" cy=\"20\" r=\"1.4\"/></svg></span>\n    <span style=\"flex:1\"><span style=\"display:block;font-weight:600;font-size:16px\">Courses</span><span class=\"mut\" style=\"display:block\">{{remaining}} à acheter</span></span>\n    <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 6l6 6-6 6\"/></svg>\n  </button>\n</sc-if>\n\n<sc-if value=\"{{pIsCourses}}\" hint-placeholder-val=\"{{false}}\">\n  <div class=\"row\">\n    <label for=\"p-add\" class=\"sr\">Ajouter un article</label>\n    <input id=\"p-add\" class=\"inp\" value=\"{{draft}}\" onChange=\"{{onDraft}}\" onKeyDown=\"{{onKey}}\" placeholder=\"Ajouter un article…\">\n    <button onClick=\"{{voiceAdd}}\" aria-label=\"Dicter des articles\" aria-pressed=\"{{listening2}}\" style=\"{{micAddStyle}};width:48px;height:48px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/></svg></button>\n    <button onClick=\"{{addDraft}}\" class=\"btn btn-p\">Ajouter</button>\n  </div>\n  <div class=\"chips\"><sc-for list=\"{{usual}}\" as=\"u\" hint-placeholder-count=\"4\"><button onClick=\"{{u.add}}\" class=\"btn\" style=\"height:40px;padding:0 14px;font-size:14px;background:var(--card);color:var(--text)\">+ {{u.label}}</button></sc-for></div>\n  <div class=\"row\" style=\"justify-content:space-between;min-height:40px\">\n    <span class=\"mut\">{{remaining}} à acheter · {{inCart}} au panier</span>\n    <sc-if value=\"{{hasOpen}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{shareList}}\" class=\"btn\" style=\"height:40px;padding:0 14px;background:var(--card);color:var(--text);font-size:14px;margin-left:auto;margin-right:8px\">Partager</button></sc-if>\n    <sc-if value=\"{{hasCart}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{clearCart}}\" class=\"btn\" style=\"height:40px;padding:0 14px;background:var(--card);color:var(--text);font-size:14px\">Vider le panier</button></sc-if>\n  </div>\n  <sc-for list=\"{{pCats}}\" as=\"c\" hint-placeholder-count=\"3\">\n    <section class=\"pc\" style=\"gap:2px\">\n      <div class=\"row\" style=\"margin-bottom:4px\">\n        <span style=\"width:30px;height:30px;border-radius:10px;background:{{c.tint}};display:flex;align-items:center;justify-content:center\"><span style=\"width:10px;height:10px;border-radius:50%;background:{{c.color}}\"></span></span>\n        <h2 style=\"flex:1\">{{c.name}}</h2><span class=\"mut\">{{c.left}}</span>\n      </div>\n      <sc-for list=\"{{c.items}}\" as=\"it\" hint-placeholder-count=\"4\">\n        <button onClick=\"{{it.toggle}}\" style=\"display:flex;align-items:center;gap:12px;min-height:48px;border:0;background:transparent;padding:4px 2px;text-align:left;color:var(--text)\">\n          <span style=\"{{it.box}}\"><sc-if value=\"{{it.done}}\" hint-placeholder-val=\"{{false}}\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></sc-if></span>\n          <span style=\"flex:1;min-width:0\"><span style=\"{{it.textStyle}}\">{{it.label}}</span><sc-if value=\"{{it.tag}}\" hint-placeholder-val=\"{{false}}\"><span style=\"display:block;font-size:11px;color:var(--muted)\">pour : {{it.tag}}</span></sc-if></span>\n          <span class=\"mut\">{{it.qty}}</span>\n        </button>\n      </sc-for>\n    </section>\n  </sc-for>\n  <sc-if value=\"{{noCats}}\" hint-placeholder-val=\"{{false}}\"><div class=\"pc mut\" style=\"text-align:center\">La liste est vide. Bravo !</div></sc-if>\n</sc-if>\n\n<sc-if value=\"{{pIsRepas}}\" hint-placeholder-val=\"{{false}}\">\n  <div class=\"row\">\n    <button onClick=\"{{openLibrary}}\" class=\"btn\" style=\"flex:1;padding:0 8px;background:var(--card);color:var(--text)\">Recettes</button><button onClick=\"{{openGen}}\" class=\"btn btn-a\" style=\"flex:1;padding:0 8px\">Menus auto</button>\n    <button onClick=\"{{weekCourses}}\" class=\"btn btn-p\" style=\"flex:1;padding:0 8px\">Courses</button>\n  </div>\n  <div class=\"mut\">{{weekLabel}}</div>\n  <sc-for list=\"{{pDays}}\" as=\"d\" hint-placeholder-count=\"7\">\n    <section class=\"pc\" style=\"{{d.pStyle}}\">\n      <div class=\"row\" style=\"justify-content:space-between\"><h2>{{d.long}}</h2><sc-if value=\"{{d.today}}\" hint-placeholder-val=\"{{false}}\"><span style=\"background:var(--accent);color:#17262C;border-radius:10px;padding:3px 10px;font-size:12px;font-weight:700\">Aujourd'hui</span></sc-if></div>\n      <button onClick=\"{{d.openMidi}}\" aria-label=\"Recette : {{d.midi.t}}\" style=\"border:0;background:{{d.midi.bg}};color:#17262C;border-radius:16px;padding:8px 12px;display:flex;align-items:center;gap:12px;text-align:left;min-height:60px\">\n        <sc-if value=\"{{d.midi.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{d.midi.img}}\" alt=\"\" style=\"width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0\"></sc-if><sc-if value=\"{{d.midi.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"44\" height=\"44\" aria-hidden=\"true\" style=\"flex-shrink:0\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{d.midi.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{d.midi.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{d.midi.c3}}\"/></svg></sc-if>\n        <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-size:11px;font-weight:700;letter-spacing:1.3px;color:#4A3B2A\">MIDI</span><span style=\"display:block;font-weight:600;font-size:15px\">{{d.midi.t}}</span></span>\n        <span style=\"font-size:12px;color:#4A3B2A\">{{d.midi.time}}</span>\n      </button>\n      <button onClick=\"{{d.openSoir}}\" aria-label=\"Recette : {{d.soir.t}}\" style=\"border:0;background:{{d.soir.bg}};color:#17262C;border-radius:16px;padding:8px 12px;display:flex;align-items:center;gap:12px;text-align:left;min-height:60px\">\n        <sc-if value=\"{{d.soir.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{d.soir.img}}\" alt=\"\" style=\"width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0\"></sc-if><sc-if value=\"{{d.soir.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"44\" height=\"44\" aria-hidden=\"true\" style=\"flex-shrink:0\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{d.soir.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{d.soir.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{d.soir.c3}}\"/></svg></sc-if>\n        <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-size:11px;font-weight:700;letter-spacing:1.3px;color:#4A3B2A\">SOIR</span><span style=\"display:block;font-weight:600;font-size:15px\">{{d.soir.t}}</span></span>\n        <span style=\"font-size:12px;color:#4A3B2A\">{{d.soir.time}}</span>\n      </button>\n    </section>\n  </sc-for>\n</sc-if>\n\n<sc-if value=\"{{pIsAgenda}}\" hint-placeholder-val=\"{{false}}\">\n  <div class=\"row\" style=\"justify-content:space-between;gap:6px\">\n    <button onClick=\"{{agPrev}}\" aria-label=\"Semaine précédente\" class=\"btn btn-s\" style=\"width:44px;height:44px;padding:0;font-size:22px\">‹</button>\n    <div style=\"flex:1;text-align:center;min-width:0\"><div style=\"font-weight:700;font-size:15px\">{{agRel}}</div><div class=\"mut\" style=\"font-size:12px\">{{agLabel}}</div></div>\n    <button onClick=\"{{agNext}}\" aria-label=\"Semaine suivante\" class=\"btn btn-s\" style=\"width:44px;height:44px;padding:0;font-size:22px\">›</button>\n  </div>\n  <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">\n    <sc-if value=\"{{agNotNow}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{agToday}}\" class=\"btn btn-s\" style=\"height:44px\">Aujourd'hui</button></sc-if>\n    <label class=\"btn btn-s\" style=\"height:44px;position:relative;overflow:hidden;display:flex;align-items:center\">Choisir une date<input type=\"date\" value=\"{{agDate}}\" onChange=\"{{onAgDate}}\" style=\"position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;border:0\"></label>\n    <button onClick=\"{{openAddEvt}}\" class=\"btn btn-p\" style=\"height:44px;margin-left:auto\">+ Événement</button>\n  </div>\n  <div ontouchstart=\"{{agTs}}\" ontouchmove=\"{{agTm}}\" ontouchend=\"{{agTe}}\" style=\"touch-action:pan-y;display:flex;flex-direction:column;gap:12px\">\n  <sc-for list=\"{{pAgenda}}\" as=\"d\" hint-placeholder-count=\"7\">\n    <section class=\"pc\" style=\"{{d.pStyle}}\">\n      <div class=\"row\" style=\"justify-content:space-between\"><h2>{{d.long}}</h2><sc-if value=\"{{d.today}}\" hint-placeholder-val=\"{{false}}\"><span style=\"background:var(--accent);color:#17262C;border-radius:10px;padding:3px 10px;font-size:12px;font-weight:700\">Aujourd'hui</span></sc-if></div>\n      <sc-for list=\"{{d.events}}\" as=\"e\" hint-placeholder-count=\"2\">\n        <button onClick=\"{{e.pick}}\" style=\"border:0;text-align:left;background:{{e.tint}};color:#17262C;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:12px;min-height:52px\">\n          <span style=\"font-weight:700;font-size:14px;width:46px;flex-shrink:0\">{{e.time}}</span>\n          <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-weight:600;font-size:15px\">{{e.title}}</span><span style=\"display:block;font-size:12px;color:#454C4F\">{{e.sub}}</span></span>\n          <span style=\"width:28px;height:28px;border-radius:50%;background:#FFFFFF;border:2px solid {{e.color}};font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{e.initial}}</span>\n        </button>\n      </sc-for>\n      <sc-if value=\"{{d.empty}}\" hint-placeholder-val=\"{{false}}\"><div class=\"mut\">Rien de prévu</div></sc-if>\n    </section>\n  </sc-for>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{pIsPlus}}\" hint-placeholder-val=\"{{false}}\">\n  <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px\">\n    <button onClick=\"{{goFrigo}}\" class=\"pc tile\"><span class=\"ic\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2.5\"/><path d=\"M6 10h12M9.5 5.5v2M9.5 13v3\"/></svg></span><h2>Frigo</h2><span class=\"mut\">{{urgentCount}} à consommer vite</span></button>\n    <button onClick=\"{{goFamille}}\" class=\"pc tile\"><span class=\"ic\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z\"/></svg></span><h2>Famille</h2><span class=\"mut\">{{noteCount}}</span></button>\n    <button onClick=\"{{goMaison}}\" class=\"pc tile\"><span class=\"ic\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/></svg></span><h2>Maison</h2><span class=\"mut\">{{binHint}}</span></button>\n    <button onClick=\"{{goSettings}}\" class=\"pc tile\"><span class=\"ic\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h10M20 6h0M4 12h4M14 12h6M4 18h12\"/><circle cx=\"17\" cy=\"6\" r=\"2.2\"/><circle cx=\"11\" cy=\"12\" r=\"2.2\"/><circle cx=\"19\" cy=\"18\" r=\"2.2\"/></svg></span><h2>Réglages</h2><span class=\"mut\">Famille, thème, saisons</span></button>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{pIsFrigo}}\" hint-placeholder-val=\"{{false}}\">\n  <div class=\"row\">\n    <label for=\"p-food\" class=\"sr\">Ajouter un produit</label>\n    <input id=\"p-food\" class=\"inp\" value=\"{{fridgeDraft}}\" onChange=\"{{onFridgeDraft}}\" onKeyDown=\"{{onFridgeKey}}\" placeholder=\"Ajouter un produit…\">\n    <button onClick=\"{{addFood}}\" class=\"btn btn-p\">Ajouter</button>\n  </div>\n  <div class=\"chips\"><sc-for list=\"{{zoneChips}}\" as=\"z\" hint-placeholder-count=\"3\"><button onClick=\"{{z.pick}}\" style=\"{{z.style}}\">{{z.name}}</button></sc-for></div>\n  <sc-if value=\"{{hasIdeas}}\" hint-placeholder-val=\"{{false}}\">\n  <section class=\"pc\" style=\"background:var(--primary);color:#fff\">\n    <h2>Idées anti-gaspi</h2>\n    <sc-for list=\"{{ideas}}\" as=\"m\" hint-placeholder-count=\"2\">\n      <div class=\"row\">\n        <span style=\"width:48px;height:48px;border-radius:14px;background:{{m.bg}};display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg viewBox=\"0 0 120 120\" width=\"40\" height=\"40\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{m.c}}\"/><circle cx=\"66\" cy=\"49\" r=\"5\" fill=\"{{m.c3}}\"/></svg></span>\n        <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-weight:600;font-size:15px\">{{m.t}}</span><span style=\"display:block;font-size:12px;color:{{th.accent}};font-weight:600\">{{m.hitsLabel}}</span></span>\n        <button onClick=\"{{m.tonightBtn}}\" class=\"btn btn-a\" style=\"height:44px;padding:0 12px;font-size:13px\">Ce soir</button>\n      </div>\n    </sc-for>\n  </section>\n  </sc-if>\n  <sc-for list=\"{{zones}}\" as=\"z\" hint-placeholder-count=\"3\">\n    <section class=\"pc\" style=\"gap:0\">\n      <div class=\"row\" style=\"margin-bottom:4px\"><h2 style=\"flex:1\">{{z.name}}</h2><span class=\"mut\">{{z.count}}</span></div>\n      <sc-for list=\"{{z.items}}\" as=\"f\" hint-placeholder-count=\"3\">\n        <div class=\"row\" style=\"padding:8px 0;border-bottom:1px solid var(--soft)\">\n          <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{f.name}}</div><span style=\"{{f.badgeStyle}}\">{{f.badge}}</span></div>\n          <button onClick=\"{{f.use}}\" aria-label=\"{{f.useLabel}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--text);display:flex;align-items:center;justify-content:center;flex-shrink:0\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12l5 5 9-10\"/></svg></button>\n        </div>\n      </sc-for>\n      <sc-if value=\"{{z.empty}}\" hint-placeholder-val=\"{{false}}\"><div class=\"mut\" style=\"padding:8px 0\">Vide pour l'instant</div></sc-if>\n    </section>\n  </sc-for>\n</sc-if>\n\n<sc-if value=\"{{pIsFamille}}\" hint-placeholder-val=\"{{false}}\">\n  <section class=\"pc\">\n    <div class=\"row\">\n      <label for=\"p-note\" class=\"sr\">Nouveau mot</label>\n      <input id=\"p-note\" class=\"inp\" value=\"{{noteDraft}}\" onChange=\"{{onNoteDraft}}\" onKeyDown=\"{{onNoteKey}}\" placeholder=\"Un mot doux, un rappel…\">\n      <button onClick=\"{{addNote}}\" class=\"btn btn-a\">Épingler</button>\n    </div>\n    <div class=\"chips\"><sc-for list=\"{{noteWho}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n  </section>\n  <sc-for list=\"{{pNotes}}\" as=\"n\" hint-placeholder-count=\"3\">\n    <div class=\"popA\" style=\"{{n.pStyle}}\">\n      <p style=\"margin:0;font-family:Outfit,sans-serif;font-size:18px;line-height:1.3;font-weight:500\">{{n.text}}</p>\n      <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-size:13px;font-weight:600\">{{n.who}}</span><button onClick=\"{{n.like}}\" aria-label=\"{{n.likeLabel}}\" style=\"height:40px;padding:0 12px;border:0;border-radius:20px;background:rgba(255,255,255,0.75);color:#B3261E;font-weight:700;display:flex;align-items:center;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 21s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 10c0 6.1-8 11-8 11z\"/></svg>{{n.likes}}</button></div>\n    </div>\n  </sc-for>\n  <section class=\"pc\">\n    <h2>Qui est où ?</h2>\n    <sc-for list=\"{{whoStatus}}\" as=\"w\" hint-placeholder-count=\"4\">\n      <div class=\"row\" style=\"min-height:44px\">\n        <span style=\"width:32px;height:32px;border-radius:50%;background:{{w.tint}};color:#17262C;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{w.initial}}</span>\n        <span style=\"flex:1;font-weight:600;font-size:15px\">{{w.name}}</span>\n        <button onClick=\"{{w.cycle}}\" aria-label=\"Changer le statut de {{w.name}} : {{w.label}}\" style=\"height:40px;padding:0 12px;border:0;border-radius:20px;background:var(--soft);color:var(--text);font-weight:600;font-size:13px;display:flex;align-items:center;gap:8px\"><span style=\"width:10px;height:10px;border-radius:50%;background:{{w.dot}}\"></span>{{w.label}}</button>\n      </div>\n    </sc-for>\n  </section>\n</sc-if>\n\n<sc-if value=\"{{pIsMaison}}\" hint-placeholder-val=\"{{false}}\">\n  <section class=\"pc\">\n    <h2>Poubelles</h2>\n    <sc-for list=\"{{bins}}\" as=\"b\" hint-placeholder-count=\"3\">\n      <div class=\"row\" style=\"min-height:48px\">\n        <span style=\"width:32px;height:32px;border-radius:10px;background:{{b.color}};flex-shrink:0\"></span>\n        <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{b.name}}</div><div style=\"{{b.whenStyle}}\">{{b.when}}</div></div>\n        <sc-if value=\"{{b.out}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{b.toggle}}\" style=\"{{b.btnStyle}}\">{{b.btnLabel}}</button></sc-if>\n      </div>\n    </sc-for>\n  </section>\n  <section class=\"pc\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2>Notre husky</h2><span class=\"mut\">{{walkCount}}/3 promenades</span></div>\n    <div class=\"lbl\">PROMENADES</div>\n    <div class=\"row\" style=\"gap:8px\"><sc-for list=\"{{walks}}\" as=\"w\" hint-placeholder-count=\"3\"><button onClick=\"{{w.toggle}}\" aria-pressed=\"{{w.pressed}}\" style=\"{{w.style}}\">{{w.label}}</button></sc-for></div>\n    <div class=\"lbl\">GAMELLE</div>\n    <div class=\"row\" style=\"gap:8px\"><sc-for list=\"{{bowls}}\" as=\"w\" hint-placeholder-count=\"2\"><button onClick=\"{{w.toggle}}\" aria-pressed=\"{{w.pressed}}\" style=\"{{w.style}}\">{{w.label}}</button></sc-for></div>\n    <div class=\"row\"><span style=\"flex:1;font-weight:600;font-size:15px\">Croquettes : ~{{kibble}} jours</span><button onClick=\"{{addKibble}}\" class=\"btn btn-s\" style=\"height:44px;font-size:13px;padding:0 12px\">Aux courses</button></div>\n  </section>\n  <section class=\"pc\">\n    <h2>Entretien</h2>\n    <sc-for list=\"{{maint}}\" as=\"e\" hint-placeholder-count=\"4\">\n      <div class=\"row\" style=\"padding:4px 0\">\n        <div style=\"flex:1;min-width:0\">\n          <div class=\"row\" style=\"justify-content:space-between;gap:8px\"><span style=\"font-weight:600;font-size:14px\">{{e.label}}</span><span style=\"{{e.infoStyle}}\">{{e.info}}</span></div>\n          <div style=\"height:6px;border-radius:6px;background:var(--soft);margin-top:6px;overflow:hidden\"><div style=\"{{e.bar}}\"></div></div>\n        </div>\n        <button onClick=\"{{e.doit}}\" aria-label=\"{{e.doLabel}}\" class=\"btn btn-s\" style=\"height:40px;padding:0 12px;font-size:13px\">Fait</button>\n      </div>\n    </sc-for>\n  </section>\n</sc-if>\n\n<sc-if value=\"{{pIsSettings}}\" hint-placeholder-val=\"{{false}}\">\n  <section class=\"pc\">\n    <h2>Ce téléphone est à…</h2>\n    <div class=\"mut\">Vos mots, événements et défis vous seront attribués automatiquement.</div>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{meChips}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n  </section>\n  <section class=\"pc\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2>Membres</h2><span class=\"mut\">{{memberCount}}</span></div>\n    <sc-for list=\"{{setMembers}}\" as=\"m\" hint-placeholder-count=\"4\">\n      <div class=\"row\" style=\"min-height:48px\">\n        <span style=\"width:38px;height:38px;border-radius:50%;background:{{m.tint}};color:#17262C;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{m.initial}}</span>\n        <div style=\"flex:1;min-width:0\"><div style=\"font-weight:600;font-size:15px\">{{m.name}}</div><div class=\"mut\" style=\"font-size:12px\">{{m.role}}</div></div>\n        <button onClick=\"{{m.remove}}\" aria-label=\"Retirer {{m.name}}\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--text);display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n      </div>\n    </sc-for>\n    <div class=\"row\">\n      <label for=\"p-member\" class=\"sr\">Prénom</label>\n      <input id=\"p-member\" class=\"inp\" value=\"{{newName}}\" onChange=\"{{onNewName}}\" placeholder=\"Prénom…\">\n      <button onClick=\"{{addMember}}\" class=\"btn btn-a\">Ajouter</button>\n    </div>\n    <div class=\"row\" style=\"flex-wrap:wrap;gap:8px\"><sc-for list=\"{{swatches}}\" as=\"sw\" hint-placeholder-count=\"6\"><button onClick=\"{{sw.pick}}\" aria-label=\"Couleur {{sw.label}}\" style=\"{{sw.style}}\"></button></sc-for></div>\n    <div class=\"row\" style=\"gap:8px\"><button onClick=\"{{pickParent}}\" style=\"{{roleParent}}\">Parent</button><button onClick=\"{{pickEnfant}}\" style=\"{{roleEnfant}}\">Enfant</button></div>\n  </section>\n  <section class=\"pc\">\n    <h2>Apparence</h2>\n    <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px\"><sc-for list=\"{{palettes}}\" as=\"p\" hint-placeholder-count=\"4\"><button onClick=\"{{p.pick}}\" style=\"{{p.style}}\"><span style=\"display:flex;height:28px;border-radius:8px;overflow:hidden\"><span style=\"flex:2;background:{{p.primary}}\"></span><span style=\"flex:1;background:{{p.accent}}\"></span></span><span style=\"font-size:13px;font-weight:600\">{{p.name}}</span></button></sc-for></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Mode sombre</span><button onClick=\"{{toggleDark}}\" aria-label=\"Mode sombre\" aria-pressed=\"{{darkPressed}}\" style=\"{{darkTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Sons de réussite</span><button onClick=\"{{toggleSounds}}\" aria-label=\"Sons de réussite\" aria-pressed=\"{{soundsPressed}}\" style=\"{{soundsTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><div><div style=\"font-weight:600;font-size:15px\">Thème de saison</div><div class=\"mut\" style=\"font-size:12px\">{{seasonName}}</div></div><button onClick=\"{{toggleSeason}}\" aria-label=\"Thème de saison\" aria-pressed=\"{{seasonPressed}}\" style=\"{{seasonTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><div><div style=\"font-weight:600;font-size:15px\">Effets visuels</div><div class=\"mut\" style=\"font-size:12px\">Neige, guirlandes, feuilles, cœurs…</div></div><button onClick=\"{{toggleFx}}\" aria-label=\"Effets visuels\" aria-pressed=\"{{fxPressed}}\" style=\"{{fxTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><div><div style=\"font-weight:600;font-size:15px\">Mode léger</div><div class=\"mut\" style=\"font-size:12px\">Moins d'animations et d'effets</div></div><button onClick=\"{{toggleLite}}\" aria-label=\"Mode léger\" aria-pressed=\"{{litePressed}}\" style=\"{{liteTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"lbl\">APERÇU DES SAISONS</div>\n    <div class=\"row\" style=\"flex-wrap:wrap;gap:6px\"><sc-for list=\"{{seasonChips}}\" as=\"c\" hint-placeholder-count=\"6\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n  </section>\n  <section class=\"pc\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2>Défis & points</h2><button onClick=\"{{toggleDefis}}\" aria-label=\"Activer les défis\" aria-pressed=\"{{defisPressed}}\" style=\"{{defisTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"gap:6px\"><sc-for list=\"{{goals}}\" as=\"c\" hint-placeholder-count=\"3\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n  </section>\n  <section class=\"pc\">\n    <h2>Partager l'app</h2>\n    <div class=\"row\" style=\"gap:12px;align-items:center\"><img src=\"{{shareQr}}\" alt=\"QR code de l'app\" width=\"110\" height=\"110\" style=\"border-radius:10px;background:#fff;flex-shrink:0;image-rendering:pixelated\"><div class=\"mut\" style=\"font-size:13px\">Fais scanner ce code par un autre appareil, ou envoie le lien. Puis dans Chrome : ⋮ → « Ajouter à l'écran d'accueil ».</div></div>\n    <div class=\"row\" style=\"flex-wrap:wrap;gap:8px\"><button onClick=\"{{shareLink}}\" class=\"btn btn-p\">Partager le lien</button><sc-if value=\"{{canInstall}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{installHere}}\" class=\"btn btn-s\">Installer ici</button></sc-if></div>\n  </section>\n  <section class=\"pc\">\n    <h2>Synchronisation Dropbox</h2>\n    <div class=\"mut\">{{syncStatus}}</div>\n    <sc-if value=\"{{syncNotConnected}}\" hint-placeholder-val=\"{{true}}\">\n      <label for=\"p-dbkey\" class=\"sr\">Clé de l'application Dropbox</label>\n      <input id=\"p-dbkey\" class=\"inp\" style=\"flex:none\" value=\"{{dbKey}}\" onChange=\"{{onDbKey}}\" placeholder=\"Clé de l'application (App key)\">\n      <div class=\"row\" style=\"flex-wrap:wrap;gap:8px\"><button onClick=\"{{connectDropbox}}\" class=\"btn btn-p\">Connecter Dropbox</button><button onClick=\"{{connectManual}}\" class=\"btn btn-s\">Avec un code</button></div>\n      <sc-if value=\"{{syncManual}}\" hint-placeholder-val=\"{{false}}\"><div class=\"row\"><label for=\"p-dbcode\" class=\"sr\">Code Dropbox</label><input id=\"p-dbcode\" class=\"inp\" value=\"{{dbCode}}\" onChange=\"{{onDbCode}}\" placeholder=\"Coller le code\"><button onClick=\"{{submitCode}}\" class=\"btn btn-p\">Valider</button></div></sc-if>\n    </sc-if>\n    <sc-if value=\"{{syncConnected}}\" hint-placeholder-val=\"{{false}}\"><div class=\"row\" style=\"gap:8px;flex-wrap:wrap\"><button onClick=\"{{syncNow}}\" class=\"btn btn-p\">Synchroniser</button><button onClick=\"{{disconnectDropbox}}\" class=\"btn btn-s\">Déconnecter</button></div></sc-if>\n  </section>\n  <section class=\"pc\">\n    <h2>Notifications</h2>\n    <div class=\"mut\">Rendez-vous, poubelles et nouveaux mots, même quand l'app est fermée.</div>\n    <div class=\"row\" style=\"flex-wrap:wrap;gap:8px\"><button onClick=\"{{togglePush}}\" class=\"btn btn-p\">{{pushBtn}}</button><span class=\"mut\">{{pushStatus}}</span></div>\n  </section>\n  <section class=\"pc\">\n    <h2>Agendas Google</h2>\n    <div class=\"mut\">Collez l'« adresse secrète au format iCal » de l'agenda (Google Agenda sur ordinateur → paramètres de l'agenda).</div>\n    <sc-for list=\"{{calRows}}\" as=\"c\" hint-placeholder-count=\"1\"><div class=\"row\"><span style=\"flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\">{{c.label}}</span><button onClick=\"{{c.remove}}\" aria-label=\"Retirer cet agenda\" class=\"btn btn-s\" style=\"width:44px;padding:0\">×</button></div></sc-for>\n    <label for=\"p-cal\" class=\"sr\">Adresse iCal</label><input id=\"p-cal\" class=\"inp\" style=\"flex:none\" value=\"{{calDraft}}\" onChange=\"{{onCalDraft}}\" placeholder=\"https://calendar.google.com/…/basic.ics\">\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{calWhoChips}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n    <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\"><button onClick=\"{{addCal}}\" class=\"btn btn-p\">Ajouter</button><button onClick=\"{{refreshCalsNow}}\" class=\"btn btn-s\">Actualiser</button></div>\n    <div class=\"mut\">{{calStatus}}</div>\n  </section>\n  <section class=\"pc\">\n    <h2>Données d'exemple</h2>\n    <div class=\"mut\">Efface la famille, l'agenda, les défis, les courses et le frigo d'exemple sur ce téléphone.</div>\n    <button onClick=\"{{resetDemo}}\" style=\"{{resetStyle}}\">{{resetLabel}}</button>\n  </section>\n  <section class=\"pc\">\n    <h2>Sauvegarde</h2>\n    <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\"><button onClick=\"{{exportBackup}}\" class=\"btn btn-p\">Exporter</button><label for=\"p-restore\" class=\"btn btn-s\" style=\"display:flex;align-items:center;cursor:pointer\">Restaurer</label><input id=\"p-restore\" type=\"file\" accept=\"application/json,.json\" onChange=\"{{importBackup}}\" class=\"sr\"></div>\n  </section>\n</sc-if>\n</main>\n\n<sc-if value=\"{{fxOn}}\" hint-placeholder-val=\"{{false}}\">\n<div class=\"fx\" aria-hidden=\"true\" style=\"{{fxBox}}\">\n  <sc-if value=\"{{fxGarland}}\" hint-placeholder-val=\"{{false}}\">\n    <svg viewBox=\"0 0 1000 40\" preserveAspectRatio=\"none\" style=\"{{garStyle}}\"><path d=\"{{garPath}}\" stroke=\"#2F4A36\" stroke-width=\"2\" fill=\"none\" vector-effect=\"non-scaling-stroke\"/></svg>\n    <sc-for list=\"{{bulbs}}\" as=\"b\" hint-placeholder-count=\"0\"><span class=\"bulb\" style=\"{{b.style}}\"></span></sc-for>\n  </sc-if>\n  <sc-for list=\"{{fxParts}}\" as=\"p\" hint-placeholder-count=\"0\"><span class=\"{{p.cls}}\" style=\"{{p.style}}\"><sc-if value=\"{{p.svg}}\" hint-placeholder-val=\"{{false}}\"><svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><path d=\"{{p.d}}\" fill=\"{{p.color}}\"/><path d=\"{{p.d2}}\" fill=\"{{p.color2}}\"/></svg></sc-if></span></sc-for>\n  <sc-for list=\"{{bursts}}\" as=\"b\" hint-placeholder-count=\"0\"><span class=\"burst\" style=\"{{b.style}}\"><sc-for list=\"{{b.dots}}\" as=\"d\" hint-placeholder-count=\"0\"><i style=\"{{d.style}}\"></i></sc-for></span></sc-for>\n</div>\n</sc-if>\n\n\n<nav class=\"ph-nav\" aria-label=\"Navigation principale\">\n  <button onClick=\"{{goHome}}\" style=\"{{pNavHome}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"2\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"2\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"2\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"2\"/></svg>Accueil</button>\n  <button onClick=\"{{goCourses}}\" style=\"{{pNavCourses}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6\"/><circle cx=\"10\" cy=\"20\" r=\"1.4\"/><circle cx=\"17\" cy=\"20\" r=\"1.4\"/></svg>Courses</button>\n  <button onClick=\"{{goRepas}}\" style=\"{{pNavRepas}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 3v8a3 3 0 0 0 6 0V3\"/><path d=\"M7 3v18\"/><path d=\"M17 3c-2 2-3 5-3 8h4V21\"/></svg>Menus</button>\n  <button onClick=\"{{goAgenda}}\" style=\"{{pNavAgenda}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>Agenda</button>\n  <button onClick=\"{{goPlus}}\" style=\"{{pNavPlus}}\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><circle cx=\"19\" cy=\"12\" r=\"2\"/></svg>Plus</button>\n</nav>\n\n<sc-if value=\"{{hasRecipe}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeRecipe}}\" aria-label=\"Fermer la recette\"></button>\n  <div class=\"sheet\" style=\"max-height:94%\">\n    <div style=\"position:relative;height:150px;border-radius:20px;background:{{recipe.bg}};display:flex;align-items:center;justify-content:center\">\n      <sc-if value=\"{{recipe.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{recipe.img}}\" alt=\"\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;width:100%;height:100%;object-fit:cover;border-radius:20px\"></sc-if><sc-if value=\"{{recipe.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"128\" height=\"128\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{recipe.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{recipe.c2}}\"/><circle cx=\"71\" cy=\"67\" r=\"6\" fill=\"{{recipe.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{recipe.c3}}\"/></svg></sc-if>\n      <button onClick=\"{{closeRecipe}}\" aria-label=\"Fermer\" style=\"position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:var(--card);color:var(--text);display:flex;align-items:center;justify-content:center\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button>\n    </div>\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">{{recipe.t}}</h2>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><span style=\"background:var(--soft);border-radius:10px;padding:5px 10px;font-size:13px;font-weight:600\">{{recipe.time}}</span><span style=\"background:var(--soft);border-radius:10px;padding:5px 10px;font-size:13px;font-weight:600\">{{servings}} personnes</span></div>\n    <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\"><sc-if value=\"{{canEdit}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{editRecipe}}\" class=\"btn btn-s\" style=\"height:44px;font-size:14px\">Modifier</button></sc-if><sc-if value=\"{{hasSlot}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{changeMeal}}\" class=\"btn btn-s\" style=\"height:44px;font-size:14px\">Changer ce repas</button></sc-if></div>\n    <button onClick=\"{{listenRecipe}}\" class=\"btn btn-s\" style=\"display:flex;align-items:center;justify-content:center;gap:8px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 9v6h4l5 4V5L8 9H4z\"/><path d=\"M16.5 8.5a5 5 0 0 1 0 7\"/></svg>{{listenRecipeLabel}}</button>\n    <div class=\"lbl\">INGRÉDIENTS</div>\n    <div><sc-for list=\"{{recipe.ing}}\" as=\"g\" hint-placeholder-count=\"4\"><div style=\"padding:7px 0;border-bottom:1px solid var(--soft);font-size:15px\">{{g}}</div></sc-for>\n    <button onClick=\"{{addToCart}}\" style=\"{{cartBtn}}\"><sc-if value=\"{{added}}\" hint-placeholder-val=\"{{false}}\">Ajouté à la liste de courses ✓</sc-if><sc-if value=\"{{notAdded}}\" hint-placeholder-val=\"{{true}}\">Ajouter les ingrédients aux courses</sc-if></button></div>\n    <div class=\"lbl\">PRÉPARATION</div>\n    <sc-for list=\"{{recipe.steps}}\" as=\"s\" hint-placeholder-count=\"3\"><div class=\"row\" style=\"align-items:flex-start\"><span style=\"width:28px;height:28px;border-radius:50%;background:var(--primary);color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{s.n}}</span><span style=\"font-size:15px;line-height:1.45\">{{s.s}}</span></div></sc-for>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{genOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeGen}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">Menus automatiques</h2>\n    <div class=\"mut\">{{lockedLine}}</div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Rapide en semaine</span><button onClick=\"{{toggleGenQuick}}\" aria-label=\"Rapide en semaine\" aria-pressed=\"{{genQuickPressed}}\" style=\"{{genQuickTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">2 dîners végétariens</span><button onClick=\"{{toggleGenVeg}}\" aria-label=\"Au moins 2 dîners végétariens\" aria-pressed=\"{{genVegPressed}}\" style=\"{{genVegTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Vider le frigo d'abord</span><button onClick=\"{{toggleGenFridge}}\" aria-label=\"Vider le frigo d'abord\" aria-pressed=\"{{genFridgePressed}}\" style=\"{{genFridgeTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\"><button onClick=\"{{closeGen}}\" class=\"btn btn-s\" style=\"flex:1\">Annuler</button><button onClick=\"{{doGenerate}}\" class=\"btn btn-p\" style=\"flex:2\">Générer ma semaine</button></div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{addEvt}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeAddEvt}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">Nouvel événement</h2>\n    <label for=\"p-evt\" class=\"sr\">Quoi ?</label>\n    <input id=\"p-evt\" class=\"inp\" style=\"flex:none\" value=\"{{evtTitle}}\" onChange=\"{{onEvtTitle}}\" placeholder=\"Dentiste, anniversaire…\">\n    <div class=\"lbl\">JOUR</div>\n    <div class=\"row\" style=\"gap:5px;flex-wrap:wrap\"><sc-for list=\"{{evtDays}}\" as=\"c\" hint-placeholder-count=\"7\"><button onClick=\"{{c.pick}}\" aria-label=\"{{c.full}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n    <div class=\"row\"><label for=\"p-time\" class=\"lbl\" style=\"width:60px\">HEURE</label><input id=\"p-time\" type=\"time\" value=\"{{evtTime}}\" onChange=\"{{onEvtTime}}\" class=\"inp\" style=\"flex:none;width:140px\"></div>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><button onClick=\"{{evtOnce}}\" style=\"{{evtOnceStyle}}\">Une fois</button><button onClick=\"{{evtWeekly}}\" style=\"{{evtWeeklyStyle}}\">Chaque semaine</button></div>\n    <div class=\"lbl\">POUR</div>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{evtWho}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.name}}</button></sc-for></div>\n    <div class=\"row\"><button onClick=\"{{closeAddEvt}}\" class=\"btn btn-s\" style=\"flex:1\">Annuler</button><button onClick=\"{{saveEvt}}\" class=\"btn btn-p\" style=\"flex:2\">Ajouter</button></div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{hasEvtSel}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeEvtSel}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\">\n    <div class=\"mut\">{{evtSelWhen}}</div>\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">{{evtSelTitle}}</h2>\n    <div class=\"mut\">{{evtSelInfo}}</div>\n    <div class=\"row\"><button onClick=\"{{closeEvtSel}}\" class=\"btn btn-s\" style=\"flex:1\">Fermer</button><sc-if value=\"{{evtCanDel}}\" hint-placeholder-val=\"{{true}}\"><button onClick=\"{{deleteEvt}}\" class=\"btn\" style=\"flex:1;background:#B3261E;color:#fff\">Supprimer</button></sc-if></div>\n  </div>\n</sc-if>\n\n\n<sc-if value=\"{{editOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeEditor}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\" style=\"max-height:94%\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">{{eTitle}}</h2><button onClick=\"{{togglePaste}}\" class=\"btn btn-s\" style=\"height:40px;font-size:13px;padding:0 12px\">Coller un texte</button></div>\n    <div class=\"row\"><label for=\"pe-url\" class=\"sr\">Lien de la recette</label><input id=\"pe-url\" class=\"inp\" value=\"{{eUrl}}\" onChange=\"{{onEUrl}}\" placeholder=\"Importer depuis un lien…\"><button onClick=\"{{importUrl}}\" class=\"btn btn-p\">{{importLabel}}</button></div>\n    <sc-if value=\"{{ePasteOpen}}\" hint-placeholder-val=\"{{false}}\"><label for=\"pe-paste\" class=\"sr\">Recette copiée</label><textarea id=\"pe-paste\" rows=\"5\" value=\"{{ePaste}}\" onChange=\"{{onEPaste}}\" placeholder=\"Collez ici une recette copiée…\" style=\"border:0;border-radius:14px;background:var(--soft);padding:12px 14px;font-size:16px;line-height:1.45;color:var(--text);resize:none;font-family:Inter,sans-serif\"></textarea><button onClick=\"{{applyPaste}}\" class=\"btn btn-p\">Remplir la fiche</button></sc-if>\n    <label for=\"pe-t\" class=\"lbl\">NOM</label><input id=\"pe-t\" class=\"inp\" style=\"flex:none\" value=\"{{eT}}\" onChange=\"{{onET}}\" placeholder=\"Ex. : Gratin de pâtes\">\n    <label for=\"pe-time\" class=\"lbl\">TEMPS</label><input id=\"pe-time\" class=\"inp\" style=\"flex:none\" value=\"{{eTime}}\" onChange=\"{{onETime}}\" placeholder=\"Ex. : 30 min\">\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{eServ}}\" as=\"c\" hint-placeholder-count=\"4\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}}\">{{c.label}}</button></sc-for></div>\n    <div class=\"row\" style=\"justify-content:space-between\"><span style=\"font-weight:600;font-size:15px\">Végétarien</span><button onClick=\"{{toggleEVeg}}\" aria-label=\"Végétarien\" aria-pressed=\"{{eVegPressed}}\" style=\"{{eVegTrack}}\"><span class=\"knob\"></span></button></div>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{ePals}}\" as=\"p\" hint-placeholder-count=\"8\"><button onClick=\"{{p.pick}}\" aria-label=\"{{p.label}}\" style=\"{{p.style}}\"></button></sc-for></div>\n    <div class=\"row\"><sc-if value=\"{{eHasImg}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{eImg}}\" alt=\"\" style=\"width:64px;height:64px;border-radius:14px;object-fit:cover\"></sc-if><label for=\"pe-photo\" class=\"btn btn-p\" style=\"display:flex;align-items:center;cursor:pointer\">Photo du plat</label><input id=\"pe-photo\" type=\"file\" accept=\"image/*\" capture=\"environment\" onChange=\"{{onDishPhoto}}\" class=\"sr\"></div>\n    <label for=\"pe-ing\" class=\"lbl\">INGRÉDIENTS (UN PAR LIGNE)</label><textarea id=\"pe-ing\" rows=\"6\" value=\"{{eIng}}\" onChange=\"{{onEIng}}\" style=\"border:0;border-radius:14px;background:var(--soft);padding:12px 14px;font-size:16px;line-height:1.45;color:var(--text);resize:none;font-family:Inter,sans-serif\"></textarea>\n    <label for=\"pe-steps\" class=\"lbl\">ÉTAPES (UNE PAR LIGNE)</label><textarea id=\"pe-steps\" rows=\"6\" value=\"{{eSteps}}\" onChange=\"{{onESteps}}\" style=\"border:0;border-radius:14px;background:var(--soft);padding:12px 14px;font-size:16px;line-height:1.45;color:var(--text);resize:none;font-family:Inter,sans-serif\"></textarea>\n    <div class=\"row\"><sc-if value=\"{{eCanDel}}\" hint-placeholder-val=\"{{false}}\"><button onClick=\"{{deleteRecipe}}\" style=\"{{eDelStyle}}\">{{eDelLabel}}</button></sc-if><button onClick=\"{{closeEditor}}\" class=\"btn btn-s\" style=\"flex:1\">Annuler</button><button onClick=\"{{saveRecipe}}\" class=\"btn btn-p\" style=\"flex:1\">Enregistrer</button></div>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{pickOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closePick}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\" style=\"max-height:92%;height:92%\">\n    <div class=\"row\" style=\"justify-content:space-between\"><div><h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">{{pickTitle}}</h2><div class=\"mut\">{{pickSub}}</div></div><button onClick=\"{{pickNew}}\" class=\"btn btn-p\" style=\"height:44px;padding:0 12px\">+ Nouvelle</button></div>\n    <label for=\"pp-q\" class=\"sr\">Rechercher</label><input id=\"pp-q\" class=\"inp\" style=\"flex:none\" value=\"{{pickQ}}\" onChange=\"{{onPickQ}}\" placeholder=\"Rechercher…\">\n    <sc-for list=\"{{pickList}}\" as=\"m\" hint-placeholder-count=\"6\">\n      <button onClick=\"{{m.pick}}\" style=\"border:0;text-align:left;background:{{m.bg}};color:#17262C;border-radius:16px;padding:8px 12px;display:flex;align-items:center;gap:12px;min-height:60px\">\n        <sc-if value=\"{{m.img}}\" hint-placeholder-val=\"{{false}}\"><img src=\"{{m.img}}\" alt=\"\" style=\"width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0\"></sc-if><sc-if value=\"{{m.noImg}}\" hint-placeholder-val=\"{{true}}\"><svg viewBox=\"0 0 120 120\" width=\"44\" height=\"44\" aria-hidden=\"true\" style=\"flex-shrink:0\"><circle cx=\"60\" cy=\"60\" r=\"56\" fill=\"#fff\"/><ellipse cx=\"60\" cy=\"62\" rx=\"33\" ry=\"27\" fill=\"{{m.c}}\"/><circle cx=\"47\" cy=\"54\" r=\"8\" fill=\"{{m.c2}}\"/><circle cx=\"66\" cy=\"49\" r=\"4\" fill=\"{{m.c3}}\"/></svg></sc-if>\n        <span style=\"flex:1;min-width:0\"><span style=\"display:block;font-weight:600;font-size:15px\">{{m.t}}</span><span style=\"display:block;font-size:12px;color:#4A3B2A\">{{m.time}}<sc-if value=\"{{m.veg}}\" hint-placeholder-val=\"{{false}}\"> · végétarien</sc-if><sc-if value=\"{{m.own}}\" hint-placeholder-val=\"{{false}}\"> · perso</sc-if></span></span>\n      </button>\n    </sc-for>\n    <button onClick=\"{{closePick}}\" class=\"btn btn-s\">Fermer</button>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{shopOpen}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{closeShop}}\" aria-label=\"Fermer\"></button>\n  <div class=\"sheet\" style=\"max-height:92%\">\n    <div class=\"row\" style=\"justify-content:space-between\"><h2 style=\"font-family:Outfit,sans-serif;font-size:22px;margin:0;font-weight:600\">Boutique des récompenses</h2><button onClick=\"{{closeShop}}\" aria-label=\"Fermer\" style=\"width:44px;height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--text);display:flex;align-items:center;justify-content:center\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button></div>\n    <sc-for list=\"{{shopMembers}}\" as=\"m\" hint-placeholder-count=\"4\">\n      <div class=\"row\" style=\"background:var(--soft);border-radius:16px;padding:10px 12px\">\n        <span style=\"width:36px;height:36px;border-radius:50%;background:{{m.tint}};color:#17262C;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0\">{{m.initial}}</span>\n        <div style=\"flex:1;min-width:0\"><div style=\"font-weight:700;font-size:15px\">{{m.name}} · {{m.wallet}} ★</div><div class=\"mut\" style=\"font-size:12px\">{{m.badgeLine}}</div></div>\n        <sc-if value=\"{{m.hasStreak}}\" hint-placeholder-val=\"{{false}}\"><span style=\"display:flex;align-items:center;gap:3px;color:#C2410C;font-weight:700;font-size:13px\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z\"/></svg>{{m.streak}} j</span></sc-if>\n      </div>\n    </sc-for>\n    <div class=\"lbl\">RÉCOMPENSES</div>\n    <sc-for list=\"{{shopR}}\" as=\"w\" hint-placeholder-count=\"4\">\n      <div style=\"display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--soft);padding-bottom:10px\">\n        <div class=\"row\"><span style=\"flex:1;font-weight:600;font-size:15px\">{{w.label}}</span><span style=\"font-weight:700\">{{w.cost}} ★</span><button onClick=\"{{w.choose}}\" class=\"btn btn-a\" style=\"height:40px;padding:0 12px;font-size:13px\">Échanger</button></div>\n        <sc-if value=\"{{w.open}}\" hint-placeholder-val=\"{{false}}\"><div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{w.buyers}}\" as=\"b\" hint-placeholder-count=\"4\"><button onClick=\"{{b.buy}}\" style=\"{{b.style}}\">{{b.name}}</button></sc-for></div></sc-if>\n      </div>\n    </sc-for>\n    <sc-if value=\"{{hasRedeemed}}\" hint-placeholder-val=\"{{false}}\"><div class=\"lbl\">DERNIERS ÉCHANGES</div><sc-for list=\"{{redeemedList}}\" as=\"g\" hint-placeholder-count=\"3\"><div class=\"row\" style=\"justify-content:space-between;font-size:14px\"><span>{{g.text}}</span><span class=\"mut\">−{{g.cost}} ★</span></div></sc-for></sc-if>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{meAsk}}\" hint-placeholder-val=\"{{false}}\">\n  <button class=\"scrim\" onClick=\"{{skipMe}}\" aria-label=\"Plus tard\"></button>\n  <div class=\"sheet\">\n    <h2 style=\"font-family:Outfit,sans-serif;font-size:24px;margin:0;font-weight:600\">Qui utilise ce téléphone ?</h2>\n    <div class=\"mut\">Vos mots, événements et défis seront attribués automatiquement. Modifiable dans Réglages.</div>\n    <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\"><sc-for list=\"{{meChips}}\" as=\"c\" hint-placeholder-count=\"5\"><button onClick=\"{{c.pick}}\" style=\"{{c.style}};height:48px;font-size:15px\">{{c.name}}</button></sc-for></div>\n    <button onClick=\"{{skipMe}}\" class=\"btn btn-s\">Plus tard</button>\n  </div>\n</sc-if>\n\n<sc-if value=\"{{hasReminder}}\" hint-placeholder-val=\"{{false}}\"><div class=\"popA\" role=\"alert\" style=\"position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 10px);background:var(--accent);color:#17262C;border-radius:20px;padding:12px 14px;display:flex;align-items:center;gap:12px;box-shadow:0 12px 30px rgba(0,0,0,0.25);z-index:20\"><div style=\"flex:1;min-width:0\"><div style=\"font-size:11px;font-weight:800;letter-spacing:1.2px\">{{remTitle}}</div><div style=\"font-size:16px;font-weight:700\">{{remText}}</div></div><button onClick=\"{{dismissRem}}\" style=\"height:44px;padding:0 14px;border:0;border-radius:14px;background:#17262B;color:#FFFFFF;font-weight:700\">OK</button></div></sc-if>\n<sc-if value=\"{{showConfetti}}\" hint-placeholder-val=\"{{false}}\"><div aria-hidden=\"true\" style=\"position:absolute;top:0;right:0;bottom:0;left:0;inset:0;pointer-events:none;overflow:hidden;--fall:110vh\"><sc-for list=\"{{confetti}}\" as=\"c\" hint-placeholder-count=\"0\"><span class=\"confetti\" style=\"{{c.style}}\"></span></sc-for></div></sc-if>\n<sc-if value=\"{{hasToast}}\" hint-placeholder-val=\"{{false}}\"><div class=\"toast\" role=\"status\" style=\"position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 84px);transform:translateX(-50%);background:#17262B;color:#FFFFFF;border:1px solid rgba(255,255,255,0.18);border-radius:18px;padding:12px 18px;font-weight:600;font-size:15px;display:flex;align-items:center;gap:8px;box-shadow:0 12px 30px rgba(0,0,0,0.25);max-width:90%;width:max-content;pointer-events:none\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"{{th.accent}}\" aria-hidden=\"true\" style=\"flex-shrink:0\"><path d=\"M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z\"/></svg>{{toast}}</div></sc-if>\n</div>\n";
boot(h, render, Component, TEMPLATE, PHONE, seasonExtras, phoneExtras, createSync);
