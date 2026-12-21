/**
 * c6_home_wood_milking_stand — 木质牧场挤奶台 (Scrubbed-Oak Livestock Milking Stanchion)
 * AT2-03 Seat 3 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host hardware: zero baked milk buckets, frothy milk liquid, oat grain, hay bundles, or towels
 * - Grounded cobble-and-bluestone barn work slab (Y = 0.0m flush) supporting an elevated anti-slip
 *   scrubbed-oak milking platform, short cleated wooden boarding ramp, and under-stand supply crate
 * - Front upright oak stanchion head-gate featuring an articulated swinging wooden neck-yoke bar
 *   (stanchion_neck_yoke) with iron latch pin and a cantilevered empty stone-lined oak feed manger
 * - Side fixed three-legged oak milking stool and dedicated empty wooden milk-pail rest cradle
 * - Full v1 atomicSpec validated by readAtomicSpec: husbandry station, milker seat, manger feed input,
 *   milk output, 4-slot supply storage matching storageProfile.slots, and two empty placement surfaces
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.015;
const W = 114;
const H = 92;
const D = 68;

const CX = 57;
const CZ = 34;

const DECK_TOP_Y = 25;
const STOOL_TOP_Y = 19;
const CRADLE_TOP_Y = 10;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c6_home_wood_milking_stand';

export const spec = Object.freeze({
  id: entryId,
  name: '木质牧场挤奶台',
  nameEn: 'Scrubbed-Oak Livestock Milking Stanchion',
  category: 'furnishing',
  functionalSlotType: 'milking_station',
  homesteadGroup: 'livestock_ranch',
  lore: '刷洗洁净的防滑橡木高台配短木防滑斜坡踏板，前端立有带铁插销的可开启木颈枷栏与空置石木饲槽，侧面设固定三脚挤奶木凳与空奶桶置放木托。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(89),
  palette: Object.freeze({
    cobbleDark: 0x525a60,
    cobbleMid: 0x6a737a,
    cedarDark: 0x4b311e,
    cedarWarm: 0x6e492d,
    oakHoney: 0x8f6642,
    pineLight: 0xb68d5e,
    stoneTrough: 0x7a8288,
    wroughtIron: 0x353b40,
    brassPin: 0xd4a446,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(DECK_TOP_Y),
  storageProfile: Object.freeze({
    slots: 4,
    kind: 'dairy_supply_box',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'stanchion_neck_yoke',
      kind: 'hinge_bar',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(87), toWorldY(39), toWorldZ(32)]),
      minRad: 0,
      maxRad: 0.48,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_milker_seat',
      actionId: 'milk_dairy_livestock',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.06, y: 0.0, z: 0.86 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.06, y: 0.28, z: 0.3 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.06, y: 0.0, z: 1.0 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_stand_front',
      actionId: 'tend_milking_stand_gear',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.24, y: 0.0, z: 0.86 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.24, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.24, y: 0.0, z: 1.0 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_stanchion_yoke',
      actionId: 'toggle_stanchion_neck_yoke',
      part: 'stanchion_neck_yoke',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.62, y: 0.0, z: 0.72 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.52, y: 0.0, z: 0.42 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.72, y: 0.0, z: 0.86 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'milking_station',
      kind: 'station',
      socket: 'sock_milker_seat',
      at: [toWorldX(62), toWorldY(DECK_TOP_Y), toWorldZ(34)],
      domain: 'husbandry',
    },
    {
      id: 'milker_stool_seat',
      kind: 'seat',
      socket: 'sock_milker_seat',
      at: [toWorldX(52), toWorldY(STOOL_TOP_Y), toWorldZ(53)],
    },
    {
      id: 'manger_feed_input',
      kind: 'input',
      socket: 'sock_stanchion_yoke',
      node: 'stanchion_neck_yoke',
      at: [toWorldX(99), toWorldY(45), toWorldZ(27)],
      slots: 4,
      accepts: ['oats', 'hay', 'grain', 'fodder', 'clover', 'feed_mix'],
    },
    {
      id: 'fresh_milk_output',
      kind: 'output',
      socket: 'sock_milker_seat',
      at: [toWorldX(74), toWorldY(CRADLE_TOP_Y), toWorldZ(52)],
      slots: 2,
      accepts: ['milk_pail', 'raw_milk', 'goat_milk', 'milk_bottle'],
    },
    {
      id: 'under_stand_storage',
      kind: 'storage',
      socket: 'sock_stand_front',
      at: [toWorldX(50), toWorldY(12), toWorldZ(26)],
      slots: 4,
      accepts: ['milk_pail', 'milk_bottle', 'brush', 'cloth_towel', 'oats', 'fodder'],
    },
    {
      id: 'pail_cradle_surface',
      kind: 'surface',
      socket: 'sock_stand_front',
      at: [toWorldX(74), toWorldY(CRADLE_TOP_Y), toWorldZ(52)],
      clearanceM: [0.32, 0.38, 0.32],
      accepts: ['milk_pail', 'bucket', 'milk_bottle', 'pitcher'],
    },
    {
      id: 'manger_rim_surface',
      kind: 'surface',
      socket: 'sock_stanchion_yoke',
      node: 'stanchion_neck_yoke',
      at: [toWorldX(99), toWorldY(42), toWorldZ(27)],
      clearanceM: [0.24, 0.22, 0.3],
      accepts: ['feed_scoop', 'grain_bowl', 'hay_bundle', 'oats'],
    },
  ],
};

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

function setBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof colorOrFn === 'function';
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function drawStrut(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(
    Math.ceil(Math.abs(x1 - x0)),
    Math.ceil(Math.abs(y1 - y0)),
    Math.ceil(Math.abs(z1 - z0)),
    1
  );
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    setBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, col, mat);
  }
}

function pickCobble(x, y, z, coarse) {
  if (coarse) return 0x5d666c;
  const h = hash3(x >> 2, y >> 1, z >> 2);
  return h < 128 ? 0x525a60 : 0x6a737a;
}

function pickOakPlank(x, y, z, coarse) {
  if (coarse) return 0x8f6642;
  const plank = Math.floor(z / 5) & 1;
  return plank === 0 ? 0x8f6642 : 0x7e5736;
}

function buildMilkingStandVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const cobbleFn = (x, y, z) => pickCobble(x, y, z, coarse);
  const oakFn = (x, y, z) => pickOakPlank(x, y, z, coarse);

  // 1. Grounded Barn Stone Work Apron (Y: 0..3 -> flush at Y = 0.0m)
  setBox(g, 5, 0, 5, 108, 2, 63, cobbleFn, 'stone');
  setBox(g, 7, 3, 7, 106, 3, 61, 0x6a737a, 'stone');

  // 2. Elevated Anti-Slip Scrubbed-Oak Milking Platform (X: 30..88, Z: 11..42, Y: 4..25)
  for (const lx of [32, 83]) {
    for (const lz of [13, 37]) {
      setBox(g, lx, 4, lz, lx + 4, 22, lz + 4, 0x4b311e, 'wood');
    }
    setBox(g, lx + 1, 10, 17, lx + 3, 13, 37, 0x6e492d, 'wood');
  }
  // Longitudinal stretcher beams
  setBox(g, 36, 10, 14, 83, 13, 16, 0x6e492d, 'wood');
  setBox(g, 36, 10, 38, 83, 13, 40, 0x6e492d, 'wood');
  // Under-platform open wooden dairy supply shelf/crate (X: 40..62, Z: 16..36, Y: 4..14)
  setBox(g, 40, 4, 16, 62, 13, 36, 0x6e492d, 'wood');
  clearBox(g, 42, 6, 18, 60, 14, 37);

  // Main scrubbed-oak plank platform deck (Y: 22..24) + anti-slip cleats
  setBox(g, 30, 22, 11, 88, DECK_TOP_Y - 1, 42, oakFn, 'wood');
  if (!coarse) {
    for (let cx = 36; cx <= 80; cx += 9) {
      setBox(g, cx, DECK_TOP_Y, 13, cx + 1, DECK_TOP_Y, 40, 0x6e492d, 'wood');
    }
  }
  // Protective rear cedar guardrail along -Z side of milking deck
  setBox(g, 32, DECK_TOP_Y, 11, 35, 46, 13, 0x4b311e, 'wood');
  setBox(g, 58, DECK_TOP_Y, 11, 61, 46, 13, 0x4b311e, 'wood');
  setBox(g, 32, 43, 11, 85, 46, 13, 0x6e492d, 'wood');
  setBox(g, 32, 33, 11, 85, 35, 13, 0x6e492d, 'wood');

  // 3. Short Cleated Wooden Boarding Ramp on -X Side (X: 7..30, Z: 14..39, Y: 4..24)
  for (let u = 0; u <= 23; u++) {
    const rx = 7 + u;
    const ry = Math.round(4 + (u / 23) * 19);
    setBox(g, rx, ry, 14, rx + 1, ry + 2, 39, 0xb68d5e, 'wood');
    if (u % 5 === 2) {
      setBox(g, rx, ry + 2, 15, rx + 1, ry + 3, 38, 0x4b311e, 'wood');
    }
  }
  // Side ramp support stringers
  drawStrut(g, 8, 4, 15, 30, 22, 15, 1, 0x4b311e, 'wood');
  drawStrut(g, 8, 4, 38, 30, 22, 38, 1, 0x4b311e, 'wood');

  // 4. Front Upright Oak Stanchion Head-Gate & Articulated Neck-Yoke (X: 85..89, Y: 25..88)
  for (const pz of [12, 38]) {
    setBox(g, 85, DECK_TOP_Y, pz, 89, 86, pz + 4, 0x4b311e, 'wood');
  }
  setBox(g, 85, 82, 11, 89, 87, 43, 0x6e492d, 'wood');
  setBox(g, 85, 36, 11, 89, 40, 43, 0x6e492d, 'wood');
  // Fixed curved oak left neck-yoke bar (Z ~ 21)
  drawStrut(g, 87, 40, 22, 87, 62, 19, 1, 0x8f6642, 'wood');
  drawStrut(g, 87, 62, 19, 87, 82, 22, 1, 0x8f6642, 'wood');
  // Articulated swinging right neck-yoke bar (stanchion_neck_yoke, Z ~ 33) + iron pivot & latch pin
  drawStrut(g, 87, 40, 32, 87, 62, 35, 1, 0xb68d5e, 'wood');
  drawStrut(g, 87, 62, 35, 87, 87, 31, 1, 0xb68d5e, 'wood');
  setBox(g, 84, 38, 30, 90, 41, 34, 0x353b40, 'metal');
  setBox(g, 84, 83, 29, 90, 89, 33, 0x353b40, 'metal');
  setBox(g, 86, 86, 30, 88, 90, 32, 0xd4a446, 'metal');

  // 5. Cantilevered Empty Stone-Lined Oak Feed Manger Trough (X: 90..108, Z: 15..38, ZERO baked oats/hay!)
  drawStrut(g, 89, 28, 18, 104, 38, 18, 1, 0x4b311e, 'wood');
  drawStrut(g, 89, 28, 35, 104, 38, 35, 1, 0x4b311e, 'wood');
  setBox(g, 89, 38, 15, 108, 51, 38, 0x8f6642, 'wood');
  // Inner carved stone liner & strictly empty hollow feed trough cavity
  setBox(g, 91, 40, 17, 106, 50, 36, 0x7a8288, 'stone');
  clearBox(g, 93, 42, 19, 104, 53, 34);

  // 6. Side Fixed 3-Legged Oak Milking Stool on +Z Apron (center X=52, Z=53, Y: 4..19)
  for (let z = 44; z <= 62; z++) {
    for (let x = 43; x <= 61; x++) {
      const dist = Math.hypot(x - 52, z - 53);
      if (dist <= 8.2) {
        g.set(x, 17, z, 0x8f6642, 'wood');
        g.set(x, 18, z, 0xb68d5e, 'wood');
        if (dist <= 7.6) {
          g.set(x, STOOL_TOP_Y, z, 0xb68d5e, 'wood');
        }
      }
    }
  }
  for (let k = 0; k < 3; k++) {
    const ang = (k / 3) * Math.PI * 2 + 0.45;
    drawStrut(
      g,
      Math.round(52 + Math.cos(ang) * 4.8),
      17,
      Math.round(53 + Math.sin(ang) * 4.8),
      Math.round(52 + Math.cos(ang) * 7.2),
      4,
      Math.round(53 + Math.sin(ang) * 7.2),
      1,
      0x4b311e,
      'wood'
    );
  }

  // 7. Dedicated Empty Wooden Milk-Pail Rest Cradle on +Z Apron (center X=74, Z=52, Y: 4..11, ZERO baked pail!)
  setBox(g, 65, 4, 44, 83, 8, 60, 0x6e492d, 'wood');
  setBox(g, 67, 9, 46, 81, CRADLE_TOP_Y - 1, 58, 0x8f6642, 'wood');
  // Low octagonal/square retaining lip around empty pail placement pad
  setBox(g, 65, 9, 44, 83, 11, 45, 0x4b311e, 'wood');
  setBox(g, 65, 9, 59, 83, 11, 60, 0x4b311e, 'wood');
  setBox(g, 65, 9, 44, 66, 11, 60, 0x4b311e, 'wood');
  setBox(g, 82, 9, 44, 83, 11, 60, 0x4b311e, 'wood');

  return { g };
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const { g } = buildMilkingStandVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'stanchion_neck_yoke_swing',
      targetNode: 'stanchion_neck_yoke',
      mode: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(87), toWorldY(39), toWorldZ(32)]),
      minRad: 0,
      maxRad: 0.48,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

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
