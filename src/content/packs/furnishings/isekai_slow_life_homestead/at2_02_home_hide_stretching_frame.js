/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_hide_stretching_frame.js
 * AT2-02 Seat 2 Standalone Atomic Furnishing Module:
 * `c6_home_hide_stretching_frame` - 鞣革张皮木框 (Tilted Pine & Cedar Hide-Stretching Frame).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: grounded gravel-and-skid tanning yard footing, tilted A-frame
 *     mortise-and-tenon pine stretching frame with rear stabilizing prop legs, perforated lacing
 *     peg slots and forged brass tension rings along all four inner frame edges, wrought-iron
 *     corner brackets, and a bare lower honey-oak cross-beam tool trough & empty under-rack.
 *  2. Zero baked loose hides, pelts, scraping knives, tannin jars, or soak tubs; all hides and
 *     leatherworking gear attach dynamically via `atomicSpec` ports (`station`, `input`, `output`,
 *     `display`, `surface`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     exact `surfaceTopY = 0.336`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_hide_stretching_frame';

const VS = 0.016;
const DIM_X = 116;
const DIM_Y = 118;
const DIM_Z = 66;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.336; // y = 21 * 0.016m (bare lower tool-trough ledge)

const KINETIC_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '鞣革张皮木框',
  nameEn: 'Tilted Pine & Cedar Hide-Stretching Frame',
  lore: '后倾 A 字榫卯松木张皮大框，四边内框整齐凿有穿绳系紧孔与黄铜拉绳环，后方配雪松斜撑脚稳固受力，底部横梁设空橡木工具槽与储物木架，专供绷皮刮脂与鞣革晾晒。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'leathercraft_yard_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.84,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'leatherworking',
    'hide_frame',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stretching_frame_front',
      actionId: 'work_hide_stretching_frame',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.5 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.94 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_tool_trough',
      actionId: 'access_tanner_tool_trough',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.9 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_leatherworking',
      kind: 'station',
      socket: 'sock_stretching_frame_front',
      at: Object.freeze([0.0, 1.08, -0.02]),
      domain: 'leatherworking',
    }),
    Object.freeze({
      id: 'input_raw_hide',
      kind: 'input',
      socket: 'sock_stretching_frame_front',
      at: Object.freeze([0.0, 1.08, -0.02]),
      slots: 2,
      accepts: Object.freeze(['raw_hide', 'pelt', 'tannin', 'curing_salt']),
    }),
    Object.freeze({
      id: 'output_cured_leather',
      kind: 'output',
      socket: 'sock_stretching_frame_front',
      at: Object.freeze([0.0, 1.08, -0.02]),
      slots: 2,
      accepts: Object.freeze(['cured_leather', 'tanned_hide', 'prepared_pelt']),
    }),
    Object.freeze({
      id: 'display_stretched_hide',
      kind: 'display',
      socket: 'sock_stretching_frame_front',
      at: Object.freeze([0.0, 1.08, -0.02]),
      clearanceM: Object.freeze([1.14, 1.16, 0.16]),
      accepts: Object.freeze(['raw_hide', 'pelt', 'cured_leather', 'tanned_hide']),
    }),
    Object.freeze({
      id: 'surface_tool_trough',
      kind: 'surface',
      socket: 'sock_lower_tool_trough',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.21]),
      clearanceM: Object.freeze([1.08, 0.28, 0.24]),
      accepts: Object.freeze(['scraping_knife', 'tannin_jar', 'leather_tool', 'salt_pouch']),
    }),
    Object.freeze({
      id: 'storage_lower_tool_rack',
      kind: 'storage',
      socket: 'sock_lower_tool_trough',
      at: Object.freeze([0.0, 0.144, 0.21]),
      slots: 4,
      accepts: Object.freeze(['raw_hide', 'cured_leather', 'tannin_jar', 'scraping_knife', 'leather_tool']),
    }),
  ]),
});

