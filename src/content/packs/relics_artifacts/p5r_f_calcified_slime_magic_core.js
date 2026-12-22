/**
 * @file src/content/packs/relics_artifacts/p5r_f_calcified_slime_magic_core.js
 * Session 5 Phase 5 (Wave P5F31 / Seat neon02) standalone Part R relic module:
 * `c2_relic_f_calcified_slime_magic_core` (`pack_c2_relics_artifacts_curios`).
 *
 * Calcified Bioluminescent Slime Magic Core (钙化微光凝胶魔石核):
 * - Stepped molded pale-limestone display plinth grounded strictly flush at y = 0
 *   (`stone_ashlar`), carved with horizontal molding channels and Guild F-rank
 *   inscription grooves (`g.clear()`), topped with a plush crimson velvet cushion.
 * - Four-corner curved forged-brass holding claws gripping the specimen and a
 *   front riveted brass Guild F-rank plaque (`metallic_forged`).
 * - Multifaceted calcified pale-teal gel crystal shell (`translucent_crystal`)
 *   dusted along its lower seams with chalky calcified mineral crust (`stone_ashlar`)
 *   and hollowed via `g.clear()` to reveal a cool miner-lamp bioluminescent aqua
 *   nucleus glowing vividly from within (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_f_calcified_slime_magic_core';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 40;
const GRID_H = 44;
const GRID_D = 40;

const CX = 20;
const CZ = 20;
const CORE_Y = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '钙化微光凝胶魔石核',
  nameEn: 'Calcified Bioluminescent Slime Magic Core',
  category: 'relic',
  subCategory: 'guild_monster_core_relic',
  voxelSizeMeters: VOXEL_SIZE,
  guildRank: 'F',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'slime_core_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.54 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.32 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'calcified_slime_core_clue',
      kind: 'clue',
      socket: 'slime_core_inspect',
      at: Object.freeze([0, 0.19, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Builds the stepped molded pale-limestone pedestal strictly flush at y = 0,
 * with horizontal molding & Guild F-rank inscription grooves (`g.clear()`),
 * plush crimson velvet cushion pad, riveted brass F-rank plaque, and four
 * corner forged-brass holding claws curving up to grip the magic core.
 */
