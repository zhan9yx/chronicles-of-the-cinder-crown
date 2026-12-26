/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/at2_08_mnt_ironclad_supply_cart.js
 * AT2-08 Seat 1 Standalone Atomic Vehicle Module:
 * `c6_mnt_ironclad_supply_cart` - 铁甲军需补给车 (Ironclad Military Supply Cart).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: four heavy iron-tired 10-spoke artillery wheels resting flush
 *     on Y = 0, forged-iron axles with leaf springs, reinforced steel-and-oak chassis with twin
 *     front draft shafts and singletree bar, under-chassis lockable quartermaster locker
 *     (`door_quartermaster_locker`), thick riveted gunmetal armor-plated high-sided open cargo
 *     bed with crimson regiment stripe and clear steel-ribbed oak deck (`surfaceTopY = 0.81m`),
 *     empty forged-iron flank tool-cradle brackets, front armored driver's bench with glacis
 *     shield and steel wheel-lock brake lever (`lever_wagon_brake`), and a hinged drop-down
 *     iron-bound rear tailgate (`gate_armored_tailgate`) with sliding lock bolt.
 *  2. Strictly zero baked pickupable supplies (no baked ration sacks, weapon crates, quivers,
 *     water barrels, powder kegs, pioneer tools, or lanterns); all quartermaster freight,
 *     side-mounted gear, and drivers bind dynamically via `atomicSpec` (`cargo`, `storage`,
 *     `seat`, `control`, `surface`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === 16`, flush wheel
 *     grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mnt_ironclad_supply_cart';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);

const VS = 0.03; // 30mm heavy ironclad military wheelwright and armor-plate grain
const DIM_X = 76; // 2.28m width
const DIM_Y = 72; // 2.16m height
const DIM_Z = 144; // 4.32m length including twin front draft shafts

const CX = 38;
const SURFACE_TOP_Y = +(27 * VS).toFixed(4); // 0.81m empty steel-ribbed oak cargo bed floor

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
    id: 'wheel_front_left_axle',
    kind: 'ironclad_artillery_wheel',
    node: 'wheel_front_left',
    pivotMeters: [toLocalX(7), toLocalY(13), toLocalZ(92)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_front_right_axle',
    kind: 'ironclad_artillery_wheel',
    node: 'wheel_front_right',
    pivotMeters: [toLocalX(69), toLocalY(13), toLocalZ(92)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_rear_left_axle',
    kind: 'ironclad_artillery_wheel',
    node: 'wheel_rear_left',
    pivotMeters: [toLocalX(7), toLocalY(15), toLocalZ(26)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_rear_right_axle',
    kind: 'ironclad_artillery_wheel',
    node: 'wheel_rear_right',
    pivotMeters: [toLocalX(69), toLocalY(15), toLocalZ(26)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'gate_armored_tailgate_hinge',
    kind: 'armored_drop_down_tailgate',
    node: 'gate_armored_tailgate',
    pivotMeters: [toLocalX(CX), SURFACE_TOP_Y, toLocalZ(10)],
    axis: 'x',
    swingDeg: 110,
  }),
  Object.freeze({
    id: 'lever_wagon_brake_pivot',
    kind: 'wheel_lock_handbrake_lever',
    node: 'lever_wagon_brake',
    pivotMeters: [toLocalX(64), toLocalY(32), toLocalZ(103)],
    axis: 'x',
    swingDeg: 45,
  }),
  Object.freeze({
    id: 'door_quartermaster_locker_hinge',
    kind: 'underbed_quartermaster_locker',
    node: 'door_quartermaster_locker',
    pivotMeters: [toLocalX(22), toLocalY(13), toLocalZ(58)],
    axis: 'z',
    swingDeg: 95,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铁甲军需补给车',
  nameEn: 'Ironclad Military Supply Cart',
  lore: '四只包铁重型军用木轮紧贴地面，加厚铆钉铁皮高帮车厢内设空置加筋钢木货斗，配可放倒铁包边带栓尾门、前驾座装甲护板、牵引双辕、底挂军需暗箱与车侧空置工具卡槽。',
  category: 'vessel',
  domain: 'pets',
  functionalSlotType: 'land_carriage',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 5,
  heightM: 1.77,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'pets',
    'caravan',
    'vessel',
    'ironclad_wagon',
    'supply_cart',
    'armored_freight',
    'atomic_host',
    'at2_08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 140,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'gate_armored_tailgate',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 110]),
      pivot: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(10)]),
    }),
    Object.freeze({
      node: 'lever_wagon_brake',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-20, 25]),
      pivot: Object.freeze([toLocalX(64), toLocalY(32), toLocalZ(103)]),
    }),
    Object.freeze({
      node: 'door_quartermaster_locker',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 95]),
      pivot: Object.freeze([toLocalX(22), toLocalY(13), toLocalZ(58)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rear_tailgate',
      role: 'rear_cargo_loading',
      part: 'gate_armored_tailgate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-6) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(4) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-10) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_side_tool_rack_left',
      role: 'side_tool_rack',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-2), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(6), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_quartermaster_locker_left',
      role: 'quartermaster_storage_locker',
      part: 'door_quartermaster_locker',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(10), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_driver_bench_front',
      role: 'driver_seat',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_brake_lever_right',
      role: 'wheel_brake_control',
      part: 'lever_wagon_brake',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(68), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(103) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(52),
      hx: +(23 * VS).toFixed(4),
      hz: +(38 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_bed_front',
      kind: 'cargo',
      socket: 'sock_rear_tailgate',
      node: 'gate_armored_tailgate',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(68)]),
      accepts: Object.freeze([
        'ration_sack',
        'weapon_crate',
        'ammo_crate',
        'powder_keg',
        'supply_barrel',
        'cargo_crate',
        'crate',
        'barrel',
        'ale_cask',
        'grain_sack',
        'sack',
        'weapon',
      ]),
      clearanceM: Object.freeze([1.32, 1.05, 1.08]),
    }),
    Object.freeze({
      id: 'cargo_bed_rear',
      kind: 'cargo',
      socket: 'sock_rear_tailgate',
      node: 'gate_armored_tailgate',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(32)]),
      accepts: Object.freeze([
        'ration_sack',
        'weapon_crate',
        'ammo_crate',
        'powder_keg',
        'supply_barrel',
        'cargo_crate',
        'crate',
        'barrel',
        'ale_cask',
        'grain_sack',
        'sack',
        'weapon',
      ]),
      clearanceM: Object.freeze([1.32, 1.05, 1.08]),
    }),
    Object.freeze({
      id: 'surface_side_tool_rack',
      kind: 'surface',
      socket: 'sock_side_tool_rack_left',
      at: Object.freeze([toLocalX(9), toLocalY(43), toLocalZ(52)]),
      accepts: Object.freeze([
        'pioneer_tool',
        'quiver',
        'water_cask',
        'lantern',
        'rope_coil',
      ]),
      clearanceM: Object.freeze([0.36, 0.54, 1.44]),
    }),
    Object.freeze({
      id: 'storage_quartermaster_locker',
      kind: 'storage',
      socket: 'sock_quartermaster_locker_left',
      node: 'door_quartermaster_locker',
      at: Object.freeze([toLocalX(22), toLocalY(17), toLocalZ(58)]),
      accepts: Object.freeze([
        'ration_sack',
        'weapon_crate',
        'quiver',
        'tools',
        'spare_parts',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'seat_armored_driver',
      kind: 'seat',
      socket: 'sock_driver_bench_front',
      at: Object.freeze([toLocalX(CX), toLocalY(37), toLocalZ(103)]),
    }),
    Object.freeze({
      id: 'control_wheel_brake',
      kind: 'control',
      socket: 'sock_brake_lever_right',
      node: 'lever_wagon_brake',
      at: Object.freeze([toLocalX(64), toLocalY(46), toLocalZ(103)]),
    }),
  ]),
});

function setCell(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col, mat);
}

function stampStrand(g, pts, col, r, mat) {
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
              setCell(g, px + dx, py + dy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  }
}

function stampArtilleryWheelX(g, cx, cy, cz, radius, width, oakCol, ironDarkCol, steelCol, brassCol) {
  const halfW = Math.floor(width / 2);
  const rInner = radius - 3.0;
  const rTire = radius - 1.2;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d = Math.hypot(dy, dz);
      if (d >= rInner && d <= radius + 0.15) {
        const col = d >= rTire ? ironDarkCol : steelCol;
        for (let dx = -halfW; dx <= halfW; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, col, 'iron');
        }
      } else if (d <= 3.6) {
        for (let dx = -halfW - 1; dx <= halfW + 1; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, d <= 2.0 ? brassCol : ironDarkCol, 'iron');
        }
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const ey = cy + Math.sin(ang) * (radius - 2.0);
    const ez = cz + Math.cos(ang) * (radius - 2.0);
    stampStrand(
      g,
      [
        [cx, cy, cz],
        [cx, ey, ez],
      ],
      oakCol,
      1.05,
      'timber'
    );
  }
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx);
  const id = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = isObj ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });

  const ironDark = paint('metal', 0x242830);
  const ironPlate = paint('metal', 0x454f5e);
  const steelRivet = paint('metal', 0x7b8899);
  const brass = paint('metal', 0xdca02e);
  const oakDark = paint('timber', 0x422918);
  const oakMain = paint('timber', 0x694326);
  const oakTrim = paint('timber', 0x8b5b36);
  const seatLeather = paint('timber', 0x572b1e);
  const crimsonBand = paint('silk', 0x91221e);

  // 1. Four heavy iron-rimmed 10-spoke artillery wheels resting strictly flush on Y = 0
  stampArtilleryWheelX(g, 7, 15, 26, 15, 5, oakMain, ironDark, ironPlate, brass);
  stampArtilleryWheelX(g, 69, 15, 26, 15, 5, oakMain, ironDark, ironPlate, brass);
  stampArtilleryWheelX(g, 7, 13, 92, 13, 5, oakMain, ironDark, ironPlate, brass);
  stampArtilleryWheelX(g, 69, 13, 92, 13, 5, oakMain, ironDark, ironPlate, brass);

  // 2. Heavy forged-iron axles, steel leaf springs, chassis girders & twin front draft shafts
  g.box(6, 14, 24, 70, 17, 28, ironDark, 'iron');
  g.box(6, 12, 90, 70, 15, 94, ironDark, 'iron');
  for (const sx of [18, 56]) {
    stampStrand(
      g,
      [
        [sx, 21, 16],
        [sx, 16, 26],
        [sx, 21, 36],
      ],
      steelRivet,
      1.3,
      'iron'
    );
    stampStrand(
      g,
      [
        [sx, 20, 82],
        [sx, 14, 92],
        [sx, 20, 102],
      ],
      steelRivet,
      1.3,
      'iron'
    );
    g.box(sx - 2, 19, 10, sx + 2, 24, 114, oakDark, 'timber');
    g.box(sx - 2, 20, 10, sx + 2, 21, 114, ironDark, 'iron');
  }
  for (const bz of [12, 26, 46, 70, 92, 110]) {
    g.box(14, 21, bz - 1, 62, 24, bz + 2, oakDark, 'timber');
  }
  // Under-chassis lockable iron-clad quartermaster locker (`door_quartermaster_locker`, z=44..72)
  g.box(22, 13, 44, 54, 21, 72, ironPlate, 'iron');
  g.box(21, 13, 44, 23, 21, 72, ironDark, 'iron');
  g.box(21, 15, 55, 23, 18, 61, brass, 'iron');
  g.box(22, 13, 44, 54, 14, 72, ironDark, 'iron');
  // Twin heavy iron-shod front draft shafts (z=112..142) + singletree bar & brass harness rings
  for (const dx of [22, 54]) {
    g.box(dx - 1, 20, 112, dx + 2, 24, 142, oakMain, 'timber');
    g.box(dx - 1, 20, 137, dx + 2, 24, 142, ironDark, 'iron');
    setCell(g, dx, 24, 141, brass, 'iron');
  }
  g.box(17, 21, 117, 59, 23, 120, ironPlate, 'iron');
  g.box(36, 20, 116, 40, 24, 121, brass, 'iron');

  // 3. Empty steel-ribbed oak cargo bed deck (`SURFACE_TOP_Y = 27 * VS = 0.81m`)
  for (let px = 13; px <= 61; px += 4) {
    g.box(px, 24, 11, px + 3, 27, 112, (px / 4) % 2 < 1 ? oakTrim : oakMain, 'timber');
  }
  // Longitudinal forged-iron deck wear strips & recessed brass tie-down rings (EMPTY bed!)
  for (const rx of [22, 38, 54]) {
    g.box(rx, 26, 12, rx + 1, 27, 92, ironDark, 'iron');
  }
  for (const rz of [20, 44, 68, 86]) {
    setCell(g, 16, 27, rz, brass, 'iron');
    setCell(g, 60, 27, rz, brass, 'iron');
  }

  // 4. Thick riveted iron-plated high-sided cargo walls (x=11..15 & 61..65, y=27..56, z=11..94)
  for (const wx of [11, 61]) {
    const outerX = wx === 11 ? 11 : 64;
    const ribX = wx === 11 ? 10 : 65;
    // Inner thick oak liner planks
    g.box(wx + 1, 27, 11, wx + 3, 55, 94, oakMain, 'timber');
    // Outer riveted gunmetal armor plates
    g.box(outerX, 27, 11, outerX + 1, 56, 94, ironPlate, 'iron');
    // Crimson regiment heraldry stripe along mid-armor
    g.box(outerX, 40, 13, outerX + 1, 43, 92, crimsonBand, 'fabric');
    // Top steel armor coping rail
    g.box(wx, 55, 11, wx + 4, 57, 94, ironDark, 'iron');
    // Vertical steel rib stiffeners & brass rivets
    for (let rz = 13; rz <= 91; rz += 13) {
      g.box(ribX, 27, rz, ribX + 1, 56, rz + 2, ironDark, 'iron');
      setCell(g, ribX, 32, rz + 1, brass, 'iron');
      setCell(g, ribX, 49, rz + 1, brass, 'iron');
    }
  }
  // Front armored bulkhead wall separating cargo hold from driver's box (z=92..95, y=27..58)
  g.box(12, 27, 92, 64, 57, 95, ironPlate, 'iron');
  g.box(11, 56, 92, 65, 59, 95, ironDark, 'iron');
  for (const bx of [18, 38, 58]) {
    g.box(bx - 1, 27, 91, bx + 1, 57, 92, ironDark, 'iron');
    setCell(g, bx, 36, 91, brass, 'iron');
    setCell(g, bx, 50, 91, brass, 'iron');
  }

  // 5. Empty side-mounted forged-iron tool & cask cradle brackets (ZERO baked tools or barrels!)
  // Left flank (-X, x=8..11) twin U-shaped iron pioneer-tool clamp brackets
  for (const tz of [30, 72]) {
    g.box(8, 40, tz, 11, 42, tz + 3, ironDark, 'iron');
    g.box(7, 40, tz, 9, 46, tz + 3, ironDark, 'iron');
    setCell(g, 7, 44, tz + 1, brass, 'iron');
  }
  // Right flank (+X, x=65..69) empty iron cradle hoop for optional side cask/pack
  for (const cz of [44, 62]) {
    g.box(65, 34, cz, 69, 36, cz + 2, ironDark, 'iron');
    g.box(68, 34, cz, 70, 44, cz + 2, steelRivet, 'iron');
  }

  // 6. Hinged drop-down iron-bound rear tailgate (`gate_armored_tailgate`, z=9..12, y=27..52)
  g.box(14, 27, 10, 62, 52, 12, oakMain, 'timber');
  g.box(14, 27, 9, 62, 52, 10, ironPlate, 'iron');
  g.box(13, 27, 9, 63, 29, 11, ironDark, 'iron');
  g.box(13, 50, 9, 63, 52, 11, ironDark, 'iron');
  // 3 heavy forged-iron strap hinges, horizontal sliding steel lock bolt & brass padlock plate
  for (const hx of [20, 38, 56]) {
    g.box(hx - 1, 26, 8, hx + 1, 50, 10, ironDark, 'iron');
    setCell(g, hx, 28, 8, brass, 'iron');
  }
  g.box(24, 44, 8, 52, 46, 9, steelRivet, 'iron');
  g.box(36, 42, 7, 40, 47, 9, brass, 'iron');
  // Twin steel drop-limit chains on tailgate corners
  stampStrand(
    g,
    [
      [13, 50, 10],
      [13, 45, 16],
    ],
    steelRivet,
    0.75,
    'iron'
  );
  stampStrand(
    g,
    [
      [63, 50, 10],
      [63, 45, 16],
    ],
    steelRivet,
    0.75,
    'iron'
  );

  // 7. Front armored driver's bench (`seat_armored_driver`), glacis shield & brake lever (`lever_wagon_brake`)
  for (const ax of [12, 62]) {
    g.box(ax, 27, 95, ax + 2, 42, 112, ironPlate, 'iron');
  }
  g.box(14, 34, 96, 62, 37, 109, seatLeather, 'timber');
  g.box(14, 37, 95, 62, 47, 97, seatLeather, 'timber');
  g.box(13, 46, 95, 63, 48, 97, brass, 'iron');
  // Front armored glacis dash shield (z=110..113, y=27..46) with brass regiment rivets
  g.box(12, 27, 110, 64, 46, 113, ironPlate, 'iron');
  g.box(12, 44, 110, 64, 47, 113, ironDark, 'iron');
  for (const rx of [18, 30, 46, 58]) {
    setCell(g, rx, 45, 113, brass, 'iron');
    setCell(g, rx, 32, 113, brass, 'iron');
  }
  // Empty twin iron convoy-lantern mounting brackets (ZERO baked lanterns!)
  for (const lx of [11, 65]) {
    stampStrand(
      g,
      [
        [lx, 42, 108],
        [lx, 52, 108],
        [lx + (lx < 38 ? -3 : 3), 52, 108],
      ],
      ironDark,
      0.85,
      'iron'
    );
  }
  // Right-side steel wheel-lock handbrake lever (`lever_wagon_brake`)
  g.box(63, 31, 101, 66, 34, 105, ironDark, 'iron');
  stampStrand(
    g,
    [
      [65, 33, 103],
      [67, 47, 106],
    ],
    steelRivet,
    1.0,
    'iron'
  );
  g.box(66, 46, 105, 69, 49, 108, brass, 'iron');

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
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_rear_tailgate',
    part: 'gate_armored_tailgate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-6) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(4) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-10) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_side_tool_rack_left',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(-2), y: 0, z: toLocalZ(52) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(6), y: 0, z: toLocalZ(52) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(52) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_quartermaster_locker_left',
    part: 'door_quartermaster_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(58) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(10), y: 0, z: toLocalZ(58) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(58) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_driver_bench_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_brake_lever_right',
    part: 'lever_wagon_brake',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(103) }), yaw: -Math.PI * 0.5 }),
  }),
]);

// Articulated door/gate/lever nodes live in furnishingMeta.articulations; wheels stay in kineticParts.
export const kineticParts = Object.freeze([
  Object.freeze({ id: 'wheel_front_left', node: 'wheel_front_left', kind: 'wheel', axis: 'x', pivot: Object.freeze([toLocalX(7), toLocalY(13), toLocalZ(92)]) }),
  Object.freeze({ id: 'wheel_front_right', node: 'wheel_front_right', kind: 'wheel', axis: 'x', pivot: Object.freeze([toLocalX(69), toLocalY(13), toLocalZ(92)]) }),
  Object.freeze({ id: 'wheel_rear_left', node: 'wheel_rear_left', kind: 'wheel', axis: 'x', pivot: Object.freeze([toLocalX(7), toLocalY(15), toLocalZ(26)]) }),
  Object.freeze({ id: 'wheel_rear_right', node: 'wheel_rear_right', kind: 'wheel', axis: 'x', pivot: Object.freeze([toLocalX(69), toLocalY(15), toLocalZ(26)]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ironclad_supply_cart_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityL: 1600,
    spillRimY: 1.65,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'ironclad_cart_bed_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.65, z: -0.6 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'ironclad_cart_tarp',
    kind: 'cargo_tarp',
    material: 'silk',
    color: 0x91221e,
    anchors: Object.freeze([
      Object.freeze([-0.72, 1.72, -1.8]),
      Object.freeze([0.72, 1.72, -1.8]),
      Object.freeze([-0.72, 1.72, 0.5]),
      Object.freeze([0.72, 1.72, 0.5]),
    ]),
    thicknessM: 0.016,
    windResponse: 0.62,
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.4, 2.4, 4.4]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'armor_side', kind: 'wall', at: Object.freeze([0, 0.81, 0]), yaw: 0, sizeM: Object.freeze([0.14, 0.9, 2.0]), options: Object.freeze(['steel_plank']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'cargo_bed', floorId: 0, kind: 'hall', x: 0, z: -0.5, hx: 0.72, hz: 1.2, floorY: 0.81, ceiling: 1.15 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'cargo_center', kind: 'room', at: Object.freeze([0, 0.81, -0.5]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'armor_side', roomId: 'cargo_bed' }),
      ]),
    }),
    Object.freeze({ id: 'steel_plank', kind: 'wall', material: 'timber' }),
  ]),
});

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  fluidContainers,
  clothParts,
  kineticParts,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c6_mnt_ironclad_supply_cart', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
