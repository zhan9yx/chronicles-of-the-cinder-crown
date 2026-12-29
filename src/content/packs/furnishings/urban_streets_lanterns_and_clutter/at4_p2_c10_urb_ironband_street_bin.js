/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_ironband_street_bin.js
 * Phase 2 (S2_PHASE2) Wave P2A02 Seat neon01 Standalone Atomic Furnishing Module:
 * `c10_urb_ironband_street_bin` - 铁箍街巷杂物桶 (Iron-Banded Cedar Street Bin).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: three dressed-bluestone and cast-iron support feet resting
 *     flush on Y = 0, thick 16-stave tapered hardwood barrel bound with twin riveted forged-iron
 *     hoops and an iron rim collar, genuinely hollowed interior cavity via `g.clear(...)`, twin
 *     side forged-iron drop-ring carrying handles, front engraved brass civic sanitation plaque,
 *     and a rear iron-hinged slightly-tilted rain-shedding oak lid with brass front grip.
 *  2. Strictly zero baked pickupable clutter or tools (no baked waste paper, empty bottles,
 *     wood shavings, brooms, or dustpans); all street disposal, temporary rim placement, and
 *     plaque inspection bind dynamically via `atomicSpec` (`storage`, `surface`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'street_bin'` with
 *     `slots === 8`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`, hinge archived in `articulationMetadata`), and flush
 *     floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_ironband_street_bin';

const VS = 0.014; // 14mm street cooperage and riveted ironwork grain
const DIM_X = 60; // 0.84m width
const DIM_Y = 76; // 1.064m height
const DIM_Z = 60; // 0.84m depth

const CX = 30;
const CZ = 30;
const SURFACE_TOP_Y = +(58 * VS).toFixed(4); // 0.812m bin rim / lid ledge height

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    id: 'lid_street_bin_hinge',
    kind: 'hinged_rain_shedding_bin_lid',
    pivotMeters: [toLocalX(CX), toLocalY(58), toLocalZ(CZ - 16)],
    axis: 'x',
    swingDeg: 75,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铁箍街巷杂物桶',
  nameEn: 'Iron-Banded Cedar Street Bin',
  lore: '三足青石垫脚稳托加厚雪松木板条桶身，腰间箍以双道铆钉锻铁扁带，桶腔深凹空置，配后沿铁铰链微倾防雨桶盖、双侧锻铁提耳环与前侧黄铜市容铭牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 1.008,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'urban',
    'street_bin',
    'storage_chest',
    'ironband',
    'atomic_host',
    'p2a02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'street_bin',
    slots: 8,
    capacityKg: 30,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bin_front',
      role: 'street_bin_disposal',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(68) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_plaque_front',
      role: 'civic_sanitation_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(CZ),
      hx: +(13 * VS).toFixed(4),
      hz: +(13 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_street_bin_cavity',
      kind: 'storage',
      socket: 'sock_bin_front',
      at: Object.freeze([toLocalX(CX), toLocalY(34), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'street_litter',
        'scrap_paper',
        'empty_bottle',
        'broken_wood',
        'ash_bag',
        'misc_clutter',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'surface_bin_lid_ledge',
      kind: 'surface',
      socket: 'sock_bin_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'empty_bottle',
        'street_litter',
        'rag_cloth',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.36, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'text_civic_bin_plaque',
      kind: 'text',
      socket: 'sock_plaque_front',
      at: Object.freeze([toLocalX(CX), toLocalY(31), toLocalZ(CZ + 18)]),
    }),
  ]),
});

function setCell(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col, mat);
}

function clearCell(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.clear(ix, iy, iz);
}

