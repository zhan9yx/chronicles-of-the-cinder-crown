/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_05_exh_attire_turntable_dais.js
 * AT2-05 Seat 5 Standalone Atomic Furnishing Module:
 * `c9_exh_attire_turntable_dais` - 华服旋转展示圆台 (Ceremonial Attire Turntable Dais).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: two-tier stepped rosewood and black-walnut octagonal
 *     plinth flush on Y = 0, exposed machined brass ring-gear and roller-bearing race,
 *     rotating circular walnut turntable deck (surfaceTopY = 0.36m) with radial brass
 *     inlays, empty fluted center dress-form mortise socket post, eight low brass corner
 *     stanchion bollards, recessed under-step accessory drawer, side rotation handwheel,
 *     and front slanted brass exhibit nameplate lectern.
 *  2. Zero baked pickupable goods (no baked gowns, cloaks, shawls, dressed mannequins,
 *     jewelry, or velvet draping ropes); all garments, accessories, and plaque copy attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_attire_turntable_dais';

const VS = 0.018;
const DIM_X = 96;
const DIM_Y = 64;
const DIM_Z = 96;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.36; // Rotating circular turntable platter deck at y = 20 * 0.018m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'turntable_platter_rotation',
    kind: 'geared_turntable_platter',
    pivotMeters: [0, SURFACE_TOP_Y, 0],
    axis: 'y',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'accessory_drawer_front_slide',
    kind: 'under_dais_accessory_drawer',
    pivotMeters: [0.288, 0.198, 0.54],
    axis: 'z',
    travelMeters: 0.22,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '华服旋转展示圆台',
  nameEn: 'Ceremonial Attire Turntable Dais',
  lore: '双层阶梯黑胡桃木与红木八角展示基座，内置黄铜齿圈滚珠轴承旋转圆盘台面，台心立有带黄铜卡榫套筒的空置人台立座，四周环列低矮黄铜围栏立柱与前沿黄铜展签铭牌框，静待陈列礼服、披风与配饰。',
  category: 'furnishing',
  domain: 'hub_exhibit',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 1.05,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_exhibit',
    'turntable_dais',
    'attire_display',
    'atomic_host',
    'at2_05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 14,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'turntable_platter',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivotLocal: Object.freeze([0, SURFACE_TOP_Y, 0]),
    }),
    Object.freeze({
      node: 'accessory_drawer_front',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.22]),
      pivotLocal: Object.freeze([0.288, 0.198, 0.54]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_center_attire',
      kind: 'display',
      part: 'turntable_platter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.99, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }) }),
    }),
    Object.freeze({
      id: 'sock_dais_front',
      kind: 'display',
      part: 'turntable_platter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }) }),
    }),
    Object.freeze({
      id: 'sock_platter_surface',
      kind: 'surface',
      part: 'turntable_platter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.42, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: SURFACE_TOP_Y, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0, z: 1.12 }) }),
    }),
    Object.freeze({
      id: 'sock_exhibit_plaque',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.486, z: 0.72 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }) }),
    }),
    Object.freeze({
      id: 'sock_rotation_crank',
      kind: 'control',
      part: 'turntable_platter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.576, y: 0.324, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0, z: 0 }) }),
    }),
    Object.freeze({
      id: 'sock_accessory_drawer',
      kind: 'storage',
      part: 'accessory_drawer_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 1.02 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.288, y: 0.198, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 1.18 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'center_attire_display',
      kind: 'display',
      socket: 'sock_center_attire',
      node: 'turntable_platter',
      at: Object.freeze([0, 0.99, 0]),
      accepts: Object.freeze([
        'ceremonial_attire',
        'noble_gown',
        'cloak',
        'mannequin_form',
        'outfit_set',
      ]),
      clearanceM: Object.freeze([0.86, 1.55, 0.86]),
    }),
    Object.freeze({
      id: 'dais_front_display',
      kind: 'display',
      socket: 'sock_dais_front',
      node: 'turntable_platter',
      at: Object.freeze([0, SURFACE_TOP_Y, 0.28]),
      accepts: Object.freeze([
        'hat_box',
        'ceremonial_boots',
        'accessory_stand',
        'folded_cloak',
        'jewelry_case',
      ]),
      clearanceM: Object.freeze([0.44, 0.42, 0.36]),
    }),
    Object.freeze({
      id: 'platter_accessory_surface',
      kind: 'surface',
      socket: 'sock_platter_surface',
      node: 'turntable_platter',
      at: Object.freeze([-0.28, SURFACE_TOP_Y, 0.14]),
      accepts: Object.freeze(['brooch', 'sash', 'gloves', 'jewelry_box', 'tailor_pins']),
      clearanceM: Object.freeze([0.34, 0.22, 0.34]),
    }),
    Object.freeze({
      id: 'exhibit_plaque_text',
      kind: 'text',
      socket: 'sock_exhibit_plaque',
      at: Object.freeze([0, 0.486, 0.72]),
    }),
    Object.freeze({
      id: 'turntable_rotation_control',
      kind: 'control',
      socket: 'sock_rotation_crank',
      node: 'turntable_platter',
      at: Object.freeze([0.576, 0.324, 0]),
    }),
    Object.freeze({
      id: 'under_dais_accessory_storage',
      kind: 'storage',
      socket: 'sock_accessory_drawer',
      node: 'accessory_drawer_front',
      at: Object.freeze([0.288, 0.198, 0.54]),
      accepts: Object.freeze(['brooch', 'sash', 'gloves', 'garment_brush', 'fabric_swatch']),
      slots: 4,
    }),
  ]),
});

