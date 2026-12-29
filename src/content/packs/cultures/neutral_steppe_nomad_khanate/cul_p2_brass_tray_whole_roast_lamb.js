/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/cul_p2_brass_tray_whole_roast_lamb.js
 * Session 4 Phase 2 Wave P2C12 (seat neon04):
 * Grand Steppe Khanate oval hammered-brass banquet platter with chased geometric
 * rim pattern and twin forged-brass carrying handles; bed of saffron-tinted
 * flatbread and roasted red and gold onions; whole gleaming chestnut-gold
 * crispy-skinned roast lamb with sculpted ribcage, haunches, forelegs, cumin-chili
 * spice crust, ceremonial red silk ribbon tied around one shank, surrounded by
 * charred chili peppers, roasted garlic bulbs, and two small brass dipping bowls
 * of salt-cumin and fresh mint sauce.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_sk_dish_brass_tray_whole_roast_lamb';

export const spec = Object.freeze({
  id: entryId,
  name: '铜盘烤全羊',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.008,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.18 }),
  serving: Object.freeze({ portions: 8, style: 'shared_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.78, 0.28, 0.50]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.78, 0.28, 0.50]),
      }),
    ]),
  }),
});

const VS = 0.008;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function qPaint(fn, x, y, z) { return fn(x & ~3, y & ~1, z & ~3); }

function stampBrassBanquetPlatter(g, cx, cz, pal, isLod1) {
  // Strictly flat grounded hammered-brass banquet platter foot at gy = 0..1
  g.ellipsoid(cx, 0, cz, 33.5, 0.55, 20.5, pal.brassDark, 'brass');
  g.ellipsoid(cx, 1, cz, 35.0, 0.55, 21.8, pal.brassDark, 'brass');

  // Flared oval hammered-brass basin (y = 2..7)
  for (let y = 2; y <= 7; y += 1) {
    const t = (y - 2) / 5;
    const rx = 35.8 + t * 2.7;
    const rz = 22.2 + t * 2.4;
    const col = y >= 6 ? pal.brassBright : pal.brassMid;
    g.ellipsoid(cx, y, cz, rx, 0.55, rz, col, 'brass');
  }

  // Hollow platter well (y = 4..7) & chased geometric Steppe rim pattern on outer lip
  for (let z = 1; z <= 60; z += 1) {
    for (let x = 2; x <= 93; x += 1) {
      const nx = (x - cx) / 38.5;
      const nz = (z - cz) / 24.6;
      const r = Math.hypot(nx, nz);

      if (r <= 0.85) {
        g.clear(x, 5, z);
        g.clear(x, 6, z);
        g.clear(x, 7, z);
        g.set(x, 4, z, qPaint(pal.brassMid, x, 4, z), 'brass');
      } else if (r <= 0.99 && !isLod1) {
        // Chased geometric Steppe fretwork rim engraving (LOD0)
        const theta = Math.atan2(nz, nx);
        const seg = Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 40);
        const isBorder = r > 0.95 || r < 0.88;
        const col = isBorder
          ? pal.brassDark
          : seg % 2 === 0
            ? pal.brassBright
            : pal.brassMid;
        g.set(x, 7, z, col(x, 7, z), 'brass');
      }
    }
  }

  // Twin forged-brass carrying handles on left (-X) and right (+X) ends
  for (const side of [-1, 1]) {
    const hxIn = cx + side * 37.0;
    const hxOut = cx + side * 41.2;
    strand(
      g,
      [
        [hxIn, 6.5, cz - 5.2],
        [hxOut, 7.6, cz - 4.2],
        [hxOut + side * 0.6, 8.2, cz],
        [hxOut, 7.6, cz + 4.2],
        [hxIn, 6.5, cz + 5.2],
      ],
      pal.brassBright,
      1.15,
      'brass'
    );
    // Forged handle mounting lugs
    g.box(
      Math.round(hxIn - 1),
      4,
      Math.round(cz - 6),
      Math.round(hxIn + 1),
      7,
      Math.round(cz - 4),
      pal.brassDark,
      'brass'
    );
    g.box(
      Math.round(hxIn - 1),
      4,
      Math.round(cz + 4),
      Math.round(hxIn + 1),
      7,
      Math.round(cz + 6),
      pal.brassDark,
      'brass'
    );
  }
}

