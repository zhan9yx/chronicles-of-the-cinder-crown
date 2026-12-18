/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p6a_c8_fest_spring_outing_swing.js
 * Phase 6 Wave P6A07 standalone deterministic voxel furnishing module:
 * `c8_fest_spring_outing_swing` (`pack_c8_seasonal_festivals_and_fairs`).
 *
 * Spring Outing Timber Swing (春游木架秋千):
 * - Grounded twin cedar A-frame trestle posts anchored into mossy cobblestone footing pads,
 *   joined by a mortised ridge crossbeam with forged-iron clevis rings and diagonal knee braces.
 * - Braided hemp ropes descend cleanly from the iron rings to a wide contoured oak swing seat
 *   topped with a woven spring-meadow cushion, plus carved wooden lantern finials at the beam tips.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.03m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c8_fest_spring_outing_swing';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c8_seasonal_festivals_and_fairs';
export const VOXEL_SIZE = 0.03;

const VS = VOXEL_SIZE;
const GRID_W = 88;
const GRID_H = 84;
const GRID_D = 56;
const CX = 44;
const CZ = 28;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '春游木架秋千',
  nameEn: 'Spring Outing Timber Swing',
  category: 'furnishing',
  subCategory: 'spring_festival_swing',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'mossy_cobble_footing',
    'seasoned_cedar_timber',
    'braided_hemp_rope',
    'forged_iron_clevis',
    'woven_spring_cushion',
    'spring_garland_ribbon',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"spring_swing_seat","kind":"seat","socket":"swing_front_sit","at":[0,0.57,0],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 2.60, y: 2.48, z: 1.62 }),
  placement: 'ground',
  semanticMaterialCategory: 'seasoned_cedar_timber',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'swing_front_sit',
      kind: 'sit_swing',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.18 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.57, z: 0.0 }),
        yawRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.24 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function drawThickLine(g, x0, y0, z0, x1, y1, z1, r, mat, key) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, mat, key);
  }
}

