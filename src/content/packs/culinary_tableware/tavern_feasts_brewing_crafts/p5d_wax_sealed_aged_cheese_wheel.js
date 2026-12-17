/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p5d_wax_sealed_aged_cheese_wheel.js
 * Session 5 Phase 5 (Wave P5F10 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_wax_sealed_aged_cheese_wheel` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Wax-Sealed Aged Cheese Wheel (`蜡封陈年酪轮` / `Wax Sealed Aged Cheese Wheel`):
 * - Heavy round aged-oak cheese board with side paddle handle and brass grommet
 *   grounded strictly flush at y = 0 (`matte_voxel`, `metallic_forged`).
 * - Eighteen-month cellar-aged highland cheese wheel thickly sealed in glossy
 *   deep-crimson beeswax (`glazed_ceramic`) with an embossed top wax seal, sliced
 *   open to expose golden-amber aged cheese paste (`matte_voxel`) flecked with
 *   white tyrosine flavor crystals (`glazed_ceramic`).
 * - Cut cheese wedge pulled slightly forward beside the wheel, paired with a
 *   lush cluster of glossy purple grapes (`glazed_ceramic`), whole and cracked
 *   walnuts (`matte_voxel`), and a forged-steel forked cheese knife (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_wax_sealed_aged_cheese_wheel';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 26;
const GRID_D = 56;

const BOARD_X = 31;
const BOARD_Z = 28;
const WHEEL_X = 25;
const WHEEL_Z = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蜡封陈年酪轮',
  nameEn: 'Wax Sealed Aged Cheese Wheel',
  category: 'small_prop',
  subCategory: 'culinary_platter',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 6, style: 'oak_board_cheese_wheel' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cheese_wheel', 'aged_cheese', 'crimson_wax', 'grapes', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.11, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.11, 0.26]),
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
 * Stamps the heavy round aged-oak cheese board with side paddle handle & brass
 * grommet ring grounded strictly flush at gy = 0.
 */
function buildOakCheeseBoard(g, pal) {
  for (let y = 0; y <= 3; y += 1) {
    const rBoard = y === 0 ? 20.6 : 21.6;
    const span = Math.ceil(rBoard) + 1;

    // Main circular oak board
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rBoard) continue;
        const x = BOARD_X + dx;
        const z = BOARD_Z + dz;
        const isGroove = y === 3 && r >= 18.6 && r <= 19.6;
        if (isGroove) continue; // recessed drip groove on top face

        const isPlankSeam = y === 3 && (z === 17 || z === 28 || z === 39);
        const isEdge = r > rBoard - 1.0 || y === 0;
        const col = isEdge || isPlankSeam
          ? pal.oakDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.6 ? pal.oakWarm(x, y, z) : pal.oakBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }

    // Carved paddle handle extending on -X side (x = 3..11, z = 25..31)
    if (y >= 1) {
      for (let z = 25; z <= 31; z += 1) {
        for (let x = 3; x <= 11; x += 1) {
          const dEnd = Math.hypot(x - 6, z - 28);
          if (x < 6 && dEnd > 3.4) continue;
          // Hanging grommet hole centered at (6, 28)
          const holeR = Math.hypot(x - 6, z - 28);
          if (holeR < 1.1) continue;
          if (holeR <= 2.0 && y === 3) {
            setSafe(g, x, y, z, pal.brassRivet(x, y, z), 'metallic_forged');
          } else {
            const col = (z === 25 || z === 31 || y === 1) ? pal.oakDark(x, y, z) : pal.oakBase(x, y, z);
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the deep crimson beeswax-sealed aged cheese wheel (with a 65-degree
 * slice cut out) and the pulled-out cut wedge resting beside it.
 */
function buildWaxSealedCheeseWheelAndWedge(g, pal) {
  const wheelR = 12.6;
  const minY = 4;
  const maxY = 15;
  const cutA0 = 0.08;
  const cutA1 = 1.20;

  // 1. Main crimson-wax-sealed cheese wheel with cut sector exposing golden paste
  for (let y = minY; y <= maxY; y += 1) {
    const bevel = (y === minY || y === maxY) ? 0.85 : 0;
    const rOut = wheelR - bevel;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const ang = Math.atan2(dz, dx);
        if (ang >= cutA0 && ang <= cutA1) continue; // removed wedge sector

        const x = WHEEL_X + dx;
        const z = WHEEL_Z + dz;

        const isWaxSkin = y === minY || y === maxY || r >= rOut - 1.25;
        if (isWaxSkin) {
          // Embossed cellar wax stamp medallion on top center (gy = 15)
          const isStamp = y === maxY && r >= 2.2 && r <= 4.4;
          const col = isStamp
            ? pal.waxStamp(x, y, z)
            : (y === maxY || r >= rOut - 0.6 ? pal.waxCrimsonBright(x, y, z) : pal.waxCrimsonDark(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        } else {
          // Aged golden-amber highland cheese paste with white tyrosine crystals
          const h = hash3(x, y, z);
          if (h > 0.89) {
            setSafe(g, x, y, z, pal.tyrosineCrystal(x, y, z), 'glazed_ceramic');
          } else {
            const col = r > rOut - 2.6
              ? pal.cheeseRindEdge(x, y, z)
              : (h > 0.55 ? pal.cheeseBright(x, y, z) : pal.cheeseGold(x, y, z));
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 2. Pulled-out cut cheese wedge resting on the front-right of the board (gy = 4..14)
  const wedgeOX = WHEEL_X + 6;
  const wedgeOZ = WHEEL_Z + 5;
  for (let y = 4; y <= 14; y += 1) {
    const bevel = (y === 4 || y === 14) ? 0.7 : 0;
    const rMax = 11.4 - bevel;
    for (let dz = 0; dz <= 12; dz += 1) {
      for (let dx = 0; dx <= 12; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax || r < 0.8) continue;
        const ang = Math.atan2(dz, dx);
        if (ang < 0.14 || ang > 1.08) continue;

        const x = wedgeOX + dx;
        const z = wedgeOZ + dz;
        const isWaxBack = y === 4 || y === 14 || r >= rMax - 1.2;
        if (isWaxBack) {
          const col = y === 14 ? pal.waxCrimsonBright(x, y, z) : pal.waxCrimsonDark(x, y, z);
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        } else {
          const h = hash3(x, y, z);
          if (h > 0.87) {
            setSafe(g, x, y, z, pal.tyrosineCrystal(x, y, z), 'glazed_ceramic');
          } else {
            const col = h > 0.55 ? pal.cheeseBright(x, y, z) : pal.cheeseGold(x, y, z);
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the lush cluster of glossy purple grapes, whole & cracked walnuts,
 * and the forged-steel forked cheese knife resting on the oak board.
 */
function buildGrapesWalnutsAndCheeseKnife(g, pal) {
  // 1. Cluster of plump glossy deep-purple grapes (x = 37..47, z = 14..25, gy = 4..10)
  const grapes = [
    [40, 5, 16], [43, 5, 17], [46, 5, 19],
    [39, 5, 19], [42, 5, 20], [45, 5, 22],
    [41, 5, 23], [44, 5, 24], [38, 5, 22],
    [41, 8, 18], [44, 8, 20], [40, 8, 21],
    [43, 8, 22], [42, 10, 20],
  ];
  for (const [gx, gy, gz] of grapes) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / 1.85, dy / 1.65, dz / 1.85);
          if (d > 1.0) continue;
          const x = gx + dx;
          const y = gy + dy;
          const z = gz + dz;
          if (y < 4) continue;
          const col = dy === 1 && dx <= 0
            ? pal.grapeBloom(x, y, z)
            : (dy === -1 ? pal.grapeDeep(x, y, z) : pal.grapePurple(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
  // Woody grape stem & crisp green vine leaf at top of cluster (gy = 9..12)
  for (let s = 0; s <= 4; s += 1) {
    setSafe(g, 42 + Math.round(s * 0.5), 10 + Math.round(s * 0.4), 17 - s, pal.stemWood(42, 10, 17 - s), 'matte_voxel');
  }
  const leafPts = [[40, 10, 14], [41, 10, 14], [40, 10, 15], [39, 10, 15], [41, 11, 15]];
  for (const [x, y, z] of leafPts) {
    setSafe(g, x, y, z, pal.vineLeaf(x, y, z), 'matte_voxel');
  }

  // 2. Whole & cracked walnuts resting on front-left of the oak board (gy = 4..7)
  const walnuts = [
    { cx: 18, cy: 5, cz: 39, cracked: false },
    { cx: 23, cy: 5, cz: 42, cracked: false },
    { cx: 14, cy: 5, cz: 34, cracked: true },
  ];
  for (const wn of walnuts) {
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / 2.2, dy / 1.8, dz / 1.9);
          if (d > 1.0) continue;
          const x = wn.cx + dx;
          const y = wn.cy + dy;
          const z = wn.cz + dz;
          if (y < 4) continue;
          if (wn.cracked && dy >= 1 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
            setSafe(g, x, y, z, pal.walnutKernel(x, y, z), 'matte_voxel');
          } else {
            const isRidge = ((dx + dz) & 1) === 0;
            const col = isRidge ? pal.walnutShellDark(x, y, z) : pal.walnutShell(x, y, z);
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Forged-steel forked cheese knife resting along the front-right board (gy = 4..5)
  // Wooden handle (x = 27..33, z = 43..44)
  for (let x = 27; x <= 33; x += 1) {
    for (let z = 43; z <= 44; z += 1) {
      const isRivet = (x === 29 || x === 32) && z === 43;
      if (isRivet) {
        setSafe(g, x, 5, z, pal.brassRivet(x, 5, z), 'metallic_forged');
        setSafe(g, x, 4, z, pal.knifeWood(x, 4, z), 'matte_voxel');
      } else {
        setSafe(g, x, 4, z, pal.knifeWood(x, 4, z), 'matte_voxel');
        setSafe(g, x, 5, z, pal.knifeWoodLight(x, 5, z), 'matte_voxel');
      }
    }
  }
  // Steel bolster & tapered forked cheese blade (x = 34..45, z = 41..44)
  for (let s = 0; s <= 11; s += 1) {
    const bx = 34 + s;
    const bz = 43 - Math.round(s * 0.25);
    if (s <= 9) {
      setSafe(g, bx, 4, bz, pal.steelBright(bx, 4, bz), 'metallic_forged');
      setSafe(g, bx, 4, bz + 1, pal.steelDark(bx, 4, bz + 1), 'metallic_forged');
    } else {
      // Twin forked cheese-picking prong tips
      setSafe(g, bx, 4, bz - 1, pal.steelBright(bx, 4, bz - 1), 'metallic_forged');
      setSafe(g, bx, 4, bz + 1, pal.steelBright(bx, 4, bz + 1), 'metallic_forged');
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

  const pal = {
    oakBase: paint('timber', 0x734b2a),
    oakWarm: paint('timber', 0x8f6038),
    oakDark: paint('timber', 0x4a2e18),

    waxCrimsonBright: paint('glaze', 0xa61c24),
    waxCrimsonDark: paint('glaze', 0x6e0e15),
    waxStamp: paint('glaze', 0xc97b32),

    cheeseGold: paint('plaster', 0xebb949),
    cheeseBright: paint('plaster', 0xf7d472),
    cheeseRindEdge: paint('timber', 0xc48b2b),
    tyrosineCrystal: paint('glaze', 0xfcf9ed),

    grapePurple: paint('glaze', 0x4d1d5e),
    grapeBloom: paint('glaze', 0x783e8c),
    grapeDeep: paint('glaze', 0x2b0d38),
    stemWood: paint('timber', 0x5c4223),
    vineLeaf: paint('plaster', 0x3b7a33),

    walnutShell: paint('timber', 0x8a5b32),
    walnutShellDark: paint('timber', 0x523319),
    walnutKernel: paint('plaster', 0xd9b882),

    knifeWood: paint('timber', 0x3d2212),
    knifeWoodLight: paint('timber', 0x59341e),
    steelBright: paint('metal', 0xd4dbe3),
    steelDark: paint('metal', 0x8a95a3),
    brassRivet: paint('metal', 0xdca73e),
  };

  // 1. Thick round aged-oak cheese board grounded flush at gy = 0
  buildOakCheeseBoard(g, pal);

  // 2. Deep crimson beeswax-sealed aged cheese wheel & cut wedge
  buildWaxSealedCheeseWheelAndWedge(g, pal);

  // 3. Glossy purple grapes, whole/cracked walnuts & forged-steel cheese knife
  buildGrapesWalnutsAndCheeseKnife(g, pal);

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
  min: Object.freeze({ x: -0.15, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.15, y: 0.096, z: 0.132 }),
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
  name: '蜡封陈年酪轮',
  nameEn: 'Wax Sealed Aged Cheese Wheel',
  lore: '深红蜂蜡厚封窖藏十八个月的高地牛乳硬酪轮，置于厚橡木圆砧上切开一角并移放旁侧，露出带白色酪氨酸结晶的金黄酪心，配紫葡萄、核桃与叉尖奶酪刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'cheese_wheel', 'crimson_wax', 'grapes', 'tavern']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged']),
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