function createPalette() {
  return {
    gravelPad: (x, _y, z) => (((x >> 3) + (z >> 3)) & 1 ? 0x8b867d : 0x7c776e),
    cedarDark: (_x, y) => ((y >> 3) & 1 ? 0x5c3b24 : 0x4e311d),
    cedarWarm: (_x, y) => ((y >> 3) & 1 ? 0x7c5233 : 0x6f482c),
    pineLight: (_x, y) => ((y >> 3) & 1 ? 0xc39c68 : 0xb48e5c),
    oakHoney: (x) => ((x >> 3) & 1 ? 0xa37345 : 0x94663c),
    ironDark: 0x383e46,
    brassRing: 0xc99c42,
  };
}

function frameZAtY(y) {
  // Tilts gently backward from z = 38 at y = 6 to z = 24 at y = 112
  return Math.round(38 - ((y - 6) / 106) * 14);
}

function buildYardSkidsAndProps(g, P, coarse) {
  // Grounded packed-gravel tanning yard apron (y = 0..2)
  g.box(8, 0, 6, 108, 2, 60, P.gravelPad);

  // Left & right heavy mortised cedar ground skids (y = 2..6)
  for (const sx of [16, 94]) {
    g.box(sx - 1, 2, 8, sx + 7, 6, 58, P.cedarDark, MAT_WOOD);
    // Wrought-iron foot anchor plates
    g.box(sx - 2, 2, 9, sx + 8, 5, 13, P.ironDark, MAT_METAL);
    g.box(sx - 2, 2, 53, sx + 8, 5, 57, P.ironDark, MAT_METAL);
  }

  // Rear angled A-frame cedar prop legs (from rear skid z=11, y=6 up to frame back y=82)
  const propSteps = coarse ? 9 : 16;
  for (const sx of [17, 95]) {
    for (let s = 0; s <= propSteps; s += 1) {
      const t = s / propSteps;
      const py = Math.round(6 + t * 76);
      const pz = Math.round(11 + t * (frameZAtY(82) - 11));
      g.box(sx, py, pz - 2, sx + 4, Math.min(84, py + (coarse ? 10 : 6)), pz + 2, P.cedarWarm, MAT_WOOD);
    }
    // Front short stabilizing toe struts (z=53, y=6 up to frame front y=42)
    const toeSteps = coarse ? 5 : 9;
    for (let s = 0; s <= toeSteps; s += 1) {
      const t = s / toeSteps;
      const ty = Math.round(6 + t * 36);
      const tz = Math.round(53 - t * (53 - frameZAtY(42)));
      g.box(sx, ty, tz - 2, sx + 4, Math.min(44, ty + (coarse ? 8 : 5)), tz + 2, P.cedarWarm, MAT_WOOD);
    }
  }

  // Rear horizontal cross-tie beam linking the two rear prop legs
  const tieY = 38;
  const tieZ = Math.round(11 + ((tieY - 6) / 76) * (frameZAtY(82) - 11));
  g.box(17, tieY, tieZ - 2, 99, tieY + 4, tieZ + 2, P.cedarDark, MAT_WOOD);
}

