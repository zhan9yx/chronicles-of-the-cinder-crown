/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_larder_waxed_cheese_cured_ham_rack.js
 * Phase 2 Atomic Voxel Mastercraft Host — Cellar Larder Waxed Cheese & Cured Ham Rack (`c5_furn_larder_waxed_cheese_cured_ham_rack`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Four moisture-proof cut bluestone footing blocks grounded flush on Y = 0 with forged-iron post shoes.
 *   - Heavy smoked-oak corner uprights with diagonal X-bracing and forged-iron gusset plates for open cellar airflow.
 *   - Twin lower tiers of ventilated slatted spruce cheese-aging shelves with front roll-stop lips.
 *   - Mid-level solid oak staging/portioning tray (surfaceTopY = 0.864m) with carved brine drainage groove (`g.clear`).
 *   - Top heavy crown beam with twin suspended wrought-iron hanging rails and 6 empty S-shaped meat hooks.
 *   - Zero baked cheese wheels, cured hams, sausage links, spice baskets, salt jars, or cutting boards.
 */

import {
  grid,
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_larder_waxed_cheese_cured_ham_rack';

const VS = 0.016;
const SX = 90;
const SY = 118;
const SZ = 40;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  bluestone: paint('ashlar', 0x626a73),
  bluestoneDark: paint('ashlar', 0x484f57),
  bluestoneLight: paint('ashlar', 0x7b848e),
  oakDark: paint('timber', 0x452f1e),
  oakMain: paint('timber', 0x6b4a2e),
  oakWarm: paint('timber', 0x855e3c),
  spruceSlat: paint('timber', 0xb08a5b),
  forgedIron: paint('metal', 0x2c2826),
  ironHighlight: paint('metal', 0x47423e),
  brassDark: paint('metal', 0x8c6824),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const spec = Object.freeze({
  id: entryId,
  name: '储藏室蜡封奶酪与熏火腿架',
  nameEn: 'Cellar Larder Waxed Cheese and Cured Ham Rack',
  packId: 'pack_c1_furnishings_interior_fixtures',
  familyId: 'c5_family_larder_and_cellar_racks',
  variantId: 'larder_waxed_cheese_cured_ham_rack',
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  defaultPolityId: 'neutral_steppe_nomad_khanate',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(4), y: 0, z: wz(5) }),
    max: Object.freeze({ x: wx(86), y: wy(114), z: wz(35) }),
  }),
  lore: '地窖与储藏室专用的防潮青石脚通风烟熏橡木冷储架，四角重型立柱配侧向斜撑，下设双层镂空云杉条板奶酪熟成架，中层为带沥水细槽的平直切配托板，顶梁悬双道重型熟铁吊杆与六枚空置肉钩。',
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'larder',
    'cheese_rack',
    'meat_hooks',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(35) + 0.28);
