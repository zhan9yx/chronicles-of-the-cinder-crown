/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/cul_p2_dried_curd_boortsog_wooden_platter.js
 * Pack: pack_c4_culture_steppe_naadam_caravan_bazaar
 * Steppe Naadam dried curd and boortsog platter: carved oval birchwood hardwood platter
 * grounded flat at gy = 0 with pyrographed knotwork rim and hammered copper end bands;
 * heaped golden-brown puffy fried boortsog dough twists and diamonds on the left half;
 * chalky ivory-cream sun-dried aaruul milk-curd blocks stamped with traditional geometric
 * press marks on the right half; a small turquoise-glazed bowl of clotted cream and
 * wildflower honey dip in the center, accented with scattered golden raisins.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_sk_dish_dried_curd_boortsog_wooden_platter';

export const spec = Object.freeze({
  id: entryId,
  name: '草原奶干油果子木盘',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 4, style: 'pastry_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'plate', 'tea_tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.11, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.11, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 64;
const GRID_H = 20;
const GRID_D = 50;
const CX = 32;
const CZ = 25;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded carved oval birchwood platter (gy = 0..6, bufMinY = 0)
 * with burned Steppe knotwork rim and hammered copper end bands.
 */
function buildCarvedSteppePlatter(g, pal, isLod1) {
  // 1. Flat grounded hardwood foot & well floor (gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 0 ? 24.4 : y === 1 ? 26.2 : 27.6;
    const rz = y === 0 ? 17.6 : y === 1 ? 19.0 : 20.2;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = y === 0
          ? pal.birchDark(x, y, z)
          : y === 1
            ? pal.birchMid(x, y, z)
            : pal.birchLight(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // 2. Flared carved hardwood rim with pyrographed knotwork & copper end bands (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const t = (y - 3) / 3;
    const rOutX = 28.4 + t * 2.2;
    const rOutZ = 20.8 + t * 2.0;
    const rInX = 24.4 + t * 2.8;
    const rInZ = 17.6 + t * 2.4;

    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -31; dx <= 31; dx += 1) {
        const dOut = Math.hypot(dx / rOutX, dz / rOutZ);
        const dIn = Math.hypot(dx / rInX, dz / rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isCopperEnd = Math.abs(dx) >= 24 && Math.abs(dz) <= 9;

        if (isCopperEnd) {
          const isRivet = !isLod1 && y === 5 && Math.abs(dx) === 25 && (Math.abs(dz) === 6 || dz === 0);
          const col = isRivet
            ? pal.copperBright(x, y, z)
            : y >= 5
              ? pal.copperMid(x, y, z)
              : pal.copperDark(x, y, z);
          g.set(x, y, z, col, 'brass');
        } else {
          // Pyrographed Steppe endless-knot burn pattern along the wide upper lip
          const theta = Math.atan2(dz, dx);
          const knotWave = Math.sin(theta * 24);
          const isBurnMark = y === 6 && dOut > 0.89 && dOut < 0.97 && knotWave > 0.15;
          const isFineBurn = !isLod1 && y === 5 && dOut > 0.92 && Math.cos(theta * 24) > 0.45;
          let col = y === 6 ? pal.birchLight(x, y, z) : pal.birchMid(x, y, z);
          if (isBurnMark || isFineBurn) col = pal.birchBurn(x, y, z);
          g.set(x, y, z, col);
        }
      }
    }
  }
}

/**
 * Sculpts the small glazed turquoise-and-cream bowl of clotted cream and
 * wildflower honey dip nestled in the center of the wooden platter.
 */
function buildCenterCreamHoneyBowl(g, pal) {
  // Lathed glazed steppe ceramic bowl (gy = 3..9)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 4.8],
      [4, 5.4],
      [6, 5.9],
      [8, 6.2],
      [9, 6.3],
    ],
    (x, y, z) => {
      if (y === 9) return pal.bowlCream(x, y, z);
      if (y === 6 || y === 7) return pal.bowlTurquoiseBright(x, y, z);
      return pal.bowlTurquoise(x, y, z);
    },
    'glaze'
  );

  // Thick velvety clotted cream (orom) filling (gy = 8..10)
  g.ellipsoid(CX, 8.9, CZ, 5.1, 1.3, 5.1, pal.clottedCream, 'glaze');
  g.ellipsoid(CX - 0.5, 9.7, CZ - 0.4, 3.8, 0.85, 3.8, pal.clottedCreamLight, 'glaze');

  // Glistening golden wildflower honey swirl pooled in the center of the cream (gy = 10)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 3.2) continue;
      const theta = Math.atan2(dz, dx);
      const spiral = Math.sin(r * 1.45 - theta * 1.5);
      if (r < 1.8 || spiral > 0.25) {
        const x = CX + dx;
        const z = CZ + dz;
        const col = r < 1.2 ? pal.honeyBright(x, 10, z) : pal.honeyAmber(x, 10, z);
        g.set(x, 10, z, col, 'glaze');
      }
    }
  }
}

/**
 * Sculpts heaped golden-brown puffy fried boortsog dough diamonds and
 * braided dough twists on the left half of the platter.
 */
