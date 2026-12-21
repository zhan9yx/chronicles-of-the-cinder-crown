/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_mushroom_cheese_fondue_pot.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Alpine mushroom cheese fondue pot: wrought-iron rechaud tripod stand grounded flat at
 * gy = 0 with a polished brass burner cup underneath (zero baked flame or steam voxels),
 * glazed red-clay Swiss caquelon pot with stubby ceramic handle, rich glossy golden-cream
 * melted cheese surface swirled with sauteed brown porcini mushroom slices and diced green
 * chives, and two angled wooden-handled dipping forks resting on the rim spearing toasted
 * bread cubes dipped in cheese.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_mushroom_cheese_fondue_pot';

export const spec = Object.freeze({
  id: entryId,
  name: '菌菇芝士火锅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.144 }),
  serving: Object.freeze({ portions: 4, style: 'shared_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.222, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.222, 0.24]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 54;
const GRID_H = 38;
const GRID_D = 50;
const CX = 24;
const CZ = 25;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded wrought-iron fondue rechaud tripod warmer base
 * (gy = 0..14, bufMinY = 0) with a brass burner cup nestled underneath.
 */
function buildRechaudStandAndBurner(g, pal) {
  // 1. Flat grounded wrought-iron lower saucer base & outer foot ring (gy = 0..1)
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 13.8],
      [1, 14.2],
    ],
    pal.ironDark,
    'hammered_iron'
  );

  // Raised wrought-iron lip on the lower burner tray (gy = 2)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 13.0 && r <= 14.5) {
        g.set(CX + dx, 2, CZ + dz, pal.ironHighlight(CX + dx, 2, CZ + dz), 'hammered_iron');
      }
    }
  }

  // 2. Polished brass burner cup resting on the center iron saucer (gy = 2..6, no fire!)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 5.2],
      [3, 5.6],
      [4, 5.7],
      [5, 5.4],
      [6, 4.6],
    ],
    pal.brassMid,
    'hammered_iron'
  );
  // Darkened burner wick well ring at gy = 6 (unlit metal mesh recess, zero flame voxels)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 2.4) {
        g.set(CX + dx, 6, CZ + dz, pal.ironDark(CX + dx, 6, CZ + dz), 'hammered_iron');
      } else if (r <= 4.3) {
        g.set(CX + dx, 6, CZ + dz, pal.brassBright(CX + dx, 6, CZ + dz), 'hammered_iron');
      }
    }
  }
  // Brass damper regulator handle extending slightly from burner cup
  strand(
    g,
    [
      [CX + 5, 5, CZ],
      [CX + 9, 5, CZ],
      [CX + 10, 6, CZ],
    ],
    pal.brassBright,
    0.55,
    'hammered_iron'
  );

  // 3. Three wrought-iron tripod legs with grounded feet and graceful scroll arches
  const legAngles = [0.55, 0.55 + (Math.PI * 2) / 3, 0.55 + (Math.PI * 4) / 3];
  for (const ang of legAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    // Flat grounded iron foot pad at gy = 0..1
    g.ellipsoid(CX + ca * 16.5, 0.6, CZ + sa * 16.5, 2.0, 0.9, 2.0, pal.ironDark, 'hammered_iron');

    // Main curved wrought-iron tripod leg rising from base foot up to support ring
    strand(
      g,
      [
        [CX + ca * 16.5, 1, CZ + sa * 16.5],
        [CX + ca * 17.2, 5, CZ + sa * 17.2],
        [CX + ca * 16.2, 9, CZ + sa * 16.2],
        [CX + ca * 14.6, 13, CZ + sa * 14.6],
      ],
      pal.ironBody,
      0.85,
      'hammered_iron'
    );

    // Lower radial strut tying each foot into the central burner saucer
    strand(
      g,
      [
        [CX + ca * 13.5, 1, CZ + sa * 13.5],
        [CX + ca * 16.5, 1, CZ + sa * 16.5],
      ],
      pal.ironDark,
      0.75,
      'hammered_iron'
    );

    // Decorative wrought-iron side scroll brace at mid-height
    strand(
      g,
      [
        [CX + ca * 13.8, 3, CZ + sa * 13.8],
        [CX + ca * 15.8, 6, CZ + sa * 15.8],
        [CX + ca * 13.4, 10, CZ + sa * 13.4],
        [CX + ca * 14.4, 13, CZ + sa * 14.4],
      ],
      pal.ironHighlight,
      0,
      'hammered_iron'
    );
  }

  // 4. Upper wrought-iron pot-cradle ring at gy = 13..14
  for (let y = 13; y <= 14; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 13.4 && r <= 15.3) {
          const x = CX + dx;
          const z = CZ + dz;
          const col = y === 14 ? pal.ironHighlight(x, y, z) : pal.ironBody(x, y, z);
          g.set(x, y, z, col, 'hammered_iron');
        }
      }
    }
  }
}

