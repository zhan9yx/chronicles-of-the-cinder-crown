/**
 * @file src/content/packs/culinary_tableware/p4d_bamboo_steamer_crab_roe_soup_buns.js
 * Session 5 Phase 4 - Wave P4F22 (Bamboo Steamer Crab-Roe Soup Buns).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c5_cul_bamboo_steamer_crab_roe_soup_buns` (`pack_c2_culinary_tableware_feasts`):
 * - Two-tier natural woven bamboo steamer (`matte_voxel`) with toasted bamboo
 *   hoop bindings and slatted floor seated on a celadon porcelain drip saucer
 *   (`glazed_ceramic`) grounded strictly flush at y = 0 across both LOD0 and LOD1.
 * - Open top tier lined with pale cotton steamer cloth holding 5 pleated
 *   delicate soup dumplings with translucent broth-glowing skins
 *   (`translucent_crystal` + `glazed_ceramic`) crowned with bright golden-orange
 *   crab roe.
 * - Accompanied by a grounded ceramic ginger-vinegar dipping dish filled with
 *   dark black vinegar and fine shredded ginger, a flat-bottomed porcelain soup
 *   spoon, and gentle rising translucent steam wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_bamboo_steamer_crab_roe_soup_buns';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 50;
const CX = 21;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '竹笼蟹黄汤包',
  nameEn: 'Bamboo Steamer Crab-Roe Soup Buns',
  category: 'small_prop',
  subCategory: 'culinary_dimsum',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'steaming_hot', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 5, style: 'two_tier_bamboo_steamer' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dimsum', 'steamer', 'bamboo', 'crab_roe', 'soup_buns', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.24, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.24, 0.24]),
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
 * Builds the pale jade celadon porcelain saucer grounded strictly flush at
 * gy = 0..3 across both LOD0 and LOD1.
 */
