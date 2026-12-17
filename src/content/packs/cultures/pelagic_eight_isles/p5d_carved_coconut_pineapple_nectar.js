/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p5d_carved_coconut_pineapple_nectar.js
 * Session 5 Phase 5 (Wave P5F05 / Seat neon02) standalone Culinary V3.2 module:
 * `c3_pi_dish_carved_coconut_pineapple_nectar` (pack_c3_culture_pelagic_eight_isles).
 *
 * Sculpted Carved Coconut-Goblet Chilled Pineapple-Coconut Nectar
 * (`雕花椰壳盏冰镇凤梨椰乳饮` / `Carved Coconut-Goblet Chilled Pineapple-Coconut Nectar`):
 * - Square woven pandanus-palm coaster mat with basketweave texture and braided
 *   cup cradle grounded strictly flush at y = 0 (`matte_voxel`).
 * - Rounded dark-brown coconut shell goblet sculpted with a 360-degree carved
 *   pelagic wave-scroll motif in pale sanded shell ivory and a crisp snowy-white
 *   coconut-meat inner lip (`matte_voxel`).
 * - Filled with chilled golden pineapple-coconut nectar and translucent ice cubes
 *   (`translucent_crystal`).
 * - Garnished with a notched fresh pineapple wedge on the rim, a slanted segmented
 *   bamboo straw, a glossy tropical red hibiscus blossom (`glazed_ceramic`) with
 *   emerald leaves, and a decorative island shell on the mat corner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_pi_dish_carved_coconut_pineapple_nectar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_pelagic_eight_isles';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 42;
const GRID_D = 50;

