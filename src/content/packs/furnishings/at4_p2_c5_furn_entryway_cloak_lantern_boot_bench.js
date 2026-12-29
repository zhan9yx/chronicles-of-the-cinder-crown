/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_entryway_cloak_lantern_boot_bench.js
 * Phase 2 Atomic Voxel Mastercraft Host — Entryway Cloak, Lantern & Boot Bench (`c5_furn_entryway_cloak_lantern_boot_bench`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Moisture-proof oak plinth base grounded flush on Y = 0 with 3 hollowed slatted boot cubbies (`g.clear`)
 *     and a right-side empty umbrella/walking-stick stand frame with copper drip tray.
 *   - Thick polished solid-oak bench seat (surfaceTopY = 0.48m) with sculpted end-arm dividers and brass hinge straps.
 *   - Tall vertical beadboard wainscoting backrest fitted with a 5-hook double-pronged brass cloak & hat rail.
 *   - Overhanging top canopy hat shelf with carved cornice and a scrolled forged-iron storm-lantern bracket arm.
 *   - Zero baked cloaks, capes, boots, lanterns, umbrellas, hats, or satchels.
 */

import {
  grid,
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_entryway_cloak_lantern_boot_bench';

const VS = 0.016;
const SX = 90;
const SY = 128;
const SZ = 44;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  oakDark: paint('timber', 0x472f1d),
  oakMain: paint('timber', 0x704c30),
  oakWarm: paint('timber', 0x8a603e),
  oakLight: paint('timber', 0xa67a52),
  cedarSlat: paint('timber', 0x9c6a43),
  copperPan: paint('metal', 0xa85b38),
  brass: paint('metal', 0xd6a642),
  brassDark: paint('metal', 0x8f6922),
  forgedIron: paint('metal', 0x2d2825),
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
  name: '玄关斗篷提灯换鞋长凳架',
  nameEn: 'Entryway Cloak Lantern and Boot Bench',
  packId: 'pack_c1_furnishings_interior_fixtures',
  familyId: 'c5_family_entryway_and_hall_fixtures',
  variantId: 'entryway_cloak_lantern_boot_bench',
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  defaultPolityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(3), y: 0, z: wz(5) }),
    max: Object.freeze({ x: wx(87), y: wy(123), z: wz(40) }),
  }),
  lore: '铁棘边疆旅舍与宅邸玄关常用的一体式橡木换鞋衣帽灯架，防潮底座内设三格镂空沥水鞋槽与铜底伞架，厚实原木坐凳后立高背竖拼护墙板与五枚双叉黄铜衣钩，顶檐探出锻铁防风提灯挑臂。',
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'entryway',
    'boot_bench',
    'coat_rack',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(40) + 0.28);
