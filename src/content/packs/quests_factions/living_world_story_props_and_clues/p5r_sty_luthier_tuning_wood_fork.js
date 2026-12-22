/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_luthier_tuning_wood_fork.js
 * Session 5 Phase 5 (Wave P5F20 / Seat neon04) standalone Part R relic module:
 * `c11_sty_luthier_tuning_wood_fork` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Master Luthier Brass-Inlaid Tuning Fork (校音老木叉):
 * - Rosewood presentation case strictly grounded at y = 0 with hinged propped lid,
 *   forged-brass corner guards, rear hinges, and clasp (`matte_voxel` + `metallic_forged`).
 * - Recessed interior hollowed via `g.clear()` and lined with plush deep-crimson velvet
 *   cushioning (`matte_voxel`).
 * - Master luthier tuning fork resting on the velvet bed: turned rosewood handle inlaid
 *   with a brass theater seat-number plate (`metallic_forged`), sweeping brass yoke, and
 *   twin parallel resonant brass prongs cleanly separated via `g.clear()`.
 * - Accompanied by a felt-tipped rosewood striking mallet and an amber rosin cube
 *   (`glazed_ceramic`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_sty_luthier_tuning_wood_fork';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 22;
const GRID_D = 36;
const BOX_CX = 30;
const BOX_CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '校音老木叉',
  nameEn: 'Master Luthier Brass-Inlaid Tuning Fork',
  category: 'relic',
  subCategory: 'story_acoustic_relic',
  voxelSizeMeters: VOXEL_SIZE,
  pitchStandard: 'forest_spring_a4',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tuning_fork_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tuning_fork_clue',
      kind: 'clue',
      socket: 'tuning_fork_inspect',
      at: Object.freeze([0.02, 0.04, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'seat_number_text',
      kind: 'text',
      socket: 'tuning_fork_inspect',
      at: Object.freeze([-0.06, 0.045, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'luthier_case_lid',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.036, -0.072]),
    minOffsetMeters: 0,
    maxOffsetMeters: 1.35,
    description: 'Hinged rosewood luthier presentation case lid lined in crimson velvet',
  }),
]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, brass tuning tines, and velvet bed.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 'timber_walnut';
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 'timber_walnut';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'metallic_forged') score += 10;
              else if (matKey === 'glazed_ceramic') score += 5;
              if (oy === 1) score += 1;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Sculpts the rosewood luthier presentation tray (gy = 0..5), hollows the
 * interior with `g.clear()`, installs the plush crimson velvet liner, and
 * builds the propped-open hinged lid with brass hardware.
 */