const CUP_X = 25;
const CUP_Z = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '雕花椰壳盏冰镇凤梨椰乳饮',
  nameEn: 'Carved Coconut-Goblet Chilled Pineapple-Coconut Nectar',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.132 }),
  serving: Object.freeze({ portions: 1, style: 'carved_coconut_coaster_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['coconut', 'pineapple', 'nectar', 'tropical', 'pelagic', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.23, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.23, 0.22]),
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
 * Stamps the woven pandanus-palm coaster mat grounded strictly flush at gy = 0
 * plus a braided palm-fiber cradle ring supporting the rounded coconut shell.
 */
function buildWovenPalmCoaster(g, pal) {
  const minX = 7;
  const maxX = 48;
  const minZ = 7;
  const maxZ = 42;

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

        const isBorder = x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1 || cornerDist > 3.6;
        // Criss-cross basketweave strips on top surface
        const weaveBand = ((x >> 1) + (z >> 1)) & 1;
        const isGap = (x % 2 === 0 && z % 2 === 0 && y === 2);
        let col;
        if (y === 0 || isBorder || isGap) {
          col = pal.palmDark(x, y, z);
        } else {
          col = weaveBand === 0 ? pal.palmLight(x, y, z) : pal.palmBase(x, y, z);
        }
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Braided palm-cord cradle ring under the coconut shell (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 8.8 : (y === 4 ? 8.4 : 7.6);
    const rIn = 5.6;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CUP_X + dx;
        const z = CUP_Z + dz;
        const ang = Math.atan2(dz, dx);
        const braid = Math.sin(ang * 10 + y * 1.4) > 0;
        const col = braid ? pal.palmLight(x, y, z) : pal.palmDark(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the rounded coconut shell goblet (gy = 3..24).
 */
function coconutRadiusAt(y) {
  const cy = 14.0;
  const dy = (y - cy) / 11.4;
  const base = Math.sqrt(Math.max(0.08, 1 - dy * dy));
  return 10.6 * base;
}

/**
 * Sculpts the wave-carved coconut shell goblet, snowy coconut meat inner lip,
 * golden pineapple-coconut nectar, and chilled translucent ice cubes.
 */
function buildCarvedCoconutCup(g, pal) {
  const nectarTopY = 21;

  for (let y = 3; y <= 24; y += 1) {
    const rOut = coconutRadiusAt(y);
    const rIn = y <= 5 ? -1 : Math.max(0, rOut - 1.9);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CUP_X + dx;
        const z = CUP_Z + dz;

        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          // Crisp snowy-white coconut meat inner liner visible near the cut lip (gy = 21..24)
          if (y >= 21 && r <= rIn + 0.85) {
            setSafe(g, x, y, z, pal.cocoMeat(x, y, z), 'matte_voxel');
            continue;
          }
          // Carved pelagic ocean-wave band wrapping around mid-belly (gy = 10..19)
          const waveY = 14.5 + Math.sin(ang * 5) * 2.2 + Math.cos(ang * 10) * 0.7;
          const isWaveCrest = y >= 10 && y <= 19 && Math.abs(y - waveY) < 0.85 && r >= rOut - 1.05;
          const isWaveBorder = (y === 9 || y === 20) && Math.abs(Math.sin(ang * 12)) > 0.35 && r >= rOut - 0.95;

          let col;
          if (isWaveCrest || isWaveBorder) {
            col = pal.cocoCarved(x, y, z);
          } else if (y === 24) {
            col = pal.cocoEdge(x, y, z);
          } else {
            const fiber = hash3(x, y >> 1, z);
            col = fiber > 0.68 ? pal.cocoLight(x, y, z) : (fiber < 0.25 ? pal.cocoDark(x, y, z) : pal.cocoBase(x, y, z));
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        } else if (y <= nectarTopY) {
          // Chilled golden pineapple-coconut nectar
          const h = hash3(x, y, z);
          if (y >= nectarTopY - 1) {
            const swirl = Math.sin(dx * 0.55 + dz * 0.45);
            const col = swirl > 0.6
              ? pal.nectarCream(x, y, z)
              : (h > 0.6 ? pal.nectarBright(x, y, z) : pal.nectarGold(x, y, z));
            setSafe(g, x, y, z, col, 'translucent_crystal');
          } else {
            setSafe(g, x, y, z, pal.nectarDeep(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }

  // Two translucent chilled ice cubes bobbing on the nectar surface (gy = 20..22)
  const cubes = [
    { cx: CUP_X - 3, cz: CUP_Z + 2 },
    { cx: CUP_X + 2, cz: CUP_Z - 3 },
  ];
  for (const cb of cubes) {
    for (let y = 20; y <= 22; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const x = cb.cx + dx;
          const z = cb.cz + dz;
          setSafe(g, x, y, z, y === 22 ? pal.iceBright(x, y, z) : pal.iceTint(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts the fresh cut pineapple wedge notched onto the right rim (+X),
 * slanted segmented bamboo drinking straw, and tropical crimson hibiscus flower.
 */
function buildTropicalGarnishes(g, pal) {
  // 1. Fresh cut golden pineapple wedge perched on +X rim (gy = 21..30)
  const px = CUP_X + 8;
  const pz = CUP_Z;
  for (let dx = -2; dx <= 7; dx += 1) {
    for (let dy = 0; dy <= 8; dy += 1) {
      // Fan-shaped wedge radiating from notch near (px - 2, 22)
      const relX = dx + 2;
      const relY = dy;
      const r = Math.hypot(relX, relY);
      const ang = Math.atan2(relY, relX);
      if (r < 1.5 || r > 8.6 || ang < 0.12 || ang > 1.25) continue;

      for (let dz = -1; dz <= 1; dz += 1) {
        const x = px + dx;
        const y = 22 + dy;
        const z = pz + dz;
        if (r > 7.3) {
          // Textured golden-brown pineapple rind
          const isEye = ((dx + dy) & 1) === 0;
          setSafe(g, x, y, z, isEye ? pal.pineRindDark(x, y, z) : pal.pineRindGold(x, y, z), 'matte_voxel');
        } else {
          // Juicy sunny-gold pineapple flesh
          const isCore = r < 3.0;
          const col = isCore ? pal.nectarCream(x, y, z) : pal.pineFlesh(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
  // Two spiky emerald pineapple crown leaves jutting off top of wedge (gy = 29..33)
  for (let s = 0; s <= 4; s += 1) {
    setSafe(g, px + 4 + s, 29 + s, pz, pal.leafBright(px + 4 + s, 29 + s, pz), 'matte_voxel');
    setSafe(g, px + 2 + Math.round(s * 0.5), 30 + s, pz - 1, pal.leafDark(px + 2, 30 + s, pz - 1), 'matte_voxel');
  }

  // 2. Slanted segmented bamboo drinking straw rising out toward -X, -Z (gy = 19..38)
  for (let s = 0; s <= 20; s += 1) {
    const bx = CUP_X - 2 - Math.round(s * 0.42);
    const by = 19 + s;
    const bz = CUP_Z - 2 - Math.round(s * 0.25);
    const isNode = s % 6 === 0;
    const col = isNode ? pal.bambooNode(bx, by, bz) : pal.bambooShaft(bx, by, bz);
    setSafe(g, bx, by, bz, col, 'matte_voxel');
    setSafe(g, bx + 1, by, bz, pal.bambooLight(bx + 1, by, bz), 'matte_voxel');
    setSafe(g, bx, by, bz + 1, col, 'matte_voxel');
  }

  // 3. Vibrant tropical crimson hibiscus blossom & emerald leaves at front-left rim (gy = 21..27)
  const fx = CUP_X - 6;
  const fy = 24;
  const fz = CUP_Z + 7;
  // Two glossy dark-green tropical leaves behind flower
  const leaves = [
    [-2, -1, -1], [-3, 0, -1], [-4, 1, -1], [-3, 1, 0],
    [2, -2, 0], [3, -2, 1], [4, -1, 1], [3, -1, 0],
  ];
  for (const [dx, dy, dz] of leaves) {
    setSafe(g, fx + dx, fy + dy, fz + dz, pal.leafDark(fx + dx, fy + dy, fz + dz), 'matte_voxel');
  }
  // Five-petal crimson hibiscus bloom (glazed_ceramic for waxy floral luster)
  for (let p = 0; p < 5; p += 1) {
    const pa = (p / 5) * Math.PI * 2 + 0.3;
    for (let rad = 1; rad <= 3; rad += 1) {
      const pdx = Math.round(Math.cos(pa) * rad);
      const pdy = Math.round(Math.sin(pa) * rad);
      const pdz = rad >= 3 ? 1 : 0;
      const x = fx + pdx;
      const y = fy + pdy;
      const z = fz + pdz;
      const col = rad === 1 ? pal.hibiscusDeep(x, y, z) : pal.hibiscusBright(x, y, z);
      setSafe(g, x, y, z, col, 'glazed_ceramic');
      setSafe(g, x, y, z + 1, pal.hibiscusBright(x, y, z + 1), 'glazed_ceramic');
    }
  }
  // Golden yellow hibiscus stamen center
  setSafe(g, fx, fy, fz + 2, pal.stamenGold(fx, fy, fz + 2), 'glazed_ceramic');
  setSafe(g, fx, fy + 1, fz + 2, pal.stamenGold(fx, fy + 1, fz + 2), 'glazed_ceramic');

  // 4. Small decorative island pearl cowrie shell & fresh pineapple cube on front-right mat corner (gy = 3..6)
  const shX = 41;
  const shZ = 34;
  for (let dy = 0; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx / 3.1, dy / 2.2, dz / 2.1) > 1.0) continue;
        const x = shX + dx;
        const y = 3 + dy;
        const z = shZ + dz;
        const col = (dy === 2 && Math.abs(dz) === 0) ? pal.shellStripe(x, y, z) : pal.shellPearl(x, y, z);
        setSafe(g, x, y, z, col, 'glazed_ceramic');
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

  const pal = {
    palmBase: paint('timber', 0xb89658),
    palmLight: paint('plaster', 0xd9be82),
    palmDark: paint('timber', 0x7d6032),

    cocoBase: paint('timber', 0x5c361d),
    cocoLight: paint('timber', 0x7a4b2a),
    cocoDark: paint('timber', 0x381e0e),
    cocoEdge: paint('timber', 0x8f623d),
    cocoCarved: paint('plaster', 0xd6bc94),
    cocoMeat: paint('plaster', 0xf7f2e6),

    nectarGold: paint('glaze', 0xf2b51d),
    nectarBright: paint('glaze', 0xffd740),
    nectarCream: paint('plaster', 0xfaefc0),
    nectarDeep: paint('glaze', 0xb8760b),

    iceBright: paint('glaze', 0xe6f8ff),
    iceTint: paint('glaze', 0xb5e2f5),

    pineFlesh: paint('glaze', 0xffcc26),
    pineRindGold: paint('timber', 0xb5791b),
    pineRindDark: paint('timber', 0x6b4310),

    bambooShaft: paint('timber', 0x7ea646),
    bambooLight: paint('plaster', 0xa7c96b),
    bambooNode: paint('timber', 0x4f6b28),

    leafDark: paint('plaster', 0x246b31),
    leafBright: paint('plaster', 0x44993f),

    hibiscusBright: paint('glaze', 0xe62e46),
    hibiscusDeep: paint('glaze', 0x9e1529),
    stamenGold: paint('glaze', 0xffd233),

    shellPearl: paint('glaze', 0xf5ece0),
    shellStripe: paint('glaze', 0xc98a5b),
  };

  // 1. Woven pandanus-palm coaster mat grounded flush at gy = 0
  buildWovenPalmCoaster(g, pal);

  // 2. Wave-carved coconut shell goblet with chilled pineapple-coconut nectar
  buildCarvedCoconutCup(g, pal);

  // 3. Fresh pineapple wedge, slanted bamboo straw, crimson hibiscus & island shell
  buildTropicalGarnishes(g, pal);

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
  min: Object.freeze({ x: -0.126, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.126, y: 0.24, z: 0.108 }),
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
  name: '雕花椰壳盏冰镇凤梨椰乳饮',
  nameEn: 'Carved Coconut-Goblet Chilled Pineapple-Coconut Nectar',
  lore: '以精雕海浪纹老椰壳为盏、露兜草编织方垫承托的海岛消暑甘饮。盛满冰镇金黄凤梨椰乳蜜饮，杯沿斜插鲜凤梨切角、青竹吸管与热带红朱槿花。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'coconut', 'pineapple', 'nectar', 'pelagic']),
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
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'glazed_ceramic']),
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
