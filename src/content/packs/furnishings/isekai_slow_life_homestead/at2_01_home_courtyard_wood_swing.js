/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_courtyard_wood_swing.js
 * AT2-01 Seat 6 Standalone Atomic Furnishing Module:
 * `c6_home_courtyard_wood_swing` - 庭院实木花架秋千 (Courtyard Cedar Pergola Wood Swing).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: mortise-and-tenon cedar A-frame leg assemblies anchored on a
 *     low garden flagstone pad, scroll-cut timber pergola trellis beam overhead, forged wrought-iron
 *     eyebolt rings and Y-suspension chains, and a completely bare two-seater curved-back slatted
 *     honey-oak swing bench with sculpted armrests.
 *  2. Zero baked loose items (no baked cushions, throw pillows, books, teacups, lanterns, or potted
 *     vines); seats, bench-top items, and overhead pergola hanging decor attach via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, exact `surfaceTopY = 0.486`, floor alignment to `Y = 0`
 *     (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and `kineticParts = []` with swing
 *     pendulum metadata in `handle.kineticMetadata`.
 */

import {
  finish,
  grid,
  strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_courtyard_wood_swing';

const VS = 0.018;
const DIM_X = 136;
const DIM_Y = 128;
const DIM_Z = 92;

const CX = 68;
const CZ = 46;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.486; // y = 27 * 0.018m (bare slatted bench seat top)

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'swing_bench_pendulum',
    kind: 'pendulum_swing_bench',
    pivotMeters: Object.freeze([0.0, 1.89, 0.0]),
    axis: 'x',
    amplitudeDeg: 14.0,
    periodSeconds: 3.2,
  }),
  Object.freeze({
    id: 'forged_suspension_chains',
    kind: 'coupled_suspension_chains',
    pivotMeters: Object.freeze([0.0, 1.89, 0.0]),
    axis: 'x',
    amplitudeDeg: 14.0,
    periodSeconds: 3.2,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '庭院实木花架秋千',
  nameEn: 'Courtyard Cedar Pergola Wood Swing',
  lore: '粗壮雪松木榫卯 A 字立柱架起雕花木梁花架，以锻铁吊环与悬索垂吊双人弧背空板秋千座，预留双人坐位、座面置物件与梁下挂饰端口，静候庭院午后微风。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'courtyard_leisure_living',
  functionalSlotType: 'courtyard_seating',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: 2.23,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'courtyard',
    'swing',
    'pergola',
    'seating',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_swing_seat_left',
      actionId: 'sit_courtyard_swing',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 1.04 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_swing_seat_right',
      actionId: 'sit_courtyard_swing',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 1.04 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_swing_bench_front',
      actionId: 'arrange_courtyard_swing',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.08 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_left',
      kind: 'seat',
      socket: 'sock_swing_seat_left',
      at: Object.freeze([-0.32, SURFACE_TOP_Y, 0.02]),
    }),
    Object.freeze({
      id: 'seat_right',
      kind: 'seat',
      socket: 'sock_swing_seat_right',
      at: Object.freeze([0.32, SURFACE_TOP_Y, 0.02]),
    }),
    Object.freeze({
      id: 'surface_bench_left',
      kind: 'surface',
      socket: 'sock_swing_bench_front',
      at: Object.freeze([-0.32, SURFACE_TOP_Y, 0.02]),
      clearanceM: Object.freeze([0.52, 0.42, 0.4]),
      accepts: Object.freeze(['cushion', 'pillow', 'blanket', 'book', 'tea_tray']),
    }),
    Object.freeze({
      id: 'surface_bench_right',
      kind: 'surface',
      socket: 'sock_swing_bench_front',
      at: Object.freeze([0.32, SURFACE_TOP_Y, 0.02]),
      clearanceM: Object.freeze([0.52, 0.42, 0.4]),
      accepts: Object.freeze(['cushion', 'pillow', 'blanket', 'book', 'tea_tray']),
    }),
    Object.freeze({
      id: 'display_pergola_left',
      kind: 'display',
      socket: 'sock_swing_bench_front',
      at: Object.freeze([-0.84, 1.84, 0.0]),
      clearanceM: Object.freeze([0.34, 0.48, 0.34]),
      accepts: Object.freeze(['hanging_lantern', 'hanging_planter', 'wind_chime', 'garland']),
    }),
    Object.freeze({
      id: 'display_pergola_right',
      kind: 'display',
      socket: 'sock_swing_bench_front',
      at: Object.freeze([0.84, 1.84, 0.0]),
      clearanceM: Object.freeze([0.34, 0.48, 0.34]),
      accepts: Object.freeze(['hanging_lantern', 'hanging_planter', 'wind_chime', 'garland']),
    }),
  ]),
});