/**
 * Builds the glazed red-clay Swiss caquelon fondue pot seated snugly on the
 * wrought-iron rechaud ring (gy = 13..27) with a stubby ceramic handle.
 */
function buildSwissCaquelonPot(g, pal) {
  // Unglazed terracotta heat-diffuser bottom resting on the iron ring (gy = 13..14)
  lathe(
    g,
    CX,
    CZ,
    [
      [13, 13.2],
      [14, 14.8],
    ],
    pal.clayBottom
  );

  // Curved glazed red-clay Swiss caquelon walls (gy = 15..27)
  for (let y = 15; y <= 27; y += 1) {
    const t = (y - 15) / 12;
    // Rounded belly swelling to max radius at mid-height, then gently curving to rim
    const rOut = 15.4 + 2.4 * Math.sin(t * Math.PI * 0.85) + (y >= 26 ? 0.55 : 0);
    const rIn = y <= 16 ? 0 : rOut - 1.75;

    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isInner = r < rIn + 0.85 && y >= 17;
        const isRim = y >= 26;
        const isAlpineBand = (y === 21 || y === 22) && !isInner;

        let col;
        if (isInner) {
          col = pal.caquelonCream(x, y, z);
        } else if (isRim) {
          col = r > rOut - 0.8 ? pal.caquelonRedBright(x, y, z) : pal.caquelonCream(x, y, z);
        } else if (isAlpineBand) {
          const theta = Math.atan2(dz, dx);
          const dash = Math.cos(16 * theta) > 0.15;
          col = dash ? pal.caquelonCream(x, y, z) : pal.caquelonRedDark(x, y, z);
        } else if (y <= 17) {
          col = pal.caquelonRedDark(x, y, z);
        } else {
          col = pal.caquelonRed(x, y, z);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Stubby glazed red-clay caquelon handle extending horizontally-upward along +X
  for (let i = 0; i <= 11; i += 1) {
    const t = i / 11;
    const hx = CX + 17.0 + t * 10.5;
    const hy = 21.8 + t * 3.0;
    const hrZ = 2.6 - t * 0.35 + (i >= 9 ? 0.35 : 0);
    const hrY = 2.1 - t * 0.25;
    const colFn = i >= 10 ? pal.caquelonRedBright : pal.caquelonRed;
    g.ellipsoid(hx, hy, CZ, 1.3, hrY, hrZ, colFn, 'glazed_ceramic');
  }
  // Subtle hollow thumb indentation on top of the stubby ceramic handle
  g.ellipsoid(CX + 23.5, 25.2, CZ, 2.2, 0.65, 1.15, pal.caquelonRedDark, 'glazed_ceramic');
}

/**
 * Fills the caquelon with rich glossy golden-cream melted Gruyere cheese,
 * swirled with sauteed brown porcini mushroom slices and diced green chives.
 */
function buildCheeseAndPorciniSurface(g, pal, isLod1) {
  // 1. Thick glossy melted cheese pool (gy = 17..24)
  for (let y = 17; y <= 24; y += 1) {
    const rMax = y <= 19 ? 15.2 : 15.6;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (y < 24) {
          g.set(x, y, z, pal.cheeseGold(x, y, z), 'glazed_ceramic');
        } else {
          // Spiral melted cheese swirl pattern across the top surface (gy = 24)
          const theta = Math.atan2(dz, dx);
          const swirl = Math.sin(r * 0.72 + theta * 2.0);
          let col = pal.cheeseCream(x, y, z);
          if (swirl > 0.45) {
            col = pal.cheeseHighlight(x, y, z);
          } else if (swirl < -0.45) {
            col = pal.cheeseAmber(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Thickened bubbling cheese meniscus clinging along inner pot rim at gy = 25
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 14.3 && r <= 15.5) {
        const theta = Math.atan2(dz, dx);
        if (Math.sin(theta * 5 + 0.4) > -0.25) {
          g.set(CX + dx, 25, CZ + dz, pal.cheeseAmber(CX + dx, 25, CZ + dz), 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Sauteed brown porcini mushroom slices half-submerged in the cheese (gy = 24..26)
  const mushrooms = [
    { x: CX - 7, z: CZ - 5, yaw: 0.4, scale: 1.05 },
    { x: CX + 6, z: CZ - 6, yaw: -0.9, scale: 1.0 },
    { x: CX - 9, z: CZ + 4, yaw: 1.8, scale: 0.95 },
    { x: CX + 7, z: CZ + 6, yaw: -2.2, scale: 1.05 },
    { x: CX + 0, z: CZ - 9, yaw: 0.15, scale: 0.9 },
    { x: CX - 2, z: CZ + 9, yaw: 2.6, scale: 0.95 },
  ];

  for (const m of mushrooms) {
    const cosA = Math.cos(m.yaw);
    const sinA = Math.sin(m.yaw);
    const s = m.scale;

    // Porcini mushroom cross-section: domed rich brown cap + thick sauteed tan stem
    for (let u = -3.2 * s; u <= 3.2 * s; u += 0.7) {
      for (let v = -2.2 * s; v <= 2.6 * s; v += 0.7) {
        const inCap = v >= -0.3 * s && Math.hypot(u / (3.1 * s), (v - 0.1 * s) / (2.3 * s)) <= 1.0;
        const inStem = v < 0.2 * s && Math.abs(u) <= 1.35 * s && v >= -2.1 * s;
        if (!inCap && !inStem) continue;

        const wx = Math.round(m.x + u * cosA - v * sinA);
        const wz = Math.round(m.z + u * sinA + v * cosA);
        const isCapRim = inCap && v > 1.25 * s;
        const isEdgeChar = inCap && v > 1.75 * s;

        let col = pal.porciniFlesh(wx, 25, wz);
        if (isEdgeChar) col = pal.porciniChar(wx, 25, wz);
        else if (isCapRim) col = pal.porciniCap(wx, 25, wz);
        else if (inStem) col = pal.porciniStem(wx, 25, wz);

        g.set(wx, 25, wz, col);
        if (Math.hypot(u, v - 0.3) < 1.5 * s) {
          g.set(wx, 26, wz, isCapRim ? pal.porciniCap(wx, 26, wz) : pal.porciniFlesh(wx, 26, wz));
        }
      }
    }
  }

  // 3. Diced green chives & cracked pepper flecks scattered on the cheese (LOD0 only)
  if (!isLod1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (Math.hypot(dx, dz) > 13.4) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (g.isSolid(x, 25, z)) continue;
        const h = hash2D(x, z, 79);
        if (h > 0.915) {
          const cCol = h > 0.955 ? pal.chiveBright(x, 25, z) : pal.chiveDark(x, 25, z);
          g.set(x, 25, z, cCol);
        } else if (h < 0.025) {
          g.set(x, 25, z, pal.pepperSpeck(x, 25, z));
        }
      }
    }
  }
}

/**
 * Sculpts two angled wooden-handled fondue dipping forks resting on the caquelon
 * rim, each spearing a toasted rustic bread cube coated with melted cheese.
 */
function buildDippingForksAndBread(g, pal, isLod1) {
  const stampBreadCube = (bx, by, bz) => {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          // Softly rounded rustic bread cube corners
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2 && Math.abs(dz) === 2) continue;
          const x = Math.round(bx + dx);
          const y = Math.round(by + dy);
          const z = Math.round(bz + dz);
          const isCrust = Math.abs(dx) === 2 || Math.abs(dz) === 2 || dy === 2;
          const isCheeseDip = dy <= -1;
          if (isCheeseDip) {
            g.set(x, y, z, pal.cheeseHighlight(x, y, z), 'glazed_ceramic');
          } else if (isCrust) {
            g.set(x, y, z, pal.breadCrust(x, y, z));
          } else {
            g.set(x, y, z, pal.breadCrumb(x, y, z));
          }
        }
      }
    }
  };

  // --- Fork 1: Back-left dipping fork resting on the rim, bread dipped in cheese ---
  // Turned walnut wooden handle extending up and outward
  strand(
    g,
    [
      [CX - 14, 30, CZ - 11],
      [CX - 17, 32, CZ - 14],
      [CX - 20, 35, CZ - 17],
    ],
    pal.woodWalnut,
    0.85
  );
  // Decorative red-enamel handle tip marker
  g.ellipsoid(CX - 20.4, 35.4, CZ - 17.4, 0.9, 0.9, 0.9, pal.caquelonRedBright);
  // Steel fork shaft resting over the caquelon rim down to the cheese
  strand(
    g,
    [
      [CX - 13, 29, CZ - 10],
      [CX - 9, 27, CZ - 6],
      [CX - 4, 25, CZ - 2],
    ],
    pal.ironHighlight,
    0,
    'hammered_iron'
  );
  // Fine twin fork prongs spearing the bread cube (LOD0 detail)
  if (!isLod1) {
    strand(
      g,
      [
        [CX - 4, 25, CZ - 2],
        [CX - 2, 24, CZ - 1],
      ],
      pal.ironHighlight,
      0,
      'hammered_iron'
    );
    strand(
      g,
      [
        [CX - 4, 25, CZ - 2],
        [CX - 3, 24, CZ + 0],
      ],
      pal.ironHighlight,
      0,
      'hammered_iron'
    );
  }
  stampBreadCube(CX - 3, 26, CZ - 1);

  // --- Fork 2: Front-right dipping fork holding a cheese-dripping bread cube ---
  strand(
    g,
    [
      [CX + 7, 30, CZ + 14],
      [CX + 9, 32, CZ + 17],
      [CX + 11, 35, CZ + 20],
    ],
    pal.woodOak,
    0.85
  );
  // Decorative golden-brass handle tip ring
  g.ellipsoid(CX + 11.3, 35.3, CZ + 20.3, 0.9, 0.9, 0.9, pal.brassBright, 'hammered_iron');
  // Steel fork shaft angled down toward center-right
  strand(
    g,
    [
      [CX + 6, 29, CZ + 13],
      [CX + 4, 28, CZ + 9],
      [CX + 2, 27, CZ + 4],
    ],
    pal.ironHighlight,
    0,
    'hammered_iron'
  );
  if (!isLod1) {
    strand(
      g,
      [
        [CX + 2, 27, CZ + 4],
        [CX + 1, 27, CZ + 2],
      ],
      pal.ironHighlight,
      0,
      'hammered_iron'
    );
    strand(
      g,
      [
        [CX + 2, 27, CZ + 4],
        [CX + 3, 27, CZ + 2],
      ],
      pal.ironHighlight,
      0,
      'hammered_iron'
    );
  }
  stampBreadCube(CX + 2, 28, CZ + 3);

  // Glossy melted cheese pull strand stretching from the lifted bread cube into the pot
  strand(
    g,
    [
      [CX + 2, 26, CZ + 3],
      [CX + 2, 25, CZ + 3],
      [CX + 2, 24, CZ + 3],
    ],
    pal.cheeseHighlight,
    0,
    'glazed_ceramic'
  );
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ironBody: paint('metal', 0x2c2f33),
    ironDark: paint('metal', 0x1e2124),
    ironHighlight: paint('metal', 0x52575e),
    brassMid: paint('metal', 0xc99636),
    brassBright: paint('metal', 0xedd072),

    clayBottom: paint('ashlar', 0x9e4e30),
    caquelonRed: paint('glaze', 0xb82c22),
    caquelonRedDark: paint('glaze', 0x8a1c15),
    caquelonRedBright: paint('glaze', 0xd94334),
    caquelonCream: paint('glaze', 0xf2e9d8),

    cheeseCream: paint('glaze', 0xf5d678),
    cheeseGold: paint('glaze', 0xe8bc48),
    cheeseAmber: paint('glaze', 0xd99e2e),
    cheeseHighlight: paint('glaze', 0xfcf2bd),

    porciniCap: paint('plaster', 0x6e3f20),
    porciniChar: paint('ashlar', 0x452410),
    porciniFlesh: paint('plaster', 0xd4a872),
    porciniStem: paint('silk', 0xe6c89c),

    chiveBright: paint('silk', 0x56bd44),
    chiveDark: paint('silk', 0x2c6e22),
    pepperSpeck: paint('ashlar', 0x2b221c),

    woodWalnut: paint('timber', 0x7a4822),
    woodOak: paint('timber', 0xb0753c),
    breadCrust: paint('plaster', 0xb87028),
    breadCrumb: paint('plaster', 0xf2dba8),
  };

  // 1. Flat grounded wrought-iron tripod rechaud stand & brass burner cup (gy = 0)
  buildRechaudStandAndBurner(g, pal);

  // 2. Glazed red-clay Swiss caquelon pot with stubby ceramic handle
  buildSwissCaquelonPot(g, pal);

  // 3. Rich glossy golden-cream melted cheese with porcini slices & chives
  buildCheeseAndPorciniSurface(g, pal, isLod1);

  // 4. Two angled wooden-handled dipping forks spearing toasted bread cubes
  buildDippingForksAndBread(g, pal, isLod1);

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
    "id": "c6_feast_mushroom_cheese_fondue_pot_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 4.345,
    "floorY": 0.04,
    "rimY": 0.189,
    "innerBoundsM": {
      "min": [
        -0.108,
        0.04,
        -0.086
      ],
      "max": [
        0.108,
        0.189,
        0.086
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.189,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.073
    },
    "pourPort": {
      "localPos": [
        0.097,
        0.189,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.03
    }
  }),
]);