function buildTiltedStretchingFrame(g, P, coarse) {
  // Left & right tilted pine stretching stiles (x = 16..22 and x = 94..100, y = 6..114)
  const stileSteps = coarse ? 12 : 22;
  for (const sx of [16, 94]) {
    for (let s = 0; s <= stileSteps; s += 1) {
      const t = s / stileSteps;
      const sy = Math.round(6 + t * 106);
      const sz = frameZAtY(sy);
      g.box(sx, sy, sz - 2, sx + 6, Math.min(114, sy + (coarse ? 10 : 6)), sz + 2, P.pineLight, MAT_WOOD);
    }
  }

  // Lower & upper mortised pine stretching cross-rails with extended tenon ends
  const botY = 26;
  const botZ = frameZAtY(botY);
  g.box(11, botY, botZ - 2, 105, botY + 5, botZ + 2, P.pineLight, MAT_WOOD);

  const topY = 104;
  const topZ = frameZAtY(topY);
  g.box(11, topY, topZ - 2, 105, topY + 5, topZ + 2, P.pineLight, MAT_WOOD);

  // Wrought-iron corner L-straps & mortise locking pegs at all 4 frame corners
  for (const cx of [16, 94]) {
    g.box(cx - 1, botY - 1, botZ - 3, cx + 7, botY + 6, botZ + 3, P.ironDark, MAT_METAL);
    g.box(cx - 1, topY - 1, topZ - 3, cx + 7, topY + 6, topZ + 3, P.ironDark, MAT_METAL);
  }

  // Perforated lacing slots & forged brass tension rings along all 4 inner edges
  // Top & bottom rail lacing rings
  const hRingXs = coarse ? [28, 44, 58, 72, 88] : [26, 36, 46, 58, 70, 80, 90];
  for (const rx of hRingXs) {
    // Top rail underside lacing notch & brass ring
    g.clearBox(rx, topY + 1, topZ - 2, rx + 1, topY + 2, topZ + 2);
    g.box(rx - 1, topY - 2, topZ - 1, rx + 1, topY, topZ + 1, P.brassRing, MAT_METAL);
    // Bottom rail topside lacing notch & brass ring
    g.clearBox(rx, botY + 2, botZ - 2, rx + 1, botY + 3, botZ + 2);
    g.box(rx - 1, botY + 5, botZ - 1, rx + 1, botY + 7, botZ + 1, P.brassRing, MAT_METAL);
  }

  // Left & right stile inner lacing notches & brass rings
  const vRingYs = coarse ? [40, 56, 72, 88] : [36, 48, 60, 72, 84, 96];
  for (const ry of vRingYs) {
    const rz = frameZAtY(ry);
    // Left stile inner edge
    g.clearBox(18, ry, rz - 2, 20, ry + 1, rz + 2);
    g.box(22, ry - 1, rz - 1, 24, ry + 1, rz + 1, P.brassRing, MAT_METAL);
    // Right stile inner edge
    g.clearBox(96, ry, rz - 2, 98, ry + 1, rz + 2);
    g.box(92, ry - 1, rz - 1, 94, ry + 1, rz + 1, P.brassRing, MAT_METAL);
  }
}

function buildLowerToolTroughAndRack(g, P, coarse) {
  // Empty lower cross-beam tool trough & bare utility shelf (front of A-frame, z = 39..53)
  // Top floor surface of tool trough calibrated to y = 20 -> (20 + 1) * 0.016 = 0.336m
  g.box(22, 18, 39, 94, 20, 53, P.oakHoney, MAT_WOOD);
  // Raised front, rear, and end containment lips forming an empty tool tray
  g.box(22, 21, 52, 94, 23, 53, P.cedarWarm, MAT_WOOD);
  g.box(22, 21, 39, 94, 23, 40, P.cedarWarm, MAT_WOOD);
  g.box(22, 21, 39, 24, 23, 53, P.cedarWarm, MAT_WOOD);
  g.box(92, 21, 39, 94, 23, 53, P.cedarWarm, MAT_WOOD);
  // Center wooden tool divider inside trough
  g.box(57, 21, 40, 59, 23, 52, P.cedarDark, MAT_WOOD);

  // Lower empty slatted wooden storage rack underneath trough (y = 7..9, z = 40..53)
  g.box(21, 7, 40, 95, 9, 42, P.cedarDark, MAT_WOOD);
  g.box(21, 7, 51, 95, 9, 53, P.cedarDark, MAT_WOOD);
  const slatStep = coarse ? 10 : 7;
  const slatW = coarse ? 6 : 4;
  for (let sx = 24; sx <= 92 - slatW; sx += slatStep) {
    g.box(sx, 8, 41, sx + slatW, 9, 52, P.oakHoney, MAT_WOOD);
  }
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

  buildYardSkidsAndProps(g, P, coarse);
  buildTiltedStretchingFrame(g, P, coarse);
  buildLowerToolTroughAndRack(g, P, coarse);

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

function _w7CraftPaint(g, defaultPreset = 'fur') {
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
