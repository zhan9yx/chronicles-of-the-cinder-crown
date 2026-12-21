/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_03_home_wood_chopping_block.js
 * AT2-03 Seat 2 Standalone Atomic Furnishing Module:
 * `c6_home_wood_chopping_block` - 铁箍树桩劈柴墩 (Iron-Banded Oak Chopping Stump & Firewood Crib).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: grounded packed-gravel chopping pad, massive old oak stump with
 *     flaring root spurs, concentric annual growth rings and axe-score marks on the flat end-grain
 *     top, two riveted wrought-iron anti-split reinforcement hoops, a side forged iron axe-hanging
 *     ring, and an adjacent empty slatted cedar firewood crib.
 *  2. Zero baked loose items (no baked felling axe, split billets, firewood stacks, or loose wood
 *     chunks); all logs, firewood, and woodcutting tools attach dynamically via `atomicSpec` ports
 *     (`station`, `input`, `output`, `surface`, `display`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     exact `surfaceTopY = 0.616`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_wood_chopping_block';

const VS = 0.014;
const DIM_X = 96;
const DIM_Y = 52;
const DIM_Z = 76;

const STUMP_CX = 30;
const STUMP_CZ = 38;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.616; // y = 44 * 0.014m (flat end-grain oak chopping top)

const KINETIC_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '铁箍树桩劈柴墩',
  nameEn: 'Iron-Banded Oak Chopping Stump',
  lore: '带年轮纹理与斩痕的粗壮老橡木劈柴树桩，桩身勒紧两道铆钉锻铁防裂箍并铆接侧面挂斧铁环，旁设高架透气空雪松柴架，专供伐木劈柴与木柴堆放。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'woodyard_homestead_utility',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 0.616,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'woodyard',
    'woodcutting',
    'chopping_block',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 60,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chopping_stump_front',
      actionId: 'chop_firewood_at_stump',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.0, z: 0.88 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_axe_hook_side',
      actionId: 'hang_woodcutting_axe',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0.0, z: 0.08 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0.0, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0.0, z: 0.08 }) }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_firewood_crib_front',
      actionId: 'access_firewood_crib',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.88 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_woodcutting',
      kind: 'station',
      socket: 'sock_chopping_stump_front',
      at: Object.freeze([-0.25, SURFACE_TOP_Y, 0.0]),
      domain: 'woodcutting',
    }),
    Object.freeze({
      id: 'input_raw_logs',
      kind: 'input',
      socket: 'sock_chopping_stump_front',
      at: Object.freeze([-0.25, SURFACE_TOP_Y, 0.0]),
      slots: 2,
      accepts: Object.freeze(['raw_log', 'timber_billet', 'branch_bundle']),
    }),
    Object.freeze({
      id: 'output_split_firewood',
      kind: 'output',
      socket: 'sock_firewood_crib_front',
      at: Object.freeze([0.32, 0.14, 0.0]),
      slots: 4,
      accepts: Object.freeze(['firewood', 'split_log', 'kindling']),
    }),
    Object.freeze({
      id: 'surface_stump_top',
      kind: 'surface',
      socket: 'sock_chopping_stump_front',
      at: Object.freeze([-0.25, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.42, 0.48, 0.42]),
      accepts: Object.freeze(['raw_log', 'timber_billet', 'firewood', 'woodcutting_axe', 'wedge']),
    }),
    Object.freeze({
      id: 'display_axe_loop',
      kind: 'display',
      socket: 'sock_axe_hook_side',
      at: Object.freeze([-0.54, 0.48, 0.0]),
      clearanceM: Object.freeze([0.18, 0.72, 0.24]),
      accepts: Object.freeze(['woodcutting_axe', 'hatchet', 'splitting_maul']),
    }),
    Object.freeze({
      id: 'surface_firewood_crib',
      kind: 'surface',
      socket: 'sock_firewood_crib_front',
      at: Object.freeze([0.32, 0.112, 0.0]),
      clearanceM: Object.freeze([0.36, 0.42, 0.52]),
      accepts: Object.freeze(['firewood', 'raw_log', 'kindling', 'timber_billet']),
    }),
    Object.freeze({
      id: 'storage_firewood_crib',
      kind: 'storage',
      socket: 'sock_firewood_crib_front',
      at: Object.freeze([0.32, 0.112, 0.0]),
      slots: 6,
      accepts: Object.freeze(['firewood', 'raw_log', 'kindling', 'timber_billet']),
    }),
  ]),
});

function createPalette() {
  return {
    gravelPad: (x, _y, z) => (((x >> 3) + (z >> 3)) & 1 ? 0x868178 : 0x777269),
    barkDark: 0x4b3321,
    barkRidged: 0x5c3f29,
    woodEndLight: 0xd6b482,
    woodEndRing: 0xb68d57,
    woodScore: 0x8c6438,
    cedarDark: (_x, y) => ((y >> 3) & 1 ? 0x583923 : 0x4b301d),
    cedarWarm: (_x, y) => ((y >> 3) & 1 ? 0x7a5031 : 0x6d462a),
    oakHoney: (x) => ((x >> 3) & 1 ? 0xa27244 : 0x93653b),
    ironDark: 0x353b42,
    ironRivet: 0x555e68,
  };
}

