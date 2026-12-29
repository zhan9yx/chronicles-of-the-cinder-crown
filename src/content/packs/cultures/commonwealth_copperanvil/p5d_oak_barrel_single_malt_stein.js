/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5d_oak_barrel_single_malt_stein.js
 * Standalone Culinary V3.2 module:
 * `c3_ca_dish_oak_barrel_single_malt_stein` (pack_c3_culture_commonwealth_copperanvil).
 *
 * Sculpted Oak-Barrel Forged-Iron Single Malt Stein (`黄铜盖石雕酒杯泥煤单一麦芽酒` /
 * `Hinged Brass-Lid Carved Stone Stein of Peated Single Malt`):
 * - Heavy dark-oak tavern coaster board grounded strictly flush at y = 0 (`timber`).
 * - Dry hollow barrel-bellied aged oak tankard sculpted with vertical wooden staves,
 *   twin forged-iron barrel hoops (`iron`) studded with burnished brass rivets (`brass`),
 *   forged rim collar, and a thick arched tankard handle with hinged brass thumb-rest
 *   and tilted open brass lid collar.
 * - Accompanied by a small glazed stoneware tavern dish (`glaze`) heaped with salted
 *   roasted nuts (`timber` + `plaster`) resting on the board beside the stein.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ca_dish_oak_barrel_single_malt_stein';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_commonwealth_copperanvil';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 36;
const GRID_D = 44;
const STEIN_X = 20;
const STEIN_Z = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
  nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  dryShellOnly: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'stein_main',
      capacityLiters: 0.75,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
  ]),
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.168 }),
  serving: Object.freeze({ portions: 1, style: 'oak_barrel_tankard_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stein', 'single_malt', 'oak_barrel', 'tavern', 'copperanvil', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.21, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.21, 0.21]),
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

function buildOakCoasterBoard(g, pal) {
  const minX = 5;
  const maxX = 52;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.2 - inset * 0.5) continue;

        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.2;
        const isSeam = y === 2 && (z === 16 || z === 27);
        const col = y === 0 || isEdge || isSeam
          ? pal.boardDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.64 ? pal.boardWarm(x, y, z) : pal.boardBase(x, y, z));
        setSafe(g, x, y, z, col, 'timber');
      }
    }
  }
}

function barrelRadiusAt(y) {
  const t = (y - 3) / 26;
  return 8.3 + Math.sin(t * Math.PI) * 1.45 - t * 0.25;
}

function buildOakBarrelStein(g, pal) {
  // 1. Solid oak tankard bottom (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = barrelRadiusAt(y);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, STEIN_X + dx, y, STEIN_Z + dz, pal.oakDark(STEIN_X + dx, y, STEIN_Z + dz), 'timber');
      }
    }
  }

  // 2. Dry hollow oak-stave barrel walls, twin forged-iron hoops & brass rivets (gy = 6..29)
  for (let y = 6; y <= 29; y += 1) {
    const rBase = barrelRadiusAt(y);
    const isHoop = (y >= 8 && y <= 10) || (y >= 21 && y <= 23);
    const isRimCollar = y >= 28;
    const rOut = isHoop ? rBase + 0.55 : rBase;
    const rIn = rBase - 1.75;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;
        const ang = Math.atan2(dz, dx);

        if (isHoop && r >= rBase - 0.5) {
          const isRivetRow = y === 9 || y === 22;
          const rivetPhase = Math.abs(Math.sin(ang * 4));
          const isRivet = isRivetRow && rivetPhase < 0.14 && r >= rOut - 0.85;
          if (isRivet) {
            setSafe(g, x, y, z, pal.brassRivet(x, y, z), 'brass');
          } else {
            const col = y === 10 || y === 23 ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z);
            setSafe(g, x, y, z, col, 'iron');
          }
        } else if (isRimCollar) {
          if (y === 29 && r >= rOut - 0.8) {
            setSafe(g, x, y, z, pal.brassRivet(x, y, z), 'brass');
          } else {
            setSafe(g, x, y, z, pal.ironEdge(x, y, z), 'iron');
          }
        } else {
          const stavePhase = ((ang + Math.PI) / (Math.PI * 2)) * 16;
          const staveIdx = Math.floor(stavePhase);
          const isSeam = Math.abs(stavePhase - Math.round(stavePhase)) < 0.12;
          const col = isSeam
            ? pal.oakSeam(x, y, z)
            : ((staveIdx & 1) === 0 ? pal.oakStaveLight(x, y, z) : pal.oakStaveBase(x, y, z));
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // 3. Sturdy arched oak tankard handle on +X with forged iron straps & hinged brass thumb-rest (gy = 8..31)
  for (let y = 8; y <= 26; y += 1) {
    const t = (y - 8) / 18;
    const archOut = Math.sin(t * Math.PI) * 5.2;
    const rWall = barrelRadiusAt(y);
    const hx = Math.round(STEIN_X + rWall + archOut);
    const connectX = (y <= 10 || y >= 24) ? Math.round(STEIN_X + rWall - 0.5) : hx - 1;
    const isIronStrap = y === 9 || y === 10 || y === 24 || y === 25;

    for (let x = connectX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = STEIN_Z + dz;
        if (isIronStrap) {
          if (dz === 0) {
            setSafe(g, x, y, z, pal.brassRivet(x, y, z), 'brass');
          } else {
            setSafe(g, x, y, z, pal.ironForged(x, y, z), 'iron');
          }
        } else {
          const col = dz === 0 ? pal.oakStaveLight(x, y, z) : pal.oakDark(x, y, z);
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // Hinged open brass lid & dwarven thumb-rest pivoted back above handle (+X, gy = 27..34)
  for (let y = 27; y <= 31; y += 1) {
    const tx = STEIN_X + 8 + Math.floor((y - 27) * 0.6);
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dz) === 2 && y > 29) continue;
      setSafe(g, tx, y, STEIN_Z + dz, y >= 30 ? pal.brassRivet(tx, y, STEIN_Z + dz) : pal.brassDark(tx, y, STEIN_Z + dz), 'brass');
    }
  }
}