function buildRosewoodCaseAndVelvet(g, pal) {
  // 1. Rosewood presentation tray base strictly grounded at gy = 0..5
  for (let y = 0; y <= 5; y += 1) {
    for (let z = 8; z <= 30; z += 1) {
      for (let x = 4; x <= 55; x += 1) {
        const isInterior = x >= 7 && x <= 52 && z >= 11 && z <= 27 && y >= 2;
        if (isInterior) {
          g.clear(x, y, z);
          continue;
        }

        // Brass corner guard brackets on all four exterior corners (gy = 0..5)
        const isCorner = (x <= 6 || x >= 53) && (z <= 10 || z >= 28);
        if (isCorner && (x === 4 || x === 55 || z === 8 || z === 30)) {
          const col = y === 5 || y === 0 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const isRim = y === 5;
          const col = isRim ? pal.rosewoodLight(x, y, z)
            : (y <= 1 ? pal.rosewoodDark(x, y, z) : pal.rosewoodMid(x, y, z));
          g.set(x, y, z, col, 'timber_walnut');
        }
      }
    }
  }

  // Front forged-brass clasp latch (x = 27..32, z = 31, gy = 2..5)
  for (let y = 2; y <= 5; y += 1) {
    for (let x = 27; x <= 32; x += 1) {
      const isKeyhole = y === 3 && (x === 29 || x === 30);
      g.set(x, y, 31, isKeyhole ? pal.brassDark(x, y, 31) : pal.brassBright(x, y, 31), 'metallic_forged');
    }
  }

  // 2. Plush crimson velvet cushion bed inside the hollowed tray (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    for (let z = 11; z <= 27; z += 1) {
      for (let x = 7; x <= 52; x += 1) {
        const isInnerBorder = x === 7 || x === 52 || z === 11 || z === 27;
        const isTuft = y === 3 && ((x % 5 === 0 && z % 4 === 0) || hash3D(x, y, z, 23) > 0.78);
        const col = isInnerBorder ? pal.velvetDeep(x, y, z)
          : (isTuft ? pal.velvetHighlight(x, y, z) : pal.velvetMid(x, y, z));
        g.set(x, y, z, col, 'cloth_velvet');
      }
    }
  }
  // Raised velvet bolster cushion pad under the tuning fork center (gy = 4, z = 12..23)
  for (let z = 12; z <= 23; z += 1) {
    for (let x = 9; x <= 50; x += 1) {
      const isEdge = x === 9 || x === 50 || z === 12 || z === 23;
      g.set(x, 4, z, isEdge ? pal.velvetDeep(x, 4, z) : pal.velvetMid(x, 4, z), 'cloth_velvet');
    }
  }

  // 3. Twin rear forged-brass hinges joining base & open lid (z = 7..8, gy = 4..7)
  for (const hx of [14, 45]) {
    for (let y = 4; y <= 7; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        g.set(hx + dx, y, 7, y === 5 || y === 6 ? pal.brassBright(hx + dx, y, 7) : pal.brassMid(hx + dx, y, 7), 'metallic_forged');
      }
    }
  }

  // 4. Propped-open rosewood presentation lid angled back along z = 4..8 (gy = 6..18)
  for (let h = 0; h <= 12; h += 1) {
    const y = 6 + h;
    const zBack = Math.round(7.8 - h * 0.28);
    for (let x = 4; x <= 55; x += 1) {
      const isFrame = x <= 6 || x >= 53 || h <= 1 || h >= 11;
      // Outer rosewood lid shell
      g.set(x, y, zBack - 1, isFrame ? pal.rosewoodDark(x, y, zBack - 1) : pal.rosewoodMid(x, y, zBack - 1), 'timber_walnut');
      // Inner lid lining: plush crimson velvet + rosewood frame
      if (isFrame) {
        g.set(x, y, zBack, pal.rosewoodLight(x, y, zBack), 'timber_walnut');
      } else {
        const isPlaque = x >= 22 && x <= 37 && h >= 5 && h <= 8;
        if (isPlaque) {
          const isEngraved = h === 6 || h === 7 ? ((x % 2) === 0) : false;
          g.set(x, y, zBack, isEngraved ? pal.brassDark(x, y, zBack) : pal.brassBright(x, y, zBack), 'metallic_forged');
        } else {
          g.set(x, y, zBack, hash3D(x, y, zBack, 41) > 0.65 ? pal.velvetHighlight(x, y, zBack) : pal.velvetMid(x, y, zBack), 'cloth_velvet');
        }
      }
    }
  }
}

/**
 * Sculpts the master luthier rosewood-handled brass-inlaid tuning fork
 * resting on the crimson velvet bed, with engraved theater seat-number
 * brass plate and twin resonant prongs cleanly separated via `g.clear()`.
 */