function buildGravelPadAndOakStump(g, P, coarse) {
  const step = coarse ? 2 : 1;

  // Grounded packed-gravel chopping pad uniting stump & firewood crib (y = 0..2)
  g.box(6, 0, 6, 90, 2, 70, P.gravelPad);

  // Massive old oak chopping stump cylinder with flaring base roots (y = 2..43 -> top = 0.616m)
  for (let y = 3; y <= 43; y += step) {
    const t = (y - 3) / 40;
    const baseFlare = t < 0.28 ? (1 - t / 0.28) * 3.8 : 0;
    const rad = 16.5 + baseFlare;
    const isHoopBand = (y >= 17 && y <= 20) || (y >= 35 && y <= 38);
    const yEnd = Math.min(43, y + step - 1);

    for (let dz = -22; dz <= 22; dz += step) {
      for (let dx = -22; dx <= 22; dx += step) {
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const rootFlute = baseFlare > 0.2 ? Math.cos(angle * 6) * baseFlare * 0.45 : Math.cos(angle * 10) * 0.45;
        const rEdge = rad + rootFlute;

        if (dist <= rEdge) {
          const x0 = STUMP_CX + dx;
          const z0 = STUMP_CZ + dz;
          const x1 = x0 + step - 1;
          const z1 = z0 + step - 1;
          if (yEnd === 43 && dist <= 15.2) {
            // Flat end-grain heartwood top with concentric annual rings & radial axe-score marks
            const isScore = (Math.abs(dx - dz * 0.5) < 0.9 && Math.abs(dz) < 9) ||
              (Math.abs(dx + dz * 0.8 + 3) < 0.8 && Math.abs(dx) < 8);
            const ring = Math.floor(dist / 2.6) % 2 === 0;
            const topCol = isScore ? P.woodScore : (ring ? P.woodEndLight : P.woodEndRing);
            g.box(x0, y, z0, x1, yEnd, z1, topCol, MAT_WOOD);
          } else {
            const barkCol = ((Math.round(angle * 6) + (y >> 3)) & 1) ? P.barkDark : P.barkRidged;
            g.box(x0, y, z0, x1, yEnd, z1, barkCol, MAT_WOOD);
          }
        } else if (isHoopBand && dist <= rEdge + 1.45) {
          // Two heavy wrought-iron anti-split reinforcement hoops around the trunk
          const x0 = STUMP_CX + dx;
          const z0 = STUMP_CZ + dz;
          g.box(x0, y, z0, x0 + step - 1, yEnd, z0 + step - 1, P.ironDark, MAT_METAL);
        }
      }
    }
  }

  // Raised wrought-iron hoop rivets around both iron bands
  for (const hy of [18, 36]) {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      const rx = Math.round(STUMP_CX + Math.cos(a) * 18.4);
      const rz = Math.round(STUMP_CZ + Math.sin(a) * 18.4);
      g.box(rx, hy, rz, rx + 1, hy + 1, rz + 1, P.ironRivet, MAT_METAL);
    }
  }

  // Side forged wrought-iron axe-hanging ring bolted to the west side of the upper iron hoop (EMPTY!)
  g.box(10, 35, STUMP_CZ - 2, 13, 38, STUMP_CZ + 2, P.ironDark, MAT_METAL);
  g.box(7, 31, STUMP_CZ - 3, 11, 37, STUMP_CZ + 3, P.ironRivet, MAT_METAL);
  g.clearBox(8, 32, STUMP_CZ - 2, 10, 35, STUMP_CZ + 2);
}

function buildEmptyFirewoodCrib(g, P, coarse) {
  // Right-side empty slatted cedar firewood crib (x = 56..86, z = 16..58, y = 2..36)
  // 4 mortise-and-tenon corner posts
  for (const px of [56, 83]) {
    for (const pz of [16, 55]) {
      g.box(px, 2, pz, px + 3, 36, pz + 3, P.cedarDark, MAT_WOOD);
      // Forged iron corner tie-brackets
      g.box(px, 5, pz, px + 3, 8, pz + 3, P.ironDark, MAT_METAL);
      g.box(px, 31, pz, px + 3, 34, pz + 3, P.ironDark, MAT_METAL);
    }
  }

  // Raised dry-off-ground longitudinal base skids (y = 5..7)
  g.box(56, 5, 16, 86, 7, 19, P.cedarWarm, MAT_WOOD);
  g.box(56, 5, 55, 86, 7, 58, P.cedarWarm, MAT_WOOD);
  g.box(57, 5, 19, 59, 7, 55, P.cedarWarm, MAT_WOOD);
  g.box(83, 5, 19, 85, 7, 55, P.cedarWarm, MAT_WOOD);

  // Slatted bare honey-oak floor rails inside crib (top at y = 7 -> 0.112m, ZERO baked logs!)
  const slatStep = coarse ? 9 : 6;
  const slatW = coarse ? 5 : 3;
  for (let sz = 21; sz <= 52 - slatW; sz += slatStep) {
    g.box(58, 6, sz, 84, 7, sz + slatW, P.oakHoney, MAT_WOOD);
  }

  // Left & right side containment rails (keeping front & back open for loading firewood)
  for (const ry of [18, 30]) {
    g.box(57, ry, 19, 59, ry + 2, 55, P.cedarWarm, MAT_WOOD);
    g.box(83, ry, 19, 85, ry + 2, 55, P.cedarWarm, MAT_WOOD);
  }
  // Rear backstop rail so stacked firewood stays neat
  g.box(59, 18, 17, 83, 20, 18, P.cedarWarm, MAT_WOOD);
  g.box(59, 30, 17, 83, 32, 18, P.cedarWarm, MAT_WOOD);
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

  buildGravelPadAndOakStump(g, P, coarse);
  buildEmptyFirewoodCrib(g, P, coarse);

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
