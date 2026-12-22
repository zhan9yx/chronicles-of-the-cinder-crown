/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_veinsilver_quench_notes.js
 * Session 5 Phase 5 (Wave P5F22 / Seat neon03) standalone Relic V3.2 module:
 * `c11_sty_veinsilver_quench_notes` (pack_c11_living_world_story_props_and_clues).
 *
 * Sculpted Veinsilver Quench Field Notes
 * (`青纹银手札` / `Veinsilver Quench Field Notes`):
 * - Open heat-scorched oiled-leather smithing notebook grounded flush at
 *   y = 0 across both LOD0 and LOD1, featuring charred deckle corners carved
 *   with `g.clear()`, hammered iron corner guards, a recessed spine gutter
 *   (`g.clear()`), and singed parchment spreads inked with snow-spring quench
 *   diagrams and anti-brittle tempering formulas (`parchment_aged` +
 *   `metallic_forged`).
 * - Hero trapezoidal trial-forged veinsilver ingot resting across the right
 *   page (`metallic_forged`), etched with branching luminous cyan-teal spirit
 *   veins (`emissive_glow`) and a carved assay-test notch (`g.clear()`).
 * - Companion smithing accents: a forged-iron brass-pivoted thickness caliper
 *   resting across the lower-left page (`metallic_forged`) and a small
 *   hollowed (`g.clear()`) crystal snow-spring quench-water vial at the
 *   back-right corner (`translucent_crystal` + `metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_veinsilver_quench_notes';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.010;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 18;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青纹银手札',
  nameEn: 'Veinsilver Quench Field Notes',
  category: 'relic',
  subCategory: 'story_clue_smithing_notes',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'scorched_leather_and_forged_veinsilver',
    accent: 'luminous_cyan_veins_and_crystal_vial',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'clue', 'smithing', 'veinsilver', 'notes', 'story_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.14, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.14, 0.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'veinsilver_trial_ingot',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.10, 0.08, 0.0]),
    description: 'Luminous cyan-veined veinsilver trial ingot weighting down the quench formula page',
  }),
]);

/**
 * Sculpts the open scorched-edge oiled-leather forge notebook covers, charred
 * notch along the front-right corner (`g.clear()`), and hammered iron corner
 * brackets grounded flush at y = 0..1.
 */
function buildScorchedLeatherCoverAndIronGuards(g, pal) {
  const xMin = 4;
  const xMax = 46;
  const zMin = 6;
  const zMax = 34;

  // 1. Open dark-chestnut leather boards with ember-scorched outer margins (y = 0..1)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const isSpine = x >= 24 && x <= 26;
      const isOuterEdge = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1;
      const scorchZone = (x >= 38 && z >= 27) || (x <= 8 && z >= 29);

      for (let y = 0; y <= 1; y += 1) {
        let col = pal.leatherMain(x, y, z);
        if (isSpine) {
          col = (z % 5 === 0) ? pal.leatherWarm(x, y, z) : pal.leatherDark(x, y, z);
        } else if (scorchZone) {
          col = (x >= 42 && z >= 31) ? pal.charBlack(x, y, z) : pal.scorchBrown(x, y, z);
        } else if (isOuterEdge) {
          col = pal.leatherDark(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // Carve a small ember-burnt notch on the extreme front-right corner via g.clear()
  const burntNotch = [
    [45, 34], [46, 34], [46, 33], [46, 32],
  ];
  for (const [bx, bz] of burntNotch) {
    g.clear(bx, 0, bz);
    g.clear(bx, 1, bz);
  }

  // 2. Hammered dark-iron corner guards on the 3 unburnt corners (y = 0..2)
  const corners = [
    [xMin, zMin, 1, 1],
    [xMin, zMax, 1, -1],
    [xMax, zMin, -1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let dx = 0; dx <= 3; dx += 1) {
      for (let dz = 0; dz <= 3; dz += 1) {
        if (dx + dz > 4) continue;
        const gx = cx + dx * sx;
        const gz = cz + dz * sz;
        g.set(gx, 0, gz, pal.ironDark(gx, 0, gz), 'metallic_forged');
        g.set(gx, 1, gz, pal.ironMain(gx, 1, gz), 'metallic_forged');
        if (dx <= 2 && dz <= 2) {
          const isRivet = dx === 1 && dz === 1;
          g.set(gx, 2, gz, isRivet ? pal.brassRivet(gx, 2, gz) : pal.ironMain(gx, 2, gz), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the arched soot-smudged & singed parchment pages, hollows the spine
 * valley (`g.clear()`), and draws the snow-spring quench schematic, heat-color
 * scale, and anti-brittle tempering margin formulas.
 */
function buildSingedPagesAndQuenchDiagrams(g, pal) {
  const zMin = 8;
  const zMax = 32;

  const pageTopY = (x) => {
    const dSpine = x <= 25 ? (25 - x) : (x - 25);
    if (dSpine <= 1) return 3;
    if (dSpine <= 3) return 4;
    if (dSpine <= 14) return 5;
    return 4;
  };

  // 1. Left and right heavy forge-parchment page blocks (y = 2..pageTopY)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 6; x <= 44; x += 1) {
      if (x === 25) continue;
      // Singed corner bite on lower-right page corner
      if (x >= 42 && z >= 30 && (x - 41) + (z - 29) >= 4) continue;

      const topY = pageTopY(x);
      const isSingedMargin =
        (x >= 40 && z >= 27) ||
        (x === 6 && z >= 25) ||
        (z === zMax && x >= 35);

      for (let y = 2; y <= topY; y += 1) {
        const isEdge = x === 6 || x === 44 || z === zMin || z === zMax;
        let col = pal.pageMid(x, y, z);
        if (isSingedMargin) {
          col = (x >= 42 && z >= 29) ? pal.charBlack(x, y, z) : pal.pageSinged(x, y, z);
        } else if (y === topY) {
          col = pal.pageTop(x, y, z);
        } else if (isEdge) {
          col = (y % 2 === 0) ? pal.pageEdge(x, y, z) : pal.pageMid(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // 2. Carve recessed central spine gutter via g.clear() along x = 25 (y = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      g.clear(25, y, z);
    }
  }
  for (let z = zMin + 1; z <= zMax - 1; z += 1) {
    g.set(25, 2, z, (z % 4 === 0) ? pal.pageEdge(25, 2, z) : pal.leatherDark(25, 2, z), 'leather_dark');
  }

  // 3. Left Page Upper Half: Snow-Spring Quenching Schematic (x = 9..22, z = 10..19)
  // Diagram frame box in soot ink
  for (let x = 9; x <= 22; x += 1) {
    const ty = pageTopY(x);
    g.set(x, ty, 10, pal.inkSoot(x, ty, 10), 'parchment_aged');
    g.set(x, ty, 19, pal.inkSoot(x, ty, 19), 'parchment_aged');
  }
  for (let z = 10; z <= 19; z += 1) {
    g.set(9, pageTopY(9), z, pal.inkSoot(9, pageTopY(9), z), 'parchment_aged');
    g.set(22, pageTopY(22), z, pal.inkSoot(22, pageTopY(22), z), 'parchment_aged');
  }
  // Swirling snow-spring quench bath in glacier-cyan ink (x = 11..20, z = 15..18)
  for (let z = 15; z <= 18; z += 1) {
    for (let x = 11; x <= 20; x += 1) {
      const ty = pageTopY(x);
      if (z === 15 && (x % 2 === 0)) {
        g.set(x, ty, z, pal.inkCyan(x, ty, z), 'parchment_aged');
      } else if (z >= 16) {
        g.set(x, ty, z, ((x + z) % 3 === 0) ? pal.inkCyanDeep(x, ty, z) : pal.inkCyan(x, ty, z), 'parchment_aged');
      }
    }
  }
  // Heated ingot icon dipping into the snow-spring bath (x = 14..17, z = 12..15)
  for (let z = 12; z <= 15; z += 1) {
    for (let x = 14; x <= 17; x += 1) {
      const ty = pageTopY(x);
      g.set(x, ty, z, z <= 13 ? pal.inkEmber(x, ty, z) : pal.inkSoot(x, ty, z), 'parchment_aged');
    }
  }

  // 4. Left Page Lower Half: Fire-Control Quench Chant & Margin Notes (x = 9..22, z = 21..30)
  for (let z = 21; z <= 29; z += 2) {
    for (let x = 9; x <= 21; x += 1) {
      if ((x + z) % 5 === 0) continue;
      const ty = pageTopY(x);
      const isRedNote = z === 21 && x >= 16;
      g.set(x, ty, z, isRedNote ? pal.inkEmber(x, ty, z) : pal.inkSoot(x, ty, z), 'parchment_aged');
    }
  }

  // 5. Right Page Margin Notes & Assay Tick Marks (z = 10..13 & z = 26..29)
  for (let z = 10; z <= 12; z += 2) {
    for (let x = 28; x <= 41; x += 1) {
      if ((x + z) % 4 === 0) continue;
      const ty = pageTopY(x);
      g.set(x, ty, z, (x <= 32) ? pal.inkEmber(x, ty, z) : pal.inkSoot(x, ty, z), 'parchment_aged');
    }
  }
  for (let z = 26; z <= 28; z += 2) {
    for (let x = 28; x <= 38; x += 1) {
      if ((x + z) % 4 === 0) continue;
      const ty = pageTopY(x);
      g.set(x, ty, z, pal.inkSoot(x, ty, z), 'parchment_aged');
    }
  }
}

/**
 * Sculpts the hero trial-forged Veinsilver Ingot resting on the right page
 * (`x = 29..42, z = 14..24, y = 5..11`), featuring hammered silver-steel bevels
 * (`metallic_forged`), branching luminous cyan-teal spirit veins (`emissive_glow`),
 * and a carved side assay-test notch (`g.clear()`).
 */
function buildVeinsilverTrialIngot(g, pal) {
  // Base y = 5..6 seating smoothly onto the arched right page, rising to crown y = 11
  for (let y = 5; y <= 11; y += 1) {
    const insetX = y <= 6 ? 0 : (y <= 8 ? 1 : (y <= 10 ? 2 : 3));
    const insetZ = y <= 6 ? 0 : (y <= 8 ? 1 : (y <= 10 ? 2 : 2));
    const x0 = 29 + insetX;
    const x1 = 42 - insetX;
    const z0 = 14 + insetZ;
    const z1 = 24 - insetZ;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Chamfer extreme ingot corners
        const isCorner = (x === x0 || x === x1) && (z === z0 || z === z1);
        if (isCorner && y >= 7) continue;

        const isBevelEdge = x === x0 || x === x1 || z === z0 || z === z1;
        let col = pal.silverMain(x, y, z);
        if (y === 11) {
          col = isBevelEdge ? pal.silverBright(x, y, z) : pal.silverMain(x, y, z);
        } else if (y <= 6) {
          col = pal.silverDark(x, y, z);
        } else if (isBevelEdge) {
          col = pal.silverBright(x, y, z);
        }
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Carve a small smith's chisel assay-test notch on the front ingot bevel via g.clear()
  g.clear(36, 9, 22);
  g.clear(36, 10, 22);
  g.clear(37, 9, 22);
  // Exposed glowing veinsilver core right inside the carved assay notch
  g.set(36, 9, 21, pal.veinCore(36, 9, 21), 'emissive_glow');
  g.set(37, 9, 21, pal.veinCyan(37, 9, 21), 'emissive_glow');
  g.set(36, 10, 21, pal.veinCore(36, 10, 21), 'emissive_glow');

  // Branching luminous cyan-teal spirit veins across the top crown (y = 11) & upper bevels (y = 9..10)
  const topVeins = [
    [32, 11, 18], [33, 11, 18], [34, 11, 19], [35, 11, 19], [36, 11, 18],
    [37, 11, 18], [38, 11, 19], [39, 11, 19],
    // Upper fork
    [34, 11, 17], [35, 11, 16], [36, 11, 16],
    // Lower fork leading toward the assay notch
    [36, 11, 20], [37, 11, 20],
  ];
  for (let i = 0; i < topVeins.length; i += 1) {
    const [vx, vy, vz] = topVeins[i];
    const col = i % 3 === 0 ? pal.veinCore(vx, vy, vz) : pal.veinCyan(vx, vy, vz);
    g.set(vx, vy, vz, col, 'emissive_glow');
  }

  // Side bevel luminous vein traces cascading down the flanks (y = 7..10)
  const sideVeins = [
    [31, 10, 18], [30, 8, 18], [30, 7, 19],
    [40, 10, 19], [41, 8, 19], [41, 7, 18],
    [35, 10, 16], [35, 8, 15], [35, 7, 15],
  ];
  for (const [vx, vy, vz] of sideVeins) {
    g.set(vx, vy, vz, pal.veinCyan(vx, vy, vz), 'emissive_glow');
  }
}

/**
 * Sculpts the forged-iron smith's thickness caliper resting across the
 * lower-left margin and the small hollowed crystal snow-spring quench vial at
 * the back-right corner.
 */
function buildSmithCaliperAndSnowSpringVial(g, pal) {
  // 1. Forged-iron brass-pivoted thickness caliper on lower-left page (x = 9..19, z = 25..31, y = 6)
  // Brass pivot hinge at (12, 26)
  g.set(12, 6, 26, pal.brassRivet(12, 6, 26), 'metallic_forged');
  g.set(12, 7, 26, pal.brassRivet(12, 7, 26), 'metallic_forged');

  // Curved upper & lower forged-iron caliper arms
  const arm1 = [[13, 25], [14, 25], [15, 25], [16, 26], [17, 26], [18, 27]];
  const arm2 = [[12, 27], [12, 28], [13, 29], [14, 30], [15, 30], [16, 30], [17, 29]];
  for (const [ax, az] of arm1) {
    g.set(ax, 6, az, pal.ironMain(ax, 6, az), 'metallic_forged');
  }
  for (const [ax, az] of arm2) {
    g.set(ax, 6, az, pal.ironDark(ax, 6, az), 'metallic_forged');
  }

  // 2. Small stoppered crystal snow-spring quench vial grounded flush at y = 0..8 (cx = 49, cz = 10)
  const vx = 49;
  const vz = 10;
  for (let y = 0; y <= 5; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (y === 5 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) continue;
        const gx = vx + dx;
        const gz = vz + dz;
        g.set(gx, y, gz, (y === 0 || y === 5) ? pal.glassRim(gx, y, gz) : pal.glassClear(gx, y, gz), 'translucent_crystal');
      }
    }
  }
  // Hollow the interior cavity via g.clear() and fill with frosty snow-spring quench water
  for (let y = 1; y <= 4; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.clear(vx + dx, y, vz + dz);
        if (y <= 3) {
          g.set(vx + dx, y, vz + dz, pal.springWater(vx + dx, y, vz + dz), 'parchment_aged');
        }
      }
    }
  }
  // Iron neck collar (y = 6) and cork stopper (y = 7..8)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(vx + dx, 6, vz + dz, pal.ironMain(vx + dx, 6, vz + dz), 'metallic_forged');
      g.set(vx + dx, 7, vz + dz, pal.corkWood(vx + dx, 7, vz + dz), 'cork_wood');
    }
  }
  g.set(vx, 8, vz, pal.corkWood(vx, 8, vz), 'cork_wood');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    leatherDark: paint('timber', 0x2b1d15),
    leatherMain: paint('timber', 0x472f21),
    leatherWarm: paint('timber', 0x61422f),
    scorchBrown: paint('timber', 0x382419),
    charBlack: paint('ashlar', 0x1b1918),

    pageTop: paint('plaster', 0xe6d7b8),
    pageMid: paint('plaster', 0xd1bf9a),
    pageEdge: paint('plaster', 0xb39e79),
    pageSinged: paint('plaster', 0x876747),

    inkSoot: paint('ashlar', 0x242220),
    inkEmber: paint('silk', 0xc24e24),
    inkCyan: paint('plaster', 0x3b8ea5),
    inkCyanDeep: paint('plaster', 0x235f73),

    ironDark: paint('metal', 0x383d45),
    ironMain: paint('metal', 0x5c6470),
    brassRivet: paint('metal', 0xc99f47),

    silverDark: paint('metal', 0x7b8994),
    silverMain: paint('metal', 0xb8c8d4),
    silverBright: paint('metal', 0xe1eef7),

    veinCyan: paint('glaze', 0x3ae6d5),
    veinCore: paint('glaze', 0x9efff5),

    glassClear: paint('glaze', 0xdcf2f7),
    glassRim: paint('glaze', 0xb0d9e6),
    springWater: paint('plaster', 0x7acae0),
    corkWood: paint('timber', 0x99734d),
  };

  // 1. Open scorched-edge oiled-leather cover & hammered iron corner guards
  buildScorchedLeatherCoverAndIronGuards(g, pal);

  // 2. Singed forge parchment spreads, snow-spring quench schematic & formulas
  buildSingedPagesAndQuenchDiagrams(g, pal);

  // 3. Hero trial-forged veinsilver ingot with glowing cyan spirit veins
  buildVeinsilverTrialIngot(g, pal);

  // 4. Forged-iron thickness caliper & crystal snow-spring quench vial
  buildSmithCaliperAndSnowSpringVial(g, pal);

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
  min: Object.freeze({ x: -0.24, y: 0, z: -0.145 }),
  max: Object.freeze({ x: 0.24, y: 0.12, z: 0.145 }),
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
    tag: 'prop_relic_smithing_notes',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '青纹银手札',
  nameEn: 'Veinsilver Quench Field Notes',
  lore: '边缘焦黑的锻造皮面手札摊开于案，左页详绘雪泉急冷图解与防脆裂火候口诀，右页压着一块泛青色灵纹的青纹银试锻锭，旁置测厚铁规与雪泉试水玻璃瓶。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'clue', 'smithing', 'veinsilver', 'notes', 'story_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['parchment_aged', 'metallic_forged', 'emissive_glow', 'translucent_crystal']),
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
