/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_pelt_stretcher_frame.js
 * AT2-04 Seat 7 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_pelt_stretcher_frame` - 皮草商铺毛皮张展架 (Furrier Adjustable Pelt Stretcher Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: splayed dark-walnut trestle base with brass leveling feet, empty
 *     slatted pelt-roll cradle trough, front birch-inlaid measuring-scale work ledge, upright
 *     walnut guide posts with turned brass finials, adjustable birch double-sided stretcher frame
 *     with perimeter brass tension hooks on both faces, and twin vertical brass ratchet lead-screws.
 *  2. Zero baked loose items (no baked wolf/fox pelts, fleshing knives, alum tubs, brushes, or
 *     rolled furs); all pelts and furrier tools attach dynamically via `atomicSpec` ports
 *     (`station`, `input`, `output`, `display`, `surface`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 3`,
 *     exact `surfaceTopY = 0.304`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and `kineticParts = []` with ratchet screw metadata in `kineticMetadata`.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_pelt_stretcher_frame';

const VS = 0.016;
const DIM_X = 114;
const DIM_Y = 124;
const DIM_Z = 58;

const CZ = 29;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.304; // y = 19 * 0.016m (front birch-inlaid measuring-scale ledge)

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'tension_ratchet_screw_left',
    kind: 'brass_ratchet_lead_screw',
    pivotMeters: Object.freeze([-0.4, 1.7, 0.0]),
    axis: 'y',
    travelMeters: 0.14,
  }),
  Object.freeze({
    id: 'tension_ratchet_screw_right',
    kind: 'brass_ratchet_lead_screw',
    pivotMeters: Object.freeze([0.4, 1.7, 0.0]),
    axis: 'y',
    travelMeters: 0.14,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '皮草商铺毛皮张展架',
  nameEn: 'Furrier Adjustable Pelt Stretcher Stand',
  lore: '皮草商铺精工桦木与深胡桃木双面可调张皮展示架，顶部配双组黄铜拉紧棘轮螺杆与四边张皮铜钩，底座设空置毛皮卷槽与镶铜刻度木尺台沿，兼顾毛皮张展检验与双面陈列。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.95,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'taxidermy',
    'leatherworking',
    'pelt_rack',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 3,
    capacityKg: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stretcher_front',
      actionId: 'scrape_and_cure_pelt',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.5 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_stretcher_rear',
      actionId: 'inspect_stretched_pelt',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.5 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.94 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_roll_cradle_front',
      actionId: 'access_pelt_roll_cradle',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.9 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_leatherworking',
      kind: 'station',
      socket: 'sock_stretcher_front',
      at: Object.freeze([0.0, 1.06, 0.06]),
      domain: 'leatherworking',
    }),
    Object.freeze({
      id: 'input_raw_pelt',
      kind: 'input',
      socket: 'sock_stretcher_front',
      at: Object.freeze([0.0, 1.06, 0.06]),
      slots: 2,
      accepts: Object.freeze(['raw_pelt', 'raw_hide', 'alum_powder', 'curing_salt']),
    }),
    Object.freeze({
      id: 'output_graded_fur',
      kind: 'output',
      socket: 'sock_stretcher_front',
      at: Object.freeze([0.0, 1.06, 0.06]),
      slots: 2,
      accepts: Object.freeze(['graded_fur', 'cured_pelt', 'tanned_hide']),
    }),
    Object.freeze({
      id: 'display_pelt_front',
      kind: 'display',
      socket: 'sock_stretcher_front',
      at: Object.freeze([0.0, 1.06, 0.08]),
      clearanceM: Object.freeze([1.14, 1.12, 0.14]),
      accepts: Object.freeze(['graded_fur', 'cured_pelt', 'raw_pelt', 'wolf_pelt', 'fox_pelt']),
    }),
    Object.freeze({
      id: 'display_pelt_rear',
      kind: 'display',
      socket: 'sock_stretcher_rear',
      at: Object.freeze([0.0, 1.06, -0.08]),
      clearanceM: Object.freeze([1.14, 1.12, 0.14]),
      accepts: Object.freeze(['graded_fur', 'cured_pelt', 'raw_pelt', 'wolf_pelt', 'fox_pelt']),
    }),
    Object.freeze({
      id: 'surface_measuring_ledge',
      kind: 'surface',
      socket: 'sock_roll_cradle_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.28]),
      clearanceM: Object.freeze([1.18, 0.28, 0.18]),
      accepts: Object.freeze(['fleshing_knife', 'fur_brush', 'alum_jar', 'leather_tool', 'chalk_marker']),
    }),
    Object.freeze({
      id: 'storage_pelt_roll_cradle',
      kind: 'storage',
      socket: 'sock_roll_cradle_front',
      at: Object.freeze([0.0, 0.192, 0.0]),
      slots: 3,
      accepts: Object.freeze(['pelt_roll', 'graded_fur', 'cured_pelt', 'raw_pelt', 'tanned_hide']),
    }),
  ]),
});

