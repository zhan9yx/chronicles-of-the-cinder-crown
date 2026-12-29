/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_hemp_clothesline_rack.js
 * AT2-01 Seat 9 Standalone Atomic Furnishing Module:
 * `c6_home_hemp_clothesline_rack` - 麻绳晾衣木架 (Mortised T-Post Hemp Clothesline Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: twin bluestone-ballasted mortised pine T-post uprights with
 *     diagonal wind-braced A-feet, dual-tier taut twisted-hemp clotheslines with forged-iron
 *     tensioning pulleys and brass cleats, and an empty lower slatted wooden shelf for a
 *     portable laundry basket.
 *  2. Zero baked solid garments, bedsheets, or laundry baskets; garments and baskets attach
 *     dynamically via `atomicSpec` `display`, `surface`, `station`, and `storage` ports (two
 *     light soft-cloth linen towels are declared strictly on the `clothParts` channel with
 *     `pin: 'top'`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_hemp_clothesline_rack';

const VS = 0.016;
const DIM_X = 148;
const DIM_Y = 128;
const DIM_Z = 48;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const SURFACE_TOP_Y = 0.288; // y = 18 * 0.016m (empty lower slatted basket shelf top)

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
    id: 'pulley_tension_left_wheel',
    kind: 'clothesline_tension_pulley',
    node: 'pulley_tension_left',
    axis: 'x',
    pivotMeters: Object.freeze([wx(22), wy(115), wz(24)]),
    angularVelocityRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'pulley_tension_right_wheel',
    kind: 'clothesline_tension_pulley',
    node: 'pulley_tension_right',
    axis: 'x',
    pivotMeters: Object.freeze([wx(126), wy(115), wz(24)]),
    angularVelocityRadPerSec: 1.4,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '麻绳晾衣木架',
  nameEn: 'Mortised T-Post Hemp Clothesline Rack',
  lore: '两座青石配重斜撑松木T形榫卯立柱之间绷紧双层粗麻绳，配锻铁紧绳滑轮、黄铜系绳栓与底部空木搁条，专供院落晾晒衣物并承托便携洗衣篮。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'homestead_relaxation_living',
  functionalSlotType: 'decor',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    pinePrimary: 0x7c5638,
    pineLight: 0x946a47,
    pineDark: 0x5e4028,
    pineShadow: 0x422b1a,
    bluestoneMid: 0x5e6670,
    bluestoneDark: 0x474e57,
    hempCord: 0xc4ab7d,
    hempShade: 0xa88f62,
    forgedIron: 0x2c2e33,
    ironRim: 0x4f5560,
    brassCleat: 0xd4a442,
    linenCream: 0xf5f2e9,
    apronBlue: 0x467eb3,
  }),
  tags: Object.freeze([
    'homestead',
    'living',
    'clothesline',
    'laundry',
    'kingdom_morningstar',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 18,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'pulley_tension_left',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 6.2832]),
      pivot: Object.freeze([wx(22), wy(115), wz(24)]),
    }),
    Object.freeze({
      node: 'pulley_tension_right',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 6.2832]),
      pivot: Object.freeze([wx(126), wy(115), wz(24)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_clothesline_front_center',
      actionId: 'pin_linens_on_clothesline',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_clothesline_front_left',
      actionId: 'adjust_left_clothesline_pulley',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_clothesline_front_right',
      actionId: 'adjust_right_clothesline_pulley',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.96 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_laundry_drying_station',
      kind: 'station',
      domain: 'laundry_drying',
      socket: 'sock_clothesline_front_center',
      at: Object.freeze([wx(74), wy(114), wz(32)]),
    }),
    Object.freeze({
      id: 'port_upper_line_display_left',
      kind: 'display',
      socket: 'sock_clothesline_front_left',
      node: 'pulley_tension_left',
      at: Object.freeze([wx(44), wy(113), wz(34)]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'small_prop']),
      clearanceM: Object.freeze([0.66, 0.85, 0.26]),
    }),
    Object.freeze({
      id: 'port_upper_line_display_center',
      kind: 'display',
      socket: 'sock_clothesline_front_center',
      at: Object.freeze([wx(74), wy(113), wz(34)]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'small_prop']),
      clearanceM: Object.freeze([0.72, 0.85, 0.26]),
    }),
    Object.freeze({
      id: 'port_upper_line_display_right',
      kind: 'display',
      socket: 'sock_clothesline_front_right',
      node: 'pulley_tension_right',
      at: Object.freeze([wx(104), wy(113), wz(34)]),
      accepts: Object.freeze(['ribbon', 'artisan_craft', 'small_prop']),
      clearanceM: Object.freeze([0.66, 0.85, 0.26]),
    }),
    Object.freeze({
      id: 'port_lower_shelf_basket_surface',
      kind: 'surface',
      socket: 'sock_clothesline_front_center',
      at: Object.freeze([wx(74), SURFACE_TOP_Y, wz(24)]),
      accepts: Object.freeze(['laundry_basket', 'wooden_peg_box', 'soap_tray', 'folded_linen', 'produce_basket', 'wooden_bucket', 'burlap_sack']),
      clearanceM: Object.freeze([1.36, 0.68, 0.38]),
    }),
    Object.freeze({
      id: 'port_peg_pouch_storage',
      kind: 'storage',
      socket: 'sock_clothesline_front_left',
      accepts: Object.freeze(['clothespin', 'soap_bar', 'folded_linen', 'hemp_cord']),
      at: Object.freeze([wx(24), wy(58), wz(28)]),
      slots: 4,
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

function pickPine(x, y, z, coarse) {
  if (coarse) return (y >> 3) & 1 ? 0x7c5638 : 0x5e4028;
  const grain = (x * 5 + y * 11 + z * 7) % 11;
  if (grain === 0 || grain === 6) return 0x946a47;
  if (grain === 3) return 0x5e4028;
  return 0x7c5638;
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
        g.set(x, y, z, pickPine(x, y, z, coarse), 'timber');
      }
    }
  }
}

