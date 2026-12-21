/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_03_home_wool_shearing_table.js
 * AT2-03 Seat 4 Standalone Atomic Furnishing Module:
 * `c6_home_wool_shearing_table` - 剪羊毛木工作台 (Slatted Pine Wool Shearing Table).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: wide mortise-and-tenon pine shearing workbench with debris-sifting
 *     slatted tabletop (real open ventilation & chaff-drop slots), rear anti-fall wooden guard rail
 *     with twin forged-iron halter tie-up rings, empty under-table wooden fleece catch trough,
 *     articulated right-side sliding shear tool drawer with brass pull ring, and an empty right-side
 *     forged-iron hook bar for hanging shears.
 *  2. Zero baked harvestable/pickupable goods (no baked shearing shears, wool bundles, or linen
 *     sacks); all shearing workflows, raw fleece inputs, sorted wool outputs, tools, and storage
 *     attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_wool_shearing_table';

const VS = 0.015;
const DIM_X = 108;
const DIM_Y = 74;
const DIM_Z = 62;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const SURFACE_TOP_Y = 0.795; // y = 53 * 0.015m (slatted shearing tabletop)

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
    id: 'drawer_shears_right_slide',
    kind: 'sliding_tool_drawer',
    node: 'drawer_shears_right',
    axis: 'z',
    pivotMeters: Object.freeze([wx(81), wy(40), wz(52)]),
    travelMeters: 0.28,
  }),
  Object.freeze({
    id: 'rail_guard_rear_hinge',
    kind: 'hinged_guard_rail',
    node: 'rail_guard_rear',
    axis: 'x',
    pivotMeters: Object.freeze([wx(54), wy(53), wz(9)]),
    openAngleDeg: 90,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '剪羊毛木工作台',
  nameEn: 'Slatted Pine Wool Shearing Table',
  lore: '宽大榫卯松木剪毛工作台配条栅漏屑桌面，后侧设防坠木护栏与双锻铁系绳环，台面下嵌空置接毛木槽与抽拉剪具抽屉，右侧附空置锻铁剪具挂钩横条。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'livestock_ranch',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    pinePrimary: 0x8a6240,
    pineLight: 0xa37a45,
    pineDark: 0x6b472b,
    pineShadow: 0x4a311d,
    forgedIron: 0x2c2e33,
    ironSteel: 0x5c6470,
    brassHardware: 0xd4a442,
  }),
  tags: Object.freeze([
    'homestead',
    'ranch',
    'wool_shearing',
    'fleece',
    'marches_ironthorn',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 36,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_shears_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([wx(81), wy(40), wz(52)]),
    }),
    Object.freeze({
      node: 'rail_guard_rear',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 1.5708]),
      pivot: Object.freeze([wx(54), wy(53), wz(9)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shearing_front',
      actionId: 'shear_fleece_at_table',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_shearing_drawer_right',
      actionId: 'access_shearing_tool_drawer',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_husbandry_shearing_station',
      kind: 'station',
      domain: 'husbandry',
      socket: 'sock_shearing_front',
      at: Object.freeze([wx(48), SURFACE_TOP_Y, wz(31)]),
    }),
    Object.freeze({
      id: 'port_raw_fleece_input',
      kind: 'input',
      socket: 'sock_shearing_front',
      node: 'rail_guard_rear',
      at: Object.freeze([wx(36), wy(55), wz(26)]),
      accepts: Object.freeze(['raw_fleece', 'unwashed_wool', 'alpaca_fleece', 'sheep_fleece']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_sorted_wool_output',
      kind: 'output',
      socket: 'sock_shearing_front',
      at: Object.freeze([wx(40), wy(24), wz(32)]),
      accepts: Object.freeze(['cleaned_wool', 'wool_bundle', 'fleece_roll', 'lanolin_tuft']),
      slots: 4,
    }),
    Object.freeze({
      id: 'port_slatted_table_surface',
      kind: 'surface',
      socket: 'sock_shearing_front',
      at: Object.freeze([wx(54), SURFACE_TOP_Y, wz(32)]),
      accepts: Object.freeze(['wool_bundle', 'shearing_shears', 'wool_comb', 'linen_sack', 'whetstone']),
      clearanceM: Object.freeze([1.26, 0.56, 0.62]),
    }),
    Object.freeze({
      id: 'port_tool_drawer_storage',
      kind: 'storage',
      socket: 'sock_shearing_drawer_right',
      node: 'drawer_shears_right',
      at: Object.freeze([wx(81), wy(40), wz(36)]),
      accepts: Object.freeze(['shearing_shears', 'wool_comb', 'whetstone', 'twine_spool', 'linen_sack']),
      slots: 6,
    }),
    Object.freeze({
      id: 'port_side_shear_hook_display',
      kind: 'display',
      socket: 'sock_shearing_drawer_right',
      at: Object.freeze([wx(103), wy(46), wz(31)]),
      accepts: Object.freeze(['shearing_shears', 'wool_comb', 'hand_brush']),
      clearanceM: Object.freeze([0.18, 0.42, 0.44]),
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

function pickPine(x, y, z, coarse) {
  if (coarse) return (x >> 3) & 1 ? 0x8a6240 : 0x6b472b;
  const h = (x * 7 + y * 11 + z * 5) % 11;
  if (h === 0 || h === 5) return 0xa37a45;
  if (h === 3) return 0x6b472b;
  return 0x8a6240;
}

function setPineBox(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, pickPine(x, y, z, coarse), 'wood');
      }
    }
  }
}

function buildShearingTableVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // 1. Four Stout Mortised Pine Legs with Forged-Iron Leg Boots (flush at Y = 0)
  const legs = [
    [10, 9],
    [93, 9],
    [10, 48],
    [93, 48],
  ];
  for (const [lx, lz] of legs) {
    setPineBox(g, lx, 0, lz, lx + 5, 50, lz + 5, coarse);
    setBox(g, lx - 1, 0, lz - 1, lx + 6, 3, lz + 6, 0x2c2e33, 'metal');
    setBox(g, lx - 1, 45, lz - 1, lx + 6, 48, lz + 6, 0x2c2e33, 'metal');
    if (!coarse) {
      setBox(g, lx - 1, 46, lz + 2, lx - 1, 46, lz + 2, 0xd4a442, 'metal');
      setBox(g, lx + 6, 46, lz + 2, lx + 6, 46, lz + 2, 0xd4a442, 'metal');
    }
  }

  // Lower Perimeter Stretchers & Side Apron Braces
  setBox(g, 10, 12, 10, 98, 15, 13, 0x4a311d, 'wood');
  setBox(g, 10, 12, 49, 98, 15, 52, 0x4a311d, 'wood');
  setBox(g, 11, 12, 11, 14, 15, 51, 0x4a311d, 'wood');
  setBox(g, 94, 12, 11, 97, 15, 51, 0x4a311d, 'wood');

  // Upper Table Apron Frame (Y = 44..49)
  setPineBox(g, 10, 44, 10, 98, 49, 13, coarse);
  setPineBox(g, 10, 44, 49, 66, 49, 52, coarse);
  setPineBox(g, 11, 44, 11, 14, 49, 51, coarse);
  setPineBox(g, 94, 44, 11, 97, 49, 51, coarse);

  // 2. Wide Slatted Debris-Sifting Tabletop (X = 8..100, Z = 7..55, Y = 50..53, surfaceTopY = 0.795m)
  // Solid perimeter frame rails
  setPineBox(g, 8, 50, 7, 100, 53, 12, coarse);
  setPineBox(g, 8, 50, 50, 100, 53, 55, coarse);
  setPineBox(g, 8, 50, 7, 14, 53, 55, coarse);
  setPineBox(g, 94, 50, 7, 100, 53, 55, coarse);
  // Slatted chaff-sifting tabletop bars with open 2-voxel gaps
  const slatPitch = coarse ? 7 : 5;
  const slatWidth = coarse ? 5 : 3;
  for (let sx = 16; sx <= 90; sx += slatPitch) {
    setBox(g, sx, 51, 13, sx + slatWidth - 1, 53, 49, (sx % 2 === 0 ? 0xa37a45 : 0x8a6240), 'wood');
  }

  // 3. Rear Anti-Fall Wooden Guard Rail & Twin Forged-Iron Halter Tie-Up Rings (Z = 8..11, Y = 54..72)
  for (const px of [12, 52, 92]) {
    setPineBox(g, px, 54, 8, px + 4, 72, 11, coarse);
    // Forged-iron hinge bracket at rail base
    setBox(g, px - 1, 53, 7, px + 5, 55, 12, 0x2c2e33, 'metal');
  }
  setPineBox(g, 12, 68, 8, 96, 71, 11, coarse);
  setPineBox(g, 12, 60, 8, 96, 62, 11, coarse);
  // Twin Forged-Iron Halter Tie-Up Rings bolted to rear guard rail
  for (const rx of [32, 72]) {
    setBox(g, rx - 2, 62, 11, rx + 2, 66, 13, 0x2c2e33, 'metal');
    clearBox(g, rx - 1, 63, 11, rx + 1, 65, 13);
    setBox(g, rx, 66, 11, rx, 67, 12, 0xd4a442, 'metal');
  }

  // 4. Empty Under-Table Wooden Fleece & Chaff Catch Trough (X = 16..64, Z = 15..47, Y = 16..27)
  setBox(g, 16, 16, 15, 64, 18, 47, 0x6b472b, 'wood');
  setBox(g, 16, 19, 15, 64, 27, 17, 0x8a6240, 'wood');
  setBox(g, 16, 19, 45, 64, 27, 47, 0x8a6240, 'wood');
  setBox(g, 16, 19, 15, 18, 27, 47, 0x8a6240, 'wood');
  setBox(g, 62, 19, 15, 64, 27, 47, 0x8a6240, 'wood');
  // Hollow completely empty catch trough cavity (zero baked wool)
  clearBox(g, 19, 19, 18, 61, 29, 44);

  // 5. Right-Side Sliding Tool Drawer (X = 68..93, Z = 15..52, Y = 34..47) with Brass Pull Ring
  setBox(g, 68, 34, 15, 93, 47, 51, 0x6b472b, 'wood');
  clearBox(g, 71, 36, 18, 90, 46, 48);
  // Drawer front faceplate & brass ring pull
  setPineBox(g, 67, 34, 50, 94, 48, 52, coarse);
  setBox(g, 78, 40, 52, 83, 42, 54, 0xd4a442, 'metal');
  clearBox(g, 79, 41, 52, 82, 41, 54);

  // 6. Empty Right-Side Forged-Iron Shearing Tool Hook Rail (X = 99..104, Z = 18..44, Y = 44..48)
  setBox(g, 99, 45, 17, 101, 48, 45, 0x2c2e33, 'metal');
  for (const hz of [21, 31, 41]) {
    setBox(g, 101, 46, hz, 104, 47, hz + 1, 0x5c6470, 'metal');
    setBox(g, 103, 47, hz, 104, 50, hz + 1, 0xd4a442, 'metal');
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
  const g = buildShearingTableVoxels(lodLevel);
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
