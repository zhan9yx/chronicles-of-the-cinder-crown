/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_compost_ferment_bin.js
 * AT2-01 Seat 4 Standalone Atomic Furnishing Module:
 * `c6_home_compost_ferment_bin` - 田园堆肥发酵木箱 (Twin-Bay Slatted Oak Compost Ferment Bin).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: mortise-and-tenon twin-bay rough-oak slatted compost crib with
 *     real aerobic ventilation gaps between wall slats, perforated under-floor aeration grate,
 *     forged-iron corner L-brackets with brass rivets, twin sloped rain-shedding hinged lids,
 *     front bottom sliding humus harvest hatches, and an empty right-side forged-iron tool hook.
 *  2. Zero baked harvestable/pickupable goods (no baked loose crops, compost heaps, humus sacks,
 *     or pitchforks); all organic inputs, curing batches, finished fertilizer, and hanging tools
 *     attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 14`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_compost_ferment_bin';

const VS = 0.015;
const DIM_X = 112;
const DIM_Y = 78;
const DIM_Z = 64;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const SURFACE_TOP_Y = 0.99; // y = 66 * 0.015m (front lid lip working height)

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
    id: 'lid_rain_hood_left_hinge',
    kind: 'hinged_sloped_rain_lid',
    node: 'lid_rain_hood_left',
    axis: 'x',
    pivotMeters: Object.freeze([wx(30), wy(72), wz(8)]),
    openAngleDeg: 78,
  }),
  Object.freeze({
    id: 'lid_rain_hood_right_hinge',
    kind: 'hinged_sloped_rain_lid',
    node: 'lid_rain_hood_right',
    axis: 'x',
    pivotMeters: Object.freeze([wx(82), wy(72), wz(8)]),
    openAngleDeg: 78,
  }),
  Object.freeze({
    id: 'hatch_harvest_left_slide',
    kind: 'sliding_compost_harvest_hatch',
    node: 'hatch_harvest_left',
    axis: 'y',
    pivotMeters: Object.freeze([wx(30), wy(16), wz(55)]),
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'hatch_harvest_right_slide',
    kind: 'sliding_compost_harvest_hatch',
    node: 'hatch_harvest_right',
    axis: 'y',
    pivotMeters: Object.freeze([wx(82), wy(16), wz(55)]),
    travelMeters: 0.24,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '田园堆肥发酵木箱',
  nameEn: 'Twin-Bay Slatted Oak Compost Ferment Bin',
  lore: '双格透气粗橡木板条堆肥发酵箱，四角以锻铁护角与黄铜铆钉加固，箱底设架空透气格栅与抽拉取肥活门，顶部配可掀防雨斜盖，专供田园投料沤制腐殖黑肥。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'orchard_tea_greenhouse',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    oakPrimary: 0x7a5436,
    oakLight: 0x8f6645,
    oakDark: 0x5c3c24,
    oakShadow: 0x3f2919,
    agedTimber: 0x6b4b32,
    forgedIron: 0x2e2f34,
    ironHighlight: 0x4b4e57,
    brassRivet: 0xd9ad48,
    lidSlateWood: 0x4f3523,
  }),
  tags: Object.freeze([
    'homestead',
    'farming',
    'compost_bin',
    'fertilizer',
    'concord_emerald_bough',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 14,
    capacityKg: 140,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'lid_rain_hood_left',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 1.36]),
      pivot: Object.freeze([wx(30), wy(72), wz(8)]),
    }),
    Object.freeze({
      node: 'lid_rain_hood_right',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeRad: Object.freeze([0, 1.36]),
      pivot: Object.freeze([wx(82), wy(72), wz(8)]),
    }),
    Object.freeze({
      node: 'hatch_harvest_left',
      kind: 'slide',
      axis: Object.freeze([0, 1, 0]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([wx(30), wy(16), wz(55)]),
    }),
    Object.freeze({
      node: 'hatch_harvest_right',
      kind: 'slide',
      axis: Object.freeze([0, 1, 0]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([wx(82), wy(16), wz(55)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_compost_front_left',
      actionId: 'turn_homestead_compost',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_compost_front_right',
      actionId: 'harvest_cured_compost',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_compost_right_rack',
      actionId: 'hang_compost_tool',
      actorAnchor: 'feet',
      yawRad: -Math.PI * 0.5,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.24, y: 0, z: 0.0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.38, y: 0, z: 0.0 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_compost_station',
      kind: 'station',
      domain: 'composting',
      socket: 'sock_compost_front_left',
      at: Object.freeze([wx(56), wy(62), wz(32)]),
    }),
    Object.freeze({
      id: 'port_bio_input_left',
      kind: 'input',
      socket: 'sock_compost_front_left',
      node: 'lid_rain_hood_left',
      at: Object.freeze([wx(30), wy(54), wz(32)]),
      accepts: Object.freeze(['crop_waste', 'green_leaf', 'dry_straw', 'kitchen_scrap']),
      slots: 8,
    }),
    Object.freeze({
      id: 'port_ferment_storage_left',
      kind: 'storage',
      socket: 'sock_compost_front_left',
      node: 'lid_rain_hood_left',
      at: Object.freeze([wx(30), wy(34), wz(32)]),
      accepts: Object.freeze(['crop_waste', 'green_leaf', 'dry_straw', 'raw_compost']),
      slots: 7,
    }),
    Object.freeze({
      id: 'port_ferment_storage_right',
      kind: 'storage',
      socket: 'sock_compost_front_right',
      node: 'lid_rain_hood_right',
      at: Object.freeze([wx(82), wy(34), wz(32)]),
      accepts: Object.freeze(['raw_compost', 'cured_humus', 'organic_fertilizer']),
      slots: 7,
    }),
    Object.freeze({
      id: 'port_humus_output_right',
      kind: 'output',
      socket: 'sock_compost_front_right',
      node: 'hatch_harvest_right',
      at: Object.freeze([wx(82), wy(15), wz(54)]),
      accepts: Object.freeze(['cured_humus', 'organic_fertilizer']),
      slots: 6,
    }),
    Object.freeze({
      id: 'port_lid_work_surface',
      kind: 'surface',
      socket: 'sock_compost_right_rack',
      at: Object.freeze([wx(82), SURFACE_TOP_Y, wz(36)]),
      accepts: Object.freeze(['garden_tool', 'seed_pouch', 'watering_can', 'small_sack']),
      clearanceM: Object.freeze([0.62, 0.45, 0.56]),
    }),
    Object.freeze({
      id: 'port_side_tool_display',
      kind: 'display',
      socket: 'sock_compost_right_rack',
      at: Object.freeze([wx(109), wy(46), wz(32)]),
      accepts: Object.freeze(['pitchfork', 'garden_shovel', 'hand_rake']),
      clearanceM: Object.freeze([0.22, 1.15, 0.36]),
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

function pickOak(x, y, z, coarse) {
  if (coarse) return (y >> 2) & 1 ? 0x7a5436 : 0x6b4b32;
  const grain = (x * 7 + y * 13 + z * 5) % 11;
  if (grain === 0 || grain === 6) return 0x8f6645;
  if (grain === 3) return 0x5c3c24;
  return 0x7a5436;
}

function setOakBox(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, pickOak(x, y, z, coarse), 'wood');
      }
    }
  }
}

function buildCompostBinVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // 1. Ground-flush chamfered oak base skids (Y = 0..4, flush at Y = 0)
  for (const sx of [6, 54, 102]) {
    setBox(g, sx, 0, 6, sx + 4, 3, 56, 0x3f2919, 'wood');
  }
  setBox(g, 6, 2, 6, 106, 4, 9, 0x5c3c24, 'wood');
  setBox(g, 6, 2, 53, 106, 4, 56, 0x5c3c24, 'wood');

  // 2. Six Stout Mortised Oak Corner & Center-Divider Posts (Y = 0..64)
  const posts = [
    [6, 6, 66],
    [102, 6, 66],
    [54, 6, 66],
    [6, 52, 60],
    [102, 52, 60],
    [54, 52, 60],
  ];
  for (const [px, pz, topY] of posts) {
    setOakBox(g, px, 0, pz, px + 4, topY, pz + 4, coarse);
    // Forged-iron reinforcement corner L-brackets at bottom, mid, and upper joints
    for (const by of [6, 32, 54]) {
      setBox(g, px - 1, by, pz - 1, px + 5, by + 2, pz + 5, 0x2e2f34, 'metal');
      if (!coarse) {
        setBox(g, px - 1, by + 1, pz + 2, px - 1, by + 1, pz + 2, 0xd9ad48, 'metal');
        setBox(g, px + 5, by + 1, pz + 2, px + 5, by + 1, pz + 2, 0xd9ad48, 'metal');
      }
    }
  }

  // 3. Ventilated Sub-Floor Perforated Aeration Grate inside Both Bays (Y = 5..7, empty air plenum underneath)
  const grateStep = coarse ? 6 : 4;
  for (let gx = 12; gx <= 52; gx += grateStep) {
    setBox(g, gx, 5, 10, gx + 1, 6, 52, 0x5c3c24, 'wood');
    setBox(g, gx + 48, 5, 10, gx + 49, 6, 52, 0x5c3c24, 'wood');
  }
  for (let gz = 12; gz <= 50; gz += coarse ? 10 : 7) {
    setBox(g, 11, 6, gz, 53, 7, gz + 1, 0x2e2f34, 'metal');
    setBox(g, 59, 6, gz, 101, 7, gz + 1, 0x2e2f34, 'metal');
  }

  // 4. Horizontal Rough-Oak Slatted Walls with Real Aerobic Ventilation Gaps (strictly hollow interior)
  const slatPitch = coarse ? 9 : 7;
  const slatHeight = coarse ? 6 : 5;
  // Rear wall (Z = 7..9, Y = 8..64)
  for (let y = 8; y <= 60; y += slatPitch) {
    setOakBox(g, 11, y, 7, 53, y + slatHeight - 1, 9, coarse);
    setOakBox(g, 59, y, 7, 101, y + slatHeight - 1, 9, coarse);
  }
  // West, East, and Center Divider slatted walls (Z = 11..51, Y = 8..58)
  for (let y = 8; y <= 55; y += slatPitch) {
    setOakBox(g, 7, y, 11, 9, y + slatHeight - 1, 51, coarse);
    setOakBox(g, 103, y, 11, 105, y + slatHeight - 1, 51, coarse);
    setOakBox(g, 55, y, 11, 57, y + slatHeight - 1, 51, coarse);
  }
  // Front upper slatted walls (Z = 53..55, Y = 27..56 — leaving Y = 8..25 for sliding harvest hatches)
  for (let y = 27; y <= 54; y += slatPitch) {
    setOakBox(g, 11, y, 53, 53, y + slatHeight - 1, 55, coarse);
    setOakBox(g, 59, y, 53, 101, y + slatHeight - 1, 55, coarse);
  }

  // 5. Front Bottom Sliding Humus Harvest Hatches (Left: X = 12..52, Right: X = 60..100, Y = 8..24)
  for (const [hx0, hx1] of [[12, 52], [60, 100]]) {
    // Iron vertical slide-track channels framing the harvest hatch
    setBox(g, hx0 - 1, 7, 53, hx0, 26, 56, 0x2e2f34, 'metal');
    setBox(g, hx1, 7, 53, hx1 + 1, 26, 56, 0x2e2f34, 'metal');
    setBox(g, hx0 - 1, 25, 53, hx1 + 1, 26, 56, 0x2e2f34, 'metal');
    // Framed oak sliding hatch panel with horizontal battens and brass pull ring
    setOakBox(g, hx0 + 1, 8, 54, hx1 - 1, 24, 55, coarse);
    setBox(g, hx0 + 2, 10, 55, hx1 - 2, 11, 56, 0x5c3c24, 'wood');
    setBox(g, hx0 + 2, 21, 55, hx1 - 2, 22, 56, 0x5c3c24, 'wood');
    const hcx = Math.floor((hx0 + hx1) * 0.5);
    setBox(g, hcx - 3, 15, 56, hcx + 3, 17, 57, 0xd9ad48, 'metal');
  }

  // 6. Twin Hinged Sloped Rain-Shedding Oak Lids (sloping down from Z = 4..58, Y = 72..62)
  // Upper rim rails supporting the sloped lids
  setBox(g, 6, 65, 6, 106, 67, 10, 0x5c3c24, 'wood');
  setBox(g, 6, 59, 52, 106, 61, 56, 0x5c3c24, 'wood');
  for (let z = 4; z <= 59; z++) {
    const slopeY = Math.round(72 - ((z - 4) / 55) * 10);
    const col = z % 5 === 0 ? 0x4f3523 : 0x6b4b32;
    // Left bay hinged lid (X = 4..54) & Right bay hinged lid (X = 58..108)
    setBox(g, 4, slopeY, z, 54, slopeY + 2, z, col, 'wood');
    setBox(g, 58, slopeY, z, 108, slopeY + 2, z, col, 'wood');
  }
  // Forged-iron strap hinges along rear lid edges + brass lift handles on front lip
  for (const hx of [16, 42, 70, 96]) {
    setBox(g, hx, 72, 6, hx + 2, 75, 16, 0x2e2f34, 'metal');
    if (!coarse) {
      setBox(g, hx + 1, 75, 9, hx + 1, 75, 9, 0xd9ad48, 'metal');
      setBox(g, hx + 1, 74, 14, hx + 1, 74, 14, 0xd9ad48, 'metal');
    }
  }
  for (const hcx of [29, 83]) {
    setBox(g, hcx - 5, 62, 59, hcx + 5, 64, 61, 0xd9ad48, 'metal');
  }

  // 7. Empty Right-Side Forged-Iron Tool Hook Bracket (zero baked tools)
  setBox(g, 106, 44, 24, 108, 47, 40, 0x2e2f34, 'metal');
  setBox(g, 108, 45, 27, 111, 46, 28, 0x4b4e57, 'metal');
  setBox(g, 110, 46, 27, 111, 49, 28, 0x4b4e57, 'metal');
  setBox(g, 108, 45, 36, 111, 46, 37, 0x4b4e57, 'metal');
  setBox(g, 110, 46, 36, 111, 49, 37, 0x4b4e57, 'metal');

  return g;
}

function normalizeFloorGrounding(handle) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  const shiftY = Number.isFinite(minY) && Math.abs(minY) > 1e-6 ? -minY : 0;

  minX = Infinity;
  minY = Infinity;
  minZ = Infinity;
  maxX = -Infinity;
  maxY = -Infinity;
  maxZ = -Infinity;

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
    if (bMinY < minY) minY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(minY)) {
    const syncedBounds = {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const g = buildCompostBinVoxels(lodLevel);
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
