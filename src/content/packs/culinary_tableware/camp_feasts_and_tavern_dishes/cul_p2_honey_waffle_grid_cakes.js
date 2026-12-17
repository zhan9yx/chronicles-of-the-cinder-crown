/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_honey_waffle_grid_cakes.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Breakfast honey waffle grid cakes: pale-blue floral-rimmed porcelain plate grounded flat
 * at gy = 0, stack of two crisp golden-brown grid-patterned Belgian waffles with deep square
 * waffle pockets filled with glistening amber wildflower honey drizzle, melting pale butter
 * pat on top, cluster of fresh red berries and blackberries, toasted walnut halves, bright
 * mint leaf crown, powdered sugar dusting, and a small glazed honey dipper on the plate rim.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_honey_waffle_grid_cakes';

export const spec = Object.freeze({
  id: entryId,
  name: '蜂蜜华夫格饼',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'pastry_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.11, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.11, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 48;
const GRID_H = 20;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded pale-blue floral-rimmed porcelain breakfast plate
 * (gy = 0..4, bufMinY = 0).
 */
function buildFloralPorcelainPlate(g, pal) {
  // Strictly flat grounded porcelain foot ring at gy = 0
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 10.8 && r <= 14.6) {
        g.set(CX + dx, 0, CZ + dz, pal.porcelainWarm(CX + dx, 0, CZ + dz), 'glazed_ceramic');
      }
    }
  }

  // Smooth lathed lower belly and flat plate floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.8],
      [2, 19.6],
    ],
    pal.porcelainWhite,
    'glazed_ceramic'
  );

  // Subtle pale-blue inner accent fillet at gy = 2
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 16.8 && r <= 17.7) {
        g.set(CX + dx, 2, CZ + dz, pal.bluePale(CX + dx, 2, CZ + dz), 'glazed_ceramic');
      }
    }
  }

  // Flared pale-blue floral-rimmed porcelain border (gy = 3..4)
  const flowerCount = 12;
  for (let y = 3; y <= 4; y += 1) {
    const rIn = y === 3 ? 17.4 : 19.8;
    const rOut = y === 3 ? 21.6 : 22.3;
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);
        const floralWave = Math.cos(flowerCount * theta);
        const isOuterTrim = r > rOut - 0.85;
        const isFloralMotif = y === 3 && r >= 18.7 && r <= 20.4 && floralWave > 0.55;
        const isFloralCenter = y === 3 && r >= 19.2 && r <= 19.9 && floralWave > 0.88;

        let col = pal.bluePale(x, y, z);
        if (isOuterTrim) {
          col = pal.blueCobalt(x, y, z);
        } else if (isFloralCenter) {
          col = pal.porcelainWhite(x, y, z);
        } else if (isFloralMotif) {
          col = pal.blueFloral(x, y, z);
        } else if (y === 3 && r < 18.4) {
          col = pal.porcelainWhite(x, y, z);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps one crisp golden-brown circular Belgian waffle with deep recessed
 * square pockets and glistening amber wildflower honey pooled inside them.
 */
function stampBelgianWaffle(g, pal, cx, cz, yBase, radius, yaw, honeyFillChance) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const pitch = 5.0;

  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > radius) continue;

      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      const u = dx * cosA - dz * sinA;
      const v = dx * sinA + dz * cosA;

      const mu = ((u % pitch) + pitch) % pitch;
      const mv = ((v % pitch) + pitch) % pitch;
      const isOuterCrust = r > radius - 1.55;
      const isGridRib = mu < 1.75 || mv < 1.75;

      // Solid golden waffle base (yBase .. yBase + 1)
      for (let y = yBase; y <= yBase + 1; y += 1) {
        const col = isOuterCrust ? pal.waffleToasted(x, y, z) : pal.waffleCrumb(x, y, z);
        g.set(x, y, z, col);
      }

      // Upper pocket walls & raised crisp waffle grid ribs (yBase + 2 .. yBase + 4)
      if (isOuterCrust || isGridRib) {
        const ribTop = isOuterCrust && r > radius - 0.7 ? yBase + 3 : yBase + 4;
        for (let y = yBase + 2; y <= ribTop; y += 1) {
          let col = pal.waffleGolden(x, y, z);
          if (y === ribTop) {
            col = isOuterCrust ? pal.waffleToasted(x, y, z) : pal.waffleCrisp(x, y, z);
          }
          g.set(x, y, z, col);
        }
      } else {
        // Deep square waffle pocket floor at yBase + 2 filled with amber honey
        const cellU = Math.floor(u / pitch);
        const cellV = Math.floor(v / pitch);
        const cellHash = hash2D(cellU + 19, cellV + 31, yBase * 7);
        if (cellHash < honeyFillChance) {
          const hCol = cellHash < honeyFillChance * 0.45
            ? pal.honeyBright(x, yBase + 2, z)
            : pal.honeyAmber(x, yBase + 2, z);
          g.set(x, yBase + 2, z, hCol, 'glazed_ceramic');
          // Fuller central pockets brim up to yBase + 3
          if (r < radius * 0.68) {
            g.set(x, yBase + 3, z, pal.honeyBright(x, yBase + 3, z), 'glazed_ceramic');
          }
        } else {
          g.set(x, yBase + 2, z, pal.wafflePocketDark(x, yBase + 2, z));
        }
      }
    }
  }
}

