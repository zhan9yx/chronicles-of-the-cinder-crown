/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_stone_flour_quern.js
 * AT2-02 Seat 9 Standalone Atomic Furnishing Module:
 * `c6_home_stone_flour_quern` - 手推石磨面粉台 (Hand-Cranked Granite Millstone Flour Quern).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: mortise-and-tenon heavy oak trestle base with forged-iron
 *     corner brackets and bare lower slatted storage shelf, carved wooden flour-catcher curb
 *     with empty front spout & catch-tray cradle, thick dressed-granite lower bedstone with
 *     perimeter flour groove, and a rotary sculpted granite upper runner stone with hollow
 *     central grain-feed eye and vertical turned-hardwood push handle.
 *  2. Zero baked harvestable/pickupable goods (no baked wheat sacks, flour bowls, or grain
 *     piles); all grain inputs, milled flour outputs, catch bowls, and stored sacks attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_stone_flour_quern';

const VS = 0.015;
const DIM_X = 88;
const DIM_Y = 92;
const DIM_Z = 94;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const MCX = 44;
const MCZ = 40;
const SURFACE_TOP_Y = 0.78; // y = 52 * 0.015m (oak trestle deck top)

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
    id: 'upper_millstone_runner_spin',
    kind: 'hand_cranked_upper_millstone',
    node: 'upper_millstone_runner',
    axis: 'y',
    pivotMeters: Object.freeze([wx(MCX), wy(69), wz(MCZ)]),
    angularVelocityRadPerSec: 1.25,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '手推石磨面粉台',
  nameEn: 'Hand-Cranked Granite Millstone Flour Quern',
  lore: '厚重榫卯橡木磨架配锻铁护角与下层空木搁架，台面嵌带出粉凹槽的花岗岩下磨盘与圆雕可旋转上磨盘，顶眼留空加料孔并装实木立式推把，前方设空置接粉木盘托槽。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    granitePrimary: 0x7a828c,
    graniteLight: 0x919aa6,
    graniteDark: 0x5c636e,
    graniteGroove: 0x454b54,
    oakPrimary: 0x6b472b,
    oakDark: 0x523621,
    oakShadow: 0x3b2616,
    handleBirch: 0xa67c52,
    forgedIron: 0x2a2d33,
    brassRivet: 0xd4a442,
  }),
  tags: Object.freeze([
    'homestead',
    'workshop',
    'flour_quern',
    'millstone',
    'kingdom_morningstar',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 64,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'upper_millstone_runner',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([0, 6.2832]),
      pivot: Object.freeze([wx(MCX), wy(69), wz(MCZ)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_quern_front_mill',
      actionId: 'grind_wheat_at_stone_quern',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.72 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 1.14 }) }),
    }),
    Object.freeze({
      id: 'sock_quern_side_feed',
      actionId: 'load_grain_into_quern',
      actorAnchor: 'feet',
      yawRad: -Math.PI * 0.5,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0, z: -0.06 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0, z: -0.06 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_milling_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_quern_front_mill',
      at: Object.freeze([wx(MCX), wy(74), wz(MCZ)]),
    }),
    Object.freeze({
      id: 'port_runner_crank_control',
      kind: 'control',
      socket: 'sock_quern_front_mill',
      node: 'upper_millstone_runner',
      at: Object.freeze([wx(60), wy(84), wz(48)]),
    }),
    Object.freeze({
      id: 'port_grain_hopper_input',
      kind: 'input',
      socket: 'sock_quern_side_feed',
      node: 'upper_millstone_runner',
      at: Object.freeze([wx(MCX), wy(75), wz(MCZ)]),
      accepts: Object.freeze(['wheat_grain', 'barley_grain', 'rye_grain', 'oat_grain', 'dried_herb']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_flour_spout_output',
      kind: 'output',
      socket: 'sock_quern_front_mill',
      at: Object.freeze([wx(MCX), wy(50), wz(78)]),
      accepts: Object.freeze(['wheat_flour', 'barley_flour', 'rye_flour', 'herb_powder']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_catch_tray_surface',
      kind: 'surface',
      socket: 'sock_quern_front_mill',
      at: Object.freeze([wx(MCX), wy(46), wz(80)]),
      accepts: Object.freeze(['flour_bowl', 'linen_sack', 'wooden_scoop', 'grain_basket']),
      clearanceM: Object.freeze([0.34, 0.42, 0.32]),
    }),
    Object.freeze({
      id: 'port_lower_shelf_storage',
      kind: 'storage',
      socket: 'sock_quern_side_feed',
      at: Object.freeze([wx(MCX), wy(16), wz(MCZ)]),
      accepts: Object.freeze(['grain_sack', 'wheat_grain', 'wheat_flour', 'linen_sack', 'wooden_scoop']),
      slots: 8,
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

function pickGranite(x, y, z, coarse) {
  if (coarse) return (y >> 2) & 1 ? 0x7a828c : 0x646b74;
  const h = (x * 13 + y * 7 + z * 11) % 13;
  if (h === 0 || h === 7) return 0x919aa6;
  if (h === 3 || h === 10) return 0x5c636e;
  return 0x7a828c;
}

function setGraniteCylinder(g, cx, cz, rOuter, rInner, y0, y1, coarse, fluted) {
  const r2Out = rOuter * rOuter;
  const r2In = rInner * rInner;
  for (let y = y0; y <= y1; y++) {
    for (let z = cz - rOuter; z <= cz + rOuter; z++) {
      for (let x = cx - rOuter; x <= cx + rOuter; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 <= r2Out && d2 >= r2In) {
          let col = pickGranite(x, y, z, coarse);
          if (fluted && !coarse && d2 > (rOuter - 2) * (rOuter - 2)) {
            const ang = Math.atan2(dz, dx);
            if (Math.floor((ang + Math.PI) * 6) % 2 === 0) col = 0x454b54;
          }
          g.set(x, y, z, col, undefined);
        }
      }
    }
  }
}

function buildQuernVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // 1. Heavy Mortised Oak Millstone Trestle Legs & Stretchers (flush at Y = 0)
  const legCoords = [
    [14, 12],
    [68, 12],
    [14, 62],
    [68, 62],
  ];
  for (const [lx, lz] of legCoords) {
    setBox(g, lx, 0, lz, lx + 6, 48, lz + 6, 0x523621, 'wood');
    // Forged-iron foot shoe & upper corner bracket
    setBox(g, lx - 1, 0, lz - 1, lx + 7, 3, lz + 7, 0x2a2d33, 'metal');
    setBox(g, lx - 1, 43, lz - 1, lx + 7, 47, lz + 7, 0x2a2d33, 'metal');
    if (!coarse) {
      setBox(g, lx - 1, 45, lz + 3, lx - 1, 45, lz + 3, 0xd4a442, 'metal');
      setBox(g, lx + 7, 45, lz + 3, lx + 7, 45, lz + 3, 0xd4a442, 'metal');
    }
  }

  // Lower Perimeter Stretchers & Bare Slatted Storage Shelf (Y = 12..15)
  setBox(g, 14, 11, 13, 74, 14, 17, 0x3b2616, 'wood');
  setBox(g, 14, 11, 63, 74, 14, 67, 0x3b2616, 'wood');
  setBox(g, 15, 11, 14, 19, 14, 66, 0x3b2616, 'wood');
  setBox(g, 69, 11, 14, 73, 14, 66, 0x3b2616, 'wood');
  const shelfStep = coarse ? 8 : 5;
  for (let sz = 18; sz <= 60; sz += shelfStep) {
    setBox(g, 19, 14, sz, 69, 15, sz + 2, 0x6b472b, 'wood');
  }

  // Upper Apron Rails & Diagonal Knee Braces supporting heavy granite load
  setBox(g, 14, 42, 13, 74, 47, 17, 0x523621, 'wood');
  setBox(g, 14, 42, 63, 74, 47, 67, 0x523621, 'wood');
  setBox(g, 15, 42, 14, 19, 47, 66, 0x523621, 'wood');
  setBox(g, 69, 42, 14, 73, 47, 66, 0x523621, 'wood');
  for (let k = 0; k <= 10; k++) {
    setBox(g, 20 + k, 32 + k, 14, 22 + k, 34 + k, 16, 0x3b2616, 'wood');
    setBox(g, 66 - k, 32 + k, 14, 68 - k, 34 + k, 16, 0x3b2616, 'wood');
    setBox(g, 20 + k, 32 + k, 64, 22 + k, 34 + k, 66, 0x3b2616, 'wood');
    setBox(g, 66 - k, 32 + k, 64, 68 - k, 34 + k, 66, 0x3b2616, 'wood');
  }

  // 2. Heavy Oak Tabletop Cradle Deck (Y = 48..52, surfaceTopY = 0.78m)
  setBox(g, 10, 48, 8, 78, 52, 72, 0x6b472b, 'wood');
  // Carved Wooden Flour-Catcher Rim around Bedstone Base (Y = 53..57)
  setGraniteCylinder(g, MCX, MCZ, 29, 26, 53, 57, coarse, false);
  // Recolor wooden catcher rim to oak
  for (let y = 53; y <= 57; y++) {
    for (let z = MCZ - 29; z <= MCZ + 29; z++) {
      for (let x = MCX - 29; x <= MCX + 29; x++) {
        const d2 = (x - MCX) * (x - MCX) + (z - MCZ) * (z - MCZ);
        if (d2 <= 29 * 29 && d2 >= 26 * 26) {
          g.set(x, y, z, 0x523621, 'wood');
        }
      }
    }
  }
  // Open front flour chute notch cutting through wooden rim
  clearBox(g, MCX - 5, 52, MCZ + 24, MCX + 5, 58, MCZ + 32);

  // Projecting Front Wooden Flour Spout & Empty Catch-Tray Cradle Shelf (Z = 68..88, Y = 42..53)
  setBox(g, MCX - 6, 50, 65, MCX + 6, 51, 76, 0x6b472b, 'wood');
  setBox(g, MCX - 6, 52, 65, MCX - 5, 54, 76, 0x523621, 'wood');
  setBox(g, MCX + 5, 52, 65, MCX + 6, 54, 76, 0x523621, 'wood');
  // Lower projecting tray cradle deck beneath flour spout (completely bare — zero baked bowls!)
  setBox(g, MCX - 14, 43, 72, MCX + 14, 45, 88, 0x6b472b, 'wood');
  setBox(g, MCX - 14, 46, 86, MCX + 14, 47, 88, 0x523621, 'wood');
  // Corbel brackets under catch-tray cradle
  for (const cx of [MCX - 11, MCX + 10]) {
    for (let k = 0; k <= 10; k++) {
      setBox(g, cx, 33 + k, 68 + k, cx + 2, 35 + k, 70 + k, 0x3b2616, 'wood');
    }
  }

  // 3. Thick Dressed-Granite Lower Bedstone (Y = 53..63, R = 25) with Carved Flour Channel
  setGraniteCylinder(g, MCX, MCZ, 25, 0, 53, 62, coarse, false);
  // Carved outer flour drainage groove on top perimeter of lower bedstone
  setGraniteCylinder(g, MCX, MCZ, 22, 0, 63, 63, coarse, false);
  // Central iron spindle pin rising from bedstone
  setBox(g, MCX - 1, 63, MCZ - 1, MCX + 1, 68, MCZ + 1, 0x2a2d33, 'metal');

  // 4. Rotary Sculpted Granite Upper Runner Stone (Y = 64..74, R = 22) with Hollow Grain-Feed Eye
  setGraniteCylinder(g, MCX, MCZ, 22, 4, 64, 74, coarse, true);
  // Forged-iron reinforcing band hoop around upper runner stone
  for (let z = MCZ - 23; z <= MCZ + 23; z++) {
    for (let x = MCX - 23; x <= MCX + 23; x++) {
      const d2 = (x - MCX) * (x - MCX) + (z - MCZ) * (z - MCZ);
      if (d2 <= 23 * 23 && d2 >= 22 * 22) {
        g.set(x, 68, z, 0x2a2d33, 'metal');
        g.set(x, 69, z, 0x2a2d33, 'metal');
      }
    }
  }
  // Carved rim lip around empty central grain hopper eye (zero baked grain)
  setGraniteCylinder(g, MCX, MCZ, 7, 4, 75, 76, coarse, false);

  // Vertical Turned-Hardwood Push Handle & Iron Collar Socket on Upper Runner Stone (X = 60, Z = 48)
  setBox(g, 58, 74, 46, 62, 77, 50, 0x2a2d33, 'metal');
  setBox(g, 59, 77, 47, 61, 89, 49, 0xa67c52, 'wood');
  setBox(g, 58, 88, 46, 62, 90, 50, 0x6b472b, 'wood');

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
  const g = buildQuernVoxels(lodLevel);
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

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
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
