/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/at2_09_eb_furn_heartwood_jacquard_silk_loom.js
 * AT2-09 Seat 6 Standalone Atomic Furnishing Module:
 * `c4_eb_furn_heartwood_jacquard_silk_loom` - 心木提花丝绸织机 (Heartwood Jacquard Silk Loom).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Emerald Bough Starlight Sanctum curved living-heartwood
 *     jacquard silk loom resting flush on Y = 0, twin leaf-carved castle uprights, overhead
 *     jacquard pattern-card gantry with rotating perforated prism cylinder (`drum_jacquard_cards`),
 *     suspended veinsilver heddle harness frames (`frame_jacquard_heddles`), swinging beater
 *     reed, 4 articulated foot treadles (`treadle_foot_bank`), bare empty rear warp beam and
 *     front cloth take-up roller with side ratchet wheels, clear front breast-beam work board
 *     (`surfaceTopY = 0.884m`), East-side empty recessed shuttle tray, and an integrated front
 *     weaver's bench with under-bench spool storage drawer (`drawer_spool_locker`).
 *  2. Strictly zero baked pickupable textiles or tools (no baked finished silk bolts, cascading
 *     brocade drape, loose silk spools, yarn baskets, wooden shuttles, or tailor shears); all
 *     weaving inputs, woven outputs, stored spools, and tools bind dynamically via `atomicSpec`
 *     (`station`, `input`, `output`, `storage`, `surface`, `control`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === 8`, flush floor grounding
 *     (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean `kineticParts = []` +
 *     `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_eb_furn_heartwood_jacquard_silk_loom';

const VS = 0.017; // 17mm elven heartwood joinery and veinsilver inlay grain
const DIM_X = 90; // 1.53m width
const DIM_Y = 114; // 1.938m height
const DIM_Z = 88; // 1.496m depth

const CX = 45;
const SURFACE_TOP_Y = +(52 * VS).toFixed(4); // 0.884m weaver breast-beam & empty side shuttle tray

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'treadle_foot_bank_pivot',
    kind: 'quad_weaver_foot_treadles',
    node: 'treadle_foot_bank',
    pivotMeters: [toLocalX(CX), toLocalY(4), toLocalZ(20)],
    axis: 'x',
    swingDeg: 30,
  }),
  Object.freeze({
    id: 'frame_jacquard_heddles_slide',
    kind: 'veinsilver_jacquard_heddle_frames',
    node: 'frame_jacquard_heddles',
    pivotMeters: [toLocalX(CX), toLocalY(68), toLocalZ(34)],
    axis: 'y',
    swingDeg: 20,
  }),
  Object.freeze({
    id: 'drum_jacquard_cards_axle',
    kind: 'perforated_jacquard_card_cylinder',
    node: 'drum_jacquard_cards',
    pivotMeters: [toLocalX(CX), toLocalY(100), toLocalZ(27)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'drawer_spool_locker_slide',
    kind: 'underbench_silk_spool_drawer',
    node: 'drawer_spool_locker',
    pivotMeters: [toLocalX(CX), toLocalY(14), toLocalZ(72)],
    axis: 'z',
    swingDeg: 30,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '心木提花丝绸织机',
  nameEn: 'Heartwood Jacquard Silk Loom',
  lore: '翠枝星光圣所工艺雕琢的曲线心木提花织绸机骨架，双侧雕叶立柱托起穿孔提花纹板轮轴与秘银综框机构，下设四连踏板与空置丝卷抽屉，配空置经轴、卷布轴、侧置梭槽与织工工作板。',
  category: 'furnishing',
  domain: 'cultures',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 1.904,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'cultures',
    'concord_emerald_bough',
    'furnishing',
    'silk_loom',
    'jacquard_loom',
    'weaving',
    'atomic_host',
    'at2_09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'treadle_foot_bank',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-15, 15]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(4), toLocalZ(20)]),
    }),
    Object.freeze({
      node: 'frame_jacquard_heddles',
      kind: 'slide',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 20]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(68), toLocalZ(34)]),
    }),
    Object.freeze({
      node: 'drum_jacquard_cards',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(100), toLocalZ(27)]),
    }),
    Object.freeze({
      node: 'drawer_spool_locker',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 30]),
      pivot: Object.freeze([toLocalX(CX), toLocalY(14), toLocalZ(72)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_weaver_front',
      role: 'weaving_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(94) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(84) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(96) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_warp_beam_rear',
      role: 'warp_silk_input',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-4) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(6) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-6) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_cloth_roller_front',
      role: 'woven_silk_output',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(82) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(94) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_spool_locker_front',
      role: 'spool_storage_drawer',
      part: 'drawer_spool_locker',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(82) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(94) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_shuttle_tray_east',
      role: 'shuttle_tool_tray',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(96), y: 0, z: toLocalZ(45) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(86), y: 0, z: toLocalZ(45) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(98), y: 0, z: toLocalZ(45) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_treadle_bank_front',
      role: 'foot_treadle_control',
      part: 'treadle_foot_bank',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(82) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(94) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_jacquard_drum_west',
      role: 'jacquard_card_control',
      part: 'drum_jacquard_cards',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(27) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(8), y: 0, z: toLocalZ(27) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(27) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(78),
      z: toLocalZ(45),
      hx: +(6 * VS).toFixed(4),
      hz: +(11 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_jacquard_weaving',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_weaver_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'input_warp_silk',
      kind: 'input',
      socket: 'sock_warp_beam_rear',
      at: Object.freeze([toLocalX(CX), toLocalY(46), toLocalZ(14)]),
      accepts: Object.freeze([
        'silk_thread',
        'silver_thread',
        'dyed_yarn',
        'jacquard_pattern_card',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'output_woven_silk',
      kind: 'output',
      socket: 'sock_cloth_roller_front',
      at: Object.freeze([toLocalX(CX), toLocalY(46), toLocalZ(58)]),
      accepts: Object.freeze([
        'jacquard_silk_bolt',
        'starlight_brocade',
        'woven_tapestry',
        'silk_ribbon',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_spool_locker',
      kind: 'storage',
      socket: 'sock_spool_locker_front',
      node: 'drawer_spool_locker',
      at: Object.freeze([toLocalX(CX), toLocalY(14), toLocalZ(72)]),
      accepts: Object.freeze([
        'silk_spool',
        'weaving_shuttle',
        'tailor_shears',
        'jacquard_pattern_card',
        'dyed_yarn',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'surface_shuttle_tray',
      kind: 'surface',
      socket: 'sock_shuttle_tray_east',
      at: Object.freeze([toLocalX(78), SURFACE_TOP_Y, toLocalZ(45)]),
      accepts: Object.freeze([
        'weaving_shuttle',
        'tailor_shears',
        'silk_spool',
        'measuring_tape',
        'shears',
        'tool',
      ]),
      clearanceM: Object.freeze([0.3, 0.34, 0.42]),
    }),
    Object.freeze({
      id: 'control_foot_treadles',
      kind: 'control',
      socket: 'sock_treadle_bank_front',
      node: 'treadle_foot_bank',
      at: Object.freeze([toLocalX(CX), toLocalY(7), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'control_jacquard_cylinder',
      kind: 'control',
      socket: 'sock_jacquard_drum_west',
      node: 'drum_jacquard_cards',
      at: Object.freeze([toLocalX(18), toLocalY(100), toLocalZ(27)]),
    }),
  ]),
});

function setCell(g, x, y, z, col, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col, matKey);
}

function stampStrand(g, pts, col, r, matKey) {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col, matKey);
            }
          }
        }
      }
    }
  }
}

