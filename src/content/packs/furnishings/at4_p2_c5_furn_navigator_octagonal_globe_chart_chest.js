/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_navigator_octagonal_globe_chart_chest.js
 * Phase 2 (S2_PHASE2) Wave P2A09 Seat 1 Standalone Atomic Furnishing Module:
 * `c5_furn_navigator_octagonal_globe_chart_chest` - 航海士八角地球仪海图柜 (Navigator Octagonal Globe & Chart Chest).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: captain's-cabin octagonal rosewood-and-brass sea-chart
 *     cabinet with anti-damp stepped octagonal wood plinth resting flush on Y = 0, four cardinal
 *     sides fitted with four-tier shallow flat map drawers and forged brass bail pulls, broad
 *     empty octagonal chart-spreading tabletop (`surfaceTopY = 0.864m`) inlaid flush with a
 *     brass compass-rose degree ring, and an empty brass semicircular meridian-and-horizon globe
 *     cradle stand mounted on the East-rear deck quadrant.
 *  2. Strictly zero baked pickupable items or instruments (no baked globe sphere, spyglass,
 *     sextant, pocket compass, parchment sea-chart rolls, quills, or inkwells); all chart
 *     spreading, globe/instrument display, flat-drawer scroll storage, and plaque reading bind
 *     dynamically via `atomicSpec` (`surface`, `display`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'chart_drawer_chest'`
 *     with `slots === 16`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_navigator_octagonal_globe_chart_chest';

const VS = 0.016; // 16mm rosewood marquetry, brass compass-rose inlay & meridian globe cradle
const DIM_X = 76; // 1.216m octagonal span
const DIM_Y = 84; // 1.344m height to top of empty brass meridian arc
const DIM_Z = 76; // 1.216m octagonal span

const CX = 38;
const CZ = 38;
const DESK_TOP_GY = 54;
const SURFACE_TOP_Y = +(DESK_TOP_GY * VS).toFixed(4); // 0.864m empty octagonal chart-table top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

function inOctagon(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= radius && az <= radius && ax + az <= Math.round(radius * 1.42);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    partKey: 'cardinal_flat_chart_drawers',
    motionKind: 'slide_radial',
    note: 'Four-sided shallow flat sea-chart drawers with brass bail pulls; static single-mesh host in Phase 2.',
  }),
  Object.freeze({
    partKey: 'brass_meridian_globe_cradle',
    motionKind: 'revolve_y',
    note: 'Empty brass semicircular meridian arc and polar pivot sockets awaiting mounted globe ornament.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '航海士八角地球仪海图柜',
  nameEn: 'Navigator Octagonal Globe Stand and Sea-Chart Chest',
  lore: '航海室专用的八角形紫檀胡桃木镶铜海图柜，防潮八角木底座紧贴地面，四面排布黄铜拉手扁平图纸抽屉，宽厚空置八角展图桌面平嵌罗盘刻度铜环，一侧固装空置黄铜半圆子午环地球仪托架。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 1.312,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'display_shelf',
    'octagonal_globe',
    'sea_charts',
    'navigator',
    'atomic_host',
    'p2a09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'chart_drawer_chest',
    slots: 16,
    capacityKg: 60,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chest_south',
      role: 'chart_chest_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(88) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(76) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_chest_east',
      role: 'chart_chest_globe_side',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(92), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(29),
      z: toLocalZ(42),
      hx: +(16 * VS).toFixed(4),
      hz: +(16 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(52),
      z: toLocalZ(48),
      hx: +(10 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_chart_desk_west',
      kind: 'surface',
      socket: 'sock_chest_south',
      at: Object.freeze([toLocalX(29), SURFACE_TOP_Y, toLocalZ(42)]),
      accepts: Object.freeze([
        'sea_chart',
        'map_scroll',
        'sextant',
        'compass',
        'spyglass',
        'quill_inkwell',
        'logbook',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.56]),
    }),
    Object.freeze({
      id: 'surface_chart_desk_east',
      kind: 'surface',
      socket: 'sock_chest_east',
      at: Object.freeze([toLocalX(52), SURFACE_TOP_Y, toLocalZ(48)]),
      accepts: Object.freeze([
        'compass',
        'sextant',
        'spyglass',
        'quill_inkwell',
        'logbook',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.36, 0.40, 0.36]),
    }),
    Object.freeze({
      id: 'display_globe_meridian_cradle',
      kind: 'display',
      socket: 'sock_chest_east',
      at: Object.freeze([toLocalX(55), toLocalY(70), toLocalZ(29)]),
      accepts: Object.freeze([
        'celestial_globe',
        'terrestrial_globe',
        'armillary_sphere',
        'astrolabe',
        'brass_orrery',
      ]),
      clearanceM: Object.freeze([0.32, 0.32, 0.32]),
    }),
    Object.freeze({
      id: 'storage_flat_chart_drawers',
      kind: 'storage',
      socket: 'sock_chest_south',
      at: Object.freeze([toLocalX(CX), toLocalY(28), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'sea_chart',
        'map_scroll',
        'logbook',
        'compass',
        'sextant',
        'spyglass',
        'navigation_tool',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'text_chart_cabinet_plaque',
      kind: 'text',
      socket: 'sock_chest_south',
      at: Object.freeze([toLocalX(CX), toLocalY(47), toLocalZ(68)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    rosewoodMain: paint('timber', 0x6b3224),
    rosewoodLight: paint('timber', 0x854230),
    rosewoodDark: paint('timber', 0x471e15),
    walnutTrim: paint('timber', 0x593722),
    walnutTop: paint('timber', 0x784c30),
    brassGold: paint('metal', 0xd9aa44),
    brassDeep: paint('metal', 0x946b22),
    brassBright: paint('metal', 0xf0cc70),
    ironDark: paint('metal', 0x242931),
  };

  // 1. Octagonal anti-damp stepped hardwood plinth resting flush on Y = 0
  for (let gy = 0; gy <= 7; gy += 1) {
    const r = gy <= 3 ? 32 : 30;
    for (let gx = CX - r; gx <= CX + r; gx += 1) {
      for (let gz = CZ - r; gz <= CZ + r; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, r)) continue;
        const isEdge = !inOctagon(dx, dz, r - 1);
        const isBrassKick = isEdge && gy >= 1 && gy <= 2 && (Math.abs(dx) >= r - 3 || Math.abs(dz) >= r - 3);
        g.set(
          gx,
          gy,
          gz,
          isBrassKick ? pal.brassDeep : (gy === 0 || isEdge ? pal.rosewoodDark : pal.walnutTrim),
          isBrassKick ? 'brass' : 'timber'
        );
      }
    }
  }

  // 2. Octagonal rosewood/walnut cabinet body (gy = 8..49) with four-sided flat map drawers
  const bodyR = 28;
  for (let gy = 8; gy <= 49; gy += 1) {
    const isApronBand = gy === 8 || gy === 45 || gy === 49;
    for (let gx = CX - bodyR; gx <= CX + bodyR; gx += 1) {
      for (let gz = CZ - bodyR; gz <= CZ + bodyR; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, bodyR)) continue;
        const isOuter = !inOctagon(dx, dz, bodyR - 1);
        const isDiagonalCorner = isOuter && Math.abs(dx) > 10 && Math.abs(dz) > 10;
        const isBrassStrip = isDiagonalCorner && (gy === 10 || gy === 47 || (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && gy % 4 === 0));
        g.set(
          gx,
          gy,
          gz,
          isBrassStrip
            ? pal.brassGold
            : (isApronBand ? pal.rosewoodDark : (isOuter ? pal.rosewoodMain : pal.walnutTrim)),
          isBrassStrip ? 'brass' : 'timber'
        );
      }
    }
  }

  // Four-tier shallow flat chart drawers with recessed reveals & brass bail pulls on all 4 cardinal faces
  const drawerYs = [10, 19, 28, 37];
  for (const dy0 of drawerYs) {
    // South (+Z) and North (-Z) drawer faces
    for (const [faceZ, outDir] of [[CZ + bodyR, 1], [CZ - bodyR, -1]]) {
      g.box(CX - 10, dy0, faceZ, CX + 11, dy0 + 7, faceZ + 1, pal.rosewoodDark, 'timber');
      g.box(CX - 9, dy0 + 1, faceZ + outDir, CX + 10, dy0 + 6, faceZ + outDir + 1, pal.rosewoodLight, 'timber');
      // Brass bail pull handle & card plate centered on drawer front
      const pullZ = faceZ + outDir * 2;
      g.box(CX - 3, dy0 + 3, pullZ, CX + 4, dy0 + 5, pullZ + 1, pal.brassDeep, 'brass');
      g.box(CX - 2, dy0 + 3, pullZ, CX + 3, dy0 + 4, pullZ + 1, pal.brassBright, 'brass');
    }
    // East (+X) and West (-X) drawer faces
    for (const [faceX, outDir] of [[CX + bodyR, 1], [CX - bodyR, -1]]) {
      g.box(faceX, dy0, CZ - 10, faceX + 1, dy0 + 7, CZ + 11, pal.rosewoodDark, 'timber');
      g.box(faceX + outDir, dy0 + 1, CZ - 9, faceX + outDir + 1, dy0 + 6, CZ + 10, pal.rosewoodLight, 'timber');
      const pullX = faceX + outDir * 2;
      g.box(pullX, dy0 + 3, CZ - 3, pullX + 1, dy0 + 5, CZ + 4, pal.brassDeep, 'brass');
      g.box(pullX, dy0 + 3, CZ - 2, pullX + 1, dy0 + 4, CZ + 3, pal.brassBright, 'brass');
    }
  }

  // Front-South upper apron engraved brass ship-registry plaque (`text_chart_cabinet_plaque`)
  g.box(CX - 7, 45, CZ + bodyR, CX + 8, 49, CZ + bodyR + 2, pal.brassDeep, 'brass');
  g.box(CX - 6, 46, CZ + bodyR + 1, CX + 7, 48, CZ + bodyR + 2, pal.brassBright, 'brass');

  // 3. Broad empty octagonal chart-spreading desktop (`gy = 50..53`, top = 54 => 0.864m)
  for (let gy = 50; gy < DESK_TOP_GY; gy += 1) {
    const r = gy === 50 ? 31 : 33;
    for (let gx = CX - r; gx <= CX + r; gx += 1) {
      for (let gz = CZ - r; gz <= CZ + r; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, r)) continue;
        const isRim = !inOctagon(dx, dz, r - 2);
        const isBrassCorner = gy === 52 && isRim && Math.abs(dx) >= r - 2 && Math.abs(dz) >= 12;
        g.set(
          gx,
          gy,
          gz,
          isBrassCorner
            ? pal.brassGold
            : (isRim || gy === 50 ? pal.rosewoodDark : (gy === 53 ? pal.walnutTop : pal.rosewoodMain)),
          isBrassCorner ? 'brass' : 'timber'
        );
      }
    }
  }

  // Flush inlaid brass compass-rose degree ring on West-Center empty chart-working surface (`gy = 53`)
  const rcx = 30;
  const rcz = 42;
  for (let gx = rcx - 13; gx <= rcx + 13; gx += 1) {
    for (let gz = rcz - 13; gz <= rcz + 13; gz += 1) {
      const dx = gx - rcx;
      const dz = gz - rcz;
      const d = Math.hypot(dx, dz);
      const onOuterRing = d >= 11.4 && d <= 12.6;
      const onInnerRing = d >= 4.2 && d <= 5.2;
      const onCardinal = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && d >= 2 && d <= 12;
      const onIntercardinal = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.6 && d >= 3 && d <= 8.5;
      if (onOuterRing || onInnerRing) {
        g.set(gx, 53, gz, pal.brassGold, 'brass');
      } else if (onCardinal) {
        g.set(gx, 53, gz, pal.brassBright, 'brass');
      } else if (onIntercardinal) {
        g.set(gx, 53, gz, pal.brassDeep, 'brass');
      }
    }
  }
  g.set(rcx, 53, rcz, pal.brassBright, 'brass');

  // 4. Empty brass semicircular meridian-and-horizon globe cradle stand (East-rear desktop quadrant)
  const gcx = 54;
  const gcz = 28;
  // Turned stepped rosewood-and-brass circular pedestal base (gy = 54..58)
  for (let gy = 54; gy <= 57; gy += 1) {
    const r = gy === 54 ? 7.2 : (gy === 55 ? 6.2 : (gy === 56 ? 4.8 : 3.2));
    for (let gx = gcx - 8; gx <= gcx + 8; gx += 1) {
      for (let gz = gcz - 8; gz <= gcz + 8; gz += 1) {
        if (Math.hypot(gx - gcx, gz - gcz) <= r) {
          const isBrassRing = gy === 55 || gy === 57;
          g.set(gx, gy, gz, isBrassRing ? pal.brassDeep : pal.rosewoodDark, isBrassRing ? 'brass' : 'timber');
        }
      }
    }
  }
  // Short turned brass stem & lower polar pivot socket (gy = 58..61)
  g.box(gcx - 1, 58, gcz - 1, gcx + 2, 61, gcz + 2, pal.brassGold, 'brass');
  g.set(gcx, 61, gcz, pal.brassBright, 'brass');

  // Empty semicircular brass meridian cradle arc in the X-Y plane (center gy = 70, radius = 10.2)
  // Arc sweeps around the East (+X) side from bottom pole (gy = 60) to top pole (gy = 80), leaving center hollow!
  const arcCy = 70;
  const arcR = 10.2;
  for (let deg = -90; deg <= 90; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ax = Math.round(gcx + Math.cos(rad) * arcR);
    const ay = Math.round(arcCy + Math.sin(rad) * arcR);
    g.box(ax, ay, gcz - 1, ax + 2, ay + 2, gcz + 2, deg % 20 === 0 ? pal.brassBright : pal.brassGold, 'brass');
  }
  // Top polar pivot socket & tiny brass finial knob (gy = 80..83)
  g.box(gcx - 1, 79, gcz - 1, gcx + 2, 82, gcz + 2, pal.brassGold, 'brass');
  g.set(gcx, 82, gcz, pal.brassBright, 'brass');

  // Open horizontal brass horizon ring encircling the empty cradle space (gy = 70..71)
  for (let gx = gcx - 11; gx <= gcx + 11; gx += 1) {
    for (let gz = gcz - 11; gz <= gcz + 11; gz += 1) {
      const d = Math.hypot(gx - gcx, gz - gcz);
      if (d >= 9.2 && d <= 10.8) {
        g.set(gx, 70, gz, pal.brassDeep, 'brass');
        g.set(gx, 71, gz, ((gx + gz) % 4 === 0) ? pal.brassBright : pal.brassGold, 'brass');
      }
    }
  }
  // Three slender brass support struts from pedestal base up to the horizon ring
  for (const [sx, sz] of [[0, -1], [-1, 0], [0, 1]]) {
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const px = Math.round(gcx + sx * (5 + t * 5));
      const pz = Math.round(gcz + sz * (5 + t * 5));
      const py = 56 + i;
      g.set(px, py, pz, pal.brassDeep, 'brass');
    }
  }

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.64,
    metalness: 0.28,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
