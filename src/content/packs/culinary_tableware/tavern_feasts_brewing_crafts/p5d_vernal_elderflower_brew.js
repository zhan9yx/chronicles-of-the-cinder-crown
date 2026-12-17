/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p5d_vernal_elderflower_brew.js
 * Session 5 Phase 5 (Wave P5F09 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_vernal_elderflower_brew` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Vernal Elderflower Cask Brew
 * (`春酿接骨木酒` / `Vernal Elderflower Cask Brew`):
 * - Carved pale-oak tabletop cradle stand with saddle notches, stretcher rails,
 *   brass bolts, and a drip catch grounded flush at y = 0 across both LOD0 and
 *   LOD1 (`matte_voxel` + `metallic_forged`).
 * - Horizontal pale honey-oak brewing cask bound with four forged-brass hoops,
 *   a brass-ringed top bung, an embedded circular emerald-green glass sight
 *   window in the front cask head, and a forged-brass spigot tap with T-valve
 *   (`matte_voxel` + `metallic_forged` + `translucent_crystal`).
 * - Adorned along the upper hoop with sculpted creamy-white vernal elderflower
 *   blossom clusters and fresh spring leaves (`matte_voxel`).
 * - Accompanied beside the tap by a brass-banded carved oak tasting mug with
 *   glazed interior brimming with limpid golden elderflower brew and a tiny
 *   floating blossom (`matte_voxel` + `glazed_ceramic` + `translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_vernal_elderflower_brew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 30;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '春酿接骨木酒',
  nameEn: 'Vernal Elderflower Cask Brew',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.048 }),
  serving: Object.freeze({ portions: 4, style: 'tabletop_oak_brew_cask' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'cask', 'elderflower', 'brewing', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.16, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.16, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_spigot_valve',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.072, 0.078, 0]),
    minAngleRad: 0,
    maxAngleRad: 1.57,
    description: 'Forged-brass spigot T-handle valve mounted on the front cask tap',
  }),
]);

/**
 * Sculpts the carved oak tabletop cradle stand with saddle notches, stretcher
 * rails, and brass bolts grounded strictly flush at gy = 0..8.
 */
