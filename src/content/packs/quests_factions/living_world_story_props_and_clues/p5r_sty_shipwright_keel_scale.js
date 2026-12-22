/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_shipwright_keel_scale.js
 * Session 5 Phase 5 (Wave P5F21 / Seat neon04) standalone Part R relic module:
 * `c11_sty_shipwright_keel_scale` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Brass-Graduated Shipwright Keel Scale (船匠比例尺):
 * - Oak shipwright drafting board strictly grounded at y = 0 with a tacked vellum
 *   hull-curve blueprint showing inked shallow-draft keel arcs (`parchment_aged`).
 * - Half-foot wooden clipper hull skeleton model resting on twin walnut cradles:
 *   sweeping shallow-draft wave-piercing keel spine, curved clipper stempost, nine
 *   open wooden hull ribs with genuine see-through bays carved via `g.clear()`, and
 *   brass keel-draft depth markers (`timber_oak` + `metallic_forged`).
 * - Teak shipwright scale inlaid with a precision forged-brass graduation strip,
 *   brass end-caps, rivets, and a sliding brass vernier caliper cursor (`metallic_forged`,
 *   declared in `kineticParts` with `mode: 'actuator'`), plus brass drafting dividers.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_sty_shipwright_keel_scale';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 24;
const GRID_D = 38;
const BOARD_CX = 31;
const BOARD_CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '船匠比例尺',
  nameEn: 'Brass-Graduated Shipwright Keel Scale',
  category: 'relic',
  subCategory: 'story_shipwright_relic',
  voxelSizeMeters: VOXEL_SIZE,
  ribCount: 9,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'keel_scale_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.25 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.50 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'keel_scale_clue',
      kind: 'clue',
      socket: 'keel_scale_inspect',
      at: Object.freeze([0, 0.05, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'keel_blueprint_text',
      kind: 'text',
      socket: 'keel_scale_inspect',
      at: Object.freeze([0, 0.02, 0.05]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_caliper_cursor',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.024, 0.054]),
    minOffsetMeters: -0.10,
    maxOffsetMeters: 0.10,
    description: 'Sliding forged-brass vernier caliper cursor along the teak keel scale',
  }),
]);

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, brass graduations, and hull ribs.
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
        let chosenMatKey = 'timber_oak';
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
              const matKey = src.materialKeys[matId] || 'timber_oak';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'metallic_forged') score += 9;
              else if (matKey === 'glazed_ceramic') score += 4;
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
 * Sculpts the oak drafting board strictly grounded at gy = 0..1 with a pinned
 * cream-vellum naval hull-curve blueprint and forged-brass corner tacks.
 */
function buildDraftingBoardAndBlueprint(g, pal) {
  const halfX = 28.0;
  const halfZ = 16.4;
  const cornerR = 2.6;

  for (let z = 2; z <= 36; z += 1) {
    for (let x = 2; x <= 60; x += 1) {
      const d = roundedRectSDF(x, z, BOARD_CX, BOARD_CZ, halfX, halfZ, cornerR);
      if (d > 0) continue;
      const isRim = d > -1.5;
      g.set(x, 0, z, isRim ? pal.boardDark(x, 0, z) : pal.boardMid(x, 0, z), 'timber_oak');

      if (d <= -0.45) {
        const onVellum = x >= 6 && x <= 56 && z >= 5 && z <= 33;
        if (onVellum) {
          const isBorder = x === 6 || x === 56 || z === 5 || z === 33;
          g.set(x, 1, z, isBorder ? pal.vellumEdge(x, 1, z) : pal.vellumCream(x, 1, z), 'parchment_aged');
        } else {
          g.set(x, 1, z, pal.boardLight(x, 1, z), 'timber_oak');
        }
      }
    }
  }

  // Inked shallow-draft keel arc & waterline curves on the vellum blueprint (gy = 1)
  const hullArcTop = [
    [10, 1, 14], [18, 1, 9], [31, 1, 8], [44, 1, 10], [52, 1, 14],
  ];
  const hullArcBot = [
    [10, 1, 14], [18, 1, 19], [31, 1, 20], [44, 1, 18], [52, 1, 14],
  ];
  strand(g, hullArcTop, (x, y, z) => pal.inkIndigo(x, y, z), 0, 'parchment_aged');
  strand(g, hullArcBot, (x, y, z) => pal.inkIndigo(x, y, z), 0, 'parchment_aged');
  strand(g, [[10, 1, 14], [52, 1, 14]], (x, y, z) => pal.inkSepia(x, y, z), 0, 'parchment_aged');

  // Four forged-brass corner tack pins securing the blueprint (gy = 2)
  for (const [tx, tz] of [[7, 6], [55, 6], [7, 32], [55, 32]]) {
    g.set(tx, 2, tz, pal.brassBright(tx, 2, tz), 'metallic_forged');
  }
}

