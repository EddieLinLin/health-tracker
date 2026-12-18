// Original pixel-art chibi character renderer (first pass).
// Every sprite here is drawn from simple shapes in code: no external artwork.
// Layers are drawn on one 40x56 grid, each with its own outline + 2-tone shading,
// then stacked back-to-front, so any single feature can be swapped on its own.
(function () {
  const W = 40, H = 56;

  // ---- colour helpers ----
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const shade = c => mix(c, [20, 18, 40], 0.22);
  const deep = c => mix(c, [12, 10, 28], 0.62);
  const light = c => mix(c, [255, 255, 255], 0.32);

  // ---- a layer is a grid of colour entries {c:[r,g,b], flat:bool} ----
  function Layer(opt = {}) {
    const g = new Array(W * H).fill(null);
    const L = {
      g, hl: !!opt.hl, noOutline: !!opt.noOutline,
      px(x, y, c, flat) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; g[y * W + x] = c === null ? null : { c: typeof c === 'string' ? hex(c) : c, flat: !!flat }; return L; },
      rect(x0, y0, x1, y1, c, flat) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.px(x, y, c, flat); return L; },
      ell(cx, cy, rx, ry, c, test, flat) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
          if (dx * dx + dy * dy <= 1 && (!test || test(x, y))) L.px(x, y, c, flat);
        } return L;
      },
      // horizontal run per row: rows = [[y, x0, x1], ...]
      rows(list, c, flat) { list.forEach(([y, a, b]) => L.rect(a, y, b, y, c, flat)); return L; },
      get(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? null : g[y * W + x]; },
    };
    return L;
  }

  // Shade + outline one layer into an RGBA list of pixels to paint.
  function finish(L) {
    const out = new Array(W * H).fill(null);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = L.get(x, y); if (!p) continue;
      let c = p.c;
      if (!p.flat) {
        const e = (dx, dy) => { const q = L.get(x + dx, y + dy); return !q || q.flat; };
        if (e(1, 0) || e(2, 0) || e(0, 1)) c = shade(c);
        else if (L.hl && (e(0, -1) || e(-1, 0))) c = light(c);
      }
      out[y * W + x] = c;
    }
    if (!L.noOutline) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (L.get(x, y)) continue;
      let n = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = L.get(x + dx, y + dy); if (q && !q.flat) { n = q; break } }
      if (n) out[y * W + x] = deep(n.c);
    }
    return out;
  }

  // ---- palettes ----
  const SKIN = { s1: '#ffe4cf', s2: '#f7d0b0', s3: '#e3ae84', s4: '#c08a5e', s5: '#8f5d3b' };
  const HAIR = { black: '#2d2638', brown: '#6b4229', honey: '#d4a04f', pink: '#f08fb3', silver: '#c9ccd8', lilac: '#a98be0' };
  const EYE = { brown: '#7a4a2a', blue: '#3c78d8', green: '#3c9a5a', violet: '#8a4fd0' };

  // ---- parts: each returns {back?:Layer, front?:Layer} or a Layer ----
  // anchors on the 40x56 grid
  const A = { headC: [20, 17.5], neck: [20, 28], navel: [20, 36], hipY: 38, footY: 49 };

  function body(L, skin, f) {
    const S = SKIN[skin] || SKIN.s2;
    const b = Layer();
    // legs, arms, torso, neck, head (head last so it sits on top inside the layer)
    b.rect(16, 38, 19, 48, S).rect(21, 38, 24, 48, S);
    b.rect(12, 29 + f, 14, 37, S).rect(26, 29 + f, 28, 37, S);
    b.ell(13, 38.5, 1.8, 1.6, S).ell(27, 38.5, 1.8, 1.6, S);
    b.rect(15, 29 + f, 25, 38, S);
    b.rect(18, 26 + f, 22, 29 + f, S);
    b.ell(8.4, 19 + f, 1.6, 2.2, S).ell(31.6, 19 + f, 1.6, 2.2, S);
    b.ell(A.headC[0], A.headC[1] + f, 11.5, 10.5, S);
    return b;
  }

  function face(style, eyeCol, skin, f, blink) {
    const L = Layer({ noOutline: true }), E = hex(EYE[eyeCol] || EYE.brown), dark = '#2a1f2e';
    const y = 18 + f;
    const eye = x => {
      if (blink) { L.rect(x, y + 3, x + 3, y + 3, dark, true); return }
      if (style === 'smile') { L.px(x, y + 2, dark, true).rect(x + 1, y + 1, x + 2, y + 1, dark, true).px(x + 3, y + 2, dark, true); return }
      L.rect(x, y, x + 3, y, dark, true);                 // upper lash line
      L.rect(x, y + 1, x + 3, y + 4, E, true);             // iris
      L.rect(x + 1, y + 1, x + 2, y + 2, mix(E, [10, 8, 20], .55), true); // pupil
      L.px(x + 1, y + 1, '#ffffff', true).px(x + 3, y + 3, mix(E, [255, 255, 255], .5), true); // shines
      if (style === 'sharp') L.px(x + (x < 20 ? 0 : 3), y - 1, dark, true);
    };
    eye(13); eye(23);
    L.rect(19, y + 7, 20, y + 7, '#a4505a', true);         // mouth
    const blush = mix(hex(SKIN[skin] || SKIN.s2), [240, 120, 130], .45);
    L.rect(11, y + 5, 12, y + 5, blush, true).rect(27, y + 5, 28, y + 5, blush, true);
    return L;
  }

  const HAIRS = {
    spiky: { name: 'Spiky crop', draw(c, f) {
      const fr = Layer({ hl: true }), y = f;
      fr.ell(20, 13.5 + y, 12.6, 8.2, c, (x, yy) => yy <= 15 + y);
      fr.rows([[4 + y, 14, 15], [3 + y, 19, 21], [4 + y, 25, 26], [5 + y, 12, 28]], c);
      // jagged fringe
      [[9, 14, 16], [12, 14, 16], [15, 14, 15], [18, 14, 16], [21, 14, 15], [24, 14, 16], [27, 14, 15], [30, 14, 16]].forEach(([x, a, b]) => fr.rect(x - 1, a + y, x + 1, b + y, c));
      fr.rect(7, 13 + y, 9, 20 + y, c).rect(31, 13 + y, 33, 20 + y, c);
      return { front: fr };
    } },
    long: { name: 'Long with bangs', draw(c, f) {
      const bk = Layer(), fr = Layer({ hl: true }), y = f;
      bk.rect(8, 16 + y, 32, 40, c).ell(20, 40, 12, 3, c);
      fr.ell(20, 13.5 + y, 12.8, 8.6, c, (x, yy) => yy <= 15 + y);
      for (let x = 10; x <= 30; x += 2) fr.rect(x, 15 + y, x + 1, 15 + y + ((x / 2) % 2), c);
      fr.rect(7, 14 + y, 10, 36 + y * 0, c).rect(30, 14 + y, 33, 36, c);
      fr.rows([[37, 7, 9], [38, 8, 9], [37, 31, 33], [38, 31, 32]], c);
      return { back: bk, front: fr };
    } },
  };

  const TOPS = {
    school: { name: 'School shirt', draw(f) {
      const L = Layer(), W_ = '#f4f6fb', T = '#cf3b4b';
      L.rect(15, 29 + f, 25, 38, W_).rect(11, 29 + f, 14, 34, W_).rect(26, 29 + f, 29, 34, W_);
      L.rows([[29 + f, 17, 18], [29 + f, 22, 23]], '#dfe5ef');
      L.rect(19, 29 + f, 21, 30 + f, T).rect(20, 31 + f, 20, 35, T).rect(19, 34, 21, 36, T);
      return L;
    } },
    jeogori: { name: 'Jeogori jacket', draw(f) {
      const L = Layer(), M = '#7fd3b8', C = '#f2f0e6', R = '#d8435c', Y = '#f2c14e';
      L.rect(15, 29 + f, 25, 34, M).rect(11, 29 + f, 14, 37, M).rect(26, 29 + f, 29, 37, M);
      L.rect(11, 35, 14, 35, Y).rect(26, 35, 29, 35, Y).rect(11, 36, 14, 37, R).rect(26, 36, 29, 37, R); // saekdong cuffs
      L.rows([[29 + f, 17, 23], [30 + f, 18, 22]], C);   // white collar band (dongjeong)
      L.rect(19, 31 + f, 22, 33 + f, R).rect(21, 33 + f, 21, 38, R).rect(23, 33 + f, 23, 37, R); // ribbon + ties
      return L;
    } },
  };

  const BOTTOMS = {
    slacks: { name: 'Slacks', draw() {
      const L = Layer(), N = '#3b4766';
      L.rect(15, 36, 25, 39, N).rect(15, 40, 19, 47, N).rect(21, 40, 25, 47, N);
      return L;
    } },
    chima: { name: 'Chima skirt', draw(f) {
      const L = Layer(), P = '#f29ab8';
      for (let y = 33 + f; y <= 48; y++) { const w = 6 + Math.round((y - 33) * 0.62); L.rect(20 - w, y, 19 + w, y, P) }
      for (let x = 14; x <= 26; x += 4) L.rect(x, 40, x, 48, mix(hex(P), [180, 60, 110], .35));
      return L;
    } },
  };

  const SHOES = {
    loafer: { name: 'Loafers', draw() { const L = Layer(), B = '#5b3a2a'; L.rect(15, 47, 19, 50, B).rect(21, 47, 25, 50, B).rect(14, 49, 15, 50, B).rect(25, 49, 26, 50, B); return L } },
    kkotsin: { name: 'Flower shoes', draw() { const L = Layer(), P = '#e95f86'; L.rect(15, 48, 19, 50, P).rect(21, 48, 25, 50, P); L.px(17, 48, '#ffe27a', true).px(23, 48, '#ffe27a', true); return L } },
  };

  const HATS = {
    none: { name: 'None', draw() { return null } },
    hachimaki: { name: 'Hachimaki', draw(f) {
      const L = Layer(), Wt = '#f7f7f7', R = '#e03b3b';
      L.rect(8, 11 + f, 32, 12 + f, Wt);
      L.rows([[12 + f, 33, 35], [13 + f, 34, 37], [14 + f, 35, 38], [11 + f, 33, 34]], Wt);
      L.ell(20, 11.5 + f, 1.6, 1.6, R, null, true);
      return L;
    } },
  };

  const DEFAULT = { skin: 's2', eyes: 'bright', eyeColor: 'brown', hair: 'spiky', hairColor: 'black', top: 'school', bottom: 'slacks', shoes: 'loafer', hat: 'none' };

  // Build the ordered layer list for one animation frame.
  // Layer order (back → front): hair back, body, bottom, top, shoes, face, hair front, hat.
  function layers(look, frame) {
    const L = { ...DEFAULT, ...look }, f = frame === 1 ? 1 : 0, blink = frame === 2;
    const hc = HAIR[L.hairColor] || HAIR.black, hair = (HAIRS[L.hair] || HAIRS.spiky).draw(hc, f);
    return [
      ['hairBack', hair.back],
      ['body', body(null, L.skin, f)],
      ['bottom', (BOTTOMS[L.bottom] || BOTTOMS.slacks).draw(f)],
      ['top', (TOPS[L.top] || TOPS.school).draw(f)],
      ['shoes', (SHOES[L.shoes] || SHOES.loafer).draw(f)],
      ['face', face(L.eyes, L.eyeColor, L.skin, f, blink)],
      ['hairFront', hair.front],
      ['hat', (HATS[L.hat] || HATS.none).draw(f)],
    ].filter(x => x[1]);
  }

  // Layer cache: changing one feature only re-rasterises that layer.
  const cache = new Map();
  function rasterKey(name, look, frame) {
    const k = { hairBack: ['hair', 'hairColor'], body: ['skin'], bottom: ['bottom'], top: ['top'], shoes: ['shoes'], face: ['eyes', 'eyeColor', 'skin'], hairFront: ['hair', 'hairColor'], hat: ['hat'] }[name];
    return name + '|' + frame + '|' + k.map(p => look[p]).join(',');
  }

  function renderFrame(look, frame, ctx) {
    const L = { ...DEFAULT, ...look };
    const img = ctx.createImageData(W, H), d = img.data;
    for (const [name, layer] of layers(L, frame)) {
      const key = rasterKey(name, L, frame);
      let px = cache.get(key);
      if (!px) { px = finish(layer); cache.set(key, px) }
      for (let i = 0; i < px.length; i++) { const c = px[i]; if (!c) continue; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255 }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Mount an animated, pixel-sharp character into an element.
  function mount(el, look, scale = 4) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.style.cssText = `width:${W * scale}px;height:${H * scale}px;image-rendering:pixelated;image-rendering:crisp-edges;display:block`;
    el.innerHTML = ''; el.appendChild(cv);
    const ctx = cv.getContext('2d');
    let cur = { ...look }, t = 0, alive = true;
    const seq = [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 2, 0, 1, 1]; // breathe, breathe, breathe, blink
    const tick = () => { if (!alive || !cv.isConnected) return; renderFrame(cur, seq[t++ % seq.length], ctx); setTimeout(tick, 260) };
    tick();
    return { set(patch) { cur = { ...cur, ...patch }; renderFrame(cur, 0, ctx) }, stop() { alive = false } };
  }

  window.Pixel = {
    W, H, mount, renderFrame, DEFAULT, SKIN, HAIR, EYE,
    PARTS: {
      hair: Object.fromEntries(Object.entries(HAIRS).map(([k, v]) => [k, v.name])),
      top: Object.fromEntries(Object.entries(TOPS).map(([k, v]) => [k, v.name])),
      bottom: Object.fromEntries(Object.entries(BOTTOMS).map(([k, v]) => [k, v.name])),
      shoes: Object.fromEntries(Object.entries(SHOES).map(([k, v]) => [k, v.name])),
      hat: Object.fromEntries(Object.entries(HATS).map(([k, v]) => [k, v.name])),
      eyes: { bright: 'Bright', sharp: 'Sharp', smile: 'Smile' },
    },
  };
})();