function stampRollerX(g, x0, x1, cy, cz, r, col, flangeCol, matKey, flangeMatKey) {
  const ri = Math.ceil(r);
  for (let x = x0; x <= x1; x++) {
    const isFlange = x <= x0 + 1 || x >= x1 - 1;
    const rad = isFlange ? r + 1.4 : r;
    const rf = Math.ceil(rad);
    for (let dy = -rf; dy <= rf; dy++) {
      for (let dz = -rf; dz <= rf; dz++) {
        if (dy * dy + dz * dz <= rad * rad + 0.2) {
          setCell(g, x, cy + dy, cz + dz, isFlange ? flangeCol : col, isFlange ? flangeMatKey : matKey);
        }
      }
    }
  }
  for (let dy = -ri; dy <= ri; dy++) {
    setCell(g, x0 - 1, cy + dy, cz, flangeCol, flangeMatKey);
    setCell(g, x1 + 1, cy + dy, cz, flangeCol, flangeMatKey);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const heartwoodDark = paint('timber', 0x3a2416);
  const heartwoodMain = paint('timber', 0x5c3c24);
  const heartwoodWarm = paint('timber', 0x875d3b);
  const emeraldLeaf = paint('thatch', 0x2a7a54);
  const veinsilver = paint('metal', 0xd6e2ef);
  const brass = paint('metal', 0xd6a13c);
  const starFluorite = paint('glaze', 0x6be0c8);

  // 1. Twin curved living-heartwood floor skids resting strictly flush on Y = 0 (z=8..78)
  for (const sx of [14, 72]) {
    g.box(sx, 0, 8, sx + 4, 5, 78, heartwoodDark, 'timber');
    g.box(sx - 1, 0, 8, sx + 5, 2, 13, veinsilver, 'metal');
    g.box(sx - 1, 0, 73, sx + 5, 2, 78, veinsilver, 'metal');
    // Tall curved leaf-carved castle uprights (z=16..22, y=5..96)
    g.box(sx, 5, 16, sx + 4, 96, 22, heartwoodMain, 'timber');
    // Front breast-beam upright posts (z=52..58, y=5..52)
    g.box(sx, 5, 52, sx + 4, 52, 58, heartwoodMain, 'timber');
    // Graceful curved heartwood side tie-rails & diagonal knee braces
    g.box(sx, 44, 22, sx + 4, 48, 52, heartwoodWarm, 'timber');
    stampStrand(
      g,
      [
        [sx + 2, 18, 21],
        [sx + 2, 34, 28],
        [sx + 2, 46, 38],
      ],
      heartwoodMain,
      1.8,
      'timber'
    );
    // Sculpted emerald leaf-crest relief along castle upright shoulders
    g.box(sx - 1, 68, 17, sx + 5, 74, 21, emeraldLeaf, 'foliage');
    g.box(sx - 1, 86, 17, sx + 5, 92, 21, emeraldLeaf, 'foliage');
    setCell(g, sx + 2, 71, 22, starFluorite, 'glaze');
    setCell(g, sx + 2, 89, 22, starFluorite, 'glaze');
  }

  // 2. Transverse floor stretchers & 4 articulated foot treadles (`treadle_foot_bank`, y=2..8)
  g.box(18, 2, 16, 72, 5, 20, heartwoodWarm, 'timber');
  g.box(18, 2, 54, 72, 5, 58, heartwoodWarm, 'timber');
  g.box(22, 3, 19, 68, 5, 21, veinsilver, 'metal'); // treadle hinge axle rod
  for (const [idx, tx] of [27, 39, 51, 63].entries()) {
    const lift = idx % 2 === 0 ? 7 : 5;
    stampStrand(
      g,
      [
        [tx, 4, 20],
        [tx, lift, 52],
      ],
      heartwoodWarm,
      1.5,
      'timber'
    );
    g.box(tx - 2, lift - 1, 48, tx + 2, lift + 1, 54, heartwoodDark, 'timber');
    // Vertical veinsilver harness pull-rods linking treadles to heddle frames
    g.box(tx, lift + 1, 34, tx, 54, 35, veinsilver, 'metal');
  }

  // 3. Bare empty rear warp beam & front take-up cloth roller (ZERO baked silk cloth!)
  stampRollerX(g, 19, 71, 46, 14, 3.2, heartwoodWarm, veinsilver, 'timber', 'metal');
  stampRollerX(g, 19, 71, 46, 57, 3.2, heartwoodWarm, veinsilver, 'timber', 'metal');
  // Side brass ratchet gear wheels on East ends of both rollers
  for (const rz of [14, 57]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (dy * dy + dz * dz <= 25) {
          const isRim = dy * dy + dz * dz >= 14;
          setCell(g, 77, 46 + dy, rz + dz, isRim ? brass : veinsilver, isRim ? 'brass' : 'metal');
        }
      }
    }
  }

  // 4. Clear front weaver work-board (`SURFACE_TOP_Y = 52 * VS = 0.884m`) & East empty shuttle tray
  g.box(12, 49, 54, 78, 52, 62, heartwoodWarm, 'timber');
  g.box(12, 49, 61, 78, 51, 62, veinsilver, 'metal'); // smooth silver breast-beam lip
  // East-side empty recessed shuttle-trough tray (x=72..84, y=49..52, z=34..56, ZERO baked shuttle!)
  g.box(72, 49, 34, 84, 52, 56, heartwoodWarm, 'timber');
  g.box(72, 52, 34, 84, 54, 35, heartwoodDark, 'timber');
  g.box(72, 52, 55, 84, 54, 56, heartwoodDark, 'timber');
  g.box(83, 52, 34, 84, 54, 56, heartwoodDark, 'timber');

  // 5. Integrated front weaver's bench & under-bench empty spool storage drawer (`drawer_spool_locker`)
  for (const bx of [14, 72]) {
    g.box(bx, 5, 67, bx + 4, 26, 77, heartwoodMain, 'timber');
  }
  g.box(12, 26, 65, 78, 29, 79, heartwoodWarm, 'timber');
  // Under-bench spool locker housing & pull-out drawer front (`drawer_spool_locker`, x=22..68, y=7..22)
  g.box(22, 7, 67, 68, 22, 77, heartwoodDark, 'timber');
  g.box(24, 9, 76, 66, 20, 78, heartwoodMain, 'timber');
  g.box(41, 13, 78, 49, 16, 79, brass, 'brass'); // brass drawer pull handle

  // 6. Movable veinsilver heddle harness frames (`frame_jacquard_heddles`) & swinging beater reed
  // Twin suspended heddle frames (z=32..36, y=54..84) — open mechanical frames, ZERO baked fabric!
  for (const hz of [32, 36]) {
    g.box(20, 54, hz, 70, 56, hz + 1, heartwoodDark, 'timber');
    g.box(20, 82, hz, 70, 84, hz + 1, heartwoodDark, 'timber');
    g.box(20, 54, hz, 22, 84, hz + 1, veinsilver, 'metal');
    g.box(68, 54, hz, 70, 84, hz + 1, veinsilver, 'metal');
    for (let hx = 24; hx <= 66; hx += 4) {
      g.box(hx, 56, hz, hx, 82, hz, veinsilver, 'metal');
    }
  }
  // Swinging beater reed batten suspended from overhead gantry (z=43..45, y=47..65)
  g.box(18, 47, 43, 72, 65, 45, heartwoodWarm, 'timber');
  g.clearBox(22, 50, 43, 68, 62, 45);
  for (let rx = 24; rx <= 66; rx += 4) {
    g.box(rx, 50, 44, rx, 62, 44, veinsilver, 'metal');
  }
  // Batten suspension arms rising up to the top castle beam
  for (const bx of [19, 70]) {
    stampStrand(
      g,
      [
        [bx, 64, 44],
        [bx, 94, 24],
      ],
      heartwoodMain,
      1.3,
      'timber'
    );
  }

  // 7. Overhead carved jacquard pattern-card gantry & rotating perforated prism (`drum_jacquard_cards`)
  g.box(12, 92, 16, 78, 97, 36, heartwoodMain, 'timber');
  // Arched living-leaf jacquard crown above gantry (y=97..112)
  g.box(18, 97, 18, 72, 103, 34, emeraldLeaf, 'foliage');
  g.clearBox(22, 97, 22, 68, 104, 31); // open window framing the rotating pattern-card prism!
  g.box(24, 104, 20, 66, 108, 32, heartwoodWarm, 'timber');
  g.box(34, 108, 22, 56, 112, 30, heartwoodDark, 'timber');
  g.box(43, 108, 21, 47, 112, 31, veinsilver, 'metal');
  setCell(g, 45, 110, 31, starFluorite, 'glaze');
  // Perforated jacquard pattern-card prism cylinder (`drum_jacquard_cards`, y=98..103, z=25..29)
  stampRollerX(g, 23, 67, 100, 27, 2.8, brass, veinsilver, 'brass', 'metal');
  // Punched jacquard card holes along the mechanical prism drum
  for (let px = 26; px <= 64; px += 4) {
    setCell(g, px, 100, 30, heartwoodDark, 'timber');
    setCell(g, px + 2, 102, 29, heartwoodDark, 'timber');
  }
  // West-side brass jacquard pattern-advance handwheel (control_jacquard_cylinder)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dy, dz);
      if (d <= 5.2 && (d >= 3.4 || d <= 1.8)) {
        setCell(g, 15, 100 + dy, 27 + dz, brass, 'brass');
      }
    }
  }
  g.box(15, 99, 26, 23, 101, 28, veinsilver, 'metal');

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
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

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