function stampSaffronFlatbreadBed(g, cx, cz, pal, isLod1) {
  // Saffron-tinted steppe flatbread bed lining the platter well (y = 4..6)
  const rx = 30.8;
  const rz = 18.6;
  for (let z = 8; z <= 53; z += 1) {
    for (let x = 12; x <= 83; x += 1) {
      // Leave clean seats for the two brass dipping bowls at front-left & front-right
      if (Math.hypot(x - 22, z - 44) < 5.6) continue;
      if (Math.hypot(x - 73, z - 44) < 5.6) continue;

      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const angle = Math.atan2(nz, nx);
      const wobble = 0.05 * Math.sin(angle * 9);
      const r = Math.hypot(nx, nz);
      if (r > 1.0 + wobble) continue;

      const puff = Math.sin(x * 0.45) * Math.cos(z * 0.55);
      const topY = puff > 0.5 && r < 0.88 ? 6 : 5;
      for (let y = 4; y <= topY; y += 1) {
        const isChar = !isLod1 && y === 6 && puff > 0.8;
        const col = isChar
          ? pal.breadChar
          : r > 0.85
            ? pal.saffronWarm
            : pal.saffronBread;
        g.set(x, y, z, col(x, y, z), isChar ? 'stone' : 'plaster');
      }
    }
  }
}

function stampWholeRoastLamb(g, cx, cz, pal, isLod1) {
  // 1. Sculpted barrel ribcage & arched roast loin saddle (x = 27..66, y = 6..24)
  for (let x = 27; x <= 66; x += 1) {
    const u = (x - 27) / 39; // 0 = rear rump, 1 = front shoulder/neck
    // Organic torso cross-section: fullest at ribcage (u ~ 0.55), tucked waist near u ~ 0.25
    const girth = 1.0 + Math.sin(u * Math.PI) * 0.26 - Math.exp(-Math.pow((u - 0.25) / 0.14, 2)) * 0.14;
    const rz = 9.2 * girth;
    const ry = 8.4 * girth;
    const cy = 14.5 + Math.sin(u * Math.PI) * 1.4;
    // Subtle ribcage undulations along mid-flanks (u between 0.35 and 0.78)
    const ribRipple = u > 0.35 && u < 0.78 ? Math.sin(x * 1.35) * 0.45 : 0;

    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry) + 1; dy += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        const nz = dz / (rz + ribRipple);
        const ny = dy / ry;
        const r2 = nz * nz + ny * ny;
        if (r2 > 1.0) continue;

        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (vy < 6 || vy > 27) continue;

        const isSpine = Math.abs(nz) < 0.22 && ny > 0.55;
        const isUnderside = ny < -0.55;
        const isRibValley = u > 0.35 && u < 0.78 && ribRipple < -0.25 && Math.abs(nz) > 0.55;

        let col = pal.lambGold;
        let matKey = 'glaze';
        if (isUnderside || isRibValley) {
          col = pal.lambChar;
          matKey = 'stone';
        } else if (isSpine) {
          col = pal.lambCrispy;
        } else if (ny > 0.2) {
          col = pal.lambGold;
        } else {
          col = pal.lambChestnut;
        }

        // LOD0 only: cumin-chili spice crust flecks across upper crispy skin
        if (!isLod1 && ny > 0.35 && r2 > 0.76) {
          const h = hash2D(x + vy * 3, vz, 61);
          if (h > 0.89) {
            col = pal.chiliDust;
            matKey = 'plaster';
          } else if (h > 0.78 && h <= 0.86) {
            col = pal.cuminDust;
            matKey = 'plaster';
          }
        }

        g.set(x, vy, vz, col(x, vy, vz), matKey);
      }
    }
  }

  // 2. Plump roasted hindquarters / haunches (x = 22..35) & twin rear shanks
  for (const side of [-1, 1]) {
    g.ellipsoid(28.5, 13.5, cz + side * 6.8, 7.6, 6.8, 5.4, pal.lambChestnut, 'glaze');
    g.ellipsoid(29.0, 15.5, cz + side * 6.4, 6.2, 4.8, 4.2, pal.lambGold, 'glaze');

    // Tucked roasted rear shank leg extending toward -X / outward
    strand(
      g,
      [
        [25, 12, cz + side * 8.5],
        [21, 11, cz + side * 11.2],
        [17, 10, cz + side * 10.6],
      ],
      pal.lambChestnut,
      2.3,
      'glaze'
    );
    // Exposed toasted ivory shank bone tip
    strand(
      g,
      [
        [17, 10, cz + side * 10.6],
        [14, 9.5, cz + side * 9.8],
      ],
      pal.boneIvory,
      1.1,
      'plaster'
    );
    g.ellipsoid(13.8, 9.5, cz + side * 9.6, 1.3, 1.1, 1.2, pal.boneTip, 'plaster');
  }

  // 3. Ceremonial red silk ribbon tied around the front-left rear shank (+Z side)
  const rbx = 18.5;
  const rby = 10.2;
  const rbz = cz + 10.6;
  // Silk wrap collar encircling the shank
  g.ellipsoid(rbx, rby, rbz, 1.8, 2.5, 2.5, pal.silkRed, 'silk');
  // Bow loops on top of the shank
  g.ellipsoid(rbx - 0.6, rby + 2.4, rbz - 1.4, 1.4, 1.2, 1.6, pal.silkBright, 'silk');
  g.ellipsoid(rbx + 0.6, rby + 2.4, rbz + 1.4, 1.4, 1.2, 1.6, pal.silkBright, 'silk');
  // Gold center knot accent
  g.box(Math.round(rbx - 1), Math.round(rby + 2), Math.round(rbz - 1), Math.round(rbx + 1), Math.round(rby + 3), Math.round(rbz + 1), pal.brassBright, 'brass');
  // Two flowing silk ribbon tails draped onto the flatbread
  strand(
    g,
    [
      [rbx, rby + 1, rbz + 1.5],
      [rbx - 1.5, rby - 1.5, rbz + 4.2],
      [rbx - 2.5, 6.5, rbz + 6.0],
    ],
    pal.silkRed,
    0.85,
    'silk'
  );
  strand(
    g,
    [
      [rbx, rby + 1, rbz - 1.0],
      [rbx - 2.5, rby - 2.0, rbz + 1.5],
      [rbx - 4.0, 6.5, rbz + 3.0],
    ],
    pal.silkBright,
    0.75,
    'silk'
  );

  // 4. Roasted front shoulders, tucked forelegs & ceremonial arched neck crest (x = 58..75)
  for (const side of [-1, 1]) {
    g.ellipsoid(61.5, 13.5, cz + side * 6.5, 6.6, 6.2, 5.0, pal.lambChestnut, 'glaze');
    g.ellipsoid(61.5, 15.8, cz + side * 6.0, 5.2, 4.4, 3.8, pal.lambGold, 'glaze');

    // Tucked foreleg & toasted shank bone
    strand(
      g,
      [
        [65, 11.5, cz + side * 8.0],
        [70, 9.5, cz + side * 9.8],
        [74, 8.5, cz + side * 8.6],
      ],
      pal.lambChestnut,
      2.1,
      'glaze'
    );
    strand(
      g,
      [
        [74, 8.5, cz + side * 8.6],
        [77, 8.2, cz + side * 7.6],
      ],
      pal.boneIvory,
      1.0,
      'plaster'
    );
  }

  // Ceremonial roasted neck & folded crown roast at front (+X)
  strand(
    g,
    [
      [64, 17, cz],
      [69, 20.5, cz],
      [74, 21.5, cz],
      [78, 19.5, cz],
    ],
    pal.lambGold,
    3.6,
    'glaze'
  );
  g.ellipsoid(74.5, 22.0, cz, 4.2, 3.4, 3.4, pal.lambCrispy, 'glaze');
  g.ellipsoid(78.5, 19.2, cz, 2.8, 2.2, 2.2, pal.lambChar, 'stone');
}

