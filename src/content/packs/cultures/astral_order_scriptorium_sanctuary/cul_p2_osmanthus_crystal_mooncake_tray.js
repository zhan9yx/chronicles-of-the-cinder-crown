/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/cul_p2_osmanthus_crystal_mooncake_tray.js
 * Pack: pack_c4_culture_astral_order_scriptorium_sanctuary
 * Astral Order osmanthus crystal mooncake tea tray: midnight-indigo lacquered scalloped
 * tea tray grounded flat at gy = 0, inlaid with delicate silver star-constellation lines
 * and gilt gold corner trims; four fluted translucent-amber and ivory crystal osmanthus
 * mooncakes embossed with crescent-moon stamps and suspended golden osmanthus blossoms
 * (one cut in half revealing its golden custard-lotus core), resting on folded celadon
 * silk doilies beside a tiny silver pastry fork and a fresh osmanthus flower sprig.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_dish_osmanthus_crystal_mooncake_tray';

export const spec = Object.freeze({
  id: entryId,
  name: '桂花水晶月饼茶盘',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 4, style: 'pastry_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'tea_tray', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.09, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.09, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 58;
const GRID_H = 16;
const GRID_D = 48;
const CX = 29;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Evaluates a scalloped Astral Order tea tray superellipse contour (<= 1 inside).
 */
function scallopedTrayDist(dx, dz, rx, rz) {
  const base = Math.pow(Math.abs(dx / rx), 4.0) + Math.pow(Math.abs(dz / rz), 4.0);
  // Delicate corner scallop indent on the 4 diagonal corners
  const cornerProd = Math.abs(dx / rx) * Math.abs(dz / rz);
  const scallop = cornerProd > 0.56 ? (cornerProd - 0.56) * 0.42 : 0;
  return base + scallop;
}

/**
 * Builds the flat grounded Astral Order midnight-indigo lacquered scalloped
 * tea tray (gy = 0..5, bufMinY = 0) with gilt corner trims and inlaid silver
 * star-constellation lines.
 */
function buildAstralLacquerTray(g, pal, isLod1) {
  // 1. Flat grounded midnight-blue lacquer base & foot (gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 0 ? 24.4 : y === 1 ? 25.4 : 26.2;
    const rz = y === 0 ? 18.8 : y === 1 ? 19.6 : 20.4;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        if (scallopedTrayDist(dx, dz, rx, rz) > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = y === 0
          ? pal.lacquerDeep(x, y, z)
          : y === 1
            ? pal.lacquerMid(x, y, z)
            : pal.lacquerGloss(x, y, z);
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // 2. Flared scalloped indigo-lacquered rim walls with gilt gold corner trims (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const t = (y - 3) / 2;
    const rOutX = 26.8 + t * 1.1;
    const rOutZ = 21.0 + t * 1.1;
    const rInX = 24.5 + t * 1.4;
    const rInZ = 18.8 + t * 1.4;

    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const dOut = scallopedTrayDist(dx, dz, rOutX, rOutZ);
        const dIn = scallopedTrayDist(dx, dz, rInX, rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isCornerGilt = Math.abs(dx) > 18 && Math.abs(dz) > 13;
        const isTopRimGold = y === 5 && dOut > 0.88;

        if (isCornerGilt || isTopRimGold) {
          g.set(x, y, z, isTopRimGold ? pal.giltBright(x, y, z) : pal.giltGold(x, y, z), 'brass');
        } else {
          g.set(x, y, z, y === 5 ? pal.lacquerGloss(x, y, z) : pal.lacquerMid(x, y, z), 'glaze');
        }
      }
    }
  }

  // 3. Delicate inlaid silver star-constellation lines across the lacquer floor (gy = 2)
  const stars = [
    [CX - 21, CZ - 15],
    [CX - 15, CZ - 16],
    [CX - 8, CZ - 15],
    [CX + 16, CZ - 15],
    [CX + 21, CZ - 11],
    [CX - 21, CZ + 14],
    [CX - 14, CZ + 16],
    [CX + 14, CZ + 15],
    [CX + 20, CZ + 13],
  ];
  for (const [sx, sz] of stars) {
    g.set(sx, 2, sz, pal.silverBright(sx, 2, sz), 'brass');
  }
  if (!isLod1) {
    // Connecting fine silver constellation lines (LOD0 only)
    const links = [
      [[CX - 21, 2, CZ - 15], [CX - 15, 2, CZ - 16], [CX - 8, 2, CZ - 15]],
      [[CX + 16, 2, CZ - 15], [CX + 21, 2, CZ - 11]],
      [[CX - 21, 2, CZ + 14], [CX - 14, 2, CZ + 16]],
      [[CX + 14, 2, CZ + 15], [CX + 20, 2, CZ + 13]],
    ];
    for (const line of links) {
      strand(g, line, pal.silverInlay, 0, 'brass');
    }
  }
}

/**
 * Places two overlapping diamond-folded celadon silk doilies on the lacquer
 * tray floor beneath the mooncakes (gy = 3).
 */
function buildCeladonSilkDoilies(g, pal) {
  const doilies = [
    { cx: CX - 8, cz: CZ + 1, rx: 14.5, rz: 14.5 },
    { cx: CX + 4, cz: CZ - 1, rx: 13.5, rz: 13.5 },
  ];

  for (const d of doilies) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        // Diamond-oriented folded silk doily (L1 norm)
        const manhattan = Math.abs(dx) / d.rx + Math.abs(dz) / d.rz;
        if (manhattan > 1.0) continue;
        const x = d.cx + dx;
        const z = d.cz + dz;
        if (scallopedTrayDist(x - CX, z - CZ, 23.8, 18.2) > 1.0) continue;

        const isHem = manhattan > 0.89;
        const col = isHem
          ? pal.celadonHem(x, 3, z)
          : (dx + dz) % 4 === 0
            ? pal.celadonLight(x, 3, z)
            : pal.celadonMid(x, 3, z);
        g.set(x, 3, z, col, 'silk');
      }
    }
  }
}