function stampStrand(g, pts, col, r, mat) {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const bluestoneDark = paint('ashlar', 0x424852);
  const bluestone = paint('ashlar', 0x67707c);
  const cedarDark = paint('timber', 0x52341c);
  const cedarMain = paint('timber', 0x7c502c);
  const cedarWarm = paint('timber', 0x9c693d);
  const ironDark = paint('metal', 0x22262e);
  const ironCast = paint('metal', 0x3f4654);
  const brass = paint('metal', 0xd6a43e);
  const bronze = paint('metal', 0x8c622c);

  // 1. Three bluestone-and-iron tripod feet resting strictly flush on Y = 0 (y=0..6)
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const fx = Math.round(CX + Math.cos(ang) * 12);
    const fz = Math.round(CZ + Math.sin(ang) * 12);
    g.box(fx - 3, 0, fz - 3, fx + 3, 3, fz + 3, bluestoneDark, 'ashlar');
    g.box(fx - 2, 3, fz - 2, fx + 2, 6, fz + 2, bluestone, 'ashlar');
    g.box(fx - 2, 5, fz - 2, fx + 2, 7, fz + 2, ironDark, 'forged_metal');
  }

  // 2. Thick 16-stave tapered hardwood barrel body (y=6..58) with true hollowed cavity via g.clear()
  for (let y = 6; y <= 58; y++) {
    const t = (y - 6) / 52;
    const rOut = 14.0 + t * 3.0;
    const ri = Math.ceil(rOut + 1);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.2) continue;
        const staveIdx = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 16);
        const col = y <= 9 ? cedarDark : staveIdx % 2 === 0 ? cedarMain : cedarWarm;
        setCell(g, CX + dx, y, CZ + dz, col, 'timber');
      }
    }
  }
  // Truly hollow the deep interior cavity using g.clear() (NEVER passing 0 as color!)
  for (let y = 10; y <= 58; y++) {
    const t = (y - 6) / 52;
    const rIn = 14.0 + t * 3.0 - 2.6;
    const ri = Math.ceil(rIn);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dz) < rIn) {
          clearCell(g, CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 3. Twin wide riveted forged-iron hoops + base ring + top rim collar
  for (const [y0, y1, rBase, hasRivets] of [
    [6, 9, 14.5, false],
    [16, 20, 15.2, true],
    [43, 47, 16.7, true],
    [56, 58, 17.4, false],
  ]) {
    const ri = Math.ceil(rBase + 1);
    for (let y = y0; y <= y1; y++) {
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dz);
          if (d >= rBase - 1.4 && d <= rBase + 0.25) {
            setCell(g, CX + dx, y, CZ + dz, y === y0 || y === y1 ? ironDark : ironCast, 'forged_metal');
          }
        }
      }
    }
    if (hasRivets) {
      const yMid = Math.round((y0 + y1) * 0.5);
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        setCell(g, CX + Math.cos(ang) * (rBase + 0.6), yMid, CZ + Math.sin(ang) * (rBase + 0.6), brass, 'brass');
      }
    }
  }

  // 4. Twin side forged-iron carrying drop-ring handles (`x = CX +- 18`)
  for (const dir of [-1, 1]) {
    const hx = CX + dir * 16;
    g.box(hx - 1, 36, CZ - 3, hx + 1, 41, CZ + 3, ironDark, 'forged_metal');
    setCell(g, hx + dir, 39, CZ, brass, 'brass');
    stampStrand(
      g,
      [
        [hx + dir * 1, 38, CZ - 3],
        [hx + dir * 3, 33, CZ - 2],
        [hx + dir * 3, 31, CZ],
        [hx + dir * 3, 33, CZ + 2],
        [hx + dir * 1, 38, CZ + 3],
      ],
      ironCast,
      0.95,
      'forged_metal'
    );
  }

  // 5. Front engraved brass civic sanitation plaque (`text_civic_bin_plaque`, z=CZ+16..18, y=26..37)
  g.box(CX - 7, 26, CZ + 15, CX + 7, 37, CZ + 17, ironDark, 'forged_metal');
  g.box(CX - 6, 27, CZ + 16, CX + 6, 36, CZ + 18, brass, 'brass');
  g.box(CX - 4, 33, CZ + 18, CX + 4, 34, CZ + 19, bronze, 'brass');
  g.box(CX - 4, 30, CZ + 18, CX + 3, 31, CZ + 19, ironDark, 'forged_metal');
  g.box(CX - 3, 28, CZ + 18, CX + 2, 29, CZ + 19, ironDark, 'forged_metal');

  // 6. Rear forged-iron hinge bracket & slightly-tilted rain-shedding oak lid (y=58..71)
  g.box(CX - 3, 52, CZ - 18, CX + 3, 62, CZ - 15, ironDark, 'forged_metal');
  g.box(CX - 4, 57, CZ - 18, CX + 4, 59, CZ - 16, brass, 'brass');
  for (let dz = -16; dz <= 16; dz++) {
    const lift = Math.max(0, Math.round((dz + 16) * 0.34));
    for (let dx = -16; dx <= 16; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 16.8) {
        const isRim = d >= 14.8;
        const col = isRim ? ironDark : Math.abs(dx) % 5 === 0 ? cedarDark : cedarMain;
        const mat = isRim ? 'forged_metal' : 'timber';
        setCell(g, CX + dx, 59 + lift, CZ + dz, col, mat);
        setCell(g, CX + dx, 60 + lift, CZ + dz, col, mat);
      }
    }
  }
  // Curved brass front lid-lift handle atop front lip of tilted lid
  g.box(CX - 4, 69, CZ + 11, CX + 4, 71, CZ + 13, brass, 'brass');
  g.box(CX - 4, 71, CZ + 11, CX - 3, 73, CZ + 13, brass, 'brass');
  g.box(CX + 3, 71, CZ + 11, CX + 4, 73, CZ + 13, brass, 'brass');
  g.box(CX - 4, 72, CZ + 11, CX + 4, 73, CZ + 13, brass, 'brass');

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
    articulationMetadata: ARTICULATION_METADATA,
  });

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.articulationMetadata = ARTICULATION_METADATA;
  return handle;
}
