/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_iced_mint_summer_ale.js
 * Session 5 Phase 4 (Wave P4F27 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_iced_mint_summer_ale` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Iced Mint Summer Ale (`冰镇薄荷夏日麦芽酒` / `Iced Mint Summer Ale`):
 * - Round woven cork-and-oak tavern coaster grounded strictly flush at y = 0
 *   (`matte_voxel`).
 * - Tall fluted frosted clear glass beer stein with sturdy D-handle and subtle
 *   pewter base trim (`translucent_crystal` + `metallic_forged`), filled with
 *   sparkling pale golden-amber summer ale, bobbing translucent ice cubes, and
 *   a billowing frosty white foam collar.
 * - Garnished with a fresh bright-green mint sprig tucked into the rim foam
 *   and a juicy lime wedge resting on the coaster beside the stein.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_iced_mint_summer_ale';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 38;
const GRID_D = 48;
const CX = 24;
const CZ = 24;
const STEIN_X = 21;
const STEIN_Z = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '冰镇薄荷夏日麦芽酒',
  nameEn: 'Iced Mint Summer Ale',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.186 }),
  serving: Object.freeze({ portions: 1, style: 'frosted_glass_beer_stein' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ale', 'beer', 'stein', 'mint', 'iced', 'tavern', 'beverage', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.22, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.22, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the round woven cork-and-oak tavern coaster grounded strictly flush at gy = 0.
 */
function buildCorkOakCoaster(g, pal, isLod1) {
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 16.8],
      [1, 17.6],
      [2, 17.2],
    ],
    pal.oakFrame,
    'matte_voxel',
  );

  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 17.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (r <= 14.4) {
        // Woven cork center inlay on top face (gy = 2)
        const weave = !isLod1 && (((dx >> 1) + (dz >> 1)) & 1) === 0;
        const h = hash3(x, 2, z);
        const col = h > 0.8
          ? pal.corkSpeck(x, 2, z)
          : (weave ? pal.corkLight(x, 2, z) : pal.corkBase(x, 2, z));
        setSafe(g, x, 2, z, col, 'matte_voxel');
      } else if (r >= 16.4) {
        setSafe(g, x, 1, z, pal.oakDark(x, 1, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the tall fluted frosted clear glass beer stein, pewter foot trim,
 * sparkling pale golden-amber summer ale, bobbing translucent ice cubes,
 * billowing frosty white foam collar, bright green mint sprig, and coaster lime wedge.
 */
function buildIcedSummerAleStein(g, pal, isLod1) {
  const aleTopY = 25;

  // 1. Thick heavy frosted glass stein base (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 8.3 : 8.1;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;
        // Narrow forged pewter decorative band around lower foot (gy = 5 outer rim)
        if (y === 5 && r >= rOut - 1.0) {
          setSafe(g, x, y, z, pal.pewterBand(x, y, z), 'metallic_forged');
        } else {
          setSafe(g, x, y, z, pal.glassFrost(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Tall fluted frosted clear glass stein walls & golden summer ale fill (gy = 6..30)
  for (let y = 6; y <= 30; y += 1) {
    const t = (y - 6) / 24;
    const rBase = 8.0 - t * 0.55;
    const span = Math.ceil(rBase) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Classic 12-flute beer stein dimple relief along mid-barrel
        const flute = (y >= 8 && y <= 26) ? Math.cos(ang * 12) * 0.28 : 0;
        const rOut = rBase + flute;
        const rIn = rOut - 1.25;
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;

        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;
        if (r >= rIn) {
          const h = hash3(x, y, z);
          const isFrostDew = !isLod1 && y <= 24 && h > 0.78;
          const col = (y === 30 || isFrostDew)
            ? pal.glassGleam(x, y, z)
            : (y <= 18 ? pal.glassFrost(x, y, z) : pal.glassClear(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else if (y <= aleTopY) {
          const h = hash3(x, y, z);
          if (h > 0.87) {
            setSafe(g, x, y, z, pal.aleBubble(x, y, z), 'translucent_crystal');
          } else {
            const col = y >= 18 ? pal.aleGold(x, y, z) : pal.aleAmber(x, y, z);
            setSafe(g, x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 3. Thick sturdy frosted glass D-handle on +X (gy = 9..26)
  for (let y = 9; y <= 26; y += 1) {
    const t = (y - 9) / 17;
    const archOut = Math.sin(t * Math.PI) * 4.4;
    const hx = Math.round(STEIN_X + 7.8 + archOut);
    const startX = (y <= 10 || y >= 25) ? STEIN_X + 7 : hx - 1;
    for (let x = startX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const col = dz === 0 ? pal.glassGleam(x, y, STEIN_Z + dz) : pal.glassFrost(x, y, STEIN_Z + dz);
        setSafe(g, x, y, STEIN_Z + dz, col, 'translucent_crystal');
      }
    }
  }

  // 4. Billowing frosty white foam collar crowning the rim (gy = 26..31)
  for (let y = 26; y <= 31; y += 1) {
    const rMax = y <= 28 ? 6.6 : (y === 29 ? 6.9 : (y === 30 ? 6.2 : 4.5));
    const span = Math.ceil(rMax);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const billow = (hash3(STEIN_X + dx, y, STEIN_Z + dz) - 0.5) * 1.1;
        if (d + billow > rMax) continue;
        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;
        const col = y >= 29 ? pal.foamBright(x, y, z) : pal.foamCream(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
  // Small frothy foam spill bead on front-left outer rim (LOD0)
  if (!isLod1) {
    for (let y = 27; y <= 30; y += 1) {
      setSafe(g, STEIN_X - 5, y, STEIN_Z + 6, pal.foamBright(STEIN_X - 5, y, STEIN_Z + 6), 'matte_voxel');
    }
  }

  // 5. Three translucent crystalline ice cubes bobbing in the upper ale & foam (gy = 24..30)
  const cubes = [
    { cx: STEIN_X + 2, cy: 27, cz: STEIN_Z - 2 },
    { cx: STEIN_X - 2, cy: 28, cz: STEIN_Z + 2 },
    { cx: STEIN_X + 2, cy: 26, cz: STEIN_Z + 2 },
  ];
  for (const cb of cubes) {
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const x = cb.cx + dx;
          const y = cb.cy + dy;
          const z = cb.cz + dz;
          const isEdge = Math.abs(dx) === 1 || Math.abs(dz) === 1 || dy === 2;
          setSafe(g, x, y, z, isEdge ? pal.iceBright(x, y, z) : pal.iceCore(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 6. Bright green mint sprig tucked at the rear-left rim (gy = 28..35)
  const mx = STEIN_X - 4;
  const mz = STEIN_Z - 4;
  // Central mint stem
  for (let i = 0; i <= 6; i += 1) {
    const sx = mx - Math.round(i * 0.35);
    const sz = mz - Math.round(i * 0.25);
    setSafe(g, sx, 28 + i, sz, pal.mintStem(sx, 28 + i, sz), 'matte_voxel');
  }
  // Radiating bright green mint leaves
  const leafDirs = [
    [-1, -1, 31], [1, -1, 32], [-1, 1, 32], [0, -1, 34], [-1, 0, 34],
  ];
  for (const [ldx, ldz, ly] of leafDirs) {
    const bx = mx - 1 + ldx;
    const bz = mz - 1 + ldz;
    for (let step = 0; step <= 2; step += 1) {
      const lx = bx + ldx * step;
      const lz = bz + ldz * step;
      const col = step === 2 ? pal.mintBright(lx, ly, lz) : pal.mintLeaf(lx, ly, lz);
      setSafe(g, lx, ly, lz, col, 'matte_voxel');
      setSafe(g, lx, ly + (step === 1 ? 1 : 0), lz + (ldz === 0 ? 1 : 0), pal.mintLeaf(lx, ly, lz), 'matte_voxel');
    }
  }

  // 7. Juicy fresh lime wedge resting on the coaster front-right beside the stein (gy = 3..6)
  const wx = 32;
  const wz = 32;
  for (let u = -3; u <= 3; u += 1) {
    for (let v = 0; v <= 3; v += 1) {
      const r = Math.hypot(u / 3.4, v / 3.2);
      if (r > 1.0) continue;
      const x = wx + u;
      const y = 3 + v;
      const isRind = r >= 0.76;
      const isPith = !isRind && r >= 0.60;
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = wz + dz;
        if (Math.abs(dz) === 1 && v >= 2) continue;
        if (isRind) {
          setSafe(g, x, y, z, pal.limeRind(x, y, z), 'matte_voxel');
        } else if (isPith) {
          setSafe(g, x, y, z, pal.limePith(x, y, z), 'matte_voxel');
        } else {
          setSafe(g, x, y, z, pal.limePulp(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakFrame: paint('timber', 0x6b472a),
    oakDark: paint('timber', 0x472d18),
    corkBase: paint('plaster', 0xc29660),
    corkLight: paint('plaster', 0xd6ae78),
    corkSpeck: paint('timber', 0x8f663a),

    pewterBand: paint('metal', 0x8a939e),

    glassClear: paint('glaze', 0xd6eef7),
    glassFrost: paint('glaze', 0xe6f4fa),
    glassGleam: paint('glaze', 0xf5fcff),

    aleGold: paint('glaze', 0xf0be3c),
    aleAmber: paint('glaze', 0xd6961e),
    aleBubble: paint('glaze', 0xfff2a8),

    foamBright: paint('plaster', 0xfcfaf2),
    foamCream: paint('plaster', 0xebe3cf),

    iceBright: paint('glaze', 0xf0fbff),
    iceCore: paint('glaze', 0xbde6f7),

    mintLeaf: paint('silk', 0x2ea64c),
    mintBright: paint('silk', 0x62d474),
    mintStem: paint('silk', 0x1e7535),

    limeRind: paint('plaster', 0x3b9428),
    limePith: paint('plaster', 0xedf5d6),
    limePulp: paint('glaze', 0xa8e058),
  };

  // 1. Round woven cork-and-oak tavern coaster grounded strictly flush at gy = 0
  buildCorkOakCoaster(g, pal, isLod1);

  // 2. Tall frosted glass beer stein with summer ale, ice cubes, foam, mint & lime wedge
  buildIcedSummerAleStein(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.108, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.108, y: 0.216, z: 0.108 }),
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
  name: '冰镇薄荷夏日麦芽酒',
  nameEn: 'Iced Mint Summer Ale',
  lore: '圆润编织软木橡木酒垫上立着一只挂霜竖棱透明玻璃啤酒扎杯，盛满起泡澄亮的淡金琥珀夏日麦芽酒，冰块微浮于雪白绵密酒沫之间，杯沿斜插鲜翠薄荷嫩枝，垫旁佐一瓣青柠角。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'ale', 'beer', 'stein', 'mint', 'tavern_brewing']),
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
    declaredPrimitives: 3,
    maxVertices: 36000,
    declaredVertices: 18000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'metallic_forged']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c7_tav_iced_mint_summer_ale_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.63,
    "floorY": 0.039,
    "rimY": 0.184,
    "innerBoundsM": {
      "min": [
        -0.076,
        0.039,
        -0.076
      ],
      "max": [
        0.076,
        0.184,
        0.076
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.184,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.065
    },
    "pourPort": {
      "localPos": [
        0.068,
        0.184,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.027
    }
  }),
]);