function createPalette() {
  return {
    cobble: (x, _y, z) => (((x >> 3) + (z >> 3)) & 1 ? 0x8a8780 : 0x7a7770),
    bluestone: (x, _y, z) => (((x >> 4) + (z >> 4)) & 1 ? 0x6e7885 : 0x616b78),
    cedarDark: (_x, y) => ((y >> 3) & 1 ? 0x5c3a23 : 0x4f311d),
    cedarWarm: (_x, y) => ((y >> 3) & 1 ? 0x7b4f30 : 0x6e4529),
    oakHoney: (x) => ((x >> 3) & 1 ? 0xa57446 : 0x96673c),
    mapleGold: (x) => ((x >> 3) & 1 ? 0xc29258 : 0xb3844d),
    ironDark: 0x353b42,
    ironHi: 0x4c545e,
  };
}

function buildGardenStonePad(g, P) {
  // Grounded garden cobble & bluestone terrace pad uniting all 4 A-frame legs (y = 0..3)
  g.box(6, 0, 6, 130, 2, 86, P.cobble);
  g.box(12, 2, 11, 124, 3, 81, P.bluestone);

  // Raised stone plinth shoes beneath the 4 cedar leg feet
  for (const ax of [16, 120]) {
    for (const az of [14, 78]) {
      g.box(ax - 5, 2, az - 5, ax + 5, 5, az + 5, P.bluestone);
    }
  }
}