function buildPostAssembly(g, postCenterX, coarse) {
  // 1. Chamfered Bluestone Counterweight Plinth flush at Y = 0
  setBox(g, postCenterX - 9, 0, 8, postCenterX + 9, 6, 40, 0x474e57, 'stone');
  setBox(g, postCenterX - 7, 7, 10, postCenterX + 7, 11, 38, 0x5e6670, 'ashlar');

  // Forged-iron post shoe & brass anchor bolts
  setBox(g, postCenterX - 5, 11, 19, postCenterX + 5, 16, 29, 0x2c2e33, 'forged_metal');
  if (!coarse) {
    setBox(g, postCenterX - 5, 13, 21, postCenterX - 5, 14, 22, 0xd4a442, 'brass');
    setBox(g, postCenterX + 5, 13, 26, postCenterX + 5, 14, 27, 0xd4a442, 'brass');
  }

  // 2. Main Vertical Mortised Pine Upright Post (Y = 12..124)
  setPineBox(g, postCenterX - 3, 12, 21, postCenterX + 3, 122, 27, coarse);
  // Chamfered cap finial on top of post
  setBox(g, postCenterX - 4, 122, 20, postCenterX + 4, 124, 28, 0x5e4028, 'timber');
  setBox(g, postCenterX - 2, 125, 22, postCenterX + 2, 126, 26, 0x946a47, 'endgrain');

  // 3. Diagonal A-Frame Wind-Bracing Struts along Z (from stone plinth up to upright)
  for (let step = 0; step <= 26; step++) {
    const sy = 11 + step;
    const zFront = Math.round(37 - (step / 26) * 12);
    const zRear = Math.round(11 + (step / 26) * 12);
    setBox(g, postCenterX - 2, sy, zFront - 1, postCenterX + 2, sy + 1, zFront + 1, 0x5e4028, 'timber');
    setBox(g, postCenterX - 2, sy, zRear - 1, postCenterX + 2, sy + 1, zRear + 1, 0x5e4028, 'timber');
  }

  // 4. Dual-Tier Horizontal T-Crossbars (Upper Y = 113..117, Lower Y = 91..95, Z = 10..38)
  for (const barY of [91, 113]) {
    setPineBox(g, postCenterX - 3, barY, 10, postCenterX + 3, barY + 4, 38, coarse);
    // Diagonal mortise knee-braces supporting T-crossbar
    for (let k = 0; k <= 8; k++) {
      setBox(g, postCenterX - 2, barY - 8 + k, 28 + k, postCenterX + 2, barY - 7 + k, 29 + k, 0x422b1a, 'timber');
      setBox(g, postCenterX - 2, barY - 8 + k, 19 - k, postCenterX + 2, barY - 7 + k, 20 - k, 0x422b1a, 'timber');
    }
    // Forged-iron collar strap at T-joint
    setBox(g, postCenterX - 4, barY - 1, 20, postCenterX + 4, barY + 5, 28, 0x2c2e33, 'forged_metal');
  }

  // 5. Forged-Iron Tensioning Pulleys & Brass Rope Cleat on Inner Face
  const innerSign = postCenterX < CX ? 1 : -1;
  const px = postCenterX + innerSign * 4;
  for (const [py, pz] of [[115, 14], [115, 34], [93, 16], [93, 32]]) {
    setBox(g, px, py - 2, pz - 1, px + innerSign * 2, py + 2, pz + 1, 0x2c2e33, 'iron');
    if (!coarse) {
      setBox(g, px + innerSign, py, pz, px + innerSign, py, pz, 0xd4a442, 'brass');
    }
  }
  // Brass rope tie-off cleat at waist height (Y = 58)
  setBox(g, px, 56, 23, px + innerSign * 2, 60, 25, 0xd4a442, 'brass');
  setBox(g, px + innerSign, 54, 24, px + innerSign, 62, 24, 0xd4a442, 'brass');
}

