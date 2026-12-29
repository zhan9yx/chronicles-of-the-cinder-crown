/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_cream_wild_mushroom_soup.js
 * Session 4 Phase 2 Wave P2C04 (seat neon04):
 * Carved walnut underplate holding a deep speckled-stoneware soup tureen bowl
 * with twin side handles, velvety ivory-beige cream wild mushroom soup topped
 * with a heavy cream and emerald herb oil swirl, sauteed porcini and chanterelle
 * mushroom slices, golden toasted sourdough croutons, thyme sprigs, and a silver
 * soup spoon plus crusty bread slice resting on the underplate edge.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_cream_wild_mushroom_soup';

export const spec = Object.freeze({
  id: entryId,
  name: '奶油野菌浓汤',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 1, style: 'single_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.12, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.12, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stampWalnutUnderplate(g, cx, cz, pal) {
  // Strictly flat grounded carved walnut underplate foot at gy = 0
  lathe(
    g,
    cx,
    cz,
    [
      [0, 18.8],
      [1, 21.2],
      [2, 22.0],
      [3, 22.2],
    ],
    pal.walnutMid
  );

  // Dark walnut underside foot trim at gy = 0
  g.ellipsoid(cx, 0, cz, 18.8, 0.5, 18.8, pal.walnutDark);

  // Shallow carved inner plate well at y = 3 (keep raised outer rim bead)
  for (let z = 1; z <= 46; z += 1) {
    for (let x = 1; x <= 46; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 19.6) {
        g.clear(x, 3, z);
        // Subtle carved groove ring inside the plate lip
        if (d > 17.8 && d <= 19.2) {
          g.set(x, 2, z, pal.walnutDark(x, 2, z));
        }
      } else if (d <= 22.2) {
        g.set(x, 3, z, pal.walnutRim(x, 3, z));
      }
    }
  }
}