function buildSaltedNutsDish(g, pal) {
  const nx = 42;
  const nz = 24;

  // 1. Small dark slate-brown glazed stoneware saucer (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 5.2 : (y === 4 ? 6.2 : (y === 5 ? 6.8 : 7.0));
    const rIn = y === 3 ? -1 : rOut - 1.35;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = nx + dx;
        const z = nz + dz;
        const col = y === 6
          ? pal.dishRim(x, y, z)
          : (y === 3 ? pal.dishDark(x, y, z) : pal.dishGlaze(x, y, z));
        setSafe(g, x, y, z, col, 'glaze');
      }
    }
  }

  // 2. Mound of roasted salted almonds, cashews & toasted walnuts (gy = 4..8)
  for (let y = 4; y <= 8; y += 1) {
    const rMax = y <= 5 ? 5.1 : (y === 6 ? 4.6 : (y === 7 ? 3.5 : 2.1));
    const span = Math.ceil(rMax);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const lumpy = (hash3(nx + dx, y, nz + dz) - 0.5) * 0.9;
        if (d + lumpy > rMax) continue;
        const x = nx + dx;
        const z = nz + dz;
        const h = hash3(x, y, z);
        if (y >= 6 && h > 0.86) {
          setSafe(g, x, y, z, pal.seaSalt(x, y, z), 'glaze');
        } else if (h > 0.62) {
          setSafe(g, x, y, z, pal.nutCashew(x, y, z), 'plaster');
        } else {
          const col = h < 0.28 ? pal.nutAlmond(x, y, z) : pal.nutWalnut(x, y, z);
          setSafe(g, x, y, z, col, 'timber');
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
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    boardBase: paint('timber', 0x6b4528),
    boardWarm: paint('timber', 0x855835),
    boardDark: paint('timber', 0x452a16),

    oakStaveBase: paint('timber', 0x5c371e),
    oakStaveLight: paint('timber', 0x784a2a),
    oakDark: paint('timber', 0x3d2312),
    oakSeam: paint('timber', 0x26140a),

    ironForged: paint('metal', 0x242830),
    ironEdge: paint('metal', 0x4b5361),
    brassRivet: paint('metal', 0xdba944),
    brassDark: paint('metal', 0x9c7224),

    dishGlaze: paint('glaze', 0x4a433d),
    dishDark: paint('glaze', 0x302b27),
    dishRim: paint('glaze', 0x8a6d52),

    nutAlmond: paint('timber', 0x995d2e),
    nutWalnut: paint('timber', 0xb8814a),
    nutCashew: paint('plaster', 0xe3c388),
    seaSalt: paint('glaze', 0xf7f7f2),
  };

  buildOakCoasterBoard(g, pal);
  buildOakBarrelStein(g, pal);
  buildSaltedNutsDish(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.144, y: 0.204, z: 0.096 }),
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
  name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
  nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
  lore: '厚重深橡木酒垫上坐着一只竖条橡木桶身、镶双道锻铁桶箍与黄铜铆钉的空心酒大杯，粗实弧柄配微启黄铜铰链盖指托，旁佐一碟粗盐烤坚果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stein', 'single_malt', 'oak_barrel', 'copperanvil']),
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
    maxDrawCalls: 5,
    declaredDrawCalls: 5,
    sharedMaterialKeys: Object.freeze(['timber', 'iron', 'brass', 'glaze', 'plaster']),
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