export function buildSpringOutingSwing(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.82,
  });

  // semantic: mossy_cobble_footing (1-voxel fine paint)
  const stoneBase = paint('ashlar', 0x7c807a);
  const mossPad = paint('plaster', 0x5c7c48);
  // semantic: seasoned_cedar_timber (1-voxel fine paint)
  const cedarMain = paint('timber', 0x8a5f3b);
  const cedarDark = paint('timber', 0x5c3c24);
  const oakSeat = paint('timber', 0xa6784b);
  // semantic: braided_hemp_rope (1-voxel fine paint)
  const hempRope = paint('thatch', 0xc9b07e);
  // semantic: forged_iron_clevis (1-voxel fine paint)
  const ironDark = paint('metal', 0x2b3036);
  const brassBell = paint('metal', 0xd6aa48);
  // semantic: woven_spring_cushion & spring_garland_ribbon (1-voxel fine paint)
  const cushionGreen = paint('silk', 0x5d9460);
  const ribbonPink = paint('silk', 0xd97b8c);
  const ribbonCream = paint('silk', 0xf2e6cc);

  const LEFT_X = 12;
  const RIGHT_X = 76;
  const TOP_Y = 74;

  // 1. Grounded cobblestone footing pads under all 4 A-frame leg feet (y = 0..4)
  for (const lx of [LEFT_X, RIGHT_X]) {
    for (const lz of [CZ - 20, CZ + 20]) {
      g.box(lx - 5, 0, lz - 5, lx + 5, 3, lz + 5, stoneBase);
      g.box(lx - 4, 4, lz - 4, lx + 4, 4, lz + 4, mossPad);
    }
    // Low stone curb connecting front & rear feet of each A-frame
    g.box(lx - 3, 0, CZ - 18, lx + 3, 2, CZ + 18, stoneBase);
  }

  // 2. Twin cedar A-frame side trestles with cross-braces (y = 3..TOP_Y+3)
  for (const lx of [LEFT_X, RIGHT_X]) {
    drawThickLine(g, lx, 3, CZ - 20, lx, TOP_Y, CZ, 2, cedarMain);
    drawThickLine(g, lx, 3, CZ + 20, lx, TOP_Y, CZ, 2, cedarMain);
    // Horizontal mid-height A-frame tie bar
    g.box(lx - 2, 24, CZ - 15, lx + 2, 27, CZ + 15, cedarDark);
    // Upper A-frame collar tie
    g.box(lx - 2, 54, CZ - 7, lx + 2, 57, CZ + 7, cedarDark);
    // Iron bolt plates at A-frame apex
    g.box(lx - 3, TOP_Y - 3, CZ - 3, lx + 3, TOP_Y + 3, CZ + 3, ironDark, 'forged_metal');
  }

  // 3. Heavy mortised top crossbeam & diagonal knee braces (x = 4..84, y = TOP_Y-2..TOP_Y+3)
  g.box(4, TOP_Y - 2, CZ - 3, 84, TOP_Y + 3, CZ + 3, cedarMain);
  // Decorative carved stepped beam end finials & brass festoon rings
  for (const ex of [4, 83]) {
    g.box(ex - 1, TOP_Y - 3, CZ - 4, ex + 2, TOP_Y + 4, CZ + 4, cedarDark);
    g.box(ex, TOP_Y - 6, CZ - 1, ex + 1, TOP_Y - 3, CZ + 1, brassBell, 'forged_metal');
  }
  // Diagonal knee braces tying A-frames to top crossbeam
  drawThickLine(g, LEFT_X + 2, 58, CZ, LEFT_X + 14, TOP_Y - 1, CZ, 1, cedarDark);
  drawThickLine(g, RIGHT_X - 2, 58, CZ, RIGHT_X - 14, TOP_Y - 1, CZ, 1, cedarDark);

  // Festive spring garland ribbons wrapped gently around top crossbeam
  if (isHighDetail) {
    for (let gx = LEFT_X + 4; gx <= RIGHT_X - 4; gx += 6) {
      const col = (gx / 6) % 2 === 0 ? ribbonPink : ribbonCream;
      g.box(gx, TOP_Y - 3, CZ - 4, gx + 2, TOP_Y + 4, CZ + 4, col);
    }
  }

  // 4. Forged-iron clevis hangers & twin braided hemp suspension ropes (y = 19..TOP_Y-2)
  const ROPE_L = CX - 14;
  const ROPE_R = CX + 14;
  for (const rx of [ROPE_L, ROPE_R]) {
    // Iron clevis collar wrapped around beam
    g.box(rx - 2, TOP_Y - 4, CZ - 4, rx + 2, TOP_Y + 4, CZ + 4, ironDark, 'forged_metal');
    // Vertical braided hemp rope descending to seat
    g.box(rx - 1, 20, CZ - 1, rx + 1, TOP_Y - 4, CZ + 1, hempRope);
    // Split Y-bridle rope ties anchoring front & rear of seat plank
    drawThickLine(g, rx, 26, CZ, rx, 19, CZ - 6, 0, hempRope);
    drawThickLine(g, rx, 26, CZ, rx, 19, CZ + 6, 0, hempRope);
  }

  // 5. Wide contoured oak swing seat & spring-meadow woven cushion (y = 17..22)
  g.box(ROPE_L - 3, 17, CZ - 8, ROPE_R + 3, 19, CZ + 8, oakSeat);
  // End cleats under seat plank
  g.box(ROPE_L - 3, 16, CZ - 7, ROPE_L + 1, 17, CZ + 7, cedarDark);
  g.box(ROPE_R - 1, 16, CZ - 7, ROPE_R + 3, 17, CZ + 7, cedarDark);
  // Cushioned woven spring seat pad
  g.box(ROPE_L + 1, 20, CZ - 6, ROPE_R - 1, 21, CZ + 6, cushionGreen);
  if (isHighDetail) {
    g.box(ROPE_L + 3, 22, CZ - 4, ROPE_R - 3, 22, CZ + 4, ribbonCream);
  }

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.14,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildSpringOutingSwing;
export default buildSpringOutingSwing;