/**
 * Adds glossy wildflower honey drizzle ribbons cascading over the stacked
 * waffle edges onto the porcelain plate floor.
 */
function buildHoneyDrizzle(g, pal) {
  // Glossy amber honey ribbons crossing the top waffle and dripping down the side
  const ribbons = [
    [
      [CX - 6, 12, CZ - 5],
      [CX - 2, 12, CZ - 2],
      [CX + 3, 12, CZ + 2],
      [CX + 8, 12, CZ + 5],
      [CX + 12, 10, CZ + 6],
      [CX + 13, 6, CZ + 7],
      [CX + 13, 3, CZ + 8],
    ],
    [
      [CX + 5, 12, CZ - 7],
      [CX + 2, 12, CZ - 3],
      [CX - 3, 12, CZ + 1],
      [CX - 8, 12, CZ + 5],
      [CX - 11, 9, CZ + 7],
      [CX - 12, 5, CZ + 9],
      [CX - 13, 3, CZ + 10],
    ],
  ];

  for (const pts of ribbons) {
    strand(g, pts, pal.honeyAmber, 0, 'glazed_ceramic');
  }

  // Small glistening amber honey pool on the plate floor beneath the front-right drip
  g.ellipsoid(CX + 13, 3, CZ + 9, 3.2, 0.55, 2.6, pal.honeyDeep, 'glazed_ceramic');
  g.ellipsoid(CX + 12.5, 3, CZ + 8.5, 1.8, 0.55, 1.5, pal.honeyBright, 'glazed_ceramic');
}

/**
 * Sculpts the melting pat of pale butter, fresh red berries, blackberries,
 * toasted walnut halves, mint leaf crown, and fine powdered sugar dusting.
 */
