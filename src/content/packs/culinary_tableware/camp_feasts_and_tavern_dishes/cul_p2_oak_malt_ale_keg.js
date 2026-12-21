/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_oak_malt_ale_keg.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Tabletop tavern oak malt-ale mini-keg resting horizontally on a notched dark-oak
 * saddle cradle grounded at gy = 0: coopered warm-oak staves with seam grooves, four
 * riveted dark-iron hoops with brass rivets, top cork bung plug, recessed barrel heads,
 * front brass tap spigot with T-key valve, red-wax tavern crest seal, and a small
 * hammered copper drip saucer resting beneath the spigot (no baked mist or liquid stream).
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_oak_malt_ale_keg';

export const spec = Object.freeze({
  id: entryId,
  name: '橡木麦芽酒桶',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.21 }),
  serving: Object.freeze({ portions: 8, style: 'tabletop_keg' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['supply_barrel', 'bottle', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.222, 0.282, 0.324]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.222, 0.282, 0.324]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 54;
const GRID_H = 48;
const GRID_D = 60;
const CX = 27;
const CY = 25;
const CZ = 25;

/**
 * Outer radius of the coopered oak barrel at longitudinal offset dz (-20..+20).
 */
function kegRadius(dz) {
  const t = Math.min(1, Math.abs(dz) / 20);
  return 18.0 - 3.4 * t * t;
}

/**
 * Builds the grounded carved dark-oak saddle cradle (gy = 0..22) with twin
 * semicircular notched bunks, arched underside cutout, and mortised stretcher rails.
 */
function buildOakCradle(g, pal) {
  const bunkZs = [CZ - 11, CZ + 11];

  for (const bz of bunkZs) {
    const rAtBunk = kegRadius(bz - CZ);
    for (let z = bz - 1; z <= bz + 1; z += 1) {
      for (let y = 0; y <= 21; y += 1) {
        for (let dx = -19; dx <= 19; dx += 1) {
          // Taper cradle sides slightly inward as they rise
          const maxDx = y <= 2 ? 18.5 : 18.5 - (y - 2) * 0.12;
          if (Math.abs(dx) > maxDx) continue;

          // Graceful arched underside cutout between the twin grounded feet (gy = 0..4)
          const archH = 4.6 * Math.max(0, 1 - (dx * dx) / (10.5 * 10.5));
          if (y < archH) continue;

          // Concave semicircular saddle notch hugging the lower belly of the keg
          const distToAxis = Math.hypot(dx, y - CY);
          if (distToAxis < rAtBunk - 0.1) continue;

          // Curved shoulder trim on the outer cradle horns
          if (y > 16 && distToAxis > rAtBunk + 4.4) continue;

          const x = CX + dx;
          const isEdge = z === bz - 1 || z === bz + 1 || y === 0;
          const cFn = y <= 1 ? pal.cradleDeep : isEdge ? pal.cradleDark : pal.cradleMid;
          g.set(x, y, z, cFn(x, y, z), 1);
        }
      }
    }
  }

  // Twin mortised horizontal stretcher rails connecting front & back bunks
  for (const side of [-1, 1]) {
    const rx = CX + side * 14;
    g.box(rx - 1, 5, CZ - 13, rx + 1, 8, CZ + 13, pal.cradleDark, 1);
    // Protruding oak mortise tenon pegs on the outside faces
    for (const tz of [CZ - 14, CZ + 14]) {
      g.set(rx, 6, tz, pal.oakWarm(rx, 6, tz), 1);
      g.set(rx, 7, tz, pal.oakWarm(rx, 7, tz), 1);
    }
  }
}

/**
 * Builds the horizontal coopered warm-oak barrel body with stave seam grooves,
 * recessed front/back coopered heads, four riveted dark-iron hoops with brass rivets,
 * and the top cork bung plug.
 */
function buildCooperedKeg(g, pal, isLod1) {
  const staveCount = 18;
  const hoopRanges = [
    [-18, -16],
    [-9, -7],
    [7, 9],
    [16, 18],
  ];

  function isHoopZ(dz) {
    for (const [z0, z1] of hoopRanges) {
      if (dz >= z0 && dz <= z1) return true;
    }
    return false;
  }

  // 1. Coopered oak barrel staves, recessed heads, and 4 iron hoops
  for (let dz = -20; dz <= 20; dz += 1) {
    const rOut = kegRadius(dz);
    const hoop = isHoopZ(dz);
    const rLimit = hoop ? rOut + 0.45 : rOut;
    const rCeil = Math.ceil(rLimit) + 1;
    const isChime = Math.abs(dz) >= 19;
    const isHead = Math.abs(dz) === 17 || Math.abs(dz) === 18;

    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > rLimit) continue;

        const x = CX + dx;
        const y = CY + dy;
        const z = CZ + dz;

        // Hollow out the front & back chime recesses beyond the flat barrel heads
        if (isChime && r < rOut - 2.1) continue;

        // Skip deep interior core to keep voxel count lean while keeping solid heads
        if (!isHead && !isChime && r < rOut - 2.6) continue;

        if (hoop && r >= rOut - 0.35) {
          // Dark riveted forged-iron barrel hoop proud of the oak staves
          const isHoopEdge =
            dz === -18 || dz === -16 || dz === -9 || dz === -7 || dz === 7 || dz === 9 || dz === 16 || dz === 18;
          const cFn = pal.ironMid;
          g.set(x, y, z, cFn(x, y, z), 'metal');
          continue;
        }

        if (isHead && r < rOut - 1.9) {
          // Recessed vertical plank coopered barrel head
          const isPlankSeam = Math.abs(dx % 5) === 0;
          const plankIdx = Math.floor((dx + 25) / 5);
          const headFn = isPlankSeam
            ? pal.staveSeam
            : plankIdx % 2 === 0
              ? pal.oakWarm
              : pal.oakMid;
          g.set(x, y, z, headFn(x, y, z), 1);
          continue;
        }

        // Exterior curved oak barrel staves with circumferential seam grooves
        const theta = Math.atan2(dy, dx);
        const stavePos = ((theta * staveCount) / (Math.PI * 2) + staveCount) % staveCount;
        const staveIdx = Math.floor(stavePos);
        const staveFrac = stavePos - staveIdx;
        const isSeam = staveFrac < 0.09 || staveFrac > 0.91;

        let oakFn = staveIdx % 3 === 0 ? pal.oakLight : staveIdx % 3 === 1 ? pal.oakWarm : pal.oakMid;
        if (isSeam && r >= rOut - 1.2) {
          oakFn = pal.staveSeam;
        } else if (isChime) {
          oakFn = pal.oakToasted;
        }

        g.set(x, y, z, oakFn(x, y, z), 1);
      }
    }
  }

  // 2. Burnished brass dome rivets around all 4 iron hoops (LOD0 only)
  if (!isLod1) {
    const rivetCount = 8;
    const hoopCenters = [-17, -8, 8, 17];
    for (const hz of hoopCenters) {
      const rRivet = kegRadius(hz) + 1.15;
      for (let i = 0; i < rivetCount; i += 1) {
        const ang = (i / rivetCount) * Math.PI * 2 + 0.15;
        const rx = Math.round(CX + Math.cos(ang) * rRivet);
        const ry = Math.round(CY + Math.sin(ang) * rRivet);
        if (ry >= 4 && ry < GRID_H - 1 && rx >= 1 && rx < GRID_W - 1) {
          g.set(rx, ry, CZ + hz, pal.brassBright(rx, ry, CZ + hz), 'metal');
        }
      }
    }
  }

  // 3. Top cork bung plug & dark-iron collar ring at (CX, CY + 18, CZ)
  const bungY = CY + 18;
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 2.1 && r <= 3.1) {
        g.set(CX + dx, bungY, CZ + dz, pal.ironDark(CX + dx, bungY, CZ + dz), 'metal');
      }
    }
  }
  lathe(
    g,
    CX,
    CZ,
    [
      [bungY, 2.0],
      [bungY + 1, 2.2],
      [bungY + 2, 2.3],
      [bungY + 3, 2.1],
    ],
    pal.corkMid,
    1
  );
  g.ellipsoid(CX, bungY + 3.1, CZ, 1.8, 0.5, 1.8, pal.corkLight, 1);
}

