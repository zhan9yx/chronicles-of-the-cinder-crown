/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_herb_wood_planter.js
 * AT2-02 Seat 1 Standalone Atomic Furnishing Module:
 * `c6_home_herb_wood_planter` - 阶梯实木香草种植箱 (Stepped Oak & Cedar Herb Planter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: high-legged mortise-and-tenon dark cedar frame, ventilated
 *     slatted lower oak storage shelf, three stepped copper-riveted honey-oak planter troughs
 *     with bottom drainage slits, divided bare dark-loam soil beds, wooden variety-nameplate
 *     slots along each front rim, side brass tool pegs, and a bare front-right oak snipping deck.
 *  2. Zero baked harvestable plants or loose tools (no baked lavender/rosemary/mint/sage/thyme,
 *     hand trowel, watering can, or clay pots); all herbs and garden gear attach dynamically via
 *     `atomicSpec` ports (`resource`, `station`, `surface`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     exact `surfaceTopY = 0.49`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_herb_wood_planter';

const VS = 0.014;
const DIM_X = 104;
const DIM_Y = 70;
const DIM_Z = 68;

const MAT_WOOD = 'timber';
const MAT_METAL = 'brass';
const MAT_SOIL = 'soil';
const MAT_GRAVEL = 'sand';

const SURFACE_TOP_Y = 0.49; // y = 35 * 0.014m (flush front-right oak snipping deck)

const KINETIC_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯实木香草种植箱',
  nameEn: 'Stepped Oak & Cedar Herb Planter',
  lore: '高脚榫卯雪松与铜铆橡木三层阶梯香草花箱，箱底预留通风排水缝与肥沃空种植土槽，槽沿设木质品种铭牌槽，右下配条板置物搁板与平齐修剪备料台，静待播撒香草种苗。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'farm_garden_cultivation',
  functionalSlotType: 'herb_planter',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 0.94,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'garden',
    'herb_planter',
    'horticulture',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 18,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_planter_front',
      actionId: 'tend_herb_planter',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_planter_potting_right',
      actionId: 'trim_herbs_at_planter',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.0, z: 0.86 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_planter_lower_shelf',
      actionId: 'access_planter_shelf',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.0, z: 0.5 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.0, z: 0.88 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_tier_front',
      kind: 'resource',
      socket: 'sock_planter_front',
      at: Object.freeze([-0.15, 0.448, 0.23]),
    }),
    Object.freeze({
      id: 'resource_tier_mid',
      kind: 'resource',
      socket: 'sock_planter_front',
      at: Object.freeze([0.0, 0.644, -0.01]),
    }),
    Object.freeze({
      id: 'resource_tier_rear',
      kind: 'resource',
      socket: 'sock_planter_front',
      at: Object.freeze([0.0, 0.84, -0.25]),
    }),
    Object.freeze({
      id: 'station_herb_tending',
      kind: 'station',
      socket: 'sock_planter_potting_right',
      at: Object.freeze([0.42, SURFACE_TOP_Y, 0.23]),
      domain: 'horticulture',
    }),
    Object.freeze({
      id: 'surface_snipping_deck',
      kind: 'surface',
      socket: 'sock_planter_potting_right',
      at: Object.freeze([0.42, SURFACE_TOP_Y, 0.23]),
      clearanceM: Object.freeze([0.28, 0.3, 0.22]),
      accepts: Object.freeze(['garden_tool', 'herb_bundle', 'seed_packet', 'small_pot']),
    }),
    Object.freeze({
      id: 'surface_lower_shelf',
      kind: 'surface',
      socket: 'sock_planter_lower_shelf',
      at: Object.freeze([-0.1, 0.182, 0.0]),
      clearanceM: Object.freeze([0.96, 0.24, 0.56]),
      accepts: Object.freeze(['watering_can', 'clay_pot', 'garden_tool', 'fertilizer_bag']),
    }),
    Object.freeze({
      id: 'storage_lower_shelf',
      kind: 'storage',
      socket: 'sock_planter_lower_shelf',
      at: Object.freeze([-0.1, 0.182, 0.0]),
      slots: 4,
      accepts: Object.freeze(['seed_packet', 'garden_tool', 'fertilizer_bag', 'clay_pot', 'watering_can']),
    }),
  ]),
});

function createPalette() {
  return {
    cedarDark: (_x, y) => ((y >> 3) & 1 ? 0x593923 : 0x4d301d),
    cedarWarm: (_x, y) => ((y >> 3) & 1 ? 0x7c5132 : 0x6f472b),
    oakHoney: (x) => ((x >> 3) & 1 ? 0xa77647 : 0x98693d),
    birchTrim: 0xd9c29e,
    soilLoam: (x, _y, z) => (((x >> 2) + (z >> 2)) & 1 ? 0x453124 : 0x3b291e),
    gravelDrain: 0x76736c,
    copperBody: 0xb66a3c,
    copperRivet: 0xd18a57,
    brassPeg: 0xc29944,
  };
}

