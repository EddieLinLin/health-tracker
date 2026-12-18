// Health tracker characters: original chibi sprites in a Korean / Japanese style, drawn as layered SVG.
// Items are cosmetic. "free" items are open to everyone; the rest are won from the slot machine.
(function () {
  const OL = '#2b2030'; // outline
  const st = (w = 1.5) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const S1 = st(1.5), S2 = st(1.1);

  const SKIN = { s1: '#ffe8d6', s2: '#fbd9bf', s3: '#efc19c', s4: '#d39c72', s5: '#a8714a', s6: '#744a2f' };
  const HAIRC = {
    black: '#26212b',
    ink: '#2d3550',
    brown: '#5e3d2a',
    chestnut: '#9a5c34',
    honey: '#d39b4f',
    blonde: '#f0cf86',
    silver: '#d8dbe3',
    pink: '#f29ac0',
    sakura: '#f7c6d6',
    lilac: '#a58be0',
    sky: '#79b8f0',
    mint: '#7fd6bf',
    red: '#d24a3a'
  };
  const EYEC = {
    brown: '#6b3f2a',
    black: '#2a2430',
    blue: '#3a7bd5',
    green: '#2e9a6e',
    red: '#c8323e',
    violet: '#7d4fd1',
    gold: '#d6a21e'
  };
  const EYES = { bright: 'Bright', gentle: 'Gentle', smile: 'Smile', cool: 'Cool', sparkle: 'Sparkle', wink: 'Wink' };

  // ---- Item catalogue ------------------------------------------------------------------------------------
  const ITEMS = [
    // Hair styles (colour chosen separately)
    { id: 'hair_hime', slot: 'hair', name: 'Hime cut', rarity: 'common', free: true, style: 'hime' },
    { id: 'hair_twoblock', slot: 'hair', name: 'Two-block', rarity: 'common', free: true, style: 'twoblock' },
    {
      id: 'hair_curtain',
      slot: 'hair',
      name: 'Curtain bangs',
      rarity: 'common',
      free: true,
      style: 'curtain'
    },
    { id: 'hair_wolf', slot: 'hair', name: 'Wolf cut', rarity: 'common', style: 'wolf' },
    { id: 'hair_bob', slot: 'hair', name: 'Bob with bangs', rarity: 'common', style: 'bob' },
    { id: 'hair_pony', slot: 'hair', name: 'High ponytail', rarity: 'rare', style: 'pony' },
    { id: 'hair_odango', slot: 'hair', name: 'Odango buns', rarity: 'rare', style: 'odango' },
    { id: 'hair_samurai', slot: 'hair', name: 'Samurai topknot', rarity: 'rare', style: 'samurai' },
    { id: 'hair_twin', slot: 'hair', name: 'Twin tails', rarity: 'epic', style: 'twin' },
    { id: 'hair_braid', slot: 'hair', name: 'Long braid', rarity: 'epic', style: 'braid' },
    { id: 'hair_spirit', slot: 'hair', name: 'Spirit fox mane', rarity: 'legendary', style: 'spirit' },

    // Tops
    {
      id: 'top_school',
      slot: 'top',
      name: 'School shirt',
      rarity: 'common',
      free: true,
      kind: 'school',
      c: '#f7f7fb',
      c2: '#c8323e'
    },
    {
      id: 'top_hoodie',
      slot: 'top',
      name: 'Seoul hoodie',
      rarity: 'common',
      free: true,
      kind: 'hoodie',
      c: '#a7afba'
    },
    {
      id: 'top_sailor',
      slot: 'top',
      name: 'Sailor top',
      rarity: 'common',
      kind: 'sailor',
      c: '#f7f7fb',
      c2: '#23345c'
    },
    {
      id: 'top_varsity',
      slot: 'top',
      name: 'Varsity jacket',
      rarity: 'common',
      kind: 'varsity',
      c: '#2d3550',
      c2: '#f3efe6'
    },
    {
      id: 'top_track',
      slot: 'top',
      name: 'Track jacket',
      rarity: 'common',
      kind: 'track',
      c: '#e0483e',
      c2: '#ffffff'
    },
    {
      id: 'top_gakuran',
      slot: 'top',
      name: 'Gakuran',
      rarity: 'rare',
      kind: 'gakuran',
      c: '#20222b',
      c2: '#e4b53c'
    },
    {
      id: 'top_jeogori',
      slot: 'top',
      name: 'Hanbok jeogori',
      rarity: 'rare',
      kind: 'jeogori',
      c: '#f7c6d6',
      c2: '#c8323e',
      c3: '#7fd6bf'
    },
    {
      id: 'top_yukata',
      slot: 'top',
      name: 'Yukata',
      rarity: 'rare',
      kind: 'yukata',
      c: '#3a5ea8',
      c2: '#f2c14e'
    },
    {
      id: 'top_ninja',
      slot: 'top',
      name: 'Shinobi garb',
      rarity: 'epic',
      kind: 'ninja',
      c: '#2b2f3d',
      c2: '#c8323e'
    },
    {
      id: 'top_idol',
      slot: 'top',
      name: 'Idol stage jacket',
      rarity: 'epic',
      kind: 'idol',
      c: '#f4f4f8',
      c2: '#d6a21e',
      c3: '#7d4fd1'
    },
    {
      id: 'top_dragon',
      slot: 'top',
      name: 'Dragon king robe',
      rarity: 'legendary',
      kind: 'dragon',
      c: '#c8323e',
      c2: '#f2c14e'
    },

    // Bottoms
    {
      id: 'bot_pleat',
      slot: 'bottom',
      name: 'Pleated skirt',
      rarity: 'common',
      free: true,
      kind: 'pleat',
      c: '#2d3550',
      c2: '#c8323e'
    },
    {
      id: 'bot_slacks',
      slot: 'bottom',
      name: 'School slacks',
      rarity: 'common',
      free: true,
      kind: 'pants',
      c: '#5b6170'
    },
    {
      id: 'bot_track',
      slot: 'bottom',
      name: 'Track pants',
      rarity: 'common',
      kind: 'track',
      c: '#e0483e',
      c2: '#ffffff'
    },
    { id: 'bot_jeans', slot: 'bottom', name: 'Wide jeans', rarity: 'common', kind: 'wide', c: '#6f8fc4' },
    { id: 'bot_hakama', slot: 'bottom', name: 'Hakama', rarity: 'rare', kind: 'hakama', c: '#2d3550' },
    {
      id: 'bot_chima',
      slot: 'bottom',
      name: 'Chima skirt',
      rarity: 'rare',
      kind: 'chima',
      c: '#c8323e',
      c2: '#f2c14e'
    },
    {
      id: 'bot_ninja',
      slot: 'bottom',
      name: 'Shinobi pants',
      rarity: 'epic',
      kind: 'ninja',
      c: '#2b2f3d',
      c2: '#9aa3ad'
    },
    {
      id: 'bot_goldhakama',
      slot: 'bottom',
      name: 'Golden hakama',
      rarity: 'legendary',
      kind: 'hakama',
      c: '#e0ad2e',
      c2: '#fff1a8'
    },

    // Shoes
    {
      id: 'shoe_loafer',
      slot: 'shoes',
      name: 'Loafers',
      rarity: 'common',
      free: true,
      kind: 'loafer',
      c: '#4a2f24'
    },
    {
      id: 'shoe_sneaker',
      slot: 'shoes',
      name: 'White sneakers',
      rarity: 'common',
      kind: 'sneaker',
      c: '#f7f7fb',
      c2: '#d3d6dd'
    },
    {
      id: 'shoe_geta',
      slot: 'shoes',
      name: 'Geta sandals',
      rarity: 'rare',
      kind: 'geta',
      c: '#c98d4e',
      c2: '#c8323e'
    },
    { id: 'shoe_tabi', slot: 'shoes', name: 'Tabi boots', rarity: 'rare', kind: 'tabi', c: '#2b2f3d' },
    {
      id: 'shoe_kkotsin',
      slot: 'shoes',
      name: 'Flower shoes',
      rarity: 'epic',
      kind: 'kkotsin',
      c: '#f29ac0',
      c2: '#f2c14e'
    },
    {
      id: 'shoe_cloud',
      slot: 'shoes',
      name: 'Cloud steppers',
      rarity: 'legendary',
      kind: 'cloud',
      c: '#ffffff'
    },

    // Hats & hair pieces
    {
      id: 'hat_sakura',
      slot: 'hat',
      name: 'Sakura hair clip',
      rarity: 'common',
      kind: 'sakura',
      c: '#f7a8c4'
    },
    {
      id: 'hat_hachimaki',
      slot: 'hat',
      name: 'Hachimaki',
      rarity: 'common',
      kind: 'hachimaki',
      c: '#ffffff',
      c2: '#c8323e'
    },
    { id: 'hat_bucket', slot: 'hat', name: 'Bucket hat', rarity: 'common', kind: 'bucket', c: '#e8dcc2' },
    {
      id: 'hat_catbeanie',
      slot: 'hat',
      name: 'Cat-ear beanie',
      rarity: 'rare',
      kind: 'catbeanie',
      c: '#2d3550'
    },
    {
      id: 'hat_kitsune',
      slot: 'hat',
      name: 'Kitsune mask',
      rarity: 'rare',
      kind: 'kitsune',
      c: '#ffffff',
      c2: '#c8323e'
    },
    {
      id: 'hat_binyeo',
      slot: 'hat',
      name: 'Binyeo hairpin',
      rarity: 'rare',
      kind: 'binyeo',
      c: '#e4b53c',
      c2: '#7fd6bf'
    },
    { id: 'hat_kasa', slot: 'hat', name: 'Straw kasa', rarity: 'epic', kind: 'kasa', c: '#d9b56e' },
    { id: 'hat_gat', slot: 'hat', name: 'Scholar\u2019s gat', rarity: 'epic', kind: 'gat', c: '#1d1b22' },
    {
      id: 'hat_dragon',
      slot: 'hat',
      name: 'Dragon crown',
      rarity: 'legendary',
      kind: 'dcrown',
      c: '#f2c14e',
      c2: '#c8323e'
    },

    // Extras
    {
      id: 'acc_fan',
      slot: 'extra',
      name: 'Uchiwa fan',
      rarity: 'common',
      kind: 'fan',
      c: '#f7f7fb',
      c2: '#c8323e'
    },
    { id: 'acc_boba', slot: 'extra', name: 'Bubble tea', rarity: 'common', kind: 'boba', c: '#e9d2b4' },
    {
      id: 'acc_glasses',
      slot: 'extra',
      name: 'Round glasses',
      rarity: 'common',
      kind: 'glasses',
      c: '#5e3d2a'
    },
    {
      id: 'acc_norigae',
      slot: 'extra',
      name: 'Norigae charm',
      rarity: 'rare',
      kind: 'norigae',
      c: '#c8323e',
      c2: '#e4b53c'
    },
    {
      id: 'acc_lantern',
      slot: 'extra',
      name: 'Paper lantern',
      rarity: 'rare',
      kind: 'lantern',
      c: '#e0483e',
      c2: '#2b2030'
    },
    {
      id: 'acc_lightstick',
      slot: 'extra',
      name: 'Lightstick',
      rarity: 'rare',
      kind: 'lightstick',
      c: '#a58be0'
    },
    {
      id: 'acc_katana',
      slot: 'extra',
      name: 'Katana',
      rarity: 'epic',
      kind: 'katana',
      c: '#dfe4ea',
      c2: '#2b2030',
      c3: '#c8323e'
    },
    { id: 'acc_foxtail', slot: 'extra', name: 'Fox tails', rarity: 'epic', kind: 'foxtail', c: '#f2a23b' },
    {
      id: 'acc_petals',
      slot: 'extra',
      name: 'Sakura storm',
      rarity: 'legendary',
      kind: 'petals',
      c: '#f7a8c4'
    },
  ];
  const BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  const SLOTS = [
    { key: 'hair', label: 'Hair' },
    { key: 'hairColor', label: 'Hair colour' },
    { key: 'eyes', label: 'Eyes' },
    { key: 'eyeColor', label: 'Eye colour' },
    { key: 'skin', label: 'Skin' },
    { key: 'top', label: 'Top' },
    { key: 'bottom', label: 'Bottom' },
    { key: 'shoes', label: 'Shoes' },
    { key: 'hat', label: 'Hat' },
    { key: 'extra', label: 'Extra' },
  ];
  const OPTIONAL = { hat: true, extra: true };
  const RARITY = {
    common: { label: 'Common', color: '#9aa3ad' },
    rare: { label: 'Rare', color: '#2f80ed' },
    epic: { label: 'Epic', color: '#9b51e0' },
    legendary: { label: 'Legendary', color: '#f2a900' },
  };
  const DEFAULT_LOOK = {
    skin: 's2',
    eyes: 'bright',
    eyeColor: 'brown',
    hairColor: 'black',
    hair: 'hair_twoblock',
    top: 'top_school',
    bottom: 'bot_slacks',
    shoes: 'shoe_loafer',
    hat: null,
    extra: null
  };

  // ---- Helpers -----------------------------------------------------------------------------------------------
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  };
  let uid = 0;
  const star = (x, y, r, fill) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(2) + ' ' + (y + Math.sin(a) * rr).toFixed(2);
    }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };
  const flower = (x, y, r, fill, mid = '#f2c14e') => {
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      p += `<ellipse cx="${(x + Math.cos(a) * r * .55).toFixed(2)}" cy="${(y + Math.sin(a) * r * .55).toFixed(2)}" rx="${(r * .5).toFixed(2)}" ry="${(r * .5).toFixed(2)}" fill="${fill}" ${S2}/>`;
    }
    return p + `<circle cx="${x}" cy="${y}" r="${(r * .28).toFixed(2)}" fill="${mid}"/>`;
  };

  // ---- Hair --------------------------------------------------------------------------------------------------
  function hairBack(style, c) {
    const d = shade(c, -0.28), m = shade(c, -0.12);
    switch (style) {
    case 'hime': return `<path d="M20 38 C16 64 18 90 26 98 L74 98 C82 90 84 64 80 38 Z" fill="${d}" ${S1}/><path d="M30 70 L30 96 M40 74 L41 97 M60 74 L59 97 M70 70 L70 96" stroke="${shade(c, -0.45)}" stroke-width="1"/>`;
    case 'bob': return `<path d="M20 38 C17 58 22 68 30 68 L70 68 C78 68 83 58 80 38 Z" fill="${d}" ${S1}/>`;
    case 'wolf': return `<path d="M21 38 C18 56 20 66 26 70 L30 62 L34 70 L38 62 L62 62 L66 70 L70 62 L74 70 C80 66 82 56 79 38 Z" fill="${d}" ${S1}/>`;
    case 'curtain': return `<path d="M21 38 C19 54 22 60 28 60 L72 60 C78 60 81 54 79 38 Z" fill="${d}" ${S1}/>`;
    case 'pony': return `<path d="M70 20 C92 18 96 44 88 66 C86 76 80 84 76 86 C80 74 80 60 76 48 C74 40 70 32 66 28 Z" fill="${m}" ${S1}/><path d="M82 30 C88 44 86 60 80 76" stroke="${shade(c, -0.4)}" stroke-width="1" fill="none"/>`;
    case 'twin': return `<path d="M24 26 C4 34 2 66 10 92 C12 98 18 100 20 96 C16 80 18 56 30 40 Z" fill="${m}" ${S1}/><path d="M76 26 C96 34 98 66 90 92 C88 98 82 100 80 96 C84 80 82 56 70 40 Z" fill="${m}" ${S1}/><path d="M14 50 C10 64 12 80 16 92 M86 50 C90 64 88 80 84 92" stroke="${shade(c, -0.4)}" stroke-width="1" fill="none"/>`;
    case 'braid': {
      let b = '';
      for (let i = 0; i < 6; i++) {
        const y = 62 + i * 7.5;
        b += `<ellipse cx="${78 + (i % 2 ? 1.5 : -1.5)}" cy="${y}" rx="6" ry="5" fill="${m}" ${S2}/>`;
      }
      return `<path d="M21 38 C19 54 24 62 34 62 L66 62 C76 62 81 54 79 38 Z" fill="${d}" ${S1}/>` + b + `<path d="M74 104 L78 110 L82 104 Z" fill="${m}" ${S2}/><rect x="74" y="100" width="8" height="4" rx="2" fill="#c8323e" ${S2}/>`;
    }
    case 'spirit': return `<path d="M18 34 C2 54 6 92 20 104 C20 92 24 84 28 80 C24 96 32 108 40 110 L60 110 C68 108 76 96 72 80 C76 84 80 92 80 104 C94 92 98 54 82 34 Z" fill="${m}" ${S1}/><path d="M24 60 C22 76 26 92 32 102 M76 60 C78 76 74 92 68 102 M50 70 L50 106" stroke="${shade(c, 0.35)}" stroke-width="1.4" fill="none" opacity=".8"/>`;
    default: return '';
    }
  }

