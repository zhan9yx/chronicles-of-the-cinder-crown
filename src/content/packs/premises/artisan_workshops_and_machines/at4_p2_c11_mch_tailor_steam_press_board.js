/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_p2_c11_mch_tailor_steam_press_board.js
 * Phase 2 (S2_PHASE2) Wave P2A05 Seat neon01 Standalone Atomic Furnishing Module:
 * `c11_mch_tailor_steam_press_board` - 裁缝蒸汽熨烫机台 (Tailor Copper-Boiler Steam Pressing Board).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: artisan-workshop cast-iron cross-braced trestle frame and
 *     foot-operated steam relief treadle resting flush on Y = 0, wide long empty quilted-linen
 *     padded pressing deck (`surfaceTopY = 0.8415m`) with tapered sleeve buck end, side-mounted
 *     compact riveted copper-and-brass steam boiler shell with firebox door, pressure gauge dial,
 *     and steam relief valve, right-side empty perforated forged-iron flatiron rest cradle, and
 *     lower slatted empty fabric-storage shelf.
 *  2. Strictly zero baked pickupable goods or tools (no baked garments, velvet coats, fabric
 *     bolts, shears, sewing boxes, water jugs, flatirons, or charcoal); all steam pressing,
 *     garment finishing, fueling, shelf storage, and valve actuation bind dynamically via
 *     `atomicSpec` (`station`, `surface`, `input`, `output`, `fuel`, `storage`, `control`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'press_table_shelf'` with
 *     `slots === 10`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_tailor_steam_press_board';

const VS = 0.0165; // 16.5mm copper boiler rivets, pressure dial & linen quilting detail
const DIM_X = 112; // 1.848m total width (boiler + pressing deck + iron rest cradle)
const DIM_Y = 78; // 1.287m max height (top of brass relief valve stack)
const DIM_Z = 54; // 0.891m total depth

const DECK_TOP_GY = 51;
const SURFACE_TOP_Y = +(DECK_TOP_GY * VS).toFixed(4); // 0.8415m empty quilted-linen pressing deck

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
    partKey: 'steam_relief_treadle',
    motionKind: 'hinge_x',
    note: 'Foot-operated cast-iron steam relief treadle linked by brass rod to boiler manifold; static host mesh in Phase 2.',
  }),
  Object.freeze({
    partKey: 'boiler_firebox_hatch',
    motionKind: 'hinge_y',
    note: 'Front arched cast-iron firebox door with brass latch; archived for future articulated rig.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '裁缝蒸汽熨烫机台',
  nameEn: 'Tailor Copper-Boiler Steam Pressing Board',
  lore: '锻铁交叉桌架配脚踏泄压杆稳贴地面，铺设厚麻布绗缝烫垫的宽长空置熨烫案面侧接紫铜黄铜箍蒸汽小锅炉与压力表盘，右侧悬空置铸铁熨斗搁架，下设空置布料置物格。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.2375,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'premises',
    'workshop',
    'tailoring',
    'steam_press',
    'textile',
    'atomic_host',
    'p2a05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'press_table_shelf',
    slots: 10,
    capacityKg: 45,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_press_front',
      role: 'tailor_steam_press_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(64), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(64), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(64), y: 0, z: toLocalZ(70) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_boiler_west',
      role: 'steam_boiler_firebox',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(68) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(64),
      z: toLocalZ(27),
      hx: +(28 * VS).toFixed(4),
      hz: +(14 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(100),
      z: toLocalZ(19),
      hx: +(5 * VS).toFixed(4),
      hz: +(5 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_tailor_steam_press',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(27)]),
    }),
    Object.freeze({
      id: 'surface_pressing_deck',
      kind: 'surface',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(27)]),
      accepts: Object.freeze([
        'garment',
        'tailored_cloth',
        'linen_sheet',
        'tailor_shears',
        'pressing_iron',
      ]),
      clearanceM: Object.freeze([0.92, 0.42, 0.48]),
    }),
    Object.freeze({
      id: 'surface_iron_rest',
      kind: 'surface',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(100), toLocalY(49), toLocalZ(19)]),
      accepts: Object.freeze([
        'pressing_iron',
        'tailor_shears',
        'chalk_block',
        'pincushion',
      ]),
      clearanceM: Object.freeze([0.22, 0.24, 0.22]),
    }),
    Object.freeze({
      id: 'input_garment_press',
      kind: 'input',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(50), SURFACE_TOP_Y, toLocalZ(27)]),
      accepts: Object.freeze([
        'wrinkled_garment',
        'tailored_cloth',
        'fabric_bolt',
        'linen_sheet',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'output_pressed_garment',
      kind: 'output',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(78), SURFACE_TOP_Y, toLocalZ(27)]),
      accepts: Object.freeze([
        'pressed_garment',
        'tailored_cloth',
        'finished_attire',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'fuel_boiler_firebox',
      kind: 'fuel',
      socket: 'sock_boiler_west',
      at: Object.freeze([toLocalX(19), toLocalY(9), toLocalZ(39)]),
      accepts: Object.freeze([
        'charcoal',
        'coal_briquette',
        'dry_kindling',
        'boiler_water_flask',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_lower_shelf',
      kind: 'storage',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(64), toLocalY(17), toLocalZ(27)]),
      accepts: Object.freeze([
        'fabric_bolt',
        'garment',
        'tailored_cloth',
        'sewing_kit',
        'linen_sheet',
      ]),
      slots: 10,
    }),
    Object.freeze({
      id: 'control_steam_treadle',
      kind: 'control',
      socket: 'sock_press_front',
      at: Object.freeze([toLocalX(63), toLocalY(5), toLocalZ(42)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    ironDark: paint('metal', 0x252a32),
    ironMid: paint('metal', 0x424a58),
    ironRivet: paint('metal', 0x677282),
    copperMain: paint('metal', 0xb8663b),
    copperLight: paint('metal', 0xd17f50),
    copperDark: paint('metal', 0x874524),
    brassGold: paint('metal', 0xd8a944),
    brassDeep: paint('metal', 0x997024),
    valveRed: paint('glaze', 0x9e3228),
    dialFace: paint('plaster', 0xe8e0cc),
    beechMain: paint('timber', 0x9c7244),
    beechDark: paint('timber', 0x6b4a29),
    beechLight: paint('timber', 0xb88b59),
    linenMain: paint('silk', 0xd7cbb2),
    linenLight: paint('silk', 0xe3d8c2),
    linenSeam: paint('silk', 0xbdb095),
    brickMain: paint('ashlar', 0x8d4a3a),
    brickDark: paint('ashlar', 0x663428),
  };

  // 1. Cast-iron cross-braced trestle frame grounded flush on Y = 0
  for (const fx0 of [35, 89]) {
    // Splayed cast-iron floor skid footpad flush on Y = 0..2
    g.box(fx0 - 1, 0, 10, fx0 + 5, 2, 44, pal.ironDark, 'iron');
    g.box(fx0, 2, 12, fx0 + 4, 4, 42, pal.ironMid, 'forged_metal');
    // Floor bolt bosses
    for (const bz of [12, 41]) {
      g.box(fx0, 2, bz, fx0 + 4, 3, bz + 2, pal.ironRivet, 'iron');
    }

    // Diagonal X-brace cast-iron legs (gy = 3..45)
    for (let gy = 3; gy <= 45; gy += 1) {
      const t = (gy - 3) / 42;
      const zA = Math.round(13 + t * 28);
      const zB = Math.round(41 - t * 28);
      g.box(fx0, gy, zA - 1, fx0 + 4, gy + 1, zA + 2, pal.ironDark, 'iron');
      g.box(fx0 + 1, gy, zA, fx0 + 3, gy + 1, zA + 1, pal.ironMid, 'forged_metal');
      g.box(fx0, gy, zB - 1, fx0 + 4, gy + 1, zB + 2, pal.ironDark, 'iron');
      g.box(fx0 + 1, gy, zB, fx0 + 3, gy + 1, zB + 1, pal.ironMid, 'forged_metal');
    }

    // Center brass pivot medallion at X-intersection
    g.box(fx0 - 1, 22, 25, fx0 + 5, 26, 29, pal.brassDeep, 'brass');
    g.box(fx0 - 1, 23, 26, fx0 + 5, 25, 28, pal.brassGold, 'brass');

    // Top cast-iron saddle beam supporting the pressing board
    g.box(fx0 - 1, 43, 12, fx0 + 5, 46, 42, pal.ironDark, 'iron');
    g.box(fx0, 44, 13, fx0 + 4, 45, 41, pal.ironMid, 'forged_metal');
  }

  // Longitudinal upper & lower cast-iron tie-rods
  for (const tz of [14, 39]) {
    g.box(38, 43, tz, 90, 46, tz + 2, pal.ironDark, 'iron');
  }
  g.box(38, 13, 15, 90, 15, 17, pal.ironDark, 'iron');
  g.box(38, 13, 37, 90, 15, 39, pal.ironDark, 'iron');

  // 2. Foot-operated steam relief treadle & vertical brass linkage rod (grounded at Y = 0)
  for (const px0 of [41, 83]) {
    g.box(px0, 0, 38, px0 + 3, 5, 42, pal.ironDark, 'iron');
    g.box(px0 + 1, 3, 39, px0 + 2, 4, 41, pal.brassGold, 'brass');
  }
  // Horizontal treadle pivot shaft
  g.box(39, 3, 39, 86, 5, 41, pal.ironMid, 'forged_metal');
  // Cast-iron ribbed foot pedal plate angled slightly above floor
  g.box(55, 2, 39, 71, 4, 46, pal.ironDark, 'iron');
  for (let rx = 56; rx <= 70; rx += 2) {
    g.box(rx, 4, 40, rx + 1, 5, 45, pal.ironRivet, 'iron');
  }
  // Vertical brass steam-release pushrod linking treadle up to boiler manifold
  g.box(39, 4, 38, 41, 45, 40, pal.brassDeep, 'brass');
  g.box(39, 10, 38, 40, 44, 39, pal.brassGold, 'brass');

  // 3. Lower empty slatted hardwood fabric-storage shelf (gy = 14..16)
  g.box(38, 14, 15, 90, 16, 17, pal.beechDark, 'timber');
  g.box(38, 14, 37, 90, 16, 39, pal.beechDark, 'timber');
  for (let sz = 17; sz <= 36; sz += 3) {
    g.box(39, 15, sz, 89, 17, sz + 2, sz % 2 === 0 ? pal.beechMain : pal.beechLight, 'timber');
  }

  // 4. Wide long empty quilted-linen padded pressing board deck (gy = 45..50, top = 51 => 0.8415m)
  // Main beechwood structural pressing board
  g.box(33, 45, 11, 95, 48, 43, pal.beechDark, 'timber');
  g.box(34, 46, 12, 94, 48, 42, pal.beechMain, 'timber');
  // Tapered sleeve-pressing nose on the East end (gx = 95..103)
  for (let gx = 95; gx <= 103; gx += 1) {
    const inset = Math.floor(((gx - 94) / 9) * 5);
    g.box(gx, 45, 11 + inset, gx + 1, 48, 43 - inset, pal.beechDark, 'timber');
    g.box(gx, 48, 12 + inset, gx + 1, 51, 42 - inset, pal.linenMain, 'fabric');
  }

  // Thick quilted unbleached linen pressing pad on main deck (strictly empty top surface)
  for (let gx = 34; gx < 95; gx += 1) {
    for (let gz = 12; gz < 42; gz += 1) {
      const isEdge = gx === 34 || gx === 94 || gz === 12 || gz === 41;
      const isQuilt = !isEdge && ((gx + gz) % 8 === 0 || (gx - gz + 120) % 8 === 0);
      g.set(gx, 48, gz, pal.linenSeam, 'fabric');
      g.set(gx, 49, gz, isEdge ? pal.linenSeam : pal.linenMain, 'fabric');
      g.set(gx, 50, gz, isEdge ? pal.linenSeam : (isQuilt ? pal.linenSeam : pal.linenLight), 'fabric');
    }
  }
  // Copper upholstery tack studs along front & rear wooden aprons
  for (let gx = 36; gx <= 92; gx += 4) {
    g.set(gx, 47, 11, pal.copperLight, 'metal');
    g.set(gx, 47, 42, pal.copperLight, 'metal');
  }

  // 5. Right-side empty perforated forged-iron flatiron rest cradle (gx = 95..106, gz = 12..25)
  // Support cantilever brackets from board underside
  g.box(92, 43, 14, 105, 45, 16, pal.ironDark, 'iron');
  g.box(92, 43, 22, 105, 45, 24, pal.ironDark, 'iron');
  // Perforated iron rest plate (gy = 47..48, raised lip gy = 49..50)
  for (let gx = 95; gx <= 105; gx += 1) {
    for (let gz = 13; gz <= 24; gz += 1) {
      const isRim = gx === 95 || gx === 105 || gz === 13 || gz === 24;
      const isSlot = !isRim && (gx % 3 === 1) && gz >= 15 && gz <= 22;
      if (!isSlot) {
        g.set(gx, 47, gz, pal.ironDark, 'iron');
        g.set(gx, 48, gz, isRim ? pal.ironMid : pal.ironDark, 'forged_metal');
      }
      if (isRim) {
        g.set(gx, 49, gz, pal.ironMid, 'forged_metal');
        g.set(gx, 50, gz, pal.ironRivet, 'iron');
      }
    }
  }

  // 6. West-side compact copper-and-brass steam boiler shell grounded on Y = 0
  const bcx = 19;
  const bcz = 27;

  // Cast-iron boiler foot plinth flush on Y = 0..2
  g.box(8, 0, 16, 30, 3, 38, pal.ironDark, 'iron');
  g.box(9, 2, 17, 29, 3, 37, pal.ironMid, 'forged_metal');

  // Brick-lined compact firebox base (gy = 3..18)
  for (let gy = 3; gy <= 18; gy += 1) {
    for (let gx = 10; gx <= 28; gx += 1) {
      for (let gz = 18; gz <= 36; gz += 1) {
        const dx = gx - bcx;
        const dz = gz - bcz;
        if (dx * dx + dz * dz <= 9.4 * 9.4) {
          const isIronCollar = gy === 3 || gy === 18;
          const isBrickJoint = ((gx + gz + (gy % 2) * 2) % 4) === 0;
          g.set(
            gx,
            gy,
            gz,
            isIronCollar ? pal.ironDark : (isBrickJoint ? pal.brickDark : pal.brickMain),
            isIronCollar ? 'iron' : 'ashlar'
          );
        }
      }
    }
  }
  // Front arched cast-iron firebox fuel door & empty ash lip
  g.box(14, 3, 36, 25, 5, 39, pal.ironDark, 'iron');
  g.box(15, 5, 36, 24, 14, 38, pal.ironDark, 'iron');
  g.box(16, 6, 37, 23, 13, 38, pal.ironMid, 'forged_metal');
  // Brass firebox latch handle
  g.box(22, 8, 38, 24, 11, 39, pal.brassGold, 'brass');

  // Vertical cylindrical copper steam drum (gy = 19..56) with 3 riveted brass hoops
  for (let gy = 19; gy <= 56; gy += 1) {
    const isHoop = gy === 24 || gy === 25 || gy === 38 || gy === 39 || gy === 52 || gy === 53;
    for (let gx = 9; gx <= 29; gx += 1) {
      for (let gz = 17; gz <= 37; gz += 1) {
        const dx = gx - bcx;
        const dz = gz - bcz;
        const d2 = dx * dx + dz * dz;
        const maxR = isHoop ? 9.8 : 9.2;
        if (d2 <= maxR * maxR) {
          if (isHoop) {
            const isRivet = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
            g.set(gx, gy, gz, isRivet ? pal.brassGold : pal.brassDeep, 'brass');
          } else {
            const seam = dx === 0 && dz > 0;
            g.set(
              gx,
              gy,
              gz,
              seam ? pal.copperDark : ((gx + gy) % 3 === 0 ? pal.copperLight : pal.copperMain),
              'metal'
            );
          }
        }
      }
    }
  }

  // Domed hammered copper boiler crown (gy = 57..63)
  for (let gy = 57; gy <= 63; gy += 1) {
    const t = (gy - 56) / 7;
    const r = Math.max(2.2, 9.2 * Math.sqrt(Math.max(0.05, 1 - t * t)));
    for (let gx = 10; gx <= 28; gx += 1) {
      for (let gz = 18; gz <= 36; gz += 1) {
        const dx = gx - bcx;
        const dz = gz - bcz;
        if (dx * dx + dz * dz <= r * r) {
          g.set(gx, gy, gz, gy >= 61 ? pal.brassGold : pal.copperLight, gy >= 61 ? 'brass' : 'metal');
        }
      }
    }
  }

  // Top brass relief valve stack, red handwheel & angled whistle vent (gy = 64..75)
  g.box(17, 63, 25, 22, 72, 30, pal.brassDeep, 'brass');
  g.box(18, 64, 26, 21, 74, 29, pal.brassGold, 'brass');
  // Red-enamel steam shutoff handwheel
  g.box(15, 72, 24, 24, 74, 31, pal.valveRed, 'glaze');
  g.clearBox(17, 72, 26, 22, 74, 29);
  g.box(18, 72, 26, 21, 75, 29, pal.brassGold, 'brass');
  // Side safety relief nozzle
  g.box(12, 66, 26, 17, 69, 29, pal.brassGold, 'brass');

  // Front-facing brass-bezel circular pressure gauge dial (cx = 19, gy = 65..72, gz = 32..36)
  g.box(18, 56, 32, 21, 65, 34, pal.brassDeep, 'brass');
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 11) {
        const gx = bcx + dx;
        const gy = 68 + dy;
        g.set(gx, gy, 33, pal.brassDeep, 'brass');
        g.set(gx, gy, 34, d2 >= 7 ? pal.brassGold : pal.dialFace, d2 >= 7 ? 'brass' : 'plaster');
        if (d2 < 7) {
          g.set(gx, gy, 35, pal.dialFace, 'plaster');
        }
      }
    }
  }
  // Crimson gauge needle pointing to operating pressure band
  g.set(bcx, 68, 35, pal.ironDark, 'iron');
  g.set(bcx + 1, 69, 35, pal.valveRed, 'glaze');
  g.set(bcx + 2, 70, 35, pal.valveRed, 'glaze');

  // Braided copper steam delivery pipe from boiler to under-table valve manifold
  g.box(27, 50, 22, 33, 53, 25, pal.copperLight, 'metal');
  g.box(30, 42, 22, 33, 52, 25, pal.copperMain, 'metal');
  g.box(31, 42, 22, 42, 45, 25, pal.brassDeep, 'brass');
  g.box(38, 41, 21, 41, 46, 26, pal.brassGold, 'brass');
  // Side boiler tie-brace connecting boiler frame to cast-iron table frame
  g.box(27, 13, 25, 36, 16, 29, pal.ironDark, 'iron');
  g.box(27, 43, 25, 36, 46, 29, pal.ironDark, 'iron');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.28,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
