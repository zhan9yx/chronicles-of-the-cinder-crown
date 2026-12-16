/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_03_shop_furn_blade_test_dummy.js
 * AT2-03 Seat 6 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_blade_test_dummy` - 试刃草靶木人桩 (Armory Oak Blade-Test Dummy).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: heavy cross-shaped bluestone ballast plinth and riveted dark-oak
 *     sleepers resting flush on Y = 0, octagonal forged-iron post socket with 4 diagonal iron
 *     tension braces, central turned ironwood trunk post wrapped in a tightly lashed golden-straw
 *     blade-test torso with hemp-rope bands, iron reinforcing hoops, and painted crimson-and-linen
 *     bullseye target rings, rotating horizontal oak parrying cross-arm (`parry_crossbar_arm`)
 *     with leather-wrapped impact sleeves and brass pivot collar, plus an empty East-side oak
 *     trial-tool tray and notched weapon-rest stand.
 *  2. Strictly zero baked pickupable goods (no baked trial swords, daggers, whetstones, water
 *     buckets, or detachable armor/helmets); all test blades, sharpening tools, and combat-testing
 *     actions bind dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_blade_test_dummy';

const VS = 0.016; // 16mm armory joinery grain
const DIM_X = 96; // 1.536m width
const DIM_Y = 120; // 1.92m height
const DIM_Z = 76; // 1.216m depth

const MAT_METAL = 'forged_metal';

const POST_CX = 40;
const POST_CZ = 38;
const SURFACE_TOP_Y = +(45 * VS).toFixed(4); // 0.72m East oak trial-tool tray top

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
    id: 'parry_crossbar_arm_spin',
    kind: 'rotating_parrying_crossbar',
    node: 'parry_crossbar_arm',
    pivotMeters: [toLocalX(POST_CX), toLocalY(77), toLocalZ(POST_CZ)],
    axis: 'y',
    spinRangeDeg: 360,
  }),
  Object.freeze({
    id: 'dummy_post_impact_recoil',
    kind: 'spring_damped_post_recoil',
    node: 'dummy_post_recoil',
    pivotMeters: [toLocalX(POST_CX), toLocalY(14), toLocalZ(POST_CZ)],
    axis: 'x',
    recoilDeg: 12,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '试刃草靶木人桩',
  nameEn: 'Armory Oak Blade-Test Dummy',
  lore: '重型青石配重十字橡木铆铁底座稳固承托整根铁木立柱，桩身紧扎麻绳试刃草靶并绘红白标靶环纹，顶部装有可旋转皮革护套招架横臂，侧旁设空置橡木试刃工具托台与双槽兵器架，静待兵刃试锋。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 1.856,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'armory',
    'workbench_anvil',
    'training_dummy',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  articulations: Object.freeze([
    Object.freeze({
      node: 'parry_crossbar_arm',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-180, 180]),
      pivot: Object.freeze([toLocalX(POST_CX), toLocalY(77), toLocalZ(POST_CZ)]),
    }),
    Object.freeze({
      node: 'dummy_post_recoil',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-12, 12]),
      pivot: Object.freeze([toLocalX(POST_CX), toLocalY(14), toLocalZ(POST_CZ)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_test_blade_front',
      actionId: 'test_weapon_balance',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX), y: 0.0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX), y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX), y: 0.0, z: 1.12 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_spin_parry_arm',
      actionId: 'spin_dummy_parry_arm',
      part: 'parry_crossbar_arm',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX - 14), y: 0.0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX - 14), y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(POST_CX - 14), y: 0.0, z: 1.08 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_east_tool_rest',
      actionId: 'access_blade_test_rest',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_blade_testing',
      kind: 'station',
      socket: 'sock_test_blade_front',
      at: Object.freeze([toLocalX(POST_CX), toLocalY(68), toLocalZ(POST_CZ + 14)]),
      domain: 'combat_training',
    }),
    Object.freeze({
      id: 'control_parry_crossbar',
      kind: 'control',
      socket: 'sock_spin_parry_arm',
      node: 'parry_crossbar_arm',
      at: Object.freeze([toLocalX(POST_CX), toLocalY(77), toLocalZ(POST_CZ)]),
    }),
    Object.freeze({
      id: 'display_weapon_rest_left',
      kind: 'display',
      socket: 'sock_east_tool_rest',
      at: Object.freeze([toLocalX(74), toLocalY(48), toLocalZ(30)]),
      clearanceM: Object.freeze([0.22, 1.15, 0.2]),
      accepts: Object.freeze(['sword', 'blade', 'polearm', 'training_weapon']),
    }),
    Object.freeze({
      id: 'display_weapon_rest_right',
      kind: 'display',
      socket: 'sock_east_tool_rest',
      at: Object.freeze([toLocalX(74), toLocalY(48), toLocalZ(46)]),
      clearanceM: Object.freeze([0.22, 1.15, 0.2]),
      accepts: Object.freeze(['sword', 'blade', 'polearm', 'training_weapon']),
    }),
    Object.freeze({
      id: 'surface_side_tool_tray',
      kind: 'surface',
      socket: 'sock_east_tool_rest',
      at: Object.freeze([toLocalX(74), SURFACE_TOP_Y, toLocalZ(38)]),
      clearanceM: Object.freeze([0.28, 0.34, 0.44]),
      accepts: Object.freeze(['whetstone', 'oil_flask', 'dagger', 'smithing_tool', 'small_prop']),
    }),
  ]),
});

function createPalette() {
  return {
    stoneBase: paint('ashlar', 0x4b4f57),
    stoneTrim: paint('ashlar', 0x6b707a),
    oakDark: paint('timber', 0x4a311e),
    oakMain: paint('timber', 0x734d30),
    oakLight: paint('timber', 0x9e6e48),
    leatherWrap: paint('timber', 0x613822),
    strawGold: paint('timber', 0xc9a962),
    strawWarm: paint('timber', 0xb39148),
    hempRope: paint('timber', 0x967c52),
    targetCream: paint('cloth', 0xd9cfb8),
    targetCrimson: paint('cloth', 0x9e342b),
    wroughtIron: paint('metal', 0x383d45),
    brassGold: paint('metal', 0xc99c42),
  };
}

function buildCrossBaseAndToolRest(g, P) {
  // 1. Heavy Weighted Bluestone & Riveted Oak Cross-Shaped Base resting flush on Y = 0 (y = 0..13)
  g.box(10, 0, POST_CZ - 7, 86, 5, POST_CZ + 7, P.stoneBase);
  g.box(POST_CX - 7, 0, 10, POST_CX + 7, 5, 66, P.stoneBase);
  // Chamfered stone plinth shoulder
  g.box(POST_CX - 18, 0, POST_CZ - 18, POST_CX + 18, 5, POST_CZ + 18, P.stoneTrim);

  // Heavy dark-oak cross sleepers bolted atop stone ballast (y = 6..11)
  g.box(13, 6, POST_CZ - 5, 84, 11, POST_CZ + 5, P.oakDark);
  g.box(POST_CX - 5, 6, 13, POST_CX + 5, 11, 63, P.oakDark);

  // Forged-iron sleeper tie-straps & brass bolt heads at cross-arm tips
  for (const sx of [16, 62]) {
    g.box(sx, 6, POST_CZ - 6, sx + 3, 12, POST_CZ + 6, P.wroughtIron, MAT_METAL);
    g.box(sx + 1, 12, POST_CZ - 3, sx + 2, 12, POST_CZ - 2, P.brassGold, MAT_METAL);
    g.box(sx + 1, 12, POST_CZ + 2, sx + 2, 12, POST_CZ + 3, P.brassGold, MAT_METAL);
  }
  for (const sz of [16, 58]) {
    g.box(POST_CX - 6, 6, sz, POST_CX + 6, 12, sz + 3, P.wroughtIron, MAT_METAL);
    g.box(POST_CX - 3, 12, sz + 1, POST_CX - 2, 12, sz + 2, P.brassGold, MAT_METAL);
    g.box(POST_CX + 2, 12, sz + 1, POST_CX + 3, 12, sz + 2, P.brassGold, MAT_METAL);
  }

  // Central heavy forged-iron post socket collar (y = 12..17) & 4 diagonal iron tension struts
  g.box(POST_CX - 8, 12, POST_CZ - 8, POST_CX + 8, 17, POST_CZ + 8, P.wroughtIron, MAT_METAL);
  g.box(POST_CX - 9, 12, POST_CZ - 9, POST_CX + 9, 13, POST_CZ + 9, P.brassGold, MAT_METAL);
  for (let i = 0; i < 12; i += 1) {
    const sy = 12 + Math.round((i / 11) * 18);
    const off = 16 - i;
    g.box(POST_CX - off, sy, POST_CZ - 1, POST_CX - off + 1, sy + 1, POST_CZ + 1, P.wroughtIron, MAT_METAL);
    g.box(POST_CX + off - 1, sy, POST_CZ - 1, POST_CX + off, sy + 1, POST_CZ + 1, P.wroughtIron, MAT_METAL);
    g.box(POST_CX - 1, sy, POST_CZ - off, POST_CX + 1, sy + 1, POST_CZ - off + 1, P.wroughtIron, MAT_METAL);
    g.box(POST_CX - 1, sy, POST_CZ + off - 1, POST_CX + 1, sy + 1, POST_CZ + off, P.wroughtIron, MAT_METAL);
  }

  // 2. Empty East-Side Oak Trial-Tool Tray & Twin-Slot Weapon Rest Stand (x = 65..84, z = 22..54)
  // Strictly EMPTY (ZERO baked swords, whetstones, or water buckets!)
  g.box(65, 0, 22, 84, 5, 54, P.stoneBase);
  for (const lz of [24, 50]) {
    g.box(67, 6, lz, 70, 52, lz + 3, P.oakDark);
    g.box(80, 6, lz, 83, 52, lz + 3, P.oakDark);
  }
  // Waist-height bare oak trial-tool shelf tray (y = 42..44 -> surfaceTopY = 0.72m)
  g.box(66, 42, 24, 83, 44, 52, P.oakLight);
  g.box(66, 45, 24, 83, 45, 25, P.oakMain); // north tray lip
  g.box(66, 45, 51, 83, 45, 52, P.oakMain); // south tray lip
  g.box(82, 45, 24, 83, 45, 52, P.oakMain); // east tray lip
  // Lower crossbar & upper notched weapon-rest rail with 2 empty brass-lined blade notches
  g.box(68, 18, 26, 81, 20, 50, P.oakMain);
  g.box(71, 50, 23, 77, 52, 53, P.oakMain);
  for (const nz of [30, 46]) {
    g.clearBox(72, 50, nz - 2, 76, 53, nz + 2);
    g.box(72, 49, nz - 2, 76, 49, nz + 2, P.brassGold, MAT_METAL);
  }
}

function buildStrawTorsoAndRotatingParryArm(g, P) {
  // 1. Central Heavy Ironwood Trunk Post (y = 14..115)
  for (let y = 14; y <= 113; y += 1) {
    const r = y > 96 ? 4.2 : 5.2;
    const rInt = Math.ceil(r);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(POST_CX + dx, y, POST_CZ + dz, P.oakDark);
        }
      }
    }
  }
  // Turned wooden finial head cap with brass band (y = 104..115, NO baked detachable helmet!)
  for (let y = 100; y <= 113; y += 1) {
    const t = (y - 100) / 13;
    const r = 4.6 + Math.sin(t * Math.PI) * 3.0;
    const rInt = Math.ceil(r);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(POST_CX + dx, y, POST_CZ + dz, y === 102 || y === 103 ? P.brassGold : P.oakMain, y === 102 || y === 103 ? MAT_METAL : undefined);
        }
      }
    }
  }
  g.box(POST_CX - 2, 114, POST_CZ - 2, POST_CX + 2, 115, POST_CZ + 2, P.brassGold, MAT_METAL);

  // 2. Tightly Bound Golden-Straw Blade-Test Torso (`dummy_post_recoil`, y = 40..94)
  for (let y = 40; y <= 94; y += 1) {
    const t = (y - 40) / 54;
    const rOut = 10.8 + Math.sin(t * Math.PI) * 3.4;
    const isIronHoop = (y >= 41 && y <= 43) || (y >= 90 && y <= 92);
    const isRopeBand = !isIronHoop && (y === 50 || y === 59 || y === 68 || y === 77 || y === 85);
    const rInt = Math.ceil(rOut) + 1;

    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + (isIronHoop || isRopeBand ? 0.6 : 0)) continue;
        const gx = POST_CX + dx;
        const gz = POST_CZ + dz;

        if (isIronHoop && d >= rOut - 1.2) {
          g.set(gx, y, gz, P.wroughtIron, MAT_METAL);
          continue;
        }
        if (isRopeBand && d >= rOut - 1.0) {
          g.set(gx, y, gz, P.hempRope);
          continue;
        }
        if (d <= rOut) {
          // Painted crimson & cream bullseye target rings on front (+Z) chest face (y = 58..78)
          let col = ((Math.floor(dx / 2) + Math.floor(y / 3)) & 1) === 0 ? P.strawGold : P.strawWarm;
          if (dz > rOut * 0.62 && y >= 58 && y <= 78) {
            const bullDist = Math.hypot(dx, y - 68);
            if (bullDist <= 2.6) col = P.targetCrimson;
            else if (bullDist <= 5.4) col = P.targetCream;
            else if (bullDist <= 8.2) col = P.targetCrimson;
          }
          g.set(gx, y, gz, col);
        }
      }
    }
  }

  // 3. Rotating Horizontal Oak Parrying Cross-Arm (`parry_crossbar_arm`, y = 74..80, x = 12..64)
  // Brass-bushed forged-iron center pivot collar
  g.box(POST_CX - 15, 73, POST_CZ - 4, POST_CX + 15, 81, POST_CZ + 4, P.wroughtIron, MAT_METAL);
  // Main turned oak parrying arm beam
  g.box(12, 74, POST_CZ - 3, 64, 80, POST_CZ + 3, P.oakLight);
  // Wrapped cowhide leather impact sleeves & iron end caps
  for (const [ax0, ax1] of [[15, 24], [52, 61]]) {
    g.box(ax0, 73, POST_CZ - 4, ax1, 81, POST_CZ + 4, P.leatherWrap);
    g.box(ax0, 73, POST_CZ - 4, ax0 + 1, 81, POST_CZ + 4, P.hempRope);
    g.box(ax1 - 1, 73, POST_CZ - 4, ax1, 81, POST_CZ + 4, P.hempRope);
  }
  g.box(11, 74, POST_CZ - 3, 12, 80, POST_CZ + 3, P.brassGold, MAT_METAL);
  g.box(63, 74, POST_CZ - 3, 65, 80, POST_CZ + 3, P.brassGold, MAT_METAL);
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
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildCrossBaseAndToolRest(g, P);
  buildStrawTorsoAndRotatingParryArm(g, P);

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

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