function stampBanquetGarnishesAndDipBowls(g, pal, isLod1) {
  // Roasted red & gold onion halves tucked around the lamb perimeter
  const onions = [
    [35, 7, 15, true],
    [54, 7, 14, false],
    [43, 7, 46, true],
    [58, 7, 45, false],
    // streamlined perimeter onion count
  ];
  for (const [ox, oy, oz, isRed] of onions) {
    g.ellipsoid(ox, oy, oz, 3.1, 2.2, 2.8, isRed ? pal.onionRed : pal.onionGold, 'glaze');
    g.ellipsoid(ox, oy + 1.2, oz, 2.2, 1.0, 2.0, isRed ? pal.onionPink : pal.saffronBread, 'glaze');
    if (!isLod1) {
      g.set(ox, oy + 2, oz, pal.lambChar(ox, oy + 2, oz), 'stone');
    }
  }

  // Whole roasted garlic bulbs
  const garlics = [
    [34, 7, 44],
    [48, 7, 14],
    // streamlined garlic count
  ];
  for (const [gx, gy, gz] of garlics) {
    g.ellipsoid(gx, gy, gz, 2.3, 2.0, 2.3, pal.garlicCream, 'plaster');
    g.set(gx, gy + 2, gz, pal.garlicRoast(gx, gy + 2, gz), 'glaze');
  }

  // Charred red chili peppers curving around the saffron flatbread
  const chilies = [
    [[38, 7, 13], [42, 8, 12], [46, 7, 13]],
    [[48, 7, 47], [52, 8, 48], [56, 7, 47]],
    // trimmed outer chili
  ];
  for (const pts of chilies) {
    strand(g, pts, pal.chiliRed, 0.9, 'glaze');
    g.set(pts[1][0], pts[1][1] + 1, pts[1][2], pal.lambChar(pts[1][0], pts[1][1], pts[1][2]), 'stone');
    g.set(pts[0][0], pts[0][1], pts[0][2], pal.mintDeep(pts[0][0], pts[0][1], pts[0][2]), 'foliage');
  }

  // Two small hammered-brass dipping bowls: Salt-Cumin (left) & Fresh Mint Sauce (right)
  const bowls = [
    { cx: 22, cz: 44, isMint: false },
    { cx: 73, cz: 44, isMint: true },
  ];
  for (const b of bowls) {
    lathe(
      g,
      b.cx,
      b.cz,
      [
        [4, 3.6],
        [5, 4.4],
        [7, 5.0],
        [9, 5.2],
      ],
      pal.brassMid,
      'brass'
    );
    g.ellipsoid(b.cx, 9, b.cz, 5.2, 0.55, 5.2, pal.brassBright, 'brass');
    // Shallow hollow interior (y = 8..9)
    for (let y = 8; y <= 9; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (dx * dx + dz * dz <= 15.2) {
            g.clear(b.cx + dx, y, b.cz + dz);
          }
        }
      }
    }
    // Populate only dry salt-cumin spice mound; leave mint sauce bowl dry hollow
    if (!b.isMint) {
      for (let y = 6; y <= 8; y += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            const d = Math.hypot(dx, dz);
            if (d > 3.8) continue;
            const col = !isLod1 && y === 8 && hash2D(b.cx + dx, b.cz + dz, 43) > 0.65
              ? pal.saltPale
              : pal.cuminDust;
            g.set(b.cx + dx, y, b.cz + dz, col(b.cx + dx, y, b.cz + dz), 'plaster');
          }
        }
      }
      // Small conical spice peak in salt-cumin bowl
      g.ellipsoid(b.cx, 9, b.cz, 2.0, 0.9, 2.0, pal.cuminDust, 'plaster');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(96, 36, 62, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  const pal = {
    brassDark: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('metal', 0x7d5d22)),
    brassMid: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('metal', 0xc49438)),
    brassBright: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('metal', 0xeac466)),
    saffronBread: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xebb94d)),
    saffronWarm: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xd1942c)),
    breadChar: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('ashlar', 0x4f2c14)),
    lambChar: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('ashlar', 0x421a0a)),
    lambChestnut: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0x8f3e16)),
    lambGold: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xc96b24)),
    lambCrispy: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xe3943b)),
    boneIvory: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xeae0c8)),
    boneTip: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0x7a4b26)),
    silkRed: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('silk', 0xc41d1d)),
    silkBright: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('silk', 0xe8382c)),
    cuminDust: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xb37e29)),
    chiliDust: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xc92c18)),
    chiliRed: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xd61e16)),
    onionRed: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0x8f244d)),
    onionPink: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xd67ca0)),
    onionGold: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xd9922b)),
    garlicCream: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xf2e8d0)),
    garlicRoast: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('glaze', 0xb8813e)),
    mintDeep: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('silk', 0x226e2e)),
    mintBright: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('silk', 0x49ab4a)),
    saltPale: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('plaster', 0xf2f0e8)),
  };

  const cx = 47.5;
  const cz = 30.5;

  // 1. Grounded Steppe Khanate oval hammered-brass banquet platter & twin handles
  stampBrassBanquetPlatter(g, cx, cz, pal, isLod1);

  // 2. Bed of saffron-tinted flatbread
  stampSaffronFlatbreadBed(g, cx, cz, pal, isLod1);

  // 3. Whole gleaming chestnut-gold crispy-skinned roast lamb with red silk shank ribbon
  stampWholeRoastLamb(g, cx, cz, pal, isLod1);

  // 4. Roasted onions, garlic bulbs, charred chilies & two brass dipping bowls
  stampBanquetGarnishesAndDipBowls(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
