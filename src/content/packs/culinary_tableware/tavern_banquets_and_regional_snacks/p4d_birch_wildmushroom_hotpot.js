/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_birch_wildmushroom_hotpot.js
 * Session 5 Phase 4 - Wave P4F11 (Birch Wildmushroom Hotpot).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_birch_wildmushroom_hotpot` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Heavy deep-russet earthenware and cast-iron twin-ear hotpot seated on a
 *   low birch-wood trivet with four broad feet grounded flush at y = 0 across
 *   both LOD0 and LOD1.
 * - Filled with rich amber wild-mushroom broth (`translucent_crystal` glossy
 *   simmering surface), brimming with sculpted porcini caps, golden chanterelles,
 *   birch chaga slices, crisp green scallion rings, and vivid ruby goji berries.
 * - Accompanied by a forged copper and birch-wood soup ladle (`metallic_forged`)
 *   resting across the pot rim, topped with delicate rising translucent steam
 *   wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_birch_wildmushroom_hotpot';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 38;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白桦野菌小火锅',
  nameEn: 'Birch Wildmushroom Hotpot',
  category: 'small_prop',
  subCategory: 'culinary_hotpot',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.090 }),
  serving: Object.freeze({ portions: 3, style: 'hotpot_vessel' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['hotpot', 'mushroom', 'soup', 'banquet', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.22, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.22, 0.32]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the low birch-wood trivet with four broad squat feet grounded strictly
 * flush at gy = 0 (guaranteed hit on both LOD0 and LOD1).
 */
function buildBirchTrivet(g, pal) {
  // Four broad squat wooden feet at gy = 0..1 on the diagonals
  const footOffsets = [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ];
  for (const [ox, oz] of footOffsets) {
    for (let y = 0; y <= 1; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) > 3.2) continue;
          const x = CX + ox + dx;
          const z = CZ + oz + dz;
          g.set(x, y, z, y === 0 ? pal.birchDark(x, y, z) : pal.birchWood(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // Crossed birch trivet ring & platform at gy = 2..3
  for (let y = 2; y <= 3; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        const onRing = r >= 10.0 && r <= 14.8;
        const onCross = r <= 14.5 && (Math.abs(dx) <= 2.4 || Math.abs(dz) <= 2.4);
        if (!onRing && !onCross) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isEdge = r >= 13.6;
        g.set(x, y, z, isEdge ? pal.birchBark(x, y, z) : pal.birchWood(x, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the heavy deep-russet glazed earthenware & cast-iron twin-ear hotpot
 * seated solidly on the birch trivet, with hollow interior bowl and forged handles.
 */
function buildHotpotVessel(g, pal, isLod1) {
  // Solid thick pot floor seated on the trivet (gy = 3..5)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 12.2],
      [4, 14.6],
      [5, 16.4],
    ],
    pal.potRusset,
    'glazed_ceramic',
  );

  // Curved thick outer pot walls (gy = 6..17) leaving hollow inner soup basin
  const profile = [
    [6, 17.4, 14.0],
    [7, 18.0, 14.8],
    [8, 18.4, 15.2],
    [9, 18.6, 15.5],
    [10, 18.6, 15.6],
    [11, 18.4, 15.5],
    [12, 18.1, 15.3],
    [13, 17.8, 15.0],
    [14, 17.5, 14.8],
    [15, 17.4, 14.8],
    [16, 17.8, 15.0],
    [17, 18.2, 15.4],
  ];

  for (const [y, rOut, rIn] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRim = y >= 16;
        const isIronBand = y === 10 || y === 11;
        if (isIronBand && r >= rOut - 1.2) {
          g.set(x, y, z, pal.castIron(x, y, z), 'metallic_forged');
        } else if (isRim) {
          g.set(x, y, z, pal.potLip(x, y, z), 'glazed_ceramic');
        } else {
          const innerWall = r <= rIn + 1.1;
          g.set(x, y, z, innerWall ? pal.potDark(x, y, z) : pal.potRusset(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Twin heavy cast-iron / russet ear handles symmetrically on -X and +X (gy = 12..16)
  for (const side of [-1, 1]) {
    const baseX = CX + side * 18;
    for (let y = 12; y <= 16; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let k = 0; k <= 4; k += 1) {
          const x = baseX + side * k;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;
          const isArch = y >= 15 || Math.abs(dz) >= 3 || k >= 3;
          const isHole = y >= 13 && y <= 14 && Math.abs(dz) <= 1 && k >= 1 && k <= 2;
          if (!isArch || isHole) continue;
          const isMetalCap = k >= 3 || (!isLod1 && y === 16);
          g.set(x, y, z, isMetalCap ? pal.castIron(x, y, z) : pal.potLip(x, y, z), isMetalCap ? 'metallic_forged' : 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the pot basin with rich simmering amber wild-mushroom broth
 * (`translucent_crystal` glossy surface over savory deep broth base).
 */
function buildAmberBroth(g, pal, isLod1) {
  for (let y = 12; y <= 14; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 14.9) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 14) {
          const ripple = Math.sin(r * 0.9 + Math.atan2(dz, dx) * 3);
          const col = ripple > 0.45 && !isLod1
            ? pal.brothBright(x, y, z)
            : (r > 12.2 ? pal.brothDeep(x, y, z) : pal.brothAmber(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else {
          g.set(x, y, z, pal.brothDeep(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts abundant wild forest mushrooms and colorful garnishes floating in the
 * simmering broth: porcini, golden chanterelles, birch chaga slices, scallions, and goji berries.
 */
function buildWildMushroomsAndGarnish(g, pal, isLod1) {
  // 1. Plump Porcini Mushrooms (牛肝菌): chestnut-brown domed caps + creamy stems
  const porcinis = [
    { x: CX - 5, z: CZ - 4, capR: 3.4, y: 15 },
    { x: CX + 4, z: CZ - 6, capR: 3.0, y: 15 },
    { x: CX - 7, z: CZ + 5, capR: 2.8, y: 15 },
  ];
  for (const m of porcinis) {
    // Creamy thick stem protruding slightly sideways
    for (let dx = -1; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(m.x + dx, m.y - 1, m.z + dz, pal.porciniStem(m.x + dx, m.y - 1, m.z + dz), 'matte_voxel');
      }
    }
    // Rounded chestnut-brown cap
    const rCeil = Math.ceil(m.capR);
    for (let dy = 0; dy <= 2; dy += 1) {
      const layerR = m.capR - dy * 0.85;
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        for (let dx = -rCeil; dx <= rCeil; dx += 1) {
          if (Math.hypot(dx, dz) > layerR) continue;
          const x = m.x + dx;
          const y = m.y + dy;
          const z = m.z + dz;
          g.set(x, y, z, dy === 2 ? pal.porciniHighlight(x, y, z) : pal.porciniCap(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Golden Chanterelles (鸡油菌): ruffled golden-apricot funnel caps
  const chanterelles = [
    { x: CX + 6, z: CZ + 2, r: 2.6, y: 15 },
    { x: CX + 1, z: CZ + 7, r: 2.5, y: 15 },
    { x: CX - 1, z: CZ - 8, r: 2.2, y: 15 },
  ];
  for (const c of chanterelles) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r = Math.hypot(dx, dz);
          const ruffle = 0.45 * Math.sin(Math.atan2(dz, dx) * 5);
          if (r > c.r + ruffle) continue;
          if (dy === 1 && r < 0.8) continue; // funnel dimple
          const x = c.x + dx;
          const y = c.y + dy;
          const z = c.z + dz;
          g.set(x, y, z, dy === 1 ? pal.chanterelleBright(x, y, z) : pal.chanterelleGold(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 3. Birch Chaga / Polypore Slices (白桦茸切片): dark bark rim + warm amber-ochre interior
  const chagaSlices = [
    { x: CX - 1, z: CZ + 1, angle: 0.4 },
    { x: CX + 7, z: CZ - 2, angle: -0.6 },
    { x: CX - 8, z: CZ - 1, angle: 1.1 },
  ];
  for (const s of chagaSlices) {
    const ca = Math.cos(s.angle);
    const sa = Math.sin(s.angle);
    for (let u = -3; u <= 3; u += 1) {
      for (let v = -2; v <= 2; v += 1) {
        const d = Math.hypot(u / 3.0, v / 2.0);
        if (d > 1.0) continue;
        const x = Math.round(s.x + u * ca - v * sa);
        const z = Math.round(s.z + u * sa + v * ca);
        const isBark = d > 0.72;
        g.set(x, 15, z, isBark ? pal.chagaBark(x, 15, z) : pal.chagaCore(x, 15, z), 'matte_voxel');
        if (!isLod1 && d < 0.55) {
          g.set(x, 16, z, pal.chagaCore(x, 16, z), 'matte_voxel');
        }
      }
    }
  }

  // 4. Fresh Scallion Rings (嫩葱花) scattered over the amber broth
  const scallions = isLod1
    ? [
        [CX - 3, CZ + 4],
        [CX + 3, CZ - 1],
        [CX - 4, CZ - 6],
        [CX + 5, CZ + 6],
        [CX + 1, CZ - 4],
      ]
    : [
        [CX - 3, CZ + 4],
        [CX + 3, CZ - 1],
        [CX - 4, CZ - 6],
        [CX + 5, CZ + 6],
        [CX + 1, CZ - 4],
        [CX - 9, CZ + 2],
        [CX + 8, CZ - 5],
        [CX - 2, CZ + 9],
        [CX + 2, CZ + 3],
        [CX - 6, CZ - 2],
      ];
  for (const [sx, sz] of scallions) {
    g.set(sx, 15, sz, pal.scallionBright(sx, 15, sz), 'matte_voxel');
    g.set(sx + 1, 15, sz, pal.scallionGreen(sx + 1, 15, sz), 'matte_voxel');
    if (!isLod1) {
      g.set(sx, 15, sz + 1, pal.scallionGreen(sx, 15, sz + 1), 'matte_voxel');
    }
  }

  // 5. Vivid Ruby Goji Berries (枸杞) floating in appetizing clusters
  const gojis = isLod1
    ? [
        [CX - 1, CZ + 4],
        [CX + 4, CZ + 4],
        [CX - 5, CZ - 1],
        [CX + 2, CZ - 7],
      ]
    : [
        [CX - 1, CZ + 4],
        [CX + 4, CZ + 4],
        [CX - 5, CZ - 1],
        [CX + 2, CZ - 7],
        [CX - 3, CZ - 3],
        [CX + 7, CZ + 4],
        [CX - 7, CZ + 3],
      ];
  for (const [gx, gz] of gojis) {
    g.set(gx, 15, gz, pal.gojiRed(gx, 15, gz), 'matte_voxel');
    if (!isLod1) {
      g.set(gx + 1, 15, gz, pal.gojiBright(gx + 1, 15, gz), 'matte_voxel');
    }
  }
}

/**
 * Sculpts a forged copper and birch-wood soup ladle (`metallic_forged` + wood grip)
 * resting across the +X/+Z rim of the hotpot.
 */
function buildCopperSoupLadle(g, pal) {
  // Deep copper ladle bowl dipped into the broth near (CX + 8, 13..15, CZ + 8)
  const bx = CX + 8;
  const bz = CZ + 8;
  for (let y = 13; y <= 15; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 3.2) continue;
        if (y >= 14 && r < 2.0) continue; // scooped hollow
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, pal.copperMetal(x, y, z), 'metallic_forged');
      }
    }
  }

  // Angled forged copper shaft rising over the pot rim & birch wood handle tip
  const steps = 18;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(bx + 2 + t * 14);
    const y = Math.round(15 + t * 9);
    const z = Math.round(bz + 2 + t * 13);
    const isWoodGrip = t >= 0.56;
    for (let dx = 0; dx <= 1; dx += 1) {
      for (let dy = 0; dy <= 1; dy += 1) {
        if (!inBounds(x + dx, y + dy, z)) continue;
        const col = isWoodGrip
          ? pal.birchWood(x + dx, y + dy, z)
          : pal.copperMetal(x + dx, y + dy, z);
        g.set(x + dx, y + dy, z, col, isWoodGrip ? 'matte_voxel' : 'metallic_forged');
      }
    }
  }
}

/**
 * Adds light curling translucent steam wisps rising above the hotpot broth
 * (`translucent_crystal`), scaled down cleanly for LOD1.
 */
function buildSteamWisps(g, pal, isLod1) {
  const wisps = isLod1
    ? [
        { ox: CX - 2, oz: CZ - 1, h: 11, phase: 0.2 },
      ]
    : [
        { ox: CX - 3, oz: CZ - 2, h: 15, phase: 0.0 },
        { ox: CX + 4, oz: CZ - 3, h: 13, phase: 2.1 },
        { ox: CX - 1, oz: CZ + 5, h: 12, phase: 4.0 },
      ];

  for (const w of wisps) {
    for (let i = 0; i < w.h; i += 1) {
      const y = 19 + i;
      const swayX = Math.round(Math.sin(i * 0.55 + w.phase) * 1.8);
      const swayZ = Math.round(Math.cos(i * 0.48 + w.phase) * 1.5);
      const x = w.ox + swayX;
      const z = w.oz + swayZ;
      if (!inBounds(x, y, z)) continue;
      if (i % 2 === 0 || i < 6) {
        g.set(x, y, z, pal.steamMist(x, y, z), 'translucent_crystal');
      }
      if (!isLod1 && i >= 2 && i <= w.h - 4 && i % 3 === 0) {
        if (inBounds(x + 1, y, z)) {
          g.set(x + 1, y, z, pal.steamMist(x + 1, y, z), 'translucent_crystal');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    birchWood: paint('timber', 0xd6bfa0),
    birchDark: paint('timber', 0x9c7f5c),
    birchBark: paint('endgrain', 0x5c4938),

    potRusset: paint('glaze', 0x6e2d24),
    potLip: paint('glaze', 0x4f201a),
    potDark: paint('glaze', 0x381915),
    castIron: paint('metal', 0x3a3d42),
    copperMetal: paint('metal', 0xc97b42),

    brothAmber: paint('glaze', 0xd48524),
    brothBright: paint('glaze', 0xf2b544),
    brothDeep: paint('glaze', 0x8f4c12),

    porciniCap: paint('plaster', 0x8c512c),
    porciniHighlight: paint('plaster', 0xb07246),
    porciniStem: paint('plaster', 0xede3cf),

    chanterelleGold: paint('plaster', 0xe09c2b),
    chanterelleBright: paint('plaster', 0xf5bd4c),

    chagaBark: paint('endgrain', 0x2c2420),
    chagaCore: paint('timber', 0x9e632b),

    scallionGreen: paint('silk', 0x2f8f3e),
    scallionBright: paint('silk', 0x5ec956),

    gojiRed: paint('glaze', 0xc92a22),
    gojiBright: paint('glaze', 0xe84838),

    steamMist: paint('glaze', 0xf2f6fa),
  };

  // 1. Low birch-wood trivet grounded strictly at gy = 0
  buildBirchTrivet(g, pal);

  // 2. Heavy deep-russet earthenware & cast-iron twin-ear hotpot
  buildHotpotVessel(g, pal, isLod1);

  // 3. Rich simmering amber wild-mushroom broth (`translucent_crystal`)
  buildAmberBroth(g, pal, isLod1);

  // 4. Porcini, chanterelles, birch chaga slices, scallions, and goji berries
  buildWildMushroomsAndGarnish(g, pal, isLod1);

  // 5. Forged copper & birch-wood soup ladle (`metallic_forged`)
  buildCopperSoupLadle(g, pal);

  // 6. Delicate rising steam wisps (`translucent_crystal`)
  buildSteamWisps(g, pal, isLod1);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.156, y: 0, z: -0.156 }),
  max: Object.freeze({ x: 0.156, y: 0.210, z: 0.156 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '白桦野菌小火锅',
  nameEn: 'Birch Wildmushroom Hotpot',
  lore: '暗红釉陶与铸铁镶箍的双耳小火锅稳坐于白桦矮木垫上，锅内浓润琥珀色菌汤泛着半透明光泽，浮满牛肝菌、鸡油菌、白桦茸切片、嫩葱花与红枸杞，锅沿斜搭锻铜木柄汤勺并袅袅升起轻盈热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'hotpot', 'mushroom', 'tavern_banquet']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal', 'metallic_forged']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
