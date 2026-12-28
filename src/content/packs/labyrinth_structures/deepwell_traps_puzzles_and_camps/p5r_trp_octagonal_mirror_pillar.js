/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_octagonal_mirror_pillar.js
 * Session 5 Phase 5 (Wave P5F18 / Seat neon04) standalone Part R relic module:
 * `c11_trp_octagonal_mirror_pillar` (`pack_c11_deepwell_traps_puzzles_and_camps`).
 *
 * Octagonal Mirror Refraction Pillar (八向镜折射柱):
 * - Stepped dark-basalt and patinated-bronze octagonal turntable pedestal (~0.85m wide x
 *   1.75m tall) strictly grounded at y = 0 (`matte_voxel` + `metallic_forged`), ringed with
 *   a 16-tooth forged-bronze ratchet gear, spring pawl, and four capstan turn-bars for
 *   45-degree detent indexing.
 * - Fluted octagonal bronze-and-slate column rising to a twin-armed bronze gimbal yoke
 *   (`metallic_forged`) with an open aperture cleared via `g.clear()`.
 * - Cradles a faceted silver-white polished refracting prism mirror (`translucent_crystal`)
 *   with luminous optical focal core, directional beam target reticles, and 8-way compass
 *   alignment pips (`emissive_rune`).
 */

import { paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_trp_octagonal_mirror_pillar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 42;
const GRID_H = 74;
const GRID_D = 42;
const CX = 21;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '八向镜折射柱',
  nameEn: 'Octagonal Mirror Refraction Pillar',
  category: 'relic',
  subCategory: 'optical_refraction_pillar',
  voxelSizeMeters: VOXEL_SIZE,
  detentAnglesDeg: 45,
  beamCenterY: 1.25,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'mirror_pillar_turn',
      kind: 'puzzle_turntable',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.88 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mirror_turntable_control',
      kind: 'control',
      socket: 'mirror_pillar_turn',
      at: Object.freeze([0, 0.35, 0.34]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'mirror_beam_light',
      kind: 'light',
      socket: 'mirror_pillar_turn',
      at: Object.freeze([0, 1.25, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'octagonal_mirror_turntable',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.22, 0]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.7854,
    description: '45-degree indexed bronze ratchet turntable rotating the silver refracting prism',
  }),
]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, optical beam glow, and prism facets.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = new VoxelCraftGrid(dw, dh, dd, { voxelSizeMeters: src.voxelSizeMeters * 2, materialKeys: ['stone'] });

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 'stone';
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
              const matKey = (matId > 0 ? src.materialKeys[matId - 1] : null) || 'stone';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'emissive_rune') score += 16;
              else if (matKey === 'translucent_crystal') score += 9;
              else if (matKey === 'metallic_forged') score += 5;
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
 * Sculpts the stepped octagonal basalt foundation, 16-tooth bronze ratchet
 * turntable ring, spring pawl latch, and four capstan turn-bars (gy = 0..15).
 */