function buildCedarAFrameAndPergola(g, P, coarse) {
  // Left & Right heavy mortise-and-tenon cedar A-frame assemblies
  // Legs rise from z=14 (back) and z=78 (front) at y=5 to apex z=46 at y=104
  const legSteps = coarse ? 11 : 20;
  for (const [ax, sx] of [[16, 1], [120, -1]]) {
    // Ground-level horizontal cedar sill sleeper connecting front & rear feet
    g.box(ax - 3, 5, 11, ax + 3, 9, 81, P.cedarDark, MAT_WOOD);
    // Forged iron anchor brackets at foot joints
    g.box(ax - 4, 5, 12, ax + 4, 8, 16, P.ironDark, MAT_METAL);
    g.box(ax - 4, 5, 76, ax + 4, 8, 80, P.ironDark, MAT_METAL);

    for (let s = 0; s <= legSteps; s += 1) {
      const t = s / legSteps;
      const y0 = Math.round(6 + t * 96);
      const y1 = Math.min(106, y0 + (coarse ? 10 : 6));
      const zBack = Math.round(14 + t * 31);
      const zFront = Math.round(78 - t * 31);
      g.box(ax - 3, y0, zBack - 2, ax + 3, y1, zBack + 2, P.cedarDark, MAT_WOOD);
      g.box(ax - 3, y0, zFront - 2, ax + 3, y1, zFront + 2, P.cedarDark, MAT_WOOD);
    }

    // Horizontal mortised A-frame mid-stretcher beam & decorative lower rail
    g.box(ax - 2, 54, 25, ax + 2, 59, 67, P.cedarWarm, MAT_WOOD);
    g.box(ax - 3, 55, 29, ax + 3, 58, 31, P.oakHoney, MAT_WOOD);
    g.box(ax - 3, 55, 61, ax + 3, 58, 63, P.oakHoney, MAT_WOOD);

    // Upper A-frame collar tie beneath the main ridge beam
    g.box(ax - 2, 86, 36, ax + 2, 91, 56, P.cedarWarm, MAT_WOOD);

    // Diagonal mortised knee braces stiffening the ridge beam inward
    const braceSteps = coarse ? 4 : 7;
    for (let k = 0; k < braceSteps; k += 1) {
      const t = k / Math.max(1, braceSteps - 1);
      const bx = Math.round(ax + sx * (3 + t * 18));
      const by = Math.round(84 + t * 20);
      g.box(bx - 2, by, CZ - 2, bx + 2, by + 4, CZ + 2, P.cedarWarm, MAT_WOOD);
    }

    // Wrought-iron apex gusset plates clamping legs to main ridge beam
    g.box(ax - 4, 100, CZ - 4, ax + 4, 106, CZ + 4, P.ironDark, MAT_METAL);
  }

  // Heavy mortised main ridge beam (x = 4..132, y = 104..110, z = 42..50)
  g.box(8, 104, CZ - 4, 128, 110, CZ + 4, P.cedarDark, MAT_WOOD);
  // Scroll-cut tapered beam tails at both ends
  g.box(4, 106, CZ - 3, 8, 110, CZ + 3, P.cedarWarm, MAT_WOOD);
  g.box(128, 106, CZ - 3, 132, 110, CZ + 3, P.cedarWarm, MAT_WOOD);

  // Carved Overhead Pergola Trellis Arbour (y = 111..123, completely bare timber!)
  // 5 cross-rafters with scroll-notched overhanging eaves
  const rafterXs = [16, 42, 68, 94, 120];
  for (const rx of rafterXs) {
    g.box(rx - 2, 111, 18, rx + 2, 115, 74, P.oakHoney, MAT_WOOD);
    g.box(rx - 2, 113, 14, rx + 2, 115, 18, P.mapleGold, MAT_WOOD);
    g.box(rx - 2, 113, 74, rx + 2, 115, 78, P.mapleGold, MAT_WOOD);
    // Subtle arched crown over each rafter center
    g.box(rx - 2, 116, 30, rx + 2, 118, 62, P.oakHoney, MAT_WOOD);
    g.box(rx - 2, 119, 38, rx + 2, 121, 54, P.mapleGold, MAT_WOOD);
  }

  // Longitudinal pergola trellis purlins (7 slender laths along X)
  const purlinZs = coarse ? [20, 34, 46, 58, 72] : [20, 28, 37, 46, 55, 64, 72];
  for (const pz of purlinZs) {
    const dist = Math.abs(pz - CZ);
    const py = dist <= 10 ? 122 : dist <= 18 ? 119 : 116;
    g.box(8, py, pz - 1, 128, py + 1, pz + 1, P.mapleGold, MAT_WOOD);
  }
}