function stampStonewareBowl(g, cx, cz, pal, isLod1) {
  // Deep speckled-stoneware soup tureen bowl seated solidly on the walnut plate (y = 3..15)
  lathe(
    g,
    cx,
    cz,
    [
      [3, 10.6],
      [4, 11.4],
      [6, 13.0],
      [9, 14.3],
      [12, 14.6],
      [14, 14.9],
      [15, 15.1],
    ],
    pal.stonewareBody
  );

  // Unglazed warm clay foot ring (y = 3..4)
  g.ellipsoid(cx, 3, cz, 10.7, 0.55, 10.7, pal.clayFoot);
  g.ellipsoid(cx, 4, cz, 11.5, 0.55, 11.5, pal.clayFoot);

  // Toasted iron-brown glaze rim band (y = 14..15)
  g.ellipsoid(cx, 15, cz, 15.1, 0.55, 15.1, pal.stonewareRim);

  // Hollow bowl interior (y = 5..15)
  for (let y = 5; y <= 15; y += 1) {
    const ir = y <= 6 ? 10.6 : y <= 9 ? 11.9 : 12.7;
    for (let z = Math.floor(cz - 15); z <= Math.ceil(cz + 15); z += 1) {
      for (let x = Math.floor(cx - 15); x <= Math.ceil(cx + 15); x += 1) {
        if (Math.hypot(x - cx, z - cz) <= ir) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Organic kiln speckles on outer stoneware wall (LOD0 only)
  if (!isLod1) {
    for (let y = 5; y <= 14; y += 1) {
      for (let z = Math.floor(cz - 15); z <= Math.ceil(cz + 15); z += 1) {
        for (let x = Math.floor(cx - 15); x <= Math.ceil(cx + 15); x += 1) {
          if (!g.isSolid(x, y, z)) continue;
          const d = Math.hypot(x - cx, z - cz);
          if (d >= 12.6 && hash2D(x + y * 7, z, 41) > 0.86) {
            g.set(x, y, z, pal.stonewareSpeck(x, y, z));
          }
        }
      }
    }
  }

  // Twin arched stoneware side handles on left (-X) and right (+X)
  for (const side of [-1, 1]) {
    const hxOuter = cx + side * 16.8;
    const hxInner = cx + side * 14.2;
    strand(
      g,
      [
        [hxInner, 13, cz - 2.2],
        [hxOuter, 12.5, cz - 2.0],
        [hxOuter, 10.2, cz - 1.8],
        [hxInner, 9.5, cz - 2.0],
      ],
      pal.stonewareBody,
      0.85
    );
    strand(
      g,
      [
        [hxInner, 13, cz + 2.2],
        [hxOuter, 12.5, cz + 2.0],
        [hxOuter, 10.2, cz + 1.8],
        [hxInner, 9.5, cz + 2.0],
      ],
      pal.stonewareBody,
      0.85
    );
    // Horizontal arched grip bar connecting the two handle struts
    strand(
      g,
      [
        [hxOuter, 12.2, cz - 2.2],
        [hxOuter + side * 0.6, 12.4, cz],
        [hxOuter, 12.2, cz + 2.2],
      ],
      pal.stonewareRim,
      0.9
    );
  }
}

function stampCreamSoupAndGarnish(g, cx, cz, pal, isLod1) {
  // Velvety ivory-beige cream soup fill (y = 5..13, surface at y = 13 = 0.078m)
  for (let y = 5; y <= 13; y += 1) {
    const rMax = y <= 6 ? 10.6 : y <= 9 ? 11.9 : 12.7;
    for (let z = Math.floor(cz - 13); z <= Math.ceil(cz + 13); z += 1) {
      for (let x = Math.floor(cx - 13); x <= Math.ceil(cx + 13); x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rMax) {
          const col = y === 13 && d > 10.4 ? pal.soupWarm : pal.soupBase;
          g.set(x, y, z, col(x, y, z));
        }
      }
    }
  }

  // Decorative heavy cream swirl & emerald herb oil spiral on soup surface (y = 13)
  const steps = isLod1 ? 48 : 96;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = 0.3 + t * Math.PI * 3.4;
    const r = 1.2 + t * 9.4;
    const sx = Math.round(cx + Math.cos(theta) * r);
    const sz = Math.round(cz + Math.sin(theta) * r);
    if (Math.hypot(sx - cx, sz - cz) <= 11.8) {
      g.set(sx, 13, sz, pal.heavyCream(sx, 13, sz));
    }

    // Parallel emerald herb oil ribbon slightly offset along spiral
    const oilTheta = theta + 0.55;
    const oilR = 1.6 + t * 8.9;
    const ox = Math.round(cx + Math.cos(oilTheta) * oilR);
    const oz = Math.round(cz + Math.sin(oilTheta) * oilR);
    if (Math.hypot(ox - cx, oz - cz) <= 11.5 && (i % 3 !== 0)) {
      const col = i % 5 === 0 ? pal.herbOilBright : pal.herbOil;
      g.set(ox, 13, oz, col(ox, 13, oz));
    }
  }

  // LOD0 only: micro cracked black pepper dots & fine herb specks on soup surface
  if (!isLod1) {
    for (let z = Math.floor(cz - 11); z <= Math.ceil(cz + 11); z += 1) {
      for (let x = Math.floor(cx - 11); x <= Math.ceil(cx + 11); x += 1) {
        if (Math.hypot(x - cx, z - cz) > 10.8) continue;
        const h = hash2D(x, z, 73);
        if (h > 0.965) {
          g.set(x, 13, z, pal.pepperDot(x, 13, z));
        } else if (h > 0.935 && h <= 0.955) {
          g.set(x, 13, z, pal.thymeLeaf(x, 13, z));
        }
      }
    }
  }

  // Sauteed porcini mushroom slices (3 half-submerged cap-and-stem slices at y = 13..15)
  const porcinis = [
    { x: cx - 4.5, z: cz - 3.5, angle: 0.4 },
    { x: cx + 4.8, z: cz + 1.5, angle: -0.7 },
    { x: cx - 1.5, z: cz + 5.5, angle: 1.1 },
  ];
  for (const p of porcinis) {
    const ca = Math.cos(p.angle);
    const sa = Math.sin(p.angle);
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let lu = -3; lu <= 3; lu += 1) {
        for (let lv = -2; lv <= 2; lv += 1) {
          // Mushroom slice silhouette: broad cap (lv >= 0) + short stout stem (lv < 0)
          const inCap = lv >= 0 && (lu * lu) / 9 + (lv * lv) / 4.5 <= 1.0;
          const inStem = lv < 0 && Math.abs(lu) <= 1.2 && lv >= -2;
          if (!inCap && !inStem) continue;
          const vx = Math.round(p.x + lu * ca - lv * sa);
          const vz = Math.round(p.z + lu * sa + lv * ca);
          const vy = 13 + dy;
          if (Math.hypot(vx - cx, vz - cz) > 11.6) continue;
          const isCapEdge = inCap && ((lu * lu) / 9 + (lv * lv) / 4.5 > 0.62);
          const col = isCapEdge
            ? pal.porciniCap
            : dy === 1 && Math.abs(lu) <= 1 && lv >= 0
              ? pal.porciniSear
              : pal.porciniFlesh;
          g.set(vx, vy, vz, col(vx, vy, vz));
        }
      }
    }
  }

  // Sauteed golden-apricot chanterelle mushroom pieces (2 ruffled florets at y = 13..15)
  const chanterelles = [
    { x: cx + 3.2, z: cz - 4.8 },
    { x: cx - 5.8, z: cz + 2.2 },
  ];
  for (const ch of chanterelles) {
    g.ellipsoid(ch.x, 14, ch.z, 2.4, 1.1, 2.0, pal.chantGold);
    g.ellipsoid(ch.x + 0.6, 14.5, ch.z - 0.4, 1.5, 0.9, 1.3, pal.chantDeep);
  }

  // Golden toasted sourdough croutons (3 angled crisp cubes at y = 13..15)
  const croutons = [
    [Math.round(cx + 0.5), 13, Math.round(cz - 1.5)],
    [Math.round(cx - 2.5), 13, Math.round(cz + 1.2)],
    [Math.round(cx + 2.5), 13, Math.round(cz + 4.2)],
  ];
  for (const [bx, by, bz] of croutons) {
    g.box(bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, pal.croutonCrumb, 'plaster');
    g.box(bx - 1, by + 2, bz - 1, bx + 1, by + 2, bz + 1, pal.croutonCrust, 'plaster');
    g.set(bx + 1, by + 1, bz + 1, pal.croutonCrust(bx + 1, by + 1, bz + 1), 'plaster');
  }

  // Fresh green thyme sprigs arching across the central garnish
  strand(
    g,
    [
      [cx - 3.5, 14, cz - 1.0],
      [cx + 0.2, 15.2, cz - 0.5],
      [cx + 4.2, 14.2, cz - 1.5],
    ],
    pal.thymeStem
  );
  if (!isLod1) {
    const leaves = [
      [cx - 2, 15, cz - 2], [cx - 1, 16, cz], [cx + 1, 16, cz - 2],
      [cx + 2, 15, cz], [cx + 3, 15, cz - 2], [cx, 15, cz + 1],
    ];
    for (const [lx, ly, lz] of leaves) {
      g.set(lx, ly, lz, pal.thymeLeaf(lx, ly, lz), 'foliage');
    }
  }
}

