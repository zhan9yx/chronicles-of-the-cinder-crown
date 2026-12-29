/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_silk_bolt_rack.js
 * AT2-04 Seat 9 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_silk_bolt_rack` - 绸缎布匹阶梯陈列架 (Stepped Silk-Bolt Display Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: carved rosewood and cherrywood three-tier stepped A-frame
 *     silk-bolt display rack flush on Y = 0 with brass-capped shoe skids, slatted rear
 *     lattice back, three notched spindle cradles holding empty brass-capped roll bars with
 *     anti-slip positioning collars, inlaid brass size-gauge plaques, empty lower slatted
 *     reserve-bolt flat cradle, and an empty front measuring ledge with flush brass yardstick.
 *  2. Zero baked pickupable goods (no baked colorful silk bolts, hanging cloth drapes,
 *     thread spools, or tailor's shears); all bolts, tools, and reserve cloth rolls attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_silk_bolt_rack';

const VS = 0.016;
const DIM_X = 124;
const DIM_Y = 114;
const DIM_Z = 62;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.384; // Front measuring ledge top at y = 24 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'spindle_tier_low_spin',
    kind: 'rotating_bolt_spindle',
    pivotMeters: [0, 0.736, 0.08],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'spindle_tier_mid_spin',
    kind: 'rotating_bolt_spindle',
    pivotMeters: [0, 1.104, -0.032],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'spindle_tier_high_spin',
    kind: 'rotating_bolt_spindle',
    pivotMeters: [0, 1.472, -0.144],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '绸缎布匹阶梯陈列架',
  nameEn: 'Stepped Silk-Bolt Display Stand',
  lore: '雕花红木与樱桃木三层阶梯式布匹横杆陈列架，两侧斜阶立框刻有防滑铜轴托位与尺码铜标栏，配三根带黄铜端帽的空置卷布横轴、底部空置布匹平放托架与镶嵌黄铜量尺的前沿量布台，静待上架各色绸缎与织锦布卷。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.82,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'tailor',
    'display_shelf',
    'silk_rack',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 32,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'spindle_tier_low',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivotLocal: Object.freeze([0, 0.736, 0.08]),
    }),
    Object.freeze({
      node: 'spindle_tier_mid',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivotLocal: Object.freeze([0, 1.104, -0.032]),
    }),
    Object.freeze({
      node: 'spindle_tier_high',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivotLocal: Object.freeze([0, 1.472, -0.144]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bolt_low_left',
      kind: 'display',
      part: 'spindle_tier_low',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.736, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_bolt_low_right',
      kind: 'display',
      part: 'spindle_tier_low',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.736, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_bolt_mid_left',
      kind: 'display',
      part: 'spindle_tier_mid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 1.104, z: -0.032 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_bolt_mid_right',
      kind: 'display',
      part: 'spindle_tier_mid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 1.104, z: -0.032 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_bolt_high_center',
      kind: 'display',
      part: 'spindle_tier_high',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.472, z: -0.144 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_measuring_ledge',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.272 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_reserve_cradle_left',
      kind: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0.224, z: -0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_reserve_cradle_right',
      kind: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0.224, z: -0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.88 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bolt_display_low_left',
      kind: 'display',
      socket: 'sock_bolt_low_left',
      node: 'spindle_tier_low',
      at: Object.freeze([-0.36, 0.736, 0.08]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'artisan_curio', 'artisan']),
      clearanceM: Object.freeze([0.68, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'bolt_display_low_right',
      kind: 'display',
      socket: 'sock_bolt_low_right',
      node: 'spindle_tier_low',
      at: Object.freeze([0.36, 0.736, 0.08]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'artisan_curio', 'artisan']),
      clearanceM: Object.freeze([0.68, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'bolt_display_mid_left',
      kind: 'display',
      socket: 'sock_bolt_mid_left',
      node: 'spindle_tier_mid',
      at: Object.freeze([-0.36, 1.104, -0.032]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'artisan_curio', 'artisan']),
      clearanceM: Object.freeze([0.68, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'bolt_display_mid_right',
      kind: 'display',
      socket: 'sock_bolt_mid_right',
      node: 'spindle_tier_mid',
      at: Object.freeze([0.36, 1.104, -0.032]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'artisan_curio', 'artisan']),
      clearanceM: Object.freeze([0.68, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'bolt_display_high_center',
      kind: 'display',
      socket: 'sock_bolt_high_center',
      node: 'spindle_tier_high',
      at: Object.freeze([0, 1.472, -0.144]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'artisan_curio', 'artisan']),
      clearanceM: Object.freeze([1.36, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'measuring_ledge_surface',
      kind: 'surface',
      socket: 'sock_measuring_ledge',
      at: Object.freeze([0, SURFACE_TOP_Y, 0.272]),
      accepts: Object.freeze([
        'tailor_shears',
        'measuring_tape',
        'thread_spool',
        'chalk_marker',
        'folded_cloth',
      ]),
      clearanceM: Object.freeze([1.44, 0.18, 0.22]),
    }),
    Object.freeze({
      id: 'reserve_cradle_storage_left',
      kind: 'storage',
      socket: 'sock_reserve_cradle_left',
      at: Object.freeze([-0.38, 0.224, -0.048]),
      accepts: Object.freeze(['silk_bolt', 'fabric_roll', 'linen_bolt', 'cloth_bundle']),
      slots: 4,
    }),
    Object.freeze({
      id: 'reserve_cradle_storage_right',
      kind: 'storage',
      socket: 'sock_reserve_cradle_right',
      at: Object.freeze([0.38, 0.224, -0.048]),
      accepts: Object.freeze(['silk_bolt', 'fabric_roll', 'linen_bolt', 'cloth_bundle']),
      slots: 4,
    }),
  ]),
});

function createPalette() {
  return {
    rosewoodDeep: paint('timber', 0x46231a),
    rosewoodMain: paint('timber', 0x643326),
    cherryWarm: paint('timber', 0x884a34),
    cherryLight: paint('timber', 0xa66546),
    brassBright: paint('metal', 0xd9ac4b),
    brassAged: paint('metal', 0xa87e32),
    ironDark: paint('metal', 0x363134),
    ivoryTag: paint('glaze', 0xede5d3),
  };
}

function buildSlantedStringer(g, x0, x1, yStart, zStart, yEnd, zEnd, halfDepth, mat) {
  const steps = Math.max(1, yEnd - yStart);
  for (let y = yStart; y <= yEnd; y += 2) {
    const t = (y - yStart) / steps;
    const zc = Math.round(zStart + (zEnd - zStart) * t);
    const yTop = Math.min(yEnd, y + 1);
    g.box(x0, y, zc - halfDepth, x1, yTop, zc + halfDepth, mat, 'timber');
  }
}

function buildFinial(g, P, cx, cz, yBase) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 1, cz + 3, P.brassAged, 'brass');
  g.box(cx - 2, yBase + 2, cz - 2, cx + 2, yBase + 4, cz + 2, P.brassBright, 'brass');
  g.box(cx - 1, yBase + 5, cz - 1, cx + 1, yBase + 7, cz + 1, P.brassBright, 'brass');
  g.box(cx, yBase + 8, cz, cx, yBase + 8, cz, P.brassBright, 'brass');
}

function buildEmptySpindleTier(g, P, yCenter, zCenter) {
  // Left & right carved rosewood U-shaped cradle saddles mounted on uprights
  for (const sx of [12, 111]) {
    g.box(sx - 4, yCenter - 4, zCenter - 4, sx + 4, yCenter - 1, zCenter + 4, P.rosewoodDeep, 'timber');
    g.box(sx - 4, yCenter - 1, zCenter - 4, sx + 4, yCenter + 2, zCenter - 2, P.cherryWarm, 'timber');
    g.box(sx - 4, yCenter - 1, zCenter + 2, sx + 4, yCenter + 2, zCenter + 4, P.cherryWarm, 'timber');
    // Brass retaining cradle saddle lining & front size-gauge plaque
    g.box(sx - 3, yCenter - 1, zCenter - 1, sx + 3, yCenter - 1, zCenter + 1, P.brassAged, 'brass');
    g.box(sx - 3, yCenter - 4, zCenter + 5, sx + 3, yCenter - 1, zCenter + 5, P.brassBright, 'brass');
    g.box(sx - 2, yCenter - 3, zCenter + 6, sx + 2, yCenter - 2, zCenter + 6, P.ivoryTag, 'glaze');
  }

  // Empty turned cherrywood roll bar spanning between the two cradles (x = 18..105)
  g.box(18, yCenter - 1, zCenter - 1, 105, yCenter + 1, zCenter + 1, P.cherryLight, 'timber');
  g.box(18, yCenter, zCenter - 1, 105, yCenter, zCenter + 1, P.cherryWarm, 'timber');

  // Turned stepped brass end caps (left & right)
  for (const [ex0, ex1, collarX] of [
    [10, 17, 18],
    [106, 113, 105],
  ]) {
    g.box(ex0, yCenter - 1, zCenter - 1, ex1, yCenter + 1, zCenter + 1, P.brassBright, 'brass');
    g.box(collarX, yCenter - 2, zCenter - 2, collarX, yCenter + 2, zCenter + 2, P.brassAged, 'brass');
  }

  // Anti-slip brass positioning collars dividing left/center/right bolt bays
  for (const cx of [38, 62, 85]) {
    g.box(cx - 1, yCenter - 2, zCenter - 2, cx, yCenter + 2, zCenter + 2, P.brassBright, 'brass');
  }
}

function buildRackVoxels(g, P) {
  // 1. Carved rosewood shoe skids flush on Y = 0 (left x = 8..16, right x = 107..115)
  for (const sx of [12, 111]) {
    g.box(sx - 4, 0, 6, sx + 4, 5, 55, P.rosewoodDeep, 'timber');
    g.box(sx - 3, 6, 10, sx + 3, 9, 51, P.rosewoodMain, 'timber');
    // Protective brass toe & heel kick-caps
    g.box(sx - 4, 0, 6, sx + 4, 3, 8, P.brassAged, 'brass');
    g.box(sx - 4, 0, 53, sx + 4, 3, 55, P.brassAged, 'brass');
    // Side brass rosette bosses
    g.box(sx - 5, 3, 28, sx - 5, 4, 33, P.brassBright, 'brass');
    g.box(sx + 5, 3, 28, sx + 5, 4, 33, P.brassBright, 'brass');
  }

  // 2. Lower base stretchers (front & rear)
  g.box(16, 2, 10, 107, 6, 14, P.rosewoodDeep, 'timber');
  g.box(16, 2, 48, 107, 6, 52, P.rosewoodDeep, 'timber');
  for (const rx of [28, 62, 95]) {
    g.box(rx - 1, 3, 53, rx + 1, 5, 53, P.brassBright, 'brass');
  }

  // 3. Lower empty slatted flat bolt-rest deck (y = 10..14, z = 14..41)
  g.box(14, 10, 14, 109, 12, 16, P.rosewoodMain, 'timber');
  g.box(14, 10, 39, 109, 12, 41, P.rosewoodMain, 'timber');
  for (let z = 17; z <= 38; z += 3) {
    g.box(14, 12, z, 109, 13, z + 1, P.cherryWarm, 'timber');
  }
  // Low wooden divider ribs creating two empty reserve bolt cradles (left & right)
  for (const dx of [15, 61, 107]) {
    g.box(dx, 14, 15, dx + 1, 17, 40, P.rosewoodDeep, 'timber');
    g.box(dx, 18, 16, dx + 1, 18, 39, P.brassAged, 'brass');
  }

  // 4. Front waist-low draper's measuring ledge (y = 20..24, z = 42..54, surfaceTopY = 0.384m)
  for (const bx of [12, 44, 79, 111]) {
    g.box(bx - 2, 10, 42, bx + 2, 19, 46, P.rosewoodDeep, 'timber');
    g.box(bx - 2, 15, 47, bx + 2, 19, 51, P.rosewoodMain, 'timber');
  }
  // Main empty cherrywood measuring tabletop flush at y = 24
  g.box(10, 20, 42, 113, 23, 54, P.rosewoodMain, 'timber');
  g.box(12, 23, 43, 111, 24, 53, P.cherryWarm, 'timber');
  // Low rear stop rail along the back of the measuring ledge
  g.box(12, 24, 42, 111, 26, 43, P.rosewoodDeep, 'timber');
  // Flush inlaid brass yardstick rule along front lip (no baked shears or cloth)
  g.box(18, 24, 51, 105, 24, 52, P.brassBright, 'brass');
  for (let tx = 20; tx <= 104; tx += 6) {
    g.box(tx, 24, 51, tx, 24, 51, P.ironDark, 'iron');
  }

  // 5. Stepped A-frame slanted uprights (left x = 12, right x = 111)
  for (const sx of [12, 111]) {
    buildSlantedStringer(g, sx - 3, sx + 3, 10, 46, 102, 22, 3, P.rosewoodDeep);
    buildSlantedStringer(g, sx - 3, sx + 3, 10, 11, 102, 18, 3, P.rosewoodDeep);
    g.box(sx - 2, 42, 14, sx + 2, 45, 36, P.cherryWarm, 'timber');
    g.box(sx - 2, 66, 16, sx + 2, 69, 30, P.cherryWarm, 'timber');
    g.box(sx - 2, 90, 17, sx + 2, 93, 24, P.cherryWarm, 'timber');
    g.box(sx - 4, 101, 16, sx + 4, 104, 24, P.rosewoodMain, 'timber');
    buildFinial(g, P, sx, 20, 105);
  }

  // 6. Finished rear open-work lattice frame (z = 11..14, y = 14..98)
  g.box(15, 38, 12, 108, 41, 14, P.rosewoodMain, 'timber');
  g.box(15, 68, 14, 108, 71, 16, P.rosewoodMain, 'timber');
  g.box(15, 96, 16, 108, 99, 18, P.rosewoodMain, 'timber');
  for (const vx of [28, 45, 62, 79, 95]) {
    buildSlantedStringer(g, vx - 1, vx + 1, 14, 12, 96, 17, 1, P.cherryWarm);
  }

  // 7. Ornate top crown arch & central brass tailor's guild header plaque (y = 99..106)
  g.box(15, 99, 17, 108, 103, 23, P.rosewoodDeep, 'timber');
  g.box(22, 104, 18, 101, 106, 22, P.cherryWarm, 'timber');
  g.box(46, 101, 24, 77, 105, 24, P.brassBright, 'brass');
  g.box(50, 102, 25, 73, 104, 25, P.ivoryTag, 'glaze');

  // 8. Three stepped empty brass-capped bolt spindles (no baked silk bolts)
  buildEmptySpindleTier(g, P, 46, 36); // Lower tier: y = 0.736m, z = +0.080m
  buildEmptySpindleTier(g, P, 69, 29); // Middle tier: y = 1.104m, z = -0.032m
  buildEmptySpindleTier(g, P, 92, 22); // Upper tier: y = 1.472m, z = -0.144m
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildRackVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