function buildHempLine(g, x0, x1, yEnd, zPos, sagVoxels, coarse) {
  const len = x1 - x0;
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / len;
    const sag = Math.round(Math.sin(t * Math.PI) * sagVoxels);
    const y = yEnd - sag;
    const col = !coarse && x % 3 === 0 ? 0xa88f62 : 0xc4ab7d;
    g.set(x, y, zPos, col, 'fabric');
    if (!coarse) {
      g.set(x, y + 1, zPos, col, 'fabric');
    }
  }
}

function buildClotheslineVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS), 'timber');
  const clothParts = [];

  // 1. Twin Bluestone-Ballasted T-Post Uprights (Left X = 18, Right X = 130)
  buildPostAssembly(g, 18, coarse);
  buildPostAssembly(g, 130, coarse);

  // 2. Empty Lower Slatted Pine Shelf for Portable Laundry Basket (X = 24..124, Y = 14..18, Z = 13..35)
  // Front and rear longitudinal runner rails
  setPineBox(g, 22, 13, 13, 126, 16, 16, coarse);
  setPineBox(g, 22, 13, 32, 126, 16, 35, coarse);
  // Transverse slatted drying bars across the shelf with open ventilation spacing
  const slatStep = coarse ? 8 : 5;
  for (let sx = 26; sx <= 122; sx += slatStep) {
    setBox(g, sx, 17, 14, sx + 2, 18, 34, 0x946a47, 'timber');
  }

  // 3. Dual-Tier Taut Twisted-Hemp Clotheslines spanning between the pulleys
  buildHempLine(g, 24, 124, 115, 14, 2, coarse);
  buildHempLine(g, 24, 124, 115, 34, 2, coarse);
  buildHempLine(g, 24, 124, 93, 16, 2, coarse);
  buildHempLine(g, 24, 124, 93, 32, 2, coarse);

  // Small wooden clothespin box shelf bracket on left post (empty host mount)
  setBox(g, 21, 50, 26, 27, 52, 31, 0x5e4028, 'timber');

  // 4. Two Light Soft-Cloth Decorative Linen Towels on Rear Line (clothParts strictly pin: 'top')
  clothParts.push(
    {
      id: 'rear_line_cream_linen_towel',
      pin: 'top',
      position: [wx(56), wy(113.2) - 0.28, wz(14)],
      size: [0.42, 0.56],
      color: 0xf5f2e9,
    },
    {
      id: 'rear_line_blue_linen_cloth',
      pin: 'top',
      position: [wx(94), wy(113.2) - 0.26, wz(14)],
      size: [0.38, 0.52],
      color: 0x467eb3,
    },
  );

  return { g, clothParts };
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
  if (shiftY !== 0 && Array.isArray(handle.clothParts)) {
    for (const cp of handle.clothParts) {
      if (Array.isArray(cp.position)) cp.position[1] = +(cp.position[1] + shiftY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const { g, clothParts } = buildClotheslineVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts: [],
  });

  normalizeFloorGrounding(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = clothParts;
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