function buildBoortsogPastryHeap(g, pal) {
  // Helper: puffy fried diamond boortsog pillow
  const stampDiamondBoortsog = (bx, by, bz, len, wid, ht, yaw) => {
    const cosA = Math.cos(yaw);
    const sinA = Math.sin(yaw);
    for (let u = -len; u <= len; u += 0.7) {
      for (let v = -wid; v <= wid; v += 0.7) {
        // Diamond L1 contour with gently rounded tips
        const d = Math.abs(u) / len + Math.abs(v) / wid;
        if (d > 1.05) continue;
        const puff = Math.sqrt(Math.max(0, 1.0 - Math.min(1, d * d)));
        const hMax = Math.max(0.6, ht * puff);
        for (let dy = -hMax * 0.55; dy <= hMax; dy += 0.75) {
          const wx = Math.round(bx + u * cosA - v * sinA);
          const wy = Math.round(by + dy);
          const wz = Math.round(bz + u * sinA + v * cosA);
          if (wy < 3 || wy >= GRID_H - 1) continue;
          let col = pal.boortsogGold(wx, wy, wz);
          if (dy > hMax * 0.55) col = pal.boortsogBright(wx, wy, wz);
          else if (d > 0.8) col = pal.boortsogToasted(wx, wy, wz);
          g.set(wx, wy, wz, col, 'plaster');
        }
      }
    }
  };

  // Base layer of 5 puffy golden-brown boortsog diamonds (gy = 4..8)
  stampDiamondBoortsog(CX - 16, 5.2, CZ - 8, 4.6, 3.0, 2.3, 0.35);
  stampDiamondBoortsog(CX - 19, 5.4, CZ + 2, 4.8, 3.1, 2.4, -0.42);
  stampDiamondBoortsog(CX - 13, 5.2, CZ + 9, 4.5, 3.0, 2.3, 0.78);
  stampDiamondBoortsog(CX - 11, 5.3, CZ - 11, 4.3, 2.8, 2.2, -0.25);
  stampDiamondBoortsog(CX - 14, 7.6, CZ - 1, 4.6, 3.1, 2.4, 0.18);

  // Upper layer of 4 braided / curled fried boortsog dough twists (gy = 8..13)
  const twists = [
    [
      [CX - 20, 8, CZ - 5],
      [CX - 17, 10, CZ - 3],
      [CX - 13, 11, CZ - 5],
      [CX - 10, 9, CZ - 3],
    ],
    [
      [CX - 19, 8, CZ + 6],
      [CX - 15, 11, CZ + 4],
      [CX - 12, 12, CZ + 6],
      [CX - 9, 10, CZ + 4],
    ],
    [
      [CX - 16, 10, CZ - 1],
      [CX - 14, 13, CZ + 1],
      [CX - 11, 13, CZ - 1],
      [CX - 9, 11, CZ + 1],
    ],
    [
      [CX - 22, 7, CZ + 1],
      [CX - 20, 9, CZ - 2],
      [CX - 17, 10, CZ + 1],
    ],
  ];

  for (let i = 0; i < twists.length; i += 1) {
    const colFn = i % 2 === 0 ? pal.boortsogGold : pal.boortsogToasted;
    strand(g, twists[i], colFn, 1.45, 'plaster');
    // Warm golden highlight along the upper ridge of each twist
    const mid = twists[i][1];
    g.ellipsoid(mid[0], mid[1] + 1.0, mid[2], 1.3, 0.7, 1.3, pal.boortsogBright, 'plaster');
  }
}

/**
 * Sculpts chalky ivory-cream sun-dried aaruul milk-curd blocks stamped with
 * traditional geometric press marks on the right half of the platter.
 */
function buildAaruulCurdBlocks(g, pal) {
  const stampAaruulBlock = (ax, ay, az, hx, hy, hz, yaw, stamped) => {
    const cosA = Math.cos(yaw);
    const sinA = Math.sin(yaw);
    for (let u = -hx; u <= hx; u += 0.7) {
      for (let v = -hz; v <= hz; v += 0.7) {
        // Gently chamfered hand-pressed curd slab corners
        if (Math.abs(u) > hx - 0.6 && Math.abs(v) > hz - 0.6) continue;
        for (let dy = 0; dy <= hy; dy += 0.8) {
          const wx = Math.round(ax + u * cosA - v * sinA);
          const wy = Math.round(ay + dy);
          const wz = Math.round(az + u * sinA + v * cosA);
          if (wy < 3 || wy >= GRID_H - 1) continue;

          const isTop = dy > hy - 0.85;
          const isEdge = Math.abs(u) > hx - 0.8 || Math.abs(v) > hz - 0.8;
          let col = pal.aaruulIvory(wx, wy, wz);

          if (isTop && stamped) {
            // Traditional geometric Steppe diamond/crosshatch press mark on top face
            const diagA = Math.abs(((u + v + 8) % 2.8) - 1.4);
            const diagB = Math.abs(((u - v + 8) % 2.8) - 1.4);
            if (diagA < 0.36 || diagB < 0.36) {
              col = pal.aaruulStamp(wx, wy, wz);
            } else {
              col = pal.aaruulBright(wx, wy, wz);
            }
          } else if (isEdge) {
            col = pal.aaruulToasted(wx, wy, wz);
          }
          g.set(wx, wy, wz, col, 'plaster');
        }
      }
    }
  };

  // Lower tier of 4 sun-dried aaruul curd blocks (gy = 3..7)
  stampAaruulBlock(CX + 13, 3, CZ - 9, 4.2, 3.4, 3.0, -0.22, true);
  stampAaruulBlock(CX + 18, 3, CZ - 2, 4.4, 3.5, 3.2, 0.38, true);
  stampAaruulBlock(CX + 16, 3, CZ + 8, 4.2, 3.4, 3.0, -0.52, true);
  stampAaruulBlock(CX + 9, 3, CZ + 11, 3.8, 3.2, 2.8, 0.25, false);

  // Upper stacked tier of 3 stamped aaruul blocks angled naturally (gy = 7..12)
  stampAaruulBlock(CX + 14, 7, CZ - 4, 4.0, 3.2, 2.9, 0.16, true);
  stampAaruulBlock(CX + 14, 7, CZ + 5, 3.9, 3.2, 2.8, -0.34, true);
  stampAaruulBlock(CX + 16, 10, CZ + 1, 3.5, 2.8, 2.6, 0.62, true);
}