/**
 * Builds the front barrel head's red-wax tavern crest seal, turned brass tap spigot
 * with T-handle valve, and the small hammered copper drip saucer grounded below.
 */
function buildFrontTapAndCrest(g, pal, isLod1) {
  const headZ = CZ + 18;

  // 1. Red-wax tavern crest seal embossed on the upper front head (CX, CY + 5, headZ + 1)
  const sealY = CY + 5;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 4.2) continue;

      const x = CX + dx;
      const y = sealY + dy;
      const isOuterLip = r >= 3.2;
      const isCrestDetail =
        !isLod1 &&
        r <= 2.4 &&
        (dx === 0 || (Math.abs(dx) === 1 && dy >= -1 && dy <= 1) || (dy === 0 && Math.abs(dx) <= 2));

      const waxFn = isCrestDetail
        ? pal.waxHighlight
        : isOuterLip
          ? pal.waxDeep
          : pal.waxCrimson;
      g.set(x, y, headZ + 1, waxFn(x, y, headZ + 1), 'matte_voxel');

      if (isOuterLip || isCrestDetail) {
        g.set(x, y, headZ + 2, (isCrestDetail ? pal.waxHighlight : pal.waxCrimson)(x, y, headZ + 2), 'matte_voxel');
      }
    }
  }
  // Short wax ribbon tails beneath the medallion
  for (const s of [-1, 1]) {
    g.box(CX + s * 2, sealY - 6, headZ + 1, CX + s * 2, sealY - 4, headZ + 1, pal.waxDeep, 'matte_voxel');
  }

  // 2. Turned brass tap spigot protruding from the lower front head (CX, CY - 7, headZ..headZ+10)
  const tapY = CY - 7;

  // Hexagonal/round brass mounting flange collar on the barrel head
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.9) {
        g.set(CX + dx, tapY + dy, headZ + 1, pal.brassMid(CX + dx, tapY + dy, headZ + 1), 'metal');
      }
    }
  }

  // Horizontal brass tap pipe projecting forward
  strand(
    g,
    [
      [CX, tapY, headZ + 1],
      [CX, tapY, headZ + 9],
    ],
    pal.brassMid,
    1.25,
    'metal'
  );

  // Downward-angled brass pouring spout nozzle (strictly dry, no baked liquid stream)
  strand(
    g,
    [
      [CX, tapY, headZ + 9],
      [CX, tapY - 3, headZ + 10],
      [CX, tapY - 5, headZ + 10],
    ],
    pal.brassBright,
    0.95,
    'metal'
  );

  // Vertical valve stem & T-shaped brass turn-key handle atop the spigot
  strand(
    g,
    [
      [CX, tapY + 1, headZ + 6],
      [CX, tapY + 4, headZ + 6],
    ],
    pal.brassMid,
    0.85,
    'metal'
  );
  strand(
    g,
    [
      [CX - 3, tapY + 5, headZ + 6],
      [CX + 3, tapY + 5, headZ + 6],
    ],
    pal.brassBright,
    0.75,
    'metal'
  );

  // 3. Small hammered copper drip saucer grounded flat at gy = 0 directly below the spigot
  const saucerZ = headZ + 9;
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 6.5) continue;

      const x = CX + dx;
      const z = saucerZ + dz;

      // Grounded copper base at gy = 0 (bufMinY = 0)
      if (r <= 5.2) {
        g.set(x, 0, z, pal.copperDark(x, 0, z), 'metal');
      }
      // Subtle glossy amber ale residue pooling inside the saucer well at gy = 1
      if (r <= 4.3) {
        g.set(x, 1, z, pal.alePool(x, 1, z), 'matte_voxel');
      } else if (r <= 5.8) {
        g.set(x, 1, z, pal.copperMid(x, 1, z), 'metal');
      }
      // Flared copper rim at gy = 2..3
      if (r >= 4.9 && r <= 6.4) {
        g.set(x, 2, z, pal.copperMid(x, 2, z), 'metal');
      }
      if (r >= 5.5 && r <= 6.5) {
        g.set(x, 3, z, pal.copperBright(x, 3, z), 'metal');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Carved dark-oak saddle cradle
    cradleDeep: paint('timber', 0x382213),
    cradleDark: paint('timber', 0x4f311b),
    cradleMid: paint('timber', 0x664023),

    // Coopered warm-oak barrel staves & cork bung plug
    oakLight: paint('timber', 0xb87e42),
    oakWarm: paint('timber', 0xa16a33),
    oakMid: paint('timber', 0x875426),
    oakToasted: paint('timber', 0x6e421d),
    staveSeam: paint('timber', 0x452812),
    corkLight: paint('plaster', 0xdec08a),
    corkMid: paint('plaster', 0xc29963),

    // Riveted dark-iron hoops, brass rivets & tap spigot, copper drip saucer
    ironDark: paint('metal', 0x2a2e33),
    ironMid: paint('metal', 0x434952),
    brassMid: paint('metal', 0xc99a3e),
    brassBright: paint('metal', 0xf0d07a),
    copperDark: paint('metal', 0x8c4722),
    copperMid: paint('metal', 0xc26a38),
    copperBright: paint('metal', 0xe38c56),
    alePool: paint('glaze', 0x8f4814),

    // Red-wax tavern crest seal
    waxDeep: paint('glaze', 0x6b1017),
    waxCrimson: paint('glaze', 0xa81e27),
    waxHighlight: paint('glaze', 0xd94348),
  };

  // 1. Grounded carved dark-oak saddle cradle at gy = 0
  buildOakCradle(g, pal);

  // 2. Coopered warm-oak barrel staves, 4 riveted iron hoops & top cork bung plug
  buildCooperedKeg(g, pal, isLod1);

  // 3. Front red-wax tavern crest seal, brass tap spigot & grounded copper drip saucer
  buildFrontTapAndCrest(g, pal, isLod1);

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
    "id": "c6_feast_oak_malt_ale_keg_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 5.555,
    "floorY": 0.051,
    "rimY": 0.24,
    "innerBoundsM": {
      "min": [
        -0.08,
        0.051,
        -0.117
      ],
      "max": [
        0.08,
        0.24,
        0.117
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.24,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.068
    },
    "pourPort": {
      "localPos": [
        0.072,
        0.24,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.028
    }
  }),
]);
