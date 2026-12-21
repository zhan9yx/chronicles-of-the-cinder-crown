/**
 * @file src/content/packs/culinary_tableware/p4d_goblet_chilled_slime_berry_parfait.js
 * Session 5 Phase 4 - Wave P4F20 (Chilled Slime-Berry Parfait Goblet).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c2_dish_goblet_chilled_slime_berry_parfait` (`pack_c2_culinary_tableware_feasts`):
 * - Tall fluted crystal dessert goblet (`translucent_crystal`) seated on a
 *   silver-rimmed lace doily saucer (`metallic_forged` + `glazed_ceramic`)
 *   grounded flush at y = 0 across both LOD0 and LOD1.
 * - Layered inside with ruby-purple berry compote, translucent emerald-lime
 *   chilled slime jelly (`translucent_crystal`), and velvety whipped cream bands,
 *   crowned with a spiraling whipped cream swirl, ruby-purple forest berries, a
 *   crisp rolled wafer biscuit tucked at an angle, and a long-handled forged
 *   silver dessert spoon resting on the saucer.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_goblet_chilled_slime_berry_parfait';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 48;
const GRID_D = 46;
const CX = 21;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '冰镇史莱姆莓果圣代杯',
  nameEn: 'Chilled Slime-Berry Parfait Goblet',
  category: 'small_prop',
  subCategory: 'culinary_dessert',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.165 }),
  serving: Object.freeze({ portions: 1, style: 'parfait_goblet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dessert', 'parfait', 'goblet', 'slime_jelly', 'berry', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.23, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.23, 0.22]),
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
 * Builds the silver-rimmed saucer with scalloped lace doily grounded strictly
 * flush at gy = 0..1 across both LOD0 and LOD1.
 */
function buildSilverDoilySaucer(g, pal, isLod1) {
  // Grounded silver saucer foot & floor (gy = 0..1)
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 11.4],
      [1, 15.2],
    ],
    pal.silverDark,
    'metallic_forged',
  );

  // Flared silver rim (gy = 2..3)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 13.8 || r > 16.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 2, z, pal.silverBright(x, 2, z), 'metallic_forged');
      if (r >= 15.4) {
        g.set(x, 3, z, pal.silverBright(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Scalloped ivory lace paper doily resting on saucer floor (gy = 2)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dz);
      const theta = Math.atan2(dz, dx);
      const scallop = 0.65 * Math.cos(16 * theta);
      if (r > 12.8 + scallop) continue;
      // Delicate openwork lace eyelets near outer doily ring in LOD0
      const isEyelet = !isLod1 && r > 9.8 && r < 11.6 && Math.cos(16 * theta) > 0.55;
      if (isEyelet) continue;
      const x = CX + dx;
      const z = CZ + dz;
      g.set(x, 2, z, r > 11.5 ? pal.doilyBright(x, 2, z) : pal.doilyCream(x, 2, z), 'glazed_ceramic');
    }
  }
}

/**
 * Sculpts the tall fluted crystal parfait goblet (`translucent_crystal`):
 * flared pedestal foot, slender knopped stem, and fluted tulip bowl.
 */
function buildFlutedCrystalGoblet(g, pal, isLod1) {
  // Flared crystal pedestal foot & knopped stem (gy = 3..14)
  const stemProfile = [
    [3, 7.6],
    [4, 6.2],
    [5, 4.0],
    [6, 2.4],
    [7, 2.1],
    [8, 2.2],
    [9, 3.0],
    [10, 3.2],
    [11, 2.3],
    [12, 2.2],
    [13, 2.8],
    [14, 4.2],
  ];
  lathe(g, CX, CZ, stemProfile, pal.crystalClear, 'translucent_crystal');

  // Fluted crystal tulip bowl walls (gy = 15..32)
  for (let y = 15; y <= 32; y += 1) {
    const t = (y - 15) / 17;
    const baseOut = 4.6 + Math.pow(t, 0.72) * 6.0;
    const rIn = Math.max(2.6, baseOut - 1.45);
    const span = Math.ceil(baseOut) + 2;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const flute = (y < 31 ? (isLod1 ? 0.25 : 0.42) * Math.cos(12 * theta) : 0);
        const rOut = baseOut + flute;
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isEdge = y >= 31 || flute > 0.2;
        g.set(x, y, z, isEdge ? pal.crystalEdge(x, y, z) : pal.crystalClear(x, y, z), 'translucent_crystal');
      }
    }
  }
}

/**
 * Fills the crystal tulip goblet with distinct colorful parfait strata:
 * ruby-purple berry compote, translucent emerald-lime slime jelly, and whipped cream.
 */
