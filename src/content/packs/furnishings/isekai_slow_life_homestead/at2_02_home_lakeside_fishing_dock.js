/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_lakeside_fishing_dock.js
 * AT2-02 Seat 4 Standalone Atomic Furnishing Module:
 * `c6_home_lakeside_fishing_dock` - 湖畔垂钓木栈桥 (Weathered Cedar Lakeside Fishing Dock).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure + ZERO baked lake water: waterproof tarred-base round cedar pilings,
 *     bolted mortised cross-beams, weathered cedar planked deck with recessed drainage seams,
 *     twin rope-collared mooring bollards with brass tie-up rings, west-side low timber railing
 *     and corner storm-lantern post, fixed cedar angler bench with empty under-bench tackle bay,
 *     and twin empty forged-iron vertical rod-holder sockets along the front edge.
 *  2. Zero baked harvestable/pickupable gear (no baked fishing rods, creels, buckets, or fish)
 *     and strictly zero baked water voxels; all fishing activities, seating, rods, creels, and
 *     tackle attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_lakeside_fishing_dock';

const VS = 0.02;
const DIM_X = 128;
const DIM_Y = 82;
const DIM_Z = 92;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const SURFACE_TOP_Y = 0.52; // y = 26 * 0.020m (weathered cedar pier deck top)

function wx(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function wy(vy) {
  return +(vy * VS).toFixed(4);
}

function wz(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'underbench_tackle_hatch_hinge',
    kind: 'hinged_bench_storage_lid',
    node: 'underbench_tackle_hatch',
    axis: 'x',
    pivotMeters: Object.freeze([wx(44), wy(43), wz(36)]),
    openAngleDeg: 85,
  }),
  Object.freeze({
    id: 'mooring_ring_east_swing',
    kind: 'hanging_brass_mooring_ring',
    node: 'mooring_ring_east',
    axis: 'z',
    pivotMeters: Object.freeze([wx(114), wy(38), wz(80)]),
    amplitudeDeg: 14,
  }),
  Object.freeze({
    id: 'corner_storm_lantern_sway',
    kind: 'hanging_brass_storm_lantern',
    axis: 'z',
    pivotMeters: Object.freeze([wx(14), wy(76), wz(78)]),
    amplitudeDeg: 8,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '湖畔垂钓木栈桥',
  nameEn: 'Weathered Cedar Lakeside Fishing Dock',
  lore: '耐水焦油底圆杉木桩稳扎湖岸，拼缝风化杉木栈桥板上设有系缆木桩、铜制系绳环、西侧低矮木护栏与角柱防风铜灯、固定杉木钓凳及两处空置锻铁立杆插槽，静候垂钓者携竿落座。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'lakeside_fishing',
  functionalSlotType: 'dining_table',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    cedarTarBase: 0x3b2a1e,
    cedarDark: 0x5c3f28,
    cedarPrimary: 0x8a6240,
    cedarWeathered: 0x755134,
    cedarSunlit: 0x9c724e,
    hempRope: 0xc4ab7d,
    forgedIron: 0x2a2d33,
    brassRing: 0xd4a442,
    lanternGlow: 0xffc84d,
  }),
  tags: Object.freeze([
    'homestead',
    'fishing',
    'lakeside_dock',
    'angling',
    'kingdom_greyharbor_south',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 32,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'underbench_tackle_hatch',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 1.48]),
      pivot: Object.freeze([wx(44), wy(43), wz(36)]),
    }),
    Object.freeze({
      node: 'mooring_ring_east',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeRad: Object.freeze([-0.25, 0.25]),
      pivot: Object.freeze([wx(114), wy(38), wz(80)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_dock_angler_bench',
      actionId: 'angle_at_lakeside_dock',
      actorAnchor: 'pelvis',
      yawRad: 0,
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: SURFACE_TOP_Y, z: -0.52 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.9, z: -0.02 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: SURFACE_TOP_Y, z: -0.68 }) }),
    }),
    Object.freeze({
      id: 'sock_dock_rod_rail_right',
      actionId: 'place_fishing_tackle_on_dock',
      actorAnchor: 'feet',
      yawRad: 0,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: SURFACE_TOP_Y, z: -0.34 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: SURFACE_TOP_Y, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: SURFACE_TOP_Y, z: -0.56 }) }),
    }),
    Object.freeze({
      id: 'sock_dock_tackle_box',
      actionId: 'open_dock_tackle_locker',
      actorAnchor: 'feet',
      yawRad: -Math.PI * 0.5,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: SURFACE_TOP_Y, z: -0.02 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.08, y: SURFACE_TOP_Y, z: -0.02 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: SURFACE_TOP_Y, z: -0.02 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_lakeside_fishing_station',
      kind: 'station',
      domain: 'fishing',
      socket: 'sock_dock_angler_bench',
      at: Object.freeze([wx(44), wy(46), wz(82)]),
    }),
    Object.freeze({
      id: 'port_angler_bench_seat',
      kind: 'seat',
      socket: 'sock_dock_angler_bench',
      at: Object.freeze([wx(44), wy(45), wz(45)]),
    }),
    Object.freeze({
      id: 'port_rod_holder_display_left',
      kind: 'display',
      socket: 'sock_dock_rod_rail_right',
      at: Object.freeze([wx(84), wy(36), wz(78)]),
      accepts: Object.freeze(['fishing_rod', 'bamboo_rod', 'landing_net']),
      clearanceM: Object.freeze([0.3, 1.85, 0.24]),
    }),
    Object.freeze({
      id: 'port_rod_holder_display_right',
      kind: 'display',
      socket: 'sock_dock_rod_rail_right',
      at: Object.freeze([wx(100), wy(36), wz(78)]),
      accepts: Object.freeze(['fishing_rod', 'bamboo_rod', 'landing_net']),
      clearanceM: Object.freeze([0.3, 1.85, 0.24]),
    }),
    Object.freeze({
      id: 'port_deck_creel_surface',
      kind: 'surface',
      socket: 'sock_dock_rod_rail_right',
      at: Object.freeze([wx(92), SURFACE_TOP_Y, wz(48)]),
      accepts: Object.freeze(['fish_creel', 'bait_bucket', 'tackle_box', 'water_jug', 'lantern']),
      clearanceM: Object.freeze([0.76, 0.58, 0.62]),
    }),
    Object.freeze({
      id: 'port_underbench_tackle_storage',
      kind: 'storage',
      socket: 'sock_dock_tackle_box',
      node: 'underbench_tackle_hatch',
      at: Object.freeze([wx(44), wy(34), wz(45)]),
      accepts: Object.freeze(['bait_jar', 'fishing_lure', 'fish_creel', 'hemp_line', 'caught_fish']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_pier_storm_lantern_light',
      kind: 'light',
      socket: 'sock_dock_tackle_box',
      at: Object.freeze([wx(14), wy(71), wz(78)]),
    }),
  ]),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function setBox(g, x0, y0, z0, x1, y1, z1, hex, mat) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, hex, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function setRoundPile(g, cx, cz, r, y0, y1, coarse) {
  for (let y = y0; y <= y1; y++) {
    const isTarred = y <= 13;
    const baseHex = isTarred ? 0x3b2a1e : (y % 5 === 0 ? 0x5c3f28 : 0x755134);
    for (let z = cz - r; z <= cz + r; z++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if ((x - cx) * (x - cx) + (z - cz) * (z - cz) <= r * r + 1) {
          g.set(x, y, z, coarse ? (isTarred ? 0x3b2a1e : 0x755134) : baseHex, isTarred ? 'endgrain' : 'timber');
        }
      }
    }
  }
}

function buildFishingDockVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS), 'timber');

  // 1. Six Waterproof Round Cedar Pilings flush at Y = 0 (3 rear Z = 16, 3 front Z = 76)
  const piles = [
    [14, 16, 46],
    [64, 16, 22],
    [114, 16, 22],
    [14, 76, 78],
    [64, 76, 22],
    [114, 76, 46],
  ];
  for (const [px, pz, topY] of piles) {
    setRoundPile(g, px, pz, 4, 0, topY, coarse);
    // Forged-iron structural collar below deck joist
    setBox(g, px - 5, 19, pz - 5, px + 5, 21, pz + 5, 0x2a2d33, 'forged_metal');
  }

  // Heavy Bolted Cedar Sub-Deck Stringers & Cross-Beams (Y = 17..22)
  setBox(g, 10, 18, 14, 118, 22, 18, 0x5c3f28, 'timber');
  setBox(g, 10, 18, 44, 118, 22, 48, 0x5c3f28, 'timber');
  setBox(g, 10, 18, 74, 118, 22, 78, 0x5c3f28, 'timber');
  for (const jx of [12, 38, 62, 88, 112]) {
    setBox(g, jx, 20, 12, jx + 4, 22, 80, 0x3b2a1e, 'timber');
  }

  // Diagonal Under-Deck Cross-Bracing between front and rear outer piles
  for (let step = 0; step <= 14; step++) {
    const sy = 5 + step;
    const sz = 18 + Math.round((step / 14) * 54);
    setBox(g, 13, sy, sz, 15, sy + 1, sz + 2, 0x3b2a1e, 'timber');
    setBox(g, 113, sy, sz, 115, sy + 1, sz + 2, 0x3b2a1e, 'timber');
  }

  // 2. Weathered Cedar Planked Pier Deck (Y = 23..26, surfaceTopY = 0.52m) with Recessed Plank Seams
  const plankPitch = coarse ? 9 : 6;
  const plankWidth = coarse ? 8 : 5;
  let plankIdx = 0;
  for (let pz = 10; pz <= 78; pz += plankPitch) {
    const col = plankIdx % 3 === 0 ? 0x9c724e : plankIdx % 2 === 0 ? 0x8a6240 : 0x755134;
    setBox(g, 8, 23, pz, 120, 26, Math.min(81, pz + plankWidth - 1), col, 'timber');
    if (!coarse) {
      for (const nx of [14, 64, 114]) {
        g.set(nx, 26, pz + 1, 0x2a2d33, 'iron');
      }
    }
    plankIdx++;
  }
  // Solid curb fascia edging along East & Front edges
  setBox(g, 118, 23, 10, 121, 27, 81, 0x5c3f28, 'timber');
  setBox(g, 8, 23, 80, 121, 27, 82, 0x5c3f28, 'timber');

  // 3. Rope-Collared Mooring Bollards & Brass Tie-Up Rings (Front-Right X = 114, Rear-Left X = 14)
  for (const [bx, bz] of [[114, 76], [14, 16]]) {
    setBox(g, bx - 4, 44, bz - 4, bx + 4, 47, bz + 4, 0x5c3f28, 'endgrain');
    // Coiled hemp rope collar around bollard neck
    setBox(g, bx - 5, 32, bz - 5, bx + 5, 37, bz + 5, 0xc4ab7d, 'fabric');
  }
  // Hanging Brass Mooring Ring on Front-Right Bollard
  setBox(g, 112, 36, 80, 116, 40, 82, 0xd4a442, 'brass');
  clearBox(g, 113, 37, 80, 115, 39, 82);

  // 4. West-Side Low Cedar Handrail (X = 12, Z = 16..76, Y = 26..56) & Front-Left Storm Lantern Post
  setBox(g, 10, 52, 16, 16, 55, 76, 0x8a6240, 'timber');
  setBox(g, 11, 38, 16, 15, 40, 76, 0x5c3f28, 'timber');
  for (let bz = 24; bz <= 68; bz += coarse ? 14 : 9) {
    setBox(g, 12, 27, bz, 14, 52, bz + 2, 0x755134, 'timber');
  }
  // Corner Storm-Lantern Iron Bracket & Glowing Brass Storm Lantern (X = 14, Y = 68..78, Z = 76..80)
  setBox(g, 12, 74, 74, 16, 77, 81, 0x2a2d33, 'forged_metal');
  setBox(g, 12, 68, 76, 16, 74, 80, 0xd4a442, 'brass');
  setBox(g, 13, 69, 77, 15, 73, 79, 0xffc84d, 'emissive_rune');

  // 5. Fixed Cedar Angler Bench with Empty Under-Bench Tackle Locker (X = 24..64, Z = 36..54, Y = 27..45)
  setBox(g, 24, 27, 36, 64, 42, 54, 0x5c3f28, 'timber');
  // Hollow empty under-bench tackle cavity
  clearBox(g, 27, 28, 39, 61, 41, 51);
  // Slatted cedar bench seat top (hinged tackle hatch lid)
  setBox(g, 22, 43, 34, 66, 45, 56, 0x9c724e, 'timber');
  // Forged-iron rear hinges & front brass latch on bench lid
  setBox(g, 30, 44, 34, 33, 46, 36, 0x2a2d33, 'forged_metal');
  setBox(g, 55, 44, 34, 58, 46, 36, 0x2a2d33, 'forged_metal');
  setBox(g, 42, 41, 54, 46, 43, 56, 0xd4a442, 'brass');

  // 6. Twin Empty Forged-Iron & Brass Vertical Fishing-Rod Holder Sockets along Front-Right Edge
  for (const rx of [84, 100]) {
    setBox(g, rx - 2, 27, 77, rx + 2, 37, 81, 0x2a2d33, 'forged_metal');
    clearBox(g, rx - 1, 29, 78, rx + 1, 38, 80);
    setBox(g, rx - 2, 36, 77, rx + 2, 37, 81, 0xd4a442, 'brass');
    clearBox(g, rx - 1, 36, 78, rx + 1, 38, 80);
  }

  return g;
}

function normalizeFloorGrounding(handle) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minY = Infinity;
  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  const shiftY = Number.isFinite(minY) && Math.abs(minY) > 1e-6 ? -minY : 0;

  let minX = Infinity;
  let newMinY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let k = 0; k < pos.length; k += 3) {
      if (shiftY !== 0) pos[k + 1] += shiftY;
      const x = pos[k];
      const y = pos[k + 1];
      const z = pos[k + 2];
      if (x < bMinX) bMinX = x;
      if (y < bMinY) bMinY = y;
      if (z < bMinZ) bMinZ = z;
      if (x > bMaxX) bMaxX = x;
      if (y > bMaxY) bMaxY = y;
      if (z > bMaxZ) bMaxZ = z;
    }
    if (bMinX < minX) minX = bMinX;
    if (bMinY < newMinY) newMinY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(newMinY)) {
    const syncedBounds = {
      min: { x: minX, y: newMinY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const g = buildFishingDockVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  normalizeFloorGrounding(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export default build;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry|rope|hemp/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    if (/foliage|leaf|herb/.test(k)) return 'foliage';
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
  g.set = (x, y, z, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
