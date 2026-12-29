/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/at2_09_enc_broken_axle_wagon.js
 * AT2-09 Seat 8 Standalone Atomic Encounter Host Module:
 * `c6_enc_broken_axle_wagon` - 断轴马车残骸 (Broken-Axle Merchant Wagon).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: roadside tilted broken-axle covered merchant wagon wreck
 *     resting flush on Y = 0, with three intact iron-rimmed spoked wheels, a splintered
 *     right-rear axle resting on the ground, a detached damaged fourth wheel lying flat
 *     beside the rear-right flank, weathered planked empty tilted cargo bed
 *     (surfaceTopY = 0.66m), half-open hinged rear tailgate, empty front driver's seat-box,
 *     twin front draft shafts, four bent wooden canopy hoops (one rear bow cracked), and
 *     two legal top-pinned weathered canvas strips (`clothParts`, `pin: 'top'`).
 *  2. Zero baked pickupable goods (no baked merchant crates, grain sacks, wine barrels,
 *     coin pouches, weapons, or rations); all loot, cargo, and axle-repair encounter
 *     interactions attach dynamically via `atomicSpec` ports.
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

export const entryId = 'c6_enc_broken_axle_wagon';

const VS = 0.03;
const DIM_X = 88;
const DIM_Y = 74;
const DIM_Z = 132;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.66; // Accessible mid-bed weathered plank deck at y = 22 * 0.03m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'rear_tailgate_hinge',
    kind: 'dropped_wagon_tailgate',
    pivotMeters: [-0.06, 0.54, 1.2],
    axis: 'x',
    rangeDeg: [0, 115],
  }),
  Object.freeze({
    id: 'driver_seatbox_lid_hinge',
    kind: 'coachman_seatbox_storage_lid',
    pivotMeters: [-0.06, 0.96, -0.84],
    axis: 'x',
    rangeDeg: [0, 95],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '断轴马车残骸',
  nameEn: 'Broken-Axle Merchant Wagon',
  lore: '野外驿道旁倾斜抛锚的断轴双辕木棚货车残骸，断裂后轴与斜倚车架紧贴地面，一侧保留完好铁箍辐条车轮，另一侧脱轴破损车轮倒伏泥地，配斑驳木板空置倾斜货斗、敞开后挡板、弯曲木质篷弓骨架、车前双辕与空置车夫座箱。',
  category: 'prop',
  domain: 'quests_factions',
  functionalSlotType: 'encounter_wreck',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 4,
  heightM: 2.16,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'random_encounter',
    'roadside_prop',
    'merchant_cart',
    'broken_axle',
    'atomic_host',
    'at2_09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 320,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rear_tailgate',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 115]),
      pivotLocal: Object.freeze([-0.06, 0.54, 1.2]),
    }),
    Object.freeze({
      node: 'driver_seatbox_lid',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 95]),
      pivotLocal: Object.freeze([-0.06, 0.96, -0.84]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cargo_front',
      kind: 'cargo',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.18, y: 0, z: -0.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: SURFACE_TOP_Y, z: -0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.36, y: 0, z: -0.24 }) }),
    }),
    Object.freeze({
      id: 'sock_cargo_rear',
      kind: 'cargo',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 1.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.54, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 2.08 }) }),
    }),
    Object.freeze({
      id: 'sock_driver_seatbox',
      kind: 'storage',
      part: 'driver_seatbox_lid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.16, y: 0, z: -0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.84, z: -0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.34, y: 0, z: -0.78 }) }),
    }),
    Object.freeze({
      id: 'sock_wagon_salvage',
      kind: 'storage',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 1.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: SURFACE_TOP_Y, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 2.08 }) }),
    }),
    Object.freeze({
      id: 'sock_driver_bench',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.16, y: 0, z: -0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.99, z: -0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.34, y: 0, z: -0.78 }) }),
    }),
    Object.freeze({
      id: 'sock_broken_axle',
      kind: 'control',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.44, y: 0, z: 0.9 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0.24, z: 0.9 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.62, y: 0, z: 0.9 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wagon_bed_cargo_front',
      kind: 'cargo',
      socket: 'sock_cargo_front',
      at: Object.freeze([-0.06, SURFACE_TOP_Y, -0.24]),
      accepts: Object.freeze([
        'trade_crate',
        'grain_sack',
        'wine_barrel',
        'supply_bundle',
        'salvage_chest',
      ]),
      clearanceM: Object.freeze([1.02, 0.84, 0.86]),
    }),
    Object.freeze({
      id: 'wagon_bed_cargo_rear',
      kind: 'cargo',
      socket: 'sock_cargo_rear',
      node: 'rear_tailgate',
      at: Object.freeze([-0.06, 0.54, 0.66]),
      accepts: Object.freeze([
        'trade_crate',
        'grain_sack',
        'wine_barrel',
        'weapon_bundle',
        'salvage_chest',
      ]),
      clearanceM: Object.freeze([1.02, 0.84, 0.86]),
    }),
    Object.freeze({
      id: 'driver_seatbox_storage',
      kind: 'storage',
      socket: 'sock_driver_seatbox',
      node: 'driver_seatbox_lid',
      at: Object.freeze([-0.06, 0.84, -0.78]),
      accepts: Object.freeze(['coin_pouch', 'merchant_ledger', 'rations', 'repair_tools', 'lantern']),
      slots: 6,
    }),
    Object.freeze({
      id: 'wagon_salvage_storage',
      kind: 'storage',
      socket: 'sock_wagon_salvage',
      node: 'rear_tailgate',
      at: Object.freeze([-0.06, SURFACE_TOP_Y, 0.24]),
      accepts: Object.freeze(['trade_crate', 'grain_sack', 'craft_parts', 'rope_coil', 'spare_axle']),
      slots: 10,
    }),
    Object.freeze({
      id: 'driver_bench_surface',
      kind: 'surface',
      socket: 'sock_driver_bench',
      at: Object.freeze([-0.06, 0.99, -0.78]),
      accepts: Object.freeze(['storm_lantern', 'merchant_ledger', 'repair_tools', 'coin_pouch', 'canteen']),
      clearanceM: Object.freeze([0.92, 0.34, 0.36]),
    }),
    Object.freeze({
      id: 'broken_axle_repair_control',
      kind: 'control',
      socket: 'sock_broken_axle',
      at: Object.freeze([0.66, 0.24, 0.9]),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: paint('timber', 0x452e1d),
    oakWeathered: paint('timber', 0x6c4c33),
    pineWorn: paint('timber', 0x8f6b47),
    splinterPale: paint('timber', 0xc7aa7d),
    hoopWood: paint('timber', 0x9c7b52),
    ironRust: paint('metal', 0x454a52),
    ironBand: paint('metal', 0x2d3238),
    bronzeHub: paint('metal', 0x8f6a34),
    mossPatch: paint('ashlar', 0x4e6b40),
  };
}

