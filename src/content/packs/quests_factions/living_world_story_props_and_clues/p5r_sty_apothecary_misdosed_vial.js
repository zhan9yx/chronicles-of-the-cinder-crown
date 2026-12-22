/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_apothecary_misdosed_vial.js
 * Session 5 Phase 5 (Wave P5F19 / Seat neon04) standalone Part R relic module:
 * `c11_sty_apothecary_misdosed_vial` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Spilled Violet-Residue Apothecary Vial (误配残药瓶):
 * - Stained aged-oak apothecary board strictly grounded at y = 0 (`timber_oak`).
 * - Toppled pale-teal blown-glass apothecary vial (`translucent_crystal`, cavity hollowed
 *   via `g.clear()`) with a forged-brass neck collar (`metallic_forged`) and rolled cork
 *   stopper (`parchment_aged`).
 * - Pure solid micro-voxel spilled wormwood elixir glowing with faint violet-amethyst
 *   alchemical residue (`emissive_rune` + `translucent_crystal` rim + dark herb flecks).
 * - Torn parchment dosage label (`parchment_aged`) bearing faded sepia markings visibly
 *   struck through and doubled in fresh black ink, accompanied by graduated forged-brass
 *   balance weights and an ink-stained brass-nib dip pen (`metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_sty_apothecary_misdosed_vial';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 22;
const GRID_D = 38;
const BOARD_CX = 29;
const BOARD_CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '误配残药瓶',
  nameEn: 'Spilled Violet-Residue Apothecary Vial',
  category: 'relic',
  subCategory: 'story_crime_clue',
  voxelSizeMeters: VOXEL_SIZE,
  clueType: 'tampered_dosage_vial',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'vial_clue_inspect',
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
      id: 'misdosed_vial_clue',
      kind: 'clue',
      socket: 'vial_clue_inspect',
      at: Object.freeze([0.02, 0.04, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'altered_label_text',
      kind: 'text',
      socket: 'vial_clue_inspect',
      at: Object.freeze([-0.04, 0.02, 0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, violet luminescence, glass, and brass.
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
        let chosenMatKey = 'parchment_aged';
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
              const matKey = src.materialKeys[matId] || 'parchment_aged';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'emissive_rune') score += 16;
              else if (matKey === 'metallic_forged') score += 8;
              else if (matKey === 'translucent_crystal') score += 5;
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
 * Sculpts the stained aged-oak apothecary workbench board grounded strictly
 * flush at gy = 0..1.
 */
function buildApothecaryBoard(g, pal) {
  const halfX = 25.8;
  const halfZ = 16.4;
  const cornerR = 3.2;

  for (let z = 2; z <= 36; z += 1) {
    for (let x = 2; x <= 56; x += 1) {
      const d = roundedRectSDF(x, z, BOARD_CX, BOARD_CZ, halfX, halfZ, cornerR);
      if (d > 0) continue;

      const isRim = d > -1.6;
      const isPlankSeam = z === 13 || z === 25;
      const col0 = isRim ? pal.oakRim(x, 0, z) : pal.oakDark(x, 0, z);
      g.set(x, 0, z, col0, 'parchment_aged');

      if (d <= -0.45) {
        const col1 = isRim ? pal.oakDark(x, 1, z)
          : (isPlankSeam ? pal.oakRim(x, 1, z) : pal.oakMid(x, 1, z));
        g.set(x, 1, z, col1, 'parchment_aged');
      }
    }
  }
}

/**
 * Sculpts the toppled pale-teal blown-glass apothecary vial (`translucent_crystal`),
 * hollowed via `g.clear()`, with forged-brass neck collar, trapped violet residue
 * inside, and the rolled-away cork stopper.
 */
function buildToppledTealVial(g, pal) {
  const axisY = 7.4;
  const axisZ = 18.0;

  for (let x = 11; x <= 34; x += 1) {
    // Vial profile along X: flat base (11..12), cylindrical body (13..25),
    // tapered shoulder (26..29), slender neck (30..33), rolled lip (34)
    let outerR = 5.4;
    let innerR = 4.2;
    if (x === 11) {
      outerR = 4.6;
      innerR = 0;
    } else if (x === 12) {
      outerR = 5.2;
      innerR = 0;
    } else if (x >= 26 && x <= 29) {
      const t = (x - 25) / 4;
      outerR = 5.4 - t * 3.1;
      innerR = Math.max(1.2, outerR - 1.1);
    } else if (x >= 30 && x <= 33) {
      outerR = 2.3;
      innerR = 1.25;
    } else if (x === 34) {
      outerR = 2.8;
      innerR = 1.3;
    }

    const isBrassCollar = x === 31 || x === 32;

    for (let y = 2; y <= 14; y += 1) {
      for (let z = 11; z <= 25; z += 1) {
        const r = Math.hypot(y - axisY, z - axisZ);
        if (r > outerR) continue;

        if (innerR > 0 && r <= innerR) {
          // Hollow glass interior cleanly with `g.clear()`
          g.clear(x, y, z);
          // Trapped luminous violet-wormwood residue pooled in the lower belly (y <= 5)
          if (y <= 5 && x >= 13 && x <= 33) {
            const isGlowCore = y === 4 || y === 5;
            g.set(x, y, z, isGlowCore ? pal.elixirGlow(x, y, z) : pal.elixirDeep(x, y, z), 'emissive_rune');
          }
          continue;
        }

        if (isBrassCollar && r >= outerR - 1.1) {
          const col = y >= 9 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const isHighlight = y >= 10 && z <= axisZ;
          const col = isHighlight ? pal.glassBright(x, y, z)
            : (y <= 4 ? pal.glassDeep(x, y, z) : pal.glassTeal(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Torn parchment label remnant still clinging to the upper flank of the vial (x = 16..23)
  for (let x = 16; x <= 23; x += 1) {
    for (let z = 17; z <= 22; z += 1) {
      const dz = z - axisZ;
      const y = Math.round(axisY + Math.sqrt(Math.max(0, 5.5 * 5.5 - dz * dz)));
      if (y < 9 || y > 13) continue;
      if (x === 23 && z >= 20) continue; // jagged torn edge
      const isInk = (x === 18 || x === 20) && z === 19;
      g.set(x, y, z, isInk ? pal.inkSepia(x, y, z) : pal.parchmentMid(x, y, z), 'parchment_aged');
    }
  }

  // Rolled-away tapered dark cork stopper resting at back-right (x = 40..44, z = 9..12)
  for (let x = 40; x <= 44; x += 1) {
    const r = x <= 41 ? 1.8 : 1.45;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) > r) continue;
        const y = 3 + dy;
        const z = 10 + dz;
        if (y < 2) continue;
        g.set(x, y, z, x >= 43 ? pal.corkStained(x, y, z) : pal.corkLight(x, y, z), 'cork_wood');
      }
    }
  }
}

/**
 * Sculpts the organic spilled puddle of luminous violet-wormwood residue
 * flowing from the vial mouth across the oak board (`emissive_rune` +
 * `translucent_crystal` edge meniscus + dark wormwood herb flecks).
 */
function buildSpilledVioletElixir(g, pal) {
  const lobes = [
    { cx: 36.5, cz: 18.5, rx: 4.5, rz: 3.6 },
    { cx: 42.5, cz: 19.5, rx: 6.4, rz: 5.2 },
    { cx: 47.0, cz: 22.0, rx: 4.8, rz: 4.2 },
    { cx: 39.5, cz: 24.5, rx: 4.0, rz: 3.4 },
    { cx: 48.5, cz: 16.5, rx: 3.2, rz: 2.6 },
  ];

  for (let z = 12; z <= 29; z += 1) {
    for (let x = 33; x <= 53; x += 1) {
      let minNorm = 99;
      for (const lb of lobes) {
        const d = Math.hypot((x - lb.cx) / lb.rx, (z - lb.cz) / lb.rz);
        if (d < minNorm) minNorm = d;
      }
      if (minNorm > 1.0) continue;

      const h = hash3D(x, 2, z, 59);
      if (minNorm > 0.82) {
        // Thin translucent lavender-violet liquid rim
        g.set(x, 2, z, pal.elixirRim(x, 2, z), 'translucent_crystal');
      } else if (h > 0.88 && minNorm > 0.35) {
        // Dark crushed wormwood herbal sediment fleck suspended in the spill
        g.set(x, 2, z, pal.wormwoodHerb(x, 2, z), 'foliage_moss');
      } else {
        const isBrightCenter = minNorm < 0.45 || h > 0.65;
        const col = isBrightCenter ? pal.elixirGlow(x, 2, z) : pal.elixirDeep(x, 2, z);
        g.set(x, 2, z, col, 'emissive_rune');
        // Raised surface tension crest at the core of the spill near the mouth
        if (minNorm < 0.35 && x <= 44) {
          g.set(x, 3, z, pal.elixirGlow(x, 3, z), 'emissive_rune');
        }
      }
    }
  }

  // Two stray glowing violet droplets near the front-right edge
  for (const [dx, dz] of [[50, 27], [34, 26]]) {
    g.set(dx, 2, dz, pal.elixirGlow(dx, 2, dz), 'emissive_rune');
    g.set(dx + 1, 2, dz, pal.elixirRim(dx + 1, 2, dz), 'translucent_crystal');
  }
}

/**
 * Sculpts the torn parchment dosage slip lying flat in front of the vial,
 * showing faded sepia strokes struck through and doubled in fresh black ink.
 */
function buildAlteredDosageLabel(g, pal) {
  for (let z = 25; z <= 33; z += 1) {
    for (let x = 13; x <= 29; x += 1) {
      // Ragged torn corners on right and top-left
      if (x >= 28 && z <= 27) continue;
      if (x <= 14 && z >= 32) continue;
      if (x === 29 && ((z % 2) === 0)) continue;

      const isEdge = x === 13 || x === 29 || z === 25 || z === 33;
      const col = isEdge ? pal.parchmentEdge(x, 2, z) : pal.parchmentMid(x, 2, z);
      g.set(x, 2, z, col, 'parchment_aged');
    }
  }

  // Original faded sepia prescription lines on left half (x = 15..20)
  for (const lz of [27, 29, 31]) {
    for (let x = 15; x <= 20; x += 1) {
      if ((x + lz) % 3 === 0) continue;
      g.set(x, 2, lz, pal.inkSepia(x, 2, lz), 'parchment_aged');
    }
  }

  // Fresh black-ink strike-through over original dosage & bold doubled dosage mark (x = 22..27)
  // Strike-through diagonal across old dose at x = 20..22
  strand(g, [[20, 2, 27], [22, 2, 31]], (x, y, z) => pal.inkBlack(x, y, z), 0, 'parchment_aged');
  // Bold doubled dosage numerals ("II" -> "IV" / double-thick tally strokes) in fresh black ink
  for (const ix of [24, 26, 27]) {
    for (let z = 27; z <= 31; z += 1) {
      g.set(ix, 2, z, pal.inkBlack(ix, 2, z), 'parchment_aged');
    }
  }
  g.set(25, 2, 30, pal.inkBlack(25, 2, 30), 'parchment_aged');
  // Small dark ink blot smudge near bottom-right corner of label
  g.set(27, 2, 32, pal.inkBlack(27, 2, 32), 'parchment_aged');
  g.set(28, 2, 32, pal.inkBlack(28, 2, 32), 'parchment_aged');
}

/**
 * Sculpts three graduated forged-brass apothecary balance weights at the
 * back-left and an ink-stained brass-nib dip pen at the front-right.
 */
function buildWeightsAndDipPen(g, pal) {
  // 1. Three graduated brass apothecary scale weights (`天平砝码`, back-left)
  const weights = [
    { cx: 10, cz: 8, r: 2.5, h: 6 },
    { cx: 16, cz: 7, r: 2.0, h: 5 },
    { cx: 21, cz: 9, r: 1.5, h: 4 },
  ];
  for (const wt of weights) {
    for (let y = 2; y <= 2 + wt.h; y += 1) {
      const isKnob = y >= 2 + wt.h - 1;
      const rad = isKnob ? Math.max(0.8, wt.r * 0.45) : wt.r;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const x = wt.cx + dx;
          const z = wt.cz + dz;
          const col = isKnob || y === 2 + wt.h - 2
            ? pal.brassBright(x, y, z)
            : (y <= 3 ? pal.brassDark(x, y, z) : pal.brassMid(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Ink-stained dip pen resting diagonally at front-right (x = 34..51, z = 29..33)
  const penShaft = [
    [37, 2, 32],
    [42, 2, 31],
    [47, 3, 30],
    [51, 3, 29],
  ];
  strand(g, penShaft, (x, y, z) => pal.penWood(x, y, z), 0, 'timber_oak');
  // Forged-brass nib ferrule & ink-dipped tip pointing toward the altered label
  g.set(36, 2, 32, pal.brassBright(36, 2, 32), 'metallic_forged');
  g.set(35, 2, 32, pal.brassMid(35, 2, 32), 'metallic_forged');
  g.set(34, 2, 32, pal.inkBlack(34, 2, 32), 'parchment_aged');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakRim: paint('timber', 0x382315),
    oakDark: paint('timber', 0x4f331f),
    oakMid: paint('timber', 0x6b472c),

    glassDeep: paint('glaze', 0x43858a),
    glassTeal: paint('glaze', 0x73c2c4),
    glassBright: paint('glaze', 0xb8ebe8),

    brassDark: paint('metal', 0x6e5124),
    brassMid: paint('metal', 0xa67c38),
    brassBright: paint('metal', 0xdcb25e),

    elixirDeep: paint('glaze', 0x7824b8),
    elixirGlow: paint('glaze', 0xc86bff),
    elixirRim: paint('glaze', 0xb084d9),
    wormwoodHerb: paint('plaster', 0x2f4d28),

    corkLight: paint('plaster', 0xa87c4f),
    corkStained: paint('plaster', 0x6b3a6e),

    parchmentEdge: paint('plaster', 0xc9b489),
    parchmentMid: paint('plaster', 0xe8d9b5),
    inkSepia: paint('plaster', 0x6e5034),
    inkBlack: paint('plaster', 0x1a1921),
    penWood: paint('timber', 0x4a241c),
  };

  // 1. Stained oak apothecary workbench board grounded strictly at gy = 0
  buildApothecaryBoard(g, pal);

  // 2. Toppled pale-teal blown-glass vial with brass collar & cork stopper
  buildToppledTealVial(g, pal);

  // 3. Spilled luminous violet-wormwood elixir puddle & droplets
  buildSpilledVioletElixir(g, pal);

  // 4. Torn parchment dosage label with ink-altered doubled dosage markings
  buildAlteredDosageLabel(g, pal);

  // 5. Graduated brass apothecary balance weights & ink-stained dip pen
  buildWeightsAndDipPen(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & glow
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.156, y: 0.084, z: 0.102 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '误配残药瓶',
  nameEn: 'Spilled Violet-Residue Apothecary Vial',
  lore: '倾倒的青透药瓶流出微泛紫光的苦艾残液，破损药签上的剂量被人用墨迹悄悄改大了一倍。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'clue',
    'story_prop',
    'apothecary',
    'vial',
    'poison',
    'wormwood',
    'evidence',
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
