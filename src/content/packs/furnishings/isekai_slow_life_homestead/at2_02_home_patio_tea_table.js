/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_patio_tea_table.js
 * AT2-02 Seat 7 Standalone Atomic Furnishing Module:
 * `c6_home_patio_tea_table` - 庭院圆木茶桌 (Octagonal Marquetry Courtyard Tea Table).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: octagonal rounded-edge honey-oak & walnut marquetry tabletop
 *     with golden-maple border inlay and flush central brass rosette, scalloped cedar apron skirt
 *     with brass stud accents, four cross-mortised cedar legs with brass foot ferrules, central
 *     turned support column, and a bare lower circular teaware shelf.
 *  2. Zero baked loose items (no baked teapots, teacups, pastry plates, flower vases, or chairs);
 *     all tea service and decorative items attach dynamically via `atomicSpec` ports (`display`,
 *     `surface`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     exact `surfaceTopY = 0.78`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_patio_tea_table';

const VS = 0.015;
const DIM_X = 88;
const DIM_Y = 56;
const DIM_Z = 88;

const CX = 44;
const CZ = 44;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.78; // y = 52 * 0.015m (flush marquetry tabletop)

const KINETIC_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '庭院圆木茶桌',
  nameEn: 'Octagonal Marquetry Courtyard Tea Table',
  lore: '八角圆润拼花胡桃木与暖橡木庭院茶桌，桌面嵌枫木细木边线与平齐黄铜花心，下设雕花围板、十字榫卯铜套护脚桌腿与圆形茶具搁板，预留多组桌面与搁板摆设端口。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'courtyard_leisure_living',
  functionalSlotType: 'dining_table',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 0.78,
  requiresFrontAccessClearance: false,
  tags: Object.freeze([
    'homestead',
    'courtyard',
    'tea_table',
    'marquetry',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 14,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tea_table_south',
      actionId: 'serve_patio_tea_table',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_tea_table_north',
      actionId: 'serve_patio_tea_table',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.06 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_tea_table_west',
      actionId: 'serve_patio_tea_table',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0.0, z: 0.0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0.0, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.06, y: 0.0, z: 0.0 }) }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_tea_table_east',
      actionId: 'serve_patio_tea_table',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0.0, z: 0.0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0.0, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.06, y: 0.0, z: 0.0 }) }),
      yawRad: -Math.PI / 2,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_centerpiece',
      kind: 'display',
      socket: 'sock_tea_table_south',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.34, 0.42, 0.34]),
      accepts: Object.freeze(['flower_vase', 'teapot', 'cake_stand', 'lantern', 'tea_tray']),
    }),
    Object.freeze({
      id: 'surface_place_south',
      kind: 'surface',
      socket: 'sock_tea_table_south',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.34]),
      clearanceM: Object.freeze([0.32, 0.28, 0.28]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'book', 'teapot']),
    }),
    Object.freeze({
      id: 'surface_place_north',
      kind: 'surface',
      socket: 'sock_tea_table_north',
      at: Object.freeze([0.0, SURFACE_TOP_Y, -0.34]),
      clearanceM: Object.freeze([0.32, 0.28, 0.28]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'book', 'teapot']),
    }),
    Object.freeze({
      id: 'surface_place_west',
      kind: 'surface',
      socket: 'sock_tea_table_west',
      at: Object.freeze([-0.34, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.28, 0.28, 0.32]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'book', 'teapot']),
    }),
    Object.freeze({
      id: 'surface_place_east',
      kind: 'surface',
      socket: 'sock_tea_table_east',
      at: Object.freeze([0.34, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.28, 0.28, 0.32]),
      accepts: Object.freeze(['teacup', 'plate', 'pastry', 'book', 'teapot']),
    }),
    Object.freeze({
      id: 'surface_lower_shelf',
      kind: 'surface',
      socket: 'sock_tea_table_south',
      at: Object.freeze([0.0, 0.285, 0.0]),
      clearanceM: Object.freeze([0.58, 0.32, 0.58]),
      accepts: Object.freeze(['tea_tray', 'teapot', 'tea_caddy', 'napkin_basket', 'teacup']),
    }),
    Object.freeze({
      id: 'storage_lower_tea_shelf',
      kind: 'storage',
      socket: 'sock_tea_table_south',
      at: Object.freeze([0.0, 0.285, 0.0]),
      slots: 4,
      accepts: Object.freeze(['tea_caddy', 'teapot', 'teacup', 'tea_tray', 'pastry']),
    }),
  ]),
});