function buildLimestonePlinthAndClaws(g, pal) {
  // 1. Stepped octagonal pale-limestone display base (y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    let rOct;
    if (y <= 1) rOct = 14.2;
    else if (y <= 4) rOct = 13.0;
    else if (y <= 7) rOct = 11.8;
    else rOct = 12.6; // flared upper capital rim (y = 8..10)

    for (let dx = -15; dx <= 15; dx += 1) {
      for (let dz = -15; dz <= 15; dz += 1) {
        const od = octDist(dx, dz);
        if (od > rOct) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isEdge = od > rOct - 1.25;
        const h = hash3(x, y, z);
        const p = y === 0
          ? pal.limeDark
          : isEdge
            ? pal.limeLight
            : h > 0.78
              ? pal.limeWarm
              : pal.limeMid;
        setSafe(g, x, y, z, p(x, y, z), 'stone_ashlar');
      }
    }
  }

  // Carve recessed horizontal waist molding groove at y = 5 and side Guild inscription grooves via g.clear()
  for (let dx = -13; dx <= 13; dx += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      const od = octDist(dx, dz);
      if (od >= 11.0 && od <= 12.4) {
        clearSafe(g, CX + dx, 5, CZ + dz);
      }
      // Side Guild inscription dash-grooves on left, right, and rear faces at y = 3
      if (od >= 12.2 && od <= 13.4 && dz <= 8 && ((dx + dz) % 3 === 0)) {
        clearSafe(g, CX + dx, 3, CZ + dz);
      }
    }
  }

  // Hollow top cushion socket at y = 9..10 via g.clear() and line with plush crimson velvet
  for (let dx = -10; dx <= 10; dx += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const od = octDist(dx, dz);
      if (od <= 9.8) {
        clearSafe(g, CX + dx, 10, CZ + dz);
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, 9, z);
        const pVel = h > 0.65 ? pal.velvetHighlight : (h < 0.25 ? pal.velvetDeep : pal.velvetCrimson);
        setSafe(g, x, 9, z, pVel(x, 9, z), 'cloth_velvet');
        if (od <= 8.6) {
          setSafe(g, x, 10, z, pVel(x, 10, z), 'cloth_velvet');
        }
      }
    }
  }

  // 2. Front riveted forged-brass Guild F-rank plaque (z = CZ + 13, y = 2..7, x = CX - 5 .. CX + 5)
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let y = 2; y <= 7; y += 1) {
      const x = CX + dx;
      const isBorder = Math.abs(dx) === 5 || y === 2 || y === 7;
      const isRivet = Math.abs(dx) === 4 && (y === 3 || y === 6);
      // Engraved 'F' guild rank glyph in center of plaque (dx in -1..2, y in 3..6)
      const isF = (dx === -1 && y >= 3 && y <= 6)
        || (y === 6 && dx >= -1 && dx <= 2)
        || (y === 4 && dx >= -1 && dx <= 1);

      if (isF) {
        setSafe(g, x, y, CZ + 13, pal.limeDark(x, y, CZ + 13), 'stone_ashlar');
      } else {
        const p = isRivet ? pal.brassGold : (isBorder ? pal.brassAged : pal.brassBright);
        setSafe(g, x, y, CZ + 13, p(x, y, CZ + 13), 'metallic_forged');
      }
    }
  }

  // 3. Four-corner curved forged-brass holding claws anchored to the limestone rim (y = 8..25)
  const clawDirs = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  for (const [sx, sz] of clawDirs) {
    // Anchored brass socket foot on plinth corner (y = 8..11)
    const fx = CX + sx * 8;
    const fz = CZ + sz * 8;
    for (let y = 8; y <= 11; y += 1) {
      for (let d1 = -1; d1 <= 1; d1 += 1) {
        setSafe(g, fx + d1, y, fz, pal.brassAged(fx + d1, y, fz), 'metallic_forged');
        setSafe(g, fx, y, fz + d1, pal.brassMid(fx, y, fz + d1), 'metallic_forged');
      }
    }

    // Sweeping arched brass claw curving outward around the core belly, then clutching inward at y = 25
    for (let step = 0; step <= 16; step += 1) {
      const t = step / 16;
      const rad = 8.4 + Math.sin(t * Math.PI) * 2.8 - t * 1.4;
      const cy = Math.round(11 + t * 15);
      const cx = Math.round(CX + sx * rad * 0.72);
      const cz = Math.round(CZ + sz * rad * 0.72);

      const p = step >= 13 ? pal.brassGold : (step % 3 === 0 ? pal.brassBright : pal.brassMid);
      setSafe(g, cx, cy, cz, p(cx, cy, cz), 'metallic_forged');
      if (step <= 12) {
        setSafe(g, cx, cy, cz - sz, pal.brassAged(cx, cy, cz - sz), 'metallic_forged');
        setSafe(g, cx - sx, cy, cz, pal.brassAged(cx - sx, cy, cz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the multifaceted calcified slime magic core:
 * - Faceted pale-teal crystalline gel shell (`translucent_crystal`) with
 *   secondary crystal shoulder buds and chalky calcified mineral crust seams
 *   (`stone_ashlar`).
 * - Hollow interior (`g.clear()`) housing a cool bioluminescent miner-lamp
 *   aqua nucleus (`emissive_glow`).
 */
function buildCalcifiedSlimeCore(g, pal) {
  // 1. Primary multifaceted bipyramidal-octagonal calcified gel crystal core (y = 11..38)
  for (let y = 11; y <= 38; y += 1) {
    const dy = y - CORE_Y; // -13..14
    const absY = Math.abs(dy);
    // Faceted rhombic-bipyramidal profile: broad waist (r ~ 10.2) tapering crisply to crown & base
    const rMax = Math.max(1.5, 10.6 - Math.pow(absY / 13.8, 1.35) * 9.2);
    const rInner = Math.max(0, rMax - 2.3);

    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        // Faceted octagonal-diamond distance for sharp crystal planes
        const od = octDist(dx, dz);
        const facetDist = od * 0.88 + Math.hypot(dx, dz) * 0.12;
        if (facetDist > rMax) continue;

        const x = CX + dx;
        const z = CZ + dz;

        if (facetDist < rInner && absY <= 9) {
          // Hollow inner chamber explicitly via g.clear() to showcase the glowing nucleus
          clearSafe(g, x, y, z);
          continue;
        }

        const h = hash3(x, y, z);
        // Chalky calcified mineral crust veins clinging along the lower waist & facet ridges
        const isCalcifiedCrust = (
          (y >= 11 && y <= 17 && facetDist > rMax - 1.2 && h > 0.32)
          || (Math.abs(absY - 5) <= 1 && facetDist > rMax - 1.0 && h > 0.55)
        );

        if (isCalcifiedCrust) {
          const pCrust = h > 0.65 ? pal.calcWhite : pal.calcSage;
          setSafe(g, x, y, z, pCrust(x, y, z), 'stone_ashlar');
        } else {
          const isFacetEdge = facetDist > rMax - 1.15 && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 || dx === 0 || dz === 0);
          const pGel = isFacetEdge
            ? pal.gelSpark
            : dy > 4
              ? pal.gelBright
              : dy < -4
                ? pal.gelDeep
                : pal.gelMid;
          setSafe(g, x, y, z, pGel(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // Two tiny trapped gel-bubble voids inside the translucent shell via g.clear()
  clearSafe(g, CX - 6, CORE_Y + 4, CZ + 3);
  clearSafe(g, CX + 5, CORE_Y - 3, CZ + 4);

  // 2. Two small asymmetric faceted crystal buds growing off the upper-left & lower-right shoulders
  const buds = [
    [CX - 7, CORE_Y + 7, CZ - 2, 3.0],
    [CX + 7, CORE_Y + 4, CZ + 3, 2.6],
  ];
  for (const [bx, by, bz, br] of buds) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          const d = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
          if (d > br + 1.1) continue;
          const x = bx + dx;
          const y = by + dy;
          const z = bz + dz;
          const p = dy > 0 ? pal.gelSpark : pal.gelBright;
          setSafe(g, x, y, z, p(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 3. Cool miner-lamp bioluminescent inner nucleus (`emissive_glow`) suspended inside the core
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        // Octahedral luminous core with soft radiating energy ribs
        const dMan = Math.abs(dx) + Math.abs(dy) * 0.85 + Math.abs(dz);
        const onFilament = (dx === 0 && dz === 0 && Math.abs(dy) <= 7)
          || (dy === 0 && (Math.abs(dx) <= 6 && dz === 0))
          || (dy === 0 && (Math.abs(dz) <= 6 && dx === 0));
        if (dMan > 5.4 && !onFilament) continue;

        const x = CX + dx;
        const y = CORE_Y + dy;
        const z = CZ + dz;
        const pGlow = dMan <= 2.4
          ? pal.coreWhiteCyan
          : dMan <= 4.1
            ? pal.coreAqua
            : pal.coreTeal;
        setSafe(g, x, y, z, pGlow(x, y, z), 'emissive_glow');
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
    limeDark: paint('plaster', 0x565a5e),
    limeMid: paint('plaster', 0x7e8387),
    limeWarm: paint('plaster', 0x93948e),
    limeLight: paint('plaster', 0xb2b6b8),

    velvetDeep: paint('silk', 0x3b0c16),
    velvetCrimson: paint('silk', 0x631424),
    velvetHighlight: paint('silk', 0x871f33),

    brassAged: paint('metal', 0x725424),
    brassMid: paint('metal', 0xa67e36),
    brassBright: paint('metal', 0xd1a448),
    brassGold: paint('metal', 0xf0c960),

    calcSage: paint('plaster', 0xa6bab2),
    calcWhite: paint('plaster', 0xd8e3dc),

    gelDeep: paint('glaze', 0x2ea6a6),
    gelMid: paint('glaze', 0x56d1cc),
    gelBright: paint('glaze', 0x8ef0e8),
    gelSpark: paint('glaze', 0xc8fcf7),

    coreTeal: paint('glaze', 0x1ee6cc),
    coreAqua: paint('glaze', 0x6efcf0),
    coreWhiteCyan: paint('glaze', 0xd6fffb),
  };

  buildLimestonePlinthAndClaws(g, pal);
  buildCalcifiedSlimeCore(g, pal);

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
  min: Object.freeze({ x: -0.116, y: 0, z: -0.116 }),
  max: Object.freeze({ x: 0.116, y: 0.312, z: 0.116 }),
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
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '钙化微光凝胶魔石核',
  nameEn: 'Calcified Bioluminescent Slime Magic Core',
  lore: '安置于阶梯线脚灰岩与绯绒衬垫展座上的浅层凝胶魔物多面微光母核，四角嵌弯弧黄铜托爪并配公会F级铜铭牌，灰白钙化晶壳内透出清冽持久的矿灯冷光芯。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'slime_core', 'calcified_crystal', 'guild_f_rank', 'bioluminescent']),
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
    maxVertices: 45000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone_ashlar', 'cloth_velvet', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
