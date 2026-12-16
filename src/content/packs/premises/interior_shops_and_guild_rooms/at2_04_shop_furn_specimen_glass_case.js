/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_specimen_glass_case.js
 * AT2-04 Seat 10 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_specimen_glass_case` - 炼金珍品玻璃陈列柜 (Alchemical Curio Glazed Specimen Case).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: high-footed deep-mahogany curio credenza resting flush on Y = 0
 *     with aged-bronze foot shoes, twin front collection drawers fitted with brass ring pulls
 *     (`drawer_collection_left`, `drawer_collection_right`), four-sided brass-mullioned glazed
 *     display vitrine with open-bezel skylight top (`5` real transparent `glassPanes` covering
 *     all four walls and top lid), rear locked brass-hinged service door (`door_vitrine_rear`),
 *     and two bare deep-crimson velvet-lined display tiers ready for prized specimens.
 *  2. Strictly zero baked pickupable goods (no baked specimen jars, mineral geodes, arcane
 *     crystals, fossils, coral, or antique relics); all displayed curios and archived specimens
 *     bind dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_specimen_glass_case';

const VS = 0.016; // 16mm museum cabinetry grain
const DIM_X = 96; // 1.536m width
const DIM_Y = 126; // 2.016m height
const DIM_Z = 60; // 0.96m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(46 * VS).toFixed(4); // 0.736m lower velvet display deck
const UPPER_SHELF_Y = +(83 * VS).toFixed(4); // 1.328m upper velvet display shelf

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
    id: 'door_vitrine_rear_hinge',
    kind: 'rear_locked_glass_door',
    node: 'door_vitrine_rear',
    pivotMeters: [toLocalX(13), toLocalY(81), toLocalZ(12)],
    axis: 'y',
    swingDeg: 105,
  }),
  Object.freeze({
    id: 'drawer_collection_left_slide',
    kind: 'sliding_specimen_drawer',
    node: 'drawer_collection_left',
    pivotMeters: [toLocalX(30), toLocalY(26), toLocalZ(48)],
    axis: 'z',
    travelMeters: 0.26,
  }),
  Object.freeze({
    id: 'drawer_collection_right_slide',
    kind: 'sliding_specimen_drawer',
    node: 'drawer_collection_right',
    pivotMeters: [toLocalX(65), toLocalY(26), toLocalZ(48)],
    axis: 'z',
    travelMeters: 0.26,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '炼金珍品玻璃陈列柜',
  nameEn: 'Alchemical Curio Glazed Specimen Case',
  lore: '深红木高脚铜边四面透明玻璃陈列柜，顶设通透采光玻璃盖，柜内铺设双层暗红天鹅绒空置展示台，后侧装带锁铜框玻璃门，下层配双格黄铜拉环收藏抽屉，静待陈列稀世标本与魔导珍品。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.952,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'taxidermy',
    'alchemy',
    'display_shelf',
    'specimen_case',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_vitrine_rear',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 105]),
      pivot: Object.freeze([toLocalX(13), toLocalY(81), toLocalZ(12)]),
    }),
    Object.freeze({
      node: 'drawer_collection_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.26]),
      pivot: Object.freeze([toLocalX(30), toLocalY(26), toLocalZ(48)]),
    }),
    Object.freeze({
      node: 'drawer_collection_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.26]),
      pivot: Object.freeze([toLocalX(65), toLocalY(26), toLocalZ(48)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_inspect_vitrine_front',
      actionId: 'inspect_mounted_specimen',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_vitrine_rear_door',
      actionId: 'open_vitrine_door',
      part: 'door_vitrine_rear',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.1 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_drawer_left_front',
      actionId: 'open_specimen_drawer',
      part: 'drawer_collection_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drawer_right_front',
      actionId: 'open_specimen_drawer',
      part: 'drawer_collection_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_rear_access',
      kind: 'door',
      socket: 'sock_vitrine_rear_door',
      node: 'door_vitrine_rear',
      at: Object.freeze([0.0, toLocalY(81), toLocalZ(12)]),
    }),
    Object.freeze({
      id: 'display_lower_left',
      kind: 'display',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([toLocalX(30), SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.46, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'curio']),
    }),
    Object.freeze({
      id: 'display_lower_right',
      kind: 'display',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([toLocalX(65), SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.46, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'curio']),
    }),
    Object.freeze({
      id: 'display_upper_left',
      kind: 'display',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([toLocalX(30), UPPER_SHELF_Y, 0.0]),
      clearanceM: Object.freeze([0.46, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'curio']),
    }),
    Object.freeze({
      id: 'display_upper_right',
      kind: 'display',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([toLocalX(65), UPPER_SHELF_Y, 0.0]),
      clearanceM: Object.freeze([0.46, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'curio']),
    }),
    Object.freeze({
      id: 'surface_lower_velvet_deck',
      kind: 'surface',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([1.04, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'small_prop']),
    }),
    Object.freeze({
      id: 'surface_upper_velvet_shelf',
      kind: 'surface',
      socket: 'sock_inspect_vitrine_front',
      at: Object.freeze([0.0, UPPER_SHELF_Y, 0.0]),
      clearanceM: Object.freeze([1.04, 0.5, 0.48]),
      accepts: Object.freeze(['specimen_jar', 'alchemy_crystal', 'mineral_ore', 'antique', 'small_prop']),
    }),
    Object.freeze({
      id: 'storage_drawer_left',
      kind: 'storage',
      socket: 'sock_drawer_left_front',
      node: 'drawer_collection_left',
      at: Object.freeze([toLocalX(30), toLocalY(26), 0.0]),
      slots: 2,
      accepts: Object.freeze(['specimen_jar', 'mineral_ore', 'catalog_tag', 'preservation_salt', 'curio']),
    }),
    Object.freeze({
      id: 'storage_drawer_right',
      kind: 'storage',
      socket: 'sock_drawer_right_front',
      node: 'drawer_collection_right',
      at: Object.freeze([toLocalX(65), toLocalY(26), 0.0]),
      slots: 2,
      accepts: Object.freeze(['specimen_jar', 'mineral_ore', 'catalog_tag', 'preservation_salt', 'curio']),
    }),
  ]),
});

function createPalette() {
  return {
    mahoganyDeep: paint('timber', 0x45221a),
    mahoganyWarm: paint('timber', 0x6b3526),
    mahoganyLight: paint('timber', 0x8a4b36),
    velvetCrimson: paint('timber', 0x6b1d28),
    velvetBorder: paint('timber', 0x4a121a),
    bronzeAged: paint('metal', 0x9c7634),
    brassBright: paint('metal', 0xd6ab4c),
    glassTint: 0xa6dce3,
  };
}

function buildMahoganyCredenzaBase(g, P) {
  // 1. Four carved high mahogany feet with aged-bronze shoes resting flush on Y = 0 (y = 0..12)
  for (const fx of [11, 80]) {
    for (const fz of [11, 44]) {
      g.box(fx, 0, fz, fx + 4, 12, fz + 4, P.mahoganyDeep);
      g.box(fx, 0, fz, fx + 4, 3, fz + 4, P.bronzeAged, MAT_METAL);
      g.box(fx, 4, fz, fx + 4, 4, fz + 4, P.brassBright, MAT_METAL);
    }
  }
  // Recessed lower decorative apron rails connecting feet (y = 9..12)
  g.box(15, 10, 12, 80, 12, 47, P.mahoganyDeep);

  // 2. Twin-Drawer Mahogany Collection Credenza Carcass (x = 10..85, y = 13..41, z = 11..48)
  g.box(10, 13, 11, 85, 41, 48, P.mahoganyWarm);
  // Corner vertical brass inlay strips on credenza carcass
  for (const bx of [10, 84]) {
    g.box(bx, 13, 11, bx + 1, 41, 12, P.bronzeAged, MAT_METAL);
    g.box(bx, 13, 47, bx + 1, 41, 48, P.bronzeAged, MAT_METAL);
  }
  // Center vertical divider between left & right collection drawers
  g.box(46, 13, 47, 49, 41, 49, P.mahoganyDeep);

  // Twin front collection drawer faces (`drawer_collection_left` & `drawer_collection_right`)
  for (const [dx0, dx1] of [[14, 44], [51, 81]]) {
    g.box(dx0, 17, 48, dx1, 36, 49, P.mahoganyDeep);
    g.box(dx0 + 2, 19, 49, dx1 - 2, 34, 49, P.mahoganyLight);
    const midX = Math.floor((dx0 + dx1) * 0.5);
    // Brass specimen index nameplate & circular drop-ring pull
    g.box(midX - 5, 29, 50, midX + 5, 31, 50, P.brassBright, MAT_METAL);
    g.box(midX - 2, 22, 50, midX + 2, 26, 51, P.brassBright, MAT_METAL);
    g.clearBox(midX - 1, 23, 50, midX + 1, 25, 51);
  }

  // 3. Molded Waist Counter Slab & Lower Velvet Display Floor (y = 42..45 -> surfaceTopY = 0.736m)
  g.box(8, 42, 9, 87, 44, 50, P.mahoganyDeep);
  g.box(9, 45, 10, 86, 45, 49, P.bronzeAged, MAT_METAL);
  // Plush bare crimson velvet lower display deck (strictly EMPTY, ZERO baked specimens!)
  g.box(12, 45, 13, 83, 45, 46, P.velvetCrimson);
  g.box(14, 45, 15, 81, 45, 44, P.velvetBorder);
  g.box(16, 45, 17, 79, 45, 42, P.velvetCrimson);
}

function buildGlazedBrassVitrineAndShelves(g, P, glassPanes) {
  // 1. Four-Sided Brass & Bronze Corner Vitrine Stanchions (y = 46..116)
  for (const px of [10, 83]) {
    for (const pz of [11, 46]) {
      g.box(px, 46, pz, px + 2, 116, pz + 2, P.bronzeAged, MAT_METAL);
      g.box(px, 80, pz, px + 2, 82, pz + 2, P.brassBright, MAT_METAL);
    }
  }
  // Slender central brass spine columns on West & East sides supporting upper shelf
  g.box(10, 46, 29, 11, 116, 30, P.bronzeAged, MAT_METAL);
  g.box(84, 46, 29, 85, 116, 30, P.bronzeAged, MAT_METAL);

  // 2. Upper Suspended Velvet-Lined Display Shelf (y = 80..82 -> top 1.328m; strictly EMPTY!)
  g.box(12, 80, 14, 83, 81, 45, P.mahoganyWarm);
  g.box(11, 80, 13, 84, 82, 14, P.brassBright, MAT_METAL); // rear brass shelf trim
  g.box(11, 80, 45, 84, 82, 46, P.brassBright, MAT_METAL); // front brass shelf trim
  g.box(13, 82, 15, 82, 82, 44, P.velvetCrimson); // bare crimson velvet upper shelf lining

  // 3. Rear Hinged Locked Glass Door Frame (`door_vitrine_rear`, z = 11..12, x = 13..82, y = 46..115)
  g.box(13, 46, 11, 14, 115, 12, P.brassBright, MAT_METAL); // West hinge stile
  g.box(81, 46, 11, 82, 115, 12, P.brassBright, MAT_METAL); // East latch stile
  g.box(13, 46, 11, 82, 47, 12, P.bronzeAged, MAT_METAL); // bottom rail
  g.box(13, 114, 11, 82, 115, 12, P.bronzeAged, MAT_METAL); // top rail
  // Twin brass hinges on West side & brass keyhole lockplate on East side
  g.box(12, 56, 10, 14, 60, 11, P.brassBright, MAT_METAL);
  g.box(12, 100, 10, 14, 104, 11, P.brassBright, MAT_METAL);
  g.box(79, 77, 10, 82, 84, 11, P.brassBright, MAT_METAL); // rear brass lockplate & turn-knob

  // 4. Open-Center Mahogany & Brass Crown Cornice framing Top Glazed Skylight (y = 116..121)
  g.box(8, 116, 9, 87, 119, 13, P.mahoganyDeep);
  g.box(8, 116, 46, 87, 119, 50, P.mahoganyDeep);
  g.box(8, 116, 13, 12, 119, 46, P.mahoganyDeep);
  g.box(83, 116, 13, 87, 119, 46, P.mahoganyDeep);
  // Gilded brass crown beading & 4 corner finials
  g.box(9, 119, 10, 86, 120, 12, P.brassBright, MAT_METAL);
  g.box(9, 119, 47, 86, 120, 49, P.brassBright, MAT_METAL);
  g.box(9, 119, 12, 11, 120, 47, P.brassBright, MAT_METAL);
  g.box(84, 119, 12, 86, 120, 47, P.brassBright, MAT_METAL);
  for (const fx of [9, 84]) {
    for (const fz of [10, 47]) {
      g.box(fx, 120, fz, fx + 2, 121, fz + 2, P.brassBright, MAT_METAL);
    }
  }

  // 5. Real Transparent `glassPanes` Channel (4 vitrine walls + top skylight cover = 5 panes)
  const addPane = (gx, gy, gz, rot, wCells, hCells) => {
    glassPanes.push({
      pos: [toLocalX(gx), toLocalY(gy), toLocalZ(gz)],
      rot,
      size: [+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)],
      tint: P.glassTint,
    });
  };
  addPane(47.5, 81, 47.5, [0, 0, 0], 70, 68); // Front viewing pane (+Z)
  addPane(47.5, 81, 12.0, [0, Math.PI, 0], 66, 66); // Rear hinged door pane (-Z)
  addPane(11.0, 81, 29.5, [0, -Math.PI * 0.5, 0], 34, 68); // West viewing pane (-X)
  addPane(84.5, 81, 29.5, [0, Math.PI * 0.5, 0], 34, 68); // East viewing pane (+X)
  addPane(47.5, 118, 29.5, [-Math.PI * 0.5, 0, 0], 70, 34); // Top glazed skylight lid (+Y)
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

  buildMahoganyCredenzaBase(g, P);
  buildGlazedBrassVitrineAndShelves(g, P, glassPanes);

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
  handle.glassPanes = glassPanes;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
