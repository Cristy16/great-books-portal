/* ==========================================================================
   Blockfolio — art.js
   A tiny voxel renderer that draws every illustration as inline SVG, so the
   site ships with zero image files. Scenes are referenced by name from
   data.js (`image.art`). When `image.src` is set, app.js shows an <img>
   instead and nothing here runs for that slot.

   Blocks use an oblique projection: each block has a square front face, a
   top face and a right face, offset by D per step of depth (z). Hidden faces
   are culled; the rest are painted back-to-front.
   All characters and creatures are original designs.
   ========================================================================== */
(function () {
  'use strict';

  const S = 16; // front face size
  const D = 8;  // depth offset per z step
  let uid = 0;

  /* ---------- block palette ---------- */
  const DIRT = { front: '#9A6640', side: '#7C5131', speck: 'rgba(60,30,10,.22)' };
  const PAL = {
    grass:     { top: '#86C96F', ...DIRT, band: '#6BAF5D', bandSide: '#5A9A4D' },
    dirt:      { top: '#B57A4E', ...DIRT },
    path:      { top: '#E2C08A', ...DIRT, band: '#D3B07A', bandSide: '#BC9862' },
    stone:     { top: '#C9CDD2', front: '#A7ADB5', side: '#8A9099', speck: 'rgba(40,45,55,.18)' },
    deep:      { top: '#6A6280', front: '#4E4760', side: '#3D374C', speck: 'rgba(0,0,0,.28)' },
    brick:     { top: '#E6DFD0', front: '#CFC6B3', side: '#ADA38F', line: 'rgba(90,75,50,.22)' },
    bwin:      { top: '#E6DFD0', front: '#CFC6B3', side: '#ADA38F', win: '#FFD866', frame: '#6E5F4A' },
    roof:      { top: '#E07A5F', front: '#C25E45', side: '#9E4A36', line: 'rgba(90,30,20,.2)' },
    roofBlue:  { top: '#6FA3D8', front: '#4F86C0', side: '#3D6C9F', line: 'rgba(20,40,80,.2)' },
    wood:      { top: '#B38554', front: '#8A5E37', side: '#6E4A2B', speck: 'rgba(40,20,5,.25)' },
    plank:     { top: '#E6B97F', front: '#D2A068', side: '#AE8150', line: 'rgba(90,55,25,.28)' },
    window:    { top: '#E6B97F', front: '#D2A068', side: '#AE8150', win: '#FFD866', frame: '#6E4A2B' },
    door:      { top: '#B38554', front: '#7A4F2C', side: '#5F3D22', door: true },
    gate:      { top: '#B38554', front: '#4A2F1B', side: '#3A2414' },
    leaves:    { top: '#7CC46A', front: '#5DAA4E', side: '#478C3B', hi: '#93D47F' },
    leaves2:   { top: '#6DB85C', front: '#4F9B42', side: '#3E7F34', hi: '#86C96F' },
    pine:      { top: '#4F8F5A', front: '#3D7A4A', side: '#30633B', hi: '#5FA36A' },
    pineSnow:  { top: '#FFFFFF', front: '#3D7A4A', side: '#30633B', band: '#F4F8FC', bandSide: '#D6E1EC' },
    palm:      { top: '#8AD06A', front: '#6BB552', side: '#55983F', hi: '#A5DE87' },
    palmwood:  { top: '#C9A06A', front: '#A97E4E', side: '#8C653C', line: 'rgba(80,50,20,.25)' },
    blossom:   { top: '#FBC4D8', front: '#F3A5C2', side: '#DB86A6', hi: '#FFE0EC' },
    blossom2:  { top: '#F7B1CB', front: '#EC93B5', side: '#D47797', hi: '#FFD3E4' },
    water:     { top: '#8FD3F7', front: '#5AB2E6', side: '#4497CB', hi: '#BFE8FF', hiW: 6 },
    snow:      { top: '#FFFFFF', front: '#EAF1F8', side: '#CCD8E5', speck: 'rgba(120,150,190,.18)' },
    snowgrass: { top: '#FFFFFF', ...DIRT, band: '#F4F8FC', bandSide: '#D6E1EC' },
    snowstone: { top: '#FFFFFF', front: '#A7ADB5', side: '#8A9099', band: '#F4F8FC', bandSide: '#D6E1EC', speck: 'rgba(40,45,55,.18)' },
    sand:      { top: '#F6E2AE', front: '#EBCF8E', side: '#D2B474', speck: 'rgba(140,100,40,.18)' },
    sandstone: { top: '#F0CF92', front: '#DDB273', side: '#C0965B', line: 'rgba(120,80,30,.25)' },
    cactus:    { top: '#6FBF6A', front: '#4FA352', side: '#3D8742', hi: '#8BD486', hiW: 2 },
    lava:      { top: '#FFB547', front: '#FF8A2A', side: '#E0661A', hi: '#FFE07A', hiW: 6 },
    drygrass:  { top: '#C2BC72', ...DIRT, band: '#ABA457', bandSide: '#958F48' },
    marble:    { top: '#F6F1E7', front: '#E4DCCB', side: '#C9BFAB', speck: 'rgba(120,100,70,.12)' },
    marble2:   { top: '#E4DCCB', front: '#CBBFA8', side: '#AFA28A' },
    snowbrick: { top: '#FFFFFF', front: '#CFC6B3', side: '#ADA38F', band: '#F4F8FC', bandSide: '#D6E1EC' },
    cave:      { top: '#2B3A2E', front: '#1E2A22', side: '#16201A' },
    thatch:    { top: '#D9B56A', front: '#C49A4E', side: '#A57F3C', line: 'rgba(110,70,20,.25)' },
    boot:      { top: '#4A2E1A', front: '#3B2414', side: '#2C1B0F' },
    breeches:  { top: '#8C8F9C', front: '#747886', side: '#5E626E' },
    coat:      { top: '#3F6FB5', front: '#2F5A98', side: '#24477A', hi: '#E9B949', hiW: 2 },
    skin:      { top: '#F2C9A0', front: '#E2B48A', side: '#C99A70' },
    hair:      { top: '#6B4426', front: '#5A3A22', side: '#462C19' },
    bookRed:   { top: '#C85A4A', front: '#A8443A', side: '#F3EAD6', spine: '#E9B949' },
    bookBlue:  { top: '#4F7FB8', front: '#3C679C', side: '#F3EAD6', spine: '#E9B949' },
    bookGreen: { top: '#5FA35A', front: '#4A8A47', side: '#F3EAD6', spine: '#E9B949' },
    bookTan:   { top: '#D9A866', front: '#BF8E4E', side: '#F3EAD6', spine: '#7A4A28' }
  };

  /* ---------- helpers ---------- */
  function hash(x, y, z) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  const rect = (x, y, w, h, fill, extra = '') =>
    `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="${fill}"${extra}/>`;
  const poly = (pts, fill) => `<polygon points="${pts}" fill="${fill}"/>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Screen position of a block's front face (top-left). */
  const at = (x, y, z, H) => ({ X: x * S + z * D, Y: H - (y + 1) * S - z * D });
  /** Centre of a block's top face — where sprites "stand". */
  const topC = (x, y, z, H) => { const p = at(x, y, z, H); return { x: p.X + S / 2 + D / 2, y: p.Y - D / 2 }; };

  /* ---------- world ---------- */
  class World {
    constructor() { this.m = new Map(); }
    key(x, y, z) { return x + '|' + y + '|' + z; }
    set(x, y, z, t) { const k = this.key(x, y, z); if (t) this.m.set(k, { x, y, z, t }); else this.m.delete(k); return this; }
    get(x, y, z) { const b = this.m.get(this.key(x, y, z)); return b ? b.t : null; }
    box(x0, x1, y0, y1, z0, z1, t) {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, t);
      return this;
    }
    /** Terrain column: `top` block on a dirt body with stone deep down. */
    col(x, z, h, top = 'grass', fill = 'dirt', deep = 'stone') {
      for (let y = 0; y < h; y++) this.set(x, y, z, y === h - 1 ? top : y < h - 4 ? deep : fill);
      return this;
    }
  }

  function faceFront(p, X, Y, x, y, z, w) {
    let s = rect(X, Y, S, S, p.front);
    if (p.band) {
      const hs = hash(x, y, z) < 0.5 ? [5, 7, 4, 6] : [6, 4, 7, 5];
      s += `<path d="M${X} ${Y}H${X + S}V${Y + hs[3]}H${X + 12}V${Y + hs[2]}H${X + 8}V${Y + hs[1]}H${X + 4}V${Y + hs[0]}H${X}Z" fill="${p.band}"/>`;
    }
    if (p.speck) {
      const a = hash(x, y, z + 11), b = hash(x + 5, y + 3, z);
      const t = p.band ? 9 : 3;
      s += rect(X + 2 + Math.floor(a * 10), Y + t + Math.floor(b * (13 - t)), 2, 2, p.speck);
      if (b > 0.45) s += rect(X + 3 + Math.floor(b * 9), Y + t + 2 + Math.floor(a * (10 - t)), 2, 2, p.speck);
    }
    if (p.hi) {
      const a = hash(x + 2, y, z + 3), b = hash(x, y + 9, z);
      s += rect(X + 2 + Math.floor(a * 8), Y + 2 + Math.floor(b * 9), p.hiW || 4, 2, p.hi);
    }
    if (p.line) {
      const o = hash(x, y, z) < 0.5;
      s += rect(X, Y + 7.5, S, 1, p.line) + rect(X + (o ? 5 : 10), Y, 1, 7.5, p.line) + rect(X + (o ? 11 : 4), Y + 8.5, 1, 7.5, p.line);
    }
    if (p.win) {
      s += rect(X + 3, Y + 3, 10, 10, p.frame) + rect(X + 4, Y + 4, 8, 8, p.win) +
        rect(X + 4, Y + 4, 3, 3, '#FFF3C4') + rect(X + 7.5, Y + 4, 1, 8, p.frame) + rect(X + 4, Y + 7.5, 8, 1, p.frame);
    }
    if (p.spine) s += rect(X, Y + 6, S, 1.5, p.spine) + rect(X, Y + 9, S, 1, p.spine);
    if (p.door) {
      s += rect(X + 2, Y, 12, S, '#8E5E36') + rect(X + 7.5, Y, 1, S, '#6B4426');
      if (w.get(x, y + 1, z) === 'door') s += rect(X + 10, Y + 2, 2, 2, '#E9B949');
    }
    return s;
  }
  function faceSide(p, X, Y) {
    let s = poly(`${X + S},${Y} ${X + S + D},${Y - D} ${X + S + D},${Y + S - D} ${X + S},${Y + S}`, p.side);
    if (p.band) s += poly(`${X + S},${Y} ${X + S + D},${Y - D} ${X + S + D},${Y - D + 5} ${X + S},${Y + 5}`, p.bandSide);
    return s;
  }
  function faceTop(p, X, Y) {
    return poly(`${X},${Y} ${X + D},${Y - D} ${X + S + D},${Y - D} ${X + S},${Y}`, p.top);
  }

  function renderWorld(w, H) {
    const list = Array.from(w.m.values()).sort((a, b) => b.z - a.z || a.y - b.y || a.x - b.x);
    let out = '';
    for (const b of list) {
      const p = PAL[b.t];
      if (!p) continue;
      const { x, y, z } = b;
      const X = x * S + z * D, Y = H - (y + 1) * S - z * D;
      if (!w.get(x, y, z - 1)) out += faceFront(p, X, Y, x, y, z, w);
      if (!w.get(x + 1, y, z)) out += faceSide(p, X, Y);
      if (!w.get(x, y + 1, z)) out += faceTop(p, X, Y);
    }
    return out;
  }

  /* ---------- structures ---------- */
  function tree(w, x, z, y0, trunk = 3, layers = [1, 2, 2, 1], la = 'leaves', lb = 'leaves2', wood = 'wood') {
    for (let y = y0; y < y0 + trunk; y++) w.set(x, y, z, wood);
    layers.forEach((hw, i) => {
      const y = y0 + trunk + i, dd = Math.min(hw, 1);
      for (let dx = -hw; dx <= hw; dx++) for (let dz = -dd; dz <= dd; dz++) {
        if (hw >= 2 && Math.abs(dx) === hw && Math.abs(dz) === dd) continue;
        w.set(x + dx, y, z + dz, hash(x + dx, y, z + dz) < 0.35 ? lb : la);
      }
    });
  }
  function pine(w, x, z, y0, layers = [2, 1, 1, 0], leaf = 'pine') {
    w.set(x, y0, z, 'wood'); w.set(x, y0 + 1, z, 'wood');
    layers.forEach((hw, i) => {
      const y = y0 + 2 + i;
      for (let dx = -hw; dx <= hw; dx++) w.set(x + dx, y, z, leaf);
      if (hw >= 1) { w.set(x, y, z - 1, leaf); w.set(x, y, z + 1, leaf); }
    });
    w.set(x, y0 + 2 + layers.length, z, leaf);
  }
  /** Blocky canopy from a list of [x0, x1, z0, z1] layers, corners trimmed. */
  function canopy(w, y0, layers, a, b) {
    layers.forEach(([x0, x1, z0, z1], i) => {
      const y = y0 + i, last = i === layers.length - 1;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        if (!last && (x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        w.set(x, y, z, hash(x, y, z) < 0.35 ? b : a);
      }
    });
  }

  function palm(w, x, z, y0, t) {
    for (let y = y0; y < y0 + t; y++) w.set(x, y, z, 'palmwood');
    const c = y0 + t;
    w.box(x - 1, x + 1, c, c, z, z, 'palm'); w.set(x, c, z - 1, 'palm'); w.set(x, c, z + 1, 'palm');
    w.set(x - 2, c - 1, z, 'palm'); w.set(x + 2, c - 1, z, 'palm'); w.set(x, c + 1, z, 'palm');
  }
  function deadTree(w, x, z, y0) {
    w.box(x, x, y0, y0 + 4, z, z, 'wood');
    w.set(x - 1, y0 + 3, z, 'wood'); w.set(x - 2, y0 + 4, z, 'wood');
    w.set(x + 1, y0 + 4, z, 'wood'); w.set(x + 1, y0 + 5, z, 'wood');
  }

  /* ---------- pixel sprites (original designs) ---------- */
  const SPR = {
    sphinx: {
      rows: [
        '.hhh..........',
        'hhssh...wW....',
        'hsesh..wwWW...',
        'hssss.wwwwWW..',
        '.sssbbbbbbbbbt',
        '..bbbbbbbbbbbt',
        '..bbbbbbbbbb.t',
        '..bb.bb..bb.bb'
      ],
      pal: { h: '#3B2A20', s: '#E2B98A', e: '#2B2B2B', w: '#C9A26A', W: '#E8D2A0', b: '#C8964F', t: '#8A6334' }
    },
    greenKnight: {
      rows: [
        '...gggg..k..',
        '..gGGGGg.kaa',
        '..GeGGeG.kaa',
        '..GGGGGG.kaa',
        '...gggg..ka.',
        '.GGGGGGGGk..',
        'GGGGGGGGGk..',
        'Gr.GGGG..k..',
        'rr.GGGG..k..',
        '...GGGG..k..',
        '...gggg..k..',
        '...GGGG..k..',
        '...GG.GG.k..',
        '...GG.GG.k..',
        '..ggg.ggg...'
      ],
      pal: { g: '#2F6B3A', G: '#4E9A4A', e: '#E9F7C8', k: '#6B4426', a: '#C9CDD2', r: '#C0392B' }
    },
    tiresias: {
      rows: [
        '...wwww..k',
        '..wssssw.k',
        '..sdssds.k',
        '..ssssss.k',
        '..wwwwww.k',
        '...wwww..k',
        '.rrrrrrrrk',
        'rrrrrrrrsk',
        'rrRrrrrr.k',
        'rrRrrrrr.k',
        '.rRrrrrr.k',
        '.rRrrrrr.k',
        '.rRrrrrr.k',
        '.rrrrrrr.k',
        '.oo..oo..k'
      ],
      pal: { w: '#F4F1EA', s: '#E2B98A', d: '#7A5A40', k: '#8A5E37', r: '#5C6B8A', R: '#4A5772', o: '#4A2E1A' }
    },
    skiff: {
      rows: [
        '........m...........',
        '........mS..........',
        '........mSS.........',
        '........mSSS........',
        '........mSpSS.......',
        '........mSSSSS......',
        '....h...mSSSpSS.....',
        '...hhh..mSSSSSSS....',
        '...fsf..mSSSSSSSS...',
        '...www..m...........',
        'bbbbbbbbbbbbbbbbbbb.',
        '.BBBBBBBBBBBBBBBBB..',
        '..BBBBBBBBBBBBBBB...'
      ],
      pal: { h: '#E9C77B', f: '#C98B5E', s: '#3B2A20', w: '#F2F2F2', m: '#6B4426', S: '#EFE6D0', p: '#C9B99A', b: '#8A5E37', B: '#6E4A2B' }
    },
    marlin: {
      rows: [
        '.........dddd.........',
        '........dddddd......tt',
        'nnnnn.bbbbbbbbbbb..tt.',
        '....bebbbbbbbbbbbbbt..',
        '....bLLLLLLLLLLLLLbtt.',
        '.....LLLLLLLLLLLL...tt',
        '.......ppp............'
      ],
      pal: { n: '#3B5B7A', d: '#2E4E8A', b: '#3E6FB0', e: '#FFFFFF', L: '#BFD8EE', t: '#2E4E8A', p: '#2E4E8A' }
    },
    ship: { rows: ['...f...', '..sms..', '.ssmss.', '...m...', 'hhhhhhh', '.hhhhh.'], pal: { f: '#C0392B', s: '#FFFFFF', m: '#5A3A22', h: '#7A4F2C' } },
    tinyHouse: { rows: ['.rr.', 'rrrr', 'wdww', 'wdww'], pal: { r: '#C25E45', w: '#F0E2C8', d: '#5A3A22' } },
    badge: {
      rows: [
        '..rrr....rrr..',
        '...rrr..rrr...',
        '....rrrrrr....',
        '.....rrrr.....',
        '....gggggg....',
        '...gGGGGGGg...',
        '..gGGGddGGGg..',
        '..gGGdGGdGGg..',
        '..gGdGGGGdGg..',
        '..gGddddddGg..',
        '...gGGGGGGg...',
        '....gggggg....'
      ],
      pal: { r: '#7A1F2B', g: '#B8862F', G: '#E9B949', d: '#7A4A28' }
    },
    star: {
      rows: [
        '.....g.....',
        '.....g.....',
        '....ggg....',
        'gggggGggggg',
        '.ggGGGGGgg.',
        '..gGGGGGg..',
        '..gGGgGGg..',
        '.gGg...gGg.',
        '.gg.....gg.'
      ],
      pal: { g: '#B8862F', G: '#E9B949' }
    },
    book: {
      rows: ['.pppp.pppp.', 'pwwwwpwwwwp', 'pwllwpwllwp', 'pwwwwpwwwwp', 'pwllwpwllwp', 'pwwwwpwwwwp', 'ccccccccccc'],
      pal: { p: '#7A4A28', w: '#F9FAFB', l: '#B5A58A', c: '#6BAF5D' }
    },
    explorer: {
      rows: [
        '......lL......',
        '...hhhhhhhh...',
        '..hhhhhhhhhh..',
        '..hhshhhhshh..',
        '..hssssssssh..',
        '..ssessssess..',
        '..ssessssess..',
        '..ssssssssss..',
        '..ssssmmssss..',
        '.cggggggggggc.',
        'cCttttttttttCc',
        'cCttttllttttCc',
        'cCttttttttttCc',
        'cCsbbbggbbbsCc',
        'cC.pppppppp.Cc',
        'cC.pppppppp.Cc',
        'cC.ppp..ppp.Cc',
        '.C.ooo..ooo.C.',
        '..oooo..oooo..'
      ],
      pal: {
        l: '#86C96F', L: '#3A7330', h: '#5A3A22', s: '#F2C9A0', e: '#2B2B2B', m: '#C0634A',
        g: '#E9B949', t: '#2E8C7E', b: '#6B4426', p: '#34446A', o: '#4A2E1A', c: '#D04E3F', C: '#A83A2F'
      }
    },
    pet: {
      rows: [
        '...lL...',
        '....L...',
        '.gggggg.',
        'gggggggg',
        'gnggnggn',
        'nwennwen',
        'nnnmmnnn',
        'npnnnnpn',
        '.kk..kk.'
      ],
      pal: { l: '#86C96F', L: '#3A7330', g: '#6BAF5D', n: '#B57A4E', w: '#FFFFFF', e: '#2B2B2B', m: '#5A3420', p: '#F29BA5', k: '#7A4A28' }
    },
    sheep: {
      rows: ['.wwwww..', 'wwwwwwkk', 'wwwwwwek', 'wwwwwwkk', '.k..k...'],
      pal: { w: '#FFFFFF', k: '#4A3A30', e: '#FFFFFF' }
    },
    flower: { rows: ['.a.', 'aya', '.s.'], pal: { a: '#F29BA5', y: '#FFE07A', s: '#3A7330' } },
    cloud1: {
      rows: ['....wwww......', '..wwwwwwww.ww.', '.wwwwwwwwwwwww', 'wwwwwwwwwwwwww', '.ssssssssssss.'],
      pal: { w: '#FFFFFF', s: '#DCEFFF' }
    },
    cloud2: { rows: ['...www...', '.wwwwwww.', 'wwwwwwwww', '.sssssss.'], pal: { w: '#FFFFFF', s: '#DCEFFF' } },
    sun: {
      rows: ['..yyyy..', '.yYYYYy.', 'yYYYYYYy', 'yYYYYYYy', 'yYYYYYYy', 'yYYYYYYy', '.yYYYYy.', '..yyyy..'],
      pal: { y: '#FFD24D', Y: '#FFE680' }
    },
    moon: {
      rows: ['..mmmm..', '.mMMMMm.', 'mMMMdMMm', 'mMMMMMMm', 'mMdMMMMm', 'mMMMMdMm', '.mMMMMm.', '..mmmm..'],
      pal: { m: '#E8E3C8', M: '#FFF8DC', d: '#D9D2B0' }
    },
    bird: { rows: ['b...b', '.b.b.', '..b..'], pal: { b: '#3B4A5E' } },
    lantern: {
      rows: ['..kk..', 'kkkkkk', 'kyYYyk', 'kYYYYk', 'kyYYyk', 'kkkkkk'],
      pal: { k: '#3B2A20', y: '#FFD866', Y: '#FFF2B0' }
    },
    torch: { rows: ['.r.', 'rYr', 'rYr', '.w.', '.w.', '.w.'], pal: { r: '#FF8A2A', Y: '#FFE07A', w: '#8A5E37' } },
    crystal: {
      rows: ['..A..', '.aAa.', '.aAb.', '.aAb.', 'aaAbb', 'aaAbb'],
      pal: { A: '#E8FDFF', a: '#7FE3F0', b: '#3FB3C9' }
    },
    pennant: { rows: ['rrrr', 'rrr.', 'rr..', 'r...'], pal: { r: '#D04E3F' } },
    fence: { rows: ['k...k...', 'kkkkkkkk', 'k...k...', 'kkkkkkkk', 'k...k...'], pal: { k: '#8A5E37' } },
    lily: { rows: ['.gg.', 'gggg', '.gg.'], pal: { g: '#5DAA4E' } },
    pot: {
      rows: ['.GG...GG.', 'GggG.GggG', '.GggSggG.', '..GGSGG..', '....S....', 'ttttttttt', '.oooooOo.', '.oooooOo.', '..oooOo..', '..oooOo..'],
      pal: { G: '#4C9A3E', g: '#86C96F', S: '#3A7330', t: '#C8633F', o: '#B5523B', O: '#9E4A36' }
    },
    /* decorative icons */
    leaf: {
      rows: ['......GG', '....GGgG', '...GggGG', '..GggGG.', '.GgGGG..', '.GgGG...', 'd.GG....', '.d......'],
      pal: { G: '#4C9A3E', g: '#86C96F', d: '#7A4A28' }
    },
    sprout: {
      rows: ['.GG...GG.', 'GggG.GggG', '.GggSggG.', '..GGSGG..', '....S....', '....S....', '..ddddd..', '.dDdddDd.'],
      pal: { G: '#4C9A3E', g: '#86C96F', S: '#3A7330', d: '#B57A4E', D: '#7A4A28' }
    },
    quote: {
      rows: ['..XX....XX', '.XX....XX.', 'XXXX..XXXX', 'XXXX..XXXX', 'XXXX..XXXX'],
      pal: { X: '#4E8E42' }
    },
    pickaxe: {
      rows: [
        '.....XXXXX......',
        '...XXXXXXXXX....',
        '..XX......XXXX..',
        '.XX.......XXXXX.',
        '.X.......XXX.XX.',
        '........XXX...XX',
        '.......XXX.....X',
        '......XXX.......',
        '.....XXX........',
        '....XXX.........',
        '...XXX..........',
        '..XXX...........',
        '.XXX............',
        '.XX.............'
      ],
      pal: { X: '#2B2B2B' },
      outline: true
    }
  };

  /** Render a sprite at (x, y) with pixel size px. Horizontal runs are merged. */
  function sprite(def, x, y, px, opts = {}) {
    const pal = Object.assign({}, def.pal, opts.pal || {});
    let s = `<g${opts.cls ? ` class="${opts.cls}"` : ''}${opts.style ? ` style="${opts.style}"` : ''}>`;
    def.rows.forEach((row, j) => {
      let i = 0;
      while (i < row.length) {
        const c = row[i];
        if (!pal[c]) { i++; continue; }
        let k = i;
        while (k < row.length && row[k] === c) k++;
        s += rect(x + i * px, y + j * px, (k - i) * px, px + 0.2, pal[c]);
        i = k;
      }
    });
    return s + '</g>';
  }
  /** Sprite placed by its bottom-centre point. */
  function stand(def, cx, by, px, opts) {
    const w = def.rows[0].length * px, h = def.rows.length * px;
    return sprite(def, cx - w / 2, by - h, px, opts);
  }
  /** Converts a filled sprite into its 1-pixel outline. */
  function outlineRows(rows) {
    const H = rows.length + 2, W = rows[0].length + 2;
    const filled = (x, y) => y >= 1 && y <= rows.length && x >= 1 && x <= rows[0].length && rows[y - 1][x - 1] !== '.';
    const out = [];
    for (let y = 0; y < H; y++) {
      let line = '';
      for (let x = 0; x < W; x++) {
        const edge = !filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1));
        line += edge ? 'X' : '.';
      }
      out.push(line);
    }
    return out;
  }

  function cloud(x, y, px, dur, delay, big = true) {
    return `<g class="vx-cloud" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
      sprite(big ? SPR.cloud1 : SPR.cloud2, x, y, px) + '</g>';
  }
  function skyGrad(id, W, H, c1, c2) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  }
  /** Stepped far-off hill silhouette. */
  function ridge(W, base, amp, freq, phase, color, step = 8) {
    let d = `M0 ${base + 400}`;
    for (let x = 0; x < W; x += step) {
      const v = 0.55 + 0.45 * Math.sin(x * freq + phase) * Math.cos(x * freq * 0.37 + phase * 2);
      d += `V${base - Math.round((amp * v) / 4) * 4}H${x + step}`;
    }
    return `<path d="${d}V${base + 400}Z" fill="${color}"/>`;
  }
  function glow(id, cx, cy, r, color, opacity = 0.7, cls = 'vx-glow') {
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>` +
      `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
  }
  const FLOWER_COLORS = ['#F29BA5', '#FFE07A', '#FFFFFF', '#C9A0F2', '#FF9F6B'];
  function flower(cx, by, px, i) {
    return stand(SPR.flower, cx, by, px, { pal: { a: FLOWER_COLORS[i % FLOWER_COLORS.length] } });
  }

  /* ======================================================================
     SCENES — each returns { W, H, body }
     ====================================================================== */
  const SCENES = {};

  SCENES.hero = function () {
    const W = 640, H = 440, w = new World(), id = 'vx' + (++uid);
    const pond = (x, z) => z <= 1 && x >= 10 && x <= 15;
    const fall = (x) => x === 12 || x === 13;
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 40; x++) {
      let h, top = 'grass';
      if (z === 0) h = 5;
      else if (z === 1) h = x <= 7 ? 8 : x <= 9 ? 6 : 5;
      else if (z === 2) h = x <= 10 ? 12 : x === 11 ? 10 : (x % 7 === 3 ? 6 : 5);
      else h = x <= 13 ? 12 : 6 + ((x >> 2) & 1);
      if (pond(x, z)) { h = 4; top = 'water'; }
      if (z === 2 && fall(x)) { h = 4; top = 'water'; }
      if (z === 3 && fall(x)) top = 'water';
      w.col(x, z, h, top);
    }
    for (let y = 4; y <= 11; y++) { w.set(12, y, 2, 'water'); w.set(13, y, 2, 'water'); }

    // castle
    w.box(2, 8, 12, 15, 2, 3, 'brick');
    for (let x = 2; x <= 8; x += 2) w.set(x, 16, 2, 'brick');
    w.box(0, 1, 12, 18, 2, 3, 'brick'); w.box(9, 10, 12, 18, 2, 3, 'brick');
    w.box(0, 1, 19, 19, 2, 3, 'roof'); w.box(9, 10, 19, 19, 2, 3, 'roof');
    w.box(4, 6, 16, 19, 3, 3, 'brick'); w.box(4, 6, 20, 20, 3, 3, 'roof'); w.set(5, 21, 3, 'roof');
    w.set(5, 12, 2, 'gate'); w.set(5, 13, 2, 'gate');
    w.set(1, 16, 2, 'bwin'); w.set(9, 16, 2, 'bwin'); w.set(5, 18, 3, 'bwin');

    // big tree
    w.box(28, 29, 5, 10, 1, 2, 'wood');
    canopy(w, 11, [[25, 32, 0, 3], [24, 33, 0, 3], [24, 33, 0, 3], [25, 32, 0, 3], [27, 30, 1, 2]], 'leaves', 'leaves2');
    // smaller trees and bushes
    tree(w, 21, 3, 7, 2, [1, 1, 0]);
    tree(w, 37, 3, 7, 2, [1, 1, 0]);
    w.set(17, 6, 3, 'leaves'); w.set(18, 6, 3, 'leaves2'); w.set(18, 7, 3, 'leaves');
    w.set(35, 5, 1, 'leaves'); w.set(36, 5, 1, 'leaves2'); w.set(35, 6, 1, 'leaves');

    let b = skyGrad(id + 's', W, H, '#86C6FA', '#D6EEFF');
    b += sprite(SPR.sun, 548, 30, 5);
    b += ridge(W, 300, 96, 0.018, 0.4, '#C4E2F4') + ridge(W, 318, 64, 0.03, 2.1, '#A6D3BF');
    b += cloud(24, 40, 4, 26, 0) + cloud(300, 22, 5, 32, -8) + cloud(470, 112, 3, 22, -4, false) + cloud(160, 120, 3, 28, -12, false);
    b += renderWorld(w, H);

    // waterfall streaks + foam
    [[212, 246], [220, 280], [229, 258], [236, 300], [216, 318], [231, 330]].forEach(([x, y], i) => {
      b += rect(x, y, 2, 12, '#E6F7FF', ` class="vx-flow" style="animation-delay:${-i * 0.27}s"`);
    });
    b += rect(200, 356, 12, 4, '#FFFFFF') + rect(214, 353, 18, 5, '#FFFFFF') + rect(234, 356, 12, 4, '#F1FAFF');
    // pennants
    [[0, 19, 2], [9, 19, 2], [5, 21, 3]].forEach(([x, y, z]) => {
      const p = at(x, y, z, H), px = p.X + 12, py = p.Y - 30;
      b += rect(px, py, 2, 24, '#4A2E1A') + sprite(SPR.pennant, px + 2, py, 3);
    });
    // flowers
    [2, 4, 7, 17, 23, 25, 31, 34, 37, 39].forEach((x, i) => { const t = topC(x, 4, 0, H); b += flower(t.x + (i % 2 ? 3 : -3), t.y + 2, 2, i); });
    [1, 3, 6].forEach((x, i) => { const t = topC(x, 7, 1, H); b += flower(t.x, t.y + 2, 2, i + 2); });
    // characters
    b += rect(286, 354, 36, 4, 'rgba(40,30,20,.16)') + stand(SPR.explorer, 304, 357, 2.8);
    b += rect(340, 355, 26, 3, 'rgba(40,30,20,.16)') + stand(SPR.pet, 353, 357, 3, { cls: 'vx-hop' });
    b += sprite(SPR.bird, 382, 72, 2) + sprite(SPR.bird, 402, 62, 2);
    return { W, H, body: b };
  };

  SCENES.cottage = function () {
    const W = 416, H = 352, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      w.col(x, z, z === 3 ? 5 : 4, z === 0 && x === 11 ? 'path' : 'grass');
    }
    w.box(7, 15, 4, 8, 1, 3, 'plank');
    for (let y = 4; y <= 8; y++) { w.set(7, y, 1, 'wood'); w.set(15, y, 1, 'wood'); }
    w.set(11, 4, 1, 'door'); w.set(11, 5, 1, 'door');
    w.set(9, 6, 1, 'window'); w.set(13, 6, 1, 'window');
    [[6, 16], [7, 15], [8, 14], [9, 13], [10, 12], [11, 11]].forEach(([a, c], i) => w.box(a, c, 9 + i, 9 + i, 0, 4, 'roof'));
    for (let y = 12; y <= 15; y++) w.set(14, y, 3, 'stone');
    w.box(18, 18, 4, 6, 0, 0, 'wood');
    tree(w, 3, 2, 4, 3, [1, 2, 2, 1]);
    tree(w, 23, 3, 5, 2, [1, 1, 0]);
    w.set(20, 4, 1, 'leaves'); w.set(21, 4, 1, 'leaves2'); w.set(20, 5, 1, 'leaves');

    let b = skyGrad(id + 's', W, H, '#93CFFC', '#FFE9CC');
    b += ridge(W, 250, 70, 0.025, 1.2, '#C9E5D6');
    b += cloud(20, 36, 3, 24, -3) + cloud(250, 18, 3, 30, -10, false);
    b += renderWorld(w, H);
    // smoke
    [[258, 52, 8], [264, 36, 10], [254, 18, 12]].forEach(([x, y, s], i) => {
      b += rect(x, y, s, s, 'rgba(255,255,255,.85)', ` class="vx-rise" style="animation-delay:${-i * 1.2}s"`);
    });
    // window + lantern glows
    b += glow(id + 'w1', 160, 240, 20, '#FFE07A', 0.55) + glow(id + 'w2', 224, 240, 20, '#FFE07A', 0.55);
    const lp = topC(18, 6, 0, H);
    b += glow(id + 'l', lp.x, lp.y - 10, 40, '#FFD866', 0.65) + stand(SPR.lantern, lp.x, lp.y + 2, 3);
    [1, 2, 5, 6, 16, 17, 20, 22].forEach((x, i) => { const t = topC(x, 3, 0, H); b += flower(t.x, t.y + 2, 2, i); });
    const pt = topC(13, 3, 0, H);
    b += stand(SPR.pet, pt.x + 4, pt.y + 2, 2);
    return { W, H, body: b };
  };

  SCENES.critter = function () {
    const W = 320, H = 320, w = new World(), id = 'vx' + (++uid);
    for (let x = 5; x <= 13; x++) for (let z = 0; z <= 2; z++) { w.set(x, 7, z, 'grass'); w.set(x, 6, z, 'dirt'); }
    w.box(6, 12, 5, 5, 0, 2, 'dirt');
    w.box(7, 11, 4, 4, 0, 1, 'dirt');
    w.box(8, 10, 3, 3, 0, 1, 'stone');
    w.set(9, 2, 0, 'stone');
    let b = skyGrad(id + 's', W, H, '#BFE3FF', '#FBEFDF');
    b += cloud(10, 30, 3, 24, -5) + cloud(190, 250, 3, 28, -12, false);
    b += '<g class="vx-bob">' + renderWorld(w, H);
    b += stand(SPR.pet, 132, 182, 6);
    b += stand(SPR.pot, 200, 180, 4);
    b += '</g>';
    [[60, 90], [250, 70], [270, 150], [40, 190]].forEach(([x, y], i) => {
      b += `<g class="vx-twinkle" style="animation-delay:${-i * 0.6}s">` + rect(x, y - 3, 2, 8, '#FFFFFF') + rect(x - 3, y, 8, 2, '#FFFFFF') + '</g>';
    });
    return { W, H, body: b };
  };

  SCENES.windmill = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      const h = z <= 1 ? 3 : z === 2 ? 4 + (x >= 7 && x <= 20 ? 1 : 0) : 5 + (((x + 1) % 6) < 3 ? 1 : 0);
      w.col(x, z, h);
    }
    w.box(14, 16, 5, 7, 2, 3, 'stone');
    w.box(14, 16, 8, 12, 2, 3, 'plank');
    w.box(13, 17, 13, 13, 1, 4, 'roof'); w.box(14, 16, 14, 14, 2, 3, 'roof'); w.box(15, 15, 15, 15, 2, 3, 'roof');
    w.set(15, 5, 2, 'door'); w.set(15, 6, 2, 'door'); w.set(15, 10, 2, 'window');
    tree(w, 4, 3, 5, 2, [1, 2, 1]);
    tree(w, 21, 3, 5, 2, [1, 2, 1]);

    let b = skyGrad(id + 's', W, H, '#7EC2F7', '#DDF1FF');
    b += sprite(SPR.sun, 40, 26, 4);
    b += ridge(W, 230, 60, 0.03, 0.8, '#BFE0EE');
    b += cloud(90, 28, 3, 22, -2) + cloud(300, 60, 3, 26, -9, false);
    b += renderWorld(w, H);
    // fence
    for (let i = 0; i < 7; i++) b += sprite(SPR.fence, i * 16 + 4, 230, 2);
    // spinning sails
    const cx = 264, cy = 106, len = 74;
    let g = `<g class="vx-spin" style="transform-origin:${cx}px ${cy}px">`;
    for (let a = 0; a < 360; a += 90) {
      g += `<g transform="rotate(${a + 20} ${cx} ${cy})">` + rect(cx - 2, cy - len, 4, len, '#8A5E37') +
        rect(cx + 2, cy - len + 4, 12, len - 20, '#F9FAFB');
      for (let k = 0; k < 7; k++) g += rect(cx + 2, cy - len + 4 + k * 8, 12, 1.5, '#D9CBB8');
      g += rect(cx + 8, cy - len + 4, 1.5, len - 20, '#D9CBB8') + '</g>';
    }
    b += g + rect(cx - 5, cy - 5, 10, 10, '#5A3A22') + '</g>';
    // flower rows
    let i = 0;
    for (let z = 0; z <= 1; z++) for (let x = 0; x <= 24; x++) {
      if (hash(x, 1, z) < 0.25) continue;
      const t = topC(x, 2, z, H);
      b += flower(t.x + (hash(x, 2, z) - 0.5) * 6, t.y + 2, 2, (x + z * 2) % 5 + i * 0);
      i++;
    }
    [[3, 3], [8, 3]].forEach(([x, y]) => { const t = topC(x, y, 2, H); b += stand(SPR.sheep, t.x, t.y + 1, 2.5); });
    return { W, H, body: b };
  };

  SCENES.snow = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    const base = [3, 3, 4, 5];
    const peaks = [[], [[3, 7, 1.2], [21, 6, 1.2]], [[12, 11, 1.4]], [[7, 15, 1.6], [19, 13, 1.5]]];
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      let h = base[z];
      peaks[z].forEach(([px, ph, sl]) => { h = Math.max(h, Math.round(ph - Math.abs(x - px) * sl)); });
      const top = h - 1 >= 9 ? 'snow' : h - 1 >= 5 ? 'snowstone' : 'snowgrass';
      w.col(x, z, h, top, h > 6 ? 'stone' : 'dirt');
    }
    w.box(14, 16, 3, 4, 1, 2, 'plank');
    w.box(13, 17, 5, 5, 0, 3, 'snow'); w.box(14, 16, 6, 6, 1, 2, 'snow');
    w.set(14, 3, 1, 'door'); w.set(16, 4, 1, 'window');
    pine(w, 2, 0, 3, [2, 2, 1, 1, 0], 'pineSnow');
    pine(w, 7, 0, 3, [2, 1, 1, 0], 'pineSnow');
    pine(w, 22, 0, 3, [2, 2, 1, 1, 0], 'pineSnow');
    pine(w, 10, 1, 3, [1, 1, 0], 'pineSnow');

    let b = skyGrad(id + 's', W, H, '#8CC4EE', '#EAF5FF');
    b += ridge(W, 200, 110, 0.022, 0.3, '#DCEBF7') + ridge(W, 230, 80, 0.035, 1.7, '#C6DCEF');
    b += cloud(250, 20, 3, 28, -6, false);
    b += renderWorld(w, H);
    const win = at(16, 4, 1, H);
    b += glow(id + 'g', win.X + 8, win.Y + 8, 18, '#FFE07A', 0.6);
    let flakes = '';
    for (let i = 0; i < 46; i++) {
      const x = hash(i, 4, 1) * W, y = hash(i, 9, 2) * (H - 40), s = hash(i, 1, 7) < 0.3 ? 3 : 2;
      flakes += rect(x, y, s, s, '#FFFFFF');
    }
    b += `<g class="vx-snow">${flakes}</g>`;
    return { W, H, body: b };
  };

  SCENES.blossom = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      if (z <= 1 && x <= 14) { w.set(x, 0, z, 'sand'); w.set(x, 1, z, 'water'); w.set(x, 2, z, 'water'); continue; }
      w.col(x, z, z === 3 ? 5 + ((x >> 3) & 1) : 4);
    }
    w.box(3, 7, 3, 3, 0, 1, 'plank');
    w.set(3, 2, 0, 'wood'); w.set(7, 2, 0, 'wood');
    w.box(18, 18, 4, 8, 2, 2, 'wood'); w.set(17, 8, 2, 'wood'); w.set(19, 8, 2, 'wood');
    canopy(w, 9, [[13, 23, 0, 3], [12, 24, 0, 3], [12, 24, 0, 3], [13, 23, 0, 3], [15, 21, 1, 2]], 'blossom', 'blossom2');
    tree(w, 25, 3, 6, 2, [1, 1, 0]);

    let b = skyGrad(id + 's', W, H, '#97CFFF', '#FFE2EE');
    b += ridge(W, 220, 80, 0.028, 2.4, '#DCCBEC') + ridge(W, 238, 50, 0.04, 0.6, '#C9B9E2');
    b += cloud(30, 30, 3, 24, -2) + cloud(150, 70, 2, 30, -7, false);
    b += renderWorld(w, H);
    [[1, 0], [9, 1], [12, 0], [4, 1]].forEach(([x, z]) => { const t = topC(x, 2, z, H); b += stand(SPR.lily, t.x, t.y + 2, 2.5); });
    let petals = '';
    for (let i = 0; i < 26; i++) {
      petals += rect(190 + hash(i, 3, 3) * 210, 140 + hash(i, 5, 1) * 140, 3, 2, i % 2 ? '#FBC4D8' : '#F3A5C2');
    }
    b += `<g class="vx-petal">${petals}</g>`;
    const d = topC(5, 3, 0, H);
    b += stand(SPR.pet, d.x, d.y + 2, 2.2);
    [16, 19, 22, 24].forEach((x, i) => { const t = topC(x, 3, 0, H); b += flower(t.x, t.y + 2, 2, i * 3); });
    return { W, H, body: b };
  };

  SCENES.lava = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      if (z === 3) { w.col(x, z, 7 + Math.floor(hash(x, 0, 3) * 3), 'deep', 'deep', 'deep'); }
      else if (x >= 8 && x <= 16) w.col(x, z, 2, 'lava', 'deep', 'deep');
      else w.col(x, z, x < 8 ? 5 : 4, 'deep', 'deep', 'deep');
      for (let y = 16; y <= 19; y++) w.set(x, y, z, 'deep');
      if (z <= 2) { const L = Math.floor(hash(x, 7, z) * 4); for (let y = 16 - L; y < 16; y++) w.set(x, y, z, 'deep'); }
    }
    for (let y = 2; y <= 15; y++) w.set(15, y, 2, 'lava');

    const pat = id + 'p';
    let b = `<defs><pattern id="${pat}" width="16" height="16" patternUnits="userSpaceOnUse">` +
      rect(0, 0, 16, 16, '#3A3347') + rect(0, 0, 16, 1, '#2E2839') + rect(0, 0, 1, 16, '#2E2839') + rect(6, 6, 2, 2, '#463E55') +
      `</pattern></defs><rect width="${W}" height="${H}" fill="url(#${pat})"/>`;
    b += glow(id + 'bg', 200, 220, 220, '#FF7A2A', 0.35);
    b += renderWorld(w, H);
    b += glow(id + 'g', 200, 272, 150, '#FF9A3C', 0.5);
    const lf = at(15, 15, 2, H);
    [0, 1, 2, 3, 4].forEach((i) => {
      b += rect(lf.X + 3 + (i % 3) * 4, lf.Y + 20 + i * 36, 2, 12, '#FFE07A', ` class="vx-flow" style="animation-delay:${-i * 0.3}s"`);
    });
    [[1, 1], [3, 0], [6, 1]].forEach(([x, z], i) => { const t = topC(x, 4, z, H); b += stand(SPR.crystal, t.x, t.y + 2, i === 1 ? 3 : 2.4); });
    [[19, 1], [22, 0], [24, 1]].forEach(([x, z], i) => {
      const t = topC(x, 3, z, H);
      b += stand(SPR.crystal, t.x, t.y + 2, i === 1 ? 3 : 2.4, { pal: { A: '#F6E8FF', a: '#C79BF2', b: '#9363D1' } });
    });
    const tp = at(4, 6, 3, H);
    b += glow(id + 't', tp.X + 8, tp.Y + 2, 30, '#FFB547', 0.7) + sprite(SPR.torch, tp.X + 5, tp.Y - 4, 2.5);
    for (let i = 0; i < 12; i++) {
      b += rect(140 + hash(i, 2, 2) * 140, 200 + hash(i, 8, 1) * 60, 2, 2, '#FFB547', ` class="vx-rise" style="animation-delay:${-hash(i, 1, 1) * 4}s"`);
    }
    const ex = topC(5, 4, 0, H);
    b += stand(SPR.explorer, ex.x, ex.y + 2, 2);
    return { W, H, body: b };
  };

  SCENES.oasis = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) {
      let h = z === 0 ? 3 : z === 3 ? 5 + Math.round(Math.sin(x * 0.5)) : 4, top = 'sand';
      if (z <= 1 && x >= 15 && x <= 20) { h = 3; top = 'water'; }
      w.col(x, z, h, top, 'sand', 'sandstone');
    }
    [[2, 12, 1, 3], [3, 11, 1, 3], [4, 10, 2, 3], [5, 9, 2, 3], [6, 8, 3, 3]].forEach(([a, c, z0, z1], i) => w.box(a, c, 4 + i, 4 + i, z0, z1, 'sandstone'));
    w.set(7, 4, 1, 'gate'); w.set(7, 5, 1, 'gate');
    const palmTree = (x, z, y0, t) => {
      for (let y = y0; y < y0 + t; y++) w.set(x, y, z, 'palmwood');
      const c = y0 + t;
      w.box(x - 1, x + 1, c, c, z, z, 'palm'); w.set(x, c, z - 1, 'palm'); w.set(x, c, z + 1, 'palm');
      w.set(x - 2, c - 1, z, 'palm'); w.set(x + 2, c - 1, z, 'palm'); w.set(x, c + 1, z, 'palm');
    };
    palmTree(17, 2, 4, 6); palmTree(22, 1, 4, 4);
    w.box(1, 1, 3, 6, 0, 0, 'cactus'); w.set(0, 4, 0, 'cactus'); w.set(0, 5, 0, 'cactus'); w.set(2, 5, 0, 'cactus'); w.set(2, 6, 0, 'cactus');

    let b = skyGrad(id + 's', W, H, '#7CC1F4', '#FFE1AE');
    b += sprite(SPR.sun, 318, 26, 6, { pal: { y: '#FFE7A3', Y: '#FFF6D6' } });
    b += ridge(W, 230, 50, 0.02, 0.9, '#F1D7A1') + ridge(W, 244, 34, 0.035, 2.6, '#E8C98A');
    b += cloud(40, 40, 2, 26, -4, false);
    b += renderWorld(w, H);
    [[16, 0], [19, 1]].forEach(([x, z]) => { const t = topC(x, 2, z, H); b += stand(SPR.lily, t.x, t.y + 2, 2); });
    b += sprite(SPR.bird, 240, 60, 2) + sprite(SPR.bird, 258, 52, 2);
    return { W, H, body: b };
  };

  SCENES.night = function () {
    const W = 408, H = 306, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) w.col(x, z, z === 3 ? 5 : 4, z === 1 ? 'path' : 'grass');
    w.box(2, 7, 4, 6, 2, 3, 'plank');
    [[1, 8], [2, 7], [3, 6], [4, 5]].forEach(([a, c], i) => w.box(a, c, 7 + i, 7 + i, 1, 4, 'roofBlue'));
    w.set(3, 5, 2, 'window'); w.set(6, 5, 2, 'window'); w.set(5, 4, 2, 'door'); w.set(5, 5, 2, 'door');
    w.box(13, 19, 4, 7, 2, 3, 'plank');
    [[12, 20], [13, 19], [14, 18], [15, 17], [16, 16]].forEach(([a, c], i) => w.box(a, c, 8 + i, 8 + i, 1, 4, 'roof'));
    for (let y = 11; y <= 13; y++) w.set(18, y, 3, 'stone');
    w.set(14, 6, 2, 'window'); w.set(18, 6, 2, 'window'); w.set(14, 4, 2, 'window'); w.set(16, 4, 2, 'door'); w.set(16, 5, 2, 'door');
    tree(w, 10, 3, 5, 2, [1, 2, 1]);
    tree(w, 23, 3, 5, 3, [1, 1, 0]);
    w.box(9, 9, 4, 6, 0, 0, 'wood'); w.box(21, 21, 4, 6, 0, 0, 'wood');

    const f = id + 'f';
    let b = skyGrad(id + 's', W, H, '#121D38', '#3E5587');
    for (let i = 0; i < 60; i++) {
      const s = hash(i, 3, 9) < 0.2 ? 3 : 2;
      b += rect(hash(i, 1, 4) * W, hash(i, 6, 2) * 150, s, s, '#FFFFFF', i % 4 === 0 ? ` class="vx-twinkle" style="animation-delay:${-i * 0.3}s"` : ' opacity=".8"');
    }
    b += sprite(SPR.moon, 330, 30, 5);
    b += ridge(W, 220, 60, 0.03, 1.1, '#24345A');
    b += `<defs><filter id="${f}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.42 0.05 0.05 0 0  0.05 0.48 0.08 0 0.01  0.08 0.12 0.66 0 0.07  0 0 0 1 0"/></filter></defs>`;
    b += `<g filter="url(#${f})">${renderWorld(w, H)}</g>`;
    [[3, 5, 2], [6, 5, 2], [14, 6, 2], [18, 6, 2], [14, 4, 2]].forEach(([x, y, z], i) => {
      const p = at(x, y, z, H);
      b += glow(id + 'w' + i, p.X + 8, p.Y + 8, 22, '#FFD866', 0.5) + rect(p.X + 4, p.Y + 4, 8, 8, '#FFD866') + rect(p.X + 4, p.Y + 4, 3, 3, '#FFF3C4') +
        rect(p.X + 7.5, p.Y + 4, 1, 8, '#6E4A2B') + rect(p.X + 4, p.Y + 7.5, 8, 1, '#6E4A2B');
    });
    [9, 21].forEach((x, i) => {
      const t = topC(x, 6, 0, H);
      b += glow(id + 'l' + i, t.x, t.y - 8, 42, '#FFD866', 0.6) + stand(SPR.lantern, t.x, t.y + 2, 3);
    });
    for (let i = 0; i < 9; i++) {
      b += rect(20 + hash(i, 4, 4) * 360, 170 + hash(i, 2, 8) * 90, 2, 2, '#E8FF8A', ` class="vx-twinkle" style="animation-delay:${-i * 0.45}s"`);
    }
    return { W, H, body: b };
  };

  SCENES.panorama = function () {
    const W = 1040, H = 260, w = new World(), id = 'vx' + (++uid);
    const peaks = [[[30, 4, 1]], [[44, 8, 1.4], [30, 6, 1.5]], [[38, 11, 1.2], [48, 14, 1.3], [57, 12, 1.2], [64, 9, 1.1]]];
    for (let z = 0; z < 3; z++) for (let x = -1; x <= 66; x++) {
      let h = [3, 4, 5][z] + (z === 2 ? (x >> 3) & 1 : 0), top = 'grass';
      if (z > 0) peaks[z].forEach(([px, ph, sl]) => { h = Math.max(h, Math.round(ph - Math.abs(x - px) * sl)); });
      if (z === 0 && x >= 22 && x <= 33) top = 'water';
      if (h - 1 >= 10) top = 'snow'; else if (h - 1 >= 7) top = 'snowstone';
      w.col(x, z, h, top, h > 7 ? 'stone' : 'dirt');
    }
    for (let x = 36; x <= 64; x += 3) pine(w, x, 0, 3, hash(x, 0, 0) < 0.5 ? [2, 1, 1, 0] : [1, 1, 0]);
    for (let x = 41; x <= 62; x += 5) {
      let h = 4; peaks[1].forEach(([px, ph, sl]) => { h = Math.max(h, Math.round(ph - Math.abs(x - px) * sl)); });
      pine(w, x, 1, h, [1, 1, 0]);
    }
    [4, 11, 17].forEach((x) => tree(w, x, 1, 4, 2, [1, 1, 0]));
    tree(w, 35, 1, 4, 2, [1, 2, 1]);

    let b = skyGrad(id + 's', W, H, '#86C8FF', '#E2F3FF');
    b += ridge(W, 170, 90, 0.012, 0.6, '#CDE6F6') + ridge(W, 190, 60, 0.02, 2.2, '#B6D9EE');
    b += cloud(120, 20, 3, 30, -4) + cloud(520, 30, 4, 36, -10) + cloud(840, 16, 3, 28, -16, false);
    b += renderWorld(w, H);
    [2, 7, 9, 14, 19, 20].forEach((x, i) => { const t = topC(x, 2, 0, H); b += flower(t.x, t.y + 2, 2, i); });
    b += sprite(SPR.bird, 700, 60, 2) + sprite(SPR.bird, 720, 52, 2);
    return { W, H, body: b };
  };

  /* ======================================================================
     GREAT BOOKS WORLDS
     ====================================================================== */
  const GAWAIN_PAL = { t: '#B5473A', l: '#E9B949', L: null, c: '#2F5D9A', C: '#244A7C' };
  const OEDIPUS_PAL = { t: '#7A1F2B', l: '#E9B949', L: null, c: '#5B3F7A', C: '#47305F', g: '#C8964F' };

  /** Hero: one island, four regions, one per book (left to right). */
  SCENES.island = function () {
    const W = 640, H = 440, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 41; x++) {
      const land = z >= 1 && x >= 2 && x <= 36;
      if (!land) { w.col(x, z, 2, 'water', 'water', 'sand'); continue; }
      if (x <= 10) w.col(x, z, z === 3 ? 7 : 6, 'drygrass');                       // Thebes
      else if (x <= 19) w.col(x, z, 6 + z + (x >= 13 && x <= 17 ? 1 : 0), 'snowgrass', 'stone'); // Camelot hill
      else if (x <= 28) w.col(x, z, z === 1 ? 4 : 5, z === 1 ? 'sand' : 'grass');  // Lilliput
      else w.col(x, z, z === 1 ? 3 : 4, 'sand', 'sand', 'sandstone');               // Gulf
    }
    // Thebes temple
    [3, 5, 7].forEach((x) => w.box(x, x, 6, 8, 2, 2, 'marble'));
    w.box(3, 7, 6, 8, 3, 3, 'marble2');
    w.box(2, 8, 9, 9, 2, 3, 'marble'); w.box(3, 7, 10, 10, 2, 3, 'marble'); w.set(5, 11, 2, 'marble'); w.set(5, 11, 3, 'marble');
    w.set(9, 7, 3, 'stone'); w.set(10, 7, 3, 'stone');
    // Camelot
    w.box(12, 18, 10, 11, 3, 3, 'brick');
    w.box(12, 12, 10, 14, 3, 3, 'brick'); w.box(18, 18, 10, 14, 3, 3, 'brick'); w.box(15, 15, 10, 15, 3, 3, 'brick');
    [13, 14, 16, 17].forEach((x) => w.set(x, 12, 3, 'snowbrick'));
    w.set(12, 15, 3, 'snow'); w.set(18, 15, 3, 'snow'); w.set(15, 16, 3, 'snow');
    w.set(15, 10, 3, 'gate');
    pine(w, 11, 1, 8, [1, 1, 0], 'pineSnow');
    pine(w, 19, 1, 9, [1, 0], 'pineSnow');
    // Lilliput: the giant, tied down
    w.set(21, 4, 1, 'boot'); w.set(21, 5, 1, 'boot');
    w.box(22, 23, 4, 4, 1, 1, 'breeches'); w.box(24, 25, 4, 4, 1, 1, 'coat');
    w.set(26, 4, 1, 'skin'); w.set(27, 4, 1, 'hair');
    tree(w, 27, 3, 5, 2, [1, 1, 0]);
    // Gulf village
    w.box(31, 33, 4, 5, 3, 3, 'plank'); w.set(32, 4, 3, 'door');
    w.box(30, 34, 6, 6, 2, 4, 'thatch'); w.box(31, 33, 7, 7, 3, 3, 'thatch');
    palm(w, 35, 2, 4, 5);
    w.box(29, 30, 3, 3, 0, 0, 'plank');

    let b = skyGrad(id + 's', W, H, '#86C6FA', '#DDF1FF');
    b += sprite(SPR.sun, 560, 34, 5);
    b += ridge(W, 290, 70, 0.02, 1.4, '#CDE7F7');
    b += cloud(30, 44, 4, 26, 0) + cloud(300, 26, 4, 32, -8) + cloud(470, 104, 3, 22, -4, false);
    b += renderWorld(w, H);
    // region pennants in each book's accent colour
    [[5, 11, 3, '#7A1F2B'], [15, 16, 3, '#2F5D3A'], [24, 5, 3, '#1F3A63'], [32, 7, 3, '#1D5F73']].forEach(([x, y, z, c]) => {
      const t = topC(x, y, z, H);
      b += rect(t.x - 1, t.y - 30, 2, 30, '#4A2E1A') + sprite(SPR.pennant, t.x + 1, t.y - 30, 3, { pal: { r: c } });
    });
    let st = topC(9, 7, 3, H); b += stand(SPR.sphinx, st.x + 6, st.y + 2, 1.6);
    st = topC(16, 9, 1, H); b += stand(SPR.greenKnight, st.x, st.y + 2, 1.6);
    st = topC(13, 9, 1, H); b += stand(SPR.explorer, st.x, st.y + 2, 1.4, { pal: GAWAIN_PAL });
    for (let i = 0; i < 6; i++) { const t = topC(21 + i, 3, 2, H); b += stand(SPR.tinyHouse, t.x, t.y + 2, 1.6); }
    [21, 23, 24, 26].forEach((x) => { const p = at(x, 4, 1, H); b += rect(p.X + 7, p.Y - 3, 2, S + 6, '#E0C48A'); });
    [[22, 0], [25, 0], [27, 0]].forEach(([x, z], i) => { const t = topC(x, 1, z, H); b += stand(SPR.ship, t.x, t.y + 3, i === 1 ? 2 : 1.6); });
    st = topC(33, 1, 0, H); b += stand(SPR.skiff, st.x, st.y + 5, 1.8);
    st = topC(38, 1, 0, H); b += stand(SPR.marlin, st.x, st.y - 10, 1.8, { cls: 'vx-hop' });
    b += sprite(SPR.bird, 380, 70, 2) + sprite(SPR.bird, 400, 60, 2);
    return { W, H, body: b };
  };

  /** About: giant voxel books with a reader on top. */
  SCENES.library = function () {
    const W = 416, H = 352, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 26; x++) w.col(x, z, z === 3 ? 5 : 4);
    w.box(4, 12, 4, 4, 1, 3, 'bookRed'); w.box(5, 12, 5, 5, 1, 3, 'bookBlue');
    w.box(4, 11, 6, 6, 1, 3, 'bookGreen'); w.box(5, 10, 7, 7, 1, 3, 'bookTan');
    w.box(15, 20, 4, 4, 1, 2, 'bookGreen'); w.box(15, 19, 5, 5, 1, 2, 'bookRed');
    tree(w, 1, 3, 5, 3, [1, 2, 1]);
    tree(w, 23, 3, 5, 3, [1, 2, 2, 1]);
    w.box(21, 21, 4, 6, 0, 0, 'wood');
    let b = skyGrad(id + 's', W, H, '#93CFFC', '#FFE9CC');
    b += ridge(W, 250, 70, 0.025, 1.2, '#C9E5D6');
    b += cloud(30, 40, 3, 24, -3) + cloud(240, 20, 3, 30, -10, false);
    b += renderWorld(w, H);
    let t = topC(7, 7, 2, H);
    b += stand(SPR.explorer, t.x, t.y + 2, 2.6);
    b += stand(SPR.book, t.x + 2, t.y - 22, 2);
    t = topC(17, 5, 1, H); b += stand(SPR.pet, t.x, t.y + 2, 2.4);
    t = topC(21, 6, 0, H);
    b += glow(id + 'l', t.x, t.y - 10, 40, '#FFD866', 0.6) + stand(SPR.lantern, t.x, t.y + 2, 3);
    let pages = '';
    for (let i = 0; i < 8; i++) pages += rect(60 + hash(i, 2, 5) * 300, 40 + hash(i, 7, 3) * 110, 6, 4, '#F9FAFB');
    b += `<g class="vx-petal">${pages}</g>`;
    [2, 3, 13, 14, 22, 24].forEach((x, i) => { const f = topC(x, 3, 0, H); b += flower(f.x, f.y + 2, 2, i); });
    return { W, H, body: b };
  };

  /** Oedipus Rex: plague-struck Thebes, a temple, the crossroads and the Sphinx's cliff. */
  SCENES.thebes = function () {
    const W = 560, H = 360, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 36; x++) {
      let h = 4, top = 'drygrass';
      if (z === 3 && x >= 25) h = 13 - Math.max(0, 27 - x) * 2;
      if (z === 2 && x >= 25) h = 11 - Math.max(0, 28 - x) * 2;
      if (h > 6) top = 'stone';
      if ((z === 1 && x >= 12 && x <= 24) || (z >= 2 && x === 18)) top = 'path';
      w.col(x, z, h, top, h > 6 ? 'stone' : 'dirt');
    }
    w.box(1, 11, 4, 4, 1, 3, 'marble'); w.box(2, 10, 5, 5, 2, 3, 'marble');
    [2, 4, 6, 8, 10].forEach((x) => w.box(x, x, 6, 9, 2, 2, 'marble'));
    w.box(3, 9, 6, 9, 3, 3, 'marble2');
    w.box(1, 11, 10, 10, 2, 3, 'marble'); w.box(2, 10, 11, 11, 2, 3, 'marble');
    w.box(4, 8, 12, 12, 2, 3, 'marble'); w.box(6, 6, 13, 13, 2, 3, 'marble');
    w.set(13, 4, 2, 'stone');
    deadTree(w, 15, 3, 4); deadTree(w, 22, 3, 4); deadTree(w, 31, 1, 4);

    let b = skyGrad(id + 's', W, H, '#BDB38C', '#F0E5CA');
    b += sprite(SPR.sun, 400, 40, 4, { pal: { y: '#E9D9A0', Y: '#F5EBC4' } });
    b += ridge(W, 230, 70, 0.022, 0.5, '#D6C9A0') + ridge(W, 250, 46, 0.035, 1.9, '#C4B68A');
    const gray = { w: '#E5E1D6', s: '#C9C3B4' };
    b += `<g class="vx-cloud" style="animation-duration:30s">${sprite(SPR.cloud1, 60, 40, 4, { pal: gray })}</g>`;
    b += `<g class="vx-cloud" style="animation-duration:26s;animation-delay:-9s">${sprite(SPR.cloud2, 250, 70, 3, { pal: gray })}</g>`;
    b += renderWorld(w, H);
    const alt = topC(13, 4, 2, H);
    b += stand(SPR.torch, alt.x, alt.y + 2, 2.5);
    [[alt.x - 4, alt.y - 26, 8], [alt.x + 2, alt.y - 42, 10], [alt.x - 6, alt.y - 60, 12]].forEach(([x, y, s], i) => {
      b += rect(x, y, s, s, 'rgba(120,110,95,.55)', ` class="vx-rise" style="animation-delay:${-i * 1.3}s"`);
    });
    const sp = topC(30, 12, 3, H);
    b += stand(SPR.sphinx, sp.x, sp.y + 2, 4);
    const tr = topC(16, 3, 1, H);
    b += stand(SPR.explorer, tr.x, tr.y + 2, 1.9, { pal: OEDIPUS_PAL });
    [[200, 60], [222, 50], [330, 90], [120, 100]].forEach(([x, y]) => { b += sprite(SPR.bird, x, y, 2, { pal: { b: '#2B2B2B' } }); });
    return { W, H, body: b };
  };

  /** Sir Gawain: snowy Camelot, a winter forest and the grassy Green Chapel. */
  SCENES.camelot = function () {
    const W = 560, H = 360, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 36; x++) {
      let h = 4, top = 'snowgrass';
      if (z >= 1 && x >= 24 && x <= 32) { h = 4 + Math.max(0, (z === 1 ? 2 : 3) - Math.abs(x - 28)); top = 'grass'; }
      w.col(x, z, h, top);
    }
    w.set(28, 4, 1, 'cave'); w.set(28, 5, 1, 'cave');
    w.box(2, 10, 4, 7, 2, 3, 'brick');
    [2, 4, 8, 10].forEach((x) => w.set(x, 8, 2, 'snowbrick'));
    w.box(0, 1, 4, 11, 2, 3, 'brick'); w.box(11, 12, 4, 11, 2, 3, 'brick');
    w.box(0, 1, 12, 12, 2, 3, 'snow'); w.box(11, 12, 12, 12, 2, 3, 'snow');
    w.box(5, 7, 8, 11, 3, 3, 'brick'); w.box(5, 7, 12, 12, 3, 3, 'snow'); w.set(6, 13, 3, 'snow');
    w.set(6, 4, 2, 'gate'); w.set(6, 5, 2, 'gate');
    w.set(1, 9, 2, 'bwin'); w.set(11, 9, 2, 'bwin'); w.set(6, 10, 3, 'bwin');
    pine(w, 14, 3, 4, [2, 1, 1, 0], 'pineSnow');
    pine(w, 17, 2, 4, [2, 2, 1, 0], 'pineSnow');
    pine(w, 20, 3, 4, [1, 1, 0], 'pineSnow');
    pine(w, 22, 1, 4, [1, 1, 0], 'pineSnow');
    pine(w, 34, 3, 4, [2, 1, 0], 'pineSnow');

    let b = skyGrad(id + 's', W, H, '#9FBEDB', '#EEF4FA');
    b += ridge(W, 220, 90, 0.02, 0.7, '#DCE8F3') + ridge(W, 240, 60, 0.035, 2.2, '#C8D9EA');
    b += cloud(220, 30, 3, 28, -6, false);
    b += renderWorld(w, H);
    [[0, 12, 2, '#2F6B3A'], [11, 12, 2, '#B5473A']].forEach(([x, y, z, c]) => {
      const p = at(x, y, z, H);
      b += rect(p.X + 14, p.Y - 26, 2, 22, '#4A2E1A') + sprite(SPR.pennant, p.X + 16, p.Y - 26, 3, { pal: { r: c } });
    });
    let t = topC(25, 3, 0, H); b += stand(SPR.greenKnight, t.x, t.y + 2, 3.2);
    t = topC(13, 3, 0, H); b += stand(SPR.explorer, t.x, t.y + 2, 2.2, { pal: GAWAIN_PAL });
    let flakes = '';
    for (let i = 0; i < 50; i++) flakes += rect(hash(i, 4, 1) * W, hash(i, 9, 2) * (H - 40), 2, 2, '#FFFFFF');
    b += `<g class="vx-snow">${flakes}</g>`;
    return { W, H, body: b };
  };

  /** Gulliver's Travels: the Lilliput shore, the tied-down giant and Blefuscu's fleet. */
  SCENES.lilliput = function () {
    const W = 560, H = 360, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 36; x++) {
      if (x >= 23 && !(z === 3 && x >= 31)) { w.col(x, z, 2, 'water', 'water', 'sand'); continue; }
      if (z === 3 && x >= 31) { w.col(x, z, 3, x === 31 ? 'sand' : 'grass'); continue; } // Blefuscu
      if (z <= 1 || x >= 21) w.col(x, z, 3, 'sand', 'sand', 'sandstone');
      else w.col(x, z, 4);
    }
    w.box(3, 4, 3, 4, 0, 1, 'boot'); w.box(3, 3, 5, 5, 0, 1, 'boot');
    w.box(5, 9, 3, 4, 0, 1, 'breeches');
    w.box(10, 15, 3, 4, 0, 1, 'coat');
    w.box(16, 18, 3, 4, 0, 1, 'skin'); w.box(19, 19, 3, 4, 0, 1, 'hair');
    tree(w, 2, 3, 4, 2, [1, 1, 0]); tree(w, 19, 3, 4, 2, [1, 1, 0]);

    let b = skyGrad(id + 's', W, H, '#86C8FF', '#E6F5FF');
    b += sprite(SPR.sun, 470, 30, 4);
    b += ridge(W, 240, 40, 0.03, 0.4, '#CFE6F2');
    b += cloud(40, 40, 3, 24, -2) + cloud(300, 60, 3, 30, -11, false);
    b += renderWorld(w, H);
    // ropes and stakes over the giant
    [4, 6, 8, 11, 13, 15, 17].forEach((x) => {
      const p = at(x, 4, 0, H);
      b += rect(p.X + 7, p.Y - 7, 2, 2 * S + 8, '#E0C48A') + rect(p.X + 6, p.Y + 2 * S, 4, 3, '#5A3A22');
    });
    // Lilliputians, towns and fleet
    const people = ['#C0392B', '#2F5A98', '#6BAF5D', '#E9B949', '#7A4A28'];
    for (let i = 0; i < 18; i++) {
      const x = 8 + hash(i, 1, 1) * 330, y = H - 3.5 * S - D * 0.5 + hash(i, 2, 2) * 8;
      b += rect(x, y - 5, 2, 2, '#F2C9A0') + rect(x, y - 3, 2, 3, people[i % 5]);
    }
    for (let x = 2; x <= 18; x += 2) { const t = topC(x, 3, 3, H); b += stand(SPR.tinyHouse, t.x, t.y + 2, 2); }
    for (let x = 3; x <= 17; x += 3) { const t = topC(x, 3, 2, H); b += stand(SPR.tinyHouse, t.x + 4, t.y + 2, 1.6, { pal: { r: '#5A7FB5' } }); }
    for (let x = 32; x <= 35; x++) { const t = topC(x, 2, 3, H); b += stand(SPR.tinyHouse, t.x, t.y + 2, 1.6, { pal: { r: '#8A5E9E' } }); }
    [[25, 2, 2.4], [28, 1, 2], [30, 3, 1.8], [27, 3, 1.6], [33, 1, 2.2], [32, 2, 1.8]].forEach(([x, z, px]) => {
      const t = topC(x, 1, z, H); b += stand(SPR.ship, t.x, t.y + 3, px);
    });
    return { W, H, body: b };
  };

  /** The Old Man and the Sea: Cojímar village, the skiff on the Gulf Stream and the marlin. */
  SCENES.gulf = function () {
    const W = 560, H = 360, w = new World(), id = 'vx' + (++uid);
    for (let z = 0; z < 4; z++) for (let x = -1; x <= 36; x++) {
      const shore = z === 0 ? 7 : z === 1 ? 9 : 11;
      if (x > shore) { w.col(x, z, 2, 'water', 'water', 'sand'); continue; }
      w.col(x, z, x >= shore - 1 ? 3 : 4, 'sand', 'sand', 'sandstone');
    }
    w.box(1, 4, 4, 5, 2, 3, 'plank'); w.set(3, 4, 2, 'door'); w.set(1, 5, 2, 'window');
    w.box(0, 5, 6, 6, 1, 4, 'thatch'); w.box(1, 4, 7, 7, 2, 3, 'thatch');
    w.box(6, 8, 4, 5, 3, 3, 'plank'); w.box(5, 9, 6, 6, 2, 4, 'thatch');
    palm(w, 9, 2, 3, 6);
    w.box(8, 13, 2, 2, 0, 0, 'plank');

    let b = skyGrad(id + 's', W, H, '#86C5EE', '#FFE0B0');
    b += sprite(SPR.sun, 420, 56, 6, { pal: { y: '#FFD07A', Y: '#FFE9B0' } });
    b += cloud(80, 40, 3, 26, -3) + cloud(300, 24, 3, 32, -12, false);
    b += rect(0, H - 3 * S - 3 * D - 2, W, 4, '#9FD8F5');
    b += renderWorld(w, H);
    let shimmer = '';
    for (let i = 0; i < 16; i++) shimmer += rect(200 + hash(i, 3, 1) * 340, H - 40 - hash(i, 5, 2) * 40, 8, 2, '#E6F7FF');
    b += `<g class="vx-twinkle">${shimmer}</g>`;
    const sk = topC(19, 1, 1, H);
    b += stand(SPR.skiff, sk.x, sk.y + 8, 3);
    const mx = 430, my = 190;
    b += `<path d="M${sk.x - 18} ${sk.y - 22} Q ${(sk.x + mx) / 2} ${my + 40} ${mx} ${my + 10}" stroke="#F9FAFB" stroke-width="1.5" fill="none" shape-rendering="auto"/>`;
    b += stand(SPR.marlin, mx + 30, my + 24, 3, { cls: 'vx-hop' });
    b += rect(mx + 4, my + 30, 10, 4, '#FFFFFF') + rect(mx + 50, my + 30, 14, 4, '#FFFFFF') + rect(mx + 20, my + 26, 6, 3, '#E6F7FF');
    b += sprite(SPR.bird, 300, 90, 2, { pal: { b: '#F9FAFB' } }) + sprite(SPR.bird, 324, 80, 2, { pal: { b: '#F9FAFB' } });
    return { W, H, body: b };
  };

  /** Live scene for the Gulf Stream game. dist 0–100 m, tension 0–100 %, state: play | caught | snapped */
  function fishing(dist, tension, state) {
    const W = 480, H = 200, id = 'vx' + (++uid), sea = 120;
    let b = skyGrad(id + 's', W, H, '#86C5EE', '#FFE3B8');
    b += sprite(SPR.sun, 400, 20, 4, { pal: { y: '#FFD07A', Y: '#FFE9B0' } });
    b += cloud(40, 20, 2, 26, -3, false);
    b += rect(0, sea, W, H - sea, '#3E8CC2') + rect(0, sea + 30, W, H - sea - 30, '#2F78AE') + rect(0, sea + 60, W, H - sea - 60, '#25689A');
    for (let x = 0; x < W; x += 24) b += rect(x + ((x / 24) % 2) * 8, sea - 2, 12, 3, '#9FD8F5');
    const boatX = 12, tipX = 40, tipY = sea - 20;
    let fishX = 110 + dist * 3.0, fishY = sea + 34;
    if (state === 'caught') { fishX = 70; fishY = sea + 4; }
    if (state === 'snapped') { fishX = 400; fishY = 60; }
    if (state === 'play' || state === 'caught') {
      const color = tension >= 80 ? '#FF6B4A' : tension >= 50 ? '#FFD866' : '#F9FAFB';
      const sag = Math.max(2, 40 - tension * 0.38);
      b += `<path d="M${tipX} ${tipY} Q ${(tipX + fishX) / 2} ${(tipY + fishY) / 2 + sag} ${fishX} ${fishY + 6}" stroke="${color}" stroke-width="2" fill="none" shape-rendering="auto"/>`;
    } else {
      b += `<path d="M${tipX} ${tipY} q 14 20 6 40" stroke="#F9FAFB" stroke-width="2" fill="none" shape-rendering="auto"/>`;
    }
    b += sprite(SPR.skiff, boatX, sea - 30, 2.4);
    const flip = state === 'caught' ? '' : '';
    b += `<g${state === 'snapped' ? ' class="vx-hop"' : ''}${flip}>` + sprite(SPR.marlin, fishX, fishY, 2) + '</g>';
    if (state === 'snapped') b += rect(392, sea - 2, 50, 4, '#FFFFFF');
    return `<svg class="vx" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${b}</svg>`;
  }

  /* ======================================================================
     STORY MODE — characters and backdrops (all original designs)
     ====================================================================== */
  // Body templates: c crown · h hair · s skin · e eyes · B beard/chin · m mouth
  // r/R garment and its shade · g belt or trim · p legs · o shoes · k staff.
  // A key missing from a palette is left transparent; B falls back to skin.
  const BODY = {
    robe: [
      '...c.c.c...k', '...ccccc...k', '..hhhhhhh..k', '..hssssshh.k', '..sesssesh.k', '..sssssssh.k',
      '..sBBmBBs..k', '...BBBBB...k', '.rrrrrrrrr.k', 'rrrrrrrrrrsk', 'rrRggggRrr.k', '.rRrrrrRr..k',
      '.rRrrrrRr..k', '.rRrrrrRr..k', '.rrrrrrrr..k', 'rrrrrrrrrr.k', '.oo....oo..k'
    ],
    tunic: [
      '...c.c.c...k', '...ccccc...k', '..hhhhhhh..k', '..hssssshh.k', '..sesssesh.k', '..sssssssh.k',
      '..sBBmBBs..k', '...BBBBB...k', '.rrrrrrrrr.k', 'rrrrrrrrrrsk', 'rrRrrrrRrr.k', 'srggggggrr.k',
      '..rrrrrrr..k', '..ppp.ppp..k', '..ppp.ppp..k', '..ppp.ppp..k', '..ooo.ooo..k'
    ],
    dress: [
      '...c.c.c....', '...ccccc....', '..hhhhhhh...', '.hhssssshh..', '.hsesssesh..', '.hsssssssh..',
      '.hhssmsshh..', '.hh.sss.hh..', '.hrrrrrrrh..', 'rrrrrrrrrrr.', 'srrggggrrrs.', '.rrRrrRrr...',
      '.rrRrrRrr...', 'rrrRrrRrrr..', 'rrrRrrRrrr..', 'rrrrrrrrrrr.', '.oo....oo...'
    ],
    child: [
      '..hhhhhh....', '.hhhhhhhh...', '.hssssssh...', '.sesssses...', '.ssssssss...', '..ssmsss....',
      '..rrrrrr....', '.rrrrrrrr...', 'srrrrrrrrs..', '..rrrrrr....', '..pp..pp....', '..pp..pp....', '..oo..oo....'
    ]
  };
  const SKIN = '#E2B98A', SKIN2 = '#C99A70', EYE = '#2B2B2B', MOUTH = '#B0624A', GOLD = '#E9B949', STAFF = '#8A5E37';
  const CAST = {
    oedipus:   { t: 'robe',  pal: { c: GOLD, h: '#3B2A20', s: SKIN, e: EYE, m: MOUTH, r: '#5B3F7A', R: '#47305F', g: GOLD, o: '#4A2E1A' } },
    oedipusBlind: { t: 'robe', pal: { h: '#3B2A20', s: SKIN, e: '#8A2B2B', m: MOUTH, r: '#5B3F7A', R: '#47305F', g: '#8A7A6A', o: '#4A2E1A', k: STAFF } },
    jocasta:   { t: 'dress', pal: { c: GOLD, h: '#2B1D16', s: SKIN, e: EYE, m: MOUTH, r: '#8E2B3A', R: '#6E1F2B', g: GOLD, o: '#4A2E1A' } },
    creon:     { t: 'robe',  pal: { h: '#8A8A8A', B: '#9A9A9A', s: SKIN, e: EYE, m: MOUTH, r: '#3D6C9F', R: '#2F5A88', g: '#C9CDD2', o: '#4A2E1A' } },
    priest:    { t: 'robe',  pal: { h: '#EDEDED', B: '#E4E4E4', s: SKIN2, e: EYE, r: '#F0EBDD', R: '#D5CCB8', g: '#B8862F', o: '#6E4A2B', k: STAFF } },
    messenger: { t: 'tunic', pal: { h: '#5A3A22', s: SKIN2, e: EYE, m: MOUTH, r: '#B57A4E', R: '#9A6640', g: '#6E4A2B', p: SKIN2, o: '#6E4A2B', k: STAFF } },
    shepherd:  { t: 'tunic', pal: { h: '#E4E4E4', B: '#D6D6D6', s: SKIN2, e: EYE, r: '#8C8F9C', R: '#747886', g: '#5A3A22', p: SKIN2, o: '#5A3A22', k: STAFF } },
    gawain:    { t: 'tunic', pal: { h: '#C9A26A', s: SKIN, e: EYE, m: MOUTH, r: '#B5473A', R: '#8E3529', g: GOLD, p: '#A7ADB5', o: '#4A2E1A' } },
    lady:      { t: 'dress', pal: { h: '#E9C77B', s: '#F2C9A0', e: EYE, m: '#C0505A', r: '#C2557A', R: '#9E3F60', g: GOLD, o: '#6E1F2B' } },
    bertilak:  { t: 'tunic', pal: { h: '#A0522D', B: '#A0522D', s: SKIN, e: EYE, r: '#6B8E23', R: '#556F1C', g: '#B8862F', p: '#5A3A22', o: '#3B2414' } },
    arthur:    { t: 'robe',  pal: { c: GOLD, h: '#6B4426', B: '#6B4426', s: SKIN, e: EYE, r: '#2F5A98', R: '#244A7C', g: GOLD, o: '#3B2414' } },
    guide:     { t: 'tunic', pal: { h: '#5A3A22', s: SKIN2, e: EYE, m: MOUTH, r: '#7A6A55', R: '#5E5040', g: '#3B2A20', p: '#5E5040', o: '#3B2414', k: STAFF } },
    gulliver:  { t: 'tunic', pal: { h: '#8A6A4A', s: SKIN, e: EYE, m: MOUTH, r: '#2F5A98', R: '#244A7C', g: GOLD, p: '#8C8F9C', o: '#2B2B2B' } },
    emperor:   { t: 'robe',  pal: { c: GOLD, h: '#5A3A22', s: SKIN, e: EYE, m: MOUTH, r: '#C0392B', R: '#962D22', g: GOLD, o: '#3B2414', k: '#E9B949' } },
    reldresal: { t: 'robe',  pal: { h: '#2B2B2B', s: SKIN, e: EYE, m: MOUTH, r: '#4F7FB8', R: '#3C679C', g: '#F0E2C8', o: '#3B2414' } },
    flimnap:   { t: 'tunic', pal: { h: '#2B2B2B', s: SKIN, e: EYE, m: MOUTH, r: '#3A7330', R: '#2E5C26', g: GOLD, p: '#F0E2C8', o: '#2B2B2B' } },
    santiago:  { t: 'tunic', pal: { h: '#EDEDED', B: '#D0D0D0', s: '#B8865A', e: EYE, r: '#7FA7C9', R: '#6A90B0', g: '#6E4A2B', p: '#C2A878', o: '#B8865A' } },
    manolin:   { t: 'child', pal: { h: '#2B1D16', s: '#C99A70', e: EYE, m: MOUTH, r: '#E9E2CF', p: '#5A6B8A', o: '#C99A70' } },
    narrator:  null
  };
  Object.assign(SPR, {
    shark: {
      rows: [
        '.........ff...........', '........fff...........', '.......ffff.......t...', '..ggggggggggggggggtt..',
        '.gggegggggggggggggtt..', 'gwwwwwgggggggggggttt..', '.wTwTwwLLLLLLLLLg..tt.', '..wwwwLLLLLLLL.....t..'
      ],
      pal: { f: '#6F7E8C', g: '#7E8C99', t: '#6F7E8C', e: '#1E1E1E', w: '#B9C4CE', T: '#FFFFFF', L: '#D6DEE6' }
    },
    anchor: {
      rows: ['...ooo...', '...o.o...', '...ooo...', 'ooooooooo', '....o....', '....o....', 'o...o...o', 'oo..o..oo', '.ooooooo.'],
      pal: { o: '#4A5568' }
    },
    girdle: {
      rows: ['gg........', 'gGgg......', '.gGGgg....', '..ggGGgg..', '....ggGGgy', '......ggyy', '.......y.y'],
      pal: { g: '#2F6B3A', G: '#5FA35A', y: GOLD }
    },
    scroll: {
      rows: ['.pppppppp.', 'pwwwwwwwwp', '.wllllllw.', '.wwwwwwww.', '.wllllllw.', '.wwwwwwww.', 'pwwwwwwwwp', '.pppppppp.'],
      pal: { p: '#B8862F', w: '#F3EAD6', l: '#8A7A6A' }
    }
  });
  function castDef(name) {
    if (SPR[name]) return SPR[name];
    const c = CAST[name];
    if (!c) return null;
    return { rows: BODY[c.t], pal: Object.assign({ B: c.pal.s }, c.pal) };
  }
  /** A character portrait as a standalone SVG. */
  function figure(name, cls = '') {
    const def = castDef(name);
    if (!def) return '';
    return `<svg class="vx-figure ${cls}" viewBox="0 0 ${def.rows[0].length} ${def.rows.length}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${sprite(def, 0, 0, 1)}</svg>`;
  }

  /* ---------- story backdrops (480×270) ---------- */
  function bricks(x0, y0, w, h, base, line, bw = 24, bh = 12) {
    let s = rect(x0, y0, w, h, base);
    for (let y = y0, row = 0; y < y0 + h; y += bh, row++) {
      s += rect(x0, y + bh - 1, w, 1, line);
      for (let x = x0 + (row % 2 ? bw / 2 : 0); x < x0 + w; x += bw) s += rect(x, y, 1, bh - 1, line);
    }
    return s;
  }
  function checker(x0, y0, w, h, a, b, t = 20) {
    let s = rect(x0, y0, w, h, a);
    for (let y = y0, j = 0; y < y0 + h; y += t / 2, j++) for (let x = x0 + (j % 2) * t; x < x0 + w; x += t * 2) s += rect(x, y, t, t / 2, b);
    return s;
  }
  function column(x, top, bottom, light, shade) {
    return rect(x - 4, top, 32, 10, light) + rect(x, top + 10, 24, bottom - top - 20, light) +
      rect(x + 16, top + 10, 8, bottom - top - 20, shade) + rect(x + 6, top + 10, 2, bottom - top - 20, shade) +
      rect(x - 4, bottom - 10, 32, 10, light) + rect(x - 4, bottom - 3, 32, 3, shade);
  }
  function banner(x, y, color, trim) {
    return rect(x, y, 30, 56, color) + rect(x, y, 30, 4, trim) + poly(`${x},${y + 56} ${x + 15},${y + 46} ${x + 30},${y + 56} ${x + 30},${y + 66} ${x + 15},${y + 58} ${x},${y + 66}`, color) + sprite(SPR.star, x + 4, y + 16, 2);
  }
  function torchAt(x, y) { return sprite(SPR.torch, x, y, 3, { cls: 'vx-flicker' }) + glow('g' + (++uid), x + 4, y + 4, 26, '#FFB547', 0.45); }
  function snowfall(W, H, n, seed, ox = 0, oy = 0) {
    let s = '';
    for (let i = 0; i < n; i++) s += rect(ox + Math.floor(hash(i, seed, 1) * W), oy + Math.floor(hash(i, seed, 2) * H), 2, 2, '#FFFFFF', ' opacity=".8"');
    return s;
  }
  const BACKDROPS = {
    palace() {
      const W = 480, H = 270;
      let b = bricks(0, 0, W, 190, '#E4DCCB', 'rgba(120,100,70,.18)', 32, 16);
      b += rect(0, 0, W, 18, '#CBBFA8') + rect(0, 18, W, 4, '#B8862F');
      [40, 160, 296, 416].forEach((x) => { b += column(x, 22, 190, '#F6F1E7', '#C9BFAB'); });
      [[96, '#5B3F7A'], [352, '#5B3F7A']].forEach(([x, c]) => { b += rect(x, 22, 34, 120, c) + rect(x, 142, 34, 8, '#B8862F') + rect(x + 14, 22, 6, 120, '#47305F'); });
      b += torchAt(232, 70);
      b += rect(200, 120, 80, 70, '#CBBFA8') + rect(196, 116, 88, 8, '#F6F1E7') + glow('g' + (++uid), 240, 112, 40, '#C9C1B0', 0.5);
      b += checker(0, 190, W, 80, '#D9CFBB', '#B9AC95');
      return { W, H, body: b };
    },
    crossroads() {
      const W = 480, H = 270, id = 'vx' + (++uid);
      let b = skyGrad(id, W, H, '#E9B98A', '#F6E2AE');
      b += sprite(SPR.sun, 380, 40, 5, { pal: { y: '#F29A5B', Y: '#FFC58A' } });
      b += ridge(W, 150, 70, 0.02, 1.2, '#B79A7A') + ridge(W, 170, 40, 0.035, 0.4, '#9C8466');
      b += rect(0, 170, W, 100, '#C2BC72');
      b += poly('210,270 270,270 250,170 230,170', '#E2C08A') + poly('230,190 250,190 60,270 0,270 0,262', '#E2C08A') + poly('230,190 250,190 480,262 480,270 420,270', '#E2C08A');
      b += rect(232, 160, 16, 26, '#A7ADB5') + rect(230, 156, 20, 6, '#C9CDD2');
      for (let i = 0; i < 18; i++) b += rect(Math.floor(hash(i, 3, 3) * W), 180 + Math.floor(hash(i, 4, 4) * 90), 6, 3, '#ABA457');
      return { W, H, body: b };
    },
    hall() {
      const W = 480, H = 270;
      let b = bricks(0, 0, W, 200, '#8A9099', 'rgba(30,35,45,.25)', 28, 14);
      [[70, 40], [370, 40]].forEach(([x, y]) => { b += rect(x, y, 44, 70, '#3D4652') + rect(x + 4, y + 4, 36, 62, '#CFE3F4') + rect(x + 21, y + 4, 2, 62, '#3D4652') + rect(x + 4, y + 34, 36, 2, '#3D4652') + snowfall(36, 62, 6, x, x + 4, y + 4); });
      b += banner(150, 24, '#B5473A', GOLD) + banner(300, 24, '#2F5A98', GOLD);
      b += rect(196, 96, 88, 104, '#4A5058') + rect(206, 120, 68, 80, '#2B2B2B') + rect(214, 168, 52, 32, '#FF8A2A', ' class="vx-flicker"') + rect(224, 160, 32, 16, '#FFD866', ' class="vx-flicker"') + glow('g' + (++uid), 240, 180, 70, '#FFB547', 0.5);
      b += torchAt(130, 110) + torchAt(342, 110);
      b += checker(0, 200, W, 70, '#6E5F4A', '#5E5040');
      b += rect(20, 218, 440, 14, '#8A5E37') + rect(20, 232, 440, 6, '#6E4A2B') + rect(40, 238, 10, 32, '#6E4A2B') + rect(430, 238, 10, 32, '#6E4A2B');
      [80, 150, 330, 400].forEach((x, i) => { b += rect(x, 208, 14, 10, i % 2 ? '#E9B949' : '#C9CDD2'); });
      return { W, H, body: b };
    },
    chamber() {
      const W = 480, H = 270;
      let b = rect(0, 0, W, 210, '#8A5E37');
      for (let x = 0; x < W; x += 24) b += rect(x, 0, 1, 210, 'rgba(40,20,5,.25)');
      b += rect(330, 40, 90, 90, '#3B2414') + rect(336, 46, 78, 78, '#F6D9B8') + rect(374, 46, 2, 78, '#3B2414') + rect(336, 84, 78, 2, '#3B2414') + snowfall(78, 78, 7, 9, 336, 46);
      b += rect(30, 20, 200, 20, '#9E3F60') + rect(30, 40, 30, 160, '#C2557A') + rect(200, 40, 30, 160, '#C2557A');
      b += rect(52, 140, 160, 50, '#F3EAD6') + rect(52, 160, 160, 40, '#B5473A') + rect(52, 160, 160, 4, GOLD) + rect(46, 120, 12, 90, '#6E4A2B') + rect(206, 120, 12, 90, '#6E4A2B') + rect(60, 144, 40, 16, '#FFFFFF');
      b += rect(0, 210, W, 60, '#6E4A2B');
      for (let x = 0; x < W; x += 40) b += rect(x, 210, 1, 60, 'rgba(0,0,0,.2)');
      b += rect(270, 214, 120, 40, '#2F5D9A') + rect(274, 218, 112, 32, '#4F7FB8');
      return { W, H, body: b };
    },
    chapel() {
      const W = 480, H = 270, id = 'vx' + (++uid);
      let b = skyGrad(id, W, H, '#9FB3C8', '#E3EBF2');
      b += ridge(W, 140, 80, 0.02, 2, '#C7D3DE') + ridge(W, 160, 50, 0.04, 1, '#AFC0CF');
      b += rect(0, 196, W, 74, '#F4F8FC') + rect(0, 196, W, 4, '#D6E1EC');
      b += poly('150,198 180,150 220,128 260,128 300,150 330,198', '#4F7F55') + poly('180,150 220,128 260,128 300,150 290,160 190,160', '#6A9B6A') + rect(222, 162, 36, 36, '#1E2A22') + rect(226, 166, 28, 32, '#0F1712');
      [[40, 1], [90, 0], [390, 1], [440, 0]].forEach(([x, big]) => {
        const h = big ? 110 : 80;
        for (let i = 0; i < 5; i++) b += rect(x - (5 - i) * 6, 196 - h + i * (h / 6) + 10, (5 - i) * 12 + 6, h / 6, i % 2 ? '#30633B' : '#3D7A4A');
        b += rect(x - 2, 186, 10, 12, '#6E4A2B');
      });
      b += `<g class="vx-snow">${snowfall(W, 200, 40, 5)}</g>`;
      return { W, H, body: b };
    },
    court() {
      const W = 480, H = 270, id = 'vx' + (++uid);
      let b = skyGrad(id, W, H, '#86C6FA', '#D6EEFF');
      b += cloud(30, 30, 3, 30, -2) + cloud(300, 18, 4, 34, -10);
      b += ridge(W, 150, 40, 0.03, 0.4, '#A6D3BF') + rect(0, 150, W, 120, '#86C96F');
      for (let i = 0; i < 26; i++) b += rect(Math.floor(hash(i, 1, 7) * W), 160 + Math.floor(hash(i, 2, 7) * 100), 8, 3, '#6BAF5D');
      // a tiny palace, seen by a giant
      b += rect(190, 112, 100, 38, '#E6DFD0') + rect(190, 104, 100, 8, '#C25E45');
      [186, 218, 250, 282].forEach((x) => { b += rect(x, 92, 12, 58, '#E6DFD0') + rect(x - 2, 86, 16, 8, '#C25E45'); });
      b += rect(232, 130, 16, 20, '#5A3A22') + rect(238, 70, 2, 18, '#4A2E1A') + sprite(SPR.pennant, 240, 70, 2);
      [[80, 140], [120, 158], [340, 150], [380, 166], [410, 140], [150, 180]].forEach(([x, y]) => { b += sprite(SPR.tinyHouse, x, y, 3); });
      for (let i = 0; i < 40; i++) {
        const x = 120 + Math.floor(hash(i, 9, 9) * 240), y = 160 + Math.floor(hash(i, 8, 8) * 40);
        b += rect(x, y, 2, 4, ['#C0392B', '#2F5A98', '#E9B949', '#3A7330'][i % 4]) + rect(x, y - 2, 2, 2, SKIN);
      }
      return { W, H, body: b };
    },
    harbour() {
      const W = 480, H = 270, id = 'vx' + (++uid);
      let b = skyGrad(id, W, H, '#8FC9F2', '#E3F3FF');
      b += cloud(60, 26, 3, 28, -4, false) + ridge(W, 120, 30, 0.03, 2.5, '#9DB8A8');
      b += rect(0, 120, W, 150, '#4497CB') + rect(0, 150, W, 120, '#3A86B8');
      for (let x = 0; x < W; x += 30) b += rect(x + ((x / 30) % 2) * 10, 136 + ((x / 30) % 3) * 30, 14, 2, '#BFE8FF');
      for (let i = 0; i < 9; i++) b += sprite(SPR.ship, 250 + (i % 5) * 42, 110 + Math.floor(i / 5) * 26 + (i % 2) * 6, 3);
      b += rect(0, 200, 170, 70, '#F6E2AE') + rect(0, 196, 150, 6, '#EBCF8E');
      b += sprite(SPR.tinyHouse, 30, 176, 4) + sprite(SPR.tinyHouse, 80, 182, 3);
      return { W, H, body: b };
    },
    shack() {
      const W = 480, H = 270;
      let b = rect(0, 0, W, 270, '#C49A4E');
      for (let x = 0; x < W; x += 12) b += rect(x, 0, 2, 200, 'rgba(110,70,20,.25)');
      b += poly('0,0 480,0 480,30 0,30', '#A57F3C');
      for (let x = 0; x < W; x += 16) b += rect(x, 24, 8, 12, '#D9B56A');
      b += rect(300, 60, 110, 80, '#6E4A2B') + rect(306, 66, 98, 68, '#86C5EE') + rect(306, 108, 98, 26, '#3E8CC2') + sprite(SPR.sun, 370, 74, 3, { pal: { y: '#FFD07A', Y: '#FFE9B0' } });
      b += rect(120, 60, 46, 58, '#6E4A2B') + rect(124, 64, 38, 50, '#E9E2CF') + rect(136, 72, 14, 18, '#C0392B') + rect(140, 90, 6, 16, '#C0392B');
      b += rect(0, 200, W, 70, '#8A6A4A');
      b += rect(30, 186, 200, 24, '#E9E2CF') + rect(30, 186, 200, 4, '#C9C1B0');
      for (let x = 40; x < 230; x += 22) b += rect(x, 192, 14, 2, '#8A8A8A');
      b += rect(270, 210, 60, 26, '#6E4A2B') + rect(280, 196, 20, 14, '#B5523B');
      return { W, H, body: b };
    },
    seaNight() {
      const W = 480, H = 270, id = 'vx' + (++uid);
      let b = skyGrad(id, W, H, '#0F1E3A', '#2A3F6E');
      for (let i = 0; i < 50; i++) b += rect(Math.floor(hash(i, 2, 5) * W), Math.floor(hash(i, 3, 5) * 140), 2, 2, '#F9FAFB', ` opacity="${(0.4 + hash(i, 4, 5) * 0.6).toFixed(2)}"`);
      b += sprite(SPR.moon, 380, 30, 4);
      b += rect(0, 160, W, 110, '#1B3A5C') + rect(0, 200, W, 70, '#16304D');
      for (let x = 0; x < W; x += 28) b += rect(x + ((x / 28) % 2) * 10, 168 + ((x / 28) % 3) * 24, 14, 2, '#4F7FB8');
      b += sprite(SPR.skiff, 40, 128, 3);
      return { W, H, body: b };
    }
  };
  /** A backdrop by name: a story room above, or any landing-page scene. */
  function backdrop(name) {
    const fn = BACKDROPS[name] || SCENES[name];
    if (!fn) return '';
    const { W, H, body } = fn();
    return `<svg class="vx" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  /* ---------- public API ---------- */
  function render(name, label, decorative) {
    const fn = SCENES[name];
    if (!fn) return '';
    const { W, H, body } = fn();
    const a11y = decorative || !label ? 'aria-hidden="true" focusable="false"' : `role="img" aria-label="${esc(label)}"`;
    return `<svg class="vx" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" ${a11y}>${body}</svg>`;
  }
  function icon(name, palOverride) {
    const def = SPR[name];
    if (!def) return '';
    const rows = def.outline ? outlineRows(def.rows) : def.rows;
    const d = { rows, pal: Object.assign({}, def.pal, palOverride || {}) };
    return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${sprite(d, 0, 0, 1)}</svg>`;
  }

  window.VX = {
    render, icon, fishing, figure, backdrop,
    scenes: Object.keys(SCENES), backdrops: Object.keys(BACKDROPS), cast: Object.keys(CAST),
    pals: { gawain: GAWAIN_PAL, oedipus: OEDIPUS_PAL }
  };
})();
