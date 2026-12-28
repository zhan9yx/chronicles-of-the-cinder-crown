/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_triband_concentric_dial.js
 * Session 5 Phase 5 (Wave P5F19 / Seat neon02) standalone Part R relic module:
 * `c11_trp_triband_concentric_dial` (`pack_c11_deepwell_traps_puzzles_and_camps`).
 *
 * Triple Concentric Runic Dial (`三层同心符盘`):
 * - Heavy stepped octagonal basalt pedestal grounded strictly flush at y = 0,
 *   reinforced with forged-bronze corner clamps and a recessed front lock conduit
 *   (`matte_voxel`, `metallic_forged`, `emissive_glow`).
 * - Three tiered, independently nested octagonal stone runic dials separated by
 *   true `g.clear()` concentric bearing grooves floored in hammered bronze
 *   (`matte_voxel`, `metallic_forged`).
 * - Each ring features bronze rim gear teeth, an offset bronze turning lug,
 *   lapis-blue runic glyphs (`emissive_rune`), and a carved radial light-guide
 *   groove floored in luminous lapis-cyan crystal (`emissive_glow`) pointing
 *   toward a front bronze alignment index arrow.
 * - Crowned by a central bronze-collared octagonal lapis keystone hub.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'c11_trp_triband_concentric_dial';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 44;
const GRID_D = 56;

