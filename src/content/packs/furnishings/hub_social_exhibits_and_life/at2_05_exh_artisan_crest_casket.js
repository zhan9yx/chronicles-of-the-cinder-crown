/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_05_exh_artisan_crest_casket.js
 * AT2-05 Seat 4 Standalone Atomic Furnishing Module:
 * `c9_exh_artisan_crest_casket` - 工匠纹章礼匣展台 (Master Artisan Crest Casket).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: stepped dark-marble and fluted ebony column pedestal resting
 *     flush on Y = 0 with brass foot trim, empty lower stretcher display shelf, front engraved
 *     brass inscription plaque, gilded-corner black-walnut presentation casket lined with plush
 *     empty emerald velvet recessed crest wells and a front charter-scroll trough, front brass
 *     clasp hasp, and an articulated propped-open crystal-paneled hinged lid (`lid_crest_casket`)
 *     fitted with twin brass stay-rods and a real transparent `glassPanes` crystal window.
 *  2. Strictly zero baked pickupable goods (no baked artisan crests, guild medals, jewelry, or
 *     charter scrolls); all prized hallmarks and certificates attach dynamically via `atomicSpec`.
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

export const entryId = 'c9_exh_artisan_crest_casket';

const VS = 0.015; // 15mm fine exhibition joinery grain
const DIM_X = 88; // 1.32m width
const DIM_Y = 92; // 1.38m height
const DIM_Z = 66; // 0.99m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(48 * VS).toFixed(4); // 0.72m pedestal exhibition tabletop
const CASKET_FLOOR_Y = +(55 * VS).toFixed(4); // 0.825m emerald velvet interior crest tray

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
    id: 'lid_crest_casket_hinge',
    kind: 'propped_crystal_casket_lid',
    node: 'lid_crest_casket',
    pivotMeters: [0.0, toLocalY(60), toLocalZ(17)],
    axis: 'x',
    swingDeg: 82,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '工匠纹章礼匣展台',
  nameEn: 'Master Artisan Crest Casket',
  lore: '阶梯暗纹大理石与乌木柱脚展座托起鎏金包角黑胡桃木纹章礼匣，内衬墨绿丝绒并雕出规整空置徽章凹槽与契约槽位，配黄铜搭扣、正面铭文牌与带水晶视窗的可开合铰链匣盖，静待陈列宗师纹章与荣誉礼藏。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 1.305,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_exhibit',
    'artisan_casket',
    'display_shelf',
    'atomic_host',
    'at2_05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 12,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'lid_crest_casket',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 82]),
      pivot: Object.freeze([0.0, toLocalY(60), toLocalZ(17)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_inspect_crest_front',
      actionId: 'inspect_artisan_hallmarks',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_casket_lid_hinge',
      actionId: 'toggle_crest_casket_lid',
      part: 'lid_crest_casket',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_crest_slot_left',
      kind: 'display',
      socket: 'sock_inspect_crest_front',
      at: Object.freeze([toLocalX(32), CASKET_FLOOR_Y, toLocalZ(28)]),
      clearanceM: Object.freeze([0.24, 0.22, 0.2]),
      accepts: Object.freeze(['artisan_crest', 'guild_medal', 'signet_ring', 'jewelry', 'curio']),
    }),
    Object.freeze({
      id: 'display_crest_slot_right',
      kind: 'display',
      socket: 'sock_inspect_crest_front',
      at: Object.freeze([toLocalX(56), CASKET_FLOOR_Y, toLocalZ(28)]),
      clearanceM: Object.freeze([0.24, 0.22, 0.2]),
      accepts: Object.freeze(['artisan_crest', 'guild_medal', 'signet_ring', 'jewelry', 'curio']),
    }),
    Object.freeze({
      id: 'display_charter_trough',
      kind: 'display',
      socket: 'sock_inspect_crest_front',
      at: Object.freeze([0.0, CASKET_FLOOR_Y, toLocalZ(42)]),
      clearanceM: Object.freeze([0.56, 0.14, 0.12]),
      accepts: Object.freeze(['charter_scroll', 'contract_folio', 'artisan_crest', 'wax_seal']),
    }),
    Object.freeze({
      id: 'storage_casket_interior',
      kind: 'storage',
      socket: 'sock_casket_lid_hinge',
      node: 'lid_crest_casket',
      at: Object.freeze([0.0, CASKET_FLOOR_Y, toLocalZ(33)]),
      slots: 4,
      accepts: Object.freeze(['artisan_crest', 'guild_medal', 'charter_scroll', 'jewelry', 'wax_seal']),
    }),
    Object.freeze({
      id: 'surface_pedestal_lower_shelf',
      kind: 'surface',
      socket: 'sock_inspect_crest_front',
      at: Object.freeze([0.0, toLocalY(18), toLocalZ(33)]),
      clearanceM: Object.freeze([0.84, 0.34, 0.56]),
      accepts: Object.freeze(['casket_box', 'ledger_book', 'curio', 'small_prop']),
    }),
    Object.freeze({
      id: 'text_hallmark_plaque',
      kind: 'text',
      socket: 'sock_inspect_crest_front',
      at: Object.freeze([0.0, toLocalY(40), toLocalZ(58)]),
    }),
  ]),
});