const FRONT_APP_Z = round4(wz(40) + 0.64);
const SEAT_TOP_Y = wy(30);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_sit_bench',
    actionId: 'sit_entryway_boot_bench',
    role: 'seat',
    actorAnchor: 'pelvis',
    contact: [wx(32), SEAT_TOP_Y, wz(26)],
    approach: [wx(32), 0, FRONT_APP_Z],
    exit: [wx(32), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_stow_gear',
    actionId: 'stow_entryway_gear',
    role: 'storage',
    contact: [wx(52), 0, FRONT_Z],
    approach: [wx(52), 0, FRONT_APP_Z],
    exit: [wx(52), 0, FRONT_APP_Z],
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
  surfaceTopY: SEAT_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'bench_seat_pack_rect',
      x: wx(58),
      y: SEAT_TOP_Y,
      z: wz(24),
      hx: round4(14 * VS),
      hz: round4(12 * VS),
    }),
    Object.freeze({
      id: 'top_canopy_hat_shelf_rect',
      x: wx(45),
      y: wy(117),
      z: wz(16),
      hx: round4(36 * VS),
      hz: round4(8 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'entryway_boot_bench',
    slots: 6,
    capacityKg: 70,
    ventilated: true,
    acceptsTags: Object.freeze([
      'boots',
      'shoes',
      'cloak',
      'hat',
      'satchel',
      'umbrella',
      'travel_gear',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'bench_seat_hinge_lid',
      label: '换鞋凳后沿黄铜合页翻盖',
      kind: 'hinge_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, SEAT_TOP_Y, wz(12)]),
      note: '静态单网格宿主，座板翻盖合页参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['bench_seat_hinge_lid']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 3,
    storageSlotCapacity: 6,
    customerSeatCapacity: 1,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bench_seat_left',
      kind: 'seat',
      socket: 'socket_sit_bench',
      at: Object.freeze([wx(32), SEAT_TOP_Y, wz(26)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'boot_cubbies_storage',
      kind: 'storage',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(40), wy(14), wz(22)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'boots',
        'shoes',
        'cloak',
        'hat',
        'satchel',
        'umbrella',
        'travel_gear',
      ]),
    }),
    Object.freeze({
      id: 'cloak_hook_left',
      kind: 'display',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(26), wy(88), wz(13)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'lantern', 'lantern_small', 'key', 'badge', 'emblem']),
      clearanceM: Object.freeze([0.36, 0.86, 0.22]),
    }),
    Object.freeze({
      id: 'cloak_hook_right',
      kind: 'display',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(56), wy(88), wz(13)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'lantern', 'lantern_small', 'key', 'badge', 'emblem']),
      clearanceM: Object.freeze([0.36, 0.86, 0.22]),
    }),
    Object.freeze({
      id: 'lantern_bracket_hook',
      kind: 'display',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(81), wy(102), wz(29)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['lantern', 'storm_lantern', 'oil_lamp', 'hanging_bell']),
      clearanceM: Object.freeze([0.24, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'top_hat_shelf_surface',
      kind: 'surface',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(45), wy(117), wz(16)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['hat', 'satchel', 'small_box', 'travel_pack', 'lantern']),
      clearanceM: Object.freeze([1.12, 0.36, 0.26]),
    }),
    Object.freeze({
      id: 'bench_pack_surface',
      kind: 'surface',
      socket: 'socket_stow_gear',
      at: Object.freeze([wx(58), SEAT_TOP_Y, wz(24)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['satchel', 'travel_pack', 'hat', 'cloak', 'parcel']),
      clearanceM: Object.freeze([0.46, 0.42, 0.38]),
    }),
  ]),
});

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

  // 1. Moisture-proof oak plinth base flush on Y = 0 (y=0..5)
  g.box(5, 0, 6, 85, 5, 38, P.oakDark, 'timber');
  // Forged-iron moisture corner bumpers on plinth
  for (const bx of [5, 82]) {
    g.box(bx, 0, 35, bx + 3, 4, 38, P.forgedIron, 'forged_metal');
    g.box(bx, 0, 6, bx + 3, 4, 9, P.forgedIron, 'forged_metal');
  }

  // 2. Lower boot-cubby bench carcass (y=5..27) + 3 hollowed open boot cubbies via g.clear
  g.box(6, 5, 6, 75, 27, 37, P.oakMain, 'timber');
  for (const [cx0, cx1] of [
    [9, 29],
    [31, 51],
    [53, 73],
  ]) {
    for (let x = cx0; x < cx1; x++) {
      for (let y = 6; y < 27; y++) {
        for (let z = 10; z < 37; z++) {
          g.clear(x, y, z);
        }
      }
    }
    // Ventilated cedar slatted boot-drip grating at cubby floor (y=5..7)
    for (let sz = 12; sz <= 34; sz += 4) {
      g.box(cx0, 5, sz, cx1, 7, sz + 2, P.cedarSlat, 'timber');
    }
  }

  // Right-side built-in empty umbrella & walking-stick stand bay (x=75..85, y=5..36)
  g.box(75, 5, 10, 84, 6, 35, P.copperPan, 'forged_metal');
  g.box(75, 5, 10, 77, 36, 36, P.oakDark, 'timber');
  g.box(82, 5, 10, 84, 36, 36, P.oakDark, 'timber');
  // Forged-iron retaining ring collar at top of umbrella bay
  g.box(75, 34, 12, 84, 36, 14, P.forgedIron, 'forged_metal');
  g.box(75, 34, 33, 84, 36, 35, P.forgedIron, 'forged_metal');
  g.box(75, 34, 12, 77, 36, 35, P.forgedIron, 'forged_metal');
  g.box(82, 34, 12, 84, 36, 35, P.forgedIron, 'forged_metal');

  // 3. Thick polished solid-oak bench seat (y=27..30, surfaceTopY=0.48m)
  g.box(4, 27, 6, 76, 30, 40, P.oakWarm, 'timber');
  // Bullnose front trim & rear brass lid-hinge strap accents
  g.box(4, 27, 39, 76, 29, 40, P.oakDark, 'timber');
  g.box(5, 29, 8, 75, 30, 39, P.oakLight, 'timber');
  for (const hx of [18, 58]) {
    g.box(hx, 29, 10, hx + 4, 30, 14, P.brassDark, 'forged_metal');
  }
  // Sculpted left armrest & right bench-end cheek (y=30..43)
  g.box(5, 30, 10, 8, 42, 36, P.oakMain, 'timber');
  g.box(4, 41, 10, 9, 43, 37, P.oakDark, 'timber');
  g.box(73, 30, 10, 76, 42, 36, P.oakMain, 'timber');
  g.box(72, 41, 10, 77, 43, 37, P.oakDark, 'timber');

  // 4. Tall vertical beadboard wainscoting backrest (y=30..114, z=6..12)
  // Left & right full-height structural oak stiles
  for (const sx of [6, 79]) {
    g.box(sx, 30, 6, sx + 5, 114, 12, P.oakDark, 'timber');
    g.box(sx + 1, 34, 11, sx + 4, 110, 12, P.oakWarm, 'timber');
  }
  // Rear backboard & vertical beadboard slats with shadow flutes
  g.box(11, 30, 6, 79, 114, 9, P.oakDark, 'timber');
  for (let bx = 11; bx < 79; bx += 4) {
    g.box(bx, 30, 9, bx + 3, 114, 11, P.oakMain, 'timber');
  }
  // Mid-height waist rail & upper cloak-hook rail batten
  g.box(10, 58, 9, 80, 63, 12, P.oakDark, 'timber');
  g.box(10, 85, 9, 80, 92, 13, P.oakDark, 'timber');
  g.box(11, 86, 12, 79, 91, 13, P.oakWarm, 'timber');

  // 5 double-pronged empty brass cloak & hat hooks along the rail (zero baked garments!)
  for (const hx of [19, 32, 45, 58, 71]) {
    g.box(hx - 1, 87, 13, hx + 2, 91, 14, P.brassDark, 'forged_metal');
    // Upper hat prong curving up
    g.box(hx, 89, 14, hx + 1, 91, 16, P.brass, 'forged_metal');
    g.box(hx, 91, 15, hx + 1, 93, 17, P.brass, 'forged_metal');
    // Lower cloak prong curving down-out
    g.box(hx, 86, 14, hx + 1, 88, 16, P.brass, 'forged_metal');
    g.set(hx, 87, 16, P.brass, 'forged_metal');
  }

  // 5. Overhanging top canopy hat shelf & carved crown cornice (y=112..123)
  // Corbeled side support brackets under the top shelf
  for (const cx of [7, 79]) {
    for (let k = 0; k < 10; k++) {
      g.box(cx, 104 + k, 12, cx + 4, 106 + k, 14 + k, P.oakDark, 'timber');
    }
  }
  g.box(4, 114, 5, 86, 117, 25, P.oakWarm, 'timber');
  // Decorative low gallery rail along the front & sides of the top shelf
  g.box(4, 117, 5, 86, 120, 7, P.oakMain, 'timber');
  g.box(4, 117, 5, 6, 120, 25, P.oakMain, 'timber');
  g.box(84, 117, 5, 86, 120, 25, P.oakMain, 'timber');
  // Stepped crown cornice molding with brass inlay fillet
  g.box(3, 119, 4, 87, 123, 26, P.oakDark, 'timber');
  g.box(5, 120, 25, 85, 121, 26, P.brass, 'forged_metal');

  // 6. Protruding scrolled forged-iron storm-lantern hanging bracket arm (right stile, zero baked lantern!)
  // Wall-mount iron backplate on upper right stile
  g.box(80, 96, 12, 83, 111, 14, P.forgedIron, 'forged_metal');
  // Horizontal top arm extending forward to z=30
  g.box(81, 108, 13, 83, 110, 30, P.forgedIron, 'forged_metal');
  // Diagonal curved brace supporting the bracket arm
  for (let step = 0; step <= 11; step++) {
    g.box(81, 97 + step, 14 + step, 83, 99 + step, 16 + step, P.forgedIron, 'forged_metal');
  }
  // Empty brass lantern suspension hook eye at the tip (z=29, y=104..108)
  g.box(81, 105, 29, 83, 108, 30, P.brass, 'forged_metal');
  g.box(81, 104, 28, 83, 106, 30, P.brassDark, 'forged_metal');
  g.clear(81, 106, 29);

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
