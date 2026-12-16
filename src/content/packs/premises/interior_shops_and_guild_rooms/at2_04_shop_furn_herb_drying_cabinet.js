/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_herb_drying_cabinet.js
 * AT2-04 Seat 2 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_herb_drying_cabinet` - 药房百草抽屉晾干柜 (Apothecary Hundred-Drawer Herb Drying Cabinet).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: cherry-wood & dark-oak tall apothecary cabinet with a lower
 *     12-drawer hundred-herb base fitted with brass pull rings and label holders, a bare middle
 *     compounding wood counter deck, and an upper ventilated shade-drying chamber housing three
 *     bare bamboo-slatted pull-out drying screens behind twin fine copper-mesh louvered doors.
 *  2. Zero baked loose items (no baked herb bundles, dried flowers, glass potion vials, or
 *     mortars); all fresh/dried herbs and apothecary tools attach dynamically via `atomicSpec`
 *     ports (`station`, `input`, `output`, `surface`, `display`, `door`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 16`,
 *     exact `surfaceTopY = 0.944`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and `kineticParts = []` with door/drawer specs in `kineticMetadata`.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_herb_drying_cabinet';

const VS = 0.016;
const DIM_X = 96;
const DIM_Y = 132;
const DIM_Z = 52;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.944; // y = 59 * 0.016m (middle flat compounding wood counter deck)

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'door_drying_left_hinge',
    kind: 'copper_mesh_cabinet_door',
    pivotMeters: Object.freeze([-0.64, 1.46, 0.2]),
    axis: 'y',
    amplitudeDeg: 105.0,
  }),
  Object.freeze({
    id: 'door_drying_right_hinge',
    kind: 'copper_mesh_cabinet_door',
    pivotMeters: Object.freeze([0.64, 1.46, 0.2]),
    axis: 'y',
    amplitudeDeg: -105.0,
  }),
  Object.freeze({
    id: 'drawer_herb_bank_left_slide',
    kind: 'apothecary_drawer_bank',
    pivotMeters: Object.freeze([-0.32, 0.48, 0.28]),
    axis: 'z',
    travelMeters: 0.28,
  }),
  Object.freeze({
    id: 'drawer_herb_bank_right_slide',
    kind: 'apothecary_drawer_bank',
    pivotMeters: Object.freeze([0.32, 0.48, 0.28]),
    axis: 'z',
    travelMeters: 0.28,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '药房百草抽屉晾干柜',
  nameEn: 'Apothecary Hundred-Drawer Herb Drying Cabinet',
  lore: '樱桃木与深橡木榫卯药房高柜，上层为双开细铜网透气门阴干柜腔，内置三层空竹编抽拉晾筛；中层为平直配药木台面；下层排列十二格带黄铜拉环与铭牌框的百子药屉。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 2.08,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'apothecary',
    'herbalism',
    'storage_chest',
    'herb_cabinet',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 32,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_drying_left',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([0, 1.85]),
      pivot: Object.freeze([-0.64, 1.46, 0.2]),
    }),
    Object.freeze({
      node: 'door_drying_right',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([-1.85, 0]),
      pivot: Object.freeze([0.64, 1.46, 0.2]),
    }),
    Object.freeze({
      node: 'drawer_herb_bank_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([-0.32, 0.48, 0.28]),
    }),
    Object.freeze({
      node: 'drawer_herb_bank_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([0.32, 0.48, 0.28]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cabinet_front',
      actionId: 'sort_dried_herbs',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.5 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drying_door_left',
      actionId: 'toggle_drying_cabinet_door',
      part: 'door_drying_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drying_door_right',
      actionId: 'toggle_drying_cabinet_door',
      part: 'door_drying_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_herb_drawers_left',
      actionId: 'access_apothecary_drawers',
      part: 'drawer_herb_bank_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_herb_drawers_right',
      actionId: 'access_apothecary_drawers',
      part: 'drawer_herb_bank_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_herbalism',
      kind: 'station',
      socket: 'sock_cabinet_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.22]),
      domain: 'herbalism',
    }),
    Object.freeze({
      id: 'input_fresh_herbs',
      kind: 'input',
      socket: 'sock_cabinet_front',
      at: Object.freeze([-0.28, 1.44, 0.0]),
      slots: 4,
      accepts: Object.freeze(['fresh_herb', 'wildflower', 'medicinal_root', 'tea_leaf']),
    }),
    Object.freeze({
      id: 'output_dried_herbs',
      kind: 'output',
      socket: 'sock_cabinet_front',
      at: Object.freeze([0.28, 1.44, 0.0]),
      slots: 4,
      accepts: Object.freeze(['dried_herb', 'pressed_flower', 'herb_powder', 'tea_blend']),
    }),
    Object.freeze({
      id: 'surface_compounding_deck',
      kind: 'surface',
      socket: 'sock_cabinet_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.24]),
      clearanceM: Object.freeze([1.24, 0.26, 0.26]),
      accepts: Object.freeze(['mortar_pestle', 'herb_bundle', 'apothecary_vial', 'balance_scale', 'recipe_scroll']),
    }),
    Object.freeze({
      id: 'display_drying_trays',
      kind: 'display',
      socket: 'sock_cabinet_front',
      at: Object.freeze([0.0, 1.44, 0.0]),
      clearanceM: Object.freeze([1.18, 0.86, 0.44]),
      accepts: Object.freeze(['fresh_herb', 'dried_herb', 'herb_bundle', 'wildflower']),
    }),
    Object.freeze({
      id: 'door_drying_left',
      kind: 'door',
      socket: 'sock_drying_door_left',
      node: 'door_drying_left',
      at: Object.freeze([-0.32, 1.46, 0.2]),
    }),
    Object.freeze({
      id: 'door_drying_right',
      kind: 'door',
      socket: 'sock_drying_door_right',
      node: 'door_drying_right',
      at: Object.freeze([0.32, 1.46, 0.2]),
    }),
    Object.freeze({
      id: 'storage_herb_drawers_left',
      kind: 'storage',
      socket: 'sock_herb_drawers_left',
      node: 'drawer_herb_bank_left',
      at: Object.freeze([-0.32, 0.48, 0.22]),
      slots: 8,
      accepts: Object.freeze(['dried_herb', 'fresh_herb', 'medicinal_root', 'herb_powder', 'seed_packet', 'apothecary_vial']),
    }),
    Object.freeze({
      id: 'storage_herb_drawers_right',
      kind: 'storage',
      socket: 'sock_herb_drawers_right',
      node: 'drawer_herb_bank_right',
      at: Object.freeze([0.32, 0.48, 0.22]),
      slots: 8,
      accepts: Object.freeze(['dried_herb', 'fresh_herb', 'medicinal_root', 'herb_powder', 'seed_packet', 'apothecary_vial']),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: (_x, y) => ((y >> 4) & 1 ? 0x4b3320 : 0x3f2a1a),
    cherryMain: (_x, y) => ((y >> 4) & 1 ? 0x7b4530 : 0x6e3d2a),
    cherryWarm: 0x8e543b,
    bambooScreen: (x) => ((x >> 2) & 1 ? 0xcba662 : 0xba9655),
    copperMesh: 0xb86f3e,
    brassPull: 0xd6a645,
    brassPlate: 0xe3ba62,
  };
}

