/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_cream_braised_clams.js
 * Session 5 Phase 4 (Wave P4F26 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_cream_braised_clams` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Cream Braised Clams (`奶油焖花蛤` / `Cream Braised Clams`):
 * - Weathered oak harbor serving board grounded strictly flush at y = 0 (`matte_voxel`),
 *   supporting a wide deep cream-glazed ceramic harbor bowl with double cobalt-blue
 *   nautical rim bands (`glazed_ceramic`).
 * - Filled with silky white-wine garlic cream broth (`translucent_crystal`),
 *   heaped with opened cream-and-slate ridged clam shells revealing plump
 *   apricot-ivory clam meat, chopped emerald parsley, and a bright yellow lemon
 *   wedge perched on the rim.
 * - Accompanied by two angled toasted garlic-herb baguette slices resting on the
 *   wooden board beside the bowl.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_cream_braised_clams';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 24;
const GRID_D = 46;
const BOWL_X = 24;
const BOWL_Z = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '奶油焖花蛤',
  nameEn: 'Cream Braised Clams',
  category: 'small_prop',
  subCategory: 'culinary_seafood',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'harbor_ceramic_bowl_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['clams', 'seafood', 'cream_broth', 'baguette', 'tavern', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.10, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.10, 0.22]),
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
 * Stamps the weathered wooden serving board grounded strictly flush at gy = 0.
 */
function buildWoodenBoard(g, pal, isLod1) {
  const minX = 5;
  const maxX = 55;
  const minZ = 5;
  const maxZ = 40;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 4 && z < minZ + 4 ? Math.hypot(minX + 4 - x, minZ + 4 - z) : 0) ||
          (x > maxX - 4 && z < minZ + 4 ? Math.hypot(x - (maxX - 4), minZ + 4 - z) : 0) ||
          (x < minX + 4 && z > maxZ - 4 ? Math.hypot(minX + 4 - x, z - (maxZ - 4)) : 0) ||
          (x > maxX - 4 && z > maxZ - 4 ? Math.hypot(x - (maxX - 4), z - (maxZ - 4)) : 0);
        if (cornerDist > 4.2 - inset * 0.5) continue;

        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ;
        const isSeam = !isLod1 && y === 2 && (z === 17 || z === 29);
        const col = isEdge || isSeam
          ? pal.boardDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.65 ? pal.boardLight(x, y, z) : pal.boardBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the wide deep ceramic harbor bowl (gy = 3..13).
 */
function bowlRadiusAt(y) {
  if (y <= 4) return 10.6 + (y - 3) * 1.4;
  const t = (y - 4) / 9;
  return 12.0 + Math.pow(t, 0.78) * 4.7;
}

/**
 * Sculpts the wide deep cream-glazed ceramic harbor bowl with double cobalt-blue
 * rim trim (`glazed_ceramic`).
 */
function buildHarborBowl(g, pal, isLod1) {
  // 1. Solid bowl foot & bottom (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = bowlRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, BOWL_X + dx, y, BOWL_Z + dz, pal.ceramicCream(BOWL_X + dx, y, BOWL_Z + dz), 'glazed_ceramic');
      }
    }
  }

  // 2. Flared harbor bowl walls & cobalt-blue rim trim (gy = 5..13)
  for (let y = 5; y <= 13; y += 1) {
    const rOut = bowlRadiusAt(y);
    const rIn = rOut - 1.75;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = BOWL_X + dx;
        const z = BOWL_Z + dz;
        const isCobaltRim = y === 13 || (!isLod1 && y === 11 && r >= rOut - 0.75);
        const col = isCobaltRim
          ? pal.cobaltRim(x, y, z)
          : (y <= 6 ? pal.ceramicShadow(x, y, z) : pal.ceramicCream(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts a single opened ridged bivalve clam shell with pearlescent interior
 * and plump apricot-ivory clam meat.
 */
function stampOpenedClam(g, pal, cx, cy, cz, yaw, isLod1) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Two open hinged valves (lower cup + tilted upper lid)
  for (let v = -2; v <= 2; v += 1) {
    for (let u = -2; u <= 2; u += 1) {
      const r = Math.hypot(u / 2.6, v / 2.2);
      if (r > 1.0) continue;
      // Rotate local (u, v) into world XZ
      const wx = Math.round(cx + u * cosY - v * sinY);
      const wz = Math.round(cz + u * sinY + v * cosY);
      const isRidge = !isLod1 && ((Math.abs(u) + Math.abs(v)) & 1) === 0;
      const shellCol = isRidge ? pal.shellSlate(wx, cy, wz) : pal.shellCream(wx, cy, wz);

      // Lower cupped valve (y = cy..cy+1)
      setSafe(g, wx, cy, wz, shellCol, 'matte_voxel');
      if (r <= 0.72) {
        // Plump apricot-ivory clam meat nestled inside
        const meatCol = (u + v) % 2 === 0 ? pal.clamApricot(wx, cy + 1, wz) : pal.clamIvory(wx, cy + 1, wz);
        setSafe(g, wx, cy + 1, wz, meatCol, 'matte_voxel');
      } else {
        setSafe(g, wx, cy + 1, wz, pal.shellNacre(wx, cy + 1, wz), 'glazed_ceramic');
      }

      // Tilted open upper valve rising from hinge edge (u <= 1)
      const liftY = cy + 1 + Math.round((u + 2) * 0.65);
      const ux = Math.round(cx + (u * 0.55 - 1.1) * cosY - v * sinY);
      const uz = Math.round(cz + (u * 0.55 - 1.1) * sinY + v * cosY);
      const upperCol = r < 0.65 ? pal.shellNacre(ux, liftY, uz) : shellCol;
      setSafe(g, ux, liftY, uz, upperCol, r < 0.65 ? 'glazed_ceramic' : 'matte_voxel');
    }
  }
}

/**
 * Fills the bowl with silky white-wine garlic cream broth, heaps of opened
 * clams, chopped emerald parsley, a rim-perched lemon wedge, and two toasted
 * garlic baguette slices on the wooden board.
 */
function buildBrothClamsLemonAndBaguette(g, pal, isLod1) {
  const brothY = 10;

  // 1. Silky white-wine garlic cream broth (gy = 5..10)
  for (let y = 5; y <= brothY; y += 1) {
    const rFill = bowlRadiusAt(y) - 1.8;
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = BOWL_X + dx;
        const z = BOWL_Z + dz;
        if (y >= brothY - 1) {
          const h = hash3(x, y, z);
          const col = h > 0.78
            ? pal.butterGleam(x, y, z)
            : (h > 0.3 ? pal.brothCream(x, y, z) : pal.brothWine(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          setSafe(g, x, y, z, pal.brothCream(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Nine opened cream-and-slate ridged clams heaped over the creamy broth
  const clams = [
    { dx: -6, dy: 0, dz: -5, yaw: 0.4 },
    { dx: 2, dy: 0, dz: -7, yaw: 1.5 },
    { dx: 7, dy: 0, dz: -2, yaw: 2.6 },
    { dx: -8, dy: 0, dz: 3, yaw: -0.9 },
    { dx: -2, dy: 0, dz: 7, yaw: -2.1 },
    { dx: 6, dy: 0, dz: 6, yaw: 3.1 },
    { dx: -2, dy: 2, dz: -1, yaw: 0.9 },
    { dx: 3, dy: 2, dz: 2, yaw: -1.4 },
    { dx: -4, dy: 1, dz: 3, yaw: 2.0 },
  ];
  for (let i = 0; i < clams.length; i += 1) {
    if (isLod1 && i >= 7) continue;
    const c = clams[i];
    stampOpenedClam(g, pal, BOWL_X + c.dx, brothY + c.dy, BOWL_Z + c.dz, c.yaw, isLod1);
  }

  // 3. Chopped emerald parsley flecks scattered across clams & cream broth
  const parsleySpots = [
    [-5, -2], [-1, -5], [4, -4], [8, 1], [3, 5], [-4, 6],
    [-7, 1], [0, 1], [2, -1], [-2, 3], [5, 2], [-3, -4],
  ];
  for (let i = 0; i < parsleySpots.length; i += 1) {
    if (isLod1 && i % 2 === 1) continue;
    const [dx, dz] = parsleySpots[i];
    const x = BOWL_X + dx;
    const z = BOWL_Z + dz;
    for (let y = 16; y >= 10; y -= 1) {
      if (g.get(x, y, z) !== 0) {
        setSafe(g, x, y + 1, z, i % 2 === 0 ? pal.parsleyBright(x, y + 1, z) : pal.parsleyDark(x, y + 1, z), 'matte_voxel');
        break;
      }
    }
  }

  // 4. Fresh yellow lemon wedge perched on the rear-right bowl rim (gy = 12..15)
  const lx = BOWL_X + 12;
  const lz = BOWL_Z - 10;
  for (let u = -3; u <= 3; u += 1) {
    for (let v = 0; v <= 3; v += 1) {
      const r = Math.hypot(u / 3.4, v / 3.2);
      if (r > 1.0) continue;
      const x = lx + u;
      const y = 12 + v;
      const isRind = r >= 0.78;
      const isPith = !isRind && r >= 0.62;
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = lz + dz;
        if (Math.abs(dz) === 1 && v >= 2) continue;
        if (isRind) {
          setSafe(g, x, y, z, pal.lemonRind(x, y, z), 'matte_voxel');
        } else if (isPith) {
          setSafe(g, x, y, z, pal.lemonPith(x, y, z), 'matte_voxel');
        } else {
          setSafe(g, x, y, z, pal.lemonPulp(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 5. Two angled toasted garlic baguette slices resting on the right side of the board (gy = 3..7)
  const slices = [
    { cx: 47, cz: 18, tilt: 0.22 },
    { cx: 48, cz: 30, tilt: -0.18 },
  ];
  for (const sl of slices) {
    for (let v = -4; v <= 4; v += 1) {
      for (let u = -3; u <= 3; u += 1) {
        const d = Math.hypot(u / 3.2, v / 4.4);
        if (d > 1.0) continue;
        const x = Math.round(sl.cx + u - v * sl.tilt);
        const z = Math.round(sl.cz + v + u * sl.tilt);
        const isCrust = d >= 0.75;
        for (let y = 3; y <= 5; y += 1) {
          if (isCrust) {
            setSafe(g, x, y, z, y === 5 ? pal.crustToasted(x, y, z) : pal.crustGold(x, y, z), 'matte_voxel');
          } else {
            const h = hash3(x, y, z);
            if (y === 5 && !isLod1 && h > 0.84) {
              setSafe(g, x, y, z, pal.parsleyBright(x, y, z), 'matte_voxel');
            } else if (y === 5 && h > 0.45) {
              setSafe(g, x, y, z, pal.garlicButter(x, y, z), 'matte_voxel');
            } else {
              setSafe(g, x, y, z, pal.breadCrumb(x, y, z), 'matte_voxel');
            }
          }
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
    boardBase: paint('timber', 0x7d5736),
    boardLight: paint('timber', 0x996d46),
    boardDark: paint('timber', 0x543820),

    ceramicCream: paint('glaze', 0xf0eadb),
    ceramicShadow: paint('glaze', 0xd4cbb8),
    cobaltRim: paint('glaze', 0x204d94),

    brothCream: paint('glaze', 0xf5ecd2),
    brothWine: paint('glaze', 0xe6d4a3),
    butterGleam: paint('glaze', 0xf7db7c),

    shellSlate: paint('plaster', 0x5c6670),
    shellCream: paint('plaster', 0xd6ccb8),
    shellNacre: paint('glaze', 0xf2f0eb),
    clamApricot: paint('plaster', 0xe89658),
    clamIvory: paint('plaster', 0xf5d7b0),

    parsleyBright: paint('silk', 0x3ba846),
    parsleyDark: paint('silk', 0x24732d),

    lemonRind: paint('plaster', 0xf0cc24),
    lemonPith: paint('plaster', 0xf7f2d7),
    lemonPulp: paint('glaze', 0xfce96a),

    crustGold: paint('timber', 0xc2772b),
    crustToasted: paint('timber', 0x8f4c16),
    breadCrumb: paint('plaster', 0xf2e3ba),
    garlicButter: paint('plaster', 0xebd167),
  };

  // 1. Weathered oak harbor serving board grounded strictly flush at gy = 0
  buildWoodenBoard(g, pal, isLod1);

  // 2. Wide deep cream-glazed ceramic harbor bowl with cobalt trim
  buildHarborBowl(g, pal, isLod1);

  // 3. White-wine garlic cream broth, opened clams, parsley, lemon wedge & baguette slices
  buildBrothClamsLemonAndBaguette(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.153, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.153, y: 0.096, z: 0.108 }),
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
  name: '奶油焖花蛤',
  nameEn: 'Cream Braised Clams',
  lore: '风化橡木托板上坐着一只钴蓝镶边的宽口海港釉陶深碗，盛满丝滑白葡萄酒蒜香奶油浓汤，堆满张口露肉的青灰奶白棱纹花蛤、翠绿欧芹碎与鲜黄柠檬角，盘侧配两片烤蒜香法棍。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'clams', 'seafood', 'cream_broth', 'tavern_feast']),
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
    declaredVertices: 22000,
    maxDrawCalls: 3,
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