function shine(y = 22) {
    return `<path d="M33 ${y + 2} C40 ${y - 4} 60 ${y - 4} 67 ${y + 2}" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/><path d="M36 ${y + 1} L39 ${y - 1} M60 ${y - 1} L63 ${y + 1}" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
  }

function hairFront(style, c) {
    const d = shade(c, -0.3), sl = `stroke="${d}" stroke-width="1" fill="none" stroke-linecap="round"`;
    const crown = `M21 44 C14 2 86 2 79 44`;
    switch (style) {
    case 'hime': return `<path d="${crown} L79 58 L74 58 L74 37 L26 37 L26 58 L21 58 Z" fill="${c}" ${S1}/><path d="M30 35 L30 37 M38 34 L38 37 M46 34 L46 37 M54 34 L54 37 M62 34 L62 37 M70 35 L70 37" ${sl}/>` + shine(18);
    case 'twoblock': return `<path d="${crown} C76 36 74 32 70 30 C66 34 60 38 54 38 C56 34 56 30 52 28 C48 34 40 38 34 38 C36 34 34 30 30 30 C26 34 23 38 21 44 Z" fill="${c}" ${S1}/><path d="M34 24 C40 28 44 32 46 36 M54 22 C58 28 62 32 66 34 M44 16 C46 22 50 26 52 28" ${sl}/>` + shine(17);
    case 'curtain': return `<path d="${crown} C78 40 72 30 58 28 C54 30 52 34 50 40 C48 34 46 30 42 28 C28 30 22 40 21 44 Z" fill="${c}" ${S1}/><path d="M50 40 C50 30 48 22 46 14 M58 28 C64 30 70 34 74 40 M42 28 C36 30 30 34 26 40" ${sl}/><path d="M21 44 C20 50 21 56 24 60 L26 50 Z M79 44 C80 50 79 56 76 60 L74 50 Z" fill="${c}" ${S1}/>` + shine(17);
    case 'wolf': return `<path d="${crown} L80 52 L74 46 L72 54 L68 40 C62 36 56 38 52 42 C52 36 48 32 44 32 L40 40 L36 32 C30 34 26 40 26 46 L24 54 L22 46 L20 52 Z" fill="${c}" ${S1}/><path d="M44 32 C46 24 48 18 52 14 M62 34 C64 28 66 22 70 18 M34 34 C34 28 36 22 40 18" ${sl}/>` + shine(17);
    case 'bob': return `<path d="${crown} L80 60 C80 64 76 66 74 62 L74 38 L26 38 L26 62 C24 66 20 64 20 60 Z" fill="${c}" ${S1}/><path d="M32 36 L33 38 M41 35 L41 38 M50 35 L50 38 M59 35 L59 38 M68 36 L67 38" ${sl}/>` + shine(18);
    case 'pony': return `<path d="${crown} C76 36 70 30 60 30 C56 32 52 36 50 40 C48 36 44 32 40 30 C30 30 24 36 21 44 Z" fill="${c}" ${S1}/><path d="M50 40 C50 30 49 22 48 14 M40 30 C34 28 30 24 28 20" ${sl}/><path d="M66 22 C70 18 76 18 78 22 C76 26 70 28 66 26 Z" fill="#c8323e" ${S2}/>` + shine(17);
    case 'odango': return `<circle cx="26" cy="14" r="10" fill="${c}" ${S1}/><circle cx="74" cy="14" r="10" fill="${c}" ${S1}/><path d="M20 12 C24 8 30 8 32 12 M68 12 C72 8 78 8 80 12" ${sl}/><path d="${crown} C76 36 70 30 60 30 C56 32 52 36 50 40 C48 36 44 32 40 30 C30 30 24 36 21 44 Z" fill="${c}" ${S1}/><path d="M50 40 C50 30 49 22 48 14" ${sl}/><rect x="30" y="18" width="5" height="5" rx="1.5" fill="#f29ac0" ${S2} transform="rotate(30 32 20)"/><rect x="65" y="18" width="5" height="5" rx="1.5" fill="#f29ac0" ${S2} transform="rotate(-30 68 20)"/>` + shine(17);
    case 'samurai': return `<path d="M21 44 C16 20 30 10 50 10 C70 10 84 20 79 44 C74 32 64 26 50 26 C36 26 26 32 21 44 Z" fill="${c}" ${S1}/><path d="M24 36 C26 30 30 26 36 24 M76 36 C74 30 70 26 64 24" ${sl}/><path d="M44 10 C44 2 56 2 56 10 L54 12 L46 12 Z" fill="${c}" ${S1}/><path d="M48 4 C50 -6 58 -8 62 -4 C56 -4 54 0 52 4 Z" fill="${c}" ${S1}/><rect x="45" y="8" width="10" height="3.5" rx="1" fill="#f7f7fb" ${S2}/>`;
    case 'twin': return `<path d="${crown} C76 36 70 30 60 30 C56 32 52 36 50 40 C48 36 44 32 40 30 C30 30 24 36 21 44 Z" fill="${c}" ${S1}/><path d="M50 40 C50 30 49 22 48 14" ${sl}/><path d="M16 26 L24 22 L26 30 L20 34 Z M84 26 L76 22 L74 30 L80 34 Z" fill="#2d3550" ${S2}/>` + shine(17);
    case 'braid': return `<path d="${crown} C76 36 70 30 60 30 C56 32 52 36 50 40 C48 36 44 32 40 30 C30 30 24 36 21 44 Z" fill="${c}" ${S1}/><path d="M50 40 C50 30 49 22 48 14 M60 30 C66 32 72 36 76 42" ${sl}/>` + shine(17);
    case 'spirit': return `<path d="${crown} L82 56 L76 50 L74 58 L70 42 C64 34 56 34 52 40 C50 34 46 30 40 30 L36 40 L32 32 C26 36 24 44 24 48 L20 56 L18 46 Z" fill="${c}" ${S1}/><path d="M20 24 L14 2 L32 14 Z M80 24 L86 2 L68 14 Z" fill="${c}" ${S1}/><path d="M21 18 L18 8 L27 14 Z M79 18 L82 8 L73 14 Z" fill="#f7c6d6"/><path d="M40 30 C42 22 44 16 48 12 M64 36 C66 28 68 22 72 18" ${sl}/><circle cx="50" cy="16" r="2.2" fill="#c8323e"/>` + shine(19);
    default: return '';
    }
  }

  // ---- Face --------------------------------------------------------------------------------------------------
  function eye(x, kind, ec, right) {
    const id = 'ir' + (uid++), dk = shade(ec, -0.5), lt = shade(ec, 0.45);
    const grad = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk}"/><stop offset=".55" stop-color="${ec}"/><stop offset="1" stop-color="${lt}"/></linearGradient></defs>`;
    const lash = right ? `M${x - 6} 41.5 C${x - 2} 38 ${x + 4} 38.4 ${x + 7} 42 L${x + 8.6} 40.4` : `M${x + 6} 41.5 C${x + 2} 38 ${x - 4} 38.4 ${x - 7} 42 L${x - 8.6} 40.4`;
    const open = (ry, lid, sparkle) => grad +
    `<ellipse cx="${x}" cy="46" rx="5.6" ry="${ry}" fill="#fff"/>` +
    `<ellipse cx="${x}" cy="46.6" rx="4.4" ry="${ry - 0.6}" fill="url(#${id})"/>` +
    `<ellipse cx="${x}" cy="47" rx="2.1" ry="${((ry - 0.6) * 0.5).toFixed(2)}" fill="${dk}"/>` +
    (sparkle ? star(x + 1.6, 43.6, 2.4, '#fff') + star(x - 1.8, 49, 1.1, '#fff') : `<circle cx="${x + 1.7}" cy="43.8" r="1.6" fill="#fff"/><circle cx="${x - 1.6}" cy="49" r=".8" fill="#fff"/>`) +
    `<path d="${lid}" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M${x - 4} ${(46 + ry + .3).toFixed(1)} Q${x} ${(46 + ry + 1.3).toFixed(1)} ${x + 4} ${(46 + ry + .3).toFixed(1)}" fill="none" stroke="${OL}" stroke-width=".8" opacity=".5"/>`;
    switch (kind) {
    case 'smile': return `<path d="M${x - 5.5} 47.5 Q${x} 40.5 ${x + 5.5} 47.5" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'gentle': return grad + `<path d="M${x - 5.6} 44.5 Q${x} 43 ${x + 5.6} 44.5 L${x + 5} 49.5 Q${x} 52.5 ${x - 5} 49.5 Z" fill="#fff"/><ellipse cx="${x}" cy="47.5" rx="4.2" ry="4.2" fill="url(#${id})"/><ellipse cx="${x}" cy="48" rx="2" ry="2.2" fill="${dk}"/><circle cx="${x + 1.5}" cy="46.2" r="1.3" fill="#fff"/><path d="M${x - 6} 44.6 Q${x} 42.4 ${x + 6} 44.6" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'cool': return grad + `<path d="M${x - 6} 44 Q${x} 41 ${x + 6} 43 L${x + 5} 49 Q${x} 51 ${x - 5} 49 Z" fill="#fff"/><ellipse cx="${x}" cy="46.5" rx="3.8" ry="3.9" fill="url(#${id})"/><ellipse cx="${x}" cy="46.8" rx="1.8" ry="2.2" fill="${dk}"/><circle cx="${x + 1.3}" cy="45" r="1.2" fill="#fff"/><path d="${right ? `M${x - 6.5} 44.5 Q${x} 40.5 ${x + 7} 43` : `M${x + 6.5} 44.5 Q${x} 40.5 ${x - 7} 43`}" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'sparkle': return open(6.2, lash, true);
    case 'wink': return right ? `<path d="M${x - 5.5} 46 Q${x} 42 ${x + 5.5} 46" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x + 5} 45 L${x + 8} 43.5" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>` : open(6, lash, false);
    default: return open(6, lash, false);
    }
  }