function buildLowerDrawerBaseAndDeck(g, P) {
  // Molded dark-oak plinth base resting flush on Y = 0 (y = 0..6, x = 6..90, z = 6..44)
  g.box(6, 0, 6, 90, 6, 44, P.oakDark, MAT_WOOD);
  // Corner brass plinth scuff guards
  g.box(5, 0, 41, 9, 4, 45, P.brassPull, MAT_METAL);
  g.box(87, 0, 41, 91, 4, 45, P.brassPull, MAT_METAL);

  // Lower apothecary carcass enclosing the hundred-herb drawer bank (y = 7..54)
  g.box(6, 7, 6, 90, 54, 43, P.oakDark, MAT_WOOD);

  // 3 rows x 4 columns = 12 sculpted cherry-wood apothecary drawers with brass rings & label plates
  const colXs = [10, 30, 50, 70];
  const rowYs = [9, 24, 39];
  for (const ry of rowYs) {
    for (const cx of colXs) {
      // Recessed cherry-wood drawer face (17w x 12h)
      g.box(cx, ry, 42, cx + 16, ry + 12, 44, P.cherryMain, MAT_WOOD);
      g.box(cx + 1, ry + 1, 44, cx + 15, ry + 11, 44, P.cherryWarm, MAT_WOOD);
      // Upper brass herb-variety nameplate frame
      g.box(cx + 4, ry + 8, 44, cx + 12, ry + 10, 45, P.brassPlate, MAT_METAL);
      // Lower brass pull ring handle
      g.box(cx + 7, ry + 3, 44, cx + 9, ry + 5, 45, P.brassPull, MAT_METAL);
    }
  }

  // Middle projecting flat compounding wood counter deck (y = 55..58 -> top flush at 59 * 0.016 = 0.944m)
  g.box(4, 55, 6, 92, 58, 48, P.oakDark, MAT_WOOD);
  g.box(6, 58, 8, 90, 58, 46, P.cherryWarm, MAT_WOOD);
  // Slim brass front edge band along compounding deck
  g.box(4, 56, 48, 92, 58, 48, P.brassPull, MAT_METAL);
}

