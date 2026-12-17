/**
 * @file src/content/packs/culinary_tableware/cul_p2_roast_cockatrice_herbed_leg.js
 * Pack: pack_c2_culinary_tableware_feasts
 * Rustic tavern feast platter: hand-thrown glazed stoneware oval platter with cobalt-blue
 * rim band, amber pan gravy pool, giant golden-mahogany roasted cockatrice drumstick with
 * crispy blistered skin, scored herb-butter pockets, butcher-twine trussing, exposed
 * double-lobed knuckle bone, roasted garlic bulbs, charred rosemary branches, and blistered
 * cherry tomatoes.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_dish_platter_roast_cockatrice_herbed_leg';

export const spec = Object.freeze({
  id: entryId,
  name: '香草烤鸡蛇兽腿盘',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.102 }),
  serving: Object.freeze({ portions: 2, style: 'shared_platter' }),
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
        sizeM: Object.freeze([0.42, 0.16, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.16, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 70;
const GRID_H = 28;
const GRID_D = 50;
const CX = 35;
const CZ = 25;

/**
 * Deterministic low-frequency hash in [0, 1) for organic surface variation.
 */
function hash01(x, y, z) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(y) * 668265263) ^ (Math.round(z) * 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Sweeps a smooth organic volume along control points `[x, y, z, rx, ry, rz]`.
 */
function sweepOrganic(g, samples, colorFn, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.65));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = a[4] + (b[4] - a[4]) * t;
      const rz = a[5] + (b[5] - a[5]) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, colorFn, matKey);
    }
  }
}

/**
 * Sculpts a rustic hand-thrown glazed stoneware oval platter grounded flat at gy = 0,
 * featuring an unglazed clay foot ring, speckled cream-oatmeal glaze, hand-painted
 * cobalt-blue rim band, and subtle pinched side lugs.
 */
