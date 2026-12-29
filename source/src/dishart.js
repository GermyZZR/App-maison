// Illustrations des plats sans photo : un dessin choisi d'après le mot principal du titre.
// Chaque dessin tient dans un carré 120×120, sur une assiette blanche. Rendu en image (data URI), mis en cache.

const PLATE = '<circle cx="60" cy="60" r="57" fill="#fff"/><circle cx="60" cy="60" r="47" fill="none" stroke="#E9EEEC" stroke-width="2"/>';
const steam = (x) => `<path d="M${x} 22c-4-4 4-7 0-11M${x + 9} 24c-4-4 4-7 0-11M${x + 18} 22c-4-4 4-7 0-11" stroke="#C9D3D0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

const ART = {
  soup: (c = '#E8963A') => PLATE + steam(46) +
    `<path d="M24 56h72c0 20-16 34-36 34S24 76 24 56z" fill="#F4F1EC"/><path d="M24 56h72c-1 4-3 7-5 10H29c-2-3-4-6-5-10z" fill="#E3DDD3"/>` +
    `<ellipse cx="60" cy="56" rx="36" ry="9" fill="${c}"/><circle cx="50" cy="55" r="2.4" fill="#fff" opacity=".7"/><circle cx="66" cy="57" r="2" fill="#5E8C4A"/><circle cx="72" cy="54" r="1.6" fill="#5E8C4A"/>`,
  chicken: () => PLATE +
    `<ellipse cx="60" cy="64" rx="30" ry="22" fill="#C9772E"/><ellipse cx="56" cy="58" rx="20" ry="12" fill="#DE9446"/>` +
    `<path d="M84 70c8 2 14 8 12 14-2 5-9 4-12-1" fill="#C06A26"/><circle cx="96" cy="85" r="4" fill="#F6EBDD"/><circle cx="99" cy="83" r="3" fill="#F6EBDD"/>` +
    `<path d="M36 70c-8 2-14 8-12 14 2 5 9 4 12-1" fill="#C06A26"/><circle cx="24" cy="85" r="4" fill="#F6EBDD"/><circle cx="21" cy="83" r="3" fill="#F6EBDD"/>` +
    `<path d="M48 54q8-5 18 0" stroke="#F2B66C" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="88" r="3" fill="#6FA347"/><circle cx="80" cy="90" r="3" fill="#6FA347"/>`,
  drumsticks: () => PLATE +
    [[44, 52, -20], [70, 50, 25], [58, 74, 0]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="15" ry="11" fill="#C9772E"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="8" ry="5" fill="#E59E50"/><rect x="${x + 11}" y="${y - 2}" width="12" height="4" rx="2" fill="#F3E6D3"/><circle cx="${x + 24}" cy="${y - 2}" r="3" fill="#F3E6D3"/><circle cx="${x + 24}" cy="${y + 2}" r="3" fill="#F3E6D3"/></g>`).join(''),
  fish: () => PLATE +
    `<path d="M26 60c10-14 34-18 52-8l14-10v36l-14-10c-18 10-42 6-52-8z" fill="#F08A63"/><path d="M34 60c8-8 24-11 38-5" stroke="#F7B49A" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="36" cy="57" r="2.6" fill="#3B2B26"/><path d="M50 50v20M58 49v22M66 50v20" stroke="#E2734C" stroke-width="1.6"/>` +
    `<circle cx="84" cy="88" r="9" fill="#F6D44C"/><circle cx="84" cy="88" r="6" fill="#FBE68A"/><path d="M84 82v12M78 88h12" stroke="#F6D44C" stroke-width="1.2"/><path d="M30 84q6-6 12 0" stroke="#5E9B4A" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  mussels: () => PLATE +
    [[44, 50, -30], [62, 46, 10], [78, 58, 40], [46, 70, -60], [64, 72, 20], [80, 78, 70]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" fill="#26303A"/><ellipse cx="${x + 1}" cy="${y}" rx="7" ry="4" fill="#F2A65A"/></g>`).join('') +
    `<circle cx="34" cy="86" r="3" fill="#6FA347"/><circle cx="90" cy="40" r="3" fill="#6FA347"/>`,
  pasta: (sauce = '#D9472E') => PLATE +
    `<g fill="none" stroke="#F1CF6E" stroke-width="3.4" stroke-linecap="round"><path d="M32 64c6-16 50-20 56 0"/><path d="M30 70c10-22 52-22 60 2"/><path d="M34 76c8-14 46-16 52 2"/><path d="M38 82c10-10 36-10 44 0"/><path d="M36 60c10-10 40-12 48 2"/></g>` +
    (sauce ? `<path d="M44 58c4-8 28-10 32 2 2 8-8 12-16 12s-18-6-16-14z" fill="${sauce}"/><circle cx="54" cy="60" r="2.2" fill="#B23A24"/><circle cx="66" cy="63" r="2" fill="#B23A24"/>` : '') +
    `<path d="M62 52c4-4 10-3 11 1-4 3-9 3-11-1z" fill="#4E9A43"/><path d="M58 50c-4-4-10-3-11 1 4 3 9 3 11-1z" fill="#5BAA4F"/>`,
  lasagna: () => PLATE +
    `<path d="M30 52l30-14 32 14v30l-32 14-30-14z" fill="#E7B84F"/><path d="M30 52l30 14 32-14" fill="none" stroke="#C7402A" stroke-width="5"/><path d="M30 63l30 14 32-14" fill="none" stroke="#F3E3B5" stroke-width="4"/><path d="M30 73l30 14 32-14" fill="none" stroke="#C7402A" stroke-width="4"/>` +
    `<path d="M30 52l30-14 32 14-32 14z" fill="#F0C55A"/><circle cx="50" cy="50" r="3" fill="#D9862E"/><circle cx="68" cy="47" r="3" fill="#D9862E"/><circle cx="62" cy="56" r="2.4" fill="#D9862E"/><path d="M58 44c3-3 8-2 8 1-3 2-7 2-8-1z" fill="#4E9A43"/>`,
  gnocchi: () => PLATE +
    `<path d="M30 66c4-18 56-20 60 0 2 14-58 16-60 0z" fill="#D9472E"/>` +
    [[42, 60], [54, 56], [66, 58], [76, 64], [48, 70], [62, 68], [72, 74], [40, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="#F4DFA5"/><path d="M${x - 3} ${y}h6" stroke="#D8BC77" stroke-width="1"/>`).join('') +
    `<path d="M60 48c4-4 10-3 11 1-4 3-9 3-11-1z" fill="#4E9A43"/>`,
  pizza: () => PLATE +
    `<circle cx="60" cy="60" r="40" fill="#E8B061"/><circle cx="60" cy="60" r="34" fill="#D9472E"/><circle cx="60" cy="60" r="33" fill="#F6D776" opacity=".55"/>` +
    [[46, 46], [72, 48], [58, 62], [44, 72], [74, 72], [62, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#B8352A"/>`).join('') +
    `<path d="M60 20v80M20 60h80M32 32l56 56M88 32L32 88" stroke="#E8B061" stroke-width="1.6"/>` +
    `<path d="M52 56c3-3 7-2 8 1-3 2-6 2-8-1zM66 66c3-3 7-2 8 1-3 2-6 2-8-1z" fill="#3F8A3A"/>`,
  burger: () => PLATE +
    `<path d="M30 58c0-18 60-18 60 0z" fill="#E4A04B"/><circle cx="48" cy="48" r="1.6" fill="#F7E1B5"/><circle cx="60" cy="45" r="1.6" fill="#F7E1B5"/><circle cx="72" cy="48" r="1.6" fill="#F7E1B5"/>` +
    `<path d="M28 60c8 4 56 4 64 0l-4 5c-14 3-42 3-56 0z" fill="#5BAA4F"/><rect x="30" y="64" width="60" height="5" rx="2" fill="#E54B3C"/><path d="M30 69h60l-6 6H36z" fill="#F7C744"/>` +
    `<rect x="31" y="73" width="58" height="9" rx="4" fill="#6B3A22"/><path d="M31 83h58c0 8-58 8-58 0z" fill="#E4A04B"/>`,
  salad: () => PLATE +
    [[40, 52, '#7BBF5A'], [58, 44, '#5DA54A'], [76, 54, '#8FCB66'], [46, 72, '#5DA54A'], [70, 72, '#7BBF5A'], [58, 60, '#A6D77A']].map(([x, y, c]) => `<path d="M${x - 14} ${y}c4-12 24-12 28 0-4 10-24 10-28 0z" fill="${c}"/><path d="M${x - 10} ${y}h20" stroke="#4C8F3B" stroke-width="1"/>`).join('') +
    `<circle cx="52" cy="56" r="6" fill="#E54B3C"/><circle cx="72" cy="64" r="6" fill="#E54B3C"/><circle cx="62" cy="76" r="5" fill="#F5D04A"/><circle cx="44" cy="66" r="3" fill="#2F2A2A"/><circle cx="80" cy="50" r="3" fill="#2F2A2A"/>`,
  bowl: () => PLATE +
    `<circle cx="60" cy="60" r="38" fill="#F3EFE6"/><path d="M60 22a38 38 0 0 1 33 19L60 60z" fill="#F08A63"/><path d="M93 41a38 38 0 0 1 2 36L60 60z" fill="#8FCB66"/><path d="M95 77a38 38 0 0 1-30 20L60 60z" fill="#6FA347"/>` +
    `<path d="M65 97a38 38 0 0 1-38-15L60 60z" fill="#F5D04A"/><circle cx="48" cy="52" r="12" fill="#FFFFFF"/><circle cx="46" cy="50" r="1.4" fill="#222"/><circle cx="52" cy="54" r="1.4" fill="#222"/><circle cx="44" cy="56" r="1.4" fill="#222"/>`,
  quiche: (fill = '#F2CF6B') => PLATE +
    `<circle cx="60" cy="60" r="40" fill="#D9A04E"/><path d="M60 60L100 60A40 40 0 0 0 82 27z" fill="#fff"/>` +
    `<circle cx="60" cy="60" r="33" fill="${fill}"/><path d="M60 60L93 60A33 33 0 0 0 78 33z" fill="#fff"/><path d="M60 60L100 60M60 60L82 27" stroke="#C88A3C" stroke-width="2"/>` +
    `<circle cx="46" cy="52" r="3" fill="#C76B3A"/><circle cx="52" cy="72" r="3" fill="#C76B3A"/><circle cx="68" cy="76" r="3" fill="#C76B3A"/><circle cx="40" cy="66" r="2.4" fill="#5DA54A"/><circle cx="62" cy="64" r="2.4" fill="#5DA54A"/>`,
  cake: (c = '#7A4A2E', top = '#F4E1C1') => PLATE +
    `<path d="M30 76l30-30 30 30z" fill="${c}"/><path d="M30 76h60v12H30z" fill="${c}"/><path d="M30 76l30-30 30 30" fill="none" stroke="${top}" stroke-width="5"/><path d="M30 82h60" stroke="${top}" stroke-width="3"/>` +
    `<circle cx="60" cy="42" r="6" fill="#D23B3B"/><path d="M60 36q3-6 8-6" stroke="#4C8F3B" stroke-width="2" fill="none"/>`,
  muffin: () => PLATE +
    `<path d="M38 64h44l-6 28H44z" fill="#E7B76A"/><path d="M44 66v24M52 66v26M60 66v26M68 66v26M76 66v24" stroke="#D29A4C" stroke-width="2"/>` +
    `<path d="M34 64c-4-22 56-22 52 0z" fill="#C9884B"/><circle cx="48" cy="54" r="3" fill="#5A4FB0"/><circle cx="62" cy="50" r="3" fill="#5A4FB0"/><circle cx="72" cy="58" r="3" fill="#5A4FB0"/><circle cx="56" cy="60" r="2.4" fill="#5A4FB0"/>`,
  crepe: () => PLATE +
    `<path d="M26 74L60 34l34 40z" fill="#EBB766"/><path d="M26 74L60 34l10 40z" fill="#F2C97E"/><circle cx="46" cy="62" r="3" fill="#D59C4C"/><circle cx="66" cy="56" r="2.6" fill="#D59C4C"/><circle cx="78" cy="66" r="2" fill="#D59C4C"/>` +
    `<path d="M40 82c8 6 32 6 40 0" stroke="#7A4A2E" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="84" cy="44" r="5" fill="#D23B3B"/><circle cx="90" cy="52" r="4" fill="#D23B3B"/>`,
  eggs: () => PLATE +
    `<path d="M30 54c0-14 24-18 30-8 8-6 26 0 22 14 8 10-6 24-20 18-10 8-30 2-28-10-10-4-10-12-4-14z" fill="#FFFFFF" stroke="#EDEDED"/>` +
    `<circle cx="48" cy="58" r="10" fill="#F6B42C"/><circle cx="45" cy="55" r="3" fill="#FCD674"/><circle cx="72" cy="68" r="9" fill="#F6B42C"/><circle cx="69" cy="65" r="2.6" fill="#FCD674"/>` +
    `<circle cx="38" cy="80" r="2" fill="#4C8F3B"/><circle cx="84" cy="46" r="2" fill="#4C8F3B"/>`,
  shakshuka: () => PLATE +
    `<circle cx="60" cy="60" r="38" fill="#2F3438"/><circle cx="60" cy="60" r="33" fill="#C7402A"/><rect x="94" y="56" width="20" height="8" rx="4" fill="#2F3438"/>` +
    [[48, 50], [72, 52], [58, 72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="8" fill="#FFF8EE"/><circle cx="${x}" cy="${y}" r="4.2" fill="#F6B42C"/>`).join('') +
    `<circle cx="40" cy="66" r="2.4" fill="#4C8F3B"/><circle cx="78" cy="70" r="2.4" fill="#4C8F3B"/>`,
  curry: (c = '#E3A33B') => PLATE +
    `<circle cx="60" cy="60" r="38" fill="#F7F4EF" stroke="#E3DDD3" stroke-width="2"/><circle cx="60" cy="60" r="32" fill="${c}"/>` +
    `<path d="M34 66c-2-14 8-26 22-26 6 0 10 4 10 10 0 12-12 26-24 24-5 0-7-4-8-8z" fill="#FFFDF7"/>` +
    Array.from({ length: 14 }, (_, i) => `<ellipse cx="${(40 + (i * 13) % 22).toFixed(0)}" cy="${(48 + (i * 7) % 24).toFixed(0)}" rx="2.4" ry="1.3" transform="rotate(${i * 41} ${(40 + (i * 13) % 22).toFixed(0)} ${(48 + (i * 7) % 24).toFixed(0)})" fill="#EDE7DA"/>`).join('') +
    `<circle cx="74" cy="56" r="5" fill="#F6E3C0"/><circle cx="80" cy="70" r="4.5" fill="#F6E3C0"/><circle cx="66" cy="78" r="4" fill="#F6E3C0"/><path d="M70 46c3-3 8-2 8 1-3 2-7 2-8-1z" fill="#4E9A43"/><path d="M84 60c3-3 8-2 8 1-3 2-7 2-8-1z" fill="#4E9A43"/>`,
  risotto: () => PLATE +
    `<circle cx="60" cy="62" r="34" fill="#F3E2B0"/>` + Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 6 + (i * 7) % 26; return `<ellipse cx="${(60 + Math.cos(a) * r).toFixed(1)}" cy="${(62 + Math.sin(a) * r * 0.9).toFixed(1)}" rx="2.6" ry="1.5" transform="rotate(${i * 37} ${(60 + Math.cos(a) * r).toFixed(1)} ${(62 + Math.sin(a) * r * 0.9).toFixed(1)})" fill="#FFF7DF"/>`; }).join('') +
    `<path d="M48 50c4-3 10-2 10 2-4 2-8 2-10-2z" fill="#4E9A43"/><circle cx="70" cy="56" r="5" fill="#8A6A4E"/><circle cx="56" cy="72" r="4.5" fill="#8A6A4E"/>`,
  couscous: () => PLATE +
    `<circle cx="60" cy="60" r="36" fill="#EBCB7A"/>` + Array.from({ length: 60 }, (_, i) => `<circle cx="${(60 + Math.cos(i * 2.39) * Math.sqrt(i) * 4.4).toFixed(1)}" cy="${(60 + Math.sin(i * 2.39) * Math.sqrt(i) * 4.4).toFixed(1)}" r="1.1" fill="#D8B35C"/>`).join('') +
    `<rect x="44" y="46" width="12" height="7" rx="3" fill="#E9893A"/><rect x="64" y="62" width="13" height="7" rx="3" fill="#E9893A"/><ellipse cx="66" cy="48" rx="7" ry="5" fill="#7BBF5A"/><circle cx="50" cy="68" r="4" fill="#E8D4A4"/><circle cx="56" cy="64" r="4" fill="#E8D4A4"/>`,
  tajine: () => PLATE +
    `<ellipse cx="60" cy="82" rx="40" ry="10" fill="#B4532F"/><path d="M28 80c4-26 18-48 32-56 14 8 28 30 32 56z" fill="#D46A3D"/><path d="M38 70h44M34 78h52" stroke="#F2C56D" stroke-width="3"/>` +
    `<circle cx="60" cy="24" r="5" fill="#B4532F"/><path d="M44 58c6-4 26-4 32 0" stroke="#F7E3B0" stroke-width="2" fill="none"/>`,
  stew: (c = '#8F3B2B') => PLATE + steam(46) +
    `<rect x="20" y="52" width="10" height="6" rx="3" fill="#2F3438"/><rect x="90" y="52" width="10" height="6" rx="3" fill="#2F3438"/>` +
    `<path d="M26 48h68v26c0 10-8 18-18 18H44c-10 0-18-8-18-18z" fill="#3B4247"/><ellipse cx="60" cy="49" rx="34" ry="8" fill="${c}"/>` +
    `<circle cx="48" cy="48" r="4" fill="#E8893A"/><circle cx="66" cy="50" r="4.5" fill="#6B2E22"/><circle cx="76" cy="47" r="3" fill="#E8893A"/><circle cx="56" cy="51" r="2.4" fill="#5DA54A"/>`,
  gratin: (c = '#F0C55A') => PLATE +
    `<rect x="24" y="38" width="72" height="48" rx="12" fill="#F5F2EC" stroke="#E2DBCF" stroke-width="3"/><rect x="30" y="44" width="60" height="36" rx="8" fill="${c}"/>` +
    [[40, 54], [56, 50], [72, 56], [46, 68], [64, 70], [80, 68]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="#C9862E" opacity=".75"/>`).join('') +
    `<rect x="14" y="56" width="12" height="8" rx="4" fill="#F5F2EC" stroke="#E2DBCF" stroke-width="2"/><rect x="94" y="56" width="12" height="8" rx="4" fill="#F5F2EC" stroke="#E2DBCF" stroke-width="2"/>`,
  steak: () => PLATE +
    `<path d="M30 54c4-16 38-18 46-4 6 10 0 28-20 28-18 0-30-10-26-24z" fill="#8E3B2A"/><path d="M36 56c4-10 28-12 34-2" stroke="#B5533B" stroke-width="3" fill="none"/><path d="M40 52l22 16M48 48l22 16" stroke="#5E241A" stroke-width="2.4"/>` +
    [0, 1, 2, 3, 4].map((i) => `<rect x="${78 + i * 3}" y="${56 + (i % 2) * 4}" width="5" height="26" rx="2" transform="rotate(${-12 + i * 6} ${80 + i * 3} 70)" fill="#F2C04E"/>`).join('') +
    `<circle cx="40" cy="84" r="3" fill="#6FA347"/><circle cx="48" cy="88" r="3" fill="#6FA347"/>`,
  meatballs: () => PLATE +
    `<path d="M28 64c4-20 60-20 64 0 0 16-64 16-64 0z" fill="#D9472E"/>` +
    [[46, 58], [62, 54], [76, 62], [52, 72], [68, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#7A3B24"/><circle cx="${x - 2}" cy="${y - 3}" r="2.4" fill="#A8583A"/>`).join('') +
    `<path d="M58 44c3-3 8-2 8 1-3 2-7 2-8-1z" fill="#4E9A43"/>`,
  sausages: () => PLATE +
    `<g transform="rotate(-14 60 60)"><rect x="30" y="44" width="60" height="12" rx="6" fill="#B5532F"/><rect x="30" y="62" width="60" height="12" rx="6" fill="#B5532F"/><path d="M42 47l6 6M56 47l6 6M70 47l6 6M42 65l6 6M56 65l6 6M70 65l6 6" stroke="#7E3520" stroke-width="2"/></g>` +
    `<circle cx="40" cy="88" r="5" fill="#E9893A"/><circle cx="52" cy="90" r="4" fill="#7BBF5A"/><circle cx="76" cy="88" r="5" fill="#E54B3C"/>`,
  fries: () => PLATE +
    Array.from({ length: 9 }, (_, i) => `<rect x="${38 + i * 5}" y="${30 + (i % 3) * 4}" width="6" height="36" rx="2" transform="rotate(${-14 + i * 3.5} ${41 + i * 5} 66)" fill="${i % 2 ? '#F6C84A' : '#F2B83A'}"/>`).join('') +
    `<path d="M36 58h48l-6 34H42z" fill="#D8403A"/><path d="M36 58h48" stroke="#B5302B" stroke-width="3"/><circle cx="60" cy="76" r="7" fill="#fff" opacity=".9"/>`,
  potatoes: () => PLATE +
    [[44, 52], [62, 48], [78, 58], [50, 70], [68, 72], [38, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="#E6B45A"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="4" ry="2.5" fill="#F4D58E"/>`).join('') +
    `<path d="M54 40l3 10M70 82l-3-8" stroke="#4C8F3B" stroke-width="2.4" stroke-linecap="round"/>`,
  mash: () => PLATE +
    `<path d="M28 66c0-16 14-22 22-20 4-8 16-8 20 0 8-2 22 4 22 20 0 12-64 12-64 0z" fill="#F6E7B8"/><path d="M40 60c6-4 12-4 16 0M60 56c6-4 14-4 18 2" stroke="#EAD69B" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<rect x="54" y="44" width="12" height="8" rx="2" fill="#F7D774"/><circle cx="46" cy="72" r="1.6" fill="#4C8F3B"/><circle cx="74" cy="70" r="1.6" fill="#4C8F3B"/>`,
  taco: () => PLATE +
    `<path d="M26 74c0-24 68-24 68 0z" fill="#F0C060"/><path d="M32 70c6-14 50-14 56 0" fill="#7BBF5A"/><circle cx="46" cy="62" r="4" fill="#E54B3C"/><circle cx="62" cy="58" r="4" fill="#E54B3C"/><circle cx="74" cy="64" r="4" fill="#E54B3C"/>` +
    `<path d="M40 66h40" stroke="#9A5B33" stroke-width="5" stroke-linecap="round"/><path d="M26 74c0-24 68-24 68 0" fill="none" stroke="#D9A040" stroke-width="3"/><circle cx="84" cy="88" r="7" fill="#7FB75A"/>`,
  veggies: () => PLATE +
    `<circle cx="44" cy="54" r="9" fill="#5DA54A"/><circle cx="38" cy="48" r="6" fill="#6FB859"/><circle cx="50" cy="47" r="6" fill="#6FB859"/><rect x="42" y="58" width="5" height="12" fill="#4C8F3B"/>` +
    `<ellipse cx="72" cy="52" rx="12" ry="7" fill="#F08A3A" transform="rotate(20 72 52)"/><circle cx="58" cy="74" r="9" fill="#7A3E8F"/><circle cx="58" cy="74" r="5" fill="#E8D7EE"/>` +
    `<path d="M70 70c6-2 14 0 16 6-6 4-14 2-16-6z" fill="#3E8E4A"/><circle cx="82" cy="72" r="4" fill="#E54B3C"/><circle cx="40" cy="76" r="4" fill="#F5D04A"/>`,
  cauliflower: () => PLATE +
    `<path d="M30 70c-6-16 10-24 18-20 2-12 22-14 26-2 10-4 22 6 16 20z" fill="#F4EAD2"/>` + [[42, 58], [54, 52], [66, 54], [76, 62], [48, 66], [62, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#E8D6A6"/>`).join('') +
    `<path d="M30 70c10 8 50 8 60 0-6 10-14 14-30 14S36 80 30 70z" fill="#5DA54A"/>`,
  mushrooms: () => PLATE +
    [[44, 56], [66, 50], [72, 72], [48, 76]].map(([x, y]) => `<path d="M${x - 12} ${y}c0-12 24-12 24 0z" fill="#B17A4E"/><rect x="${x - 4}" y="${y}" width="8" height="10" rx="3" fill="#F3E3C7"/><circle cx="${x - 4}" cy="${y - 5}" r="1.6" fill="#D9A97C"/>`).join(''),
  toast: () => PLATE +
    `<path d="M32 46c0-10 12-14 28-14s28 4 28 14v38H32z" fill="#D9A04E"/><path d="M36 48c0-8 10-11 24-11s24 3 24 11v32H36z" fill="#F4D98A"/>` +
    `<path d="M36 54c8 4 40 4 48 0" stroke="#F0B845" stroke-width="6" stroke-linecap="round"/><rect x="40" y="62" width="40" height="6" rx="3" fill="#F2A1A1"/><path d="M38 74c10 4 34 4 44 0" stroke="#F7E7B0" stroke-width="5" stroke-linecap="round"/>`,
  dessertCup: (c = '#6B3F25') => PLATE +
    `<path d="M38 44h44l-6 40H44z" fill="#F7F4EF" stroke="#E3DDD3" stroke-width="2"/><path d="M40 52h40l-4 30H44z" fill="${c}"/>` +
    `<path d="M40 52c6-6 34-6 40 0" fill="#FFFFFF"/><circle cx="60" cy="46" r="5" fill="#D23B3B"/><path d="M60 41q2-5 6-5" stroke="#4C8F3B" stroke-width="1.6" fill="none"/>`,
  compote: () => PLATE +
    `<path d="M28 56h64c0 18-14 30-32 30S28 74 28 56z" fill="#F7F4EF" stroke="#E3DDD3" stroke-width="2"/><ellipse cx="60" cy="56" rx="32" ry="8" fill="#E9C46A"/>` +
    `<circle cx="80" cy="36" r="10" fill="#E54B3C"/><path d="M80 26q2-6 8-6" stroke="#6B3A22" stroke-width="2" fill="none"/><path d="M82 26c4-4 10-2 10 2-4 2-8 2-10-2z" fill="#5DA54A"/>`,
  bread: () => PLATE +
    `<path d="M22 72c0-22 20-32 38-32s38 10 38 32c0 8-76 8-76 0z" fill="#D59A4C"/><path d="M40 52l8 10M56 48l8 10M72 52l8 10" stroke="#F1CB86" stroke-width="4" stroke-linecap="round"/>`,
  dip: () => PLATE +
    `<circle cx="60" cy="60" r="30" fill="#F7F4EF" stroke="#E3DDD3" stroke-width="2"/><circle cx="60" cy="60" r="24" fill="#E8D19C"/><path d="M44 58c8-6 24-6 32 0" stroke="#D2B676" stroke-width="3" fill="none"/>` +
    `<circle cx="60" cy="60" r="5" fill="#C9862E" opacity=".7"/><circle cx="66" cy="54" r="2" fill="#5DA54A"/><path d="M90 30l14-6v12z" fill="#E9C46A"/><path d="M18 88l10-14 6 10z" fill="#E9C46A"/>`,
  chips: () => PLATE +
    [[44, 50, '#E9893A'], [62, 46, '#8A2E4F'], [76, 58, '#F2C26B'], [48, 70, '#8A2E4F'], [66, 70, '#E9893A'], [36, 60, '#F2C26B']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#fff" opacity=".25"/>`).join(''),
  plate: (c = '#E8963A', c2 = '#F2B867') => PLATE +
    `<ellipse cx="60" cy="62" rx="33" ry="27" fill="${c}"/><circle cx="47" cy="54" r="8" fill="${c2}"/><circle cx="71" cy="67" r="6" fill="${c2}"/><path d="M41 74q19 10 38 0" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>`
};

// Mot principal → dessin. L'ordre compte : le plus précis d'abord.
const RULES = [
  [/moules?/, 'mussels'],
  [/shakshuka/, 'shakshuka'],
  [/lasagne/, 'lasagna'],
  [/gnocchi/, 'gnocchi'],
  [/pizza|pâte à pizza/, 'pizza'],
  [/burger/, 'burger'],
  [/poke|bowl/, 'bowl'],
  [/quiche|tarte salée|tourte/, 'quiche'],
  [/salade de fruits/, ['dessertCup', '#E85A6B']],
  [/clafoutis|tarte aux|tarte tatin|crumble/, ['quiche', '#E7B062']],
  [/crêpe|galette|pancake/, 'crepe'],
  [/pain de mie|brioche|pain\b|naan/, 'bread'],
  [/muffin|cupcake|cookies/, 'muffin'],
  [/gâteau|cake|banana bread|fondant|brownie/, 'cake'],
  [/mousse|crème dessert|crème au chocolat|liégeois/, 'dessertCup'],
  [/riz au lait|panna cotta|flan|île flottante|fromage blanc/, ['dessertCup', '#F3E2B0']],
  [/tiramisu/, ['dessertCup', '#8B5E3C']],
  [/compote|pommes rôties|pommes au four|banane rôtie|poires/, 'compote'],
  [/houmous|^pesto|tapenade|guacamole/, 'dip'],
  [/chips/, 'chips'],
  [/(^|[\s'’])œufs?|omelette/, 'eggs'],
  [/croque[- ]monsieur|croque[- ]madame|sandwich|tartine|toast|pain perdu|bruschetta/, 'toast'],
  [/tacos?|fajitas?|wrap|burrito/, 'taco'],
  [/soupe|velouté|potage|gaspacho|bouillon|minestrone/, (t) => ['soup', /gaspacho|tomate/.test(t) ? '#D9472E' : /potiron|potimarron|carotte|courge/.test(t) ? '#E8963A' : /champignon/.test(t) ? '#B69676' : /oignon/.test(t) ? '#C89A55' : /thaï|coco|poulet/.test(t) ? '#F0DDB0' : '#9CC36B']],
  [/pot-au-feu|bourguignon|blanquette|mijot|daube|navarin|chili|ragoût|sauté de/, (t) => ['stew', /blanquette|moutarde/.test(t) ? '#F0E2BE' : /chili/.test(t) ? '#B23A24' : '#8F3B2B']],
  [/tajine/, 'tajine'],
  [/couscous|semoule|taboulé/, 'couscous'],
  [/risotto/, 'risotto'],
  [/curry|dahl|dal\b|colombo|massala/, (t) => ['curry', /dahl|lentille/.test(t) ? '#E9A23B' : /vert/.test(t) ? '#7FAE4E' : '#E3A33B']],
  [/gratin|tartiflette|parmentier|hachis/, (t) => ['gratin', /parmentier|hachis/.test(t) ? '#E6B860' : '#F0C55A']],
  [/raclette/, ['gratin', '#F3D07A']],
  [/riz cantonais|riz frit|riz sauté/, 'risotto'],
  [/saumon|cabillaud|poisson|colin|truite|thon|merlu|bar\b|dorade|calamar|crevette|encornet/, 'fish'],
  [/pilons|ailes|nuggets|cordon|brochette/, 'drumsticks'],
  [/poulet|volaille|dinde|canard|coq/, 'chicken'],
  [/purée/, 'mash'],
  [/frites/, 'fries'],
  [/pommes de terre|patates?|grenaille|croquettes/, 'potatoes'],
  [/pâtes|spaghetti|tagliatelle|penne|carbonara|bolognaise|nouilles|macaroni|one-pot/, (t) => ['pasta', /carbonara|crème|mascarpone/.test(t) && !/tomate/.test(t) ? '' : /nouilles|wok/.test(t) ? '#C9862E' : /pesto/.test(t) ? '#4E9A43' : '#D9472E']],
  [/salade|carottes râpées|céleri|concombre|tomates mozzarella|poireaux vinaigrette|melon/, 'salad'],
  [/boulettes/, 'meatballs'],
  [/saucisse|chipolata|merguez/, 'sausages'],
  [/chou-fleur/, 'cauliflower'],
  [/champignon/, 'mushrooms'],
  [/légumes|courgette|aubergine|brocoli|ratatouille|poivron|falafel|tofu|lentilles/, 'veggies'],
  [/steak|bœuf|bavette|entrecôte|côtelette|agneau|porc|veau/, 'steak']
];

const cache = {};
export function dishArt(title, pal) {
  const t = String(title || '').toLowerCase();
  const key = t + '|' + (pal || '');
  if (cache[key]) return cache[key];
  let svg = null;
  for (const [re, what] of RULES) {
    if (!re.test(t)) continue;
    const spec = typeof what === 'function' ? what(t) : what;
    const [name, ...args] = Array.isArray(spec) ? spec : [spec];
    svg = ART[name](...args);
    break;
  }
  if (!svg) svg = ART.plate(pal && pal[0], pal && pal[1]);
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' + svg + '</svg>');
  cache[key] = uri;
  return uri;
}
export const DISH_KINDS = Object.keys(ART);
window.__dishArt = dishArt;
