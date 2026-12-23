/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_crispy_onion_meatpie.js
 * Session 5 Phase 4 (Wave P4F13 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_crispy_onion_meatpie` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Crispy Onion Meatpie (`酥皮洋葱肉派` / `Crispy Onion Meatpie`):
 * - Shallow ash-grey glazed stoneware round pie dish with a fluted rim and
 *   strictly flat foot ring grounded at y = 0 (`glazed_ceramic`).
 * - Plump golden-baked lattice-woven puff-pastry meatpie with a crimped crust
 *   collar and egg-wash caramelized gloss, sliced open by one quarter-wedge to
 *   expose steaming braised minced beef, caramelized onions (semantic culinary/tableware materials),
 *   and rich glossy brown gravy (`translucent_crystal`) pooling on the plate.
 * - Garnished atop the golden lattice with fresh aromatic thyme sprigs, and
 *   paired alongside a forged metal triangular pie server (`metallic_forged`)
 *   with a warm riveted timber handle.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_crispy_onion_meatpie';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 18;
const GRID_D = 50;
const CX = 23;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '酥皮洋葱肉派',
  nameEn: 'Crispy Onion Meatpie',
  category: 'small_prop',
  subCategory: 'culinary_pie',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 4, style: 'stoneware_pie_dish' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pie', 'meatpie', 'pastry', 'dish', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.1, 0.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.1, 0.3]),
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
 * Stamps the shallow ash-grey glazed stoneware round pie dish with a fluted rim
 * and strictly flat foot ring grounded at gy = 0 (bounds.min.y === 0 across LOD0/LOD1).
 */
function buildGreyStonewarePieDish(g, pal, isLod1) {
  // Flat grounded stoneware foot ring at gy = 0 (solid 2-vox base stability)
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 10.2 && r <= 15.6) {
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, 0, z, pal.dishFoot(x, 0, z), 'glazed_ceramic');
      }
    }
  }

  // Smooth lathed ash-grey ceramic floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.8],
      [2, 18.6],
    ],
    pal.dishGrey,
    'glazed_ceramic',
  );

  // Flared fluted stoneware pie-dish walls (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const rIn = 16.4 + (y - 3) * 0.55;
    const rOut = 18.6 + (y - 3) * 0.65;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const flute = !isLod1 ? 0.35 * Math.cos(24 * theta) : 0;
        if (r < rIn || r > rOut + flute) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isLip = y === 6 || r >= rOut - 0.6;
        const col = isLip ? pal.dishRim(x, y, z) : pal.dishGrey(x, y, z);
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the plump golden lattice-woven onion meatpie with a quarter-wedge
 * cutaway exposing steaming minced beef, caramelized onions, and glossy gravy
 * (`translucent_crystal`), crowned with fresh thyme sprigs.
 */
function buildCrispyOnionMeatpie(g, pal, isLod1) {
  const maxR = 16.4;

  // Quarter-wedge cutaway angle: front-right quadrant (0.05 .. 1.48 rad)
  const isCutaway = (dx, dz) => {
    const ang = Math.atan2(dz, dx);
    return ang >= 0.05 && ang <= 1.48;
  };

  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > maxR) continue;
      const x = CX + dx;
      const z = CZ + dz;

      if (isCutaway(dx, dz)) {
        // Rich glossy brown gravy pooling on the exposed stoneware floor of the cutaway slice
        if (r <= 11.8) {
          const n = hash3(x, 3, z);
          if (r <= 7.4 || n > 0.35) {
            setSafe(g, x, 3, z, n > 0.55 ? pal.gravyBright(x, 3, z) : pal.gravyDark(x, 3, z), 'translucent_crystal');
          }
          // A few stray caramelized onion & minced beef morsels in the gravy pool
          if (!isLod1 && r >= 4.0 && r <= 9.2 && n > 0.86) {
            setSafe(g, x, 4, z, n > 0.93 ? pal.onionCaramel(x, 4, z) : pal.beefBraised(x, 4, z), 'matte_organic');
          }
        }
        continue;
      }

      const normR = r / maxR;
      const domeH = Math.round(7.8 + (1 - normR * normR) * 4.4);
      const isCrimpedRim = r >= 13.8;
      const theta = Math.atan2(dz, dx);
      const crimpBump = isCrimpedRim ? Math.round(0.9 * Math.sin(18 * theta)) : 0;
      const topY = isCrimpedRim ? 9 + crimpBump : domeH;

      // Bottom baked pastry crust shell (gy = 3)
      setSafe(g, x, 3, z, pal.crustDeep(x, 3, z), 'baked_pastry');

      // Steaming braised minced beef & caramelized onion filling (gy = 4 .. topY - 2)
      for (let y = 4; y <= topY - 2; y += 1) {
        if (r >= 14.8) {
          setSafe(g, x, y, z, pal.crustGold(x, y, z), 'baked_pastry');
        } else {
          const n = hash3(x, y, z);
          if (n > 0.84) {
            // Glossy savory gravy pockets glistening in the cut cross-section
            setSafe(g, x, y, z, pal.gravyBright(x, y, z), 'translucent_crystal');
          } else if (n > 0.62) {
            setSafe(g, x, y, z, pal.onionCaramel(x, y, z), 'matte_organic');
          } else if (n > 0.25) {
            setSafe(g, x, y, z, pal.beefBraised(x, y, z), 'matte_organic');
          } else {
            setSafe(g, x, y, z, pal.beefDark(x, y, z), 'matte_organic');
          }
        }
      }

      // Golden woven puff-pastry lattice crust top (gy = topY - 1 .. topY + 1)
      if (isCrimpedRim) {
        for (let y = Math.max(4, topY - 2); y <= topY; y += 1) {
          const isGloss = y === topY && hash3(x, y, z) > 0.45;
          setSafe(
            g,
            x,
            y,
            z,
            isGloss ? pal.eggWashGloss(x, y, z) : pal.crustGold(x, y, z),
            isGloss ? 'glazed_ceramic' : 'matte_organic',
          );
        }
      } else {
        // Woven diagonal lattice ribbons (spacing 5 voxels)
        const u = ((dx + dz) % 5 + 5) % 5;
        const v = ((dx - dz) % 5 + 5) % 5;
        const onU = u <= 2;
        const onV = v <= 2;
        if (onU || onV) {
          const weaveLift = (onU && !onV) || (onU && onV && ((Math.floor((dx + dz) / 5) + Math.floor((dx - dz) / 5)) & 1) === 0) ? 1 : 0;
          const ly = topY - 1 + weaveLift;
          setSafe(g, x, topY - 1, z, pal.crustGold(x, topY - 1, z), 'baked_pastry');
          const isEggWash = weaveLift === 1 || hash3(x, ly, z) > 0.55;
          setSafe(
            g,
            x,
            ly,
            z,
            isEggWash ? pal.eggWashGloss(x, ly, z) : pal.crustCrisp(x, ly, z),
            isEggWash ? 'glazed_ceramic' : 'matte_organic',
          );
        } else {
          // Lattice window peeking down at glistening onion-beef gravy filling
          setSafe(g, x, topY - 1, z, pal.gravyDark(x, topY - 1, z), 'translucent_crystal');
        }
      }
    }
  }

  // Fresh aromatic thyme sprigs resting on the warm golden pie dome (gy = 13..14)
  const sprigs = isLod1
    ? [
        [
          [CX - 6, 13, CZ - 4],
          [CX - 4, 13, CZ - 2],
          [CX - 2, 13, CZ - 1],
          [CX, 13, CZ - 2],
        ],
      ]
    : [
        [
          [CX - 7, 13, CZ - 5],
          [CX - 5, 13, CZ - 3],
          [CX - 3, 13, CZ - 2],
          [CX - 1, 13, CZ - 2],
          [CX + 1, 13, CZ - 3],
        ],
        [
          [CX - 4, 13, CZ + 4],
          [CX - 3, 13, CZ + 2],
          [CX - 2, 13, CZ],
          [CX - 1, 13, CZ - 1],
        ],
      ];

  for (const pts of sprigs) {
    for (let i = 0; i < pts.length; i += 1) {
      const [tx, ty, tz] = pts[i];
      setSafe(g, tx, ty, tz, pal.thymeStem(tx, ty, tz), 'foliage_herb');
      // Tiny opposite thyme leaves
      setSafe(g, tx + 1, ty, tz, pal.thymeLeaf(tx + 1, ty, tz), 'foliage_herb');
      setSafe(g, tx, ty, tz + 1, pal.thymeBright(tx, ty, tz + 1), 'foliage_herb');
    }
  }
}

/**
 * Sculpts a forged triangular steel pie server (`metallic_forged`) with a
 * riveted warm timber handle resting cleanly beside the stoneware pie dish.
 */
function buildPieServer(g, pal, isLod1) {
  const sx = 48;

  // Riveted warm timber handle (z = 10..21, gy = 0..2)
  for (let z = 10; z <= 21; z += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const x = sx + dx;
      setSafe(g, x, 0, z, pal.handleDark(x, 0, z), 'timber_oak');
      setSafe(g, x, 1, z, pal.handleWood(x, 1, z), 'timber_oak');
      if (dx === 0 && (z === 13 || z === 18)) {
        setSafe(g, x, 2, z, pal.steelBright(x, 2, z), 'metallic_forged');
      } else if (dx === 0) {
        setSafe(g, x, 2, z, pal.handleWood(x, 2, z), 'timber_oak');
      }
    }
  }

  // Forged steel bolster & angled neck (z = 22..25, gy = 0..1)
  for (let z = 22; z <= 25; z += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const x = sx + dx;
      setSafe(g, x, 0, z, pal.steelDark(x, 0, z), 'metallic_forged');
      setSafe(g, x, 1, z, pal.steelBright(x, 1, z), 'metallic_forged');
    }
  }

  // Wide triangular forged steel pie-server spatula blade (z = 26..39, gy = 0..1)
  for (let z = 26; z <= 39; z += 1) {
    const t = (z - 26) / 13;
    const halfW = Math.round(4.4 * (1 - t * 0.85));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = sx + dx;
      setSafe(g, x, 0, z, pal.steelDark(x, 0, z), 'metallic_forged');
      const isEdge = Math.abs(dx) === halfW || z === 39;
      setSafe(g, x, 1, z, isEdge ? pal.steelEdge(x, 1, z) : pal.steelBright(x, 1, z), 'metallic_forged');
    }
  }

  // Subtle savory gravy gleam on the pie server tip in LOD0
  if (!isLod1) {
    setSafe(g, sx, 2, 36, pal.gravyBright(sx, 2, 36), 'translucent_crystal');
    setSafe(g, sx - 1, 2, 35, pal.gravyDark(sx - 1, 2, 35), 'translucent_crystal');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    dishGrey: paint('glaze', 0x8a8f96),
    dishFoot: paint('glaze', 0x6b7078),
    dishRim: paint('glaze', 0xa89f94),

    crustGold: paint('plaster', 0xd69a42),
    crustCrisp: paint('plaster', 0xe5b35c),
    crustDeep: paint('plaster', 0x9c6221),
    eggWashGloss: paint('glaze', 0xc4771d),

    beefBraised: paint('plaster', 0x6b321d),
    beefDark: paint('timber', 0x451e12),
    onionCaramel: paint('plaster', 0xc98c44),

    gravyDark: paint('glaze', 0x5c2612),
    gravyBright: paint('glaze', 0x8f3e1b),

    thymeStem: paint('timber', 0x5c4f38),
    thymeLeaf: paint('silk', 0x2c6e3b),
    thymeBright: paint('silk', 0x4b9454),

    steelBright: paint('metal', 0xd0d8e2),
    steelDark: paint('metal', 0x8e99a8),
    steelEdge: paint('metal', 0xe6edf5),
    handleWood: paint('timber', 0x7a4e2d),
    handleDark: paint('timber', 0x52321b),
  };

  // 1. Shallow ash-grey glazed stoneware round pie dish grounded flush at gy = 0
  buildGreyStonewarePieDish(g, pal, isLod1);

  // 2. Plump golden lattice-woven onion meatpie with quarter-wedge cutaway & thyme
  buildCrispyOnionMeatpie(g, pal, isLod1);

  // 3. Forged metal triangular pie server with riveted timber handle
  buildPieServer(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.174, y: 0.084, z: 0.15 }),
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
  name: '酥皮洋葱肉派',
  nameEn: 'Crispy Onion Meatpie',
  lore: '浅口灰陶圆派盘盛装一整枚金黄鼓胀的编织酥皮肉派，切开四分之一角露出热气腾腾的焦糖洋葱碎牛肉馅与浓郁油亮肉汁，酥皮表面刷蛋液焦香光泽并缀以新鲜百里香枝，盘侧配有锻钢木柄派铲。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'pie', 'meatpie', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'translucent_crystal', 'matte_organic', 'baked_pastry', 'foliage_herb', 'timber_oak', 'metallic_forged']),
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
