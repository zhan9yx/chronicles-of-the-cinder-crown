/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_03_shop_furn_dough_proof_cabinet.js
 * AT2-03 Seat 10 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_dough_proof_cabinet` - 烘焙醒发木柜 (Glazed Oak Dough Proofing Cabinet).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: light-oak insulated proofing cabinet flush on Y = 0 with
 *     twin brass-hinged glazed viewing doors (`glassPanes`) and brass turn-latch, four empty
 *     pull-out beechwood proofing tray racks inside, a flat marble-and-beech kneading prep
 *     countertop on top, and a dry hollow copper steam-humidifier pan cavity at the bottom
 *     (ZERO baked water voxels; registered in `spec.waterBasin`).
 *  2. Zero baked pickupable goods (no baked dough balls, loaves, rolling pins, or flour
 *     sacks); all dough, trays, and baking tools attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_dough_proof_cabinet';

const VS = 0.016;
const DIM_X = 96;
const DIM_Y = 104;
const DIM_Z = 56;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 1.552; // Flat marble/beech kneading prep top at y = 97 * 0.016m

// Dry hollow copper steam-humidifier pan cavity at bottom of proofing cabinet (ZERO baked water voxels)
const STEAM_HUMIDIFIER_BASIN = Object.freeze({
  id: 'dough_proofer_copper_steam_pan',
  kind: 'dry_copper_steam_humidifier_pan',
  floorY: 0.208,
  rimY: 0.304,
  waterLevelY: 0.272,
  centerMeters: Object.freeze([0.0, 0.256, 0.0]),
  sizeMeters: Object.freeze([0.928, 0.096, 0.32]),
  boundsMeters: Object.freeze({
    minX: -0.464,
    maxX: 0.464,
    minY: 0.208,
    maxY: 0.304,
    minZ: -0.16,
    maxZ: 0.16,
  }),
  bakedWaterVoxels: 0,
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'door_proof_left_hinge',
    kind: 'hinged_glazed_door',
    pivotMeters: [-0.56, 0.928, 0.288],
    axis: 'y',
    amplitudeDeg: 110.0,
  }),
  Object.freeze({
    id: 'door_proof_right_hinge',
    kind: 'hinged_glazed_door',
    pivotMeters: [0.56, 0.928, 0.288],
    axis: 'y',
    amplitudeDeg: -110.0,
  }),
  Object.freeze({
    id: 'proofing_tray_tier2_slide',
    kind: 'sliding_baking_tray',
    pivotMeters: [0.0, 0.816, 0.24],
    axis: 'z',
    travelMeters: 0.3,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '烘焙醒发木柜',
  nameEn: 'Glazed Oak Dough Proofing Cabinet',
  lore: '浅橡木多层保温烘焙醒发木柜，正面装双开透明玻璃观景门与黄铜门闩，柜内配四层抽拉式空榉木烤盘滑架，底部嵌干雕红铜蒸汽加湿盘槽与百叶风门，顶部设平直大理石揉面预备台面。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.57,
  requiresFrontAccessClearance: true,
  waterBasin: STEAM_HUMIDIFIER_BASIN,
  tags: Object.freeze([
    'premises',
    'bakery',
    'dough_proofer',
    'baking_cabinet',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_proof_left',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 110]),
      pivot: Object.freeze([-0.56, 0.928, 0.288]),
    }),
    Object.freeze({
      node: 'door_proof_right',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-110, 0]),
      pivot: Object.freeze([0.56, 0.928, 0.288]),
    }),
    Object.freeze({
      node: 'proofing_tray_tier2',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.3]),
      pivot: Object.freeze([0.0, 0.816, 0.24]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_proofer_front',
      actionId: 'proof_bakery_dough',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_proofer_door_left',
      actionId: 'open_proofer_door_left',
      part: 'door_proof_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_proofer_door_right',
      actionId: 'open_proofer_door_right',
      part: 'door_proof_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_proofer_tray_mid',
      actionId: 'slide_proofing_tray',
      part: 'proofing_tray_tier2',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_dough_proofing',
      kind: 'station',
      socket: 'sock_proofer_front',
      at: Object.freeze([0.0, 0.96, 0.0]),
      domain: 'baking',
    }),
    Object.freeze({
      id: 'door_left_glass',
      kind: 'door',
      socket: 'sock_proofer_door_left',
      node: 'door_proof_left',
      at: Object.freeze([-0.28, 0.928, 0.304]),
    }),
    Object.freeze({
      id: 'door_right_glass',
      kind: 'door',
      socket: 'sock_proofer_door_right',
      node: 'door_proof_right',
      at: Object.freeze([0.28, 0.928, 0.304]),
    }),
    Object.freeze({
      id: 'input_raw_dough',
      kind: 'input',
      socket: 'sock_proofer_front',
      at: Object.freeze([0.0, 0.832, 0.0]),
      slots: 8,
      accepts: Object.freeze(['raw_dough', 'pastry_dough', 'yeast_starter', 'baking_tray']),
    }),
    Object.freeze({
      id: 'output_proofed_dough',
      kind: 'output',
      socket: 'sock_proofer_front',
      at: Object.freeze([0.0, 1.072, 0.0]),
      slots: 8,
      accepts: Object.freeze(['proofed_dough', 'risen_loaf', 'baking_tray']),
    }),
    Object.freeze({
      id: 'storage_proofing_racks',
      kind: 'storage',
      socket: 'sock_proofer_tray_mid',
      node: 'proofing_tray_tier2',
      at: Object.freeze([0.0, 0.832, 0.0]),
      slots: 12,
      accepts: Object.freeze(['raw_dough', 'proofed_dough', 'baking_tray', 'linen_couche']),
    }),
    Object.freeze({
      id: 'display_glass_shelves',
      kind: 'display',
      socket: 'sock_proofer_front',
      at: Object.freeze([0.0, 1.072, 0.0]),
      clearanceM: Object.freeze([1.04, 0.2, 0.48]),
      accepts: Object.freeze(['raw_dough', 'proofed_dough', 'risen_loaf', 'baking_tray']),
    }),
    Object.freeze({
      id: 'surface_marble_prep_top',
      kind: 'surface',
      socket: 'sock_proofer_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([1.18, 0.42, 0.56]),
      accepts: Object.freeze(['rolling_pin', 'flour_sack', 'mixing_bowl', 'raw_dough', 'small_prop']),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: paint('timber', 0x5d4027),
    oakLight: paint('timber', 0xb68b5b),
    beechPale: paint('timber', 0xd1b080),
    marbleSlab: paint('ashlar', 0xeae6de),
    copperPan: paint('metal', 0xc26e3c),
    brassGold: paint('metal', 0xd8a846),
    ironFoot: paint('metal', 0x3b3f47),
  };
}

function buildCabinetCarcassAndSteamPan(g, P) {
  // Four solid oak feet flush on Y = 0 with forged iron floor shoes
  for (const fx of [11, 80]) {
    for (const fz of [11, 42]) {
      g.box(fx, 0, fz, fx + 5, 6, fz + 5, P.oakDark);
      g.box(fx, 0, fz, fx + 5, 2, fz + 5, P.ironFoot, MAT_METAL);
    }
  }
  // Base plinth apron (y = 6..10)
  g.box(8, 6, 8, 88, 10, 48, P.oakDark);

  // Insulated light-oak hollow cabinet carcass: back (z=9..12), left (x=9..12), right (x=84..87)
  g.box(9, 11, 9, 87, 92, 12, P.oakLight);
  g.box(9, 11, 9, 12, 92, 46, P.oakLight);
  g.box(84, 11, 9, 87, 92, 46, P.oakLight);
  // Brass corner reinforcement straps along side walls
  for (const sx of [8, 86]) {
    for (const sy of [12, 50, 88]) {
      g.box(sx, sy, 9, sx + 2, sy + 3, 46, P.brassGold, MAT_METAL);
    }
  }

  // Bottom dry copper steam-humidifier pan cavity (x: 16..80, y: 11..19, z: 15..41)
  // Strictly empty dry cavity (ZERO baked water voxels!)
  g.box(16, 11, 15, 80, 19, 41, P.copperPan, MAT_METAL);
  g.clearBox(19, 13, 18, 77, 21, 38); // dry copper bottom at y = 11..12, empty cavity above

  // Front louvered brass steam vent apron (y = 11..23, z = 44..46)
  g.box(13, 11, 44, 83, 23, 46, P.oakDark);
  for (let ly = 14; ly <= 20; ly += 3) {
    g.box(20, ly, 46, 76, ly + 1, 47, P.brassGold, MAT_METAL);
  }
  // Slatted steam-vent floor grate separating bottom pan from proofing trays (y = 23..24)
  for (let gx = 15; gx <= 81; gx += 4) {
    g.box(gx, 23, 13, gx + 1, 24, 43, P.oakDark);
  }

  // Flat marble & beechwood kneading prep countertop (y = 92..96 -> surfaceTopY = 1.552m)
  g.box(7, 92, 7, 89, 95, 49, P.oakDark);
  g.box(10, 95, 10, 86, 96, 46, P.marbleSlab); // smooth bare marble prep slab
  // Low rear flour-guard back lip (z = 9..10, y = 97)
  g.box(10, 97, 9, 86, 97, 10, P.oakLight);
}

function buildTraysAndGlazedDoors(g, P, glassPanes) {
  // Four empty pull-out beechwood proofing tray racks (y = 35, 50, 65, 80; ZERO baked dough!)
  for (const ty of [35, 50, 65, 80]) {
    // Side runner cleats mounted on inner cabinet walls
    g.box(13, ty - 1, 14, 15, ty, 43, P.oakDark);
    g.box(81, ty - 1, 14, 83, ty, 43, P.oakDark);
    // Pull-out empty beechwood tray frame + flat bottom board
    g.box(15, ty, 15, 81, ty + 1, 42, P.beechPale);
    g.box(15, ty + 1, 15, 81, ty + 2, 16, P.oakLight);
    g.box(15, ty + 1, 41, 81, ty + 2, 42, P.oakLight);
    g.box(15, ty + 1, 15, 16, ty + 2, 42, P.oakLight);
    g.box(80, ty + 1, 15, 81, ty + 2, 42, P.oakLight);
  }

  // Twin front glazed oak viewing doors (left: x=13..47, right: x=49..83, y=26..90, z=45..47)
  for (const [dx0, dx1, latchX, hingeX] of [
    [13, 47, 43, 12],
    [49, 83, 51, 83],
  ]) {
    g.box(dx0, 26, 45, dx1, 90, 47, P.oakLight);
    // Clear window aperture inside door stiles & rails
    g.clearBox(dx0 + 4, 31, 44, dx1 - 4, 85, 48);
    // Thin horizontal oak mullion bar across glass middle
    g.box(dx0 + 4, 57, 46, dx1 - 4, 58, 47, P.oakLight);
    // Brass door handle & turn-latch near center stile
    g.box(latchX, 54, 48, latchX + 2, 62, 49, P.brassGold, MAT_METAL);
    // Twin brass barrel hinges on outer door edge
    for (const hy of [34, 78]) {
      g.box(hingeX, hy, 46, hingeX + 1, hy + 4, 48, P.brassGold, MAT_METAL);
    }
  }
  // Center brass latch escutcheon plate
  g.box(46, 56, 48, 50, 60, 48, P.brassGold, MAT_METAL);

  // Twin transparent viewing door glass panes (`glassPanes`)
  // Occupied center X = 48, center Z = 28
  glassPanes.push(
    {
      position: [(30 - 48) * VS, 58 * VS, (46.5 - 28) * VS],
      size: [26 * VS, 54 * VS],
      rotation: [0, 0, 0],
      tint: 0xd6eef2,
    },
    {
      position: [(66 - 48) * VS, 58 * VS, (46.5 - 28) * VS],
      size: [26 * VS, 54 * VS],
      rotation: [0, 0, 0],
      tint: 0xd6eef2,
    },
  );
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
  const glassPanes = [];

  buildCabinetCarcassAndSteamPan(g, P);
  buildTraysAndGlazedDoors(g, P, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes,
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