function face(L, skin) {
    const ec = EYEC[L.eyeColor] || EYEC.brown, k = L.eyes, brow = shade(HAIRC[L.hairColor] || HAIRC.black, -0.15);
    const by = k === 'cool' ? [36.6, 34.6] : [36, 35.4];
    return `<path d="M34 ${by[0]} Q39 ${by[1] - 1.5} 44 ${by[1]}" stroke="${brow}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M66 ${by[0]} Q61 ${by[1] - 1.5} 56 ${by[1]}" stroke="${brow}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    eye(39.5, k, ec, false) + eye(60.5, k, ec, true) +
    `<path d="M49.6 51.8 L50.6 52.6" stroke="${shade(skin, -0.3)}" stroke-width="1.2" stroke-linecap="round"/>` +
    (k === 'smile' || k === 'wink' ? `<path d="M46 55 Q50 59.5 54 55 Z" fill="#c8434e" ${S2}/>` : `<path d="M47 55.2 Q50 57.4 53 55.2" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linecap="round"/>`) +
    `<ellipse cx="31.5" cy="52.5" rx="4.6" ry="2.4" fill="#ff7f8f" opacity=".35"/><ellipse cx="68.5" cy="52.5" rx="4.6" ry="2.4" fill="#ff7f8f" opacity=".35"/>` +
    `<path d="M29 52.8 L30.5 51.4 M31.5 53 L33 51.6 M67 53 L68.5 51.6 M69.5 52.8 L71 51.4" stroke="#e8606f" stroke-width=".8" opacity=".6"/>`;
  }

  // ---- Body & clothes ----------------------------------------------------------------------------------------
  const TORSO = `M36 64 C36 60 41 58 50 58 C59 58 64 60 64 64 L65.5 88 L34.5 88 Z`;
  const shadeL = () => `<path d="M36 63 L41 62 L40 88 L34.6 88 Z" fill="#000" opacity=".1"/>`;
  function sleeves(col, cuff) {
    const d = shade(col, -0.15);
    return `<path d="M36 62 C30 63 27 68 26 76 L25.5 84 L34 84 L35.5 70" fill="${col}" ${S1}/><path d="M64 62 C70 63 73 68 74 76 L74.5 84 L66 84 L64.5 70" fill="${col}" ${S1}/>` +
    `<path d="M29 70 C28 74 27.6 78 27.5 82 M71 70 C72 74 72.4 78 72.5 82" stroke="${d}" stroke-width="1.2" fill="none"/>` +
    (cuff ? `<rect x="25.5" y="81" width="8.5" height="3.6" rx="1" fill="${cuff}" ${S2}/><rect x="66" y="81" width="8.5" height="3.6" rx="1" fill="${cuff}" ${S2}/>` : '');
  }
  const hands = skin => `<circle cx="29.8" cy="87" r="4.2" fill="${skin}" ${S1}/><circle cx="70.2" cy="87" r="4.2" fill="${skin}" ${S1}/>`;
  function top(it, skin) {
    const c = it.c, d = shade(c, -0.16), c2 = it.c2, c3 = it.c3;
    const body = col => `<path d="${TORSO}" fill="${col}" ${S1}/>` + shadeL();
    switch (it.kind) {
    case 'school': return sleeves(c) + body(c) + `<path d="M43 58.5 L50 66 L57 58.5" fill="#fff" ${S2}/><path d="M47 64 L50 61 L53 64 L51.5 74 L50 76 L48.5 74 Z" fill="${c2}" ${S2}/><circle cx="50" cy="80" r=".9" fill="${OL}"/><path d="M50 76 L50 88" stroke="${d}" stroke-width="1"/>` + hands(skin);
    case 'hoodie': return `<path d="M38 60 C35 52 65 52 62 60 C58 64 42 64 38 60 Z" fill="${d}" ${S1}/>` + sleeves(c, d) + body(c) + `<path d="M42 77 L58 77 L56 86 L44 86 Z" fill="${d}" ${S2}/><path d="M46 62 L45.4 71 M54 62 L54.6 71" stroke="${OL}" stroke-width="1.1"/><circle cx="45.4" cy="72" r="1.1" fill="#fff" ${S2}/><circle cx="54.6" cy="72" r="1.1" fill="#fff" ${S2}/><text x="50" y="75.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="4.4" fill="#fff" opacity=".9">SEOUL</text>` + hands(skin);
    case 'sailor': return sleeves(c, c2) + body(c) + `<path d="M36 61 L44 59 L50 72 L56 59 L64 61 L66 70 L56 70 L50 76 L44 70 L34 70 Z" fill="${c2}" ${S2}/><path d="M37 66 L44.5 66 M63 66 L55.5 66" stroke="#fff" stroke-width="1"/><path d="M45 71 L50 77 L55 71 L52 82 L50 80 L48 82 Z" fill="#c8323e" ${S2}/>` + hands(skin);
    case 'varsity': return sleeves(c2, c) + body(c) + `<path d="M50 60 L50 88" stroke="${OL}" stroke-width="1"/><path d="M44 59 C46 62 54 62 56 59 L56 61 C54 64 46 64 44 61 Z" fill="${c2}" ${S2}/><text x="43" y="75" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="9" fill="${c2}" stroke="${OL}" stroke-width=".5">K</text><circle cx="53" cy="70" r=".9" fill="${c2}"/><circle cx="53" cy="76" r=".9" fill="${c2}"/><circle cx="53" cy="82" r=".9" fill="${c2}"/><rect x="34.5" y="85" width="31" height="3" fill="${c2}" ${S2}/>` + hands(skin);
    case 'track': return sleeves(c) + body(c) + `<path d="M50 60 L50 88" stroke="${OL}" stroke-width="1"/><path d="M28 66 L26.8 83 M72 66 L73.2 83" stroke="${c2}" stroke-width="2"/><path d="M44 59 L50 65 L56 59" fill="${c2}" ${S2}/><rect x="49" y="64" width="2" height="5" fill="#ddd" ${S2}/>` + hands(skin);
    case 'gakuran': return sleeves(c) + body(c) + `<path d="M44 58 L56 58 L56 62 L44 62 Z" fill="${c}" ${S2}/><path d="M50 62 L50 88" stroke="#000" stroke-width="1"/>` + [66, 71.5, 77, 82.5].map(y => `<circle cx="50" cy="${y}" r="1.4" fill="${c2}" ${S2}/>`).join('') + `<path d="M26.5 80 L33.5 80 M66.5 80 L73.5 80" stroke="${c2}" stroke-width="1" opacity=".8"/>` + hands(skin);
    case 'jeogori': return sleeves(c, c3) + `<path d="M36 64 C36 60 41 58 50 58 C59 58 64 60 64 64 L64.5 76 L35.5 76 Z" fill="${c}" ${S1}/>` + `<path d="M43 58.5 L56 72 L60 64" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M43 58.5 L56 72 L60 64" fill="none" stroke="${OL}" stroke-width=".8"/><path d="M50 70 C46 72 44 78 45 86 L48 86 C48 80 49 74 51 71 Z" fill="${c2}" ${S2}/><path d="M51 70 C54 74 55 80 54 88 L51 88 C52 82 51 76 50 72 Z" fill="${c2}" ${S2}/><circle cx="50.5" cy="70.5" r="2.2" fill="${c2}" ${S2}/>` + hands(skin);
    case 'yukata': return sleeves(c) + `<path d="M26 70 C24 78 24 88 28 92 L36 90 L35 70 Z M74 70 C76 78 76 88 72 92 L64 90 L65 70 Z" fill="${c}" ${S1}/>` + body(c) + `<path d="M43 58.5 L56 76 M57 58.5 L51 67" stroke="#f7f7fb" stroke-width="2.4"/><rect x="34.8" y="74" width="30.4" height="6.5" fill="${c2}" ${S2}/><path d="M60 80.5 L64 88 L58 88 Z" fill="${c2}" ${S2}/>` + [[40, 66], [60, 86], [44, 85], [58, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#fff" stroke-width=".9" opacity=".8"/>`).join('') + hands(skin);
    case 'ninja': return sleeves(c) + body(c) + `<path d="M42 58 L58 80 M58 58 L50 68" stroke="${shade(c, 0.25)}" stroke-width="2.2"/><rect x="34.8" y="76" width="30.4" height="5" fill="${c2}" ${S2}/><path d="M26 74 L34 74 M66 74 L74 74 M26 78 L34 78 M66 78 L74 78" stroke="${shade(c, 0.25)}" stroke-width="1"/>` + hands(skin);
    case 'idol': return sleeves(c, c2) + body(c) + `<path d="M50 60 L44 88 M50 60 L56 88" stroke="${c3}" stroke-width="3"/><path d="M36 62 L42 60 L40 66 Z M64 62 L58 60 L60 66 Z" fill="${c2}" ${S2}/>` + star(42, 74, 3, c2) + star(58, 72, 2.2, c2) + `<path d="M28 62 C26 60 24 62 25 64 L32 64 Z M72 62 C74 60 76 62 75 64 L68 64 Z" fill="${c2}" ${S2}/>` + hands(skin);
    case 'dragon': return sleeves(c, c2) + `<path d="M36 64 C36 60 41 58 50 58 C59 58 64 60 64 64 L68 98 L32 98 Z" fill="${c}" ${S1}/>` + shadeL() + `<path d="M43 58.5 L50 68 L57 58.5" fill="${c2}" ${S2}/><circle cx="50" cy="78" r="8" fill="${c2}" ${S1}/><path d="M45 80 C46 74 52 72 55 76 C52 76 50 80 53 82 C50 84 46 83 45 80 Z" fill="${c}"/><circle cx="52" cy="76" r=".8" fill="${c2}"/><rect x="33" y="88" width="34" height="3.5" fill="${c2}" ${S2}/>` + hands(skin);
    default: return sleeves(c) + body(c) + hands(skin);
    }
  }

function legs(skin) {
    return `<rect x="40.5" y="86" width="8" height="20" rx="3" fill="${skin}" ${S1}/><rect x="51.5" y="86" width="8" height="20" rx="3" fill="${skin}" ${S1}/>`;
  }

function bottom(it) {
    const c = it.c, d = shade(c, -0.22), c2 = it.c2;
    switch (it.kind) {
    case 'pleat': return `<path d="M36.5 84 L63.5 84 L68 99 L32 99 Z" fill="${c}" ${S1}/>` + [40, 45, 50, 55, 60].map(x => `<path d="M${x} 85 L${(x + (x - 50) * .35).toFixed(1)} 98.5" stroke="${d}" stroke-width="1"/>`).join('') + `<path d="M33 96 L67 96" stroke="${c2}" stroke-width="1.2"/>`;
    case 'track': return `<path d="M37 84 L63 84 L61.5 106 L52 106 L50 91 L48 106 L38.5 106 Z" fill="${c}" ${S1}/><path d="M38.6 88 L39.6 105 M61.4 88 L60.4 105" stroke="${c2}" stroke-width="1.8"/>`;
    case 'wide': return `<path d="M37 84 L63 84 L65 106 L52 106 L50 90 L48 106 L35 106 Z" fill="${c}" ${S1}/><path d="M50 85 L50 90 M42 96 L41.5 104 M58 96 L58.5 104" stroke="${d}" stroke-width="1"/><path d="M35.5 103 L48 103 M52 103 L64.5 103" stroke="${shade(c, 0.3)}" stroke-width="1.2"/>`;
    case 'hakama': return `<path d="M36.5 83 L63.5 83 L70 107 L52 107 L50 96 L48 107 L30 107 Z" fill="${c}" ${S1}/>` + [41, 46, 54, 59].map(x => `<path d="M${x} 84 L${(x + (x - 50) * .45).toFixed(1)} 106" stroke="${d}" stroke-width="1"/>`).join('') + `<rect x="36" y="83" width="28" height="3" fill="${c2 || shade(c, 0.35)}" ${S2}/>`;
    case 'chima': return `<path d="M35.5 76 L64.5 76 L72 108 L28 108 Z" fill="${c}" ${S1}/><path d="M35.5 76 L64.5 76 L64.8 80 L35.2 80 Z" fill="#fff" ${S2}/>` + [42, 50, 58].map(x => `<path d="M${x} 81 L${x + (x - 50) * .5} 107" stroke="${d}" stroke-width="1"/>`).join('') + `<path d="M29.6 102 L70.4 102" stroke="${c2}" stroke-width="2.4"/>`;
    case 'ninja': return `<path d="M37 84 L63 84 L62 100 L52 100 L50 90 L48 100 L38 100 Z" fill="${c}" ${S1}/><path d="M38.5 98 L48 98 L48 106 L39.5 106 Z M52 98 L61.5 98 L60.5 106 L52 106 Z" fill="${c2}" ${S2}/><path d="M39 100 L47.5 103 M39.5 103 L47.5 100 M52.5 100 L61 103 M52.5 103 L61 100" stroke="${OL}" stroke-width=".7"/>`;
    default: return `<path d="M37 84 L63 84 L61.5 106 L52 106 L50 91 L48 106 L38.5 106 Z" fill="${c}" ${S1}/><path d="M50 85 L50 90" stroke="${d}" stroke-width="1"/><path d="M44 87 L44 105 M56 87 L56 105" stroke="${d}" stroke-width=".8" opacity=".7"/>`;
    }
  }

function shoes(it) {
    const c = it.c, c2 = it.c2 || shade(c, -0.25);
    const one = (x, i) => {
      switch (it.kind) {
      case 'sneaker': return `<path d="M${x - 5.5} 103 L${x + 4} 103 C${x + 8} 104 ${x + 8.5} 108 ${x + 8.5} 111 L${x - 6} 111 Z" fill="${c}" ${S1}/><path d="M${x - 6} 109 L${x + 8.5} 109" stroke="${c2}" stroke-width="2"/><path d="M${x - 2} 104.5 L${x + 3} 104.5" stroke="${OL}" stroke-width=".7"/>`;
      case 'geta': return `<rect x="${x - 6}" y="107" width="14" height="2.6" rx="1" fill="${c}" ${S1}/><rect x="${x - 4}" y="109.6" width="2.4" height="2.6" fill="${shade(c, -0.25)}" ${S2}/><rect x="${x + 3.6}" y="109.6" width="2.4" height="2.6" fill="${shade(c, -0.25)}" ${S2}/><path d="M${x - 4} 107 L${x + 1} 103.5 L${x + 5} 107" fill="none" stroke="${c2}" stroke-width="1.6"/>`;
      case 'tabi': return `<path d="M${x - 5.5} 97 L${x + 4} 97 L${x + 4} 105 C${x + 8} 106 ${x + 8.5} 108 ${x + 8.5} 111 L${x - 6} 111 Z" fill="${c}" ${S1}/><path d="M${x + 4} 106 L${x + 4} 111" stroke="${shade(c, 0.3)}" stroke-width="1"/><path d="M${x - 5.5} 100 L${x + 4} 100 M${x - 5.5} 103 L${x + 4} 103" stroke="${shade(c, 0.3)}" stroke-width=".8"/>`;
      case 'kkotsin': return `<path d="M${x - 5.5} 105 L${x + 4} 104 C${x + 9} 104 ${x + 9} 108 ${x + 8} 111 L${x - 6} 111 Z" fill="${c}" ${S1}/><path d="M${x + 6} 104 C${x + 9} 102 ${x + 10} 104 ${x + 8.5} 106" fill="none" stroke="${OL}" stroke-width="1.2"/>` + flower(x + 1, 107.5, 3, c2, '#fff');
      case 'cloud': return `<g fill="${c}" ${S1}><circle cx="${x - 3}" cy="110" r="4"/><circle cx="${x + 3}" cy="109" r="4.6"/><circle cx="${x + 7}" cy="111" r="3"/></g><path d="M${x - 6} 112 C${x - 10} 116 ${x - 14} 115 ${x - 16} ${113 + i}" stroke="#bfe3ff" stroke-width="1.6" fill="none" opacity=".8"/>`;
      default: return `<path d="M${x - 5.5} 104 L${x + 4} 104 C${x + 8} 104.5 ${x + 8.5} 108 ${x + 8.5} 111 L${x - 6} 111 Z" fill="${c}" ${S1}/><path d="M${x - 2} 105.5 L${x + 4} 105.5" stroke="${shade(c, 0.35)}" stroke-width="1.2"/><path d="M${x - 6} 110 L${x + 8.5} 110" stroke="${OL}" stroke-width=".6"/>`;
      }
    };
    return one(44.5, 0) + one(55.5, 2);
  }

  // ---- Hats ---------------------------------------------------------------------------------------------------
  function hat(it) {
    const c = it.c, d = shade(c, -0.2), c2 = it.c2;
    switch (it.kind) {
    case 'sakura': return flower(70, 26, 7, c, '#fff') + flower(77, 34, 4.5, shade(c, 0.3), '#fff');
    case 'hachimaki': return `<path d="M21 32 C34 26 66 26 79 32 L79 38 C66 32 34 32 21 38 Z" fill="${c}" ${S1}/><circle cx="50" cy="32" r="3.2" fill="${c2}"/><path d="M79 34 C86 32 92 28 94 24 L95 30 C91 34 86 37 80 38 Z M80 36 C86 38 90 42 92 48 L87 46 C85 42 82 40 79 38 Z" fill="${c}" ${S1}/>`;
    case 'bucket': return `<path d="M27 30 C26 6 74 6 73 30 Z" fill="${c}" ${S1}/><path d="M18 34 C26 26 74 26 82 34 C74 38 26 38 18 34 Z" fill="${d}" ${S1}/><path d="M28 24 C40 20 60 20 72 24" stroke="${d}" stroke-width="1" fill="none"/>`;
    case 'catbeanie': return `<path d="M21 38 C17 4 83 4 79 38 Z" fill="${c}" ${S1}/><path d="M24 20 L20 2 L36 12 Z M76 20 L80 2 L64 12 Z" fill="${c}" ${S1}/><path d="M24 14 L23 7 L30 11 Z M76 14 L77 7 L70 11 Z" fill="#f29ac0"/><rect x="19" y="31" width="62" height="9" rx="4" fill="${d}" ${S1}/><path d="M26 32 L26 39 M34 32 L34 39 M42 32 L42 39 M50 32 L50 39 M58 32 L58 39 M66 32 L66 39 M74 32 L74 39" stroke="${shade(c, -0.4)}" stroke-width=".8"/>`;
    case 'kitsune': return `<g transform="rotate(18 72 22)"><path d="M58 14 L56 0 L66 8 L76 8 L86 0 L84 14 C86 24 80 32 71 34 C62 32 56 24 58 14 Z" fill="${c}" ${S1}/><path d="M57.5 3 L62 8 M84.5 3 L80 8" stroke="${c2}" stroke-width="2"/><path d="M62 18 C64 16 66 16 67 18 M75 18 C76 16 78 16 80 18" stroke="${c2}" stroke-width="1.6" fill="none"/><path d="M68 26 L71 29 L74 26" stroke="${OL}" stroke-width="1.2" fill="none"/><path d="M60 22 L64 22 M78 22 L82 22" stroke="${c2}" stroke-width="1.2"/></g>`;
    case 'binyeo': return `<path d="M18 22 L84 6" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M18 22 L84 6" stroke="${OL}" stroke-width=".7"/><circle cx="86" cy="5.5" r="4" fill="${c}" ${S1}/>` + flower(86, 5.5, 3.4, c2, c);
    case 'kasa': return `<path d="M8 32 L50 4 L92 32 C78 36 22 36 8 32 Z" fill="${c}" ${S1}/>` + [20, 32, 44, 56, 68, 80].map(x => `<path d="M50 6 L${x} ${(33 - Math.abs(x - 50) * .07).toFixed(1)}" stroke="${shade(c, -0.25)}" stroke-width=".8"/>`).join('') + `<path d="M28 34 C30 42 34 52 38 58 M72 34 C70 42 66 52 62 58" stroke="${OL}" stroke-width=".9" fill="none"/>`;
    case 'gat': return `<path d="M36 26 C36 8 64 8 64 26 Z" fill="${c}" opacity=".85" ${S1}/><ellipse cx="50" cy="27" rx="38" ry="6" fill="${c}" opacity=".85" ${S1}/><path d="M36 24 L64 24" stroke="${shade(c, 0.35)}" stroke-width="1.6"/><path d="M28 31 C30 40 34 52 38 60 M72 31 C70 40 66 52 62 60" stroke="#e4b53c" stroke-width="1.1" fill="none"/>` + [[29.5, 38], [32, 46], [35, 53], [70.5, 38], [68, 46], [65, 53]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#e4b53c"/>`).join('');
    case 'dcrown': return `<path d="M28 24 C16 20 12 12 16 6 C18 14 22 18 30 20 Z M72 24 C84 20 88 12 84 6 C82 14 78 18 70 20 Z" fill="${c}" ${S2}/><path d="M30 26 L28 8 L38 16 L44 2 L50 12 L56 2 L62 16 L72 8 L70 26 Z" fill="${c}" ${S1}/><rect x="29" y="22" width="42" height="6.5" rx="2" fill="${shade(c, -0.15)}" ${S1}/><circle cx="50" cy="16" r="3" fill="${c2}" ${S2}/><circle cx="38" cy="20" r="1.8" fill="#7fd6bf" ${S2}/><circle cx="62" cy="20" r="1.8" fill="#7fd6bf" ${S2}/>`;
    default: return '';
    }
  }

  // ---- Extras -------------------------------------------------------------------------------------------------
  function extra(it, layer) {
    const c = it.c, c2 = it.c2, c3 = it.c3;
    switch (it.kind) {
    case 'foxtail': return layer === 'back' ? [-30, 0, 30].map(a => `<g transform="rotate(${a} 58 88)"><path d="M58 88 C74 80 88 66 86 48 C92 58 94 74 84 86 C78 92 66 94 58 92 Z" fill="${c}" ${S1}/><path d="M86 48 C92 58 94 74 84 86 C86 74 86 62 82 54 Z" fill="#fff" ${S2}/></g>`).join('') : '';
    case 'petals': {
      if (layer === 'back') return `<circle cx="50" cy="60" r="50" fill="${c}" opacity=".14"/>`;
      if (layer !== 'fx') return '';
      const pts = [[8, 20], [90, 12], [4, 70], [96, 60], [16, 102], [86, 98], [28, -2], [72, -6]];
      return pts.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.1" fill="${c}" stroke="#e46c96" stroke-width=".6" transform="rotate(${i * 47} ${x} ${y})"/>`).join('');
    }
    case 'glasses': return layer === 'face' ? `<g fill="none" stroke="${c}" stroke-width="1.6"><circle cx="39.5" cy="46.5" r="7.2"/><circle cx="60.5" cy="46.5" r="7.2"/><path d="M46.7 45.5 Q50 43.5 53.3 45.5 M32.3 45 L22 42 M67.7 45 L78 42"/></g><path d="M35 42 L38 40" stroke="#fff" stroke-width="1.2" opacity=".8"/>` : '';
    case 'norigae': return layer === 'neck' ? `<path d="M58 76 L58 80" stroke="${c2}" stroke-width="1.2"/><circle cx="58" cy="82" r="3" fill="${c2}" ${S2}/><path d="M55.5 84 L54 98 M58 85 L58 100 M60.5 84 L62 98" stroke="${c}" stroke-width="1.6"/><rect x="55.5" y="86" width="5" height="3" rx="1" fill="${c}" ${S2}/>` : '';
    case 'fan': return layer === 'hand' ? `<rect x="69.2" y="80" width="2" height="16" rx="1" fill="#c98d4e" ${S2}/><circle cx="70.2" cy="72" r="11" fill="${c}" ${S1}/><circle cx="70.2" cy="72" r="5" fill="${c2}"/><path d="M60 72 L80.4 72 M70.2 61.5 L70.2 82.5 M63 65 L77.4 79 M77.4 65 L63 79" stroke="${shade(c, -0.15)}" stroke-width=".6"/>` : '';
    case 'boba': return layer === 'hand' ? `<path d="M64 74 L76 74 L74.5 92 L65.5 92 Z" fill="${c}" ${S1}/><path d="M64.4 79 L75.6 79" stroke="#fff" stroke-width="1" opacity=".8"/>` + [[67, 89], [70, 90], [73, 89], [68.5, 86.5], [71.5, 86.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#3a2a20"/>`).join('') + `<path d="M72 74 L75 62" stroke="#f29ac0" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="70" cy="74" rx="6" ry="1.6" fill="#fff" ${S2}/>` : '';
    case 'lantern': return layer === 'hand' ? `<path d="M70 86 L78 66" stroke="${c2}" stroke-width="1.6"/><ellipse cx="78" cy="78" rx="7" ry="8.5" fill="${c}" ${S1}/><rect x="74" y="68.6" width="8" height="2.4" fill="${c2}"/><rect x="74" y="85.4" width="8" height="2.4" fill="${c2}"/><path d="M71.5 75 L84.5 75 M71.2 79 L84.8 79 M71.6 83 L84.4 83" stroke="${shade(c, -0.25)}" stroke-width=".8"/><ellipse cx="76" cy="76" rx="2" ry="3.5" fill="#ffe08a" opacity=".7"/>` : '';
    case 'lightstick': return layer === 'hand' ? `<rect x="68.8" y="76" width="3" height="16" rx="1.2" fill="#2b2030" ${S2}/><circle cx="70.3" cy="70" r="11" fill="${c}" opacity=".25"/><circle cx="70.3" cy="70" r="7.5" fill="${shade(c, 0.4)}" ${S1}/>` + star(70.3, 70, 4, '#fff') : '';
    case 'katana': return layer === 'back' ? `<g transform="rotate(-38 50 74)"><rect x="16" y="71.5" width="70" height="5" rx="2.5" fill="${c2}" ${S1}/><rect x="70" y="71" width="18" height="6" rx="2" fill="${c3}" ${S1}/><path d="M74 71 L76 77 M79 71 L81 77 M84 71 L86 77" stroke="${OL}" stroke-width=".7"/><ellipse cx="69" cy="74" rx="1.6" ry="4.5" fill="#e4b53c" ${S2}/></g>` : '';
    default: return '';
    }
  }

  // ---- Compose ------------------------------------------------------------------------------------------------
  function render(look, opts = {}) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    const skin = SKIN[L.skin] || SKIN.s2, hc = HAIRC[L.hairColor] || HAIRC.black;
    const hairIt = BY_ID[L.hair] || BY_ID.hair_twoblock, style = hairIt.style;
    const topIt = BY_ID[L.top] || BY_ID.top_school, botIt = BY_ID[L.bottom] || BY_ID.bot_slacks, shoeIt = BY_ID[L.shoes] || BY_ID.shoe_loafer;
    const hatIt = L.hat && BY_ID[L.hat], exIt = L.extra && BY_ID[L.extra];
    const ex = layer => exIt ? extra(exIt, layer) : '';
    const chima = botIt.kind === 'chima';
    const skinSh = shade(skin, -0.12);
    const head =
    `<path d="M45 55 L55 55 L55 62 C53 63 47 63 45 62 Z" fill="${skinSh}" ${S1}/>` +
    `<ellipse cx="22.5" cy="46" rx="4" ry="5.6" fill="${skin}" ${S1}/><ellipse cx="77.5" cy="46" rx="4" ry="5.6" fill="${skin}" ${S1}/>` +
    `<path d="M23 38 C23 20 35 15 50 15 C65 15 77 20 77 38 C77 52 68 62 50 63 C32 62 23 52 23 38 Z" fill="${skin}" ${S1}/>` +
    `<path d="M25 44 C27 54 36 61 50 62 C40 59 32 54 27 46 Z" fill="${skinSh}" opacity=".55"/>` +
    face(L, skin);
    const body = ex('back') + hairBack(style, hc) + legs(skin) + shoes(shoeIt) + (chima ? '' : bottom(botIt)) +
    top(topIt, skin) + (chima ? bottom(botIt) + hands(skin) : '') + ex('neck') + head +
    hairFront(style, hc) + ex('face') + (hatIt ? hat(hatIt) : '') + ex('hand') + ex('fx');
    const w = opts.size || 100, h = Math.round(w * 1.3);
    const bob = opts.bounce ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -2.2;0 0" dur="${opts.speed || 1.1}s" begin="${opts.delay || 0}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>` : '';
    return `<svg class="sprite" viewBox="-6 -14 112 140" width="${w}" height="${h}" aria-hidden="true">` +
    `<ellipse cx="50" cy="113" rx="22" ry="4" fill="#000" opacity=".15"/><g>${bob}${body}</g></svg>`;
  }

  window.Sprites = { ITEMS, BY_ID, SLOTS, SKIN, HAIRC, EYEC, EYES, RARITY, DEFAULT_LOOK, OPTIONAL, render };
})();