function stampCrustyBreadAndSpoon(g, pal, isLod1) {
  // Crusty artisan sourdough bread slice resting cleanly on front-left walnut plate rim
  const bx = 13.5;
  const bz = 38.0;
  const angle = 0.42;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);

  for (let dy = 0; dy <= 3; dy += 1) {
    for (let lu = -6; lu <= 6; lu += 1) {
      for (let lv = -3; lv <= 3; lv += 1) {
        const nu = lu / 6.0;
        const nv = lv / 3.1;
        const r2 = nu * nu + nv * nv;
        if (r2 > 1.0) continue;
        // Slight rustic crust dome
        if (dy === 3 && r2 > 0.65) continue;
        const vx = Math.round(bx + lu * ca - lv * sa);
        const vz = Math.round(bz + lu * sa + lv * ca);
        const vy = 3 + dy;
        if (vx < 2 || vx > 45 || vz < 2 || vz > 45) continue;
        const isCrust = r2 > 0.66 || dy === 0;
        const col = isCrust
          ? dy >= 2
            ? pal.breadCrustDark
            : pal.breadCrust
          : pal.breadCrumb;
        g.set(vx, vy, vz, col(vx, vy, vz), 'plaster');
      }
    }
  }
  // Dab of golden herb butter melting on the warm bread slice
  g.box(13, 6, 37, 15, 6, 39, pal.butterGold, 'glaze');
  if (!isLod1) {
    g.set(14, 7, 38, pal.thymeLeaf(14, 7, 38), 'foliage');
  }

  // Silver soup spoon resting cleanly on front-right walnut underplate rim
  // Oval spoon bowl at (30, 39)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d2 = (dx * dx) / 9 + (dz * dz) / 4.5;
      if (d2 > 1.0) continue;
      const vx = 30 + dx;
      const vz = 39 + dz;
      const vy = d2 > 0.55 ? 4 : 3;
      const col = d2 > 0.55 ? pal.silverBright : pal.silver;
      g.set(vx, vy, vz, col(vx, vy, vz), 'metal');
      if (vy === 4) {
        g.set(vx, 3, vz, pal.silverDark(vx, 3, vz), 'metal');
      }
    }
  }

  // Tapered curved silver spoon handle sweeping onto the outer right walnut rim
  strand(
    g,
    [
      [33, 4, 38],
      [36, 4, 36],
      [39, 4, 33],
      [41, 4, 30],
    ],
    pal.silverBright,
    0.55,
    'metal'
  );
  // Support contact under spoon handle on plate rim
  strand(
    g,
    [
      [33, 3, 38],
      [36, 3, 36],
      [39, 3, 33],
      [41, 3, 30],
    ],
    pal.silverDark,
    0,
    'metal'
  );
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(48, 22, 48, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);
  let activeMat = 'timber';
  const _origSet = g.set.bind(g);
  const _origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, m === undefined || m === 1 ? activeMat : m);
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEllipsoid(cx, cy, cz, rx, ry, rz, c, m === undefined || m === 1 ? activeMat : m);

  const pal = {
    walnutDark: paint('timber', 0x3b2314),
    walnutMid: paint('timber', 0x5c3822),
    walnutRim: paint('timber', 0x73492e),
    clayFoot: paint('ashlar', 0x8f6b50),
    stonewareBody: paint('glaze', 0xd6cbb8),
    stonewareSpeck: paint('ashlar', 0x5e4d3e),
    stonewareRim: paint('glaze', 0x5c3e2b),
    soupBase: paint('glaze', 0xd9cbb0),
    soupWarm: paint('glaze', 0xc7b594),
    heavyCream: paint('glaze', 0xfcf8ee),
    herbOil: paint('glaze', 0x2f7d32),
    herbOilBright: paint('glaze', 0x4ca644),
    pepperDot: paint('ashlar', 0x2a241f),
    porciniCap: paint('glaze', 0x6b4123),
    porciniSear: paint('glaze', 0x945f32),
    porciniFlesh: paint('plaster', 0xe3d1b0),
    chantGold: paint('glaze', 0xe39b2b),
    chantDeep: paint('glaze', 0xb86d1a),
    croutonCrust: paint('plaster', 0xb56c24),
    croutonCrumb: paint('plaster', 0xe8cb8b),
    thymeStem: paint('silk', 0x3d5c2b),
    thymeLeaf: paint('silk', 0x3b8537),
    breadCrust: paint('plaster', 0x8c5123),
    breadCrustDark: paint('plaster', 0x5e3315),
    breadCrumb: paint('plaster', 0xebdcb8),
    butterGold: paint('glaze', 0xf5d65c),
    silver: paint('metal', 0xbcc4cc),
    silverBright: paint('metal', 0xe1e7ed),
    silverDark: paint('metal', 0x86909c),
  };

  // 1. Strictly flat grounded carved walnut underplate (gy = 0..3)
  activeMat = 'timber';
  stampWalnutUnderplate(g, 23.5, 23.5, pal);

  // 2. Deep speckled-stoneware soup tureen bowl with twin side handles
  activeMat = 'glaze';
  stampStonewareBowl(g, 23.5, 20.5, pal, isLod1);

  // 3. Velvety cream mushroom soup, swirl, mushrooms, croutons, and thyme
  activeMat = 'plaster';
  stampCreamSoupAndGarnish(g, 23.5, 20.5, pal, isLod1);

  // 4. Crusty sourdough bread slice & silver soup spoon on underplate edge
  activeMat = 'plaster';
  stampCrustyBreadAndSpoon(g, pal, isLod1);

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c6_feast_cream_wild_mushroom_soup_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 1.955,
    "floorY": 0.018,
    "rimY": 0.087,
    "innerBoundsM": {
      "min": [
        -0.095,
        0.018,
        -0.095
      ],
      "max": [
        0.095,
        0.087,
        0.095
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.087,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.081
    },
    "pourPort": {
      "localPos": [
        0.086,
        0.087,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.033
    }
  }),
]);