function createPalette() {
  return {
    marbleDark: paint('ashlar', 0x42454d),
    marbleLight: paint('ashlar', 0x6c717d),
    ebonyDark: paint('timber', 0x2e211b),
    walnutDeep: paint('timber', 0x45261c),
    walnutWarm: paint('timber', 0x6e3a29),
    emeraldVelvet: paint('silk', 0x1f5942),
    emeraldDeep: paint('silk', 0x154030),
    brassBright: paint('metal', 0xebc052),
    bronzeAged: paint('metal', 0xa67435),
    crystalTint: 0xb2e3eb,
  };
}

function buildMarbleAndEbonyPedestal(g, P) {
  // 1. Stepped Dark-Marble Plinth Base resting flush on Y = 0 (y = 0..6)
  g.box(8, 0, 8, 79, 3, 57, P.marbleDark);
  g.box(10, 4, 10, 77, 6, 55, P.marbleLight);
  // Gilded brass plinth corner accents
  for (const bx of [8, 76]) {
    for (const bz of [8, 54]) {
      g.box(bx, 0, bz, bx + 3, 3, bz + 3, P.bronzeAged, MAT_METAL);
    }
  }

  // 2. Four Fluted Ebony Column Pedestal Legs (y = 7..43)
  for (const lx of [12, 70]) {
    for (const lz of [12, 48]) {
      g.box(lx, 7, lz, lx + 5, 43, lz + 5, P.ebonyDark);
      // Brass base & capital collar bands
      g.box(lx, 7, lz, lx + 5, 8, lz + 5, P.bronzeAged, MAT_METAL);
      g.box(lx, 41, lz, lx + 5, 42, lz + 5, P.brassBright, MAT_METAL);
    }
  }

  // Empty Lower Carved Ebony Stretcher Display Shelf (y = 15..17 -> top 0.27m; ZERO baked goods!)
  g.box(14, 15, 14, 73, 17, 51, P.ebonyDark);
  g.box(16, 17, 16, 71, 17, 49, P.walnutDeep);

  // 3. Upper Apron & Molded Exhibition Tabletop (y = 37..47 -> surfaceTopY = 0.72m)
  g.box(12, 37, 12, 75, 42, 53, P.ebonyDark);
  g.box(8, 43, 8, 79, 47, 57, P.walnutDeep);
  g.box(10, 47, 10, 77, 47, 55, P.walnutWarm);
  // Gilded brass bevel trim around tabletop perimeter
  g.box(8, 44, 8, 79, 45, 9, P.bronzeAged, MAT_METAL);
  g.box(8, 44, 56, 79, 45, 57, P.bronzeAged, MAT_METAL);
  g.box(8, 44, 10, 9, 45, 55, P.bronzeAged, MAT_METAL);
  g.box(78, 44, 10, 79, 45, 55, P.bronzeAged, MAT_METAL);

  // Front Engraved Brass Hallmark Inscription Plaque (x = 30..57, y = 37..42, z = 54..56)
  g.box(30, 37, 54, 57, 42, 55, P.bronzeAged, MAT_METAL);
  g.box(32, 38, 55, 55, 41, 56, P.brassBright, MAT_METAL);
}