/**
 * Sculpts one whole fluted crystal osmanthus mooncake embossed with a
 * crescent-moon stamp and suspended golden osmanthus blossoms.
 */
function stampWholeMooncake(g, pal, mx, mz, radius, heightTop, variant, isLod1) {
  const flutes = 12;
  const bodyPal = variant === 'amber' ? pal.crystalAmber : pal.crystalIvory;
  const edgePal = variant === 'amber' ? pal.crystalAmberDeep : pal.crystalIvoryShade;
  const glossPal = variant === 'amber' ? pal.crystalAmberBright : pal.crystalIvoryGloss;
  const stampPal = variant === 'amber' ? pal.crystalIvoryGloss : pal.crystalAmber;

  for (let y = 4; y <= heightTop; y += 1) {
    const isTop = y === heightTop;
    const bevel = isTop ? -0.45 : y === 4 ? -0.3 : 0;

    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const rFlute = radius + bevel + 0.55 * Math.cos(flutes * theta);
        if (r > rFlute) continue;

        const x = mx + dx;
        const z = mz + dz;
        let col = bodyPal(x, y, z);

        if (isTop) {
          // Embossed Astral crescent-moon stamp on top face
          const dOuter = Math.hypot(dx, dz);
          const dInner = Math.hypot(dx - 1.5, dz + 0.4);
          const isCrescent = dOuter <= 3.1 && dInner >= 2.25;
          const isRimRing = r >= rFlute - 1.05;
          if (isCrescent) {
            col = stampPal(x, y, z);
          } else if (isRimRing) {
            col = glossPal(x, y, z);
          }
        } else if (r > rFlute - 0.9) {
          col = edgePal(x, y, z);
        }

        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Suspended tiny golden osmanthus blossoms inside/on the crystal jelly (LOD0 only)
  if (!isLod1) {
    const petals = [
      [mx + 2, heightTop, mz - 1],
      [mx - 2, heightTop, mz + 2],
      [mx + 1, heightTop, mz + 2],
      [mx - 3, heightTop - 1, mz - 2],
      [mx + 3, heightTop - 2, mz + 1],
    ];
    for (let i = 0; i < petals.length; i += 1) {
      const [px, py, pz] = petals[i];
      g.set(px, py, pz, i % 2 === 0 ? pal.osmanthusGold(px, py, pz) : pal.osmanthusBright(px, py, pz), 'plaster');
    }
  }
}

/**
 * Sculpts one fluted crystal mooncake cut neatly in half and slightly parted
 * to reveal its rich golden custard-lotus core.
 */
function buildHalvedCrystalMooncake(g, pal, hx, hz, isLod1) {
  const flutes = 12;
  const radius = 6.0;
  const heightTop = 9;

  // Two halves slightly separated along X (-1.3 and +1.6) with slight z offset
  const halves = [
    { ox: -1.4, oz: -0.5, side: -1 },
    { ox: 1.8, oz: 0.7, side: 1 },
  ];

  for (const h of halves) {
    for (let y = 4; y <= heightTop; y += 1) {
      const isTop = y === heightTop;
      const bevel = isTop ? -0.45 : y === 4 ? -0.3 : 0;

      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          // Keep only the half on `h.side` of the diagonal cut plane (dx * 0.85 + dz * 0.52)
          const cutDist = (dx * 0.85 + dz * 0.52) * h.side;
          if (cutDist < 0) continue;

          const r = Math.hypot(dx, dz);
          const theta = Math.atan2(dz, dx);
          const rFlute = radius + bevel + 0.55 * Math.cos(flutes * theta);
          if (r > rFlute) continue;

          const x = Math.round(hx + h.ox + dx);
          const z = Math.round(hz + h.oz + dz);
          const isCutFace = cutDist < 1.15;

          if (isCutFace && y >= 5 && y <= heightTop - 1) {
            // Exposed cross-section showing rich golden custard-lotus core
            const coreR = Math.hypot(dz * 0.85 - dx * 0.52, (y - 6.6) * 1.45);
            if (coreR <= 2.75) {
              g.set(x, y, z, coreR < 1.45 ? pal.custardBright(x, y, z) : pal.custardGold(x, y, z), 'plaster');
            } else if (coreR <= 3.7) {
              g.set(x, y, z, pal.lotusPaste(x, y, z), 'plaster');
            } else {
              g.set(x, y, z, pal.crystalIvoryGloss(x, y, z), 'glaze');
            }
          } else {
            const col = isTop
              ? pal.crystalAmberBright(x, y, z)
              : r > rFlute - 0.9
                ? pal.crystalAmberDeep(x, y, z)
                : pal.crystalAmber(x, y, z);
            g.set(x, y, z, col, 'glaze');
          }
        }
      }
    }

    if (!isLod1) {
      const px = Math.round(hx + h.ox + h.side * 2);
      const pz = Math.round(hz + h.oz);
      g.set(px, heightTop, pz, pal.osmanthusGold(px, heightTop, pz), 'plaster');
    }
  }
}