/**
 * Compute smooth vertical drop toward the snapped rear-right axle corner.
 */
function bedBaseY(x, z) {
  const xFrac = Math.max(0, Math.min(1, (x - 20) / 40));
  const zFrac = Math.max(0, Math.min(1, (z - 36) / 70));
  const drop = Math.round(xFrac * zFrac * 10 + xFrac * 2);
  return 21 - drop;
}

function buildSpokedWheel(g, P, wx, cy, cz, radius) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const y = cy + dy;
      const z = cz + dz;
      if (y < 0) continue;
      if (dist <= radius + 0.3 && dist >= radius - 1.1) {
        g.box(wx - 1, y, z, wx + 1, y, z, P.ironRust, MAT_METAL);
      } else if (dist < radius - 1.1 && dist >= radius - 2.4) {
        g.box(wx - 1, y, z, wx + 1, y, z, P.oakDark, 'timber');
      } else if (dist < radius - 2.4) {
        const ang = Math.atan2(dy, dz);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.16;
        if (dist <= 2.4 || spoke) {
          g.box(wx, y, z, wx, y, z, P.oakWeathered, 'timber');
        }
      }
    }
  }
  g.box(wx - 2, cy - 1, cz - 1, wx + 2, cy + 1, cz + 1, P.bronzeHub, MAT_METAL);
}

function buildFallenBrokenWheel(g, P, cx, cz, radius) {
  // Detached damaged wheel lying flat on Y = 0 beside the snapped rear-right axle
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dx, dz);
      // Missing shattered rim arc on one quadrant for authentic wreck damage
      if (dx > 3 && dz > 3 && dist > 6) continue;
      if (dist <= radius + 0.2 && dist >= radius - 1.1) {
        g.box(cx + dx, 0, cz + dz, cx + dx, 2, cz + dz, P.ironRust, MAT_METAL);
      } else if (dist < radius - 1.1 && dist >= radius - 2.3) {
        g.box(cx + dx, 0, cz + dz, cx + dx, 2, cz + dz, P.oakDark, 'timber');
      } else if (dist < radius - 2.3) {
        const ang = Math.atan2(dz, dx);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.17;
        if (dist <= 2.3 || spoke) {
          g.box(cx + dx, 1, cz + dz, cx + dx, 1, cz + dz, P.pineWorn, 'timber');
        }
      }
    }
  }
  g.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, P.bronzeHub, MAT_METAL);
}