function createPalette() {
  return {
    walnutDark: (_x, y) => ((y >> 4) & 1 ? 0x452f1e : 0x3b2718),
    walnutMid: (_x, y) => ((y >> 4) & 1 ? 0x6b4a30 : 0x5f412a),
    birchLight: (_x, y) => ((y >> 4) & 1 ? 0xd2b384 : 0xc5a576),
    birchRule: 0xe3cca2,
    brassBright: 0xd6a645,
    brassAged: 0xa67c37,
    ironDark: 0x32363c,
  };
}

function buildTrestleBaseAndRollCradle(g, P, coarse) {
  // Left & right splayed dark-walnut trestle skids resting flush at Y = 0
  for (const lx of [12, 100]) {
    g.box(lx - 4, 0, 6, lx + 4, 6, 52, P.walnutDark, MAT_WOOD);
    // Brass leveling foot pads at both skid ends
    g.box(lx - 4, 0, 5, lx + 4, 2, 11, P.brassAged, MAT_METAL);
    g.box(lx - 4, 0, 47, lx + 4, 2, 53, P.brassAged, MAT_METAL);
    // Raised walnut bolster block under upright posts
    g.box(lx - 3, 6, 14, lx + 3, 10, 44, P.walnutMid, MAT_WOOD);

    // Front & rear diagonal carved knee braces stiffening upright posts
    const braceSteps = coarse ? 5 : 9;
    for (let s = 0; s <= braceSteps; s += 1) {
      const t = s / braceSteps;
      const by = Math.round(7 + t * 28);
      const bzBack = Math.round(9 + t * 17);
      const bzFront = Math.round(49 - t * 17);
      g.box(lx - 2, by, bzBack - 1, lx + 2, by + 3, bzBack + 1, P.walnutMid, MAT_WOOD);
      g.box(lx - 2, by, bzFront - 1, lx + 2, by + 3, bzFront + 1, P.walnutMid, MAT_WOOD);
    }
  }

  // Empty lower slatted pelt-roll cradle trough uniting both trestles (x = 16..96, z = 16..42, y = 6..18)
  g.box(16, 6, 16, 96, 8, 42, P.walnutDark, MAT_WOOD);
  // Slatted bare birch cradle bottom (ZERO baked pelts!)
  const slatStep = coarse ? 10 : 6;
  for (let sx = 18; sx <= 92; sx += slatStep) {
    g.box(sx, 9, 18, Math.min(94, sx + 3), 9, 40, P.birchLight, MAT_WOOD);
  }
  // Curved cradle front/rear containment rails & 2 roll-bay dividers
  g.box(16, 9, 16, 96, 16, 18, P.walnutMid, MAT_WOOD);
  g.box(16, 9, 40, 96, 16, 42, P.walnutMid, MAT_WOOD);
  g.box(43, 9, 18, 44, 15, 40, P.walnutDark, MAT_WOOD);
  g.box(69, 9, 18, 70, 15, 40, P.walnutDark, MAT_WOOD);

  // Front birch-inlaid measuring-scale & tool ledge (z = 42..51, top flush at y = 18 -> 0.304m)
  g.box(16, 15, 42, 96, 18, 51, P.walnutDark, MAT_WOOD);
  g.box(19, 18, 44, 93, 18, 49, P.birchRule, MAT_WOOD);
  // Graduated brass measuring tick inlays along the birch ruler
  const tickStep = coarse ? 12 : 6;
  for (let tx = 22; tx <= 90; tx += tickStep) {
    const isMajor = (tx - 22) % 12 === 0;
    g.box(tx, 18, 48, tx, 18, isMajor ? 50 : 49, P.brassBright, MAT_METAL);
  }
}

