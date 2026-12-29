/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_06_exh_dockside_jib_hoist.js
 * AT2-06 Seat 2 Standalone Atomic Furnishing Module:
 * `c9_exh_dockside_jib_hoist` - 码头旋臂吊机 (Dockside Slewing Jib Hoist).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: iron-strapped stepped granite counterweight pedestal resting
 *     flush on Y = 0, East-side empty oak cargo landing skid with tie-down rings, slewing
 *     iron-banded oak mast column (`mast_slewing_jib`) with angled jib boom, diagonal knee
 *     strut, twin forged-iron tension tie-rods, jib-head brass sheave pulley, geared brass
 *     ratchet hand-crank winch (`winch_ratchet_crank`) with operating handwheel and pawl catch,
 *     South-face engraved brass load-capacity plaque, and a taut hoist chain ending in an empty
 *     forged-iron cargo hook suspended above the clear landing skid.
 *  2. Strictly zero baked pickupable cargo (no baked crates, barrels, fish baskets, or sacks
 *     slung on the hook or stacked on the skid); all hoisted freight and dockside operations
 *     bind dynamically via `atomicSpec` (`cargo`, `control`, `surface`, `text`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_dockside_jib_hoist';

const VS = 0.02; // 20mm heavy dockside timber and dressed-granite grain
const DIM_X = 104; // 2.08m width
const DIM_Y = 142; // 2.84m height
const DIM_Z = 88; // 1.76m depth

const MAST_CX = 32;
const MAST_CZ = 44;
const HOOK_X = 86;
const SKID_CX = 80;
const SURFACE_TOP_Y = +(10 * VS).toFixed(4); // 0.20m empty dockside cargo landing skid top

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
    id: 'mast_slewing_jib_pivot',
    kind: 'slewing_jib_mast_column',
    node: 'mast_slewing_jib',
    pivotMeters: [toLocalX(MAST_CX), toLocalY(22), toLocalZ(MAST_CZ)],
    axis: 'y',
    swingDeg: 180,
  }),
  Object.freeze({
    id: 'winch_ratchet_crank_axle',
    kind: 'geared_ratchet_hand_winch',
    node: 'winch_ratchet_crank',
    pivotMeters: [toLocalX(21), toLocalY(46), toLocalZ(54)],
    axis: 'z',
    swingDeg: 360,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '码头旋臂吊机',
  nameEn: 'Dockside Slewing Jib Hoist',
  lore: '铆铁青石配重基座与空置栎木卸货垫台紧贴码头地坪，包铁方木旋转立柱配斜撑悬臂梁、顶滑轮与垂挂空铁吊钩，侧装黄铜棘轮绞盘、操作手轮与载重铭牌，专司港埠重货起吊装卸。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 2.74,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'dockside',
    'jib_hoist',
    'cargo_crane',
    'atomic_host',
    'at2_06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  articulations: Object.freeze([
    Object.freeze({
      node: 'mast_slewing_jib',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-90, 90]),
      pivot: Object.freeze([toLocalX(MAST_CX), toLocalY(22), toLocalZ(MAST_CZ)]),
    }),
    Object.freeze({
      node: 'winch_ratchet_crank',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 360]),
      pivot: Object.freeze([toLocalX(21), toLocalY(46), toLocalZ(54)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_hoist_hook_east',
      role: 'cargo_sling_hook',
      part: 'mast_slewing_jib',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOOK_X), y: 0, z: toLocalZ(84) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOOK_X), y: 0, z: toLocalZ(72) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOOK_X), y: 0, z: toLocalZ(86) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_winch_crank_south',
      role: 'winch_operator_crank',
      part: 'winch_ratchet_crank',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(21), y: 0, z: toLocalZ(86) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(21), y: 0, z: toLocalZ(74) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(21), y: 0, z: toLocalZ(88) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_jib_slew_west',
      role: 'jib_slew_lever',
      part: 'mast_slewing_jib',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(6), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-2), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_landing_skid_east',
      role: 'cargo_landing_deck',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(104), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(98), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(106), y: 0, z: toLocalZ(MAST_CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_load_plaque_south',
      role: 'load_capacity_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAST_CX), y: 0, z: toLocalZ(86) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAST_CX), y: 0, z: toLocalZ(78) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAST_CX), y: 0, z: toLocalZ(88) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(SKID_CX),
      z: toLocalZ(MAST_CZ),
      hx: +(18 * VS).toFixed(4),
      hz: +(20 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_hoist_hook',
      kind: 'cargo',
      socket: 'sock_hoist_hook_east',
      node: 'mast_slewing_jib',
      at: Object.freeze([toLocalX(HOOK_X), toLocalY(46), toLocalZ(MAST_CZ)]),
      accepts: Object.freeze([
        'cargo_crate',
        'trade_barrel',
        'fish_basket',
        'supply_sack',
        'heavy_cargo',
      ]),
      clearanceM: Object.freeze([0.72, 0.72, 0.72]),
    }),
    Object.freeze({
      id: 'station_winch_hoist',
      kind: 'station',
      domain: 'cargo_hoist',
      socket: 'sock_winch_crank_south',
      node: 'winch_ratchet_crank',
      at: Object.freeze([toLocalX(MAST_CX), toLocalY(38), toLocalZ(MAST_CZ + 14)]),
    }),
    Object.freeze({
      id: 'control_winch_crank',
      kind: 'control',
      socket: 'sock_winch_crank_south',
      node: 'winch_ratchet_crank',
      at: Object.freeze([toLocalX(21), toLocalY(46), toLocalZ(63)]),
    }),
    Object.freeze({
      id: 'control_jib_slew',
      kind: 'control',
      socket: 'sock_jib_slew_west',
      node: 'mast_slewing_jib',
      at: Object.freeze([toLocalX(25), toLocalY(50), toLocalZ(MAST_CZ)]),
    }),
    Object.freeze({
      id: 'surface_cargo_landing_skid',
      kind: 'surface',
      socket: 'sock_landing_skid_east',
      at: Object.freeze([toLocalX(SKID_CX), SURFACE_TOP_Y, toLocalZ(MAST_CZ)]),
      accepts: Object.freeze([
        'cargo_crate',
        'trade_barrel',
        'fish_basket',
        'supply_sack',
        'rope_coil',
      ]),
      clearanceM: Object.freeze([0.72, 0.72, 0.8]),
    }),
    Object.freeze({
      id: 'text_load_capacity_plaque',
      kind: 'text',
      socket: 'sock_load_plaque_south',
      at: Object.freeze([toLocalX(MAST_CX), toLocalY(14), toLocalZ(77)]),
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

function stampLathe(g, cx, cz, profile, col, matKey) {
  for (let i = 0; i < profile.length - 1; i++) {
    const [y0, r0] = profile[i];
    const [y1, r1] = profile[i + 1];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y++) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = r0 + (r1 - r0) * t;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dz * dz <= r * r + 0.25) {
            setCell(g, cx + dx, y, cz + dz, col, matKey);
          }
        }
      }
    }
  }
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

