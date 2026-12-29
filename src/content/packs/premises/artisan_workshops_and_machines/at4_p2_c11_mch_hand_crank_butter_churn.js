/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_p2_c11_mch_hand_crank_butter_churn.js
 * Phase 2 (S2_PHASE2) Wave P2A04 Seat neon04 Standalone Atomic Furnishing Module:
 * `c11_mch_hand_crank_butter_churn` - 手摇齿轮黄油搅拌机 (Bevel-Crank Brass-Hooped Butter Churn).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: dairy-workshop thickened oak A-frame machine stand with
 *     cast-iron foot shoes resting flush on Y = 0, upright double-brass-hooped oak churn barrel
 *     genuinely hollowed with `g.clear(...)` and fitted with internal structural dasher shaft,
 *     top cast-iron bevel-gearbox yoke with meshing crown/pinion gears and outboard wooden hand
 *     crank, lower front brass buttermilk drain spigot, and empty front catch-tray deck
 *     (`surfaceTopY = 0.36m`).
 *  2. Strictly zero baked pickupable goods or utensils (no baked butter blocks, cream crocks,
 *     loose wooden paddles, milk pails, or dairy cloths); all cream churning, whey draining,
 *     catch-vessel staging, and crank actuation bind dynamically via `atomicSpec` (`station`,
 *     `input`, `output`, `surface`, `control`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), no `storageProfile` (no `storage` port),
 *     single-mesh discipline (zero `articulations`, zero `socket.part`, zero `port.node`,
 *     `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_hand_crank_butter_churn';

const VS = 0.015; // 15mm oak stave joinery, brass barrel hoops & bevel-gear tooth detail
const DIM_X = 90; // 1.350m width including outboard wooden crank handle
const DIM_Y = 90; // 1.350m height to top of bevel gear bridge
const DIM_Z = 56; // 0.840m depth including front catch-tray deck

const TRAY_TOP_GY = 24;
const SURFACE_TOP_Y = +(TRAY_TOP_GY * VS).toFixed(4); // 0.36m empty buttermilk catch-tray deck

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    partKey: 'bevel_gear_hand_crank',
    motionKind: 'revolve_x',
    note: 'Outboard cast-iron crank arm and turned beechwood grip driving bevel pinion; static host mesh in Phase 2.',
  }),
  Object.freeze({
    partKey: 'internal_dasher_spindle',
    motionKind: 'revolve_y',
    note: 'Vertical iron spindle with perforated oak churn vanes coupled to top crown bevel gear.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '手摇齿轮黄油搅拌机',
  nameEn: 'Bevel-Crank Brass-Hooped Butter Churn',
  lore: '加厚橡木人字机架配铸铁脚座紧贴地面，双黄铜箍橡木空腔搅桶居中而立，顶架外置铸铁伞齿轮箱与木柄手摇曲柄，下侧装黄铜排乳清龙头及空置接盘台面。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.32,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'premises',
    'workshop',
    'dairy',
    'butter_churn',
    'culinary_craft',
    'atomic_host',
    'p2a04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_churn_front',
      role: 'butter_churn_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(38), y: 0, z: toLocalZ(68) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(38), y: 0, z: toLocalZ(56) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(38), y: 0, z: toLocalZ(72) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_crank_east',
      role: 'butter_churn_crank',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(100), y: 0, z: toLocalZ(26) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(26) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(104), y: 0, z: toLocalZ(26) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(38),
      z: toLocalZ(45),
      hx: +(14 * VS).toFixed(4),
      hz: +(6 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_butter_churn',
      kind: 'station',
      domain: 'dairy',
      socket: 'sock_churn_front',
      at: Object.freeze([toLocalX(38), toLocalY(68), toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'input_cream_vat',
      kind: 'input',
      socket: 'sock_churn_front',
      at: Object.freeze([toLocalX(38), toLocalY(68), toLocalZ(26)]),
      accepts: Object.freeze([
        'fresh_cream',
        'whole_milk',
        'sea_salt',
        'cultured_starter',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'output_butter_spigot',
      kind: 'output',
      socket: 'sock_churn_front',
      at: Object.freeze([toLocalX(38), toLocalY(32), toLocalZ(45)]),
      accepts: Object.freeze([
        'fresh_butter',
        'cultured_butter',
        'buttermilk_jug',
        'whey_bucket',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'surface_catch_tray',
      kind: 'surface',
      socket: 'sock_churn_front',
      at: Object.freeze([toLocalX(38), SURFACE_TOP_Y, toLocalZ(45)]),
      accepts: Object.freeze([
        'milk_pail',
        'buttermilk_jug',
        'butter_mold',
        'wooden_paddle',
        'ceramic_crock', 'bowl', 'pitcher', 'bottle', 'cup']),
      clearanceM: Object.freeze([0.42, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'control_hand_crank',
      kind: 'control',
      socket: 'sock_crank_east',
      at: Object.freeze([toLocalX(79), toLocalY(64), toLocalZ(26)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    oakMain: paint('timber', 0x99693b),
    oakLight: paint('timber', 0xb37f4c),
    oakDark: paint('timber', 0x674322),
    oakInner: paint('timber', 0xc29868),
    beechGrip: paint('timber', 0xc8a472),
    ironDark: paint('metal', 0x252a33),
    ironMid: paint('metal', 0x454e5d),
    ironRivet: paint('metal', 0x6c7788),
    brassGold: paint('metal', 0xd8a842),
    brassDeep: paint('metal', 0x966d22),
    brassBright: paint('metal', 0xecc464),
  };

  // 1. Thickened oak A-frame machine stand with bolted cast-iron foot shoes flush on Y = 0
  for (const fx0 of [15, 57]) {
    // Front & rear cast-iron floor shoes flush on Y = 0..3
    for (const fz0 of [7, 40]) {
      g.box(fx0 - 1, 0, fz0, fx0 + 6, 2, fz0 + 7, pal.ironDark, 'iron');
      g.box(fx0, 2, fz0 + 1, fx0 + 5, 4, fz0 + 6, pal.ironMid, 'forged_metal');
      g.set(fx0, 2, fz0 + 1, pal.ironRivet, 'iron');
      g.set(fx0 + 4, 2, fz0 + 5, pal.ironRivet, 'iron');
    }
    // Lower side ground tie-rail
    g.box(fx0 + 1, 10, 12, fx0 + 4, 14, 42, pal.oakDark, 'timber');

    // Splayed oak A-frame legs converging from gz = 10 & 43 at gy = 3 to gz = 26 at gy = 73
    for (let gy = 3; gy <= 73; gy += 1) {
      const t = (gy - 3) / 70;
      const zRear = Math.round(10 + t * 14);
      const zFront = Math.round(43 - t * 14);
      g.box(fx0, gy, zRear - 1, fx0 + 5, gy + 1, zRear + 3, pal.oakDark, 'timber');
      g.box(fx0 + 1, gy, zRear, fx0 + 4, gy + 1, zRear + 2, pal.oakMain, 'timber');
      g.box(fx0, gy, zFront - 2, fx0 + 5, gy + 1, zFront + 2, pal.oakDark, 'timber');
      g.box(fx0 + 1, gy, zFront - 1, fx0 + 4, gy + 1, zFront + 1, pal.oakMain, 'timber');
    }

    // Mid oak cross-brace & top A-frame iron cap bracket
    g.box(fx0, 44, 17, fx0 + 5, 48, 36, pal.oakDark, 'timber');
    g.box(fx0 - 1, 71, 21, fx0 + 6, 75, 32, pal.ironDark, 'iron');
    g.box(fx0, 72, 22, fx0 + 5, 74, 31, pal.ironMid, 'forged_metal');
  }

  // Horizontal cradle cross-beams & main churn platform (gy = 21..24)
  g.box(16, 19, 13, 62, 22, 40, pal.oakDark, 'timber');
  g.box(18, 22, 13, 60, 24, 40, pal.oakMain, 'timber');
  // Front cantilevered empty buttermilk catch-tray deck (top at gy = 24 => 0.360m)
  g.box(23, 21, 38, 53, 24, 52, pal.oakMain, 'timber');
  g.box(24, 23, 39, 52, 24, 51, pal.oakLight, 'timber');
  // Subtle perimeter drip curb around catch-tray edges
  g.box(23, 24, 38, 25, 25, 52, pal.oakDark, 'timber');
  g.box(51, 24, 38, 53, 25, 52, pal.oakDark, 'timber');
  g.box(23, 24, 50, 53, 25, 52, pal.oakDark, 'timber');
  // Diagonal oak support corbels beneath front catch-tray
  for (const cx0 of [25, 49]) {
    for (let k = 0; k <= 8; k += 1) {
      g.box(cx0, 13 + k, 39 + k, cx0 + 2, 15 + k, 41 + k, pal.oakDark, 'timber');
    }
  }

  // 2. Upright double-brass-hooped oak churn barrel with genuinely hollowed interior
  const bcx = 38;
  const bcz = 26;
  for (let gy = 24; gy <= 68; gy += 1) {
    const u = (gy - 46) / 22;
    const outerR = 14.8 - 1.5 * u * u;
    const innerR = outerR - 2.6;
    const isMainHoop = (gy >= 32 && gy <= 35) || (gy >= 56 && gy <= 59);
    const isRimHoop = (gy >= 25 && gy <= 27) || (gy >= 65 && gy <= 67);
    const maxR = isMainHoop || isRimHoop ? outerR + 0.65 : outerR;

    for (let gx = 22; gx <= 54; gx += 1) {
      for (let gz = 10; gz <= 42; gz += 1) {
        const dx = gx - bcx;
        const dz = gz - bcz;
        const d = Math.hypot(dx, dz);
        if (d > maxR) continue;

        // Solid bottom oak floor at gy = 24..27; hollowed cavity from gy = 28..68
        if (gy >= 28 && d < innerR) {
          g.clear(gx, gy, gz);
          continue;
        }
        if (gy <= 27 && d < innerR) {
          g.set(gx, gy, gz, pal.oakInner, 'timber');
          continue;
        }

        if (isMainHoop || isRimHoop) {
          const angIdx = Math.round((Math.atan2(dz, dx) + Math.PI) * 6);
          const isRivet = (gy === 33 || gy === 57) && angIdx % 4 === 0;
          g.set(gx, gy, gz, isRivet ? pal.brassBright : (isMainHoop ? pal.brassGold : pal.brassDeep), 'brass');
        } else {
          const stave = Math.floor((Math.atan2(dz, dx) + Math.PI) * 5.2);
          const isStaveSeam = Math.abs(((Math.atan2(dz, dx) + Math.PI) * 5.2) - stave) < 0.14;
          const col = isStaveSeam
            ? pal.oakDark
            : (stave % 2 === 0 ? pal.oakMain : pal.oakLight);
          g.set(gx, gy, gz, col, 'timber');
        }
      }
    }
  }
  // Lateral cast-iron barrel clamp ears bolting barrel waist to A-frame uprights
  g.box(19, 44, 24, 24, 48, 29, pal.ironDark, 'iron');
  g.box(52, 44, 24, 58, 48, 29, pal.ironDark, 'iron');

  // Internal structural vertical iron dasher spindle & perforated oak churn vanes (inside hollow vat)
  g.box(bcx - 1, 30, bcz - 1, bcx + 2, 79, bcz + 2, pal.ironMid, 'forged_metal');
  for (const vy of [37, 49]) {
    g.box(bcx - 8, vy, bcz - 1, bcx + 9, vy + 3, bcz + 2, pal.oakInner, 'timber');
    g.box(bcx - 1, vy, bcz - 8, bcx + 2, vy + 3, bcz + 9, pal.oakInner, 'timber');
    // Drain perforations through churn paddles
    g.clear(bcx - 5, vy + 1, bcz);
    g.clear(bcx + 5, vy + 1, bcz);
    g.clear(bcx, vy + 1, bcz - 5);
    g.clear(bcx, vy + 1, bcz + 5);
  }

  // 3. Top cast-iron bevel-gearbox bridge, exposed meshing bevel gears & outboard hand crank
  // Arched cast-iron top bridge tying West and East A-frame heads
  g.box(16, 73, 23, 62, 77, 30, pal.ironDark, 'iron');
  g.box(18, 74, 24, 60, 76, 29, pal.ironMid, 'forged_metal');

  // Central bevel gearbox pedestal & upper bearing arch
  g.box(33, 75, 22, 44, 79, 31, pal.ironDark, 'iron');
  g.box(34, 83, 23, 43, 87, 30, pal.ironDark, 'iron');
  g.box(33, 78, 24, 36, 86, 29, pal.ironMid, 'forged_metal');

  // Horizontal brass crown bevel gear on vertical dasher spindle (gy = 79..82, r = 5.6)
  for (let gx = bcx - 6; gx <= bcx + 6; gx += 1) {
    for (let gz = bcz - 6; gz <= bcz + 6; gz += 1) {
      const d = Math.hypot(gx - bcx, gz - bcz);
      if (d <= 5.8) {
        const isTooth = d >= 4.2 && ((gx + gz) & 1) === 0;
        g.set(gx, 79, gz, pal.brassDeep, 'brass');
        g.set(gx, 80, gz, isTooth ? pal.brassBright : pal.brassGold, 'brass');
        if (isTooth) g.set(gx, 81, gz, pal.brassBright, 'brass');
      }
    }
  }
  // Top spindle brass finial nut
  g.box(bcx - 1, 86, bcz - 1, bcx + 2, 89, bcz + 2, pal.brassGold, 'brass');

  // Meshing vertical cast-iron/brass pinion bevel gear on horizontal crank shaft (gx = 45..47)
  const crankCy = 77;
  for (let gy = crankCy - 5; gy <= crankCy + 5; gy += 1) {
    for (let gz = bcz - 5; gz <= bcz + 5; gz += 1) {
      const d = Math.hypot(gy - crankCy, gz - bcz);
      if (d <= 5.2) {
        const isTooth = d >= 3.6 && ((gy + gz) & 1) === 0;
        g.set(45, gy, gz, isTooth ? pal.brassBright : pal.brassGold, 'brass');
        g.set(46, gy, gz, pal.ironMid, 'forged_metal');
        g.set(47, gy, gz, pal.ironDark, 'iron');
      }
    }
  }

  // Horizontal crank shaft extending East through outboard pillow-block bearing
  g.box(45, crankCy - 1, bcz - 1, 74, crankCy + 2, bcz + 2, pal.ironMid, 'forged_metal');
  // Outboard cast-iron pillow-block bearing on East A-frame head
  g.box(57, 73, 22, 63, 81, 31, pal.ironDark, 'iron');
  g.box(58, 75, 24, 62, 80, 29, pal.brassDeep, 'brass');
  g.set(60, 81, 26, pal.brassGold, 'brass');

  // Cast-iron crank arm descending from (72, 77, 26) to (72, 63, 26)
  g.box(71, 62, bcz - 1, 75, 79, bcz + 2, pal.ironDark, 'iron');
  g.box(72, 63, bcz, 74, 78, bcz + 1, pal.ironMid, 'forged_metal');
  // Turned beechwood hand-crank grip extending East (gx = 75..85) with brass end cap
  g.box(75, 62, bcz - 1, 84, 66, bcz + 2, pal.beechGrip, 'timber');
  g.box(75, 63, bcz - 2, 84, 65, bcz + 3, pal.oakLight, 'timber');
  g.box(84, 63, bcz - 1, 86, 65, bcz + 2, pal.brassGold, 'brass');

  // 4. Lower front brass buttermilk drain spigot aimed over empty catch-tray deck
  // Riveted brass mounting flange on front lower barrel stave
  g.box(bcx - 3, 29, 39, bcx + 4, 35, 41, pal.brassDeep, 'brass');
  g.box(bcx - 2, 30, 40, bcx + 3, 34, 41, pal.brassGold, 'brass');
  // Horizontal tubular brass spout & downward nozzle tip
  g.box(bcx - 1, 31, 41, bcx + 2, 33, 47, pal.brassGold, 'brass');
  g.box(bcx - 1, 28, 45, bcx + 2, 32, 47, pal.brassBright, 'brass');
  // Brass T-bar stopcock valve key atop spigot
  g.box(bcx, 33, 43, bcx + 1, 36, 44, pal.brassDeep, 'brass');
  g.box(bcx - 2, 35, 43, bcx + 3, 37, 44, pal.brassBright, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