const CX = 28;
const CZ = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '三层同心符盘',
  nameEn: 'Triple Concentric Runic Dial',
  category: 'relic',
  subCategory: 'runic_dial_puzzle',
  voxelSizeMeters: VOXEL_SIZE,
  ringCount: 3,
  dialHeightMeters: 0.90,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'dial_front_operate',
      kind: 'puzzle_console',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.68 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.04 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dial_keystone_socket',
      kind: 'surface',
      socket: 'dial_front_operate',
      at: Object.freeze([0, 1.02, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['keystone', 'relic_core', 'small_prop']),
      clearanceM: Object.freeze([0.22, 0.24, 0.22]),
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
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Stamps the heavy stepped octagonal basalt pedestal grounded strictly flush
 * at gy = 0 with fluted piers, bronze anchor clamps & front lock conduit.
 */
function buildBasaltPedestal(g, pal) {
  for (let y = 0; y <= 31; y += 1) {
    let rOut;
    if (y <= 4) rOut = 24.5;
    else if (y <= 8) rOut = 21.8;
    else if (y <= 25) rOut = 18.8;
    else if (y <= 28) rOut = 20.6 + (y - 26) * 1.1;
    else rOut = 23.8; // broad octagonal cradle rim (gy = 29..31)

    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const r = octDist(dx, dz);
        // Eight fluted vertical corner buttresses on pedestal waist (gy = 9..25)
        const isPier = y >= 9 && y <= 25 && Math.abs(Math.sin(ang * 4)) < 0.18;
        const localR = isPier ? rOut + 1.2 : rOut;
        if (r > localR) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Forged-bronze anchor clamps at base corners & upper collar
        const isClamp =
          ((y >= 5 && y <= 8) || (y >= 29 && y <= 31)) &&
          r >= rOut - 1.2 &&
          Math.abs(Math.sin(ang * 4)) < 0.16;
        if (isClamp) {
          setSafe(g, x, y, z, y === 31 || y === 8 ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z), 'metallic_forged');
          continue;
        }

        const isEdge = y === 0 || y === 4 || y === 8 || y === 29;
        const col = isEdge
          ? pal.basaltDark(x, y, z)
          : (hash3(x >> 1, y, z >> 1) > 0.65 ? pal.basaltLight(x, y, z) : pal.basaltBase(x, y, z));
        setSafe(g, x, y, z, col, 'stone');
      }
    }
  }

  // Front +Z recessed vertical lock-conduit channel carved via g.clear() with glowing lapis core (gy = 9..28)
  for (let y = 9; y <= 28; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const zFront = CZ + (y >= 26 ? 21 : 19);
      if (Math.abs(dx) <= 1) {
        g.clear(CX + dx, y, zFront);
        g.clear(CX + dx, y, zFront - 1);
        if (dx === 0) {
          setSafe(g, CX, y, zFront - 2, pal.lapisGlow(CX, y, zFront - 2), 'emissive_glow');
        }
      } else {
        setSafe(g, CX + dx, y, zFront, pal.bronzeAged(CX + dx, y, zFront), 'metallic_forged');
      }
    }
  }

  // Front +Z bronze alignment index pointer arrow perched on outer rim (gy = 32..36)
  for (let y = 32; y <= 35; y += 1) {
    for (let dz = 22; dz <= 25; dz += 1) {
      const hw = dz === 22 ? 1 : (dz === 23 ? 2 : (dz === 24 ? 2 : 1));
      for (let dx = -hw; dx <= hw; dx += 1) {
        setSafe(g, CX + dx, y, CZ + dz, y === 35 ? pal.bronzeBright(CX + dx, y, CZ + dz) : pal.bronzeAged(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }
  setSafe(g, CX, 36, CZ + 23, pal.lapisBright(CX, 36, CZ + 23), 'emissive_glow');
}

/**
 * Normalizes an angular delta into [-PI, PI].
 */
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

/**
 * Sculpts the three tiered concentric octagonal runic stone dials separated by
 * real g.clear() bearing channels, bronze gear rims, turning lugs, lapis runes,
 * radial light-guide grooves, and the central lapis keystone hub.
 */
function buildTripleConcentricDials(g, pal) {
  // 1. Solid bronze bearing bed plate at gy = 32 under all three concentric dials
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = octDist(dx, dz);
      if (r > 22.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isTrack = (r >= 14.2 && r <= 16.2) || (r >= 8.2 && r <= 10.2) || (r >= 3.8 && r <= 5.2);
      setSafe(
        g,
        x,
        32,
        z,
        isTrack ? pal.bronzeAged(x, 32, z) : pal.basaltDark(x, 32, z),
        isTrack ? 'metallic_forged' : 'stone',
      );
    }
  }

  // Three concentric octagonal dial bands:
  // Outer:  r = 16.0 .. 21.8, y = 33..35, guide angle = +0.55 rad (slightly off-center from +Z PI/2)
  // Middle: r = 10.0 .. 14.2, y = 33..37, guide angle = 1.95 rad
  // Inner:  r =  5.0 ..  8.2, y = 33..39, guide angle = 1.32 rad
  const rings = [
    { rIn: 16.0, rOut: 21.8, yTop: 35, guideAng: 1.15, lugAng: -0.65, runePeriod: 8 },
    { rIn: 10.0, rOut: 14.2, yTop: 37, guideAng: 1.98, lugAng: 0.25, runePeriod: 8 },
    { rIn: 5.0, rOut: 8.2, yTop: 39, guideAng: 1.48, lugAng: -1.85, runePeriod: 4 },
  ];

  // Ensure concentric channel gaps are cleanly carved via g.clear()
  for (let y = 33; y <= 40; y += 1) {
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const r = octDist(dx, dz);
        if ((r > 14.2 && r < 16.0) || (r > 8.2 && r < 10.0) || (r > 3.8 && r < 5.0)) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Build each concentric octagonal dial ring
  for (const rg of rings) {
    const span = Math.ceil(rg.rOut) + 2;
    for (let y = 33; y <= rg.yTop; y += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const r = octDist(dx, dz);
          if (r < rg.rIn || r > rg.rOut) continue;
          const x = CX + dx;
          const z = CZ + dz;
          const ang = Math.atan2(dz, dx);

          // Radial light-guide channel carved cleanly on top layer via g.clear() & floored with lapis glow
          const inGuide = angleDiff(ang, rg.guideAng) < (1.45 / Math.max(5, r));
          if (inGuide && y === rg.yTop) {
            g.clear(x, y, z);
            continue;
          }
          if (inGuide && y === rg.yTop - 1) {
            setSafe(g, x, y, z, pal.lapisBright(x, y, z), 'emissive_glow');
            continue;
          }

          // Forged-bronze gear-toothed outer rim & inner bezel edge
          const isOuterRim = r >= rg.rOut - 1.05;
          const isInnerRim = r <= rg.rIn + 0.85;
          if (isOuterRim || isInnerRim) {
            const tooth = isOuterRim && (Math.round(ang * 12) & 1) === 0;
            const col = tooth || y === rg.yTop ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z);
            setSafe(g, x, y, z, col, 'metallic_forged');
            continue;
          }

          // Lapis-blue runic glyphs inlaid on the top octagonal facets of each ring
          const midR = (rg.rIn + rg.rOut) * 0.5;
          const onRuneBand = y === rg.yTop && Math.abs(r - midR) <= 0.95;
          const runePulse = Math.abs(Math.sin((ang - rg.guideAng) * rg.runePeriod));
          if (onRuneBand && runePulse > 0.45 && runePulse < 0.85) {
            setSafe(g, x, y, z, pal.lapisRune(x, y, z), 'emissive_rune');
          } else {
            const col = y === rg.yTop
              ? (hash3(x, y, z) > 0.62 ? pal.dialLight(x, y, z) : pal.dialBase(x, y, z))
              : pal.basaltDark(x, y, z);
            setSafe(g, x, y, z, col, 'ashlar');
          }
        }
      }
    }

    // Protruding forged-bronze turning lug handle on each ring
    const lugR = (rg.rIn + rg.rOut) * 0.5;
    const lx = Math.round(CX + Math.cos(rg.lugAng) * lugR);
    const lz = Math.round(CZ + Math.sin(rg.lugAng) * lugR);
    for (let dy = 1; dy <= 3; dy += 1) {
      const y = rg.yTop + dy;
      const hw = dy === 3 ? 1 : 1;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          if (dy === 2 && Math.abs(dx) + Math.abs(dz) > 1) continue;
          setSafe(
            g,
            lx + dx,
            y,
            lz + dz,
            dy === 3 ? pal.bronzeBright(lx + dx, y, lz + dz) : pal.bronzeAged(lx + dx, y, lz + dz),
            'metallic_forged',
          );
        }
      }
    }
  }

  // 2. Central bronze-collared octagonal lapis keystone lock hub (r <= 3.8, gy = 33..42)
  for (let y = 33; y <= 42; y += 1) {
    const rHub = y <= 38 ? 3.8 : (y <= 40 ? 3.2 : (y === 41 ? 2.2 : 1.2));
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = octDist(dx, dz);
        if (r > rHub) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y <= 39 && r >= rHub - 1.1) {
          setSafe(g, x, y, z, y === 39 ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z), 'metallic_forged');
        } else {
          // Glowing faceted lapis-cyan keystone crystal at the heart of the dial
          const col = y >= 41 || r <= 1.1 ? pal.lapisBright(x, y, z) : pal.lapisGlow(x, y, z);
          setSafe(g, x, y, z, col, 'emissive_glow');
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
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['stone'] });

  const pal = {
    basaltBase: paint('plaster', 0x3b414a),
    basaltLight: paint('plaster', 0x565e6b),
    basaltDark: paint('plaster', 0x24282e),

    dialBase: paint('plaster', 0x4f5866),
    dialLight: paint('plaster', 0x6c7787),

    bronzeBright: paint('metal', 0xdca944),
    bronzeAged: paint('metal', 0x8a6525),

    lapisRune: paint('glaze', 0x2e7dff),
    lapisGlow: paint('glaze', 0x36b8ff),
    lapisBright: paint('glaze', 0xb8f0ff),
  };

  // 1. Stepped octagonal basalt pedestal grounded flush at gy = 0
  buildBasaltPedestal(g, pal);

  // 2. Triple tiered concentric octagonal runic dials & central lapis keystone hub
  buildTripleConcentricDials(g, pal);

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
  min: Object.freeze({ x: -0.625, y: 0, z: -0.625 }),
  max: Object.freeze({ x: 0.625, y: 1.075, z: 0.625 }),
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
    tag: 'relic_puzzle',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '三层同心符盘',
  nameEn: 'Triple Concentric Runic Dial',
  lore: '三重同心八角玄武岩符盘层层嵌套于阶梯八角台座之上，青铜齿圈与错位拨钮环绕其间，盘面嵌青金发光符印并雕出三道径向导光凹槽，拨齐指向前端青铜指针方可贯通暗锁。',
  category: 'relic',
  domain: 'deepwell_traps_puzzles_and_camps',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'puzzle', 'runic_dial', 'concentric_rings', 'lapis_rune', 'deepwell']),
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
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone', 'ashlar', 'metallic_forged', 'emissive_rune', 'emissive_glow']),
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