/**
 * Scatters plump golden raisins around the center dip bowl and pastries
 * (simplified micro raisin flecks in LOD1 so LOD1 vertices < LOD0).
 */
function buildGoldenRaisins(g, pal, isLod1) {
  const raisins = [
    [CX - 7, 4, CZ - 7],
    [CX - 6, 4, CZ + 7],
    [CX + 7, 4, CZ - 6],
    [CX + 8, 4, CZ + 5],
    [CX + 1, 4, CZ + 12],
    [CX - 2, 4, CZ - 12],
    [CX + 11, 4, CZ - 13],
    [CX - 9, 4, CZ + 13],
  ];

  for (let i = 0; i < raisins.length; i += 1) {
    const [rx, ry, rz] = raisins[i];
    if (isLod1 && i >= 4) continue;
    g.ellipsoid(rx, ry, rz, 1.05, 0.85, 1.05, i % 2 === 0 ? pal.raisinGold : pal.raisinAmber, 'plaster');
  }

  // Tiny scattered raisin flecks atop the boortsog & curd crevices (LOD0 only)
  if (!isLod1) {
    const flecks = [
      [CX - 12, 12, CZ + 2],
      [CX - 15, 11, CZ - 4],
      [CX + 12, 11, CZ - 3],
      [CX + 15, 11, CZ + 6],
      [CX + 2, 10, CZ - 2],
      [CX - 2, 10, CZ + 2],
    ];
    for (const [fx, fy, fz] of flecks) {
      g.set(fx, fy, fz, pal.raisinDark(fx, fy, fz), 'plaster');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const pal = {
    birchLight: paint('timber', 0xcfa062),
    birchMid: paint('timber', 0xb07c40),
    birchDark: paint('timber', 0x875a29),
    birchBurn: paint('ashlar', 0x3d2310),

    copperMid: paint('metal', 0xc46b38),
    copperBright: paint('metal', 0xe6955c),
    copperDark: paint('metal', 0x8f451d),

    bowlTurquoise: paint('glaze', 0x2d787a),
    bowlTurquoiseBright: paint('glaze', 0x4ba3a6),
    bowlCream: paint('glaze', 0xf2e8d5),

    clottedCream: paint('glaze', 0xf7ecd0),
    clottedCreamLight: paint('glaze', 0xfff9e8),
    honeyAmber: paint('glaze', 0xd98414),
    honeyBright: paint('glaze', 0xf5ba36),

    boortsogGold: paint('plaster', 0xd68c2e),
    boortsogBright: paint('plaster', 0xf0b548),
    boortsogToasted: paint('plaster', 0xa65b16),

    aaruulIvory: paint('plaster', 0xf2ebdb),
    aaruulBright: paint('silk', 0xfcf8ee),
    aaruulToasted: paint('plaster', 0xd6c7a7),
    aaruulStamp: paint('ashlar', 0xb5a484),

    raisinGold: paint('plaster', 0xc98624),
    raisinAmber: paint('plaster', 0x9c5e14),
    raisinDark: paint('ashlar', 0x6e3d0c),
  };

  // 1. Flat grounded carved oval Steppe birchwood platter with copper end bands (gy = 0)
  buildCarvedSteppePlatter(g, pal, isLod1);

  // 2. Central turquoise-glazed bowl of clotted cream & wildflower honey dip
  buildCenterCreamHoneyBowl(g, pal);

  // 3. Heaped golden-brown puffy fried boortsog diamonds & braided twists (left half)
  buildBoortsogPastryHeap(g, pal);

  // 4. Chalky ivory-cream sun-dried aaruul milk-curd blocks with press marks (right half)
  buildAaruulCurdBlocks(g, pal);

  // 5. Scattered golden raisins
  buildGoldenRaisins(g, pal, isLod1);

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
