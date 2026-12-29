/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_vented_bread_hamper.js
 * Phase 2 (S2_PHASE2) Wave P2A04 Seat neon02 — Atomic Host Remaster:
 * `c10_urb_vented_bread_hamper` (透气柳编面包大筐 / Bakery Vented Willow Bread Hamper)
 *
 * Pure empty neighborhood-bakery moisture-proof timber-framed woven willow bread hamper host:
 * - Four tarred-oak moisture skid feet & elevated beechwood ventilated base frame flush at Y = 0
 * - Interwoven vented willow/rattan hamper walls with leather corner guards & truly hollowed cavity via g.clear/g.clearBox
 * - Twin braided hemp-rope side carry handles anchored in wrought-iron eyelets
 * - Rear leather-strap hinged half-open ventilated thermal lid with carved airflow slats
 * - Front iron-framed bakery wooden nameplate plaque
 * - Strictly ZERO baked loaves, baguettes, wheat ears, linen napkins, jam jars, or flour sacks
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_vented_bread_hamper';

const VOXEL_SIZE_METERS = 0.012;
const GRID_SX = 80;
const GRID_SY = 68;
const GRID_SZ = 60;
const CAVITY_FLOOR_Y = 0.204;
const RIM_TOP_Y = 0.54;

const P = Object.freeze({
  tarredOak: paint('timber', 0x3b2618),
  darkWood: paint('timber', 0x624022),
  beechWood: paint('timber', 0x996d3f),
  willowDark: paint('thatch', 0x8f6635),
  willowLight: paint('thatch', 0xb88f54),
  hempRope: paint('silk', 0xc7a770),
  leatherStrap: paint('timber', 0x52301b),
  plaqueFace: paint('endgrain', 0xdbc398),
  ironDark: paint('metal', 0x2d2c30),
  ironMid: paint('metal', 0x4f5259),
  brassBuckle: paint('metal', 0xd1a23a),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  name: '透气柳编面包大筐',
  nameEn: 'Bakery Vented Willow Bread Hamper',
  lore: '烘焙街坊专用的防潮木框加厚藤条透气面包大筐，四角防潮垫木承托镂空柳编筐腔，两侧配麻绳编织提把，后沿以皮扣铰链半掀透气温控筐盖，前壁嵌烘焙铺木牌。',
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'vented_bread_hamper',
  appearanceSignature: 'empty_vented_willow_bread_hamper_hinged_lid_rope_handles_plaque',
  rarityTier: 1,
  sculptArchetype: 'vented_bread_hamper',
  functionalSlotType: 'display_shelf',
  footprintW: 1,
  footprintD: 1,
  purchaseCostGp: 22,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'store_bakery_bread_hamper',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'bakery', 'bread_hamper', 'storage', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'vented_thermal_lid',
    label: 'Rear Leather-Hinged Vented Thermal Lid',
    motion: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    angleRad: -0.95,
  }),
  Object.freeze({
    id: 'front_buckle_latches',
    label: 'Twin Leather Buckle Latches',
    motion: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_bread_hamper',
  functionalSlotType: 'display_shelf',
  footprintW: 1,
  footprintD: 1,
  surfaceTopY: RIM_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'bread_hamper',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('hamper_front', 'open_bread_hamper', [0, 0, 0.72], [0, 0, 0.5], [0, 0, 0.8], Math.PI),
    makeSocket('bakery_plaque_face', 'read_text', [0, 0, 0.68], [0, 0, 0.48], [0, 0, 0.76], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_cavity_left',
      kind: 'storage',
      socket: 'hamper_front',
      at: Object.freeze([-0.14, 0.22, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['baked_bread', 'baguette', 'round_loaf', 'pastry_roll', 'linen_cloth']),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_cavity_right',
      kind: 'storage',
      socket: 'hamper_front',
      at: Object.freeze([0.14, 0.22, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['baked_bread', 'baguette', 'round_loaf', 'pastry_roll', 'linen_cloth']),
      slots: 6,
    }),
    Object.freeze({
      id: 'display_loaf_bay_left',
      kind: 'display',
      socket: 'hamper_front',
      at: Object.freeze([-0.14, CAVITY_FLOOR_Y, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['baked_bread', 'baguette', 'round_loaf', 'pastry_roll', 'wheat_sheaf', 'bread', 'pastry', 'loaf', 'herb_bundle']),
      clearanceM: Object.freeze([0.24, 0.36, 0.3]),
    }),
    Object.freeze({
      id: 'display_loaf_bay_right',
      kind: 'display',
      socket: 'hamper_front',
      at: Object.freeze([0.14, CAVITY_FLOOR_Y, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['baked_bread', 'baguette', 'round_loaf', 'pastry_roll', 'wheat_sheaf', 'bread', 'pastry', 'loaf', 'herb_bundle']),
      clearanceM: Object.freeze([0.24, 0.36, 0.3]),
    }),
    Object.freeze({
      id: 'surface_front_rim',
      kind: 'surface',
      socket: 'hamper_front',
      at: Object.freeze([0, RIM_TOP_Y, 0.19]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['bakery_tongs', 'jam_jar', 'linen_cloth', 'price_tag', 'cup', 'mug', 'small_prop']),
      clearanceM: Object.freeze([0.42, 0.22, 0.14]),
    }),
    Object.freeze({
      id: 'text_bakery_plaque',
      kind: 'text',
      socket: 'bakery_plaque_face',
      at: Object.freeze([0, 0.312, 0.252]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function walkNodes(root, fn) {
  if (!root) return;
  fn(root);
  if (Array.isArray(root.children)) {
    for (const child of root.children) walkNodes(child, fn);
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D) return;
  let minY = Infinity;
  let maxY = -Infinity;
  walkNodes(handle.object3D, (node) => {
    const pos = node.geometry?.attributes?.position;
    const arr = pos?.array;
    if (!arr || !arr.length) return;
    for (let i = 1; i < arr.length; i += 3) {
      const y = arr[i];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  });
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    walkNodes(handle.object3D, (node) => {
      const pos = node.geometry?.attributes?.position;
      const arr = pos?.array;
      if (!arr || !arr.length) return;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= minY;
      }
      pos.needsUpdate = true;
      node.geometry.computeBoundingBox?.();
      node.geometry.computeBoundingSphere?.();
    });
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = Number((maxY - minY).toFixed(4));
    }
  } else if (handle.bounds?.min) {
    handle.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Four moisture-proof tarred-oak skid feet & mortised beechwood base frame flush at Y = 0
  const footCoords = [
    [10, 10],
    [64, 10],
    [10, 44],
    [64, 44],
  ];
  for (const [fx, fz] of footCoords) {
    // Moisture-proof skid block flush at y = 0..3
    g.box(fx, 0, fz, fx + 6, 3, fz + 6, P.tarredOak, 'timber');
    // Beechwood stand leg rising to base deck (y = 4..12)
    g.box(fx + 1, 4, fz + 1, fx + 5, 12, fz + 5, P.darkWood, 'timber');
    if (isHighDetail) {
      g.box(fx, 10, fz, fx + 6, 11, fz + 6, P.ironDark, 'forged_metal');
    }
  }

  // Lower perimeter stretchers & slatted moisture-proof wooden base frame (y = 5..14)
  g.box(15, 5, 11, 65, 7, 14, P.beechWood, 'timber');
  g.box(15, 5, 46, 65, 7, 49, P.beechWood, 'timber');
  g.box(11, 5, 15, 14, 7, 45, P.beechWood, 'timber');
  g.box(66, 5, 15, 69, 7, 45, P.beechWood, 'timber');
  // Base deck frame rim (y = 11..14)
  g.box(10, 11, 10, 70, 14, 50, P.beechWood, 'timber');
  // Ventilated bottom floor slats inside frame (carve narrow airflow slots at LOD0)
  if (isHighDetail) {
    for (let vz = 18; vz <= 42; vz += 6) {
      g.clearBox(18, 11, vz, 62, 14, vz + 1);
    }
  }

  // 2. Interwoven willow & rattan hamper body (x = 12..68, y = 15..44, z = 12..48)
  // Build outer shell first, then truly hollow out the interior cavity with g.clearBox / g.clear
  g.box(12, 15, 12, 68, 43, 48, P.willowLight, 'thatch');
  // Alternating dark-willow woven bands around hamper walls
  for (let wy = 16; wy <= 41; wy += 3) {
    g.box(12, wy, 12, 68, wy, 48, P.willowDark, 'thatch');
  }
  if (isHighDetail) {
    // Vertical willow warp ribs around the perimeter for realistic woven texture
    for (let rx = 16; rx <= 64; rx += 6) {
      g.box(rx, 15, 12, rx + 1, 42, 13, P.willowDark, 'thatch');
      g.box(rx, 15, 47, rx + 1, 42, 48, P.willowDark, 'thatch');
    }
    for (let rz = 16; rz <= 44; rz += 6) {
      g.box(12, 15, rz, 13, 42, rz + 1, P.willowDark, 'thatch');
      g.box(67, 15, rz, 68, 42, rz + 1, P.willowDark, 'thatch');
    }
  }

  // Truly hollow out the spacious empty hamper cavity (interior y = 17..45)
  g.clearBox(16, 17, 16, 64, 45, 44);
  // Interior slatted wooden warming floor grate (y = 15..16)
  g.box(16, 15, 16, 64, 16, 44, P.beechWood, 'endgrain');
  if (isHighDetail) {
    for (let iz = 20; iz <= 40; iz += 5) {
      g.clearBox(18, 16, iz, 62, 16, iz);
    }
  }

  // Carve real breathable lattice ventilation slots through mid-walls using g.clear(...)
  if (isHighDetail) {
    for (let vy = 22; vy <= 36; vy += 3) {
      for (let vx = 18; vx <= 62; vx += 4) {
        // Skip front plaque footprint (x = 26..54, y = 20..32)
        const inPlaque = vx >= 26 && vx <= 54 && vy >= 20 && vy <= 32;
        if (!inPlaque) {
          g.clear(vx, vy, 46);
          g.clear(vx, vy, 47);
          g.clear(vx, vy, 48);
        }
        g.clear(vx, vy, 12);
        g.clear(vx, vy, 13);
        g.clear(vx, vy, 14);
      }
      for (let vz = 18; vz <= 42; vz += 4) {
        g.clear(12, vy, vz);
        g.clear(13, vy, vz);
        g.clear(14, vy, vz);
        g.clear(66, vy, vz);
        g.clear(67, vy, vz);
        g.clear(68, vy, vz);
      }
    }
  }

  // Reinforced brown leather vertical corner guards & thick rolled beech/rattan rim (y = 43..45)
  for (const [cx, cz] of [
    [12, 12],
    [65, 12],
    [12, 45],
    [65, 45],
  ]) {
    g.box(cx, 15, cz, cx + 3, 43, cz + 3, P.leatherStrap, 'fur');
    if (isHighDetail) {
      for (let by = 18; by <= 40; by += 7) {
        g.set(cx + 1, by, cz === 12 ? 12 : 48, P.brassBuckle, 'brass');
      }
    }
  }
  // Thick rolled top hamper rim (y = 43..45, hollow center)
  g.box(11, 43, 11, 69, 45, 49, P.beechWood, 'timber');
  g.clearBox(16, 43, 16, 64, 46, 44);

  // 3. Twin braided hemp-rope side carry handles anchored in wrought-iron eyelets
  for (const side of [-1, 1]) {
    const wallX = side < 0 ? 11 : 69;
    const outX = side < 0 ? 7 : 73;
    // Twin iron mounting eyelets on hamper side wall
    g.box(wallX, 32, 22, wallX, 35, 25, P.ironDark, 'forged_metal');
    g.box(wallX, 32, 35, wallX, 35, 38, P.ironDark, 'forged_metal');
    if (isHighDetail) {
      g.set(wallX, 33, 23, P.brassBuckle, 'brass');
      g.set(wallX, 33, 36, P.brassBuckle, 'brass');
    }
    // Curved braided hemp-rope loop handle
    strand(
      g,
      [
        [wallX, 33, 24],
        [outX, 30, 26],
        [outX, 29, 30],
        [outX, 30, 34],
        [wallX, 33, 36],
      ],
      P.hempRope,
      1,
      'fabric'
    );
  }

  // 4. Rear leather-strap hinged half-open ventilated thermal lid (y = 44..64, z = 12..30)
  // Twin rear leather hinge straps with brass rivets
  for (const hx of [23, 54]) {
    g.box(hx, 39, 10, hx + 3, 47, 13, P.leatherStrap, 'fur');
    if (isHighDetail) {
      g.set(hx + 1, 41, 10, P.brassBuckle, 'brass');
      g.set(hx + 1, 45, 10, P.brassBuckle, 'brass');
    }
  }
  // Slanted half-open wooden-framed wicker lid pitched upward from rear rim
  for (let h = 0; h <= 18; h += 1) {
    const ly = 45 + h;
    const lz = 12 + Math.round(h * 0.85);
    const isOuterFrame = h <= 2 || h >= 16;
    if (isOuterFrame) {
      g.box(12, ly, lz, 68, ly + 1, lz + 2, P.beechWood, 'timber');
    } else {
      // Side stiles of lid frame
      g.box(12, ly, lz, 15, ly + 1, lz + 2, P.beechWood, 'timber');
      g.box(65, ly, lz, 68, ly + 1, lz + 2, P.beechWood, 'timber');
      // Center wooden divider bar
      g.box(39, ly, lz, 41, ly + 1, lz + 2, P.darkWood, 'timber');
      // Ventilated woven willow lid slats (leave airflow gaps every 3rd step at LOD0)
      if (!isHighDetail || h % 3 !== 1) {
        g.box(16, ly, lz, 38, ly, lz + 1, h % 2 === 0 ? P.willowLight : P.willowDark, 'thatch');
        g.box(42, ly, lz, 64, ly, lz + 1, h % 2 === 0 ? P.willowLight : P.willowDark, 'thatch');
      }
    }
  }
  // Twin unfastened brass-buckled leather latch tabs at front lip of open lid
  for (const bx of [24, 54]) {
    g.box(bx, 62, 27, bx + 2, 65, 30, P.leatherStrap, 'fur');
    g.box(bx, 63, 29, bx + 2, 64, 31, P.brassBuckle, 'brass');
  }

  // 5. Front iron-framed bakery wooden nameplate plaque (x = 27..53, y = 21..31, z = 48..51)
  g.box(27, 21, 48, 53, 31, 49, P.ironDark, 'forged_metal');
  g.box(29, 22, 49, 51, 30, 51, P.plaqueFace, 'endgrain');
  if (isHighDetail) {
    g.set(28, 22, 49, P.brassBuckle, 'brass');
    g.set(52, 22, 49, P.brassBuckle, 'brass');
    g.set(28, 30, 49, P.brassBuckle, 'brass');
    g.set(52, 30, 49, P.brassBuckle, 'brass');
    g.box(30, 23, 51, 50, 23, 51, P.beechWood, 'timber');
    g.box(30, 29, 51, 50, 29, 51, P.beechWood, 'timber');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}