function buildWagonVoxels(g, P) {
  // 1. Three intact iron-rimmed spoked wheels flush on Y = 0
  buildSpokedWheel(g, P, 19, 10, 44, 10); // Front-left
  buildSpokedWheel(g, P, 61, 10, 44, 10); // Front-right
  buildSpokedWheel(g, P, 19, 12, 96, 12); // Rear-left intact

  // Front intact wooden axle & iron bolster (z = 43..45)
  g.box(17, 9, 43, 63, 11, 45, P.oakDark, 'timber');
  g.box(22, 12, 42, 58, 17, 46, P.oakWeathered, 'timber');

  // 2. Snapped rear axle dropping to Y = 0 on right + detached fallen damaged wheel
  for (let x = 18; x <= 57; x += 1) {
    const t = Math.max(0, (x - 20) / 37);
    const ay = Math.max(0, Math.round(12 - t * 11));
    const mat = x >= 52 ? P.splinterPale : P.oakDark;
    g.box(x, ay, 95, x, ay + 2, 97, mat, 'timber');
  }
  // Cracked iron axle collar near splintered break
  g.box(49, 2, 94, 52, 5, 98, P.ironBand, MAT_METAL);
  // Detached damaged rear-right wheel lying flat on Y = 0 at (x = 73, z = 99)
  buildFallenBrokenWheel(g, P, 73, 99, 11);

  // 3. Twin front wooden draft shafts & singletree yoke crossbar (z = 6..38)
  for (const sx of [25, 55]) {
    for (let z = 6; z <= 38; z += 1) {
      const sy = Math.round(5 + ((z - 6) / 32) * 14);
      g.box(sx - 1, sy, z, sx + 1, sy + 1, z, P.oakWeathered, 'timber');
    }
    // Iron hitch tip cap at front end of shaft
    g.box(sx - 1, 5, 6, sx + 1, 6, 8, P.ironRust, MAT_METAL);
  }
  // Singletree tow crossbar between shafts (z = 26..28)
  g.box(24, 13, 26, 56, 15, 28, P.oakDark, 'timber');
  g.box(39, 13, 25, 41, 15, 29, P.ironBand, MAT_METAL);

  // 4. Empty tilted weathered-plank cargo bed & side slatted walls (z = 36..106, ZERO baked crates!)
  for (let x = 21; x <= 59; x += 1) {
    for (let z = 36; z <= 106; z += 1) {
      const by = bedBaseY(x, z);
      const isEdgeX = x <= 23 || x >= 57;
      const isFrontWall = z <= 38;
      // Weathered cargo bed floor planks (2 voxels thick)
      const plankMat = (x + z) % 7 === 0 ? P.oakDark : P.pineWorn;
      g.box(x, by - 1, z, x, by, z, plankMat, 'timber');

      // Slatted iron-bound side cargo walls (height 12 above tilted bed)
      if (isEdgeX && z >= 38 && z <= 105) {
        const isPost = z === 38 || z === 56 || z === 74 || z === 92 || z === 105;
        g.box(x, by + 1, z, x, by + 5, z, P.oakWeathered, 'timber');
        g.box(x, by + 8, z, x, by + 10, z, P.pineWorn, 'timber');
        g.box(x, by + 12, z, x, by + 13, z, P.oakDark, 'timber');
        if (isPost) {
          g.box(x, by + 1, z, x, by + 14, z, P.oakDark, 'timber');
          g.box(x, by + 12, z, x, by + 13, z, P.ironBand, MAT_METAL);
        }
      }
      // Solid front headboard wall
      if (isFrontWall && x >= 22 && x <= 58) {
        g.box(x, by + 1, z, x, by + 13, z, P.oakWeathered, 'timber');
      }
    }
  }
  // Subtle roadside moss accents on low rear-right timber corner near ground
  g.box(56, 9, 98, 59, 11, 105, P.mossPatch, 'foliage');

  // 5. Empty front driver's seat-box bench with hinged lid (z = 38..48, x = 23..57, zero baked gear)
  for (let x = 23; x <= 57; x += 1) {
    for (let z = 38; z <= 48; z += 1) {
      const by = bedBaseY(x, z);
      if (z === 38 || z === 48 || x === 23 || x === 57) {
        g.box(x, by + 1, z, x, by + 10, z, P.oakDark, 'timber');
      }
      // Flat bench lid top
      g.box(x, by + 11, z, x, by + 12, z, P.oakWeathered, 'timber');
    }
  }
  // Iron seat-box clasp latch on front bench
  g.box(39, bedBaseY(40, 48) + 9, 48, 41, bedBaseY(40, 48) + 12, 49, P.ironBand, MAT_METAL);

  // 6. Half-open hinged rear drop-down tailgate (z = 107..118, hanging downward at rear)
  for (let s = 0; s < 12; s += 1) {
    const tz = 107 + s;
    for (let x = 23; x <= 57; x += 1) {
      const baseAtHinge = bedBaseY(x, 106);
      const ty = Math.max(1, baseAtHinge - Math.floor(s * 0.45));
      const tMat = s % 4 === 0 ? P.oakDark : P.pineWorn;
      g.box(x, ty, tz, x, ty + 1, tz, tMat, 'timber');
    }
  }
  // Iron tailgate hinge straps
  for (const hx of [28, 52]) {
    const hy = bedBaseY(hx, 106);
    g.box(hx - 1, hy, 105, hx + 1, hy + 2, 108, P.ironRust, MAT_METAL);
  }

  // 7. Four bent wooden canopy bow hoops arching continuously over the empty cargo bed (z = 50, 68, 86, 102)
  const bowZList = [50, 68, 86, 102];
  for (const bz of bowZList) {
    const isDamagedRear = bz === 102;
    // Anchor both bow sockets down into the side cargo rail posts
    g.box(21, bedBaseY(22, bz) + 10, bz, 23, bedBaseY(22, bz) + 14, bz + 1, P.hoopWood, 'timber');
    const rightBaseY = bedBaseY(58, bz) - (isDamagedRear ? Math.round((58 - 44) * 0.65) : 0);
    g.box(57, bedBaseY(58, bz) + 10, bz, 59, Math.max(bedBaseY(58, bz) + 13, rightBaseY + 14), bz + 1, P.hoopWood, 'timber');
    for (let step = 0; step <= 96; step += 1) {
      const ang = (step / 96) * Math.PI; // 0 (right) -> PI (left)
      const hx = Math.round(40 - Math.cos(ang) * 18);
      // Cracked droop on the rear-right bow segment
      const crackDrop = isDamagedRear && hx > 44 ? Math.round((hx - 44) * 0.65) : 0;
      const baseH = bedBaseY(hx, bz) + 13;
      const hy = Math.max(bedBaseY(hx, bz) + 2, Math.min(72, baseH + Math.round(Math.sin(ang) * 28) - crackDrop));
      g.box(hx - 1, hy - 1, bz, hx + 1, hy + 1, bz + 1, P.hoopWood, 'timber');
    }
  }
  // Three longitudinal timber canopy purlins tying the hoops together continuously
  for (const [px, archAng] of [
    [26, Math.acos((40 - 26) / 18)],
    [40, Math.PI / 2],
    [54, Math.acos((40 - 54) / 18)],
  ]) {
    const sinOff = Math.round(Math.sin(archAng) * 28);
    for (let z = 50; z <= 102; z += 1) {
      const isRearCrack = px > 44 && z >= 100;
      const crackDrop = isRearCrack ? Math.round((px - 44) * 0.65 * ((z - 99) / 3)) : 0;
      const py = Math.min(72, bedBaseY(px, z) + 13 + sinOff - crackDrop);
      g.box(px - 1, py - 1, z, px + 1, py + 1, z + 1, P.oakWeathered, 'timber');
    }
  }
}

function buildTornCanopyClothParts() {
  // 2 legal top-pinned weathered canvas strips anchored flush to the left/right canopy bows & purlins
  // (In centered world coords, wagon bed spans x=-0.90..+0.27 due to fallen broken wheel on +X.)
  return [
    {
      position: [-0.84, 1.24, -0.32],
      size: [0.64, 0.56],
      rotation: [0, Math.PI / 2, 0.08],
      tint: 0xd2c2a1,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.0,
    },
    {
      position: [0.16, 1.22, -0.26],
      size: [0.58, 0.48],
      rotation: [0, Math.PI / 2, -0.1],
      tint: 0xc4b391,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.1,
    },
  ];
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
  buildWagonVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const clothParts = buildTornCanopyClothParts();

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
