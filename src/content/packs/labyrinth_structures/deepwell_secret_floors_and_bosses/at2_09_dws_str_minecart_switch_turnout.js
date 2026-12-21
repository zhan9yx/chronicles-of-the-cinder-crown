/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/at2_09_dws_str_minecart_switch_turnout.js
 * AT2-09 Seat 1 Standalone Atomic Structure Module:
 * `c9_dws_str_minecart_switch_turnout` - 矿车扳道岔轨机关 (Minecart Switch Turnout Mechanism).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Deepwell crushed-basalt ballast and oak-sleeper railway bed
 *     resting flush on Y = 0, twin straight main-line and diverging curved branch forged-iron
 *     steel rails with tie-plates, track spikes, bolted fishplates, cast-iron V-frog crossing,
 *     and movable tapered switch point blades (`rail_switch_blades`) driven by iron throw-rods;
 *     West-side heavy cast-iron weighted-ball throw-lever switch stand (`lever_switch_turnout`),
 *     brass track-direction indicator arrow mast (`indicator_direction_arrow`) with engraved
 *     route plaque, and an empty stone maintenance apron pad.
 *  2. Strictly zero baked pickupable goods or vehicles (no baked minecart, ore chunks, lanterns,
 *     toolboxes, or iron pickaxes); all track switching, route inspection, and maintenance gear
 *     bind dynamically via `atomicSpec` (`control`, `surface`, `text`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush roadbed grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_minecart_switch_turnout';

const VS = 0.025; // 25mm subterranean railway engineering and forged-iron grain
const DIM_X = 116; // 2.90m width
const DIM_Y = 76; // 1.90m height
const DIM_Z = 108; // 2.70m length

const SURFACE_TOP_Y = +(10 * VS).toFixed(4); // 0.25m timber sleeper & rail bed top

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
    id: 'lever_switch_turnout_pivot',
    kind: 'weighted_ball_throw_lever',
    node: 'lever_switch_turnout',
    pivotMeters: [toLocalX(15), toLocalY(18), toLocalZ(41)],
    axis: 'z',
    swingDeg: 90,
  }),
  Object.freeze({
    id: 'rail_switch_blades_pivot',
    kind: 'movable_steel_switch_point_blades',
    node: 'rail_switch_blades',
    pivotMeters: [toLocalX(44), toLocalY(12), toLocalZ(36)],
    axis: 'y',
    swingDeg: 14,
  }),
  Object.freeze({
    id: 'indicator_direction_arrow_pivot',
    kind: 'brass_track_direction_vane',
    node: 'indicator_direction_arrow',
    pivotMeters: [toLocalX(14), toLocalY(63), toLocalZ(62)],
    axis: 'y',
    swingDeg: 90,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '矿车扳道岔轨机关',
  nameEn: 'Minecart Switch Turnout Mechanism',
  lore: '深井秘层玄武岩石碴与防腐橡木枕木道床紧贴地坪，铺设主轨与分岔弯轨双线锻铁钢轨并配道钉、鱼尾板与活动尖轨，侧置铸铁配重球扳道拉杆机座及黄铜方向指示箭标牌。',
  category: 'building',
  domain: 'labyrinth_structures',
  functionalSlotType: 'shortcut_structure',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 3,
  heightM: 1.825,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'labyrinth_structures',
    'deepwell_secret',
    'minecart_turnout',
    'rail_switch',
    'atomic_host',
    'at2_09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  articulations: Object.freeze([
    Object.freeze({
      node: 'lever_switch_turnout',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([-45, 45]),
      pivot: Object.freeze([toLocalX(15), toLocalY(18), toLocalZ(41)]),
    }),
    Object.freeze({
      node: 'rail_switch_blades',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-7, 7]),
      pivot: Object.freeze([toLocalX(44), toLocalY(12), toLocalZ(36)]),
    }),
    Object.freeze({
      node: 'indicator_direction_arrow',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 90]),
      pivot: Object.freeze([toLocalX(14), toLocalY(63), toLocalZ(62)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_switch_lever_west',
      role: 'switch_throw_lever',
      part: 'lever_switch_turnout',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(41) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(4), y: 0, z: toLocalZ(41) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-10), y: 0, z: toLocalZ(41) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_direction_vane_west',
      role: 'direction_indicator_vane',
      part: 'indicator_direction_arrow',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(4), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-10), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_maintenance_apron_west',
      role: 'maintenance_tool_apron',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(83) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(4), y: 0, z: toLocalZ(83) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-8), y: 0, z: toLocalZ(83) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_track_approach_north',
      role: 'mainline_track_staging',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(-6) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(6) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(-10) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_route_sign_west',
      role: 'turnout_route_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(5), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-8), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(44),
      z: toLocalZ(20),
      hx: +(16 * VS).toFixed(4),
      hz: +(14 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(13),
      z: toLocalZ(83),
      hx: +(7 * VS).toFixed(4),
      hz: +(9 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_switch_throw_lever',
      kind: 'control',
      socket: 'sock_switch_lever_west',
      node: 'lever_switch_turnout',
      at: Object.freeze([toLocalX(11), toLocalY(48), toLocalZ(41)]),
    }),
    Object.freeze({
      id: 'control_direction_vane',
      kind: 'control',
      socket: 'sock_direction_vane_west',
      node: 'indicator_direction_arrow',
      at: Object.freeze([toLocalX(14), toLocalY(63), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'surface_maintenance_apron',
      kind: 'surface',
      socket: 'sock_maintenance_apron_west',
      at: Object.freeze([toLocalX(13), toLocalY(14), toLocalZ(83)]),
      accepts: Object.freeze([
        'miner_lantern',
        'toolbox',
        'iron_pickaxe',
        'oil_can',
        'ore_sample',
      ]),
      clearanceM: Object.freeze([0.42, 0.56, 0.48]),
    }),
    Object.freeze({
      id: 'surface_track_staging_pad',
      kind: 'surface',
      socket: 'sock_track_approach_north',
      at: Object.freeze([toLocalX(44), SURFACE_TOP_Y, toLocalZ(20)]),
      accepts: Object.freeze([
        'minecart',
        'ore_crate',
        'track_chock',
        'miner_lantern',
      ]),
      clearanceM: Object.freeze([0.96, 0.96, 0.96]),
    }),
    Object.freeze({
      id: 'text_turnout_route_sign',
      kind: 'text',
      socket: 'sock_route_sign_west',
      at: Object.freeze([toLocalX(11), toLocalY(40), toLocalZ(62)]),
    }),
  ]),
});