/**
 * Sculpts the half-foot clipper ship wooden rib skeleton model resting on
 * twin walnut display cradles (gy = 2..19), with genuine see-through open
 * rib bays carved cleanly using `g.clear()`.
 */
function buildClipperKeelRibModel(g, pal) {
  const hullCz = 14;

  // 1. Twin walnut display cradle stands supporting the keel (x = 20 and x = 39, gy = 2..4)
  for (const sx of [20, 39]) {
    for (let z = hullCz - 4; z <= hullCz + 4; z += 1) {
      g.set(sx, 2, z, pal.walnutDark(sx, 2, z), 'timber_walnut');
      if (Math.abs(z - hullCz) <= 2) {
        g.set(sx, 3, z, pal.walnutMid(sx, 3, z), 'timber_walnut');
      }
    }
    // Small brass cradle saddle pads gripping the keel
    g.set(sx, 4, hullCz - 1, pal.brassMid(sx, 4, hullCz - 1), 'metallic_forged');
    g.set(sx, 4, hullCz + 1, pal.brassMid(sx, 4, hullCz + 1), 'metallic_forged');
  }

  // 2. Explicitly clear interior hull volume first to ensure crisp open rib bays
  for (let y = 5; y <= 18; y += 1) {
    for (let z = hullCz - 6; z <= hullCz + 6; z += 1) {
      for (let x = 13; x <= 47; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // 3. Sweeping shallow-draft wave-piercing keel spine, sternpost & clipper bowsprit
  // Keel bottom line (x = 13..43, gy = 4..5)
  for (let x = 13; x <= 43; x += 1) {
    const lift = x < 17 ? Math.round((17 - x) * 0.4) : (x > 39 ? Math.round((x - 39) * 0.45) : 0);
    const ky = 4 + lift;
    g.set(x, ky, hullCz, pal.keelDark(x, ky, hullCz), 'timber_oak');
    g.set(x, ky + 1, hullCz, pal.keelMid(x, ky + 1, hullCz), 'timber_oak');
    // Brass shallow-draft depth markers every 6 voxels along the keel belly
    if (x >= 18 && x <= 38 && ((x - 18) % 5 === 0)) {
      g.set(x, ky, hullCz + 1, pal.brassBright(x, ky, hullCz + 1), 'metallic_forged');
    }
  }

  // Sternpost rising at x = 12..13 (gy = 6..14)
  strand(g, [[13, 6, hullCz], [12, 10, hullCz], [11, 14, hullCz]], (x, y, z) => pal.keelDark(x, y, z), 0, 'timber_oak');
  // Small stern transom board (x = 11, gy = 11..14, z = hullCz - 2..hullCz + 2)
  for (let y = 11; y <= 14; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      g.set(11, y, hullCz + dz, y === 14 ? pal.teakSheen(11, y, hullCz + dz) : pal.keelMid(11, y, hullCz + dz),
        y === 14 ? 'glazed_ceramic' : 'timber_oak');
    }
  }

  // Curved wave-piercing clipper stempost & bowsprit spar (x = 43..53, gy = 6..19)
  const stemPts = [
    [43, 6, hullCz],
    [45, 9, hullCz],
    [47, 13, hullCz],
    [49, 16, hullCz],
    [53, 19, hullCz],
  ];
  strand(g, stemPts, (x, y, z) => pal.keelMid(x, y, z), 0, 'foliage_moss');
  g.set(49, 16, hullCz, pal.brassBright(49, 16, hullCz), 'metallic_forged');
  g.set(53, 19, hullCz, pal.teakSheen(53, 19, hullCz), 'glazed_ceramic');

  // 4. Nine open curved wooden hull ribs (`透空快船肋骨`, spacing 3 voxels so 2-voxel open bays show cleanly)
  const ribStations = [15, 18, 21, 24, 27, 30, 33, 36, 39, 42];
  const sheerPort = [];
  const sheerStbd = [];

  for (let i = 0; i < ribStations.length; i += 1) {
    const rx = ribStations[i];
    // Normalized station from stern (0) to bow (1)
    const u = (rx - 13) / 31;
    // Sleek shallow-draft beam profile (widest amidships around u = 0.5)
    const halfBeam = Math.max(2.2, Math.sin(Math.pow(u, 0.85) * Math.PI) * 6.2);
    const sheerY = Math.round(13 + Math.pow((u - 0.52) * 2, 2) * 2.2);
    const keelY = rx < 17 ? 5 : (rx > 39 ? 5 : 4);

    // Sculpt curved U-shaped shallow-draft rib frame on both port (-Z) and starboard (+Z)
    for (let step = 0; step <= 14; step += 1) {
      const t = step / 14;
      const dz = Math.round(Math.sin(t * Math.PI * 0.5) * halfBeam);
      const y = Math.round(keelY + 1 + (1 - Math.cos(t * Math.PI * 0.5)) * (sheerY - keelY - 1));
      const colP = step > 10 ? pal.ribLight(rx, y, hullCz - dz) : pal.ribMid(rx, y, hullCz - dz);
      const colS = step > 10 ? pal.ribLight(rx, y, hullCz + dz) : pal.ribMid(rx, y, hullCz + dz);
      g.set(rx, y, hullCz - dz, colP, 'timber_oak');
      g.set(rx, y, hullCz + dz, colS, 'timber_oak');
    }

    sheerPort.push([rx, sheerY, hullCz - Math.round(halfBeam)]);
    sheerStbd.push([rx, sheerY, hullCz + Math.round(halfBeam)]);
  }

  // Connect stern & bow tips to sheer stringers
  sheerPort.unshift([11, 14, hullCz - 2]);
  sheerStbd.unshift([11, 14, hullCz + 2]);
  sheerPort.push([46, 15, hullCz - 1]);
  sheerStbd.push([46, 15, hullCz + 1]);

  // 5. Port & starboard sheer gunwale stringers tying the ribs into a crisp hull silhouette
  strand(g, sheerPort, (x, y, z) => pal.teakSheen(x, y, z), 0, 'glazed_ceramic');
  strand(g, sheerStbd, (x, y, z) => pal.teakSheen(x, y, z), 0, 'glazed_ceramic');

  // Brass gunwale pin rivets on alternating ribs
  for (let i = 1; i < ribStations.length; i += 2) {
    const [, py, pz] = sheerPort[i + 1];
    const [sx, sy, sz] = sheerStbd[i + 1];
    g.set(sx, sy, pz, pal.brassBright(sx, py, pz), 'metallic_forged');
    g.set(sx, sy, sz, pal.brassBright(sx, sy, sz), 'metallic_forged');
  }
}

/**
 * Sculpts the brass-graduated teak shipwright keel scale with sliding brass
 * vernier caliper cursor (`metallic_forged`) and brass drafting dividers.
 */
function buildBrassTeakScaleAndDividers(g, pal) {
  // 1. Bevelled teak scale body (x = 7..55, z = 25..30, gy = 2..4)
  for (let y = 2; y <= 4; y += 1) {
    for (let z = 25; z <= 30; z += 1) {
      for (let x = 7; x <= 55; x += 1) {
        // Beveled front measuring slope on z = 25 at y = 4
        if (y === 4 && z === 25) continue;

        const isEndCap = x <= 9 || x >= 53;
        const isGradStrip = (y === 3 && z === 25) || (y === 4 && z === 26);

        if (isEndCap) {
          const isRivet = y === 4 && (x === 8 || x === 54) && (z === 27 || z === 29);
          const col = isRivet ? pal.brassDark(x, y, z)
            : (y === 4 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else if (isGradStrip) {
          // Alternating precision engraved graduation tick marks every 2 & 5 voxels
          const relX = x - 10;
          const isMajorTick = (relX % 5) === 0;
          const isMinorTick = (relX % 2) === 0 && z === 25;
          const col = isMajorTick ? pal.brassDark(x, y, z)
            : (isMinorTick ? pal.brassMid(x, y, z) : pal.brassBright(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const isSpine = y === 4 && z === 29;
          g.set(x, y, z,
            isSpine ? pal.teakSheen(x, y, z) : (y === 2 ? pal.teakDark(x, y, z) : pal.teakMid(x, y, z)),
            isSpine ? 'glazed_ceramic' : 'foliage_moss');
        }
      }
    }
  }

  // 2. Sliding forged-brass vernier caliper cursor (x = 29..33, z = 24..31, gy = 2..6)
  for (let y = 2; y <= 5; y += 1) {
    for (let z = 24; z <= 31; z += 1) {
      for (let x = 29; x <= 33; x += 1) {
        const isClampWall = z === 24 || z === 31 || y === 5;
        if (!isClampWall) continue;
        // Center sight-window opening on top of cursor at x = 31, z = 26..27
        if (y === 5 && x === 31 && (z === 26 || z === 27)) continue;
        const col = y === 5 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Knurled brass thumbscrew locking knob on top of caliper cursor (gy = 6)
  for (let dx = -1; dx <= 1; dx += 1) {
    g.set(31 + dx, 6, 29, pal.brassBright(31 + dx, 6, 29), 'metallic_forged');
  }
  g.set(31, 6, 28, pal.brassBright(31, 6, 28), 'metallic_forged');
  g.set(31, 6, 30, pal.brassBright(31, 6, 30), 'metallic_forged');
  // Pointed index pointer needle extending toward the blueprint keel curve (z = 23)
  g.set(31, 3, 23, pal.brassBright(31, 3, 23), 'metallic_forged');
  g.set(31, 2, 22, pal.brassDark(31, 2, 22), 'metallic_forged');

  // 3. Pair of forged-brass drafting dividers resting at right side (x = 46..54, z = 19..23, gy = 2)
  g.set(53, 2, 21, pal.brassBright(53, 2, 21), 'metallic_forged');
  g.set(53, 3, 21, pal.brassBright(53, 3, 21), 'metallic_forged');
  strand(g, [[53, 2, 21], [49, 2, 20], [45, 2, 19]], (x, y, z) => pal.brassMid(x, y, z), 0, 'metallic_forged');
  strand(g, [[53, 2, 21], [49, 2, 22], [45, 2, 23]], (x, y, z) => pal.brassMid(x, y, z), 0, 'metallic_forged');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    boardDark: paint('timber', 0x3b2617),
    boardMid: paint('timber', 0x573a24),
    boardLight: paint('timber', 0x734e31),

    vellumEdge: paint('plaster', 0xd1c19d),
    vellumCream: paint('plaster', 0xebe0c3),
    inkIndigo: paint('plaster', 0x26446b),
    inkSepia: paint('plaster', 0x6e4e32),

    walnutDark: paint('timber', 0x361f14),
    walnutMid: paint('timber', 0x543220),

    keelDark: paint('timber', 0x5c361c),
    keelMid: paint('timber', 0x855029),
    ribMid: paint('timber', 0xa86f3b),
    ribLight: paint('timber', 0xc99155),

    teakDark: paint('timber', 0x613919),
    teakMid: paint('timber', 0x8c5426),
    teakSheen: paint('glaze', 0xad6b32),

    brassDark: paint('metal', 0x6e5120),
    brassMid: paint('metal', 0xb08635),
    brassBright: paint('metal', 0xe6be63),
  };

  // 1. Oak drafting board & pinned vellum hull-curve blueprint (gy = 0..1)
  buildDraftingBoardAndBlueprint(g, pal);

  // 2. Half-foot clipper ship wooden rib skeleton model on walnut cradles
  buildClipperKeelRibModel(g, pal);

  // 3. Brass-graduated teak keel scale, sliding caliper cursor & brass dividers
  buildBrassTeakScaleAndDividers(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding, brass & ribs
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
  min: Object.freeze({ x: -0.171, y: 0, z: -0.099 }),
  max: Object.freeze({ x: 0.171, y: 0.12, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '船匠比例尺',
  nameEn: 'Brass-Graduated Shipwright Keel Scale',
  lore: '镶满精密黄铜刻度的柚木比例尺旁立着半尺长的快船肋骨木模，标出了破浪浅吃水龙骨弧度。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'clue',
    'story_prop',
    'shipwright',
    'keel_scale',
    'ship_model',
    'drafting',
    'brass',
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