function stampGearWheelZ(g, cx, cy, z0, z1, rOuter, rInner, teeth, rimCol, hubCol, rimMatKey, hubMatKey) {
  const ri = Math.ceil(rOuter + 1.5);
  for (let z = z0; z <= z1; z++) {
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const toothMod = Math.cos(ang * teeth) > 0.25 ? 1.2 : 0;
        if (d <= rOuter + toothMod) {
          if (d >= rInner || d <= 2.4) {
            const isRim = d >= rOuter - 1.4;
            setCell(g, cx + dx, cy + dy, z, isRim ? rimCol : hubCol, isRim ? rimMatKey : hubMatKey);
          } else {
            const spoke = Math.abs(Math.sin(ang * 2)) < 0.22;
            if (spoke) setCell(g, cx + dx, cy + dy, z, hubCol, hubMatKey);
          }
        }
      }
    }
  }
}

function stampHandwheelZ(g, cx, cy, z0, z1, rOuter, rimCol, spokeCol, rimMatKey, spokeMatKey) {
  const ri = Math.ceil(rOuter);
  for (let z = z0; z <= z1; z++) {
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rOuter && d >= rOuter - 1.6) {
          setCell(g, cx + dx, cy + dy, z, rimCol, rimMatKey);
        } else if (d <= 2.1) {
          setCell(g, cx + dx, cy + dy, z, spokeCol, spokeMatKey);
        } else if (d < rOuter - 1.4) {
          const ang = Math.atan2(dy, dx);
          if (Math.abs(Math.sin(ang * 2)) < 0.2) {
            setCell(g, cx + dx, cy + dy, z, spokeCol, spokeMatKey);
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const graniteDark = paint('ashlar', 0x3a3f47);
  const graniteMain = paint('ashlar', 0x626973);
  const graniteCoping = paint('ashlar', 0x868e99);
  const darkOak = paint('timber', 0x3d2718);
  const oakMast = paint('timber', 0x6a462c);
  const oakPlank = paint('timber', 0x8c5e3a);
  const ironDark = paint('metal', 0x22262e);
  const ironGunmetal = paint('metal', 0x3c434f);
  const brass = paint('metal', 0xdca842);
  const bronze = paint('metal', 0x8e622c);
  const hempRope = paint('silk', 0xc2a168);

  // 1. Stepped iron-anchored granite counterweight pedestal (x=4..60, z=12..76, y=0..20, flush on Y=0)
  g.box(4, 0, 12, 60, 10, 76, graniteDark, 'ashlar');
  g.box(7, 10, 15, 57, 18, 73, graniteMain, 'ashlar');
  g.box(6, 18, 14, 58, 20, 74, graniteCoping, 'ashlar');
  // Ashlar mortar grooves along pedestal courses
  for (let x = 14; x <= 50; x += 12) {
    g.box(x, 1, 12, x + 1, 9, 13, ironDark, 'forged_metal');
    g.box(x, 1, 75, x + 1, 9, 76, ironDark, 'forged_metal');
  }
  // Heavy forged-iron corner anchor straps & brass hex bolts on all 4 pedestal corners
  for (const [ix, iz] of [
    [6, 14],
    [53, 14],
    [6, 69],
    [53, 69],
  ]) {
    g.box(ix, 0, iz, ix + 5, 21, iz + 5, ironDark, 'forged_metal');
    const boltZ = iz > 40 ? iz + 5 : iz - 1;
    setCell(g, ix + 2, 6, boltZ, brass, 'brass');
    setCell(g, ix + 2, 15, boltZ, brass, 'brass');
    setCell(g, ix + 2, 21, iz + 2, brass, 'brass');
  }
  // South-face engraved brass load-capacity & berth plaque (x=22..42, y=11..17, z=74..76)
  g.box(21, 10, 73, 43, 18, 75, ironDark, 'forged_metal');
  g.box(22, 11, 75, 42, 17, 76, brass, 'brass');
  g.box(24, 15, 76, 40, 16, 77, bronze, 'brass');
  g.box(25, 13, 76, 37, 14, 77, ironDark, 'forged_metal');
  g.box(25, 12, 76, 33, 13, 77, ironDark, 'forged_metal');

  // 2. East-side empty dockside timber cargo landing skid (x=60..98, z=22..66, y=0..10, flush on Y=0)
  // Ground sleepers resting flat on Y = 0
  for (const sz of [24, 42, 60]) {
    g.box(60, 0, sz, 98, 5, sz + 4, darkOak, 'timber');
  }
  // Cross-joists & recessed iron tie-down cleats
  for (const sx of [62, 78, 94]) {
    g.box(sx, 5, 22, sx + 3, 7, 66, oakMast, 'timber');
  }
  // Planked empty cargo landing deck (top flush at y = 10 -> SURFACE_TOP_Y = 0.20m)
  for (let px = 61; px <= 96; px += 5) {
    g.box(px, 7, 23, px + 4, 10, 65, (px / 5) % 2 < 1 ? oakPlank : oakMast, 'timber');
  }
  // Chamfered perimeter iron bumper rails & 4 brass corner lashing rings
  g.box(60, 8, 22, 98, 10, 23, ironDark, 'forged_metal');
  g.box(60, 8, 65, 98, 10, 66, ironDark, 'forged_metal');
  g.box(97, 8, 22, 98, 10, 66, ironDark, 'forged_metal');
  for (const [rx, rz] of [
    [63, 22],
    [95, 22],
    [63, 66],
    [95, 66],
  ]) {
    g.box(rx - 1, 8, rz - 1, rx + 1, 10, rz + 1, brass, 'brass');
  }

  // 3. Cast-iron slewing turntable ring & iron-banded oak mast column (`mast_slewing_jib`)
  stampLathe(
    g,
    MAST_CX,
    MAST_CZ,
    [
      [20, 14.5],
      [22, 14.5],
      [23, 12.2],
      [25, 11.5],
    ],
    ironDark,
    'forged_metal'
  );
  // Brass turntable bearing rollers around slewing collar
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    setCell(g, MAST_CX + Math.cos(ang) * 13.5, 21, MAST_CZ + Math.sin(ang) * 13.5, brass, 'brass');
  }
  // Heavy chamfered oak main mast column (x=26..38, z=38..50, y=24..124)
  g.box(26, 24, 38, 38, 124, 50, oakMast, 'timber');
  g.box(27, 24, 37, 37, 124, 51, oakMast, 'timber');
  g.box(25, 24, 39, 39, 124, 49, darkOak, 'timber');
  // 4 bolted forged-iron compression bands with brass rivet studs
  for (const hy of [28, 56, 86, 116]) {
    g.box(24, hy, 36, 40, hy + 4, 52, ironDark, 'forged_metal');
    for (const [rx, rz] of [
      [24, 39],
      [24, 48],
      [40, 39],
      [40, 48],
      [29, 36],
      [35, 36],
      [29, 52],
      [35, 52],
    ]) {
      setCell(g, rx, hy + 2, rz, brass, 'brass');
    }
  }
  // West-side iron slewing lever bracket (control_jib_slew)
  g.box(16, 48, 42, 26, 52, 46, ironGunmetal, 'forged_metal');
  g.box(14, 47, 41, 17, 53, 47, brass, 'brass');
  // Lathe-turned brass mast-head finial cap (y=124..134)
  stampLathe(
    g,
    MAST_CX,
    MAST_CZ,
    [
      [124, 6.2],
      [127, 5.2],
      [130, 3.0],
      [133, 4.2],
      [135, 1.5],
    ],
    brass,
    'brass'
  );

  // 4. Angled oak jib boom, diagonal knee strut, twin iron tension tie-rods & jib-head pulley
  // Primary 45-degree oak jib boom sweeping from mast to x=93, y=134
  stampStrand(
    g,
    [
      [34, 86, MAST_CZ],
      [64, 110, MAST_CZ],
      [93, 134, MAST_CZ],
    ],
    oakMast,
    4.2,
    'timber'
  );
  // Iron reinforcement side-straps along upper jib boom
  stampStrand(
    g,
    [
      [36, 90, MAST_CZ - 4],
      [91, 134, MAST_CZ - 4],
    ],
    ironDark,
    1.1,
    'forged_metal'
  );
  stampStrand(
    g,
    [
      [36, 90, MAST_CZ + 4],
      [91, 134, MAST_CZ + 4],
    ],
    ironDark,
    1.1,
    'forged_metal'
  );
  // Heavy dark-oak diagonal knee strut & iron gusset shoes
  stampStrand(
    g,
    [
      [36, 56, MAST_CZ],
      [70, 113, MAST_CZ],
    ],
    darkOak,
    3.1,
    'timber'
  );
  g.box(36, 52, 40, 42, 60, 48, ironDark, 'forged_metal');
  g.box(66, 108, 40, 74, 117, 48, ironDark, 'forged_metal');
  // Twin taut forged-iron tension tie-rods from mast-head band to jib tip clevis
  stampStrand(
    g,
    [
      [34, 120, MAST_CZ - 3],
      [90, 133, MAST_CZ - 3],
    ],
    ironGunmetal,
    1.3,
    'forged_metal'
  );
  stampStrand(
    g,
    [
      [34, 120, MAST_CZ + 3],
      [90, 133, MAST_CZ + 3],
    ],
    ironGunmetal,
    1.3,
    'forged_metal'
  );
  // Jib-head iron clevis housing & grooved brass top sheave pulley wheel (x=88..96, y=126..137)
  g.box(86, 127, 39, 96, 137, 41, ironDark, 'forged_metal');
  g.box(86, 127, 47, 96, 137, 49, ironDark, 'forged_metal');
  stampGearWheelZ(g, 91, 132, 42, 46, 5.2, 3.0, 10, brass, bronze, 'brass', 'brass');
  g.box(90, 131, 38, 92, 133, 50, brass, 'brass');

  // 5. Geared brass ratchet hand-crank winch & operating handwheel (`winch_ratchet_crank`)
  // Heavy riveted iron winch cheeks mounted on West face of mast (x=14..26, y=36..54, z=35..53)
  g.box(14, 36, 35, 26, 54, 38, ironDark, 'forged_metal');
  g.box(14, 36, 50, 26, 54, 53, ironDark, 'forged_metal');
  g.box(14, 36, 35, 26, 39, 53, ironGunmetal, 'forged_metal');
  // Hemp-wound horizontal winch cable drum (centered at x=21, y=46, z=38..50)
  for (let z = 38; z <= 50; z++) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) {
          const isRope = (z + dy) % 2 === 0;
          setCell(g, 21 + dx, 46 + dy, z, isRope ? hempRope : oakPlank, isRope ? 'fabric' : 'timber');
        }
      }
    }
  }
  // Taut hemp hoist cable ascending from winch drum up to jib-head sheave
  stampStrand(
    g,
    [
      [21, 52, MAST_CZ],
      [34, 92, MAST_CZ],
      [89, 133, MAST_CZ],
    ],
    hempRope,
    1.2,
    'fabric'
  );
  // Large toothed brass ratchet gear wheel + iron locking pawl on South face (z=53..55)
  stampGearWheelZ(g, 21, 46, 53, 55, 8.2, 5.6, 14, brass, ironGunmetal, 'brass', 'forged_metal');
  g.box(13, 53, 52, 19, 56, 56, ironDark, 'forged_metal');
  g.box(18, 52, 53, 21, 55, 55, brass, 'brass'); // ratchet pawl tooth
  // Winch axle + spoked iron operating handwheel + turned dark-oak crank grip (z=55..65)
  g.box(20, 45, 52, 22, 47, 61, ironDark, 'forged_metal');
  stampHandwheelZ(g, 21, 46, 59, 61, 7.2, ironGunmetal, ironDark, 'forged_metal', 'forged_metal');
  g.box(26, 45, 60, 29, 47, 66, darkOak, 'timber');
  g.box(26, 45, 65, 29, 47, 67, brass, 'brass');

  // 6. Taut forged-iron hoist chain, weighted lower pulley block & EMPTY forged-iron cargo hook
  // (ZERO baked crates, barrels, baskets, or sacks!)
  for (let cy = 68; cy <= 130; cy++) {
    const wideX = cy % 4 < 2;
    if (wideX) {
      g.box(HOOK_X - 1, cy, MAST_CZ, HOOK_X + 1, cy + 1, MAST_CZ + 1, ironDark, 'forged_metal');
    } else {
      g.box(HOOK_X, cy, MAST_CZ - 1, HOOK_X + 1, cy + 1, MAST_CZ + 1, ironGunmetal, 'forged_metal');
    }
  }
  // Chain lead-in from jib-head sheave (91, 131) to vertical drop (86, 129)
  stampStrand(
    g,
    [
      [91, 131, MAST_CZ],
      [HOOK_X, 129, MAST_CZ],
    ],
    ironDark,
    1.3,
    'forged_metal'
  );
  // Weighted brass-and-iron lower pulley block (x=83..89, y=60..69, z=41..47)
  g.box(83, 61, 41, 89, 69, 47, ironDark, 'forged_metal');
  g.box(84, 62, 40, 88, 68, 48, brass, 'brass');
  g.box(85, 64, 39, 87, 66, 49, ironGunmetal, 'forged_metal');
  // Swivel eye & sculpted empty J-shaped forged-iron cargo hook (y=46..61, open at y=10..46 above skid)
  g.box(85, 57, 43, 87, 61, 45, ironGunmetal, 'forged_metal');
  stampStrand(
    g,
    [
      [HOOK_X, 57, MAST_CZ],
      [HOOK_X + 2, 53, MAST_CZ],
      [HOOK_X + 3, 49, MAST_CZ],
      [HOOK_X, 46, MAST_CZ],
      [HOOK_X - 4, 47, MAST_CZ],
      [HOOK_X - 5, 51, MAST_CZ],
      [HOOK_X - 4, 53, MAST_CZ],
    ],
    ironDark,
    1.4,
    'forged_metal'
  );
  // Brass spring safety latch across the open hook throat
  stampStrand(
    g,
    [
      [HOOK_X + 1, 55, MAST_CZ],
      [HOOK_X - 3, 52, MAST_CZ],
    ],
    brass,
    0.8,
    'brass'
  );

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
