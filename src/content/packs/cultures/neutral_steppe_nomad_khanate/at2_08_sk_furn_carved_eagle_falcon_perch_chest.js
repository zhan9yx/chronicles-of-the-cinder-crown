/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/at2_08_sk_furn_carved_eagle_falcon_perch_chest.js
 * AT2-08 Seat 6 Standalone Atomic Furnishing Module:
 * `c3_sk_furn_carved_eagle_falcon_perch_chest` - 雕鹰驯隼栖架储物箱 (Carved-Eagle Falcon Perch & Chest).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Steppe Nomad Khanate copper-bound carved dark-walnut falconry
 *     equipment chest and integrated leather-wrapped T-shaped falcon perch stand united on a
 *     carved larch sled-base plinth resting flush on Y = 0; features a hollow red-felt-lined
 *     storage cavity, hinged bronze-locked lid (`lid_falconry_chest`) with clear upper ledge
 *     (`surfaceTopY = 0.736m`), front relief-carved gilded-bronze steppe-eagle plaque with
 *     turquoise eye inlay, empty West-side forged-bronze gauntlet and bell peg hooks, and a
 *     tall turned birch-and-walnut T-perch crossbar wrapped in anti-slip oxhide leather with
 *     sculpted bronze eagle-head finials and a brass swivel leash ring.
 *  2. Strictly zero baked pickupable goods or live birds (no baked live falcon, leather
 *     gauntlet, falcon hood, whistle, lure pouch, meat, or scrolls); all falconry gear and
 *     perching birds bind dynamically via `atomicSpec` (`storage`, `display`, `surface`, `text`)
 *     ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === 14`, flush floor
 *     grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_sk_furn_carved_eagle_falcon_perch_chest';

const VS = 0.016; // 16mm steppe joinery and chased-bronze relief grain
const DIM_X = 114; // 1.824m width
const DIM_Y = 98; // 1.568m height
const DIM_Z = 62; // 0.992m depth

const CZ = 31;
const CHEST_CX = 40;
const PERCH_CX = 88;
const SURFACE_TOP_Y = +(46 * VS).toFixed(4); // 0.736m empty walnut chest lid top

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
    id: 'lid_falconry_chest_hinge',
    kind: 'bronze_hinged_falconry_chest_lid',
    node: 'lid_falconry_chest',
    pivotMeters: [toLocalX(CHEST_CX), toLocalY(40), toLocalZ(14)],
    axis: 'x',
    swingDeg: 100,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '雕鹰驯隼栖架储物箱',
  nameEn: 'Carved-Eagle Falcon Perch and Equipment Chest',
  lore: '草原游牧汗国工艺打造的包铜雕花胡桃木驯隼器材箱与一体式皮革缠绕T型栖鹰木架，箱面嵌雕鹰浮雕铜饰板配铜锁铰链箱盖，箱侧设空置护手与铜铃挂钩，顶设防滑缠革空置栖鹰横杆与黄铜系脚环。',
  category: 'furnishing',
  domain: 'cultures',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.488,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'cultures',
    'steppe_nomad',
    'furnishing',
    'storage_chest',
    'falcon_perch',
    'atomic_host',
    'at2_08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 14,
    capacityKg: 36,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'lid_falconry_chest',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 100]),
      pivot: Object.freeze([toLocalX(CHEST_CX), toLocalY(40), toLocalZ(14)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chest_front',
      role: 'falconry_storage_chest',
      part: 'lid_falconry_chest',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_side_hooks_west',
      role: 'gauntlet_and_bell_hooks',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-6), y: 0, z: toLocalZ(CZ) }),
        facingRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(4), y: 0, z: toLocalZ(CZ) }),
        facingRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(-8), y: 0, z: toLocalZ(CZ) }),
        facingRad: Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_falcon_perch_front',
      role: 'falcon_perch_display',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERCH_CX), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERCH_CX), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERCH_CX), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_eagle_plaque_front',
      role: 'eagle_relief_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHEST_CX), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CHEST_CX),
      z: toLocalZ(CZ),
      hx: +(28 * VS).toFixed(4),
      hz: +(16 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_falconry_chest',
      kind: 'storage',
      socket: 'sock_chest_front',
      node: 'lid_falconry_chest',
      at: Object.freeze([toLocalX(CHEST_CX), toLocalY(24), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'falconry_glove',
        'falcon_hood',
        'falcon_whistle',
        'lure_pouch',
        'cured_meat',
        'leather_jesses',
      ]),
      slots: 14,
    }),
    Object.freeze({
      id: 'surface_chest_lid_top',
      kind: 'surface',
      socket: 'sock_chest_front',
      node: 'lid_falconry_chest',
      at: Object.freeze([toLocalX(CHEST_CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'falconry_glove',
        'falcon_hood',
        'falcon_whistle',
        'lure_pouch',
        'cured_meat',
      ]),
      clearanceM: Object.freeze([0.88, 0.42, 0.52]),
    }),
    Object.freeze({
      id: 'surface_side_gear_hooks',
      kind: 'surface',
      socket: 'sock_side_hooks_west',
      at: Object.freeze([toLocalX(8), toLocalY(31), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'falconry_glove',
        'falcon_bell',
        'falcon_whistle',
        'leather_jesses',
      ]),
      clearanceM: Object.freeze([0.24, 0.44, 0.48]),
    }),
    Object.freeze({
      id: 'display_falcon_perch',
      kind: 'display',
      socket: 'sock_falcon_perch_front',
      at: Object.freeze([toLocalX(PERCH_CX), toLocalY(91), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'hunting_falcon',
        'steppe_eagle',
        'gyrfalcon',
        'falcon_companion',
        'falcon_hood',
      ]),
      clearanceM: Object.freeze([0.56, 0.64, 0.44]),
    }),
    Object.freeze({
      id: 'text_eagle_crest_plaque',
      kind: 'text',
      socket: 'sock_eagle_plaque_front',
      at: Object.freeze([toLocalX(CHEST_CX), toLocalY(23), toLocalZ(50)]),
    }),
  ]),
});

function setCell(g, x, y, z, col) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col);
}

function stampLathe(g, cx, cz, profile, col) {
  for (let i = 0; i < profile.length - 1; i++) {
    const [y0, r0] = profile[i];
    const [y1, r1] = profile[i + 1];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y++) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = r0 + (r1 - r0) * t;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dz * dz <= r * r + 0.25) {
            setCell(g, cx + dx, y, cz + dz, col);
          }
        }
      }
    }
  }
}

function stampStrand(g, pts, col, r) {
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
              setCell(g, px + dx, py + dy, pz + dz, col);
            }
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const walnutDark = paint('timber', 0x3f2718);
  const walnutMain = paint('timber', 0x633e25);
  const birchInlay = paint('timber', 0xc9b392);
  const oxhideWrap = paint('fur', 0x70452b);
  const oxhideGrip = paint('fur', 0x4f2e1c);
  const madderFelt = paint('silk', 0x8f2c24);
  const bronzeAged = paint('metal', 0x8d6330);
  const brassGilded = paint('metal', 0xdca742);
  const ironDark = paint('metal', 0x2a2d36);
  const turquoise = paint('glaze', 0x35968d);

  // 1. Carved dark-walnut sled-base plinth resting flush on Y = 0 (x=6..106, z=12..50, y=0..5)
  g.box(6, 0, 12, 106, 4, 50, walnutDark);
  g.box(8, 4, 14, 104, 6, 48, walnutMain);
  // Under-chest sled arch cutout (leaving solid runners flush on Y = 0 on left & right)
  g.clearBox(22, 0, 12, 58, 2, 50);
  // Bronze sled-runner corner reinforcement shoes
  for (const [rx, rz] of [
    [6, 12],
    [102, 12],
    [6, 46],
    [102, 46],
  ]) {
    g.box(rx, 0, rz, rx + 4, 4, rz + 4, bronzeAged);
  }

  // 2. Copper-bound carved walnut falconry equipment chest (x=10..70, y=6..40, z=14..48)
  // Hollow red-felt-lined interior (ZERO baked scrolls, pouches, or gear!)
  g.box(10, 6, 14, 70, 40, 48, walnutMain);
  g.clearBox(14, 10, 18, 66, 40, 44);
  g.box(14, 9, 18, 66, 10, 44, madderFelt);
  // Exterior copper-bronze vertical corner angle straps & gilded rivet studs
  for (const cx of [10, 68]) {
    for (const kz of [14, 46]) {
      g.box(cx, 6, kz, cx + 2, 40, kz + 2, bronzeAged);
      setCell(g, cx + 1, 14, kz + (kz > 30 ? 2 : 0), brassGilded);
      setCell(g, cx + 1, 32, kz + (kz > 30 ? 2 : 0), brassGilded);
    }
  }
  // Decorative steppe-scrollwork birch border frame on front & rear faces
  g.box(14, 9, 48, 66, 37, 49, walnutDark);
  g.box(16, 11, 48, 64, 35, 49, birchInlay);
  g.box(18, 13, 48, 62, 33, 49, walnutMain);
  g.box(16, 11, 13, 64, 35, 14, birchInlay);
  // Front relief-carved gilded-bronze Steppe Eagle medallion plaque (`text_eagle_crest_plaque`)
  g.box(24, 15, 49, 56, 31, 50, bronzeAged);
  // Sculpted outstretched eagle wings & torso relief in gilded brass
  g.box(37, 17, 50, 43, 29, 51, brassGilded);
  stampStrand(
    g,
    [
      [38, 25, 50],
      [30, 28, 50],
      [25, 23, 50],
    ],
    brassGilded,
    1.5
  );
  stampStrand(
    g,
    [
      [42, 25, 50],
      [50, 28, 50],
      [55, 23, 50],
    ],
    brassGilded,
    1.5
  );
  stampStrand(
    g,
    [
      [38, 21, 50],
      [31, 20, 50],
    ],
    brassGilded,
    1.1
  );
  stampStrand(
    g,
    [
      [42, 21, 50],
      [49, 20, 50],
    ],
    brassGilded,
    1.1
  );
  setCell(g, 40, 27, 51, turquoise); // turquoise eagle-crest gem
  // Rear bronze lid hinge knuckles
  for (const hx of [18, 56]) {
    g.box(hx, 37, 13, hx + 5, 40, 14, bronzeAged);
  }

  // 3. Empty West-side forged-bronze gauntlet & bell peg hooks (x=6..10, y=26..35, ZERO baked items!)
  g.box(9, 26, 20, 10, 35, 42, bronzeAged);
  for (const hz of [24, 38]) {
    g.box(6, 29, hz, 10, 31, hz + 2, brassGilded);
    g.box(6, 30, hz, 7, 34, hz + 2, brassGilded);
  }
  // Forged-bronze lifting ring on West flank below hooks
  g.box(8, 17, 26, 10, 22, 36, ironDark);
  g.clearBox(8, 18, 28, 10, 21, 34);

  // 4. Hinged chamfered walnut chest lid (`lid_falconry_chest`, y=40..46, clear flat top at y=46)
  g.box(9, 40, 13, 71, 44, 49, walnutDark);
  g.box(11, 44, 15, 69, 46, 47, walnutMain); // clean flat top -> SURFACE_TOP_Y = 0.736m
  // Twin bronze lid binding straps & front gilded lock hasp
  for (const sx of [18, 56]) {
    g.box(sx, 40, 13, sx + 4, 46, 49, bronzeAged);
    setCell(g, sx + 2, 46, 31, brassGilded);
  }
  g.box(36, 36, 49, 44, 44, 51, brassGilded);
  g.box(39, 38, 51, 41, 41, 52, ironDark);

  // 5. Integrated leather-wrapped T-shaped falcon perch stand (PERCH_CX=88, y=6..91, ZERO baked bird!)
  // Turned walnut & birch-collared perch pedestal column
  stampLathe(
    g,
    PERCH_CX,
    CZ,
    [
      [6, 7.2],
      [11, 5.4],
      [16, 3.8],
      [42, 3.3],
      [46, 4.6],
      [50, 3.1],
      [78, 2.9],
      [84, 4.4],
    ],
    walnutMain
  );
  // Decorative birch & gilded-brass turning rings along perch mast
  for (const ry of [15, 45, 76]) {
    stampLathe(
      g,
      PERCH_CX,
      CZ,
      [
        [ry, 4.8],
        [ry + 2, 4.8],
      ],
      ry === 45 ? brassGilded : birchInlay
    );
  }
  // Curved dark-walnut structural knee braces uniting perch mast to chest lower side (y <= 34)
  stampStrand(
    g,
    [
      [70, 18, CZ],
      [79, 23, CZ],
      [PERCH_CX, 30, CZ],
    ],
    walnutDark,
    2.4
  );
  stampStrand(
    g,
    [
      [70, 32, CZ],
      [79, 42, CZ],
      [PERCH_CX, 54, CZ],
    ],
    walnutMain,
    1.9
  );
  // Brass swivel falcon-leash tether ring mounted beneath the T-bar (y=79..84)
  g.box(PERCH_CX - 1, 80, CZ + 3, PERCH_CX + 1, 85, CZ + 6, brassGilded);
  g.clearBox(PERCH_CX, 81, CZ + 4, PERCH_CX, 84, CZ + 5);

  // 6. Anti-slip oxhide-leather-wrapped T-shaped horizontal perch crossbar (x=70..106, y=85..91)
  for (let px = 71; px <= 105; px++) {
    const isBand = Math.floor((px - 71) / 3) % 2 === 0;
    const col = isBand ? oxhideWrap : oxhideGrip;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (dy * dy + dz * dz <= 9.5) {
          setCell(g, px, 88 + dy, CZ + dz, col);
        }
      }
    }
  }
  // Sculpted gilded-bronze carved eagle-head finials capping both ends of the T-perch
  for (const [fx, dir] of [
    [68, -1],
    [108, 1],
  ]) {
    g.box(fx - 2, 85, CZ - 3, fx + 2, 91, CZ + 3, bronzeAged);
    g.box(fx + dir * 2, 87, CZ - 2, fx + dir * 4, 92, CZ + 2, brassGilded);
    g.box(fx + dir * 4, 86, CZ - 1, fx + dir * 5, 89, CZ + 1, brassGilded); // hooked eagle beak
    setCell(g, fx + dir * 2, 90, CZ + 2, turquoise);
    setCell(g, fx + dir * 2, 90, CZ - 2, turquoise);
  }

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

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