function createPalette() {
  return {
    walnutDark: 0x523522,
    cedarWarm: 0x764c2e,
    oakHoney: 0xa47447,
    oakWarm: 0x96673d,
    mapleInlay: 0xd1a467,
    brassTrim: 0xc99c42,
  };
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

function fillOctDisc(g, y0, y1, radius, colorFn, mat = MAT_WOOD, step = 1) {
  for (let dz = -radius; dz <= radius; dz += step) {
    for (let dx = -radius; dx <= radius; dx += step) {
      const r = octDist(dx, dz);
      if (r <= radius) {
        const col = typeof colorFn === 'function' ? colorFn(dx, dz, r) : colorFn;
        if (step === 1) {
          g.box(CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, col, mat);
        } else {
          g.box(CX + dx, y0, CZ + dz, CX + Math.min(radius, dx + step - 1), y1, CZ + Math.min(radius, dz + step - 1), col, mat);
        }
      }
    }
  }
}

function buildLegsAndLowerShelf(g, P, coarse) {
  const step = coarse ? 2 : 1;

  // Four mortise-and-tenon outer legs on the 45-degree diagonals (dist ~24 from center)
  const legOffsets = [
    [-19, -19],
    [19, -19],
    [-19, 19],
    [19, 19],
  ];
  for (const [ox, oz] of legOffsets) {
    const lx = CX + ox;
    const lz = CZ + oz;
    // Protective brass foot ferrule at floor contact (y = 0..3)
    g.box(lx - 2, 0, lz - 2, lx + 2, 3, lz + 2, P.brassTrim, MAT_METAL);
    // Tapered turned dark-walnut leg shaft (y = 4..44)
    g.box(lx - 2, 4, lz - 2, lx + 2, 16, lz + 2, P.walnutDark, MAT_WOOD);
    g.box(lx - 3, 17, lz - 3, lx + 3, 21, lz + 3, P.cedarWarm, MAT_WOOD);
    g.box(lx - 2, 22, lz - 2, lx + 2, 45, lz + 2, P.walnutDark, MAT_WOOD);
  }

  // Cross-mortised diagonal X-stretcher beams connecting all 4 legs into central column (y = 13..16)
  for (let t = -19; t <= 19; t += step) {
    g.box(CX + t - 1, 13, CZ + t - 1, CX + t + 1, 16, CZ + t + 1, P.walnutDark, MAT_WOOD);
    g.box(CX + t - 1, 13, CZ - t - 1, CX + t + 1, 16, CZ - t + 1, P.walnutDark, MAT_WOOD);
  }

  // Central turned cedar pedestal core (y = 12..46)
  fillOctDisc(g, 12, 16, 7, P.walnutDark, MAT_WOOD, step);
  fillOctDisc(g, 17, 22, 6, P.cedarWarm, MAT_WOOD, step);
  fillOctDisc(g, 23, 38, 5, P.walnutDark, MAT_WOOD, step);
  fillOctDisc(g, 39, 45, 7, P.cedarWarm, MAT_WOOD, step);

  // Lower circular/octagonal bare teaware shelf (y = 16..18 -> top at 19 * 0.015 = 0.285m)
  fillOctDisc(
    g,
    16,
    18,
    24,
    (_dx, _dz, r) => {
      if (r > 22.5) return P.walnutDark;
      if (r > 20.5) return P.mapleInlay;
      return P.oakHoney;
    },
    MAT_WOOD,
    step
  );
}

function buildApronAndMarquetryTabletop(g, P, coarse) {
  const step = coarse ? 2 : 1;

  // Carved octagonal apron skirt under tabletop overhang (y = 41..47, r = 29..34)
  for (let dz = -34; dz <= 34; dz += step) {
    for (let dx = -34; dx <= 34; dx += step) {
      const r = octDist(dx, dz);
      if (r <= 34 && r >= 29) {
        // Scalloped arch cutout relief along the bottom edge of the apron
        const scallop = ((Math.abs(dx) + Math.abs(dz)) % 10) < 4;
        const yBot = scallop ? 43 : 41;
        g.box(CX + dx, yBot, CZ + dz, CX + dx + step - 1, 47, CZ + dz + step - 1, P.cedarWarm, MAT_WOOD);
      }
    }
  }

  // Brass apron stud accents on the 4 cardinal & 4 diagonal apron faces
  for (const [bx, bz] of [
    [0, 34],
    [0, -34],
    [34, 0],
    [-34, 0],
    [24, 24],
    [-24, 24],
    [24, -24],
    [-24, -24],
  ]) {
    g.box(CX + bx - 1, 43, CZ + bz - 1, CX + bx + 1, 45, CZ + bz + 1, P.brassTrim, MAT_METAL);
  }

  // Stepped underside bullnose molding of tabletop (y = 48..49, r = 38)
  fillOctDisc(g, 48, 49, 38, P.walnutDark, MAT_WOOD, step);

  // Main octagonal rounded-edge marquetry tabletop (y = 50..51 -> top flush at 52 * 0.015 = 0.78m)
  fillOctDisc(
    g,
    50,
    51,
    40,
    (dx, dz, r) => {
      if (r > 37.5) return P.walnutDark;
      if (r > 35.5) return P.mapleInlay;
      if (r > 33.5) return P.cedarWarm;
      if (r <= 5.5) return P.mapleInlay;
      // Subtle quarter-sawn parquet quadrant variation
      return ((dx >= 0) === (dz >= 0)) ? P.oakHoney : P.oakWarm;
    },
    MAT_WOOD,
    step
  );

  // Flush central inlaid brass rosette medallion (y = 51, completely flat with tabletop)
  g.box(CX - 2, 51, CZ - 2, CX + 2, 51, CZ + 2, P.brassTrim, MAT_METAL);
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

  buildLegsAndLowerShelf(g, P, coarse);
  buildApronAndMarquetryTabletop(g, P, coarse);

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