/**
 * Places a tiny silver pastry fork and a fresh flowering osmanthus sprig
 * along the right edge of the lacquer tea tray.
 */
function buildForkAndOsmanthusSprig(g, pal, isLod1) {
  // 1. Tiny silver pastry fork resting on the right side of the tray (gy = 3)
  const fx = CX + 19;
  strand(
    g,
    [
      [fx, 3, CZ - 2],
      [fx, 3, CZ + 9],
    ],
    pal.silverBright,
    0,
    'brass'
  );
  // Decorative crescent finial at the back handle tip
  g.set(fx - 1, 3, CZ + 10, pal.silverBright(fx - 1, 3, CZ + 10), 'brass');
  g.set(fx, 3, CZ + 10, pal.silverInlay(fx, 3, CZ + 10), 'brass');
  // Fork shoulder and slender silver tines pointing toward back-right
  g.box(fx - 1, 3, CZ - 3, fx + 1, 3, CZ - 2, pal.silverBright, 'brass');
  strand(g, [[fx - 1, 3, CZ - 3], [fx - 1, 3, CZ - 6]], pal.silverBright, 0, 'brass');
  strand(g, [[fx + 1, 3, CZ - 3], [fx + 1, 3, CZ - 6]], pal.silverBright, 0, 'brass');
  if (!isLod1) {
    strand(g, [[fx, 3, CZ - 3], [fx, 3, CZ - 6]], pal.silverInlay, 0, 'brass');
  }

  // 2. Fresh flowering osmanthus twig tucked along the back-right corner (gy = 4..11)
  strand(
    g,
    [
      [CX + 12, 4, CZ - 12],
      [CX + 16, 6, CZ - 11],
      [CX + 19, 8, CZ - 9],
      [CX + 21, 10, CZ - 6],
    ],
    pal.twigBrown,
    0,
    'timber'
  );

  // Dark-green elliptic osmanthus leaves branching off the woody twig
  const leaves = [
    [[CX + 14, 5, CZ - 12], [CX + 13, 6, CZ - 15], [CX + 12, 6, CZ - 16]],
    [[CX + 17, 7, CZ - 10], [CX + 20, 7, CZ - 12], [CX + 22, 8, CZ - 13]],
    [[CX + 19, 8, CZ - 8], [CX + 16, 9, CZ - 6], [CX + 15, 9, CZ - 5]],
  ];
  for (const pts of leaves) {
    strand(g, pts, pal.leafDark, 0.7, 'foliage');
    const tip = pts[pts.length - 1];
    g.set(tip[0], tip[1], tip[2], pal.leafBright(tip[0], tip[1], tip[2]), 'foliage');
  }

  // Clusters of bright golden-yellow osmanthus blossoms along the sprig
  const blossomClusters = [
    [CX + 16, 7, CZ - 11],
    [CX + 19, 9, CZ - 9],
    [CX + 21, 11, CZ - 6],
    [CX + 18, 9, CZ - 7],
  ];
  for (const [bx, by, bz] of blossomClusters) {
    g.ellipsoid(bx, by, bz, 1.25, 1.0, 1.25, pal.osmanthusGold, 'plaster');
    g.set(bx, by + 1, bz, pal.osmanthusBright(bx, by + 1, bz), 'plaster');
    if (!isLod1) {
      g.set(bx + 1, by + 1, bz - 1, pal.osmanthusBright(bx + 1, by + 1, bz - 1), 'plaster');
      g.set(bx - 1, by, bz + 1, pal.osmanthusGold(bx - 1, by, bz + 1), 'plaster');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    lacquerDeep: paint('glaze', 0x101833),
    lacquerMid: paint('glaze', 0x18254d),
    lacquerGloss: paint('glaze', 0x22356b),

    giltGold: paint('metal', 0xc9a042),
    giltBright: paint('metal', 0xf0d27a),
    silverInlay: paint('metal', 0xb8c8de),
    silverBright: paint('metal', 0xe3ecf7),

    celadonMid: paint('silk', 0x89b8a6),
    celadonLight: paint('silk', 0xa6d1c1),
    celadonHem: paint('silk', 0xcde6dc),

    crystalAmber: paint('glaze', 0xe0962b),
    crystalAmberBright: paint('glaze', 0xf5be54),
    crystalAmberDeep: paint('glaze', 0xb86e16),
    crystalIvory: paint('glaze', 0xf0e8d5),
    crystalIvoryGloss: paint('glaze', 0xfffaf0),
    crystalIvoryShade: paint('glaze', 0xd6cab0),

    custardGold: paint('plaster', 0xf0b21f),
    custardBright: paint('plaster', 0xffd754),
    lotusPaste: paint('silk', 0xf2dfad),

    twigBrown: paint('timber', 0x5c3b22),
    leafDark: paint('silk', 0x245926),
    leafBright: paint('silk', 0x45943f),
    osmanthusGold: paint('plaster', 0xf2c229),
    osmanthusBright: paint('plaster', 0xffe66b),
  };

  // 1. Flat grounded Astral Order midnight-indigo lacquer tray (gy = 0)
  buildAstralLacquerTray(g, pal, isLod1);

  // 2. Folded celadon silk doilies on the tray floor
  buildCeladonSilkDoilies(g, pal);

  // 3. Three whole fluted crystal osmanthus mooncakes with crescent-moon stamps
  stampWholeMooncake(g, pal, CX - 11, CZ - 6, 6.1, 10, 'amber', isLod1);
  stampWholeMooncake(g, pal, CX + 3, CZ - 7, 6.1, 10, 'ivory', isLod1);
  stampWholeMooncake(g, pal, CX - 9, CZ + 8, 5.9, 9, 'amber', isLod1);

  // 4. Fourth fluted crystal mooncake cut in half revealing golden custard-lotus core
  buildHalvedCrystalMooncake(g, pal, CX + 6, CZ + 6, isLod1);

  // 5. Tiny silver pastry fork and fresh osmanthus flower sprig
  buildForkAndOsmanthusSprig(g, pal, isLod1);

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