function buildUpperDryingChamberAndMeshDoors(g, P, coarse) {
  // Upper shade-drying cabinet carcass (y = 59..124, x = 6..90, z = 6..38)
  // Back wall, outer side walls, and central vertical mullion divider
  g.box(6, 59, 6, 90, 124, 8, P.oakDark, MAT_WOOD);
  g.box(6, 59, 6, 9, 124, 38, P.cherryMain, MAT_WOOD);
  g.box(87, 59, 6, 90, 124, 38, P.cherryMain, MAT_WOOD);
  g.box(47, 59, 8, 49, 124, 37, P.oakDark, MAT_WOOD);

  // Molded crown cornice & top cap (y = 124..129)
  g.box(4, 124, 5, 92, 127, 40, P.oakDark, MAT_WOOD);
  g.box(6, 127, 6, 90, 129, 39, P.cherryMain, MAT_WOOD);
  g.box(4, 125, 40, 92, 126, 41, P.brassPull, MAT_METAL);

  // Three tiers of bare pull-out bamboo-slatted drying screens inside the hollow chamber (ZERO baked herbs!)
  const screenYs = [74, 90, 106];
  const slatStep = coarse ? 6 : 4;
  for (const sy of screenYs) {
    // Left & right interior wall cleats
    g.box(10, sy - 1, 9, 11, sy, 35, P.oakDark, MAT_WOOD);
    g.box(45, sy - 1, 9, 46, sy, 35, P.oakDark, MAT_WOOD);
    g.box(50, sy - 1, 9, 51, sy, 35, P.oakDark, MAT_WOOD);
    g.box(85, sy - 1, 9, 86, sy, 35, P.oakDark, MAT_WOOD);

    // Left bay bare bamboo screen frame + ventilated slats
    g.box(11, sy, 10, 45, sy + 1, 11, P.cherryWarm, MAT_WOOD);
    g.box(11, sy, 34, 45, sy + 1, 35, P.cherryWarm, MAT_WOOD);
    for (let sx = 12; sx <= 44; sx += slatStep) {
      g.box(sx, sy, 11, Math.min(44, sx + 1), sy, 34, P.bambooScreen, MAT_WOOD);
    }

    // Right bay bare bamboo screen frame + ventilated slats
    g.box(51, sy, 10, 85, sy + 1, 11, P.cherryWarm, MAT_WOOD);
    g.box(51, sy, 34, 85, sy + 1, 35, P.cherryWarm, MAT_WOOD);
    for (let sx = 52; sx <= 84; sx += slatStep) {
      g.box(sx, sy, 11, Math.min(84, sx + 1), sy, 34, P.bambooScreen, MAT_WOOD);
    }
  }

  // Twin Hinged Copper-Mesh Ventilated Doors (z = 37..38, y = 60..122)
  const doorBays = [
    { x0: 10, x1: 46, hingeX: 10, latchX: 44 },
    { x0: 50, x1: 86, hingeX: 86, latchX: 52 },
  ];
  const meshStep = coarse ? 6 : 4;
  for (const D of doorBays) {
    // Dark-oak perimeter door frame stiles & rails
    g.box(D.x0, 60, 37, D.x0 + 3, 122, 38, P.oakDark, MAT_WOOD);
    g.box(D.x1 - 3, 60, 37, D.x1, 122, 38, P.oakDark, MAT_WOOD);
    g.box(D.x0, 60, 37, D.x1, 63, 38, P.oakDark, MAT_WOOD);
    g.box(D.x0, 119, 37, D.x1, 122, 38, P.oakDark, MAT_WOOD);
    // Mid horizontal rail stiffening the copper mesh
    g.box(D.x0 + 3, 90, 37, D.x1 - 3, 92, 38, P.cherryMain, MAT_WOOD);

    // Fine copper-mesh ventilation lattice inside open door windows
    for (let mx = D.x0 + 5; mx <= D.x1 - 5; mx += meshStep) {
      g.box(mx, 64, 37, mx, 89, 37, P.copperMesh, MAT_METAL);
      g.box(mx, 93, 37, mx, 118, 37, P.copperMesh, MAT_METAL);
    }
    for (let my = 67; my <= 116; my += meshStep) {
      if (my >= 89 && my <= 93) continue;
      g.box(D.x0 + 4, my, 37, D.x1 - 4, my, 37, P.copperMesh, MAT_METAL);
    }

    // Brass barrel hinges & central door latch handle
    g.box(D.hingeX, 68, 38, D.hingeX + 1, 72, 39, P.brassPull, MAT_METAL);
    g.box(D.hingeX, 110, 38, D.hingeX + 1, 114, 39, P.brassPull, MAT_METAL);
    g.box(D.latchX, 88, 38, D.latchX + 1, 94, 39, P.brassPlate, MAT_METAL);
  }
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
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const coarse = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildLowerDrawerBaseAndDeck(g, P);
  buildUpperDryingChamberAndMeshDoors(g, P, coarse);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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