const FRONT_APP_Z = round4(wz(35) + 0.64);
const TRAY_TOP_Y = wy(54);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_larder_front',
    actionId: 'retrieve_larder_provisions',
    role: 'storage',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_larder_left',
    actionId: 'hang_cured_provisions',
    role: 'display',
    contact: [wx(24), 0, FRONT_Z],
    approach: [wx(24), 0, FRONT_APP_Z],
    exit: [wx(24), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_larder_right',
    actionId: 'hang_cured_provisions',
    role: 'display',
    contact: [wx(66), 0, FRONT_Z],
    approach: [wx(66), 0, FRONT_APP_Z],
    exit: [wx(66), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  supportsClutter: true,
  surfaceTopY: TRAY_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'mid_portioning_tray_rect',
      x: 0,
      y: TRAY_TOP_Y,
      z: wz(21),
      hx: round4(34 * VS),
      hz: round4(12 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'larder_aging_rack',
    slots: 18,
    capacityKg: 140,
    ventilated: true,
    acceptsTags: Object.freeze([
      'cheese_wheel',
      'cured_ham',
      'sausage_link',
      'spice_basket',
      'salt_crock',
      'dried_provisions',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'wrought_iron_meat_hooks',
      label: '顶层熟铁吊杆 S 形肉钩排',
      kind: 'pivot_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(105), 0]),
      note: '静态单网格宿主，肉钩微摆参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['wrought_iron_meat_hooks']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 3,
    storageSlotCapacity: 18,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cheese_aging_tier_lower',
      kind: 'storage',
      socket: 'socket_larder_front',
      at: Object.freeze([0, wy(16), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'cheese_wheel',
        'spice_basket',
        'salt_crock',
        'dried_provisions',
      ]),
    }),
    Object.freeze({
      id: 'cheese_aging_tier_upper',
      kind: 'storage',
      socket: 'socket_larder_front',
      at: Object.freeze([0, wy(36), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'cheese_wheel',
        'spice_basket',
        'salt_crock',
        'dried_provisions',
      ]),
    }),
    Object.freeze({
      id: 'cured_meat_rail_storage',
      kind: 'storage',
      socket: 'socket_larder_front',
      at: Object.freeze([0, wy(98), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'cured_ham',
        'sausage_link',
        'smoked_meat',
        'herb_bundle',
      ]),
    }),
    Object.freeze({
      id: 'mid_staging_tray_surface',
      kind: 'surface',
      socket: 'socket_larder_front',
      at: Object.freeze([0, TRAY_TOP_Y, wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'cheese_wheel',
        'cutting_board',
        'salt_crock',
        'cleaver',
        'spice_basket',
      ]),
      clearanceM: Object.freeze([1.08, 0.44, 0.38]),
    }),
    Object.freeze({
      id: 'meat_hook_display_left',
      kind: 'display',
      socket: 'socket_larder_left',
      at: Object.freeze([wx(24), wy(98), wz(26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'cured_ham',
        'sausage_link',
        'smoked_meat',
        'herb_bundle',
      ]),
      clearanceM: Object.freeze([0.32, 0.62, 0.28]),
    }),
    Object.freeze({
      id: 'meat_hook_display_center',
      kind: 'display',
      socket: 'socket_larder_front',
      at: Object.freeze([wx(45), wy(98), wz(26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'cured_ham',
        'sausage_link',
        'smoked_meat',
        'herb_bundle',
      ]),
      clearanceM: Object.freeze([0.32, 0.62, 0.28]),
    }),
    Object.freeze({
      id: 'meat_hook_display_right',
      kind: 'display',
      socket: 'socket_larder_right',
      at: Object.freeze([wx(66), wy(98), wz(26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'cured_ham',
        'sausage_link',
        'smoked_meat',
        'herb_bundle',
      ]),
      clearanceM: Object.freeze([0.32, 0.62, 0.28]),
    }),
  ]),
});

/**
 * Stamps a ventilated slatted spruce shelf tier framed by smoked-oak perimeter rails.
 */
function buildSlattedCheeseShelf(g, yShelf) {
  // Front & rear oak ledger beams
  g.box(10, yShelf - 2, 8, 80, yShelf, 11, P.oakDark, 'timber');
  g.box(10, yShelf - 2, 29, 80, yShelf, 32, P.oakDark, 'timber');
  // Side oak support cleats
  g.box(9, yShelf - 2, 8, 12, yShelf, 32, P.oakMain, 'timber');
  g.box(78, yShelf - 2, 8, 81, yShelf, 32, P.oakMain, 'timber');
  // Ventilated spruce aging slats with open airflow gaps between slats
  for (let sx = 12; sx <= 76; sx += 5) {
    g.box(sx, yShelf, 8, sx + 3, yShelf + 2, 32, P.spruceSlat, 'timber');
  }
  // Low front & rear cheese-wheel roll-stop strips
  g.box(12, yShelf + 2, 8, 78, yShelf + 3, 10, P.oakWarm, 'timber');
  g.box(12, yShelf + 2, 30, 78, yShelf + 3, 32, P.oakWarm, 'timber');
}

/**
 * Stamps a heavy wrought-iron S-shaped meat hook hanging cleanly from a horizontal iron rail.
 */
function stampMeatHook(g, hx, hz, yRail) {
  // Upper collar loop over the rail
  g.box(hx, yRail, hz - 1, hx + 2, yRail + 3, hz + 2, P.ironHighlight, 'forged_metal');
  // Vertical shank dropping downward
  g.box(hx, yRail - 7, hz, hx + 2, yRail, hz + 1, P.forgedIron, 'forged_metal');
  // Curved upturned lower hook barb
  g.box(hx, yRail - 8, hz, hx + 2, yRail - 7, hz + 3, P.forgedIron, 'forged_metal');
  g.box(hx, yRail - 7, hz + 2, hx + 2, yRail - 5, hz + 3, P.ironHighlight, 'forged_metal');
}

/**
 * Aligns all buffer vertex Y coordinates and bounding boxes so the bottom sits flush on Y = 0.
 */
function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return handle;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos || !pos.length) continue;
    for (let k = 1; k < pos.length; k += 3) {
      if (pos[k] < minY) minY = pos[k];
    }
  }
  if (!Number.isFinite(minY)) return handle;

  const shift = -minY;
  if (Math.abs(shift) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (pos && pos.length) {
        for (let k = 1; k < pos.length; k += 3) {
          pos[k] += shift;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D?.bounds?.min &&
      handle.object3D?.bounds?.max &&
      handle.object3D.bounds !== handle.bounds
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Four moisture-proof cut bluestone footing blocks flush on Y = 0 (y=0..7)
  for (const fx of [5, 77]) {
    for (const fz of [5, 27]) {
      g.box(fx, 0, fz, fx + 8, 5, fz + 8, P.bluestone, 'ashlar');
      g.box(fx + 1, 5, fz + 1, fx + 7, 7, fz + 7, P.bluestoneLight, 'ashlar');
      g.box(fx, 0, fz, fx + 8, 2, fz + 8, P.bluestoneDark, 'ashlar');
    }
  }

  // 2. Heavy smoked-oak corner uprights & forged-iron post shoes (y=7..112)
  for (const px of [7, 78]) {
    for (const pz of [7, 28]) {
      g.box(px - 1, 6, pz - 1, px + 6, 10, pz + 6, P.forgedIron, 'forged_metal');
      g.box(px, 10, pz, px + 5, 112, pz + 5, P.oakDark, 'timber');
      g.box(px + 1, 12, pz + 1, px + 4, 110, pz + 4, P.oakMain, 'timber');
    }
    // Side diagonal X-bracing between front & rear uprights (lower & upper bays)
    for (let step = 0; step <= 18; step++) {
      const bzA = 11 + step;
      const bzB = 29 - step;
      const byLow = 16 + Math.round(step * 1.8);
      const byHigh = 58 + Math.round(step * 2.2);
      g.box(px + 1, byLow, bzA, px + 4, byLow + 2, bzA + 2, P.oakMain, 'timber');
      g.box(px + 1, byLow, bzB, px + 4, byLow + 2, bzB + 2, P.oakDark, 'timber');
      g.box(px + 1, byHigh, bzA, px + 4, byHigh + 2, bzA + 2, P.oakMain, 'timber');
      g.box(px + 1, byHigh, bzB, px + 4, byHigh + 2, bzB + 2, P.oakDark, 'timber');
    }
    // Iron gusset brackets at mid-tray joint
    g.box(px - 1, 50, 7, px + 6, 54, 12, P.forgedIron, 'forged_metal');
    g.box(px - 1, 50, 28, px + 6, 54, 33, P.forgedIron, 'forged_metal');
  }

  // Open rear cross-bracing struts along z=8..10 so the cellar rack breathes freely
  for (let step = 0; step <= 32; step++) {
    const rxA = 12 + step * 2;
    const rxB = 76 - step * 2;
    const ry = 56 + Math.round(step * 1.5);
    g.box(rxA, ry, 8, rxA + 3, ry + 2, 10, P.oakDark, 'timber');
    g.box(rxB, ry, 8, rxB + 3, ry + 2, 10, P.oakDark, 'timber');
  }

  // 3. Lower twin-tier ventilated slatted spruce cheese-aging shelves (y=14..16 and y=34..36)
  buildSlattedCheeseShelf(g, 14);
  buildSlattedCheeseShelf(g, 34);

  // 4. Mid-level solid oak portioning & staging tray deck (y=51..54, surfaceTopY=0.864m)
  g.box(8, 51, 7, 82, 54, 34, P.oakWarm, 'timber');
  g.box(8, 51, 33, 82, 53, 35, P.oakDark, 'timber');
  // Raised rear & side drip-curb lips
  g.box(8, 54, 7, 82, 56, 9, P.oakDark, 'timber');
  g.box(8, 54, 7, 10, 56, 34, P.oakDark, 'timber');
  g.box(80, 54, 7, 82, 56, 34, P.oakDark, 'timber');
  // Shallow perimeter whey/brine drainage groove carved cleanly with g.clear (never colorHex = 0)
  for (let gx = 13; gx <= 77; gx++) {
    g.clear(gx, 53, 11);
    g.clear(gx, 53, 31);
  }
  for (let gz = 11; gz <= 31; gz++) {
    g.clear(13, 53, gz);
    g.clear(77, 53, gz);
  }

  // 5. Heavy overhanging top crown beam & diagonal knee braces (y=98..114)
  g.box(4, 110, 6, 86, 114, 12, P.oakDark, 'timber');
  g.box(4, 110, 28, 86, 114, 34, P.oakDark, 'timber');
  g.box(6, 110, 6, 12, 114, 34, P.oakMain, 'timber');
  g.box(78, 110, 6, 84, 114, 34, P.oakMain, 'timber');
  g.box(43, 110, 6, 47, 114, 34, P.oakMain, 'timber');
  // Forged-iron end straps on crown beams
  for (const bx of [4, 83]) {
    g.box(bx, 110, 6, bx + 3, 114, 12, P.forgedIron, 'forged_metal');
    g.box(bx, 110, 28, bx + 3, 114, 34, P.forgedIron, 'forged_metal');
  }
  // Diagonal knee braces into the 4 uprights
  for (const [px, dir] of [
    [12, 1],
    [77, -1],
  ]) {
    for (const pz of [8, 29]) {
      for (let k = 0; k < 10; k++) {
        const kx = px + dir * k;
        g.box(kx, 100 + k, pz, kx + 2, 102 + k, pz + 3, P.oakWarm, 'timber');
      }
    }
  }

  // 6. Twin heavy wrought-iron hanging rails & 6 empty S-shaped meat hooks (zero baked meats!)
  for (const rz of [14, 26]) {
    g.box(10, 105, rz, 80, 107, rz + 2, P.forgedIron, 'forged_metal');
    // Iron suspension stirrups connecting rail to top crossbeams
    for (const sx of [16, 44, 72]) {
      g.box(sx, 105, rz - 1, sx + 2, 111, rz + 3, P.brassDark, 'forged_metal');
    }
    // Three empty forged-iron S-hooks per rail (6 total)
    for (const hx of [23, 44, 65]) {
      stampMeatHook(g, hx, rz, 105);
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  return handle;
}