function buildWaffleToppings(g, pal, isLod1) {
  const tx = CX + 1;
  const tz = CZ - 1;

  // 1. Melting pat of pale butter perched on the warm top waffle (gy = 12..14)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx / 3.3, dz / 3.0);
      if (r <= 1.0) {
        g.set(tx + dx, 12, tz + dz, pal.butterMelted(tx + dx, 12, tz + dz), 'glazed_ceramic');
      }
    }
  }
  g.box(tx - 2, 13, tz - 2, tx + 2, 14, tz + 2, pal.butterPale);
  g.box(tx - 1, 14, tz - 1, tx + 1, 14, tz + 1, pal.butterLight);

  // 2. Fresh red berries (strawberries / raspberries) nestled around the butter
  const redBerries = [
    { x: tx - 5, y: 13.8, z: tz - 3, rx: 2.2, ry: 2.0, rz: 2.2 },
    { x: tx + 5, y: 13.6, z: tz - 4, rx: 2.1, ry: 1.9, rz: 2.1 },
    { x: tx - 3, y: 13.7, z: tz + 5, rx: 2.2, ry: 1.9, rz: 2.0 },
  ];
  for (const b of redBerries) {
    g.ellipsoid(b.x, b.y, b.z, b.rx, b.ry, b.rz, pal.berryRed, 'glazed_ceramic');
    g.set(b.x - 1, Math.round(b.y + 1.5), b.z - 1, pal.berryGloss(b.x - 1, Math.round(b.y + 1.5), b.z - 1), 'glazed_ceramic');
    // Tiny golden berry seeds (LOD0 only)
    if (!isLod1) {
      g.set(b.x + 1, Math.round(b.y + 1), b.z + 1, pal.berrySeed(b.x + 1, Math.round(b.y + 1), b.z + 1));
      g.set(b.x - 1, Math.round(b.y), b.z + 1, pal.berrySeed(b.x - 1, Math.round(b.y), b.z + 1));
      g.set(b.x + 1, Math.round(b.y), b.z - 1, pal.berrySeed(b.x + 1, Math.round(b.y), b.z - 1));
    }
  }

  // 3. Plump deep-indigo blackberries clustered beside the red berries
  const blackberries = [
    { x: tx + 4, y: 13.6, z: tz + 4, rx: 1.9, ry: 1.8, rz: 1.9 },
    { x: tx - 6, y: 13.5, z: tz + 2, rx: 1.8, ry: 1.7, rz: 1.8 },
    { x: tx + 1, y: 13.8, z: tz - 6, rx: 1.8, ry: 1.7, rz: 1.8 },
  ];
  for (const bb of blackberries) {
    g.ellipsoid(bb.x, bb.y, bb.z, bb.rx, bb.ry, bb.rz, pal.blackberryDark, 'glazed_ceramic');
    g.set(bb.x - 1, Math.round(bb.y + 1.4), bb.z, pal.blackberryPlum(bb.x - 1, Math.round(bb.y + 1.4), bb.z), 'glazed_ceramic');
    if (!isLod1) {
      g.set(bb.x + 1, Math.round(bb.y + 1.2), bb.z + 1, pal.blackberryMid(bb.x + 1, Math.round(bb.y + 1.2), bb.z + 1), 'glazed_ceramic');
    }
  }

  // 4. Toasted walnut halves tucked around the waffle crown
  const walnuts = [
    { x: tx + 7, y: 13, z: tz + 1 },
    { x: tx - 3, y: 13, z: tz - 7 },
    { x: tx + 2, y: 13, z: tz + 7 },
  ];
  for (const w of walnuts) {
    g.ellipsoid(w.x - 1, w.y, w.z, 1.35, 1.1, 1.6, pal.walnutMid);
    g.ellipsoid(w.x + 1, w.y, w.z, 1.35, 1.1, 1.6, pal.walnutLight);
    // Central walnut cleft crease
    g.set(w.x, w.y + 1, w.z, pal.walnutDark(w.x, w.y + 1, w.z));
  }

  // 5. Fresh green mint leaf crown rising beside the butter pat (gy = 14..17)
  const mintLeaves = [
    [
      [tx, 14, tz - 2],
      [tx - 1, 16, tz - 4],
      [tx - 2, 17, tz - 6],
    ],
    [
      [tx + 1, 14, tz - 1],
      [tx + 3, 16, tz - 2],
      [tx + 5, 17, tz - 2],
    ],
  ];
  for (const pts of mintLeaves) {
    strand(g, pts, pal.mintMid, 0.75);
    const tip = pts[pts.length - 1];
    g.set(tip[0], tip[1], tip[2], pal.mintBright(tip[0], tip[1], tip[2]));
  }

  // 6. Fine sifted powdered sugar dusting on top waffle ribs & berry shoulders (LOD0 only)
  if (!isLod1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        if (Math.hypot(dx, dz) > 11.8) continue;
        const x = tx + dx;
        const z = tz + dz;
        const h = hash2D(x, z, 103);
        if (h < 0.89) continue;
        for (let y = 15; y >= 12; y -= 1) {
          if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z)) {
            g.set(x, y, z, pal.sugarPowder(x, y, z));
            break;
          }
        }
      }
    }
  }
}