function buildVelvetCasketAndProppedLid(g, P, glassPanes) {
  // 1. Gilded-Corner Black-Walnut Presentation Casket Body (x = 16..71, z = 16..49, y = 48..59)
  g.box(16, 48, 16, 71, 59, 49, P.walnutDeep);
  // Ornate forged-brass corner angle-caps & lower base molding
  for (const kx of [16, 68]) {
    for (const kz of [16, 46]) {
      g.box(kx, 48, kz, kx + 3, 59, kz + 3, P.brassBright, MAT_METAL);
    }
  }
  // Front forged-brass clasp hasp & keyhole lockplate
  g.box(40, 51, 49, 47, 58, 51, P.brassBright, MAT_METAL);
  g.box(43, 53, 51, 44, 55, 51, P.ebonyDark);

  // Hollowed Casket Interior lined with Plush Empty Emerald Velvet (ZERO baked medals/scrolls!)
  g.clearBox(20, 53, 20, 67, 60, 45);
  g.box(20, 53, 20, 67, 54, 45, P.emeraldVelvet);

  // Thin walnut & brass compartment dividers forming 4 recessed empty crest wells + 1 front scroll trough
  g.box(20, 55, 36, 67, 56, 37, P.walnutWarm); // horizontal divider separating front charter trough
  g.box(43, 55, 20, 44, 56, 36, P.walnutWarm); // center vertical divider
  g.box(31, 55, 20, 32, 55, 36, P.bronzeAged, MAT_METAL); // left sub-divider
  g.box(55, 55, 20, 56, 55, 36, P.bronzeAged, MAT_METAL); // right sub-divider
  // Recessed deep-emerald velvet cushion wells inside each empty slot
  for (const wx of [22, 34, 46, 58]) {
    g.box(wx, 54, 22, wx + 7, 54, 34, P.emeraldDeep);
  }
  g.box(22, 54, 39, 65, 54, 43, P.emeraldDeep); // empty front charter-scroll cradle

  // 2. Articulated Propped-Open Crystal-Paneled Hinged Lid (`lid_crest_casket`, y = 60..86, z = 11..18)
  // Rear twin brass hinges
  g.box(24, 58, 15, 28, 61, 17, P.brassBright, MAT_METAL);
  g.box(59, 58, 15, 63, 61, 17, P.brassBright, MAT_METAL);

  for (let dy = 0; dy <= 26; dy += 1) {
    const lz = 17 - Math.floor(dy * 0.2);
    const ly = 60 + dy;
    const isTopBot = dy <= 3 || dy >= 23;
    if (isTopBot) {
      g.box(16, ly, lz - 1, 71, ly, lz + 1, dy >= 25 ? P.brassBright : P.walnutDeep, dy >= 25 ? MAT_METAL : undefined);
    } else {
      // Left & right lid frame stiles leaving central crystal viewing window completely open
      g.box(16, ly, lz - 1, 20, ly, lz + 1, P.walnutDeep);
      g.box(67, ly, lz - 1, 71, ly, lz + 1, P.walnutDeep);
      g.box(21, ly, lz, 21, ly, lz, P.brassBright, MAT_METAL); // inner brass glass bezel
      g.box(66, ly, lz, 66, ly, lz, P.brassBright, MAT_METAL);
    }
  }
  // Twin slender forged-brass lid stay-rods connecting casket rim to open lid frame
  for (let i = 0; i <= 14; i += 1) {
    const sy = 59 + i;
    const sz = 29 - i;
    g.box(18, sy, sz, 18, sy + 1, sz, P.brassBright, MAT_METAL);
    g.box(69, sy, sz, 69, sy + 1, sz, P.brassBright, MAT_METAL);
  }

  // Real Transparent Crystal Lid Viewing Pane (`glassPanes`)
  glassPanes.push({
    pos: [toLocalX(43.5), toLocalY(73), toLocalZ(14.5)],
    rot: [-0.2, 0, 0],
    size: [+(44 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: P.crystalTint,
  });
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

  buildMarbleAndEbonyPedestal(g, P);
  buildVelvetCasketAndProppedLid(g, P, glassPanes);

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
