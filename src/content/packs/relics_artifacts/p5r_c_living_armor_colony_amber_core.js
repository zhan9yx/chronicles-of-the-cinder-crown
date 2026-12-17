/**
 * @file src/content/packs/relics_artifacts/p5r_c_living_armor_colony_amber_core.js
 * Session 5 Phase 5 (Wave P5F30 / Seat neon03) standalone Relic V3.2 module:
 * `c2_relic_c_living_armor_colony_amber_core` (pack_c2_relics_artifacts_curios).
 *
 * Sculpted Living-Armor Colony Amber Mother Core
 * (`群体寄生活甲琥珀母核` / `Living-Armor Colony Amber Mother Core`):
 * - Stepped ogee-molded dark-walnut museum plinth grounded flush at y = 0
 *   across both LOD0 and LOD1, carved with a recessed perimeter molding cove
 *   (`g.clear()`), fitted with a riveted front Artificer Guild forged-brass
 *   nameplate, and hollowed (`g.clear()`) atop to seat a tufted royal-burgundy
 *   velvet exhibition cushion (`matte_voxel` + `metallic_forged`).
 * - Four articulated curved black-iron holding claws with brass knuckle rivets
 *   springing from a central iron pedestal cup to cradle the relic
 *   (`metallic_forged`).
 * - Multifaceted golden-amber polyhedral symbiotic mother core
 *   (`translucent_crystal`) housing an incandescent pulsing amber-orange hive
 *   nucleus and six branching neural symbiote filaments (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_c_living_armor_colony_amber_core';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.014;

const VS = VOXEL_SIZE;
const GRID_W = 42;
const GRID_H = 44;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '群体寄生活甲琥珀母核',
  nameEn: 'Living-Armor Colony Amber Mother Core',
  category: 'relic',
  subCategory: 'symbiotic_amber_core',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'golden_amber_crystal_and_black_iron',
    accent: 'walnut_velvet_plinth_and_living_hive_nucleus',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'living_armor', 'amber_core', 'colony', 'symbiote', 'curio']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.56, 0.46]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.56, 0.46]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'amber_colony_core',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.36, 0]),
    amplitudeRad: 0.08,
    speedRadPerSec: 1.1,
    description: 'Subtly pulsing golden-amber living-armor colony mother core cradled in black-iron claws',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section centered at (0, 0).
 */
function inOctagon(dx, dz, halfSpan) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= halfSpan && az <= halfSpan && (ax + az) <= halfSpan * 1.46;
}

/**
 * Sculpts the stepped molded dark-walnut exhibition plinth grounded strictly
 * flush at y = 0..9, recessed molding cove (`g.clear()`), front Artificer Guild
 * forged-brass nameplate, and hollowed tufted burgundy velvet pad.
 */