/**
 * Sculpts a small glazed wooden honey dipper resting along the front-right
 * porcelain plate rim with its honey-coated grooved beehive head.
 */
function buildHoneyDipper(g, pal) {
  // Turned pale-wood handle resting diagonally across the front-right rim
  strand(
    g,
    [
      [CX + 13, 5, CZ + 14],
      [CX + 16, 6, CZ + 12],
      [CX + 19, 6, CZ + 10],
      [CX + 21, 5, CZ + 8],
    ],
    pal.dipperWood,
    0.55
  );
  // Small rounded finial knob on handle end
  g.ellipsoid(CX + 21.5, 5.2, CZ + 7.5, 0.9, 0.8, 0.9, pal.dipperWoodDark);

  // Grooved beehive honey dipper head resting near the honey puddle, glazed in amber honey
  const headCenters = [
    [CX + 11.4, 5.2, CZ + 15.1, 1.4],
    [CX + 12.2, 5.2, CZ + 14.5, 1.75],
    [CX + 13.0, 5.2, CZ + 13.9, 1.35],
  ];
  for (let i = 0; i < headCenters.length; i += 1) {
    const [hx, hy, hz, hr] = headCenters[i];
    const colFn = i === 1 ? pal.honeyBright : pal.honeyAmber;
    g.ellipsoid(hx, hy, hz, hr, hr * 0.9, hr, colFn, 'glazed_ceramic');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    porcelainWhite: paint('glaze', 0xf7f4ec),
    porcelainWarm: paint('glaze', 0xe6dfd1),
    bluePale: paint('glaze', 0xb0cbe0),
    blueFloral: paint('glaze', 0x6b96bd),
    blueCobalt: paint('glaze', 0x3f6b99),

    waffleGolden: paint('plaster', 0xd48e32),
    waffleCrisp: paint('plaster', 0xe8ab48),
    waffleToasted: paint('plaster', 0xa85f19),
    waffleCrumb: paint('plaster', 0xedc46d),
    wafflePocketDark: paint('ashlar', 0x8c4b14),

    honeyAmber: paint('glaze', 0xd98014),
    honeyBright: paint('glaze', 0xf2ad24),
    honeyDeep: paint('glaze', 0xad580a),

    butterPale: paint('silk', 0xfaf0b8),
    butterLight: paint('silk', 0xfff9db),
    butterMelted: paint('glaze', 0xf0d165),

    berryRed: paint('glaze', 0xc91f28),
    berryGloss: paint('glaze', 0xf24b50),
    berrySeed: paint('plaster', 0xf2cf5a),

    blackberryDark: paint('glaze', 0x261838),
    blackberryMid: paint('glaze', 0x3d2857),
    blackberryPlum: paint('glaze', 0x5c407a),

    walnutMid: paint('timber', 0x8f5a2c),
    walnutLight: paint('timber', 0xb87e44),
    walnutDark: paint('timber', 0x5c3616),

    mintMid: paint('silk', 0x2e7d36),
    mintBright: paint('silk', 0x52bd4c),
    sugarPowder: paint('plaster', 0xfcfaf5),

    dipperWood: paint('timber', 0xc99652),
    dipperWoodDark: paint('timber', 0x996a30),
  };

  // 1. Flat grounded pale-blue floral-rimmed porcelain plate (gy = 0)
  buildFloralPorcelainPlate(g, pal);

  // 2. Stack of two crisp golden-brown grid-patterned Belgian waffles with honey pockets
  stampBelgianWaffle(g, pal, CX - 2, CZ + 1, 3, 13.4, -0.14, 0.72);
  stampBelgianWaffle(g, pal, CX + 1, CZ - 1, 8, 12.8, 0.22, 0.88);

  // 3. Glistening amber wildflower honey drizzle & plate puddle
  buildHoneyDrizzle(g, pal);

  // 4. Melting pale butter pat, red berries, blackberries, walnut halves, mint & sugar
  buildWaffleToppings(g, pal, isLod1);

  // 5. Small glazed honey dipper resting on the plate rim
  buildHoneyDipper(g, pal);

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