function buildOctagonalRatchetBase(g, pal) {
  // 1. Broad octagonal dark-basalt foundation tier (gy = 0..4), strictly flush at gy = 0
  for (let y = 0; y <= 4; y += 1) {
    const maxOct = y <= 2 ? 15.2 : 13.8;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const od = octDist(dx, dz);
        if (od > maxOct) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isEdge = od >= maxOct - 1.1;
        const col = isEdge ? pal.basaltLight(x, y, z)
          : (y <= 1 ? pal.basaltDeep(x, y, z) : pal.basaltMid(x, y, z));
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 8-way compass alignment rune pips inlaid into the stone base step at gy = 4
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const px = Math.round(CX + Math.cos(ang) * 13.2);
    const pz = Math.round(CZ + Math.sin(ang) * 13.2);
    g.set(px, 4, pz, k === 2 ? pal.beamCore(px, 4, pz) : pal.runeCyan(px, 4, pz), 'emissive_rune');
  }

  // 2. Stepped bronze turntable drum & 16-tooth forged ratchet gear (gy = 5..12)
  for (let y = 5; y <= 12; y += 1) {
    const isRatchetBand = y >= 6 && y <= 8;
    const baseOct = y <= 8 ? 11.4 : (y <= 10 ? 10.6 : 9.4);
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        const od = octDist(dx, dz);
        const x = CX + dx;
        const z = CZ + dz;

        if (isRatchetBand && r >= 10.8 && r <= 13.6) {
          // 16 crisp radial ratchet teeth around the perimeter
          const ang = Math.atan2(dz, dx) + Math.PI;
          const toothPhase = (ang / (Math.PI * 2)) * 16;
          const frac = toothPhase - Math.floor(toothPhase);
          if (frac < 0.45 && r <= 13.3) {
            const col = r >= 12.2 ? pal.bronzeBright(x, y, z) : pal.bronzeMid(x, y, z);
            g.set(x, y, z, col, 'metallic_forged');
          }
          continue;
        }

        if (od > baseOct) continue;
        const isTrim = y === 5 || y === 10 || y === 12;
        const col = isTrim ? pal.bronzeBright(x, y, z)
          : (hash3D(x, y, z, 17) > 0.78 ? pal.bronzeVerdigris(x, y, z) : pal.bronzeDark(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Mechanical iron spring-pawl latch engaging the ratchet ring at +Z (gy = 5..8)
  for (let y = 5; y <= 8; y += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(CX + dx, y, CZ + 14, pal.steelMid(CX + dx, y, CZ + 14), 'metallic_forged');
    }
  }
  g.set(CX, 7, CZ + 13, pal.steelBright(CX, 7, CZ + 13), 'metallic_forged');

  // 4. Four forged-bronze capstan turn-bars protruding at N/S/E/W (gy = 11..12)
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [ux, uz] of dirs) {
    for (let t = 9; t <= 14; t += 1) {
      const x = CX + ux * t;
      const z = CZ + uz * t;
      const isKnob = t >= 13;
      for (let y = 11; y <= 12; y += 1) {
        g.set(x, y, z, isKnob ? pal.bronzeBright(x, y, z) : pal.bronzeMid(x, y, z), 'metallic_forged');
      }
      if (isKnob) {
        g.set(x + uz, 11, z + ux, pal.bronzeBright(x + uz, 11, z + ux), 'metallic_forged');
        g.set(x - uz, 11, z - ux, pal.bronzeBright(x - uz, 11, z - ux), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the fluted octagonal bronze-and-slate pillar shaft rising to the
 * flared gimbal capital (gy = 13..38).
 */
function buildOctagonalColumn(g, pal) {
  for (let y = 13; y <= 38; y += 1) {
    const isRing = y === 19 || y === 20 || y === 29 || y === 30;
    const isCapital = y >= 35;
    let maxOct = 7.8 - ((y - 13) / 22) * 1.1;
    if (isRing) maxOct += 0.9;
    if (isCapital) maxOct = 7.4 + (y - 34) * 0.85;

    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const od = octDist(dx, dz);
        if (od > maxOct) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Vertical recessed dark-stone flutes on the 4 cardinal faces of the shaft
        const onShaft = !isRing && !isCapital && y >= 15 && y <= 33;
        const isFlute = onShaft && od >= maxOct - 1.0 && ((Math.abs(dx) <= 1) || (Math.abs(dz) <= 1));
        if (isFlute) {
          g.set(x, y, z, pal.basaltMid(x, y, z), 'ashlar');
          continue;
        }

        if (isCapital && y === 38 && od >= maxOct - 1.2) {
          // Etched brass degree ring on top of capital
          const isTick = (dx === 0) || (dz === 0) || (Math.abs(dx) === Math.abs(dz));
          g.set(x, y, z, isTick ? pal.runeCyan(x, y, z) : pal.bronzeBright(x, y, z),
            isTick ? 'emissive_rune' : 'metallic_forged');
        } else {
          const col = isRing || y >= 37 ? pal.bronzeBright(x, y, z)
            : (od >= maxOct - 1.1 ? pal.bronzeMid(x, y, z) : pal.bronzeDark(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the twin-armed forged-bronze gimbal yoke, clears the central optical
 * aperture with `g.clear()`, mounts the faceted silver-white polished refracting
 * prism mirror (`translucent_crystal`), and adds the luminous focal core and
 * directional target beam reticles (`emissive_rune`).
 */
function buildGimbalAndRefractingPrism(g, pal) {
  // 1. Twin arched forged-bronze gimbal yoke arms (gy = 39..64) flanking -X and +X
  for (let y = 39; y <= 64; y += 1) {
    const t = (y - 39) / 25;
    const armOffset = Math.round(9.4 - Math.pow(Math.abs(t - 0.45) * 1.45, 2) * 3.8);
    for (const side of [-1, 1]) {
      const ax = CX + side * armOffset;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 2) continue;
          const x = ax + dx;
          const z = CZ + dz;
          const isBoss = y >= 49 && y <= 52 && Math.abs(dz) <= 1;
          const col = isBoss ? pal.bronzeBright(x, y, z)
            : (dz === 0 ? pal.bronzeMid(x, y, z) : pal.bronzeDark(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Crown arch & pointed bronze-crystal finial spire joining the yoke (gy = 63..71)
  for (let y = 63; y <= 66; y += 1) {
    const halfX = Math.max(2, 7 - (y - 63) * 2);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (Math.abs(dz) === 2 && Math.abs(dx) === halfX) continue;
        g.set(CX + dx, y, CZ + dz, y >= 65 ? pal.bronzeBright(CX + dx, y, CZ + dz) : pal.bronzeMid(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }
  // Crystal finial tip (gy = 67..71)
  for (let y = 67; y <= 71; y += 1) {
    const r = y <= 68 ? 1.5 : (y <= 69 ? 1.1 : 0.4);
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const isTip = y >= 70;
        g.set(CX + dx, y, CZ + dz,
          isTip ? pal.beamCore(CX + dx, y, CZ + dz) : pal.prismBright(CX + dx, y, CZ + dz),
          isTip ? 'emissive_rune' : 'translucent_crystal');
      }
    }
  }

  // 3. Explicitly clear central optical aperture inside the gimbal yoke via `g.clear()`
  for (let y = 40; y <= 61; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        g.clear(CX + dx, y, CZ + dz);
      }
    }
  }

  // 4. Lower & upper bronze pivot spindles holding the prism (gy = 39..42 & 60..62)
  for (let y = 39; y <= 42; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        g.set(CX + dx, y, CZ + dz, pal.steelMid(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }
  for (let y = 60; y <= 62; y += 1) {
    g.set(CX, y, CZ, pal.steelBright(CX, y, CZ), 'metallic_forged');
  }

  // 5. Faceted silver-white polished refracting prism mirror (`折光棱镜`, gy = 43..59)
  // Angled at 45 degrees in XZ plane (mirror normal pointing toward +X/+Z diagonal)
  for (let y = 43; y <= 59; y += 1) {
    const dy = (y - 51) / 8.5;
    const taper = 1 - Math.abs(dy) * 0.42; // diamond-cut bipyramid prism silhouette
    const maxU = 5.4 * taper;
    const maxV = 2.4 * taper;

    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        // Rotate coordinates by 45 deg for angled optical mirror plane
        const u = (dx - dz) * 0.70710678;
        const v = (dx + dz) * 0.70710678;
        if (Math.abs(u) > maxU || Math.abs(v) > maxV) continue;
        // Faceted octagonal bevel cut along prism edges
        if (Math.abs(u) / maxU + Math.abs(v) / maxV > 1.48) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isBacking = v < -maxV * 0.45;
        const isRimFrame = Math.abs(u) >= maxU - 0.85 && Math.abs(v) <= 0.9;

        if (isBacking || isRimFrame) {
          // Polished silver-steel mirror backing & edge clamp
          const col = isRimFrame ? pal.steelBright(x, y, z) : pal.steelMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          // Translucent silver-white faceted crystal refracting prism
          const isFacetHighlight = v > maxV * 0.35 || Math.abs(dy) > 0.6;
          const col = isFacetHighlight ? pal.prismBright(x, y, z) : pal.prismIce(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 6. Luminous optical focal core & directional beam refraction nodes (`emissive_rune`)
  for (let y = 49; y <= 53; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, y - 51, dz) > 1.65) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isCenter = dx === 0 && dz === 0 && y === 51;
        g.set(x, y, z, isCenter ? pal.beamCore(x, y, z) : pal.runeCyan(x, y, z), 'emissive_rune');
      }
    }
  }

  // Subtle glowing beam target aperture reticle on the front (+Z) & side (+X) capital rim
  for (const [tx, tz] of [[CX, CZ + 9], [CX + 9, CZ]]) {
    g.set(tx, 37, tz, pal.beamCore(tx, 37, tz), 'emissive_rune');
    g.set(tx, 36, tz, pal.runeCyan(tx, 36, tz), 'emissive_rune');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['stone'] });

  const pal = {
    basaltDeep: paint('ashlar', 0x20242b),
    basaltMid: paint('ashlar', 0x323842),
    basaltLight: paint('ashlar', 0x4b5361),

    bronzeDark: paint('metal', 0x5c4424),
    bronzeMid: paint('metal', 0x8f6b38),
    bronzeBright: paint('metal', 0xc79d56),
    bronzeVerdigris: paint('metal', 0x547d6e),

    steelMid: paint('metal', 0x7a8596),
    steelBright: paint('metal', 0xbcc8d9),

    prismIce: paint('glaze', 0xb8d9ed),
    prismBright: paint('glaze', 0xe6f4fc),

    runeCyan: paint('glaze', 0x52c8ff),
    beamCore: paint('glaze', 0xe0fbff),
  };

  // 1. Stepped octagonal stone base, 16-tooth bronze ratchet gear & capstan bars
  buildOctagonalRatchetBase(g, pal);

  // 2. Fluted octagonal bronze-and-slate pillar column & degree capital
  buildOctagonalColumn(g, pal);

  // 3. Twin-armed bronze gimbal yoke, faceted silver-white prism & beam focal core
  buildGimbalAndRefractingPrism(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding, prism & beam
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
  min: Object.freeze({ x: -0.3875, y: 0, z: -0.3875 }),
  max: Object.freeze({ x: 0.3875, y: 1.80, z: 0.3875 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '八向镜折射柱',
  nameEn: 'Octagonal Mirror Refraction Pillar',
  lore: '八角阶梯青铜转座托起银白抛光折光棱镜，底座棘齿每拨一格偏转四十五度，将导光束精准折向靶槽。',
  category: 'relic',
  domain: 'deepwell_traps_puzzles_and_camps',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'puzzle',
    'mirror',
    'refraction',
    'prism',
    'octagonal',
    'deepwell',
    'dungeon',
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