function setCell(g, x, y, z, col) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col);
}

function stampStrand(g, pts, col, r) {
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
              setCell(g, px + dx, py + dy, pz + dz, col);
            }
          }
        }
      }
    }
  }
}

function stampSphere(g, cx, cy, cz, r, colA, colB) {
  const ri = Math.ceil(r);
  for (let dy = -ri; dy <= ri; dy++) {
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r * r + 0.2) {
          setCell(g, cx + dx, cy + dy, cz + dz, dy >= 0 ? colA : colB);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const basaltSole = paint('ashlar', 0x262120);
  const basaltMain = paint('ashlar', 0x3b3330);
  const ballastGravel = paint('ashlar', 0x5c514b);
  const oakSleeper = paint('timber', 0x4d3422);
  const oakWarm = paint('timber', 0x6e4a30);
  const ironDark = paint('metal', 0x262a33);
  const ironCast = paint('metal', 0x434a57);
  const steelRail = paint('metal', 0x8a96a6);
  const brass = paint('metal', 0xdca53e);
  const bronze = paint('metal', 0x8f632e);

  // 1. Crushed-basalt ballast & stone foundation roadbed resting strictly flush on Y = 0
  // Main-line ballast bed (x=22..68, z=4..104, y=0..8)
  g.box(22, 0, 4, 68, 4, 104, basaltSole);
  g.box(24, 4, 4, 66, 7, 104, basaltMain);
  g.box(26, 7, 5, 64, 8, 103, ballastGravel);
  // Diverging branch ballast bed sweeping East-South (z=34..104)
  for (let z = 34; z <= 104; z++) {
    const t = (z - 34) / 70;
    const curveShift = Math.round(t * t * 44);
    const x0 = 42 + curveShift;
    const x1 = Math.min(113, 72 + curveShift);
    g.box(x0, 0, z, x1, 4, z + 1, basaltSole);
    g.box(x0 + 2, 4, z, x1 - 1, 7, z + 1, basaltMain);
    g.box(x0 + 4, 7, z, x1 - 3, 8, z + 1, ballastGravel);
  }
  // West-side masonry switch-stand & maintenance apron pad (x=4..24, z=28..94, y=0..8)
  g.box(4, 0, 28, 24, 4, 94, basaltSole);
  g.box(5, 4, 29, 24, 8, 93, basaltMain);
  // Raised empty stone maintenance tool apron ledge (x=6..20, z=74..92, y=8..14)
  g.box(6, 8, 74, 20, 13, 92, basaltMain);
  g.box(5, 13, 73, 21, 14, 93, ballastGravel);
  g.box(5, 12, 73, 21, 13, 74, ironDark);

  // 2. Creosote oak railway sleepers (`y=7..10`) with forged-iron tie-plates & track spikes
  for (let z = 6; z <= 102; z += 7) {
    // Straight main-line sleepers
    g.box(25, 7, z, 65, 10, z + 3, z % 14 === 6 ? oakSleeper : oakWarm);
    // Tie-plates & forged spikes under straight rails (x=32 & x=56)
    for (const rx of [32, 56]) {
      g.box(rx - 2, 10, z, rx + 2, 11, z + 3, ironDark);
      setCell(g, rx - 2, 11, z + 1, brass);
      setCell(g, rx + 2, 11, z + 1, brass);
    }
    // Diverging branch sleepers for z >= 40
    if (z >= 40) {
      const t = (z - 34) / 70;
      const shift = Math.round(t * t * 44);
      const bx0 = 46 + shift;
      const bx1 = Math.min(111, 70 + shift);
      g.box(bx0, 7, z, bx1, 10, z + 3, oakSleeper);
    }
  }

  // 3. Main-line & diverging curved branch forged-iron steel rails (`y=11..14`) + fishplates & frog
  // Straight main-line steel rails (x=32 & x=56, z=4..104)
  for (const rx of [32, 56]) {
    g.box(rx - 1, 11, 4, rx + 1, 12, 104, ironCast); // rail web/base
    g.box(rx, 12, 4, rx + 1, 14, 104, steelRail); // polished rail crown
    // Bolted iron fishplates (`鱼尾板`) with brass hex bolts at z=24 and z=78
    for (const fz of [24, 78]) {
      g.box(rx - 2, 11, fz, rx + 2, 13, fz + 6, ironDark);
      setCell(g, rx - 2, 12, fz + 1, brass);
      setCell(g, rx - 2, 12, fz + 4, brass);
      setCell(g, rx + 2, 12, fz + 1, brass);
      setCell(g, rx + 2, 12, fz + 4, brass);
    }
  }
  // Diverging curved branch steel rails (smooth quadratic turnout curve from z=34 to z=104)
  const innerBranchPts = [];
  const outerBranchPts = [];
  for (let s = 0; s <= 20; s++) {
    const t = s / 20;
    const pz = 34 + t * 70;
    const curveShift = t * t * 44;
    innerBranchPts.push([35 + curveShift, 13, pz]);
    outerBranchPts.push([59 + curveShift, 13, pz]);
  }
  stampStrand(g, innerBranchPts, steelRail, 1.05);
  stampStrand(g, outerBranchPts, steelRail, 1.05);
  // Cast-iron turnout V-frog crossing (`辙叉`) at intersection of inner branch & right main rail
  g.box(53, 10, 56, 61, 13, 66, ironCast);
  g.box(55, 13, 58, 59, 14, 64, steelRail);
  // Guard rails opposite the frog on left main rail (`x=29`)
  g.box(29, 11, 52, 30, 14, 70, ironDark);

  // 4. Movable tapered steel switch point blades (`rail_switch_blades`) & iron throw-rods
  stampStrand(
    g,
    [
      [34, 13, 35],
      [36, 13, 50],
    ],
    steelRail,
    1.1
  );
  stampStrand(
    g,
    [
      [54, 13, 35],
      [58, 13, 50],
    ],
    steelRail,
    1.1
  );
  // Transverse iron switch throw-rods linking both point blades to the West switch stand
  g.box(16, 11, 38, 57, 13, 40, ironDark);
  g.box(16, 11, 43, 57, 13, 44, ironCast);
  for (const bx of [34, 55]) {
    g.box(bx - 1, 11, 37, bx + 1, 14, 41, brass);
  }

  // 5. West-side heavy cast-iron weighted-ball throw-lever switch stand (`lever_switch_turnout`)
  // Bolted cast-iron quadrant base housing (x=9..21, z=35..47, y=8..19)
  g.box(9, 8, 35, 21, 14, 47, ironDark);
  g.box(11, 14, 37, 19, 19, 45, ironCast);
  // Brass notched locking quadrant arc
  for (let a = -50; a <= 50; a += 10) {
    const rad = (a * Math.PI) / 180;
    setCell(g, 15 + Math.sin(rad) * 7, 19 + Math.cos(rad) * 7, 36, brass);
    setCell(g, 15 + Math.sin(rad) * 7, 19 + Math.cos(rad) * 7, 46, brass);
  }
  // Angled forged-iron throw lever & split iron-and-brass counterweight sphere (`配重球`)
  stampStrand(
    g,
    [
      [15, 18, 41],
      [11, 48, 41],
    ],
    ironCast,
    1.4
  );
  stampSphere(g, 11, 48, 41, 4.4, brass, ironDark);
  // Top forged-iron pull grip bar above counterweight ball
  stampStrand(
    g,
    [
      [11, 52, 41],
      [10, 58, 41],
    ],
    ironDark,
    1.0
  );
  g.box(9, 57, 38, 11, 59, 44, brass);

  // 6. Brass track-direction indicator arrow signpost (`indicator_direction_arrow` & `text_turnout_route_sign`)
  // Flanged cast-iron mast pedestal (x=10..18, z=58..66, y=8..18)
  g.box(10, 8, 58, 18, 14, 66, ironDark);
  g.box(12, 14, 60, 16, 18, 64, ironCast);
  // Fluted forged-iron signal post (x=13..15, z=61..63, y=18..72)
  g.box(13, 18, 61, 15, 70, 63, ironDark);
  g.box(12, 70, 60, 16, 73, 64, brass); // brass mast finial cap
  // Engraved brass turnout route & gauge plaque (`text_turnout_route_sign`, y=34..46)
  g.box(10, 34, 57, 13, 46, 67, ironDark);
  g.box(9, 35, 58, 11, 45, 66, brass);
  g.box(9, 42, 59, 10, 44, 65, bronze);
  g.box(9, 39, 59, 10, 40, 64, ironDark);
  g.box(9, 37, 59, 10, 38, 63, ironDark);
  // Rotating gilded-brass directional arrow vane (`indicator_direction_arrow`, y=59..67)
  g.box(12, 60, 60, 16, 66, 64, bronze);
  // Sculpted brass arrow blade pointing cleanly toward the diverging turnout (`+X/+Z`)
  g.box(8, 61, 61, 24, 65, 63, brass);
  g.box(22, 59, 61, 25, 67, 63, brass);
  g.box(25, 60, 61, 27, 66, 63, brass);
  g.box(27, 62, 61, 29, 64, 63, brass); // sharp arrow tip
  g.box(6, 60, 61, 9, 66, 63, bronze); // arrow tail feather

  const rawLeft = wallFrame(g, 'left', 8);
  const stampLeft = (u0, v0, d0, u1, v1, d1, color) => rawLeft(u0, v0, d0, u1, v1, d1, color, 1);
  steppedPier(stampLeft, { center: 50, base: 0, spring: 14, half: 2, stone: 0x3b3330, trim: 0x5c514b });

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
  handle.roomKit = roomKit;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([3, 2, 3]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1, 1, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'turnout', x: 0, z: 0, hx: 1.4, hz: 1.3, floorY: 0, ceiling: 1.9 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'basalt_ashlar' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'forged_iron' }),
  ]),
});
