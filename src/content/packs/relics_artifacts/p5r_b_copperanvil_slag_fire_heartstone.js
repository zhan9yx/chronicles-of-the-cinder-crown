/**
 * @file src/content/packs/relics_artifacts/p5r_b_copperanvil_slag_fire_heartstone.js
 * Session 5 Phase 5 (Wave P5F29 / Seat neon03) standalone Relic V3.2 module:
 * `c2_relic_b_copperanvil_slag_fire_heartstone` (pack_c2_relics_artifacts_curios).
 *
 * Sculpted Copperanvil Leyline Thermostatic Fire Heartstone
 * (`铜砧地脉恒温火精矿心` / `Copperanvil Leyline Thermostatic Fire Heartstone`):
 * - Three-tier dwarven dark basalt stepped forged-pattern plinth grounded flush
 *   at y = 0 across both LOD0 and LOD1, carved with recessed dwarven
 *   heat-conduction rune grooves (`g.clear()`) glowing with steady hearth
 *   warmth (`emissive_glow`), fitted with a riveted front forged-brass
 *   nameplate, bronze corner armor, a hollowed (`g.clear()`) refractory velvet
 *   cushion seat, and four curved forged-bronze claw clamps (`stone_basalt` +
 *   `metallic_forged`).
 * - Three-peak stepped crimson fire-spirit crystal cluster (`translucent_crystal`)
 *   rising from volcanic forge-slag mineral roots, housing an incandescent
 *   thermostatic hearth-fire amber-gold core (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_b_copperanvil_slag_fire_heartstone';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.015;

const VS = VOXEL_SIZE;
const GRID_W = 44;
const GRID_H = 44;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铜砧地脉恒温火精矿心',
  nameEn: 'Copperanvil Leyline Thermostatic Fire Heartstone',
  category: 'relic',
  subCategory: 'dwarven_leyline_heartstone',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'dwarven_basalt_and_crimson_fire_crystal',
    accent: 'forged_brass_clamps_and_thermostatic_core',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'copperanvil', 'heartstone', 'fire_crystal', 'dwarven', 'thermostatic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.58, 0.52]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.58, 0.52]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hearth_crystal_clamp',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.28, 0]),
    description: 'Four-prong forged-bronze dwarven retention clamp securing the fire heartstone',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section centered at (0, 0).
 */
function inOctagon(dx, dz, halfSpan) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= halfSpan && az <= halfSpan && (ax + az) <= halfSpan * 1.48;
}

/**
 * Sculpts the three-tier dwarven basalt stepped forged-pattern plinth grounded
 * flush at y = 0..13, recessed heat-conduction rune grooves (`g.clear()`),
 * riveted front forged-brass nameplate, refractory velvet cushion seat, and
 * four curved forged-bronze claw clamps.
 */
