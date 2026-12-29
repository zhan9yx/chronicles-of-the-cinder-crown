/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_salted_fish_drying_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A03 Seat neon01 Standalone Atomic Furnishing Module:
 * `c10_urb_salted_fish_drying_rack` - 咸鱼晾晒木架 (Salted-Fish A-Frame Drying Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: coastal-harbor dressed-bluestone anti-damp foot plinths
 *     resting flush on Y = 0, two pairs of angled weathered-cedar A-frame uprights bound with
 *     hemp-rope X-lashings, upper and mid-front ventilated drying cross-poles studded with 13
 *     empty forged-iron J-hooks, bottom dry slatted timber drip-catch and empty recessed salt-pan
 *     frame (`surfaceTopY = 0.252m`), and a West-side brass-trimmed harbor fishery berth plaque.
 *  2. Strictly zero baked pickupable goods or water (no baked dried fish, squid, fish baskets,
 *     salt sacks, wooden salting tubs, herb bundles, filleting knives, or water voxels); all
 *     air-drying, curing, tray placement, and storage bind dynamically via `atomicSpec`
 *     (`station`, `display`, `surface`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'drying_rack'` with
 *     `slots === 12`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_salted_fish_drying_rack';

const VS = 0.018; // 18mm coastal cedar joinery and forged-iron hook grain
const DIM_X = 114; // 2.052m width
const DIM_Y = 104; // 1.872m height
const DIM_Z = 56; // 1.008m depth

const CX = 57;
const CZ = 28;
const SURFACE_TOP_Y = +(14 * VS).toFixed(4); // 0.252m dry slatted drip-catch & salt-tray deck

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '咸鱼晾晒木架',
  nameEn: 'Salted-Fish A-Frame Drying Rack',
  lore: '海港防潮青石墩托起两对麻绳绑扎的杉木人字斜撑立柱，上中双层空置通风横晒杆排布锻铁挂钩，底部架设防滴油空置木接水盐盘架，左侧嵌黄铜渔港牌号。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.782,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'urban',
    'harbor',
    'drying_rack',
    'salted_fish',
    'atomic_host',
    'p2a03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'drying_rack',
    slots: 12,
    capacityKg: 36,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_front',
      role: 'fish_drying_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(70) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_plaque_west',
      role: 'harbor_berth_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(11), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(11), y: 0, z: toLocalZ(50) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(11), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(CZ),
      hx: +(40 * VS).toFixed(4),
      hz: +(13 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_fish_drying',
      kind: 'station',
      domain: 'drying',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(57), toLocalZ(39)]),
    }),
    Object.freeze({
      id: 'display_upper_hook_bar',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(86), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'salted_fish',
        'dried_squid',
        'cured_meat',
        'herb_bundle',
        'kelp_strip',
      ]),
      clearanceM: Object.freeze([1.56, 0.44, 0.24]),
    }),
    Object.freeze({
      id: 'display_lower_hook_bar',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(51), toLocalZ(39)]),
      accepts: Object.freeze([
        'salted_fish',
        'dried_squid',
        'cured_meat',
        'kelp_strip',
      ]),
      clearanceM: Object.freeze([1.44, 0.44, 0.24]),
    }),
    Object.freeze({
      id: 'surface_drip_salt_tray',
      kind: 'surface',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'fish_basket',
        'salt_sack',
        'fillet_knife',
        'brine_tray',
        'wooden_tub',
        'fish',
        'seafood',
        'cleaver',
        'wooden_bucket',
        'produce_basket',
        'burlap_sack',
      ]),
      clearanceM: Object.freeze([1.48, 0.48, 0.48]),
    }),
    Object.freeze({
      id: 'storage_curing_rack',
      kind: 'storage',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(68), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'salted_fish',
        'dried_squid',
        'cured_meat',
        'salt_sack',
        'fish_basket',
      ]),
      slots: 12,
    }),
    Object.freeze({
      id: 'text_harbor_rack_plaque',
      kind: 'text',
      socket: 'sock_plaque_west',
      at: Object.freeze([toLocalX(11), toLocalY(69), toLocalZ(38)]),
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

function stampIronHook(g, hx, topY, hz, ironCol, mat = 'forged_metal') {
  // Forged-iron collar + empty J-shaped hanging hook below cross-pole
  g.box(hx - 1, topY, hz - 2, hx + 1, topY + 3, hz + 2, ironCol, mat);
  g.box(hx, topY - 4, hz, hx, topY, hz, ironCol, mat);
  g.box(hx, topY - 5, hz, hx, topY - 4, hz + 2, ironCol, mat);
  g.box(hx, topY - 4, hz + 2, hx, topY - 2, hz + 2, ironCol, mat);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const bluestoneDark = paint('ashlar', 0x3e444e);
  const bluestone = paint('ashlar', 0x646e7a);
  const cedarDark = paint('timber', 0x50341e);
  const cedarMain = paint('timber', 0x7b5230);
  const pinePlank = paint('timber', 0xa4794b);
  const hempRope = paint('silk', 0xd1b379);
  const ironDark = paint('metal', 0x242830);
  const ironCast = paint('metal', 0x454d5c);
  const brass = paint('metal', 0xd6a43e);
  const bronze = paint('metal', 0x8f642c);

  // 1. Two dressed-bluestone anti-damp sleeper plinths resting strictly flush on Y = 0
  //    & two pairs of crossed weathered-cedar A-frame uprights (x=12 & x=102)
  for (const lx of [12, 102]) {
    g.box(lx - 4, 0, 5, lx + 4, 3, 51, bluestoneDark, 'ashlar');
    g.box(lx - 3, 3, 6, lx + 3, 6, 50, bluestone, 'ashlar');
    // Forged-iron leg anchor brackets on bluestone plinths
    g.box(lx - 2, 6, 7, lx + 2, 9, 12, ironDark, 'forged_metal');
    g.box(lx - 2, 6, 44, lx + 2, 9, 49, ironDark, 'forged_metal');
    // Crossed cedar A-frame uprights meeting cleanly at apex (y=92, z=28)
    stampStrand(
      g,
      [
        [lx, 6, 9],
        [lx, 98, 30],
      ],
      cedarMain,
      2.2,
      'timber'
    );
    stampStrand(
      g,
      [
        [lx, 6, 47],
        [lx, 98, 26],
      ],
      cedarMain,
      2.2,
      'timber'
    );
    // Hemp-rope X-lashing collars at A-frame apex & mid tie-beam joints
    g.box(lx - 3, 89, 25, lx + 3, 95, 31, hempRope, 'fabric');
    g.box(lx - 2, 54, 15, lx + 2, 58, 41, cedarDark, 'timber');
    g.box(lx - 3, 53, 16, lx + 3, 59, 20, hempRope, 'fabric');
    g.box(lx - 3, 53, 36, lx + 3, 59, 40, hempRope, 'fabric');
  }

  // 2. Bottom dry slatted timber drip-catch & empty recessed salt-pan deck (`SURFACE_TOP_Y = 0.252m`)
  // Longitudinal oak stringers uniting both bluestone plinths (y=6..10)
  g.box(12, 6, 14, 102, 10, 18, cedarDark, 'timber');
  g.box(12, 6, 38, 102, 10, 42, cedarDark, 'timber');
  // Slatted pine tray deck & raised perimeter drip-guard curbs (y=10..14)
  for (let x = 14; x <= 98; x += 4) {
    g.box(x, 10, 14, x + 3, 12, 42, x % 8 === 6 ? pinePlank : cedarMain, 'timber');
  }
  g.box(14, 12, 13, 100, 14, 15, cedarDark, 'timber');
  g.box(14, 12, 41, 100, 14, 43, cedarDark, 'timber');
  g.box(14, 12, 13, 16, 14, 43, cedarDark, 'timber');
  g.box(98, 12, 13, 100, 14, 43, cedarDark, 'timber');
  // Center wooden divider creating two empty dry drip/salt tray bays (ZERO baked water or salt!)
  g.box(CX - 1, 12, 14, CX + 1, 14, 42, cedarDark, 'timber');
  // Corner iron reinforcement straps on bottom tray frame
  for (const [cx0, cz0] of [
    [14, 13],
    [98, 13],
    [14, 41],
    [98, 41],
  ]) {
    g.box(cx0, 11, cz0, cx0 + 2, 14, cz0 + 2, ironDark, 'forged_metal');
  }

  // 3. Upper & mid-front empty ventilated drying cross-poles + 13 empty forged-iron J-hooks
  // Upper cross-pole (y=90..94, z=26..30, x=6..108) with carved ventilation notches along top
  g.box(6, 90, 26, 108, 94, 30, pinePlank, 'timber');
  for (let nx = 20; nx <= 96; nx += 12) {
    g.clearBox(nx, 93, 27, nx + 2, 94, 29);
  }
  // 7 empty forged-iron hanging hooks along upper pole (ZERO baked fish!)
  for (let i = 0; i < 7; i++) {
    stampIronHook(g, 21 + i * 12, 90, CZ, ironCast, 'forged_metal');
  }

  // Mid-front cross-pole (y=55..59, z=37..41, x=8..106) with carved ventilation notches
  g.box(8, 55, 37, 106, 59, 41, pinePlank, 'timber');
  for (let nx = 24; nx <= 92; nx += 13) {
    g.clearBox(nx, 58, 38, nx + 2, 59, 40);
  }
  // 6 empty forged-iron hanging hooks along mid-front pole (ZERO baked squid!)
  for (let j = 0; j < 6; j++) {
    stampIronHook(g, 24 + j * 13, 55, 39, ironCast, 'forged_metal');
  }

  // Mid-rear horizontal stabilizer beam (y=55..58, z=15..18, x=10..104)
  g.box(10, 55, 15, 104, 58, 18, cedarDark, 'timber');

  // 4. West-side brass-trimmed harbor fishery berth plaque (`text_harbor_rack_plaque`, y=62..76)
  g.box(6, 62, 34, 17, 76, 37, cedarDark, 'timber');
  g.box(7, 63, 36, 16, 75, 38, brass, 'brass');
  g.box(8, 72, 38, 15, 73, 39, bronze, 'brass');
  g.box(8, 69, 38, 14, 70, 39, ironDark, 'forged_metal');
  g.box(8, 66, 38, 13, 67, 39, ironDark, 'forged_metal');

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