function buildFrameAndLowerShelf(g, P, coarse) {
  // High-legged mortise-and-tenon cedar posts stepped to support the 3 tiers
  const legXs = [8, 92];
  const legDefs = [
    [8, 62],
    [25, 48],
    [42, 34],
    [56, 34],
  ];

  for (const lx of legXs) {
    for (const [lz, topY] of legDefs) {
      g.box(lx, 0, lz, lx + 4, topY, lz + 4, P.cedarDark, MAT_WOOD);
      // Protective copper foot ferrules at floor contact (y = 0..3)
      g.box(lx, 0, lz, lx + 4, 3, lz + 4, P.copperBody, MAT_METAL);
    }
    // Lower side rails supporting the slatted shelf (y = 9..12)
    g.box(lx + 1, 9, 10, lx + 3, 12, 58, P.cedarWarm, MAT_WOOD);
  }

  // Front & rear lower cross-stretchers (y = 9..12)
  g.box(10, 9, 9, 94, 12, 11, P.cedarWarm, MAT_WOOD);
  g.box(10, 9, 57, 94, 12, 59, P.cedarWarm, MAT_WOOD);

  // Ventilated slatted honey-oak lower storage shelf (top at y = 12 -> 0.182m)
  const slatStep = coarse ? 9 : 6;
  const slatW = coarse ? 6 : 4;
  for (let sx = 14; sx <= 88 - slatW; sx += slatStep) {
    g.box(sx, 11, 12, sx + slatW, 12, 56, P.oakHoney, MAT_WOOD);
  }

  // Side brass tool-hanging rail with 3 empty pegs on the right leg frame
  g.box(96, 26, 16, 97, 28, 42, P.cedarWarm, MAT_WOOD);
  for (const pz of [20, 29, 38]) {
    g.box(97, 27, pz, 99, 27, pz + 1, P.brassPeg, MAT_METAL);
    g.box(99, 27, pz, 99, 29, pz + 1, P.brassPeg, MAT_METAL);
  }
}

function buildSteppedPlanterTroughs(g, P, coarse) {
  // Three stepped copper-riveted oak troughs with bare fertile loam soil & drainage slits
  const tiers = [
    {
      z0: 42,
      z1: 59,
      y0: 22,
      y1: 34,
      soilX1: 70,
      dividers: [41],
      nameplates: [26, 55],
    },
    {
      z0: 25,
      z1: 42,
      y0: 36,
      y1: 48,
      soilX1: 92,
      dividers: [52],
      nameplates: [32, 72],
    },
    {
      z0: 8,
      z1: 25,
      y0: 50,
      y1: 62,
      soilX1: 92,
      dividers: [52],
      nameplates: [32, 72],
    },
  ];

  for (const T of tiers) {
    // Outer honey-oak box shell
    g.box(8, T.y0, T.z0, 96, T.y1, T.z1, P.cedarWarm, MAT_WOOD);
    // Molded top rim lip
    g.box(7, T.y1 - 1, T.z0 - 1, 97, T.y1, T.z1 + 1, P.oakHoney, MAT_WOOD);

    // Carve hollow planter cavity inside walls
    g.clearBox(11, T.y0 + 3, T.z0 + 3, 93, T.y1 + 1, T.z1 - 3);

    // Carve real bottom drainage holes through the floor planks
    const holeStep = coarse ? 14 : 10;
    for (let hx = 18; hx <= T.soilX1 - 6; hx += holeStep) {
      const hz = Math.round((T.z0 + T.z1) * 0.5);
      g.clearBox(hx, T.y0, hz - 1, hx + 1, T.y0 + 2, hz + 1);
    }

    // Thin gravel drainage bed + bare aerated fertile dark-loam soil bed (ZERO baked plants!)
    g.box(11, T.y0 + 3, T.z0 + 3, T.soilX1, T.y0 + 4, T.z1 - 3, P.gravelDrain, MAT_GRAVEL);
    g.box(11, T.y0 + 5, T.z0 + 3, T.soilX1, T.y1 - 3, T.z1 - 3, P.soilLoam, MAT_SOIL);

    // Internal oak compartment dividers
    for (const dx of T.dividers) {
      g.box(dx, T.y0 + 3, T.z0 + 2, dx + 1, T.y1 - 1, T.z1 - 2, P.cedarDark, MAT_WOOD);
    }

    // Copper corner reinforcement straps & raised rivets on front/rear faces
    for (const cx of [8, 94]) {
      g.box(cx, T.y0 + 1, T.z0 - 1, cx + 2, T.y1 - 2, T.z0 + 1, P.copperBody, MAT_METAL);
      g.box(cx, T.y0 + 1, T.z1 - 1, cx + 2, T.y1 - 2, T.z1 + 1, P.copperBody, MAT_METAL);
      g.box(cx + 1, T.y0 + 3, T.z1 + 1, cx + 1, T.y0 + 3, T.z1 + 1, P.copperRivet, MAT_METAL);
      g.box(cx + 1, T.y1 - 4, T.z1 + 1, cx + 1, T.y1 - 4, T.z1 + 1, P.copperRivet, MAT_METAL);
    }

    // Wooden variety-nameplate slot frames recessed into the front wall of each compartment
    for (const nx of T.nameplates) {
      g.box(nx - 6, T.y0 + 4, T.z1 + 1, nx + 6, T.y0 + 9, T.z1 + 1, P.cedarDark, MAT_WOOD);
      g.box(nx - 5, T.y0 + 5, T.z1 + 1, nx + 5, T.y0 + 8, T.z1 + 1, P.birchTrim, MAT_WOOD);
    }
  }

  // Rear upper wind-lip trim rail along back edge of top tier (y = 63..66)
  g.box(8, 63, 7, 96, 66, 9, P.cedarDark, MAT_WOOD);
  g.box(10, 66, 7, 94, 67, 9, P.oakHoney, MAT_WOOD);

  // Flush bare honey-oak herb-snipping & potting deck on front-right bay (top y = 34 -> 0.49m)
  g.box(71, 25, 44, 93, 34, 57, P.oakHoney, MAT_WOOD);
  g.box(71, 33, 44, 72, 34, 57, P.cedarDark, MAT_WOOD);
  g.clearBox(72, 35, 44, 93, 48, 58);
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

  buildFrameAndLowerShelf(g, P, coarse);
  buildSteppedPlanterTroughs(g, P, coarse);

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

function _w7CraftPaint(g, defaultPreset = 'thatch') {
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
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock|sand|gravel/.test(k)) return 'ashlar';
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