function buildDwarvenBasaltPlinthAndClamps(g, pal) {
  const cx = 22;
  const cz = 22;

  // 1. Three-tier stepped dwarven basalt plinth (y = 0..13)
  for (let y = 0; y <= 13; y += 1) {
    const span = y <= 3 ? 16 : (y <= 9 ? 14 : 12);
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        if (!inOctagon(dx, dz, span)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isOuterBevel = ax >= span - 1 || az >= span - 1 || (ax + az) >= span * 1.48 - 1.4;
        const isCornerPlate = isOuterBevel && ax >= span - 4 && az >= span - 4 && (y <= 3 || y === 10 || y === 11);
        const isBronzeRim = y === 13 && isOuterBevel;
        const isStepPattern = (y === 4 || y === 10) && isOuterBevel && ((dx + dz) % 2 === 0);

        if (isCornerPlate || isBronzeRim) {
          const col = y === 13
            ? pal.bronzeBright(gx, y, gz)
            : (y === 0 ? pal.bronzeDark(gx, y, gz) : pal.bronzeMain(gx, y, gz));
          g.set(gx, y, gz, col, 'metallic_forged');
        } else {
          let col = pal.basaltMain(gx, y, gz);
          if (y === 0) col = pal.basaltDeep(gx, y, gz);
          else if (isStepPattern) col = pal.basaltEdge(gx, y, gz);
          else if (isOuterBevel) col = pal.basaltSeam(gx, y, gz);
          g.set(gx, y, gz, col, 'stone_basalt');
        }
      }
    }
  }

  // 2. Carve dwarven heat-conduction rune grooves on tier 2 faces via g.clear() and line with glowing runes
  // Left, right, and rear faces (front face hosts the riveted brass nameplate + side rune slots)
  for (let y = 6; y <= 8; y += 1) {
    for (let d = -6; d <= 6; d += 1) {
      const isGroove = (y === 7) || (Math.abs(d) === 6) || (Math.abs(d) === 2 && y === 6);
      if (!isGroove) continue;
      // Rear face (z = cz - 14)
      g.clear(cx + d, y, cz - 14);
      g.set(cx + d, y, cz - 13, pal.runeAmber(cx + d, y, cz - 13), 'emissive_glow');
      // Left face (x = cx - 14)
      g.clear(cx - 14, y, cz + d);
      g.set(cx - 13, y, cz + d, pal.runeAmber(cx - 13, y, cz + d), 'emissive_glow');
      // Right face (x = cx + 14)
      g.clear(cx + 14, y, cz + d);
      g.set(cx + 13, y, cz + d, pal.runeAmber(cx + 13, y, cz + d), 'emissive_glow');
    }
  }
  // Vertical heat-conduction rune vents flanking the front nameplate (x = cx +/- 8, z = cz + 14, y = 5..8)
  for (const sx of [-8, 8]) {
    for (let y = 5; y <= 8; y += 1) {
      g.clear(cx + sx, y, cz + 14);
      g.set(cx + sx, y, cz + 13, pal.runeBright(cx + sx, y, cz + 13), 'emissive_glow');
    }
  }

  // 3. Riveted front forged-brass nameplate mounted on tier 2 front face (x = cx-6..cx+6, y = 5..8, z = cz+14..cz+15)
  for (let y = 5; y <= 8; y += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const gx = cx + dx;
      const isBorder = y === 5 || y === 8 || Math.abs(dx) === 6;
      const isRivet = (y === 5 || y === 8) && Math.abs(dx) === 5;
      const isEngraved = (y === 6 || y === 7) && (dx % 2 === 0) && Math.abs(dx) <= 4;

      g.set(gx, y, cz + 14, pal.bronzeDark(gx, y, cz + 14), 'metallic_forged');
      if (isRivet) {
        g.set(gx, y, cz + 15, pal.bronzeBright(gx, y, cz + 15), 'metallic_forged');
      } else if (isBorder) {
        g.set(gx, y, cz + 15, pal.bronzeMain(gx, y, cz + 15), 'metallic_forged');
      } else if (isEngraved) {
        g.set(gx, y, cz + 15, pal.bronzeDark(gx, y, cz + 15), 'metallic_forged');
      } else {
        g.set(gx, y, cz + 15, pal.bronzeMain(gx, y, cz + 15), 'metallic_forged');
      }
    }
  }

  // 4. Hollow the top plinth cushion basin via g.clear() (y = 12..13) and seat quilted refractory velvet pad
  for (let y = 12; y <= 13; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (inOctagon(dx, dz, 9.6)) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      if (!inOctagon(dx, dz, 9.3)) continue;
      const gx = cx + dx;
      const gz = cz + dz;
      const r = Math.hypot(dx, dz);
      const isTuft = (Math.abs(dx) % 4 === 0 && Math.abs(dz) % 4 === 0);
      g.set(gx, 12, gz, pal.velvetDeep(gx, 12, gz), 'cloth_velvet');
      g.set(gx, 13, gz, isTuft ? pal.velvetDeep(gx, 13, gz) : pal.velvetMain(gx, 13, gz), 'cloth_velvet');
      if (r <= 7.8) {
        g.set(gx, 14, gz, isTuft ? pal.velvetMain(gx, 14, gz) : pal.velvetHighlight(gx, 14, gz), 'cloth_velvet');
      }
    }
  }

  // 5. Four curved forged-bronze dwarven claw clamps gripping the crystal cluster base (y = 13..22)
  const clawDirs = [
    [1, 1], [-1, 1], [-1, -1], [1, -1],
  ];
  for (const [sx, sz] of clawDirs) {
    for (let y = 13; y <= 22; y += 1) {
      const t = (y - 13) / 9;
      const rad = 8.4 - t * 2.1 + Math.sin(t * Math.PI) * 1.0;
      const gx = Math.round(cx + sx * rad);
      const gz = Math.round(cz + sz * rad);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > (y >= 20 ? 0 : 1)) continue;
          const col = y >= 20
            ? pal.bronzeBright(gx + dx, y, gz + dz)
            : (y <= 15 ? pal.bronzeDark(gx + dx, y, gz + dz) : pal.bronzeMain(gx + dx, y, gz + dz));
          g.set(gx + dx, y, gz + dz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts a stepped dwarven crimson fire-spirit crystal peak (`translucent_crystal`)
 * with terraced growth shoulders and a glowing thermostatic hearth-fire core
 * (`emissive_glow`).
 */
function addSteppedFireCrystalPeak(g, pal, opts) {
  const {
    bx, by, bz,
    dxStep, dzStep,
    height, baseRadius,
  } = opts;

  for (let h = 0; h <= height; h += 1) {
    const t = h / height;
    const cx = bx + dxStep * h;
    const cz = bz + dzStep * h;
    const gy = by + h;
    if (gy < 1 || gy >= GRID_H - 1) continue;

    // Distinct 3-step terraced crystal silhouette tapering to a sharp faceted apex
    let r;
    if (t < 0.34) {
      r = baseRadius;
    } else if (t < 0.66) {
      r = baseRadius * 0.74;
    } else if (t < 0.86) {
      r = baseRadius * 0.48;
    } else {
      r = Math.max(0.85, baseRadius * 0.48 * ((1.0 - t) / 0.14));
    }

    const isStepShoulder =
      Math.abs(t - 0.34) < 0.055 ||
      Math.abs(t - 0.66) < 0.055;

    const bound = Math.ceil(r) + 1;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const gx = Math.round(cx + dx);
        const gz = Math.round(cz + dz);
        if (gx < 1 || gx >= GRID_W - 1 || gz < 1 || gz >= GRID_D - 1) continue;

        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const octDist = Math.max(ax, az, (ax + az) * 0.72);
        if (octDist > r) continue;

        const isOuterFacet = octDist >= r - 0.7;
        const isCore = octDist <= Math.max(1.0, r * 0.42) && t <= 0.78;
        const isGlowingShoulder = isStepShoulder && octDist >= r - 0.95;

        if (isCore || isGlowingShoulder) {
          const col = (octDist <= r * 0.25 && t <= 0.45)
            ? pal.hearthGold(gx, gy, gz)
            : pal.hearthEmber(gx, gy, gz);
          g.set(gx, gy, gz, col, 'emissive_glow');
        } else {
          let col = pal.crimsonMid(gx, gy, gz);
          if (t >= 0.75 || isOuterFacet) {
            col = pal.crimsonBright(gx, gy, gz);
          } else if (t <= 0.22) {
            col = pal.crimsonDeep(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts the volcanic forge-slag mineral base and the three-peak stepped
 * crimson fire-spirit crystal cluster radiating constant hearth warmth.
 */
function buildThreePeakCrimsonHeartstone(g, pal) {
  const cx = 22;
  const cz = 22;

  // 1. Dark volcanic forge-slag mineral collar seating the three peaks onto the velvet pad (y = 14..17)
  for (let y = 14; y <= 17; y += 1) {
    const rLim = y === 14 ? 7.6 : (y === 15 ? 6.8 : (y === 16 ? 5.6 : 4.2));
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isEmberCrack = r >= rLim - 1.2 && ((dx * 3 + dz * 5 + y) % 5 === 0);
        if (isEmberCrack) {
          g.set(gx, y, gz, pal.hearthEmber(gx, y, gz), 'emissive_glow');
        } else {
          g.set(gx, y, gz, y >= 16 ? pal.slagMid(gx, y, gz) : pal.slagDark(gx, y, gz), 'stone_basalt');
        }
      }
    }
  }

  // 2. Hero Central Stepped Crimson Crystal Peak rising to y = 39
  addSteppedFireCrystalPeak(g, pal, {
    bx: 22, by: 15, bz: 22,
    dxStep: 0.0, dzStep: -0.04,
    height: 24, baseRadius: 4.9,
  });

  // 3. Left Secondary Stepped Crimson Peak leaning slightly left-back (rising to y = 31)
  addSteppedFireCrystalPeak(g, pal, {
    bx: 17, by: 15, bz: 21,
    dxStep: -0.18, dzStep: -0.08,
    height: 16, baseRadius: 3.6,
  });

  // 4. Right Tertiary Stepped Crimson Peak leaning slightly right-forward (rising to y = 29)
  addSteppedFireCrystalPeak(g, pal, {
    bx: 26, by: 15, bz: 24,
    dxStep: 0.16, dzStep: 0.12,
    height: 14, baseRadius: 3.4,
  });
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    basaltDeep: paint('ashlar', 0x22252b),
    basaltSeam: paint('ashlar', 0x2f343d),
    basaltMain: paint('ashlar', 0x414752),
    basaltEdge: paint('ashlar', 0x58606e),

    velvetDeep: paint('silk', 0x3b1216),
    velvetMain: paint('silk', 0x5e1b22),
    velvetHighlight: paint('silk', 0x7d262e),

    slagDark: paint('ashlar', 0x292322),
    slagMid: paint('ashlar', 0x423633),

    bronzeDark: paint('metal', 0x6b4d24),
    bronzeMain: paint('metal', 0xb0863a),
    bronzeBright: paint('metal', 0xe6be67),

    crimsonDeep: paint('glaze', 0x7a121b),
    crimsonMid: paint('glaze', 0xc2232c),
    crimsonBright: paint('glaze', 0xf05648),

    hearthEmber: paint('glaze', 0xff6b1a),
    hearthGold: paint('glaze', 0xffd259),
    runeAmber: paint('glaze', 0xff8024),
    runeBright: paint('glaze', 0xffcc52),
  };

  // 1. Stepped dwarven basalt plinth, rune heat grooves, riveted nameplate & bronze claws
  buildDwarvenBasaltPlinthAndClamps(g, pal);

  // 2. Volcanic forge-slag roots & three-peak stepped crimson fire heartstone cluster
  buildThreePeakCrimsonHeartstone(g, pal);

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
  min: Object.freeze({ x: -0.2475, y: 0, z: -0.2475 }),
  max: Object.freeze({ x: 0.2475, y: 0.60, z: 0.2475 }),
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
    tag: 'prop_relic_heartstone',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '铜砧地脉恒温火精矿心',
  nameEn: 'Copperanvil Leyline Thermostatic Fire Heartstone',
  lore: '三层阶梯矮人玄武岩锻纹底座正面铆接黄铜铭牌并凿有发光符文导热凹槽，耐火暗红绒垫与四爪青铜箍稳托三峰阶梯赤晶簇，晶芯恒温流转暖金炉火微光。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'copperanvil', 'heartstone', 'fire_crystal', 'dwarven', 'thermostatic']),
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
    sharedMaterialKeys: Object.freeze(['stone_basalt', 'cloth_velvet', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