function buildIronChainsAndBareSwingBench(g, P, coarse) {
  // Forged wrought-iron suspension eyebolt collars & rings under ridge beam
  for (const sx of [32, 104]) {
    g.box(sx - 2, 102, CZ - 5, sx + 2, 111, CZ + 5, P.ironDark, MAT_METAL);
    // Hanging ring loop below beam (y = 97..102)
    g.box(sx - 1, 97, CZ - 2, sx + 1, 102, CZ + 2, P.ironHi, MAT_METAL);
    g.clearBox(sx - 1, 99, CZ - 1, sx + 1, 100, CZ + 1);

    // Dual Y-suspension wrought-iron chains down to front & rear armrest shackles
    const rad = coarse ? 0.75 : 0.9;
    strand(g, [[sx, 98, CZ - 1], [sx, 38, 36]], P.ironDark, rad, MAT_METAL);
    strand(g, [[sx, 98, CZ + 1], [sx, 38, 57]], P.ironDark, rad, MAT_METAL);

    // Forged iron armrest shackles & anchor bolts
    g.box(sx - 2, 35, 34, sx + 2, 39, 38, P.ironHi, MAT_METAL);
    g.box(sx - 2, 35, 55, sx + 2, 39, 59, P.ironHi, MAT_METAL);
  }

  // Bare Two-Seater Curved-Back Cedar & Honey-Oak Swing Bench (ZERO baked cushions/props!)
  // Seat surface top calibrated to y = 26 -> (26 + 1) * 0.018 = 0.486m
  // Heavy under-seat cedar cross-frame rails
  g.box(31, 21, 35, 105, 23, 38, P.cedarDark, MAT_WOOD);
  g.box(31, 21, 54, 105, 23, 57, P.cedarDark, MAT_WOOD);
  for (const bx of [32, 56, 80, 104]) {
    g.box(bx - 1, 21, 35, bx + 1, 23, 58, P.cedarDark, MAT_WOOD);
  }

  // Sculpted side armrest assemblies & backrest stiles (x = 30..34 and x = 102..106)
  for (const ax of [32, 104]) {
    // Armrest base rail
    g.box(ax - 2, 22, 34, ax + 2, 26, 59, P.cedarDark, MAT_WOOD);
    // Front armrest post & contoured top armrest paddle
    g.box(ax - 2, 26, 55, ax + 2, 35, 58, P.cedarWarm, MAT_WOOD);
    g.box(ax - 2, 35, 34, ax + 2, 37, 60, P.oakHoney, MAT_WOOD);
    // Ornamental mid-spindles under armrest
    g.box(ax - 1, 26, 42, ax + 1, 34, 44, P.oakHoney, MAT_WOOD);
    g.box(ax - 1, 26, 49, ax + 1, 34, 51, P.oakHoney, MAT_WOOD);
    // Gently reclined backrest side stiles (y = 26..51, reclining from z=36 to z=32)
    for (let ry = 26; ry <= 50; ry += 4) {
      const rz = Math.round(35 - ((ry - 26) / 24) * 3);
      g.box(ax - 2, ry, rz - 1, ax + 2, Math.min(51, ry + 4), rz + 2, P.cedarDark, MAT_WOOD);
    }
  }

  // Bare honey-oak slatted seat deck (top strictly at y = 26 -> 0.486m, clean drainage gaps)
  const seatZStarts = coarse ? [36, 41, 46, 51, 56] : [36, 40, 44, 48, 52, 56];
  const slatDepth = coarse ? 3 : 2;
  for (const sz of seatZStarts) {
    g.box(34, 24, sz, 102, 26, sz + slatDepth, P.oakHoney, MAT_WOOD);
  }
  // Softly rolled front knee-edge bullnose slat
  g.box(34, 23, 59, 102, 25, 60, P.mapleGold, MAT_WOOD);

  // Contoured curved-back slatted backrest (bare oak slats + arched maple crest rail)
  const backRows = coarse ? [30, 36, 42, 47] : [29, 34, 39, 44, 48];
  for (const by of backRows) {
    const bz = Math.round(35 - ((by - 26) / 24) * 3);
    g.box(34, by, bz, 102, by + 2, bz + 1, P.oakHoney, MAT_WOOD);
  }
  // Central vertical backrest spine support
  g.box(CX - 2, 26, 33, CX + 2, 51, 35, P.cedarWarm, MAT_WOOD);
  // Arched carved maple crest rail along top of backrest (y = 49..54)
  g.box(33, 49, 31, 103, 52, 34, P.mapleGold, MAT_WOOD);
  g.box(48, 52, 31, 88, 54, 34, P.mapleGold, MAT_WOOD);
  g.box(60, 54, 31, 76, 55, 34, P.cedarWarm, MAT_WOOD);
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
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const coarse = lodLevel >= 1;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  const P = createPalette();

  buildGardenStonePad(g, P);
  buildCedarAFrameAndPergola(g, P, coarse);
  buildIronChainsAndBareSwingBench(g, P, coarse);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
