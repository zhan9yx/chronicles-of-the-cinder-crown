/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_03_home_willow_fish_creel.js
 * AT2-03 Seat 1 Standalone Atomic Furnishing Module:
 * `c6_home_willow_fish_creel` - 柳编渔获鱼篓架 (Woven Willow Fish Creel & Drain Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: slatted cedar drain stand flush on Y = 0 with a clear side
 *     gear ledge, bulging-waist golden-willow woven fish creel with true hollow interior cavity
 *     and alternating wicker weave ribs, tanned leather buckle strap, brass D-rings & draped
 *     carry strap, and a brass-hinged willow lid with traditional rectangular catch drop-slot.
 *  2. Zero baked pickupable goods (no baked fresh fish, ice chunks, seaweed, or bait jars);
 *     all catch and tackle attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 10`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_willow_fish_creel';

const VS = 0.014;
const DIM_X = 68;
const DIM_Y = 54;
const DIM_Z = 52;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.588; // Hinged creel lid top at y = 42 * 0.014m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'creel_hinged_lid_swing',
    kind: 'hinged_wicker_lid',
    pivotMeters: [-0.084, 0.518, -0.14],
    axis: 'x',
    amplitudeDeg: 95.0,
  }),
  Object.freeze({
    id: 'leather_strap_buckle_clasp',
    kind: 'buckled_leather_clasp',
    pivotMeters: [-0.084, 0.364, 0.168],
    axis: 'x',
    amplitudeDeg: 20.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '柳编渔获鱼篓架',
  nameEn: 'Woven Willow Fish Creel & Drain Stand',
  lore: '耐水香杉沥水条板底座托起金柳条手工编织的弧腰中空渔篓，配棕褐牛皮搭扣带、黄铜扣环肩带与带投鱼口的双折页柳编翻盖，右侧留出平整置具空台，静待盛放鲜鱼渔获与垂钓小具。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'lakeside_fishing',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 0.62,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'fishing',
    'fish_creel',
    'willow_basket',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 10,
    capacityKg: 16,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'creel_hinged_lid',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 95]),
      pivot: Object.freeze([-0.084, 0.518, -0.14]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_creel_lid',
      actionId: 'open_fish_creel_lid',
      part: 'creel_hinged_lid',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.0, z: 0.86 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_creel_front',
      actionId: 'inspect_fish_creel',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drain_stand_side',
      actionId: 'place_tackle_on_stand',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.26, y: 0.0, z: 0.7 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.26, y: 0.0, z: 0.46 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.26, y: 0.0, z: 0.84 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_fish_creel',
      kind: 'storage',
      socket: 'sock_creel_lid',
      node: 'creel_hinged_lid',
      at: Object.freeze([-0.084, 0.308, 0.0]),
      slots: 10,
      accepts: Object.freeze(['fresh_fish', 'shellfish', 'crab', 'ice_chunk', 'fishing_bait']),
    }),
    Object.freeze({
      id: 'display_creel_mouth',
      kind: 'display',
      socket: 'sock_creel_front',
      at: Object.freeze([-0.084, 0.49, 0.0]),
      clearanceM: Object.freeze([0.32, 0.24, 0.24]),
      accepts: Object.freeze(['fresh_fish', 'shellfish', 'crab']),
    }),
    Object.freeze({
      id: 'surface_creel_lid_top',
      kind: 'surface',
      socket: 'sock_creel_front',
      at: Object.freeze([-0.084, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.34, 0.26, 0.26]),
      accepts: Object.freeze(['bait_jar', 'tackle_box', 'small_prop']),
    }),
    Object.freeze({
      id: 'surface_drain_stand_right',
      kind: 'surface',
      socket: 'sock_drain_stand_side',
      at: Object.freeze([0.266, 0.112, 0.0]),
      clearanceM: Object.freeze([0.22, 0.3, 0.36]),
      accepts: Object.freeze(['bait_jar', 'tackle_box', 'fishing_float', 'small_prop']),
    }),
  ]),
});

function createPalette() {
  return {
    cedarDark: paint('timber', 0x523722),
    cedarWarm: paint('timber', 0x745032),
    willowGold: paint('timber', 0xb68a48),
    willowLight: paint('timber', 0xcda562),
    wickerDark: paint('timber', 0x7d572c),
    leatherTan: paint('plaster', 0x6b3e24),
    brassGold: paint('metal', 0xd8ad4a),
    castIron: paint('metal', 0x353940),
  };
}

function buildSlattedDrainStand(g, P) {
  // Bottom drainage skids resting flush on Y = 0 (x: 6..62, y: 0..4, z: 8..44)
  for (const lz of [9, 39]) {
    g.box(7, 0, lz, 61, 4, lz + 4, P.cedarDark);
    g.box(7, 0, lz, 10, 2, lz + 4, P.castIron, MAT_METAL);
    g.box(58, 0, lz, 61, 2, lz + 4, P.castIron, MAT_METAL);
  }
  // Cross tie beams
  g.box(10, 2, 13, 14, 4, 39, P.cedarDark);
  g.box(54, 2, 13, 58, 4, 39, P.cedarDark);

  // Slatted water-draining cedar top deck (y = 5..7)
  for (let sx = 7; sx <= 59; sx += 5) {
    g.box(sx, 5, 8, sx + 3, 7, 44, P.cedarWarm);
  }
  // Smooth right-hand tackle resting pad (x = 46..61, y = 7; ZERO baked bait jars!)
  g.box(46, 6, 12, 61, 7, 40, P.cedarWarm);
}

function buildHollowWovenWillowCreel(g, P) {
  // Bulging-waist oval woven golden-willow creel basket centered at (cx = 28, cz = 26, y = 8..37)
  // Strictly empty hollow cavity inside (ZERO baked fish, seaweed, or ice!)
  const cx = 28;
  const cz = 26;
  const profile = (y) => {
    const t = (y - 8) / 29; // 0..1
    const bulge = Math.sin(t * Math.PI);
    const rx = 13.0 + bulge * 4.8;
    const rz = 9.8 + bulge * 3.6;
    return [rx, rz];
  };

  for (let y = 8; y <= 37; y += 1) {
    const [rx, rz] = profile(y);
    const irx = rx - 2.4;
    const irz = rz - 2.4;
    const isRim = y >= 35 || y <= 9;
    const isWaistBand = y === 21 || y === 22;

    for (let z = cz - 15; z <= cz + 15; z += 1) {
      const dz = z - cz;
      for (let x = cx - 19; x <= cx + 19; x += 1) {
        const dx = x - cx;
        const outerVal = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (outerVal > 1.0) continue;

        if (y >= 10) {
          const innerVal = (dx * dx) / (irx * irx) + (dz * dz) / (irz * irz);
          if (innerVal < 1.0) continue; // strictly empty interior cavity!
        }

        // Authentic alternating horizontal & vertical woven willow texture + fine ventilation pores
        const weaveAlt = ((Math.floor(x / 3) + Math.floor(z / 3) + Math.floor(y / 2)) % 2) === 0;
        const isVentSlot = !isRim && !isWaistBand && (y % 6 === 0) && ((Math.abs(dx) + Math.abs(dz)) % 7 === 0);
        if (isVentSlot && outerVal > 0.72) continue;

        const fn = isRim
          ? P.wickerDark
          : isWaistBand
            ? P.willowLight
            : weaveAlt
              ? P.willowGold
              : P.wickerDark;
        g.set(x, y, z, fn(x, y, z), 1);
      }
    }
  }

  // Front (+Z) leather buckle strap & brass clasp
  g.box(26, 15, 38, 30, 38, 40, P.leatherTan);
  g.box(25, 24, 39, 31, 28, 41, P.brassGold, MAT_METAL);
  g.clearBox(27, 25, 40, 29, 27, 41);

  // Twin side brass D-rings & draped leather carry belt resting cleanly on left stand edge
  g.box(9, 24, 24, 11, 28, 28, P.brassGold, MAT_METAL);
  g.box(45, 24, 24, 47, 28, 28, P.brassGold, MAT_METAL);
  strand(g, [
    [10, 25, 26],
    [8, 12, 30],
    [14, 9, 41],
    [28, 9, 42],
  ], P.leatherTan, 1.3, 1);

  // Hinged willow-and-oak creel lid (y = 38..41) with rear brass hinges & rectangular catch drop-slot
  for (let z = 16; z <= 36; z += 1) {
    const dz = z - cz;
    for (let x = 14; x <= 42; x += 1) {
      const dx = x - cx;
      if ((dx * dx) / (14.5 * 14.5) + (dz * dz) / (10.8 * 10.8) > 1.0) continue;
      const isEdge = (dx * dx) / (12.2 * 12.2) + (dz * dz) / (8.6 * 8.6) > 1.0;
      const fn = isEdge ? P.wickerDark : ((x + z) % 4 === 0 ? P.willowLight : P.willowGold);
      g.set(x, 38, z, fn(x, 38, z), 1);
      g.set(x, 39, z, fn(x, 39, z), 1);
      if (isEdge) g.set(x, 40, z, P.wickerDark(x, 40, z), 1);
    }
  }
  // Traditional rectangular drop-slot aperture in lid center + brass trim rim
  g.clearBox(24, 38, 23, 32, 41, 27);
  g.box(23, 40, 22, 33, 40, 22, P.leatherTan);
  g.box(23, 40, 28, 33, 40, 28, P.leatherTan);
  // Twin rear brass leaf hinges at z = 15..17
  for (const hx of [21, 34]) {
    g.box(hx, 35, 14, hx + 2, 40, 17, P.brassGold, MAT_METAL);
  }
  // Lid top leather carry handle arch (max y = 42 -> surfaceTopY = 0.588m)
  g.box(24, 41, 31, 32, 41, 32, P.leatherTan);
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

  buildSlattedDrainStand(g, P);
  buildHollowWovenWillowCreel(g, P);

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