function createPalette() {
  return {
    walnutDeep: paint('timber', 0x342117),
    walnutMain: paint('timber', 0x523424),
    rosewoodRich: paint('timber', 0x6f3827),
    rosewoodWarm: paint('timber', 0x8e5238),
    brassBright: paint('metal', 0xe2b64c),
    brassAged: paint('metal', 0xa67a32),
    bronzeDark: paint('metal', 0x5c4328),
    ironDark: paint('metal', 0x2c303a),
    ivoryPlaque: paint('ashlar', 0xede5d2),
    slateInlay: paint('ashlar', 0x2d415c),
  };
}

function fillOctagonLayer(g, cx, cz, y0, y1, radius, cutSum, mat, channel) {
  for (let dx = -radius; dx <= radius; dx += 1) {
    const maxDz = Math.min(radius, cutSum - Math.abs(dx));
    if (maxDz < 0) continue;
    if (channel) {
      g.box(cx + dx, y0, cz - maxDz, cx + dx, y1, cz + maxDz, mat, channel);
    } else {
      g.box(cx + dx, y0, cz - maxDz, cx + dx, y1, cz + maxDz, mat);
    }
  }
}

function fillDiskLayer(g, cx, cz, y0, y1, radius, mat, channel) {
  const r2 = radius * radius;
  for (let dx = -radius; dx <= radius; dx += 1) {
    const rem = r2 - dx * dx;
    if (rem < 0) continue;
    const maxDz = Math.floor(Math.sqrt(rem));
    if (channel) {
      g.box(cx + dx, y0, cz - maxDz, cx + dx, y1, cz + maxDz, mat, channel);
    } else {
      g.box(cx + dx, y0, cz - maxDz, cx + dx, y1, cz + maxDz, mat);
    }
  }
}

function buildStanchionBollard(g, P, bx, bz, yBase) {
  // Turned bronze base collar
  g.box(bx - 2, yBase, bz - 2, bx + 2, yBase + 2, bz + 2, P.bronzeDark, MAT_METAL);
  g.box(bx - 1, yBase + 3, bz - 1, bx + 1, yBase + 4, bz + 1, P.brassAged, MAT_METAL);
  // Slender brass post
  g.box(bx, yBase + 5, bz, bx, yBase + 21, bz, P.brassBright, MAT_METAL);
  // Decorative mid-collar & finial orb with eye-ring (zero baked velvet rope)
  g.box(bx - 1, yBase + 13, bz - 1, bx + 1, yBase + 14, bz + 1, P.brassAged, MAT_METAL);
  g.box(bx - 1, yBase + 22, bz - 1, bx + 1, yBase + 24, bz + 1, P.brassBright, MAT_METAL);
  g.box(bx, yBase + 25, bz, bx, yBase + 25, bz, P.brassBright, MAT_METAL);
}