function buildWalnutPlinthVelvetAndNameplate(g, pal) {
  const cx = 21;
  const cz = 21;

  // 1. Stepped molded dark-walnut octagonal museum plinth (y = 0..9)
  for (let y = 0; y <= 9; y += 1) {
    const span = y <= 2 ? 15 : (y <= 6 ? 13 : 11);
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        if (!inOctagon(dx, dz, span)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isRim = ax >= span - 1 || az >= span - 1 || (ax + az) >= span * 1.46 - 1.3;

        let col = pal.walnutMain(gx, y, gz);
        if (y === 0 || y === 3) {
          col = pal.walnutDark(gx, y, gz);
        } else if (y === 9 || (y === 2 && isRim) || (y === 6 && isRim)) {
          col = pal.walnutLight(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'matte_voxel');
      }
    }
  }

  // Carve a crisp recessed horizontal molding cove around tier 2 (y = 4, outer ring) via g.clear()
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      if (!inOctagon(dx, dz, 13)) continue;
      if (!inOctagon(dx, dz, 12)) {
        // Leave front nameplate face intact
        if (dz >= 11 && Math.abs(dx) <= 6) continue;
        g.clear(cx + dx, 4, cz + dz);
      }
    }
  }

  // 2. Front Artificer Guild forged-brass nameplate (x = cx-5..cx+5, y = 3..6, z = cz+13..cz+14)
  for (let y = 3; y <= 6; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const gx = cx + dx;
      const isBorder = y === 3 || y === 6 || Math.abs(dx) === 5;
      const isPin = (y === 3 || y === 6) && Math.abs(dx) === 4;
      const isEmblem = (y === 4 || y === 5) && (Math.abs(dx) <= 3) && ((dx + y) % 2 === 0);

      g.set(gx, y, cz + 13, pal.brassDark(gx, y, cz + 13), 'metallic_forged');
      if (isPin) {
        g.set(gx, y, cz + 14, pal.brassBright(gx, y, cz + 14), 'metallic_forged');
      } else if (isBorder) {
        g.set(gx, y, cz + 14, pal.brassMain(gx, y, cz + 14), 'metallic_forged');
      } else if (isEmblem) {
        g.set(gx, y, cz + 14, pal.brassDark(gx, y, cz + 14), 'metallic_forged');
      } else {
        g.set(gx, y, cz + 14, pal.brassMain(gx, y, cz + 14), 'metallic_forged');
      }
    }
  }

  // 3. Hollow top velvet recess via g.clear() (y = 8..9) and install tufted burgundy velvet cushion
  for (let y = 8; y <= 9; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (inOctagon(dx, dz, 9.2)) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      if (!inOctagon(dx, dz, 9.0)) continue;
      const gx = cx + dx;
      const gz = cz + dz;
      const r = Math.hypot(dx, dz);
      const isTuft = (Math.abs(dx) % 4 === 0 && Math.abs(dz) % 4 === 0);
      g.set(gx, 8, gz, pal.velvetDeep(gx, 8, gz), 'matte_voxel');
      g.set(gx, 9, gz, isTuft ? pal.velvetDeep(gx, 9, gz) : pal.velvetMain(gx, 9, gz), 'matte_voxel');
      if (r <= 7.4) {
        g.set(gx, 10, gz, isTuft ? pal.velvetMain(gx, 10, gz) : pal.velvetHighlight(gx, 10, gz), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the central black-iron pedestal collar and four sweeping articulated
 * black-iron holding claws with tiny brass joint rivets rising to embrace the
 * golden-amber mother core (`y = 10..31`).
 */
function buildBlackIronHoldingClaws(g, pal) {
  const cx = 21;
  const cz = 21;

  // 1. Central black-iron collar pedestal cup seated on the velvet cushion (y = 10..14)
  for (let y = 10; y <= 14; y += 1) {
    const rOuter = y <= 11 ? 6.4 : (y <= 12 ? 5.2 : 4.6);
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRivet = y === 11 && r >= 5.2 && (dx === 0 || dz === 0);
        const col = isRivet
          ? pal.brassBright(gx, y, gz)
          : (y === 14 ? pal.ironEdge(gx, y, gz) : (y === 10 ? pal.ironDeep(gx, y, gz) : pal.ironMain(gx, y, gz)));
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }
  // Hollow the iron cup seat cleanly via g.clear() (y = 13..14)
  for (let y = 13; y <= 14; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.1) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 2. Four sweeping articulated black-iron armored claws curving around the amber core (y = 12..31)
  const clawAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of clawAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);

    for (let y = 12; y <= 31; y += 1) {
      const t = (y - 12) / 19; // 0 at base -> 1 at hooked talon tip
      // Sweeps smoothly outward around the core's equator (rad ~ 10.6) then hooks inward at crown
      const rad = 5.4 + Math.sin(t * Math.PI * 0.96) * 5.4 - (t > 0.78 ? (t - 0.78) * 9.0 : 0);
      const px = Math.round(cx + ux * rad);
      const pz = Math.round(cz + uz * rad);

      const isKnuckleJoint = y === 17 || y === 24;
      const thickness = y >= 29 ? 0 : 1;

      for (let dz = -thickness; dz <= thickness; dz += 1) {
        for (let dx = -thickness; dx <= thickness; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > (isKnuckleJoint ? 2 : 1)) continue;
          const gx = px + dx;
          const gz = pz + dz;
          if (isKnuckleJoint && dx === 0 && dz === 0) {
            g.set(gx, y, gz, pal.brassBright(gx, y, gz), 'metallic_forged');
          } else {
            const col = y >= 28
              ? pal.ironEdge(gx, y, gz)
              : (y <= 14 ? pal.ironDeep(gx, y, gz) : pal.ironMain(gx, y, gz));
            g.set(gx, y, gz, col, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the multifaceted golden-amber polyhedral symbiotic mother core
 * (`translucent_crystal`, `y = 14..39`) housing the pulsing incandescent
 * amber-orange living hive nucleus and branching neural symbiote filaments
 * (`emissive_glow`).
 */
function buildAmberMotherCoreAndHiveNucleus(g, pal) {
  const cx = 21;
  const cy = 26;
  const cz = 21;
  const rx = 8.4;
  const ry = 12.6;
  const rz = 8.4;

  // 1. Multifaceted polyhedral golden-amber crystal body (y = 14..39)
  for (let y = 14; y <= 39; y += 1) {
    const dy = (y - cy) / ry;
    const ady = Math.abs(dy);
    if (ady > 1.0) continue;

    // Octagonal-bipyramid faceted profile with broad faceted waist and tapered crystal crowns
    const profileR = Math.pow(Math.max(0, 1.0 - Math.pow(ady, 1.55)), 0.62);
    const curRx = rx * profileR;
    const curRz = rz * profileR;
    const bound = Math.ceil(Math.max(curRx, curRz)) + 1;

    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const octDist = Math.max(ax, az, (ax + az) * 0.72);
        const rMax = Math.max(curRx, curRz);
        if (octDist > rMax) continue;

        const gx = cx + dx;
        const gz = cz + dz;
        const r3d = Math.hypot(dx / 3.6, (y - cy) / 4.8, dz / 3.6);

        if (r3d <= 1.0) {
          // Incandescent pulsing living hive nucleus at heart of amber core
          const col = r3d <= 0.55 ? pal.hiveCoreBright(gx, y, gz) : pal.hiveEmber(gx, y, gz);
          g.set(gx, y, gz, col, 'emissive_glow');
        } else {
          // Faceted translucent golden-amber crystal shell
          const isFacetRidge = octDist >= rMax - 0.75;
          let col = pal.amberMid(gx, y, gz);
          if (ady >= 0.72 || isFacetRidge) {
            col = pal.amberBright(gx, y, gz);
          } else if (ady <= 0.25 && octDist >= rMax - 1.6) {
            col = pal.amberDeep(gx, y, gz);
          }
          g.set(gx, y, gz, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Branching luminous neural symbiote filaments radiating from the hive nucleus to the outer facets
  const filamentDirs = [
    [1, 0.35, 1], [-1, 0.35, 1], [-1, 0.35, -1], [1, 0.35, -1],
    [0.85, -0.45, 0], [-0.85, -0.45, 0], [0, -0.45, 0.85], [0, -0.45, -0.85],
    [0, 1.0, 0], [0, -1.0, 0],
  ];
  for (const [ux, uy, uz] of filamentDirs) {
    const steps = Math.abs(uy) > 0.9 ? 9 : 7;
    for (let s = 2; s <= steps; s += 1) {
      const gx = Math.round(cx + ux * s * 0.95);
      const gy = Math.round(cy + uy * s * 1.15);
      const gz = Math.round(cz + uz * s * 0.95);
      if (gx < 2 || gx >= GRID_W - 2 || gy < 14 || gy >= 39 || gz < 2 || gz >= GRID_D - 2) continue;
      const col = s <= 4 ? pal.hiveCoreBright(gx, gy, gz) : pal.hiveFilament(gx, gy, gz);
      g.set(gx, gy, gz, col, 'emissive_glow');
    }
  }

  // 3. Carve four subtle equatorial crystal facet peep-notches via g.clear() revealing glowing hive veins
  const notchOffsets = [
    [8, 0], [-8, 0], [0, 8], [0, -8],
  ];
  for (const [nx, nz] of notchOffsets) {
    g.clear(cx + nx, cy, cz + nz);
    g.set(cx + Math.round(nx * 0.85), cy, cz + Math.round(nz * 0.85), pal.hiveCoreBright(cx + Math.round(nx * 0.85), cy, cz + Math.round(nz * 0.85)), 'emissive_glow');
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
    walnutDark: paint('timber', 0x301c12),
    walnutMain: paint('timber', 0x52311f),
    walnutLight: paint('timber', 0x734830),

    velvetDeep: paint('silk', 0x3b1019),
    velvetMain: paint('silk', 0x611b2a),
    velvetHighlight: paint('silk', 0x822639),

    ironDeep: paint('metal', 0x202329),
    ironMain: paint('metal', 0x363b45),
    ironEdge: paint('metal', 0x545c6b),

    brassDark: paint('metal', 0x6e5124),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xebd078),

    amberDeep: paint('glaze', 0x994a0e),
    amberMid: paint('glaze', 0xd67c1c),
    amberBright: paint('glaze', 0xf7b945),

    hiveFilament: paint('glaze', 0xff771a),
    hiveEmber: paint('glaze', 0xff9d24),
    hiveCoreBright: paint('glaze', 0xffe485),
  };

  // 1. Stepped molded walnut plinth, burgundy velvet cushion & guild brass nameplate
  buildWalnutPlinthVelvetAndNameplate(g, pal);

  // 2. Central black-iron collar cup & four articulated curved black-iron claws
  buildBlackIronHoldingClaws(g, pal);

  // 3. Multifaceted golden-amber mother core & pulsing living hive nucleus
  buildAmberMotherCoreAndHiveNucleus(g, pal);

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
  min: Object.freeze({ x: -0.217, y: 0, z: -0.217 }),
  max: Object.freeze({ x: 0.217, y: 0.56, z: 0.217 }),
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
    tag: 'prop_relic_amber_core',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '群体寄生活甲琥珀母核',
  nameEn: 'Living-Armor Colony Amber Mother Core',
  lore: '阶梯线脚胡桃木与暗绯天鹅绒展座正面镶有考工学会黄铜铭牌，四道带铜铆关节的黑铁护爪托举着多面切割的金珀共生母核，晶核深处搏动着橙金活体母核与放射状神经脉络。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'living_armor', 'amber_core', 'colony', 'symbiote', 'curio']),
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
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