function buildParfaitLayers(g, pal, isLod1) {
  for (let y = 16; y <= 31; y += 1) {
    const t = (y - 15) / 17;
    const maxR = Math.max(2.2, 4.6 + Math.pow(t, 0.72) * 6.0 - 1.55);
    const span = Math.ceil(maxR) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > maxR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y <= 19) {
          // Bottom ruby-purple berry compote layer (`translucent_crystal`)
          g.set(x, y, z, pal.compotePurple(x, y, z), 'translucent_crystal');
        } else if (y <= 24) {
          // Lower chilled emerald-lime slime jelly layer (`translucent_crystal`)
          const shimmer = !isLod1 && ((x + y + z) % 3 === 0);
          g.set(x, y, z, shimmer ? pal.slimeLimeBright(x, y, z) : pal.slimeEmerald(x, y, z), 'translucent_crystal');
        } else if (y <= 27) {
          // Mid velvety whipped cream band (`matte_voxel`)
          g.set(x, y, z, pal.creamIvory(x, y, z), 'matte_voxel');
        } else {
          // Upper chilled emerald-lime slime jelly layer (`translucent_crystal`)
          const isBerryBit = !isLod1 && y === 29 && ((x * 7 + z * 11) % 17 === 0);
          if (isBerryBit) {
            g.set(x, y, z, pal.berryRuby(x, y, z), 'matte_voxel');
          } else {
            const bright = (y >= 30 || ((x + z) % 2 === 0));
            g.set(x, y, z, bright ? pal.slimeLimeBright(x, y, z) : pal.slimeEmerald(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  }
}

/**
 * Crowns the parfait with spiraling whipped cream swirls, ruby-purple forest
 * berries, a mint leaf, and a crisp rolled wafer biscuit tucked at an angle.
 */
function buildCreamBerriesAndWafer(g, pal, isLod1) {
  // 1. Spiraling whipped cream swirl dome (gy = 31..39)
  for (let y = 31; y <= 39; y += 1) {
    const t = (y - 31) / 8;
    const baseR = (1 - t * 0.86) * 7.8;
    const swirlX = Math.cos(t * Math.PI * 2.5) * (1 - t) * 0.9;
    const swirlZ = Math.sin(t * Math.PI * 2.5) * (1 - t) * 0.9;
    const span = Math.ceil(baseR) + 2;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const rx = dx - swirlX;
        const rz = dz - swirlZ;
        const r = Math.hypot(rx, rz);
        const theta = Math.atan2(rz, rx);
        const ridge = (isLod1 ? 0.3 : 0.65) * Math.sin(theta * 5 + y * 0.9);
        if (r > baseR + ridge) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = ridge > 0.25 ? pal.creamBright(x, y, z) : pal.creamIvory(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Five plump ruby-red & blackberry-purple forest berries perched on the cream swirls
  const berries = [
    { cx: CX - 4, cy: 33, cz: CZ + 3, purple: false },
    { cx: CX + 4, cy: 33, cz: CZ + 2, purple: true },
    { cx: CX - 2, cy: 35, cz: CZ - 3, purple: true },
    { cx: CX + 3, cy: 35, cz: CZ - 2, purple: false },
    { cx: CX, cy: 39, cz: CZ, purple: false },
  ];
  for (const b of berries) {
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy - 0.3, dz) > 1.85) continue;
          const x = b.cx + dx;
          const y = b.cy + dy;
          const z = b.cz + dz;
          if (!inBounds(x, y, z)) continue;
          const isGlint = dy >= 1 && dx <= 0 && dz >= 0;
          const col = b.purple
            ? (isGlint ? pal.berryPurpleBright(x, y, z) : pal.berryPurple(x, y, z))
            : (isGlint ? pal.berryRubyBright(x, y, z) : pal.berryRuby(x, y, z));
          g.set(x, y, z, col, isGlint ? 'translucent_crystal' : 'matte_voxel');
        }
      }
    }
  }

  // Tiny fresh mint leaf beside the top berry
  for (let i = 1; i <= 4; i += 1) {
    const x = CX - i;
    const y = 37 + (i <= 2 ? 1 : 0);
    const z = CZ + Math.round(i * 0.5);
    if (inBounds(x, y, z)) {
      g.set(x, y, z, pal.mintLeaf(x, y, z), 'matte_voxel');
      if (!isLod1 && i === 2 && inBounds(x, y, z + 1)) {
        g.set(x, y, z + 1, pal.mintLeaf(x, y, z + 1), 'matte_voxel');
      }
    }
  }

  // 3. Crisp striped rolled wafer biscuit tucked diagonally into the parfait crown (gy = 32..45)
  const steps = 16;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wx = Math.round(CX + 2 + t * 8.5);
    const wy = Math.round(32 + t * 12.5);
    const wz = Math.round(CZ - 1 - t * 5.0);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const x = wx + dx;
        const z = wz + dz;
        if (!inBounds(x, wy, z)) continue;
        const isStripe = ((i + dx + dz) % 3 === 0);
        const col = isStripe ? pal.waferStripe(x, wy, z) : pal.waferGold(x, wy, z);
        g.set(x, wy, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Places a long-handled forged silver dessert spoon (`metallic_forged`) resting
 * neatly along the +X edge of the saucer.
 */
function buildSilverParfaitSpoon(g, pal, isLod1) {
  const sx = CX + 14;
  // Shallow oval silver spoon bowl on saucer rim (z: CZ - 9 .. CZ - 3)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx / 2.1, dz / 3.2);
      if (d > 1.0) continue;
      const x = sx + dx;
      const z = CZ - 6 + dz;
      if (!inBounds(x, 4, z)) continue;
      g.set(x, 3, z, pal.silverDark(x, 3, z), 'metallic_forged');
      if (d > 0.55) g.set(x, 4, z, pal.silverBright(x, 4, z), 'metallic_forged');
    }
  }

  // Long slender silver parfait spoon handle extending along +Z (z: CZ - 2 .. CZ + 16)
  for (let dz = -2; dz <= 16; dz += 1) {
    const z = CZ + dz;
    const x = sx + (dz >= 12 ? 1 : 0);
    const y = dz >= 8 ? 4 : 3;
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, pal.silverBright(x, y, z), 'metallic_forged');
    if (!isLod1 && dz >= 14 && inBounds(x - 1, y, z)) {
      g.set(x - 1, y, z, pal.silverDark(x - 1, y, z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    silverBright: paint('metal', 0xdde4ec),
    silverDark: paint('metal', 0x9aa6b5),

    doilyBright: paint('glaze', 0xfaf7f0),
    doilyCream: paint('glaze', 0xece6d8),

    crystalClear: paint('glaze', 0xd6effa),
    crystalEdge: paint('glaze', 0xf0fbff),

    compotePurple: paint('glaze', 0x7a1c4f),
    slimeEmerald: paint('glaze', 0x2ec96b),
    slimeLimeBright: paint('glaze', 0x7ef065),

    creamIvory: paint('silk', 0xf5ecd9),
    creamBright: paint('silk', 0xfffdf7),

    berryRuby: paint('glaze', 0xc91e38),
    berryRubyBright: paint('glaze', 0xf24b64),
    berryPurple: paint('glaze', 0x4f1c66),
    berryPurpleBright: paint('glaze', 0x843da3),

    mintLeaf: paint('silk', 0x2e9447),

    waferGold: paint('plaster', 0xdba358),
    waferStripe: paint('plaster', 0x8f5222),
  };

  // 1. Silver-rimmed lace doily saucer grounded strictly flush at gy = 0
  buildSilverDoilySaucer(g, pal, isLod1);

  // 2. Tall fluted crystal dessert goblet (`translucent_crystal`)
  buildFlutedCrystalGoblet(g, pal, isLod1);

  // 3. Layered berry compote, emerald-lime slime jelly, and cream strata
  buildParfaitLayers(g, pal, isLod1);

  // 4. Whipped cream swirl crown, ruby-purple berries, mint, and rolled wafer
  buildCreamBerriesAndWafer(g, pal, isLod1);

  // 5. Long-handled silver dessert spoon (`metallic_forged`)
  buildSilverParfaitSpoon(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.095, y: 0, z: -0.095 }),
  max: Object.freeze({ x: 0.095, y: 0.230, z: 0.095 }),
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
  name: '冰镇史莱姆莓果圣代杯',
  nameEn: 'Chilled Slime-Berry Parfait Goblet',
  lore: '银边蕾丝花边托碟上端立一只高脚竖棱水晶圣代杯，杯内层叠透亮翠绿冰镇史莱姆果冻、红紫莓果酱与绵密奶油，顶绕旋纹鲜奶油、森林莓果与斜插脆卷威化棒，碟侧横放银质长柄甜品勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'dessert', 'parfait', 'goblet', 'slime_jelly', 'feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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
    "id": "c2_dish_goblet_chilled_slime_berry_parfait_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 1.694,
    "floorY": 0.041,
    "rimY": 0.196,
    "innerBoundsM": {
      "min": [
        -0.059,
        0.041,
        -0.059
      ],
      "max": [
        0.059,
        0.196,
        0.059
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.196,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.05
    },
    "pourPort": {
      "localPos": [
        0.053,
        0.196,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.021
    }
  }),
]);