function buildAdjustableStretcherAndRatchets(g, P, coarse) {
  // Left & right upright dark-walnut main guide posts (x = 9..15 and x = 97..103, y = 10..118)
  for (const px of [9, 97]) {
    g.box(px, 10, CZ - 3, px + 6, 118, CZ + 3, P.walnutDark, MAT_WOOD);
    // Vertical brass guide track inlay on inner post face
    const trackX = px === 9 ? px + 6 : px;
    g.box(trackX, 26, CZ - 1, trackX, 108, CZ + 1, P.brassAged, MAT_METAL);
    // Turned brass finial knob capping each upright post (y = 119..121)
    g.box(px + 1, 119, CZ - 2, px + 5, 120, CZ + 2, P.brassBright, MAT_METAL);
    g.box(px + 2, 121, CZ - 1, px + 4, 121, CZ + 1, P.brassBright, MAT_METAL);
  }

  // Heavy fixed upper walnut header beam bridging the upright posts (y = 110..116)
  g.box(7, 110, CZ - 3, 105, 116, CZ + 3, P.walnutDark, MAT_WOOD);
  g.box(7, 116, CZ - 3, 105, 117, CZ + 3, P.brassAged, MAT_METAL);

  // Adjustable inner pale-birch double-sided stretcher frame (x = 18..94, y = 28..100, z = CZ-2..CZ+2)
  // Left & right inner birch stiles
  g.box(18, 28, CZ - 2, 22, 100, CZ + 2, P.birchLight, MAT_WOOD);
  g.box(90, 28, CZ - 2, 94, 100, CZ + 2, P.birchLight, MAT_WOOD);
  // Bottom & top adjustable birch stretcher rails
  g.box(18, 28, CZ - 2, 94, 32, CZ + 2, P.birchLight, MAT_WOOD);
  g.box(18, 96, CZ - 2, 94, 100, CZ + 2, P.birchLight, MAT_WOOD);

  // Brass corner reinforcement gussets on the adjustable birch frame
  for (const cx of [18, 90]) {
    g.box(cx, 28, CZ - 3, cx + 4, 32, CZ + 3, P.brassAged, MAT_METAL);
    g.box(cx, 96, CZ - 3, cx + 4, 100, CZ + 3, P.brassAged, MAT_METAL);
  }

  // Twin vertical brass ratchet tensioning lead-screws & handwheel cranks (x = 32 and x = 80, y = 100..120)
  for (const rx of [32, 80]) {
    // Threaded brass lead-screw shaft connecting upper header to adjustable top stretcher bar
    g.box(rx - 1, 100, CZ - 1, rx + 1, 119, CZ + 1, P.brassBright, MAT_METAL);
    // Ratchet gear collar & pawl housing seated on top of the header beam (y = 116..118)
    g.box(rx - 3, 116, CZ - 3, rx + 3, 118, CZ + 3, P.ironDark, MAT_METAL);
    // Knurled brass tensioning handwheel at top of screw (y = 120..121)
    g.box(rx - 4, 120, CZ - 1, rx + 4, 121, CZ + 1, P.brassBright, MAT_METAL);
    g.box(rx - 1, 120, CZ - 4, rx + 1, 121, CZ + 4, P.brassBright, MAT_METAL);
    // Lower brass clevis yoke bolted to adjustable top stretcher rail
    g.box(rx - 2, 98, CZ - 3, rx + 2, 102, CZ + 3, P.brassAged, MAT_METAL);
  }

  // Double-sided perimeter brass tension hooks along all 4 inner edges of the birch frame (front & rear)
  const hHookXs = coarse ? [28, 44, 56, 68, 84] : [26, 36, 46, 56, 66, 76, 86];
  for (const hx of hHookXs) {
    // Top rail underside hooks (front + rear)
    g.box(hx, 94, CZ - 2, hx + 1, 96, CZ - 2, P.brassBright, MAT_METAL);
    g.box(hx, 94, CZ + 2, hx + 1, 96, CZ + 2, P.brassBright, MAT_METAL);
    // Bottom rail topside hooks (front + rear)
    g.box(hx, 32, CZ - 2, hx + 1, 34, CZ - 2, P.brassBright, MAT_METAL);
    g.box(hx, 32, CZ + 2, hx + 1, 34, CZ + 2, P.brassBright, MAT_METAL);
  }

  const vHookYs = coarse ? [42, 58, 74, 88] : [38, 50, 62, 74, 86];
  for (const hy of vHookYs) {
    // Left inner stile hooks (front + rear)
    g.box(22, hy, CZ - 2, 24, hy + 1, CZ - 2, P.brassBright, MAT_METAL);
    g.box(22, hy, CZ + 2, 24, hy + 1, CZ + 2, P.brassBright, MAT_METAL);
    // Right inner stile hooks (front + rear)
    g.box(88, hy, CZ - 2, 90, hy + 1, CZ - 2, P.brassBright, MAT_METAL);
    g.box(88, hy, CZ + 2, 90, hy + 1, CZ + 2, P.brassBright, MAT_METAL);
  }
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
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
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const coarse = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildTrestleBaseAndRollCradle(g, P, coarse);
  buildAdjustableStretcherAndRatchets(g, P, coarse);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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

  return handle;
}