function buildStonewarePlatter(g, stoneware, stonewareBase, cobaltMain, cobaltDeep, cobaltLight, isLod1) {
  // Flat grounded stoneware foot ring at gy = 0
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const outR = (dx * dx) / (22.2 * 22.2) + (dz * dz) / (14.8 * 14.8);
      const inR = (dx * dx) / (18.0 * 18.0) + (dz * dz) / (11.2 * 11.2);
      if (outR <= 1 && inR >= 1) {
        g.set(CX + dx, 0, CZ + dz, stonewareBase, 1);
      }
    }
  }

  // Solid lower belly & platter floor (gy = 1..2)
  g.ellipsoid(CX, 1, CZ, 24.4, 0.55, 16.4, stonewareBase, 'glazed_ceramic');
  g.ellipsoid(CX, 2, CZ, 27.2, 0.55, 18.6, stoneware, 'glazed_ceramic');

  // Curved rising stoneware walls and rustic wide rim (gy = 3..5)
  const wallTiers = [
    { y: 3, rx: 29.2, rz: 20.1, irx: 23.6, irz: 15.2 },
    { y: 4, rx: 31.0, rz: 21.5, irx: 24.8, irz: 16.2 },
    { y: 5, rx: 32.4, rz: 22.8, irx: 25.8, irz: 17.0 },
  ];

  for (const tier of wallTiers) {
    const xSpan = Math.ceil(tier.rx) + 1;
    const zSpan = Math.ceil(tier.rz) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const outR = (dx * dx) / (tier.rx * tier.rx) + (dz * dz) / (tier.rz * tier.rz);
        if (outR > 1) continue;
        const inR = (dx * dx) / (tier.irx * tier.irx) + (dz * dz) / (tier.irz * tier.irz);
        if (inR >= 1) {
          const x = CX + dx;
          const z = CZ + dz;
          const isOuterCobalt = tier.y === 5 && outR >= 0.78;
          const isInnerCobaltLine = tier.y === 5 && inR >= 1.0 && inR <= 1.11;
          const isMidBand = tier.y === 4 && outR >= 0.91;
          if (isOuterCobalt) {
            const brushShade = outR > 0.93 ? cobaltDeep : (hash01(x, tier.y, z) > 0.65 ? cobaltLight : cobaltMain);
            g.set(x, tier.y, z, brushShade, 'glazed_ceramic');
          } else if (isInnerCobaltLine || isMidBand) {
            g.set(x, tier.y, z, cobaltMain, 'glazed_ceramic');
          } else {
            const speckle = !isLod1 && hash01(x, tier.y, z) > 0.88 ? 0xa38f74 : stoneware;
            g.set(x, tier.y, z, speckle, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Slightly raised rustic cobalt lip at gy = 6 with hand-thrown rim undulation
  for (let i = 0; i < 180; i += 1) {
    const a = (i / 180) * Math.PI * 2;
    const x = Math.round(CX + Math.cos(a) * 32.0);
    const z = Math.round(CZ + Math.sin(a) * 22.4);
    const col = i % 5 === 0 ? cobaltLight : (i % 2 === 0 ? cobaltMain : cobaltDeep);
    g.set(x, 6, z, col, 'glazed_ceramic');
  }

  // Rustic pinched stoneware ear lugs at -X and +X platter ends
  for (const side of [-1, 1]) {
    const lx = CX + side * 32.2;
    g.ellipsoid(lx, 5, CZ, 2.0, 0.8, 5.2, stoneware, 'glazed_ceramic');
    g.ellipsoid(lx + side * 0.6, 6, CZ, 1.4, 0.6, 4.4, cobaltMain, 'glazed_ceramic');
    if (!isLod1) {
      g.set(Math.round(lx + side * 1.1), 6, CZ - 2, cobaltLight, 'glazed_ceramic');
      g.set(Math.round(lx + side * 1.1), 6, CZ + 2, cobaltLight, 'glazed_ceramic');
    }
  }
}

/**
 * Fills the platter's central oval well with glossy amber pan gravy and savory drippings.
 */
function buildAmberPanGravy(g, gravyMid, gravyDeep, gravyAmber, isLod1) {
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const r2 = (dx * dx) / (24.4 * 24.4) + (dz * dz) / (15.8 * 15.8);
      if (r2 > 1) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const nearEdge = r2 > 0.74;
      const col = nearEdge ? gravyAmber : (r2 < 0.35 ? gravyDeep : gravyMid);
      g.set(x, 3, z, gravyDeep, 'glazed_ceramic');
      g.set(x, 4, z, col, 'glazed_ceramic');
    }
  }

  // Glossy golden butter-fat sheen beads & pan-fond flecks on gravy surface (LOD0 only)
  if (!isLod1) {
    const droplets = [
      [15, 20], [18, 31], [23, 14], [28, 36], [35, 13],
      [42, 37], [48, 34], [53, 21], [51, 29], [25, 38],
      [39, 14], [45, 13], [19, 17], [32, 38], [55, 25],
    ];
    for (let i = 0; i < droplets.length; i += 1) {
      const [x, z] = droplets[i];
      g.set(x, 4, z, i % 2 === 0 ? 0xc27b2b : 0xa6601e, 'glazed_ceramic');
      if (i % 3 === 0) {
        g.set(x + 1, 4, z, 0x4b220b, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the giant golden-mahogany roasted cockatrice drumstick with crispy blistered skin,
 * scored herb-butter pockets, butcher-twine trussing, and exposed double-lobed knuckle bone.
 */
function buildRoastCockatriceLeg(g, isLod1) {
  const skinColor = (x, y, z) => {
    const n = hash01(x * 0.8, y * 0.8, z * 0.8);
    // Darker mahogany sear along top ridge & underside crevices, warm honey-amber on sides
    if (y >= 16) {
      if (n > 0.78) return 0xd47a2e; // crispy golden blister highlight
      if (n > 0.45) return 0x8c3a14; // golden-mahogany roast
      return 0x5c220a; // caramelized sear
    }
    if (y <= 7) {
      return n > 0.5 ? 0x6b280d : 0x4f1c08; // pan-seared underside
    }
    if (n > 0.84) return 0xc76c24; // blistered amber skin
    if (n > 0.42) return 0x9e4518; // rich roast golden-brown
    return 0x763010; // deep mahogany grain
  };

  // Main giant muscular cockatrice drumstick body swept diagonally across the platter
  sweepOrganic(
    g,
    [
      [15.0, 9.2, 22.8, 4.6, 4.2, 4.8],
      [19.5, 10.6, 23.2, 6.8, 5.8, 6.8],
      [25.5, 11.4, 24.0, 7.6, 6.4, 7.4],
      [31.5, 11.4, 24.8, 6.8, 5.8, 6.4],
      [36.8, 11.8, 25.4, 4.8, 4.3, 4.6],
      [41.2, 12.6, 26.0, 3.2, 3.0, 3.2],
      [44.5, 13.6, 26.4, 2.3, 2.2, 2.3],
    ],
    skinColor,
    1
  );

  // Secondary muscular thigh lobe on back-left for an authentic asymmetrical haunch silhouette
  g.ellipsoid(23.5, 10.2, 19.6, 5.6, 4.4, 3.8, skinColor, 1);
  // Plump lower drumstick belly resting in the amber pan gravy
  g.ellipsoid(27.0, 8.2, 27.6, 6.4, 3.8, 4.2, skinColor, 1);

  // Crispy blistered skin ridges & subtle cockatrice-scale crackle on upper dome (LOD0 detail)
  if (!isLod1) {
    const blisters = [
      [19, 15.8, 23, 1.5, 0.8, 1.3],
      [23, 17.2, 21, 1.7, 0.8, 1.4],
      [28, 17.4, 26, 1.6, 0.8, 1.3],
      [33, 16.5, 23, 1.5, 0.7, 1.3],
      [22, 14.5, 28, 1.4, 0.7, 1.2],
      [30, 14.8, 29, 1.4, 0.7, 1.2],
    ];
    for (let i = 0; i < blisters.length; i += 1) {
      const [bx, by, bz, rx, ry, rz] = blisters[i];
      g.ellipsoid(bx, by, bz, rx, ry, rz, i % 2 === 0 ? 0xd98032 : 0xb85c1e, 1);
    }
  }

  // Scored herb-butter pockets slashed diagonally across the plump top of the roast
  const scorePockets = [
    [
      [20.0, 15.6, 20.4],
      [21.6, 16.8, 22.8],
      [23.2, 16.6, 25.4],
      [24.4, 15.0, 27.6],
    ],
    [
      [25.2, 16.2, 20.6],
      [27.0, 17.6, 23.2],
      [28.6, 17.3, 25.8],
      [29.8, 15.6, 28.0],
    ],
    [
      [30.6, 15.8, 21.4],
      [32.2, 16.8, 23.8],
      [33.6, 16.2, 26.2],
      [34.6, 14.6, 28.0],
    ],
  ];

  for (let p = 0; p < scorePockets.length; p += 1) {
    const pts = scorePockets[p];
    // Dark seared score edge
    strand(g, pts.map(([x, y, z]) => [x - 0.8, y + 0.2, z]), 0x3f1708, 0.65, 1);
    strand(g, pts.map(([x, y, z]) => [x + 0.8, y + 0.2, z]), 0x4c1d0a, 0.65, 1);
    // Melted golden herb-butter core tucked inside the slash
    strand(g, pts.map(([x, y, z]) => [x, y + 0.5, z]), 0xedd374, 0.6, 1);

    // Finely chopped emerald parsley/thyme flecks in the butter pockets (LOD0 only)
    if (!isLod1) {
      for (let k = 0; k < pts.length; k += 1) {
        const [x, y, z] = pts[k];
        g.set(Math.round(x), Math.round(y + 1.1), Math.round(z), k % 2 === 0 ? 0x3b7d29 : 0x5ea63d, 1);
      }
    }
  }

  // Pulled-back roasted skin & seared meat collar at the shank-to-bone junction
  g.ellipsoid(44.2, 13.5, 26.4, 1.8, 2.5, 2.6, 0x61240d, 1);
  g.ellipsoid(45.2, 13.8, 26.5, 1.3, 2.1, 2.2, 0x7d3618, 1);

  // Butcher-twine trussing wrapped tightly around the shank and upper roast body
  const twineLight = 0xe0cda6;
  const twineShade = 0xbfa77d;
  const buildTwineRing = (cx, cy, cz, ry, rz, samples) => {
    for (let i = 0; i < samples; i += 1) {
      const a = (i / samples) * Math.PI * 2;
      const py = cy + Math.sin(a) * ry;
      const pz = cz + Math.cos(a) * rz;
      const px = cx + Math.sin(a * 2) * 0.35;
      g.set(Math.round(px), Math.round(py), Math.round(pz), i % 2 === 0 ? twineLight : twineShade, 1);
    }
  };

  // Primary shank trussing collar (kept in both LOD0 and LOD1)
  buildTwineRing(41.8, 12.8, 26.0, 3.1, 3.2, 22);
  buildTwineRing(43.2, 13.2, 26.2, 2.7, 2.8, 20);

  // Additional butcher-twine body trussing loops & knotted bow tail (LOD0 only)
  if (!isLod1) {
    buildTwineRing(36.6, 11.8, 25.4, 4.6, 4.8, 30);
    buildTwineRing(31.2, 11.4, 24.8, 6.0, 6.5, 36);
    // Longitudinal twine tie connecting the loops along the top
    strand(
      g,
      [
        [31.2, 17.4, 24.8],
        [36.6, 16.4, 25.4],
        [41.8, 15.9, 26.0],
        [43.2, 15.9, 26.2],
      ],
      twineLight,
      0,
      1
    );
    // Small butcher-knot bow tails draping off the shank collar
    strand(
      g,
      [
        [42.2, 15.8, 26.6],
        [43.2, 15.2, 28.4],
        [43.8, 13.6, 29.5],
      ],
      twineShade,
      0,
      1
    );
    strand(
      g,
      [
        [42.0, 15.8, 25.4],
        [42.8, 15.0, 23.6],
        [43.6, 13.4, 22.8],
      ],
      twineLight,
      0,
      1
    );
  }

  // Exposed roasted cockatrice knuckle bone extending out to the right-front
  const boneColor = (x, y, z) => {
    const n = hash01(x, y, z);
    if (x >= 53.5) return n > 0.45 ? 0xd9c7a6 : 0xa8875e; // toasted cartilage & marrow tint
    return n > 0.5 ? 0xf2e7cf : 0xe2d4b5; // warm ivory bone shaft
  };

  sweepOrganic(
    g,
    [
      [45.4, 14.0, 26.5, 1.5, 1.5, 1.5],
      [48.5, 15.2, 26.9, 1.35, 1.35, 1.35],
      [51.8, 16.5, 27.3, 1.55, 1.55, 1.55],
      [54.2, 17.4, 27.6, 1.9, 1.8, 1.9],
    ],
    boneColor,
    1
  );

  // Distinct double-lobed condyle knuckle joint at bone tip
  g.ellipsoid(55.4, 18.6, 26.4, 1.8, 1.65, 1.6, boneColor, 1);
  g.ellipsoid(55.4, 17.2, 29.0, 1.8, 1.65, 1.6, boneColor, 1);
  // Deep knuckle groove & roasted joint end
  g.ellipsoid(56.2, 17.8, 27.7, 0.9, 1.0, 0.9, 0x9c7b56, 1);
}

/**
 * Sculpts two roasted garlic bulbs (one halved showing caramelized cloves, one whole)
 * resting in the pan gravy.
 */
function buildRoastedGarlicBulbs(g, isLod1) {
  const skinLight = 0xefe5d0;
  const skinToast = 0xd6c19e;
  const cloveAmber = 0xc98834;
  const cloveChar = 0x874e18;

  // Bulb 1: Horizontally halved roasted garlic at front-left (showing golden cloves)
  const gx1 = 19;
  const gz1 = 34;
  lathe(
    g,
    gx1,
    gz1,
    [
      [5, 2.2],
      [6, 3.1],
      [7, 3.4],
      [8, 3.0],
    ],
    (x, y, z) => ((x + z) % 2 === 0 ? skinLight : skinToast),
    1
  );
  // Exposed caramelized garlic cloves arranged radially on the cut top face
  const cloveCount = 6;
  for (let i = 0; i < cloveCount; i += 1) {
    const a = (i / cloveCount) * Math.PI * 2;
    const cx = gx1 + Math.cos(a) * 1.55;
    const cz = gz1 + Math.sin(a) * 1.55;
    g.ellipsoid(cx, 8.6, cz, 0.95, 0.75, 0.95, i % 2 === 0 ? cloveAmber : cloveChar, 1);
    if (!isLod1) {
      g.set(Math.round(cx), 9, Math.round(cz), 0xe6ad52, 1);
    }
  }
  g.set(gx1, 9, gz1, 0x6b3a12, 1);

  // Bulb 2: Whole roasted garlic bulb with papery stem tuft at back-right
  const gx2 = 46;
  const gz2 = 15;
  lathe(
    g,
    gx2,
    gz2,
    [
      [5, 2.0],
      [6, 2.9],
      [7, 3.1],
      [8, 2.5],
      [9, 1.5],
      [10, 0.8],
      [11, 0.6],
    ],
    (x, y, z) => (y >= 10 ? 0x7a5632 : ((x + y) % 2 === 0 ? skinLight : skinToast)),
    1
  );
  if (!isLod1) {
    // Subtle papery clove ribs on whole bulb
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      g.set(Math.round(gx2 + Math.cos(a) * 2.8), 7, Math.round(gz2 + Math.sin(a) * 2.8), 0xba9f78, 1);
    }
  }
}

/**
 * Sculpts blistered cherry tomatoes on charred green vines nestled around the roast.
 */
function buildBlisteredCherryTomatoes(g, isLod1) {
  const tomatoMain = paint('glaze', 0xc92a1e);
  const tomatoDeep = paint('glaze', 0x8f1a12);

  // Two clusters of roasted cherry tomatoes
  const clusters = [
    {
      vine: [
        [34, 6.2, 36.5],
        [38, 6.6, 35.8],
        [42, 6.4, 34.2],
        [45, 6.2, 35.4],
      ],
      tomatoes: [
        [35.2, 6.4, 36.2, 2.0],
        [39.8, 6.6, 36.4, 2.1],
        [44.2, 6.4, 34.4, 1.9],
      ],
    },
    {
      vine: [
        [27, 6.2, 14.2],
        [31, 6.5, 13.6],
        [35, 6.2, 14.4],
      ],
      tomatoes: [
        [28.5, 6.4, 14.0, 2.0],
        [33.4, 6.4, 14.2, 1.9],
      ],
    },
  ];

  for (const cluster of clusters) {
    // Charred olive-green tomato vine
    strand(g, cluster.vine, 0x385722, 0, 1);

    for (let i = 0; i < cluster.tomatoes.length; i += 1) {
      const [tx, ty, tz, r] = cluster.tomatoes[i];
      g.ellipsoid(tx, ty, tz, r, r * 0.9, r, i % 2 === 0 ? tomatoMain : tomatoDeep, 'glazed_ceramic');
      // Green calyx star on top of each tomato
      g.set(Math.round(tx), Math.round(ty + r * 0.95), Math.round(tz), 0x3b6924, 1);

      // Blistered char spots & glossy burst-skin highlights (LOD0 only)
      if (!isLod1) {
        g.set(Math.round(tx + 1), Math.round(ty + 1), Math.round(tz), 0x33120c, 'glazed_ceramic');
        g.set(Math.round(tx - 1), Math.round(ty + 1), Math.round(tz - 1), 0xf06d4a, 'glazed_ceramic');
        g.set(Math.round(tx + 1), Math.round(ty + r * 0.9), Math.round(tz), 0x2c521c, 1);
      }
    }
  }
}

/**
 * Sculpts charred rosemary branches curving around the drumstick and platter rim.
 */
function buildCharredRosemary(g, isLod1) {
  const branches = [
    [
      [15, 5.5, 16.5],
      [19, 6.2, 14.5],
      [24, 6.5, 13.6],
    ],
    [
      [37, 6.0, 13.5],
      [41, 6.8, 13.8],
      [44, 7.2, 15.5],
    ],
    [
      [23, 5.8, 36.8],
      [28, 6.5, 37.6],
      [33, 6.2, 37.0],
    ],
    [
      [46, 6.2, 32.8],
      [50, 7.0, 30.8],
      [53, 6.8, 28.0],
    ],
    // Rosemary sprig tucked directly onto the roast shoulder
    [
      [18, 13.2, 26.8],
      [22, 14.8, 28.2],
      [26, 15.2, 28.8],
    ],
  ];

  for (let bIdx = 0; bIdx < branches.length; bIdx += 1) {
    const pts = branches[bIdx];
    // Woody charred rosemary stem
    strand(g, pts, 0x453220, 0, 1);

    // Dense sage-green & charred rosemary needle tufts (omitted in LOD1 for clean vertex drop)
    if (!isLod1) {
      for (let i = 0; i < pts.length - 1; i += 1) {
        const a = pts[i];
        const b = pts[i + 1];
        const segLen = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
        for (let k = 0; k <= segLen; k += 1) {
          const t = k / segLen;
          const sx = Math.round(a[0] + (b[0] - a[0]) * t);
          const sy = Math.round(a[1] + (b[1] - a[1]) * t);
          const sz = Math.round(a[2] + (b[2] - a[2]) * t);
          const colA = (k + bIdx) % 3 === 0 ? 0x26381c : 0x3b692b;
          const colB = (k + bIdx) % 2 === 0 ? 0x528239 : 0x2e5222;
          g.set(sx + ((k % 2) * 2 - 1), sy + 1, sz, colA, 1);
          g.set(sx, sy + 1, sz + (((k + 1) % 2) * 2 - 1), colB, 1);
          if (k === segLen) {
            // Singed dark-charred rosemary tip
            g.set(sx, sy + 1, sz, 0x241c15, 1);
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const stoneware = paint('glaze', 0xdfd3be);
  const stonewareBase = paint('plaster', 0xbda98c);
  const cobaltMain = paint('glaze', 0x274c8f);
  const cobaltDeep = paint('glaze', 0x1a3568);
  const cobaltLight = paint('glaze', 0x416ab3);
  const gravyMid = paint('glaze', 0x7d3f14);
  const gravyDeep = paint('glaze', 0x59290b);
  const gravyAmber = paint('glaze', 0x9e561c);

  buildStonewarePlatter(g, stoneware, stonewareBase, cobaltMain, cobaltDeep, cobaltLight, isLod1);
  buildAmberPanGravy(g, gravyMid, gravyDeep, gravyAmber, isLod1);
  buildRoastCockatriceLeg(g, isLod1);
  buildRoastedGarlicBulbs(g, isLod1);
  buildBlisteredCherryTomatoes(g, isLod1);
  buildCharredRosemary(g, isLod1);

  const handle = finish(id, g, ctx);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