function buildDaisVoxels(g, P) {
  const cx = 48;
  const cz = 48;

  // 1. Lower octagonal black-walnut & rosewood plinth flush on Y = 0 (y = 0..8, r = 44)
  fillOctagonLayer(g, cx, cz, 0, 5, 44, 62, P.walnutDeep);
  fillOctagonLayer(g, cx, cz, 6, 7, 43, 61, P.rosewoodRich);
  fillOctagonLayer(g, cx, cz, 8, 8, 42, 60, P.walnutMain);

  // Brass corner kick-guards on the 4 cardinal edges of the lower plinth
  for (const [gx0, gx1, gz0, gz1] of [
    [cx - 16, cx + 16, cz - 44, cz - 44],
    [cx - 16, cx + 16, cz + 44, cz + 44],
    [cx - 44, cx - 44, cz - 16, cz + 16],
    [cx + 44, cx + 44, cz - 16, cz + 16],
  ]) {
    g.box(gx0, 0, gz0, gx1, 2, gz1, P.brassAged, MAT_METAL);
    g.box(gx0, 7, gz0, gx1, 7, gz1, P.brassBright, MAT_METAL);
  }

  // 2. Upper octagonal step (y = 9..15, r = 35, cutSum = 49)
  fillOctagonLayer(g, cx, cz, 9, 13, 35, 49, P.walnutMain);
  fillOctagonLayer(g, cx, cz, 14, 15, 34, 48, P.rosewoodRich);
  // Gilded brass step-nosing ring along top of upper step
  for (const [nx0, nx1, nz0, nz1] of [
    [cx - 13, cx + 13, cz - 34, cz - 34],
    [cx - 13, cx + 13, cz + 34, cz + 34],
    [cx - 34, cx - 34, cz - 13, cz + 13],
    [cx + 34, cx + 34, cz - 13, cz + 13],
  ]) {
    g.box(nx0, 15, nz0, nx1, 15, nz1, P.brassBright, MAT_METAL);
  }

  // Recessed under-step accessory drawer front on front-right (+Z, +X) face of upper step
  g.box(cx + 8, 9, cz + 33, cx + 22, 14, cz + 35, P.rosewoodWarm);
  g.box(cx + 12, 11, cz + 35, cx + 18, 12, cz + 36, P.brassBright, MAT_METAL);
  g.box(cx + 14, 11, cz + 36, cx + 16, 12, cz + 37, P.ironDark, MAT_METAL);

  // 3. Exposed machined brass ring-gear & roller-bearing race (y = 16..17, r = 30)
  fillDiskLayer(g, cx, cz, 16, 17, 29, P.bronzeDark, MAT_METAL);
  // 16 perimeter gear teeth around the brass bearing collar
  for (let k = 0; k < 16; k += 1) {
    const ang = (k * Math.PI) / 8;
    const tx = Math.round(cx + Math.cos(ang) * 30.5);
    const tz = Math.round(cz + Math.sin(ang) * 30.5);
    g.box(tx - 1, 16, tz - 1, tx + 1, 17, tz + 1, P.brassBright, MAT_METAL);
  }
  // 4 bronze roller-bearing housing clamps around the cardinal points
  for (const [bx, bz] of [
    [cx + 31, cz],
    [cx - 31, cz],
    [cx, cz + 31],
    [cx, cz - 31],
  ]) {
    g.box(bx - 2, 15, bz - 2, bx + 2, 18, bz + 2, P.ironDark, MAT_METAL);
    g.box(bx - 1, 16, bz - 1, bx + 1, 17, bz + 1, P.brassAged, MAT_METAL);
  }

  // 4. Rotating circular turntable platter deck (y = 18..20 -> surfaceTopY = 0.36m, r = 28)
  fillDiskLayer(g, cx, cz, 18, 19, 28, P.brassAged, MAT_METAL);
  fillDiskLayer(g, cx, cz, 19, 20, 27, P.walnutDeep);
  // Recessed inlaid slate-blue presentation ring flush at y = 20 (zero garment fabric)
  fillDiskLayer(g, cx, cz, 20, 20, 24, P.slateInlay);
  // Inner rosewood medallion & radial brass alignment inlays flush on deck
  fillDiskLayer(g, cx, cz, 20, 20, 11, P.rosewoodRich);
  g.box(cx - 25, 20, cz, cx + 25, 20, cz, P.brassBright, MAT_METAL);
  g.box(cx, 20, cz - 25, cx, 20, cz + 25, P.brassBright, MAT_METAL);

  // 5. Empty central mannequin/garment-form mortise socket pedestal (y = 21..55, zero baked attire)
  fillDiskLayer(g, cx, cz, 21, 23, 8, P.walnutMain);
  fillDiskLayer(g, cx, cz, 24, 25, 6, P.brassAged, MAT_METAL);
  // 4 brass anchor bolts on the center flange
  for (const [fx, fz] of [
    [cx + 5, cz + 5],
    [cx - 5, cz + 5],
    [cx + 5, cz - 5],
    [cx - 5, cz - 5],
  ]) {
    g.box(fx, 24, fz, fx, 24, fz, P.brassBright, MAT_METAL);
  }
  // Fluted dark-walnut vertical socket column (y = 26..50)
  fillDiskLayer(g, cx, cz, 26, 50, 3, P.walnutDeep);
  fillDiskLayer(g, cx, cz, 32, 33, 4, P.brassBright, MAT_METAL);
  fillDiskLayer(g, cx, cz, 42, 43, 4, P.brassBright, MAT_METAL);
  // Open hollow brass bayonet-lock mortise cup at top (y = 51..55, empty cavity inside)
  fillDiskLayer(g, cx, cz, 51, 55, 4, P.brassBright, MAT_METAL);
  g.box(cx - 2, 52, cz - 2, cx + 2, 55, cz + 2, 0);

  // 6. Side manual turntable rotation crank & brass handwheel (+X side, x = 80..84)
  g.box(cx + 31, 16, cz - 1, cx + 35, 18, cz + 1, P.ironDark, MAT_METAL);
  g.box(cx + 35, 14, cz - 4, cx + 36, 20, cz + 4, P.brassBright, MAT_METAL);
  g.box(cx + 35, 16, cz - 2, cx + 36, 18, cz + 2, 0);
  g.box(cx + 37, 19, cz + 3, cx + 39, 20, cz + 4, P.rosewoodWarm);

  // 7. Front slanted brass exhibit nameplate lectern frame (+Z rim, z = 84..91)
  g.box(cx - 6, 9, cz + 36, cx + 6, 12, cz + 40, P.walnutDeep);
  g.box(cx - 2, 13, cz + 37, cx + 2, 24, cz + 39, P.bronzeDark, MAT_METAL);
  // Slanted brass nameplate bezel & ivory inscription tablet (y = 23..29)
  for (let step = 0; step < 6; step += 1) {
    const py = 23 + step;
    const pz = cz + 41 - Math.floor(step / 2);
    g.box(cx - 10, py, pz - 1, cx + 10, py, pz, P.brassBright, MAT_METAL);
    if (step >= 1 && step <= 4) {
      g.box(cx - 8, py, pz, cx + 8, py, pz, P.ivoryPlaque);
    }
  }

  // 8. Eight low perimeter brass stanchion bollards around the lower plinth corners (zero ropes)
  const bollardCoords = [
    [cx - 38, cz - 18],
    [cx - 18, cz - 38],
    [cx + 18, cz - 38],
    [cx + 38, cz - 18],
    [cx + 38, cz + 18],
    [cx + 18, cz + 38],
    [cx - 18, cz + 38],
    [cx - 38, cz + 18],
  ];
  for (const [bx, bz] of bollardCoords) {
    buildStanchionBollard(g, P, bx, bz, 9);
  }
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
  buildDaisVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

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
  handle.groundOffsetY = 0;

  return handle;
}