function buildBrassInlaidTuningFork(g, pal) {
  const fz = 17; // centerline Z of the tuning fork

  // 1. Turned rosewood resonance handle (x = 10..24, gy = 5..7)
  for (let x = 10; x <= 24; x += 1) {
    const isFoot = x <= 11;
    const isCollar = x === 12 || x === 24;
    const halfZ = isFoot ? 2 : 1;
    const topY = isFoot || (x >= 15 && x <= 22) ? 7 : 6;

    for (let y = 5; y <= topY; y += 1) {
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (y === 7 && Math.abs(dz) === 2) continue;
        const z = fz + dz;
        if (isCollar || (x === 10 && dz === 0 && y === 6)) {
          g.set(x, y, z, y >= 6 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z), 'metallic_forged');
        } else {
          const col = y === topY ? pal.rosewoodSheen(x, y, z) : pal.rosewoodMid(x, y, z);
          g.set(x, y, z, col, y === topY && Math.abs(dz) === 0 ? 'glazed_ceramic' : 'timber_walnut');
        }
      }
    }
  }

  // Engraved brass theater seat-number nameplate inlaid on top of the handle (x = 15..22, gy = 7)
  for (let x = 15; x <= 22; x += 1) {
    const isSeatNum = x === 16 || x === 18 || x === 19 || x === 21;
    g.set(x, 7, fz, isSeatNum ? pal.brassDark(x, 7, fz) : pal.brassBright(x, 7, fz), 'metallic_forged');
  }

  // 2. Sweeping U-shaped forged-brass yoke shoulder (x = 25..30, gy = 5..7)
  const shoulderMap = [
    { x: 25, zMin: -2, zMax: 2 },
    { x: 26, zMin: -3, zMax: 3 },
    { x: 27, zMin: -4, zMax: 4 },
    { x: 28, zMin: -4, zMax: 4 },
    { x: 29, zMin: -4, zMax: 4 },
    { x: 30, zMin: -4, zMax: 4 },
  ];
  for (const sm of shoulderMap) {
    for (let y = 5; y <= 7; y += 1) {
      for (let dz = sm.zMin; dz <= sm.zMax; dz += 1) {
        const z = fz + dz;
        const col = y === 7 ? pal.brassBright(sm.x, y, z) : pal.brassMid(sm.x, y, z);
        g.set(sm.x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Twin parallel resonant forged-brass tuning prongs (x = 30..49, z = fz ± 3..4, gy = 5..7)
  for (let x = 30; x <= 49; x += 1) {
    for (const side of [-1, 1]) {
      for (const offset of [3, 4]) {
        const z = fz + side * offset;
        for (let y = 5; y <= 7; y += 1) {
          // Subtle bevel at extreme tips (x = 49)
          if (x === 49 && y === 7 && offset === 4) continue;
          const isHighlight = y === 7 || (offset === 3 && y === 6);
          const col = isHighlight ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 4. Explicitly clear the U-shaped acoustic slot between the twin brass prongs via `g.clear()`
  for (let x = 28; x <= 50; x += 1) {
    const innerHalfZ = x === 28 ? 1 : 2;
    for (let y = 5; y <= 8; y += 1) {
      for (let dz = -innerHalfZ; dz <= innerHalfZ; dz += 1) {
        g.clear(x, y, fz + dz);
      }
    }
  }
}

/**
 * Sculpts the small felt-tipped rosewood striking mallet and amber luthier
 * rosin cube resting in the front compartment of the velvet tray.
 */
function buildMalletAndRosin(g, pal) {
  // 1. Felt-tipped rosewood striker mallet (x = 13..34, z = 25, gy = 4..5)
  strand(g, [[17, 4, 25], [34, 4, 25]], (x, y, z) => pal.rosewoodLight(x, y, z), 0, 'timber_walnut');
  g.set(16, 4, 25, pal.brassBright(16, 4, 25), 'metallic_forged');
  // Soft cream-felt mallet striking head (x = 13..15, z = 24..26, gy = 4..5)
  for (let y = 4; y <= 5; y += 1) {
    for (let z = 24; z <= 26; z += 1) {
      for (let x = 13; x <= 15; x += 1) {
        if (y === 5 && (x === 13 || x === 15) && (z === 24 || z === 26)) continue;
        g.set(x, y, z, y === 5 ? pal.feltBright(x, y, z) : pal.feltMid(x, y, z), 'cloth_velvet');
      }
    }
  }

  // 2. Amber luthier rosin cube tucked in front-right velvet pocket (x = 43..47, z = 24..26, gy = 4..5)
  for (let y = 4; y <= 5; y += 1) {
    for (let z = 24; z <= 26; z += 1) {
      for (let x = 43; x <= 47; x += 1) {
        const col = y === 5 ? pal.rosinBright(x, y, z) : pal.rosinDeep(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    rosewoodDark: paint('timber', 0x2b1114),
    rosewoodMid: paint('timber', 0x4a1d21),
    rosewoodLight: paint('timber', 0x692b2e),
    rosewoodSheen: paint('glaze', 0x7d3538),

    velvetDeep: paint('silk', 0x4d0d17),
    velvetMid: paint('silk', 0x7a1624),
    velvetHighlight: paint('silk', 0xa12233),

    brassDark: paint('metal', 0x6e5120),
    brassMid: paint('metal', 0xb38836),
    brassBright: paint('metal', 0xe8c064),

    feltMid: paint('plaster', 0xd6cfc0),
    feltBright: paint('plaster', 0xf0ebe0),

    rosinDeep: paint('glaze', 0xb86614),
    rosinBright: paint('glaze', 0xe8992a),
  };

  // 1. Rosewood luthier presentation case, crimson velvet cushion & propped lid
  buildRosewoodCaseAndVelvet(g, pal);

  // 2. Rosewood-handled brass-inlaid tuning fork with twin prongs & seat-number plate
  buildBrassInlaidTuningFork(g, pal);

  // 3. Felt-tipped rosewood striking mallet & amber rosin cube
  buildMalletAndRosin(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & brass fork
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.087 }),
  max: Object.freeze({ x: 0.156, y: 0.114, z: 0.087 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '校音老木叉',
  nameEn: 'Master Luthier Brass-Inlaid Tuning Fork',
  lore: '紫檀柄嵌黄铜双股校音叉卧在红绒垫上，轻叩即发出清越悠长的林泉基准音，叉柄刻有剧院席号。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'clue',
    'story_prop',
    'luthier',
    'tuning_fork',
    'music',
    'theater',
    'rosewood',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
