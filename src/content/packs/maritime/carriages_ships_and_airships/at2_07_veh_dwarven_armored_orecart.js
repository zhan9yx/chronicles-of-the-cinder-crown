/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_dwarven_armored_orecart.js
 * AT2-07 Seat 3 Standalone Atomic Vehicle Host Module:
 * `c11_veh_dwarven_armored_orecart` - 矮人装甲铁矿车 (Copperanvil Armored Ore Wagon).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: four heavy flanged cast-iron mine-cart wheels flush on Y = 0,
 *     riveted dark-oak and forged-iron chassis with front/rear ramming buffer beams and
 *     coupling hooks, hollow slanted-trapezoid riveted steel ore hopper (empty ribbed bed at
 *     surfaceTopY = 0.528m) with angle-iron bracing and hinged rear dump tailgate, right-side
 *     ratcheted handbrake push-lever, under-chassis locked tool chest, and bronze geometric
 *     clan-crest side plaques.
 *  2. Zero baked pickupable goods (no baked ore mounds, raw gemstones, pickaxes, hanging
 *     lanterns, or powder kegs); all ore loads, tools, and brake/dump operations attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 16`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_dwarven_armored_orecart';

const VS = 0.024;
const DIM_X = 60;
const DIM_Y = 54;
const DIM_Z = 96;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_TIMBER = 'timber';

const SURFACE_TOP_Y = 0.528; // Empty ribbed steel ore hopper floor at y = 22 * 0.024m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'front_wheelset_spin',
    kind: 'flanged_cast_iron_wheelset',
    pivotMeters: [0, 0.192, -0.528],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'rear_wheelset_spin',
    kind: 'flanged_cast_iron_wheelset',
    pivotMeters: [0, 0.192, 0.504],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'handbrake_lever_pull',
    kind: 'ratcheted_handbrake_lever',
    pivotMeters: [0.576, 0.48, 0.36],
    axis: 'x',
    rangeDeg: [-30, 35],
  }),
  Object.freeze({
    id: 'hopper_dump_gate_tilt',
    kind: 'hinged_ore_dump_tailgate',
    pivotMeters: [0, 0.528, 0.744],
    axis: 'x',
    rangeDeg: [0, 75],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '矮人装甲铁矿车',
  nameEn: 'Copperanvil Armored Ore Wagon',
  lore: '重型锻铁铆钉装甲矿车，配四只带法兰缘的厚重铸铁矿车轮、斜梯形加固角钢空置矿石车斗、车头防撞铁缓冲梁与挂钩、侧面棘轮手刹制动推杆、倾斜卸料锁扣及车侧青铜几何纹章铭牌，静待装运矿石与原矿。',
  category: 'vehicle',
  domain: 'maritime_vehicles',
  functionalSlotType: 'cargo_vehicle',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 3,
  heightM: 1.2,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'c11',
    'vehicle',
    'land_carriage',
    'ore_wagon',
    'dwarven_forge',
    'atomic_host',
    'at2_07',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 480,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'hopper_dump_gate',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 75]),
      pivotLocal: Object.freeze([0, SURFACE_TOP_Y, 0.744]),
    }),
    Object.freeze({
      node: 'handbrake_lever',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-30, 35]),
      pivotLocal: Object.freeze([0.576, 0.48, 0.36]),
    }),
    Object.freeze({
      node: 'chassis_toolbox_lid',
      kind: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 95]),
      pivotLocal: Object.freeze([0.24, 0.432, 0]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_hopper_front',
      kind: 'cargo',
      part: 'hopper_dump_gate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: -0.34 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.12, y: 0, z: -0.34 }) }),
    }),
    Object.freeze({
      id: 'sock_hopper_rear',
      kind: 'cargo',
      part: 'hopper_dump_gate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: 0.34 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.12, y: 0, z: 0.34 }) }),
    }),
    Object.freeze({
      id: 'sock_hopper_storage',
      kind: 'storage',
      part: 'hopper_dump_gate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.84, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.54 }) }),
    }),
    Object.freeze({
      id: 'sock_chassis_toolbox',
      kind: 'storage',
      part: 'chassis_toolbox_lid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0, z: 0 }) }),
    }),
    Object.freeze({
      id: 'sock_handbrake',
      kind: 'control',
      part: 'handbrake_lever',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 0.36 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.576, y: 0.72, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.14, y: 0, z: 0.36 }) }),
    }),
    Object.freeze({
      id: 'sock_side_crest',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.552, y: 0.84, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.14, y: 0, z: 0 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hopper_cargo_front',
      kind: 'cargo',
      socket: 'sock_hopper_front',
      node: 'hopper_dump_gate',
      at: Object.freeze([0, SURFACE_TOP_Y, -0.34]),
      accepts: Object.freeze([
        'iron_ore',
        'coal_chunk',
        'raw_gemstone',
        'stone_rubble',
        'ore_crate',
        'powder_keg',
        'cargo_crate',
        'crate',
        'pickaxe',
        'burlap_sack',
        'grain_sack',
      ]),
      clearanceM: Object.freeze([0.84, 0.68, 0.68]),
    }),
    Object.freeze({
      id: 'hopper_cargo_rear',
      kind: 'cargo',
      socket: 'sock_hopper_rear',
      node: 'hopper_dump_gate',
      at: Object.freeze([0, SURFACE_TOP_Y, 0.34]),
      accepts: Object.freeze([
        'iron_ore',
        'coal_chunk',
        'raw_gemstone',
        'stone_rubble',
        'ore_crate',
        'mining_pickaxe',
        'cargo_crate',
        'crate',
        'pickaxe',
        'burlap_sack',
        'grain_sack',
      ]),
      clearanceM: Object.freeze([0.84, 0.68, 0.68]),
    }),
    Object.freeze({
      id: 'hopper_bulk_storage',
      kind: 'storage',
      socket: 'sock_hopper_storage',
      node: 'hopper_dump_gate',
      at: Object.freeze([0, 0.84, 0]),
      accepts: Object.freeze(['iron_ore', 'coal_chunk', 'raw_gemstone', 'copper_ore', 'stone_rubble']),
      slots: 12,
    }),
    Object.freeze({
      id: 'chassis_toolbox_storage',
      kind: 'storage',
      socket: 'sock_chassis_toolbox',
      node: 'chassis_toolbox_lid',
      at: Object.freeze([0, 0.36, 0]),
      accepts: Object.freeze([
        'mining_pickaxe',
        'oil_can',
        'coupling_pin',
        'iron_wedge',
        'storm_lantern',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'handbrake_control',
      kind: 'control',
      socket: 'sock_handbrake',
      node: 'handbrake_lever',
      at: Object.freeze([0.576, 0.72, 0.36]),
    }),
    Object.freeze({
      id: 'side_crest_plaque',
      kind: 'text',
      socket: 'sock_side_crest',
      at: Object.freeze([0.552, 0.84, 0]),
    }),
  ]),
});

function createPalette() {
  return {
    ironDeep: paint('metal', 0x2a313b),
    ironPlate: paint('metal', 0x424d5c),
    steelLight: paint('metal', 0x677485),
    bronzeBright: paint('metal', 0xd6963a),
    bronzeAged: paint('metal', 0x8f5f24),
    oakDeep: paint('timber', 0x3b281c),
    oakMain: paint('timber', 0x5c3f2b),
  };
}

function buildFlangedWheel(g, P, wx, wz, flangeInnerDir) {
  const cy = 8;
  // Cast-iron main wheel tread (radius 7) & inner rail flange (radius 8) flush on Y = 0
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const y = cy + dy;
      const z = wz + dz;
      if (y < 0) continue;
      // Inner rail flange disc (r <= 8.2)
      if (dist <= 8.2 && dist >= 5.2) {
        const fx = wx + flangeInnerDir * 2;
        g.box(fx, y, z, fx, y, z, P.steelLight, MAT_METAL);
      }
      // Heavy outer cast-iron wheel tread (r <= 7.2)
      if (dist <= 7.2 && dist >= 4.8) {
        g.box(wx - 1, y, z, wx + 1, y, z, P.ironDeep, MAT_METAL);
      }
      // Recessed spoke web & 4 heavy cast spokes
      if (dist < 4.8 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || dist <= 2.3)) {
        g.box(wx - 1, y, z, wx + 1, y, z, P.ironPlate, MAT_METAL);
      }
    }
  }
  // Bronze axle hub cap projecting outward
  g.box(wx - 2, cy - 1, wz - 1, wx + 2, cy + 1, wz + 1, P.bronzeBright, MAT_BRASS);
}

function buildOreCartVoxels(g, P) {
  // 1. Four heavy cast-iron flanged wheels flush on Y = 0 (z = 26, 69; left x = 10, right x = 49)
  for (const wz of [26, 69]) {
    buildFlangedWheel(g, P, 10, wz, 1);
    buildFlangedWheel(g, P, 49, wz, -1);
    // Heavy forged-iron axle bar & journal bearing blocks
    g.box(8, 7, wz - 1, 51, 9, wz + 1, P.ironDeep, MAT_METAL);
    for (const jx of [14, 45]) {
      g.box(jx - 2, 9, wz - 3, jx + 2, 14, wz + 3, P.ironPlate, MAT_METAL);
      g.box(jx - 1, 10, wz - 4, jx + 1, 13, wz + 4, P.bronzeAged, MAT_BRASS);
    }
  }

  // 2. Heavy riveted iron & dark-oak chassis undercarriage (y = 13..19, x = 13..46, z = 12..83)
  g.box(13, 14, 14, 17, 19, 81, P.oakDeep, MAT_TIMBER);
  g.box(42, 14, 14, 46, 19, 81, P.oakDeep, MAT_TIMBER);
  g.box(17, 15, 16, 42, 18, 79, P.ironDeep, MAT_METAL);
  // Cross-frame iron reinforcement beams
  for (const cz of [20, 36, 59, 75]) {
    g.box(12, 14, cz - 1, 47, 19, cz + 1, P.ironPlate, MAT_METAL);
  }

  // Under-chassis locked iron tool chest tucked between the two axles (z = 41..54, y = 11..16)
  g.box(20, 11, 41, 39, 16, 54, P.ironDeep, MAT_METAL);
  g.box(21, 12, 42, 38, 15, 53, P.oakMain, MAT_TIMBER);
  g.box(28, 12, 54, 31, 15, 55, P.bronzeBright, MAT_BRASS);

  // 3. Front & rear cast-iron ramming buffer beams + heavy coupling hooks (z = 4..13 & 82..91)
  for (const [bz0, bz1, hookZ0, hookZ1] of [
    [10, 13, 5, 9],
    [82, 85, 86, 90],
  ]) {
    g.box(11, 13, bz0, 48, 19, bz1, P.ironDeep, MAT_METAL);
    g.box(12, 14, bz0, 47, 18, bz1, P.ironPlate, MAT_METAL);
    // Twin outer buffer impact pads
    for (const px of [15, 44]) {
      g.box(px - 2, 14, bz0 - 1, px + 2, 18, bz1 + 1, P.steelLight, MAT_METAL);
    }
    // Central forged-iron coupling draw-hook & clevis ring
    g.box(28, 15, hookZ0, 31, 17, hookZ1, P.bronzeAged, MAT_BRASS);
    g.box(27, 15, hookZ0, 32, 17, hookZ0 + 1, P.steelLight, MAT_METAL);
  }

  // 4. Hollow slanted-trapezoid riveted armor ore hopper (y = 20..49, ZERO baked ore!)
  // Flat ribbed steel cargo bed at y = 20..21 (surfaceTopY = 22 * 0.024 = 0.528m)
  g.box(14, 20, 18, 45, 21, 77, P.ironDeep, MAT_METAL);
  for (let rx = 18; rx <= 41; rx += 5) {
    g.box(rx, 21, 20, rx + 1, 21, 75, P.steelLight, MAT_METAL);
  }

  // Slanted armored hopper walls widening outward with height (y = 22..48)
  for (let y = 22; y <= 48; y += 1) {
    const flare = Math.floor(((y - 22) / 26) * 5);
    const xL = 14 - flare;
    const xR = 45 + flare;
    const zF = 18 - Math.floor(flare * 0.8);
    const zB = 77 + Math.floor(flare * 0.8);
    const wallMat = y % 6 === 0 ? P.ironDeep : P.ironPlate;

    // Left & right armored side walls (thickness 2)
    g.box(xL, y, zF, xL + 1, y, zB, wallMat, MAT_METAL);
    g.box(xR - 1, y, zF, xR, y, zB, wallMat, MAT_METAL);
    // Front bulkhead & rear hinged dump tailgate wall (thickness 2)
    g.box(xL, y, zF, xR, y, zF + 1, wallMat, MAT_METAL);
    g.box(xL, y, zB - 1, xR, y, zB, wallMat, MAT_METAL);

    // Exterior vertical angle-iron reinforcement ribs along corners & mid-flanks
    for (const rz of [zF, 34, 61, zB]) {
      g.box(xL - 1, y, rz - 1, xL, y, rz + 1, P.ironDeep, MAT_METAL);
      g.box(xR, y, rz - 1, xR + 1, y, rz + 1, P.ironDeep, MAT_METAL);
    }
    // Rivet stud accents on ribs every 5 voxels
    if ((y - 22) % 5 === 0) {
      for (const rz of [34, 61]) {
        g.box(xL - 1, y, rz, xL - 1, y, rz, P.bronzeBright, MAT_BRASS);
        g.box(xR + 1, y, rz, xR + 1, y, rz, P.bronzeBright, MAT_BRASS);
      }
    }
  }

  // Heavy rolled top armor rim lip around open empty hopper mouth (y = 48..49)
  g.box(8, 48, 13, 51, 49, 16, P.steelLight, MAT_METAL);
  g.box(8, 48, 79, 51, 49, 82, P.steelLight, MAT_METAL);
  g.box(8, 48, 13, 11, 49, 82, P.steelLight, MAT_METAL);
  g.box(48, 48, 13, 51, 49, 82, P.steelLight, MAT_METAL);

  // Rear tailgate dump-lock bar & twin bronze locking pins (z = 81..84)
  g.box(16, 23, 81, 43, 25, 83, P.ironDeep, MAT_METAL);
  for (const lx of [19, 40]) {
    g.box(lx - 1, 22, 82, lx + 1, 28, 84, P.bronzeBright, MAT_BRASS);
  }

  // 5. Side bronze geometric dwarven crest plaques on left & right flanks (y = 30..40, z = 41..54)
  for (const [px, outerX] of [
    [10, 9],
    [49, 50],
  ]) {
    g.box(px, 31, 41, outerX, 39, 54, P.bronzeAged, MAT_BRASS);
    g.box(outerX, 33, 43, outerX, 37, 52, P.bronzeBright, MAT_BRASS);
    g.box(outerX, 34, 46, outerX, 36, 49, P.ironDeep, MAT_METAL);
  }

  // 6. Right-side ratcheted handbrake lever assembly (x = 49..55, z = 58..68)
  g.box(49, 16, 58, 51, 23, 68, P.ironDeep, MAT_METAL);
  g.box(51, 19, 62, 53, 22, 64, P.bronzeAged, MAT_BRASS);
  // Slanted handbrake push-lever rising from pivot (y = 20, z = 63) to handle (y = 35, z = 69)
  for (let s = 0; s <= 14; s += 1) {
    const ly = 20 + s;
    const lz = 63 + Math.floor(s * 0.4);
    g.box(52, ly, lz, 53, ly, lz + 1, P.steelLight, MAT_METAL);
  }
  g.box(51, 35, 68, 55, 36, 70, P.bronzeBright, MAT_BRASS);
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
  buildOreCartVoxels(g, P);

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