function buildOakCradleStand(g, pal) {
  const cz = 24;
  // Two curved saddle-notched oak trestle legs at x = 15..17 and x = 33..35
  for (const xBase of [15, 33]) {
    for (let x = xBase; x <= xBase + 2; x += 1) {
      for (let z = 14; z <= 34; z += 1) {
        const dz = Math.abs(z - cz);
        // Saddle curve cradling the barrel belly
        const maxH = dz <= 5 ? 5 : Math.min(9, 4 + Math.round((dz - 4) * 0.85));
        for (let y = 0; y <= maxH; y += 1) {
          // Arch cutout under the middle of each trestle leg (gy = 0..2, |dz| <= 4)
          if (y <= 2 && dz <= 4) continue;
          const isBolt = y === 3 && (dz === 7 || dz === 8) && (x === xBase || x === xBase + 2);
          if (isBolt) {
            g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
          } else {
            const col = y === 0 ? pal.standDark(x, y, z) : pal.standWood(x, y, z);
            g.set(x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // Two longitudinal oak stretcher rails tying the cradle together (x = 13..37, gy = 1..3)
  for (const rz of [16, 32]) {
    for (let x = 13; x <= 37; x += 1) {
      for (let y = 1; y <= 3; y += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const z = rz + dz;
          const isEndCap = (x === 13 || x === 37) && y === 2 && dz === 0;
          g.set(x, y, z, isEndCap ? pal.brassMain(x, y, z) : pal.standDark(x, y, z), isEndCap ? 'metallic_forged' : 'matte_voxel');
        }
      }
    }
  }

  // Grounded oak foot pads under the stretcher ends (gy = 0)
  for (const xPad of [15, 16, 17, 33, 34, 35]) {
    for (let z = 14; z <= 19; z += 1) {
      g.set(xPad, 0, z, pal.standDark(xPad, 0, z), 'matte_voxel');
    }
    for (let z = 29; z <= 34; z += 1) {
      g.set(xPad, 0, z, pal.standDark(xPad, 0, z), 'matte_voxel');
    }
  }
}

/**
 * Sculpts the pale honey-oak brewing cask with four riveted brass hoops,
 * embedded emerald-green glass sight window, forged-brass spigot tap, and
 * vernal elderflower blossom clusters.
 */
function buildOakCaskSightWindowAndTap(g, pal) {
  const cx = 25;
  const cy = 14.5;
  const cz = 24;
  const xMin = 11;
  const xMax = 39;
  const halfLen = (xMax - xMin) / 2;

  // 1. Horizontal pale honey-oak barrel body with curved bilge & brass hoops
  for (let x = xMin; x <= xMax; x += 1) {
    const nx = (x - cx) / halfLen; // -1 .. +1
    const rOuter = 8.4 + (1 - nx * nx) * 1.85;
    const isHoop = x === 13 || x === 19 || x === 31 || x === 37;
    const isEndHead = x === xMin || x === xMax;
    const isEndChime = x === xMin + 1 || x === xMax - 1;

    for (let y = 4; y <= 26; y += 1) {
      for (let z = 13; z <= 35; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const r = Math.hypot(dy, dz);
        const effR = isHoop ? rOuter + 0.45 : rOuter;
        if (r > effR) continue;

        if (isEndHead) {
          // Front cask head (x = xMax): embedded circular emerald-green glass sight window in upper half
          const winDist = Math.hypot(y - (cy + 2.2), dz);
          if (x === xMax && winDist <= 3.6) {
            if (winDist >= 2.75) {
              // Circular brass sight-window bezel
              g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
            } else {
              // Translucent emerald-green glass sight window showing golden-emerald elderflower brew
              const glint = (y > cy + 2.6 && dz < 0);
              const col = glint ? pal.emeraldGlassBright(x, y, z) : pal.emeraldGlassDeep(x, y, z);
              g.set(x, y, z, col, 'translucent_crystal');
            }
            continue;
          }
          // Recessed wooden barrel head planks
          const plankSeam = (Math.abs(z - cz) % 3 === 0);
          g.set(x, y, z, plankSeam ? pal.oakSeam(x, y, z) : pal.oakHead(x, y, z), 'matte_voxel');
        } else if (r >= rOuter - 1.45 || isEndChime) {
          if (isHoop && r >= rOuter - 0.55) {
            const rivet = Math.abs(Math.sin(Math.atan2(dy, dz) * 6)) > 0.94;
            g.set(x, y, z, rivet ? pal.brassBright(x, y, z) : pal.brassMain(x, y, z), 'metallic_forged');
          } else {
            const ang = Math.atan2(dy, dz);
            const staveIdx = Math.floor((ang + Math.PI) * 5.5);
            const isSeam = Math.abs(((ang + Math.PI) * 5.5) - staveIdx - 0.5) > 0.44;
            const col = isSeam
              ? pal.oakSeam(x, y, z)
              : ((staveIdx & 1) === 0 ? pal.oakLight(x, y, z) : pal.oakHoney(x, y, z));
            g.set(x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 2. Top oak bung stopper with brass collar ring (x = 24..26, z = 23..25, gy = 25..26)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const gx = cx + dx;
      const gz = cz + dz;
      const isCollar = Math.abs(dx) === 1 || Math.abs(dz) === 1;
      g.set(gx, 25, gz, isCollar ? pal.brassMain(gx, 25, gz) : pal.oakSeam(gx, 25, gz), isCollar ? 'metallic_forged' : 'matte_voxel');
    }
  }
  g.set(cx, 26, cz, pal.oakHead(cx, 26, cz), 'matte_voxel');

  // 3. Forged-brass spigot tap protruding from lower front head (x = 40..46, gy = 9..14, cz = 24)
  // Brass mounting flange at x = 40
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(40, 11 + dy, cz + dz, pal.brassMain(40, 11 + dy, cz + dz), 'metallic_forged');
    }
  }
  // Horizontal brass tap barrel (x = 41..46, gy = 11)
  for (let x = 41; x <= 46; x += 1) {
    g.set(x, 11, cz, pal.brassBright(x, 11, cz), 'metallic_forged');
    if (x <= 44) {
      g.set(x, 10, cz, pal.brassMain(x, 10, cz), 'metallic_forged');
    }
  }
  // Downward spout nozzle (x = 46, gy = 9..10)
  g.set(46, 10, cz, pal.brassMain(46, 10, cz), 'metallic_forged');
  g.set(46, 9, cz, pal.brassBright(46, 9, cz), 'metallic_forged');
  // Vertical T-handle valve stem & crossbar (x = 43, gy = 12..14, z = cz-2 .. cz+2)
  g.set(43, 12, cz, pal.brassMain(43, 12, cz), 'metallic_forged');
  g.set(43, 13, cz, pal.brassBright(43, 13, cz), 'metallic_forged');
  for (let dz = -2; dz <= 2; dz += 1) {
    g.set(43, 14, cz + dz, pal.brassBright(43, 14, cz + dz), 'metallic_forged');
  }

  // 4. Vernal elderflower white blossom clusters & fresh spring leaves draped along front-top hoop
  const flowerClusters = [
    { x: 31, y: 24, z: 21 },
    { x: 32, y: 23, z: 18 },
    { x: 30, y: 24, z: 27 },
    { x: 36, y: 23, z: 25 },
    { x: 20, y: 24, z: 20 },
  ];
  for (const fc of flowerClusters) {
    // Spring green leaves cradling the blossom umbel
    g.set(fc.x - 1, fc.y, fc.z - 1, pal.elderLeaf(fc.x - 1, fc.y, fc.z - 1), 'matte_voxel');
    g.set(fc.x + 1, fc.y, fc.z + 1, pal.elderLeafBright(fc.x + 1, fc.y, fc.z + 1), 'matte_voxel');
    g.set(fc.x, fc.y, fc.z - 1, pal.elderLeafBright(fc.x, fc.y, fc.z - 1), 'matte_voxel');
    // Creamy-white elderflower umbel florets with tiny golden pollen center
    g.set(fc.x, fc.y + 1, fc.z, pal.elderPollen(fc.x, fc.y + 1, fc.z), 'matte_voxel');
    g.set(fc.x - 1, fc.y + 1, fc.z, pal.elderWhite(fc.x - 1, fc.y + 1, fc.z), 'matte_voxel');
    g.set(fc.x + 1, fc.y + 1, fc.z, pal.elderWhite(fc.x + 1, fc.y + 1, fc.z), 'matte_voxel');
    g.set(fc.x, fc.y + 1, fc.z + 1, pal.elderCream(fc.x, fc.y + 1, fc.z + 1), 'matte_voxel');
  }
}

/**
 * Sculpts the companion brass-banded pale-oak tasting mug grounded strictly
 * flush at gy = 0..8 beside the tap, filled with limpid golden elderflower brew.
 */
function buildOakTastingMug(g, pal) {
  const mx = 51;
  const mz = 24;

  // 1. Small oak coaster saucer & mug body (gy = 0..8)
  for (let y = 0; y <= 8; y += 1) {
    const rOut = y === 0 ? 5.2 : (4.8 + (y / 8) * 0.6);
    const rIn = y <= 1 ? 0 : (rOut - 1.35);
    const isBand = y === 2 || y === 6;

    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = mx + dx;
        const gz = mz + dz;

        if (y === 0 || r >= rIn) {
          if (isBand && r >= rOut - 0.7) {
            g.set(gx, y, gz, pal.brassMain(gx, y, gz), 'metallic_forged');
          } else if (y >= 2 && r < rIn + 0.5) {
            // Glazed ceramic interior lining of the tavern mug
            g.set(gx, y, gz, pal.mugGlaze(gx, y, gz), 'glazed_ceramic');
          } else {
            const col = y === 0 ? pal.standDark(gx, y, gz) : pal.oakHoney(gx, y, gz);
            g.set(gx, y, gz, col, 'matte_voxel');
          }
        } else if (y >= 2 && y <= 7) {
          // Limpid golden-emerald elderflower brew (`translucent_crystal`)
          const col = y === 7 ? pal.brewGoldBright(gx, y, gz) : pal.brewGoldDeep(gx, y, gz);
          g.set(gx, y, gz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Tiny white elderflower blossom & green leaf floating atop the brew (gy = 8)
  g.set(mx, 8, mz, pal.elderPollen(mx, 8, mz), 'matte_voxel');
  g.set(mx - 1, 8, mz, pal.elderWhite(mx - 1, 8, mz), 'matte_voxel');
  g.set(mx + 1, 8, mz, pal.elderWhite(mx + 1, 8, mz), 'matte_voxel');
  g.set(mx, 8, mz + 1, pal.elderLeafBright(mx, 8, mz + 1), 'matte_voxel');

  // Curved oak mug handle on the +X side (x = 56..58, gy = 2..7, mz = 24)
  for (let y = 2; y <= 7; y += 1) {
    const isTopBottom = y === 2 || y === 7;
    if (isTopBottom) {
      g.set(56, y, mz, pal.oakLight(56, y, mz), 'matte_voxel');
      g.set(57, y, mz, pal.oakHoney(57, y, mz), 'matte_voxel');
    } else {
      g.set(58, y, mz, pal.oakHoney(58, y, mz), 'matte_voxel');
      g.set(58, y, mz + 1, pal.oakSeam(58, y, mz + 1), 'matte_voxel');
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
    standDark: paint('timber', 0x6b4b2a),
    standWood: paint('timber', 0x8f663b),

    oakLight: paint('timber', 0xd6b178),
    oakHoney: paint('timber', 0xc2985d),
    oakHead: paint('timber', 0xb88d52),
    oakSeam: paint('timber', 0x8a6536),

    brassMain: paint('metal', 0xc49231),
    brassBright: paint('metal', 0xe8bc52),

    emeraldGlassDeep: paint('glaze', 0x269969),
    emeraldGlassBright: paint('glaze', 0x5ee09f),

    brewGoldDeep: paint('glaze', 0xcfa029),
    brewGoldBright: paint('glaze', 0xf2d163),
    mugGlaze: paint('glaze', 0xe8e0cc),

    elderWhite: paint('plaster', 0xfcfbf5),
    elderCream: paint('plaster', 0xf2edd8),
    elderPollen: paint('plaster', 0xf2cf52),
    elderLeaf: paint('plaster', 0x367a41),
    elderLeafBright: paint('plaster', 0x54a85d),
  };

  // 1. Carved oak tabletop cradle stand grounded flush at gy = 0
  buildOakCradleStand(g, pal);

  // 2. Pale honey-oak cask with brass hoops, emerald glass sight window, spigot & elderflowers
  buildOakCaskSightWindowAndTap(g, pal);

  // 3. Brass-banded carved oak tasting mug brimming with elderflower brew
  buildOakTastingMug(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.144, y: 0, z: -0.072 }),
  max: Object.freeze({ x: 0.144, y: 0.162, z: 0.072 }),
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
  name: '春酿接骨木酒',
  nameEn: 'Vernal Elderflower Cask Brew',
  lore: '浅色橡木小酒桶稳坐于木质支架上，黄铜桶箍与前侧铜龙头泛着暖光，桶端嵌入翠绿琉璃视窗，桶身缀满仲春接骨木白花，旁配盛满清亮花酿的铜箍小木杯。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'beverage', 'cask', 'elderflower', 'brewing', 'tavern']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
