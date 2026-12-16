/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_mortar_dosing_desk.js
 * AT2-04 Seat 4 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_mortar_dosing_desk` - 药房研磨分剂配药桌 (Apothecary Mortar Dosing Desk).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: six-legged dark-oak compounding desk flush on Y = 0 with
 *     brass foot ferrules, bare slatted lower shelf, full rear panel, two-row brass-labeled
 *     apothecary drawer bank (articulated left & right drawer sets), inlaid white marble
 *     grinding slab with three-sided brass-stanchion spill rails, and a two-tier stepped
 *     rear glass-vial display riser.
 *  2. Zero baked pickupable goods (no baked mortar & pestle, apothecary vials, powder sachets,
 *     scales, herb baskets, or recipe books); all tools, ingredients, and vessels attach
 *     dynamically via `atomicSpec` ports.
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

export const entryId = 'c8_shop_furn_mortar_dosing_desk';

const VS = 0.016;
const DIM_X = 124;
const DIM_Y = 88;
const DIM_Z = 62;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.8; // Main marble-inlaid dosing tabletop at y = 50 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'drawer_herbs_left_slide',
    kind: 'sliding_apothecary_drawer',
    pivotMeters: [-0.42, 0.624, 0.336],
    axis: 'z',
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'drawer_reagents_right_slide',
    kind: 'sliding_apothecary_drawer',
    pivotMeters: [0.42, 0.624, 0.336],
    axis: 'z',
    travelMeters: 0.24,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '药房研磨分剂配药桌',
  nameEn: 'Apothecary Mortar Dosing Desk',
  lore: '深橡木六足药房研磨分剂配药桌，桌面镶嵌洁白大理石研磨板并围以三面黄铜护栏，后置两层阶梯式空药瓶展示搁架，台下分列八格黄铜铭牌配药小抽屉与通风条板下层架，静待摆设药臼、戥秤与试剂瓶。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.34,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'apothecary',
    'dosing_desk',
    'alchemy_station',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 20,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_herbs_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([-0.42, 0.624, 0.336]),
    }),
    Object.freeze({
      node: 'drawer_reagents_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([0.42, 0.624, 0.336]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_dosing_desk_front',
      actionId: 'compound_herbal_dose',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drawer_herbs_left',
      actionId: 'open_left_herb_drawers',
      part: 'drawer_herbs_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drawer_reagents_right',
      actionId: 'open_right_reagent_drawers',
      part: 'drawer_reagents_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_alchemy_dosing',
      kind: 'station',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      domain: 'alchemy',
    }),
    Object.freeze({
      id: 'input_raw_ingredients',
      kind: 'input',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([-0.32, SURFACE_TOP_Y, 0.08]),
      slots: 6,
      accepts: Object.freeze(['dried_herb', 'mineral_powder', 'reagent_vial', 'flower_petals']),
    }),
    Object.freeze({
      id: 'output_compounded_doses',
      kind: 'output',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([0.36, SURFACE_TOP_Y, 0.08]),
      slots: 6,
      accepts: Object.freeze(['potion_vial', 'salve_jar', 'herbal_powder', 'remedy_packet']),
    }),
    Object.freeze({
      id: 'surface_marble_grinding_slab',
      kind: 'surface',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([-0.32, SURFACE_TOP_Y, 0.08]),
      clearanceM: Object.freeze([0.72, 0.38, 0.38]),
      accepts: Object.freeze(['mortar_pestle', 'herb_bundle', 'potion_vial', 'small_prop']),
    }),
    Object.freeze({
      id: 'surface_dosing_right_desk',
      kind: 'surface',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([0.4, SURFACE_TOP_Y, 0.08]),
      clearanceM: Object.freeze([0.68, 0.38, 0.38]),
      accepts: Object.freeze(['apothecary_scale', 'recipe_ledger', 'remedy_packet', 'small_prop']),
    }),
    Object.freeze({
      id: 'display_stepped_vial_riser',
      kind: 'display',
      socket: 'sock_dosing_desk_front',
      at: Object.freeze([0.0, 1.056, -0.24]),
      clearanceM: Object.freeze([1.56, 0.24, 0.2]),
      accepts: Object.freeze(['potion_vial', 'dropper_bottle', 'salve_jar', 'reagent_vial']),
    }),
    Object.freeze({
      id: 'storage_left_herb_drawers',
      kind: 'storage',
      socket: 'sock_drawer_herbs_left',
      node: 'drawer_herbs_left',
      at: Object.freeze([-0.42, 0.624, 0.0]),
      slots: 6,
      accepts: Object.freeze(['dried_herb', 'herbal_powder', 'remedy_packet', 'flower_petals']),
    }),
    Object.freeze({
      id: 'storage_right_reagent_drawers',
      kind: 'storage',
      socket: 'sock_drawer_reagents_right',
      node: 'drawer_reagents_right',
      at: Object.freeze([0.42, 0.624, 0.0]),
      slots: 6,
      accepts: Object.freeze(['potion_vial', 'reagent_vial', 'mineral_powder', 'apothecary_tool']),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: paint('timber', 0x473321),
    oakMain: paint('timber', 0x6e5035),
    oakLight: paint('timber', 0x98724e),
    marbleSlab: paint('ashlar', 0xe8e4dc),
    marbleVein: paint('ashlar', 0xcfd4d2),
    brassGold: paint('metal', 0xd6a848),
    darkIron: paint('metal', 0x353b3a),
  };
}

function buildDeskBaseAndDrawers(g, P) {
  // Six sturdy dark-oak legs resting flush on Y = 0 with brass floor ferrules
  for (const lx of [10, 62, 114]) {
    for (const lz of [12, 48]) {
      g.box(lx - 2, 0, lz - 2, lx + 2, 45, lz + 2, P.oakDark);
      g.box(lx - 2, 0, lz - 2, lx + 2, 3, lz + 2, P.brassGold, MAT_METAL);
    }
    // Front-to-back lower stretcher rails
    g.box(lx - 1, 10, 14, lx + 1, 12, 46, P.oakMain);
  }
  // Long front & rear lower stretcher rails
  g.box(12, 10, 12, 112, 12, 14, P.oakMain);
  g.box(12, 10, 46, 112, 12, 48, P.oakMain);

  // Empty lower slatted storage shelf (y = 13; ZERO baked herb baskets!)
  for (let sx = 15; sx <= 109; sx += 5) {
    g.box(sx, 13, 14, sx + 3, 13, 46, P.oakLight);
  }

  // Under-desk apothecary drawer cabinet housing (y = 32..45, x = 9..115, z = 11..50)
  g.box(9, 32, 11, 115, 45, 50, P.oakDark);
  // 4 columns x 2 rows of brass-labeled prescription drawers on front (+Z)
  for (let col = 0; col < 4; col += 1) {
    const dx = 13 + col * 25;
    for (const dy of [34, 40]) {
      g.box(dx, dy, 50, dx + 22, dy + 4, 51, P.oakMain);
      // Brass label frame & pull knob
      g.box(dx + 7, dy + 1, 51, dx + 15, dy + 3, 52, P.brassGold, MAT_METAL);
      g.box(dx + 10, dy + 2, 52, dx + 12, dy + 2, 53, P.darkIron, MAT_METAL);
    }
  }
}

function buildMarbleTabletopAndSteppedRiser(g, P) {
  // Thick oiled dark-oak tabletop (y = 46..49 -> surfaceTopY = 0.80m, x = 6..118, z = 8..54)
  g.box(6, 46, 8, 118, 49, 54, P.oakMain);
  g.box(7, 49, 9, 117, 49, 53, P.oakLight);

  // Inlaid white marble grinding slab flush on left-center work surface (x = 16..64, z = 25..49)
  g.box(16, 48, 25, 64, 49, 49, P.marbleSlab);
  g.box(24, 49, 31, 40, 49, 32, P.marbleVein);
  g.box(44, 49, 41, 56, 49, 42, P.marbleVein);

  // Three-sided low spill-guard brass gallery rail along left, right & rear edges of tabletop
  for (const rx of [8, 116]) {
    g.box(rx, 50, 24, rx, 53, 52, P.oakDark);
    g.box(rx, 53, 24, rx, 53, 52, P.brassGold, MAT_METAL);
    for (let rz = 26; rz <= 50; rz += 8) {
      g.box(rx, 50, rz, rx, 53, rz, P.brassGold, MAT_METAL);
    }
  }

  // Rear two-tier stepped empty apothecary vial display riser (z = 10..23, y = 50..83)
  // Complete rear oak back panel
  g.box(10, 50, 10, 114, 83, 12, P.oakDark);
  // Side riser cheeks stepped from lower tier to upper tier
  for (const sx of [10, 112]) {
    g.box(sx, 50, 12, sx + 2, 65, 23, P.oakMain);
    g.box(sx, 66, 12, sx + 2, 81, 19, P.oakMain);
  }
  // Center divider upright supporting shelves
  g.box(61, 50, 12, 63, 78, 19, P.oakDark);

  // Tier 1 empty vial shelf (y = 63..65, z = 12..23) + brass retaining bar
  g.box(12, 63, 12, 112, 65, 23, P.oakLight);
  g.box(12, 67, 22, 112, 67, 22, P.brassGold, MAT_METAL);
  for (const px of [24, 48, 76, 100]) {
    g.box(px, 65, 22, px, 67, 22, P.brassGold, MAT_METAL);
  }

  // Tier 2 empty vial shelf (y = 77..79, z = 12..19) + brass retaining bar & molded crown cornice
  g.box(12, 77, 12, 112, 79, 19, P.oakLight);
  g.box(12, 81, 18, 112, 81, 18, P.brassGold, MAT_METAL);
  g.box(8, 82, 9, 116, 84, 15, P.oakDark);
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

  buildDeskBaseAndDrawers(g, P);
  buildMarbleTabletopAndSteppedRiser(g, P);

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
