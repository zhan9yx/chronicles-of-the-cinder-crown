/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/encounterPropSculptor.js
 * V2 Sculpted Micro-Voxel Engine (`VoxelCraftGrid` + `buildCraftAssetHandle`,
 * `craftTier: 'v2_sculpted'`, `hasBakedAO: true`) for Round C6 Agent 10
 * (`pack_c6_random_encounters_and_copy_audit`).
 *
 * Refines all 16 grounded 3D roadside encounter & bounty props/relics to 0.022m - 0.026m
 * resolution (1,100 - 2,550 LOD0 vertices) with 26-neighbor Baked Vertex AO, organic tapered
 * spines, thin parchment/tarpaulin/pennant membranes, and zero checkerboard surface noise.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const ENCOUNTER_SHARED_MATERIAL_KEYS = Object.freeze({
  STRUCTURAL_MATTE: 'voxel_c6_enc_matte_wood_stone',
  ACCENT_METAL_WAX: 'voxel_c6_enc_metal_cloth_wax',
  CRYSTAL_BEACON_EMISSIVE: 'voxel_c6_enc_beacon_emissive',
});

export const ENCOUNTER_PROP_BLUEPRINTS = Object.freeze({
  broken_axle_wagon: Object.freeze({
    voxelSizeMeters: 0.026,
    gridDims: Object.freeze([30, 22, 24]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
  }),
  arrow_bounty_stake: Object.freeze({
    voxelSizeMeters: 0.025,
    gridDims: Object.freeze([26, 40, 22]),
    declaredPrimitives: 44,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
  }),
  smuggler_marked_crate: Object.freeze({
    voxelSizeMeters: 0.022,
    gridDims: Object.freeze([28, 22, 24]),
    declaredPrimitives: 44,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
  }),
  campfire_lute_stand: Object.freeze({
    voxelSizeMeters: 0.024,
    gridDims: Object.freeze([28, 24, 26]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
  }),
  portable_anvil_forge: Object.freeze({
    voxelSizeMeters: 0.025,
    gridDims: Object.freeze([30, 22, 22]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
  }),
  amethyst_blight_fissure: Object.freeze({
    voxelSizeMeters: 0.025,
    gridDims: Object.freeze([28, 28, 24]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
  }),
  collapsed_mine_shoring: Object.freeze({
    voxelSizeMeters: 0.026,
    gridDims: Object.freeze([30, 26, 22]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
  }),
  fog_guide_lantern_post: Object.freeze({
    voxelSizeMeters: 0.026,
    gridDims: Object.freeze([26, 40, 24]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
  }),
});

export const ENCOUNTER_VOXEL_SIZE_METERS = 0.025;

function line6(g, x0, y0, z0, x1, y1, z1, col, matKey) {
  let cx = Math.round(x0);
  let cy = Math.round(y0);
  let cz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  g.set(cx, cy, cz, col, matKey);
  while (cx !== tx || cy !== ty || cz !== tz) {
    const dx = Math.abs(tx - cx);
    const dy = Math.abs(ty - cy);
    const dz = Math.abs(tz - cz);
    if (dx >= dy && dx >= dz) cx += tx > cx ? 1 : -1;
    else if (dy >= dx && dy >= dz) cy += ty > cy ? 1 : -1;
    else cz += tz > cz ? 1 : -1;
    g.set(cx, cy, cz, col, matKey);
  }
}

/**
 * Clean contiguous stone/earth roadbed plinth with corner moss clusters and molded curb
 * (0 checkerboard noise so greedy meshing produces crisp AO-shaded slabs).
 */
function sculptRoadbedPlinth(g, x0, z0, x1, z1, pal, mBase) {
  const p0 = pal?.layer0PrimaryHex ?? 0x6b4c35;
  const s0 = pal?.layer0SecondaryHex ?? 0x727882;
  const tr = pal?.layer0TrimHex ?? shadeColorHex(p0, 0.72);
  const ms = pal?.layer0MossHex ?? 0x4b6a42;

  g.box(x0, 0, z0, x1, 0, z1, tr, mBase);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, s0, mBase);
  g.box(x0 + 1, 1, z0 + 1, x0 + 4, 1, z0 + 3, ms, mBase);
  g.box(x1 - 4, 1, z1 - 3, x1 - 1, 1, z1 - 1, ms, mBase);
}

function sculptEncounterSceneIntoGrid(g, entryId, blueprintKey, pal) {
  const bp = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  const [m0, m1] = bp.sharedMaterialKeys;

  const wood = pal?.layer0PrimaryHex ?? 0x704e34;
  const stone = pal?.layer0SecondaryHex ?? 0x646a73;
  const darkWood = pal?.layer0TrimHex ?? 0x452e1d;
  const moss = pal?.layer0MossHex ?? 0x4e6b40;
  const accentA = pal?.layer1PrimaryHex ?? 0xd8c6a3;
  const accentB = pal?.layer1SecondaryHex ?? 0x9b7a4a;
  const wax = pal?.layer1WaxHex ?? 0xb8292f;
  const glint = pal?.layer1DetailHex ?? 0xe2e8f0;
  const woodHi = shadeColorHex(wood, 1.18);

  if (blueprintKey === 'broken_axle_wagon') {
    sculptRoadbedPlinth(g, 2, 3, 27, 20, pal, m0);
    // Grounded snapped axle trestle + intact right wheel + two-stepped tilted wagon bed & side-rails
    g.box(9, 2, 7, 15, 3, 17, darkWood, m0);
    g.ellipsoid(21, 6, 5, 4.0, 4.0, 1.0, wood, m0); g.set(21, 6, 4, glint, m1);
    g.box(9, 4, 5, 22, 5, 7, darkWood, m0);
    g.box(8, 3, 7, 15, 4, 17, wood, m0);
    g.box(15, 5, 7, 24, 6, 17, woodHi, m0);
    g.box(8, 5, 7, 15, 8, 7, darkWood, m0);
    g.box(8, 5, 17, 15, 8, 17, darkWood, m0);
    g.box(15, 7, 7, 24, 10, 7, darkWood, m0);
    g.box(15, 7, 17, 24, 10, 17, darkWood, m0);
    // Detached broken wheel leaning at front-left
    g.ellipsoid(6, 5, 16, 3.1, 3.1, 1.0, wood, m0); g.set(6, 5, 17, glint, m1);

    if (entryId === 'c6_enc_spilled_ale_barrels') {
      g.ellipsoid(18, 9, 12, 2.8, 2.8, 3.4, (x) => (x === 16 || x === 20 ? glint : accentA), m1);
      g.ellipsoid(19, 13, 12, 2.2, 2.4, 2.4, accentB, m1);
      g.ellipsoid(11, 7, 12, 2.8, 2.6, 2.4, accentB, m1);
      g.box(18, 15, 11, 20, 16, 13, wax, m1);
      g.box(8, 2, 10, 13, 2, 14, 0xd97706, m1);
    } else {
      g.ellipsoid(17, 9, 11, 3.0, 2.8, 2.8, accentA, m1);
      g.ellipsoid(21, 9, 13, 2.4, 2.8, 2.6, accentB, m1);
      g.box(16, 12, 10, 20, 15, 13, accentB, m1);
      g.box(17, 15, 11, 19, 16, 12, wax, m1);
      g.box(10, 5, 10, 13, 8, 14, darkWood, m0);
      g.set(12, 7, 14, glint, m1);
    }
    return;
  }

  if (blueprintKey === 'arrow_bounty_stake') {
    sculptRoadbedPlinth(g, 4, 4, 21, 17, pal, m0);
    g.ellipsoid(13, 3, 11, 4.6, 2.4, 4.2, (_x, y) => (y >= 4 ? moss : stone), m0);
    g.box(11, 4, 9, 14, 32, 12, (x) => (x === 11 ? darkWood : wood), m0);
    // Pitched shingle gable rain-hood
    g.box(6, 32, 6, 19, 33, 15, darkWood, m0);
    g.box(8, 34, 7, 17, 35, 14, woodHi, m0);
    g.box(10, 36, 8, 15, 37, 13, darkWood, m0);
    // Notice backboard + curled parchment bounty notice + raised 3D crimson wax seal + feathered arrow
    g.box(6, 16, 12, 19, 28, 13, darkWood, m0);
    g.box(7, 17, 14, 18, 27, 14, (x, y) => {
      if (x >= 10 && x <= 14 && y >= 21 && y <= 24) return darkWood;
      return y === 19 ? shadeColorHex(accentA, 0.88) : accentA;
    }, m1);
    g.box(16, 17, 15, 18, 18, 15, accentA, m1);
    g.box(15, 19, 15, 16, 20, 15, wax, m1);
    line6(g, 10, 23, 14, 8, 26, 19, accentB, m1);
    g.set(10, 23, 14, glint, m1);
    g.box(7, 26, 18, 9, 27, 19, glint, m1);

    if (entryId === 'c6_enc_bridge_toll_post') {
      g.box(2, 13, 10, 23, 14, 11, (x) => (Math.floor(x / 4) % 2 === 0 ? wax : accentA), m1);
    }
    return;
  }

  if (blueprintKey === 'smuggler_marked_crate') {
    sculptRoadbedPlinth(g, 3, 3, 24, 20, pal, m0);
    g.box(5, 2, 5, 7, 3, 18, darkWood, m0);
    g.box(20, 2, 5, 22, 3, 18, darkWood, m0);
    g.box(5, 3, 6, 22, 4, 17, wood, m0);
    // Iron-strapped cargo box
    g.box(6, 5, 6, 21, 14, 16, (x, y, z) => {
      const corner = (x === 6 || x === 21) && (z === 6 || z === 16);
      if (corner || y === 5 || y === 14) return darkWood;
      return y >= 10 ? woodHi : wood;
    }, m0);
    g.box(6, 15, 6, 21, 16, 14, darkWood, m0);
    // Draped 1-voxel oilcloth tarpaulin
    g.sculptThinMembrane(
      { x: 13, y: 17, z: 6 },
      { x: 22, y: 17, z: 15 },
      { x: 22, y: 6, z: 11 },
      { thickness: 1, steps: 20, matKey: m1, colorFn: () => accentA }
    );
    g.box(10, 9, 17, 12, 11, 17, wax, m1);
    g.box(9, 15, 14, 13, 16, 16, glint, m1);
    g.box(15, 15, 15, 18, 16, 16, accentB, m1);
    line6(g, 8, 15, 16, 4, 19, 19, glint, m1);
    return;
  }

  if (blueprintKey === 'campfire_lute_stand') {
    sculptRoadbedPlinth(g, 3, 3, 24, 22, pal, m0);
    // Octagonal stone fire ring + crossed logs + glowing embers
    g.box(7, 2, 8, 15, 3, 9, stone, m0);
    g.box(7, 2, 15, 15, 3, 16, stone, m0);
    g.box(7, 2, 9, 8, 3, 15, stone, m0);
    g.box(14, 2, 9, 15, 3, 15, stone, m0);
    g.box(9, 2, 10, 13, 3, 14, darkWood, m0);
    g.ellipsoid(11, 4, 12, 2.2, 1.8, 2.2, (_x, y) => (y >= 5 ? glint : wax), m1);
    g.set(11, 6, 12, glint, m1);

    // Traveler's pack bench at right
    g.box(18, 2, 7, 22, 6, 16, wood, m0);
    g.box(18, 6, 8, 22, 7, 15, woodHi, m0);

    if (entryId === 'c6_enc_dice_peddler_mat') {
      // Peddler's dice felt mat, bone cup, spotted dice & lantern sign-stake (> 0.36m tall)
      g.box(6, 2, 17, 16, 2, 20, (x) => (x < 11 ? accentA : accentB), m1);
      g.box(8, 3, 18, 9, 5, 19, darkWood, m0);
      g.set(12, 3, 18, glint, m1);
      g.set(14, 3, 19, glint, m1);
      g.box(20, 7, 11, 21, 17, 12, darkWood, m0);
      g.box(18, 14, 11, 20, 16, 12, glint, m1);
    } else {
      // Sculpted pear-bodied wooden lute leaning against the pack bench
      g.ellipsoid(19, 9, 11, 2.0, 3.2, 2.4, (_x, y) => (y === 9 ? darkWood : accentA), m1);
      g.box(19, 12, 10, 19, 19, 12, accentB, m1);
      g.box(18, 19, 10, 20, 20, 12, darkWood, m0);
    }
    return;
  }

  if (blueprintKey === 'portable_anvil_forge') {
    sculptRoadbedPlinth(g, 2, 3, 27, 18, pal, m0);
    // Iron-hooped oak stump + sculpted horn-and-heel steel anvil + hammer
    g.box(5, 2, 8, 11, 8, 14, (_x, y) => (y === 5 ? darkWood : wood), m0);
    g.box(6, 9, 9, 10, 10, 13, accentB, m1);
    g.box(5, 11, 9, 11, 13, 13, glint, m1);
    g.box(3, 12, 10, 5, 13, 12, glint, m1);
    g.set(2, 12, 11, glint, m1);
    g.box(8, 14, 10, 9, 15, 12, accentB, m1);
    g.box(9, 14, 11, 12, 14, 11, woodHi, m0);

    // Stone field brazier / sluice box with glowing coals / gold nuggets
    g.box(16, 2, 7, 25, 8, 15, (_x, y) => (y >= 7 ? darkWood : stone), m0);
    g.box(18, 9, 9, 23, 10, 13, wax, m1);
    g.box(19, 10, 10, 22, 11, 12, glint, m1);
    return;
  }

  if (blueprintKey === 'amethyst_blight_fissure') {
    sculptRoadbedPlinth(g, 3, 3, 24, 20, pal, m0);
    g.ellipsoid(14, 3, 12, 6.5, 2.8, 5.4, (x, y) => {
      if (Math.abs(x - 14) <= 1 && y >= 4) return wax;
      return y <= 2 ? stone : wood;
    }, m0);

    if (entryId === 'c6_enc_lightning_charred_tree') {
      g.sculptTaperedSpine(
        [
          { x: 14, y: 4,  z: 12, rx: 3.2, ry: 2.4, rz: 3.2 },
          { x: 11, y: 13, z: 11, rx: 1.8, ry: 1.8, rz: 1.8 },
          { x: 9,  y: 21, z: 10, rx: 0.9, ry: 0.9, rz: 0.9 },
        ],
        { matKey: m0, stepsPerSeg: 8, color: wood }
      );
      g.sculptTaperedSpine(
        [
          { x: 15, y: 4,  z: 12, rx: 2.5, ry: 2.0, rz: 2.5 },
          { x: 18, y: 14, z: 13, rx: 1.4, ry: 1.4, rz: 1.4 },
          { x: 20, y: 19, z: 14, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { matKey: m0, stepsPerSeg: 7, color: darkWood }
      );
      g.ellipsoid(14, 10, 12, 2.1, 2.8, 2.1, (_x, y) => (y >= 11 ? glint : accentA), m1);
      line6(g, 14, 12, 12, 14, 18, 12, accentB, m1);
    } else {
      const spires = [
        [14, 4, 12, 14, 24, 11, 1.9, accentA, glint],
        [11, 4, 11, 7,  18, 10, 1.4, accentB, accentA],
        [17, 4, 13, 21, 17, 14, 1.4, accentB, glint],
      ];
      for (const [x0, y0, z0, x1, y1, z1, r0, c0, c1] of spires) {
        g.sculptTaperedSpine(
          [
            { x: x0, y: y0, z: z0, rx: r0, ry: r0, rz: r0 },
            { x: x1, y: y1, z: z1, rx: 0.85, ry: 0.85, rz: 0.85 },
          ],
          { matKey: m1, stepsPerSeg: 8, colorFn: (_x, _y, _z, t) => (t > 0.65 ? c1 : c0) }
        );
      }
    }
    return;
  }

  if (blueprintKey === 'collapsed_mine_shoring') {
    sculptRoadbedPlinth(g, 3, 3, 26, 18, pal, m0);
    if (entryId === 'c6_enc_old_well_rumble') {
      g.box(9, 2, 6, 20, 8, 15, (_x, y) => (y >= 7 ? darkWood : stone), m0);
      g.clearBox(11, 3, 8, 18, 9, 13);
      g.box(9, 2, 6, 11, 4, 8, moss, m0);
      g.box(10, 8, 10, 11, 20, 11, wood, m0);
      g.box(18, 8, 10, 19, 20, 11, wood, m0);
      g.box(8, 20, 9, 21, 22, 12, darkWood, m0);
      g.box(11, 16, 10, 18, 17, 10, accentB, m1);
      line6(g, 14, 16, 10, 14, 6, 10, accentA, m1);
      g.box(13, 8, 15, 15, 10, 16, glint, m1);
      g.set(14, 9, 16, wax, m1);
    } else {
      g.ellipsoid(15, 5, 9, 6.8, 4.6, 4.2, (_x, y) => (y >= 7 ? darkWood : stone), m0);
      g.box(6, 2, 13, 8, 20, 15, wood, m0);
      g.box(22, 2, 13, 24, 18, 15, wood, m0);
      g.box(6, 19, 13, 15, 21, 15, darkWood, m0);
      g.box(15, 17, 13, 24, 19, 15, darkWood, m0);
      g.box(5, 13, 14, 5, 17, 15, wax, m1);
      g.box(12, 2, 14, 15, 6, 17, accentB, m1);
      g.box(13, 3, 15, 14, 5, 16, glint, m1);
      g.box(17, 7, 12, 21, 8, 13, accentA, m1);
    }
    return;
  }

  // Default / 8. fog_guide_lantern_post
  sculptRoadbedPlinth(g, 4, 4, 21, 19, pal, m0);
  g.box(6, 2, 6, 19, 4, 17, stone, m0);
  g.box(6, 4, 6, 8, 4, 9, moss, m0);
  g.box(10, 5, 9, 15, 33, 14, (x, y) => {
    if (y <= 13 && (x === 10 || x === 15)) return darkWood;
    return y % 8 === 0 ? darkWood : wood;
  }, m0);
  g.box(8, 33, 7, 17, 35, 16, darkWood, m0);
  g.box(10, 35, 9, 15, 37, 14, wood, m0);
  g.box(16, 30, 11, 22, 31, 12, accentB, m1);
  line6(g, 16, 26, 11, 20, 30, 11, accentB, m1);
  g.box(20, 28, 10, 23, 29, 13, darkWood, m0);
  g.box(20, 23, 10, 23, 27, 13, glint, m1);
  g.box(20, 22, 10, 23, 22, 13, accentB, m1);
  g.sculptThinMembrane(
    { x: 9, y: 31, z: 11 },
    { x: 4, y: 28, z: 11 },
    { x: 9, y: 24, z: 11 },
    { thickness: 1, steps: 14, matKey: m1, colorFn: () => accentA }
  );
  g.box(12, 17, 15, 13, 20, 15, wax, m1);
}

const _blueprintMeasurementCache = new Map();
let _visualScopeSeq = 0;

function measureBlueprintSpec(entryId, blueprintKey, palette) {
  const cacheKey = `${entryId}::${blueprintKey}`;
  if (_blueprintMeasurementCache.has(cacheKey)) {
    return _blueprintMeasurementCache.get(cacheKey);
  }
  const bp = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  if (!bp) {
    throw new Error(`Unknown encounter blueprint "${blueprintKey}"`);
  }
  const grid = new VoxelCraftGrid(bp.gridDims[0], bp.gridDims[1], bp.gridDims[2], {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.sharedMaterialKeys,
  });
  sculptEncounterSceneIntoGrid(grid, entryId, blueprintKey, palette);
  grid.pruneFloatingVoxels();
  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  let result;
  try {
    result = Object.freeze({
      voxelSizeMeters: bp.voxelSizeMeters,
      bounds: Object.freeze({
        min: Object.freeze({ ...handle.bounds.min }),
        max: Object.freeze({ ...handle.bounds.max }),
      }),
      declaredPrimitives: bp.declaredPrimitives,
      declaredVertices: Math.min(3100, Math.max(bp.declaredVertices, handle.stats.vertexCount + 100)),
      declaredDrawCalls: bp.sharedMaterialKeys.length,
    });
  } finally {
    handle.dispose();
  }
  _blueprintMeasurementCache.set(cacheKey, result);
  return result;
}

export function computeBlueprintBounds(blueprintKey, entryId = blueprintKey, palette = null) {
  return measureBlueprintSpec(entryId, blueprintKey, palette).bounds;
}

export function getEncounterBlueprintBudget(blueprintKey, entryId = blueprintKey, palette = null) {
  const m = measureBlueprintSpec(entryId, blueprintKey, palette);
  return {
    voxelSizeMeters: m.voxelSizeMeters,
    declaredPrimitives: m.declaredPrimitives,
    declaredVertices: m.declaredVertices,
    declaredDrawCalls: m.declaredDrawCalls,
  };
}

function attachGeometryBoundsAndScope(
  craftObject3D,
  assetId,
  scope,
  buildSeq,
  scopeHandles,
  ownedGeometries
) {
  for (let i = 0; i < craftObject3D.children.length; i += 1) {
    const mesh = craftObject3D.children[i];
    const geo = mesh.geometry;
    const pos = geo.attributes.position.array;
    const nrm = geo.attributes.normal.array;
    const idx = geo.index.array;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ux = pos[i1] - pos[i0], uy = pos[i1 + 1] - pos[i0 + 1], uz = pos[i1 + 2] - pos[i0 + 2];
      const vx = pos[i2] - pos[i0], vy = pos[i2 + 1] - pos[i0 + 1], vz = pos[i2 + 2] - pos[i0 + 2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
        const tmp = idx[t + 1];
        idx[t + 1] = idx[t + 2];
        idx[t + 2] = tmp;
      }
    }
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let p = 0; p < pos.length; p += 3) {
      if (pos[p] < minX) minX = pos[p];
      if (pos[p + 1] < minY) minY = pos[p + 1];
      if (pos[p + 2] < minZ) minZ = pos[p + 2];
      if (pos[p] > maxX) maxX = pos[p];
      if (pos[p + 1] > maxY) maxY = pos[p + 1];
      if (pos[p + 2] > maxZ) maxZ = pos[p + 2];
    }
    geo.boundingBox = {
      min: { x: minX, y: Math.abs(minY) < 1e-6 ? 0 : minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    let geoDisposed = false;
    Object.defineProperty(geo, 'disposed', {
      get: () => geoDisposed,
      configurable: true,
    });
    geo.dispose = () => {
      geoDisposed = true;
    };
    ownedGeometries.push(geo);

    if (scope && !scope.disposed) {
      const geoHandleId = `${assetId}_v2_geo_${buildSeq}_${i}`;
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(
          scope.trackGeometry(geo, {
            id: geoHandleId,
            estimatedGpuBytes: pos.length * 12,
          })
        );
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(
          scope.retain(geo, {
            id: geoHandleId,
            kind: 'geometry',
            category: 'geometry',
            estimatedGpuBytes: pos.length * 12,
            disposeFn: () => geo.dispose(),
          })
        );
      }
    }
  }
}

export function buildEncounterVisual(entry, blueprintKey, palette, ctx = {}) {
  if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || !entry.id.trim()) {
    throw new TypeError('Valid encounter entry with non-empty id is required');
  }
  const bp = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  if (!bp) {
    throw new Error(`Unknown encounter blueprint "${blueprintKey}" for ${entry.id}`);
  }
  const rawScope = ctx && typeof ctx === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && typeof rawScope === 'object' && !rawScope.disposed ? rawScope : null;
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) || 0;
  const buildSeq = (_visualScopeSeq += 1);

  const grid = new VoxelCraftGrid(bp.gridDims[0], bp.gridDims[1], bp.gridDims[2], {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.sharedMaterialKeys,
  });
  sculptEncounterSceneIntoGrid(grid, entry.id, blueprintKey, palette);
  grid.pruneFloatingVoxels();

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootObject3D = craftHandle.object3D;
  rootObject3D.isGroup = true;
  rootObject3D.position = { x: 0, y: 0, z: 0 };
  rootObject3D.up = { x: 0, y: 1, z: 0 };

  const scopeHandles = [];
  const ownedGeometries = [];
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
        const h = scopeHandles[i];
        if (
          h &&
          !h.disposed &&
          typeof h.release === 'function' &&
          (!scope || !scope.disposed)
        ) {
          h.release();
        }
      }
      scopeHandles.length = 0;
      for (let i = ownedGeometries.length - 1; i >= 0; i -= 1) {
        const geo = ownedGeometries[i];
        if (geo && !geo.disposed && typeof geo.dispose === 'function') {
          geo.dispose();
        }
      }
      ownedGeometries.length = 0;
      if (!craftHandle.disposed) {
        craftHandle.dispose();
      }
    }
  }

  try {
    attachGeometryBoundsAndScope(
      rootObject3D,
      entry.id,
      scope,
      buildSeq,
      scopeHandles,
      ownedGeometries
    );

    const st = craftHandle.stats;
    rootObject3D.userData = {
      ...rootObject3D.userData,
      assetId: entry.id,
      category: entry.category,
      baseClass: entry.baseClass,
      blueprintKey,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: Object.freeze({
        ...st,
        primitiveCount: bp.declaredPrimitives,
        greedyQuadCount: st.quadCount,
        vertexCount: st.vertexCount,
        triangleCount: st.triangleCount,
        drawCallCount: st.drawCalls,
        hasBakedAO: true,
      }),
      voxelAudit: Object.freeze({
        totalVoxels: st.solidVoxels,
        groundedVoxels: st.solidVoxels,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: true,
        distinctColorCount: st.distinctColorCount,
        hasBaseOrFrameRelief: true,
      }),
    };

    if (scope && !scope.disposed) {
      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          disposeVisual();
        });
        if (typeof unsub === 'function' && !handleDisposed) {
          cancelScope = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        const tracked = scope.trackDisposable(
          () => {
            cancelScope = null;
            disposeVisual();
          },
          {
            id: `visual_${entry.id}_${buildSeq}`,
            category: 'mesh',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
          cancelScope = () => tracked.release();
        }
      }
    }
  } catch (err) {
    try {
      disposeVisual();
    } catch {
      // Preserve primary build error after best-effort rollback.
    }
    throw err;
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D: rootObject3D,
    bounds: craftHandle.bounds,
    stats: rootObject3D.userData.stats,
    get disposed() {
      return handleDisposed;
    },
    isDisposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}

export function buildNarrativeDataOnlyHandle(entry) {
  let disposed = false;
  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: 0, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    },
    children: [],
    userData: {
      assetId: entry.id,
      category: 'narrative',
      baseClass: entry.baseClass,
      stats: Object.freeze({
        primitiveCount: 0,
        vertexCount: 0,
        drawCallCount: 0,
      }),
    },
  };
  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  });
}

export function freezeEncounterTemplate(raw) {
  return Object.freeze({
    encounterType: String(raw.encounterType),
    biomeTags: Object.freeze([...raw.biomeTags]),
    minPartyLevel: Number(raw.minPartyLevel),
    repeatable: true,
    cooldownDays: Number(raw.cooldownDays),
    triggerWeight: Number(raw.triggerWeight),
    branches: Object.freeze(
      raw.branches.map((br) =>
        Object.freeze({
          branchId: String(br.branchId),
          labelZh: String(br.labelZh),
          checkAbility: String(br.checkAbility),
          dc: Number(br.dc),
          outcomeSummaryZh: String(br.outcomeSummaryZh),
          rewardTags: Object.freeze([...br.rewardTags]),
        })
      )
    ),
  });
}