function buildCeladonSaucer(g, pal) {
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 14.5],
      [1, 16.6],
    ],
    pal.celadonMain,
    'glazed_ceramic',
  );

  // Gently flared celadon saucer rim (gy = 2..3)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 14.8 || r > 18.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 2, z, pal.celadonMain(x, 2, z), 'glazed_ceramic');
      if (r >= 16.4) {
        g.set(x, 3, z, pal.celadonRim(x, 3, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Builds the two-tier natural woven bamboo steamer (`gy = 2..19`), with woven
 * reinforcement hoops, vertical bamboo wall slats, slatted steamer floor, and
 * pale cotton steamer cloth liner.
 */
function buildTwoTierBambooSteamer(g, pal, isLod1) {
  // Lower steamer tier (gy = 2..10) + Upper open steamer tier (gy = 11..19)
  for (let y = 2; y <= 19; y += 1) {
    const isHoop = y === 3 || y === 9 || y === 12 || y === 18 || y === 19;
    const isTierSeam = y === 10 || y === 11;
    const rOuter = isHoop ? 15.2 : isTierSeam ? 14.6 : 14.8;
    const rInner = 12.9;

    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rInner || r > rOuter) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const theta = Math.atan2(dz, dx);
        const weaveBand = Math.sin(theta * 24 + y * 1.4) > 0;
        const isLashing =
          !isLod1 &&
          isHoop &&
          (Math.abs(Math.sin(theta * 2)) < 0.14 || Math.abs(Math.cos(theta * 2)) < 0.14);

        let col;
        if (isLashing) {
          col = pal.bambooBinding(x, y, z);
        } else if (isHoop) {
          col = weaveBand ? pal.bambooHoop(x, y, z) : pal.bambooDark(x, y, z);
        } else if (isTierSeam) {
          col = pal.bambooDark(x, y, z);
        } else {
          col = weaveBand ? pal.bambooLight(x, y, z) : pal.bambooMid(x, y, z);
        }
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Upper tier slatted bamboo floor (gy = 11) and cotton steamer cloth (gy = 12)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 13.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 12, z)) continue;

      if (isLod1 || Math.abs(dx % 3) !== 0) {
        g.set(x, 11, z, pal.bambooMid(x, 11, z), 'matte_voxel');
      }
      if (r <= 12.4) {
        g.set(x, 12, z, pal.steamerCloth(x, 12, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Builds 5 delicate pleated crab-roe soup dumplings (xiaolongbao) arranged in a
 * 1-center + 4-ring layout on the steamer cloth (`gy = 13..19`), with
 * translucent broth-glowing skins and bright golden-orange crab roe crowns.
 */
function buildCrabRoeSoupBuns(g, pal, isLod1) {
  const buns = [
    { bx: CX, bz: CZ, rMax: 3.9, h: 6 },
    { bx: CX + 7, bz: CZ, rMax: 3.7, h: 6 },
    { bx: CX - 7, bz: CZ, rMax: 3.7, h: 6 },
    { bx: CX, bz: CZ + 7, rMax: 3.7, h: 6 },
    { bx: CX, bz: CZ - 7, rMax: 3.7, h: 6 },
  ];

  for (const bun of buns) {
    for (let dy = 0; dy <= bun.h; dy += 1) {
      const t = dy / bun.h;
      // Plump sagging broth-heavy base tapering smoothly to a pleated neck
      const profile =
        t < 0.45
          ? 0.88 + 0.14 * Math.sin((t / 0.45) * Math.PI)
          : Math.max(0.28, 1.0 - (t - 0.45) * 1.25);
      const rLayer = bun.rMax * profile;
      const y = 13 + dy;

      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const r = Math.hypot(dx, dz);
          const theta = Math.atan2(dz, dx);
          // Fine radial dumpling pleats near the upper shoulder & neck
          const pleatRipple = !isLod1 && dy >= 3 ? 0.22 * Math.cos(theta * 12) : 0;
          if (r > rLayer + pleatRipple) continue;

          const x = bun.bx + dx;
          const z = bun.bz + dz;
          if (!inBounds(x, y, z)) continue;

          // Bright golden-orange crab roe crown nestled in the top opening
          if (dy >= bun.h - 1 && r <= 1.45) {
            const roeCol = ((dx + dz + dy) & 1) === 0 ? pal.crabRoeBright(x, y, z) : pal.crabRoeDeep(x, y, z);
            g.set(x, y, z, roeCol, 'glazed_ceramic');
            continue;
          }

          // Translucent lower soup-filled belly shows warm golden broth glow
          if (dy >= 1 && dy <= 3 && r >= rLayer - 1.15) {
            g.set(x, y, z, pal.bunSkinTranslucent(x, y, z), 'translucent_crystal');
          } else {
            const isPleatRidge = dy >= 3 && Math.cos(theta * 12) > 0.25;
            const col = isPleatRidge ? pal.bunPleat(x, y, z) : pal.bunDough(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Builds the tiny grounded celadon-ivory ginger-vinegar dipping dish beside
 * the steamer (`gy = 0..4`), filled with dark black vinegar and fine golden
 * shredded ginger strands.
 */
function buildGingerVinegarDish(g, pal, isLod1) {
  const dx0 = CX + 24;
  const dz0 = CZ - 8;

  // Grounded ceramic saucer base (gy = 0..1)
  lathe(
    g,
    dx0,
    dz0,
    [
      [0, 4.4],
      [1, 5.5],
    ],
    pal.porcelainWhite,
    'glazed_ceramic',
  );

  // Dish wall (gy = 2..4) and dark vinegar fill (gy = 2)
  for (let y = 2; y <= 4; y += 1) {
    const rOut = 5.6 + (y - 2) * 0.45;
    const rIn = 4.3 + (y - 2) * 0.35;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= rIn && r <= rOut) {
          const col = y === 4 ? pal.cobaltAccent(x, y, z) : pal.porcelainWhite(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y === 2 && r < rIn) {
          g.set(x, y, z, pal.blackVinegar(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // Fine shredded golden ginger juliennes floating on the vinegar (gy = 3)
  const gingerStrands = isLod1
    ? [
        [-2, 0], [-1, 0], [0, 0], [1, 0],
        [0, -1], [0, 1],
      ]
    : [
        [-3, -1], [-2, -1], [-1, 0], [0, 0], [1, 1], [2, 1],
        [-2, 2], [-1, 1], [0, 1], [1, 0], [2, -1],
        [-1, -2], [0, -2], [1, -1],
      ];
  for (const [gx, gz] of gingerStrands) {
    const x = dx0 + gx;
    const z = dz0 + gz;
    if (inBounds(x, 3, z)) {
      g.set(x, 3, z, pal.gingerShred(x, 3, z), 'matte_voxel');
    }
  }
}

/**
 * Builds the flat-bottomed Chinese porcelain soup spoon resting flush at
 * gy = 0 beside the steamer (`(CX + 24, CZ + 8)`).
 */
function buildPorcelainSoupSpoon(g, pal) {
  const sx0 = CX + 22;
  const sz0 = CZ + 7;

  // Flat-bottomed oval spoon bowl grounded at gy = 0..3
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const ell = (dx * dx) / (4.8 * 4.8) + (dz * dz) / (3.3 * 3.3);
      if (ell > 1.0) continue;
      const x = sx0 + dx;
      const z = sz0 + dz;
      if (!inBounds(x, 3, z)) continue;

      if (ell <= 0.52) {
        g.set(x, 0, z, pal.porcelainWhite(x, 0, z), 'glazed_ceramic');
        g.set(x, 1, z, pal.porcelainWhite(x, 1, z), 'glazed_ceramic');
      } else if (ell <= 0.80) {
        g.set(x, 1, z, pal.porcelainWhite(x, 1, z), 'glazed_ceramic');
        g.set(x, 2, z, pal.porcelainWhite(x, 2, z), 'glazed_ceramic');
      } else {
        g.set(x, 2, z, pal.porcelainWhite(x, 2, z), 'glazed_ceramic');
        g.set(x, 3, z, pal.cobaltAccent(x, 3, z), 'glazed_ceramic');
      }
    }
  }

  // Angled porcelain spoon handle rising gracefully toward (+X, +Z)
  for (let s = 0; s <= 9; s += 1) {
    const hx = sx0 + 4 + Math.round(s * 0.72);
    const hz = sz0 + Math.round(s * 0.45);
    const hy = 2 + Math.round(s * 0.35);
    for (let w = -1; w <= 0; w += 1) {
      const x = hx;
      const z = hz + w;
      if (inBounds(x, hy, z)) {
        const col = s === 9 ? pal.cobaltAccent(x, hy, z) : pal.porcelainWhite(x, hy, z);
        g.set(x, hy, z, col, 'glazed_ceramic');
      }
      if (inBounds(x, hy - 1, z) && s < 3) {
        g.set(x, hy - 1, z, pal.porcelainWhite(x, hy - 1, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Builds gentle rising translucent steam wisps curling up from the open
 * bamboo steamer (`translucent_crystal`, LOD0 only).
 */
function buildSteamWisps(g, pal, isLod1) {
  if (isLod1) return;
  const plumes = [
    { x0: CX - 3, z0: CZ - 2, yStart: 21, yEnd: 38, ampX: 2.0, ampZ: 1.5, phase: 0.4 },
    { x0: CX + 4, z0: CZ + 2, yStart: 20, yEnd: 35, ampX: 1.6, ampZ: 1.8, phase: 2.3 },
    { x0: CX - 1, z0: CZ + 5, yStart: 21, yEnd: 33, ampX: 1.4, ampZ: 1.3, phase: 4.5 },
  ];

  for (const p of plumes) {
    for (let y = p.yStart; y <= p.yEnd; y += 1) {
      const t = (y - p.yStart) / Math.max(1, p.yEnd - p.yStart);
      const wx = Math.round(p.x0 + Math.sin(t * Math.PI * 2.2 + p.phase) * p.ampX);
      const wz = Math.round(p.z0 + Math.cos(t * Math.PI * 1.9 + p.phase) * p.ampZ);
      if (inBounds(wx, y, wz)) {
        g.set(wx, y, wz, pal.steamWisp(wx, y, wz), 'translucent_crystal');
      }
      if (t > 0.22 && t < 0.76 && inBounds(wx + 1, y, wz)) {
        g.set(wx + 1, y, wz, pal.steamWisp(wx + 1, y, wz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    celadonMain: paint('glaze', 0x9ec0b2),
    celadonRim: paint('glaze', 0xb6d3c6),
    bambooLight: paint('timber', 0xd8b878),
    bambooMid: paint('timber', 0xc49f5d),
    bambooDark: paint('endgrain', 0x9c783f),
    bambooHoop: paint('timber', 0xb28b4c),
    bambooBinding: paint('endgrain', 0x735229),
    steamerCloth: paint('silk', 0xede6d5),
    bunDough: paint('plaster', 0xf4ead4),
    bunPleat: paint('plaster', 0xe5d6b8),
    bunSkinTranslucent: paint('glaze', 0xf3d49b),
    crabRoeBright: paint('glaze', 0xf07f1a),
    crabRoeDeep: paint('glaze', 0xc95212),
    porcelainWhite: paint('glaze', 0xf2f4f2),
    cobaltAccent: paint('glaze', 0x385e96),
    blackVinegar: paint('glaze', 0x2b140d),
    gingerShred: paint('silk', 0xe4c25e),
    steamWisp: paint('glaze', 0xdfe9f0),
  };

  // 1. Celadon porcelain drip saucer grounded at gy = 0..3
  buildCeladonSaucer(g, pal);

  // 2. Two-tier natural woven bamboo steamer & steamer cloth
  buildTwoTierBambooSteamer(g, pal, isLod1);

  // 3. Five delicate pleated crab-roe soup dumplings
  buildCrabRoeSoupBuns(g, pal, isLod1);

  // 4. Tiny ceramic ginger-vinegar dipping dish with shredded ginger
  buildGingerVinegarDish(g, pal, isLod1);

  // 5. Flat-bottomed porcelain soup spoon
  buildPorcelainSoupSpoon(g, pal);

  // 6. Gentle rising translucent steam wisps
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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.215, y: 0.235, z: 0.115 }),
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
  name: '竹笼蟹黄汤包',
  nameEn: 'Bamboo Steamer Crab-Roe Soup Buns',
  lore: '青瓷托碟上叠放双层天然编织竹蒸笼，敞开的上层笼布间整齐码放五只薄皮透汤的褶纹蟹黄灌汤包，顶缀鲜亮金橙蟹黄，旁配青花白瓷姜丝香醋碟、平底瓷汤匙与袅袅升腾的半透明热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'dimsum', 'steamer', 'crab_roe', 'soup_buns', 'feast']),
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
    maxVertices: 40000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal']),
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
    "id": "c5_cul_bamboo_steamer_crab_roe_soup_buns_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 4.338,
    "floorY": 0.042,
    "rimY": 0.199,
    "innerBoundsM": {
      "min": [
        -0.11,
        0.042,
        -0.08
      ],
      "max": [
        0.11,
        0.199,
        0.08
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.199,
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
        0.099,
        0.199,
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
