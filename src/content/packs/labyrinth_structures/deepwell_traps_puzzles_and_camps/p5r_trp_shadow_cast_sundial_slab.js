/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_shadow_cast_sundial_slab.js
 * Session 5 Phase 5 - Wave P5F19 (Shadow Projection Sundial Plinth).
 *
 * Implements the V3.2 Mastercraft dungeon puzzle relic
 * `c11_trp_shadow_cast_sundial_slab`
 * (`pack_c11_deepwell_traps_puzzles_and_camps`):
 * - Stepped carved deepwell bluestone base grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_organic`), inlaid with a curved bronze
 *   guide rail (`metallic_forged`) and a front cellar-bolt rune indicator
 *   (`emissive_glow`).
 * - Inclined circular bluestone sundial disc mounted atop a fluted stone
 *   column, banded in cast bronze with radial hour grooves, a glowing target
 *   shadow-calibration notch, and a tall triangular pierced openwork bronze
 *   gnomon fin (openwork cleanly carved with `g.clear()`).
 * - Movable track-mounted cast-bronze guide-light brazier positioned along the
 *   curved rail, brimming with glowing amber embers and flame (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_trp_shadow_cast_sundial_slab';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 74;
const GRID_H = 74;
const GRID_D = 64;
const CX = 37;
const CZ = 32;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '影投射日晷盘',
  nameEn: 'Shadow Projection Sundial Plinth',
  category: 'relic',
  subCategory: 'deepwell_sundial_puzzle',
  voxelSizeMeters: VOXEL_SIZE,
  puzzle: Object.freeze({ role: 'shadow_projection_sundial', mechanism: 'movable_brazier_gnomon_notch' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['sundial', 'puzzle', 'gnomon', 'brazier', 'bluestone', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.38, 1.38, 1.18]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.38, 1.38, 1.18]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'shift_guide_brazier',
      kind: 'interact',
      offset: Object.freeze([0.42, 0.90, 0.45]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the carved bluestone base platform grounded strictly flush at gy = 0..8
 * with a curved recessed bronze slide-track wrapping around the right/front arc
 * and a glowing cellar-latch rune strip on the front plinth apron.
 */
function buildSundialPlatformAndTrack(g, pal) {
  const dialX = CX - 6;
  const dialZ = CZ - 2;

  for (let y = 0; y <= 8; y++) {
    const inset = y === 8 ? 1 : 0;
    for (let dx = -31 + inset; dx <= 31 - inset; dx++) {
      for (let dz = -25 + inset; dz <= 25 - inset; dz++) {
        // Chamfered broad octagonal slab
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > 47 - inset) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Curved bronze rail arc centered on the sundial pedestal (r = 25..28, angle -0.8..1.65)
        const rFromDial = Math.hypot(x - dialX, z - dialZ);
        const aFromDial = Math.atan2(z - dialZ, x - dialX);
        const onTrackArc = rFromDial >= 24.5 && rFromDial <= 28.5 && aFromDial >= -0.75 && aFromDial <= 1.55;

        if (y === 8 && onTrackArc) {
          const isRailEdge = Math.abs(rFromDial - 25.2) < 0.7 || Math.abs(rFromDial - 27.8) < 0.7;
          if (isRailEdge) {
            g.set(x, y, z, pal.bronzeBright, 'metallic_forged');
            if (inBounds(x, 9, z)) g.set(x, 9, z, pal.bronzeMid, 'metallic_forged');
          } else {
            // Recessed bronze guide groove floor
            g.set(x, y, z, pal.stoneShadow, 'matte_organic');
          }
          continue;
        }

        // Front cellar stone-latch glowing rune seam at z = CZ + 24..25, y = 4..5
        const isLatchRune = dz >= 23 && Math.abs(dx) <= 6 && (y === 4 || y === 5);
        if (isLatchRune && (Math.abs(dx) % 2 === 0 || y === 4)) {
          g.set(x, y, z, pal.runeCyanGlow, 'emissive_glow');
          continue;
        }

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        let col = pal.stoneMid;
        if (y === 0) col = pal.stoneDark;
        else if (y === 8) col = hash <= 3 ? pal.stoneMid : pal.stoneLight;
        else if (hash <= 3) col = pal.stoneDark;
        else if (hash === 4) col = pal.stoneShadow;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds the octagonal carved bluestone sundial pedestal, the inclined circular
 * sundial disc (tilted toward +Z) with bronze rim & hour grooves, the glowing
 * target shadow-calibration notch, and the pierced openwork bronze gnomon fin.
 */
function buildInclinedSundialAndGnomon(g, pal) {
  const dialX = CX - 6;
  const dialZ = CZ - 2;

  // Fluted octagonal bluestone support column (gy = 9..34)
  for (let y = 9; y <= 34; y++) {
    let rad;
    if (y <= 13) rad = 11.5 - (y - 9) * 0.65;
    else if (y <= 28) rad = 8.4;
    else rad = 8.4 + (y - 28) * 0.55;

    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        const od = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (od > rad) continue;
        const x = dialX + dx;
        const z = dialZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isBronzeRing = (y === 13 || y === 29) && od >= rad - 1.1;
        if (isBronzeRing) {
          g.set(x, y, z, pal.bronzeMid, 'metallic_forged');
        } else {
          const hash = ((x * 19 + y * 23 + z * 13) >>> 0) % 15;
          const isFlute = y >= 15 && y <= 27 && od >= rad - 0.9 && (Math.abs(dx) === 3 || Math.abs(dz) === 3);
          const col = isFlute ? pal.stoneShadow : (hash <= 3 ? pal.stoneDark : pal.stoneMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Inclined circular bluestone sundial slab centered at (dialX, 37, dialZ), tilted 22 deg toward +Z
  const tilt = 0.38; // radians (~21.8 deg)
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const discR = 17.5;

  for (let u = -18; u <= 18; u++) {
    for (let v = -18; v <= 18; v++) {
      const r = Math.hypot(u, v);
      if (r > discR) continue;
      const angle = Math.atan2(v, u);

      // Thick 4-voxel disc along local normal (w = -2..+1)
      for (let w = -2; w <= 1; w++) {
        const x = Math.round(dialX + u);
        const y = Math.round(37 - v * sinT + w * cosT);
        const z = Math.round(dialZ + v * cosT + w * sinT);
        if (!inBounds(x, y, z)) continue;

        const isOuterBronzeBand = r >= discR - 1.8;
        const isTopFace = w === 1;
        // 12 radial hour lines engraved on the dial face
        const isHourLine = isTopFace && r >= 5.5 && r <= discR - 2.4 && Math.abs(Math.sin(angle * 6)) < 0.085;
        // Concentric solstice calibration ring
        const isSolsticeRing = isTopFace && Math.abs(r - 11.5) < 0.65;
        // Target shadow-projection calibration notch on the upper-left quadrant (angle ~ -2.25 rad)
        const isTargetNotch =
          isTopFace && r >= 6.5 && r <= 14.5 && Math.abs(angle + 2.25) < 0.14;

        if (isOuterBronzeBand) {
          const isDegreePin = isTopFace && Math.abs(Math.sin(angle * 6)) < 0.12;
          g.set(x, y, z, isDegreePin ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
        } else if (isTargetNotch) {
          // Glowing activated shadow-calibration target notch (`emissive_glow`)
          g.set(x, y, z, r > 10.5 ? pal.runeAmberGlow : pal.runeCyanGlow, 'emissive_glow');
        } else if (isHourLine || isSolsticeRing) {
          g.set(x, y, z, pal.stoneShadow, 'matte_organic');
        } else {
          const hash = ((x * 29 + y * 17 + z * 11) >>> 0) % 15;
          const col = isTopFace
            ? (hash <= 2 ? pal.stoneMid : pal.stoneLight)
            : pal.stoneDark;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Tall triangular pierced openwork cast-bronze gnomon fin rising perpendicular from the dial face
  for (let v = -11; v <= 10; v++) {
    // Triangular height tapers from peak at v = -11 (back) to tip at v = +10 (front)
    const maxH = Math.round(25 * ((10 - v) / 21));
    for (let h = 1; h <= maxH; h++) {
      // Two clean circular openwork cutouts inside the bronze gnomon fin
      const hole1 = Math.hypot(v + 5.5, h - 9.5) < 3.2;
      const hole2 = Math.hypot(v + 0.5, h - 5.2) < 2.1;

      for (let du = -1; du <= 1; du++) {
        // Taper fin thickness toward the sharp upper shadow-casting edge
        if (h > maxH - 3 && du !== 0) continue;
        const x = Math.round(dialX + du);
        const y = Math.round(37 - v * sinT + h * cosT);
        const z = Math.round(dialZ + v * cosT + h * sinT);
        if (!inBounds(x, y, z)) continue;

        if (hole1 || hole2) {
          // Explicitly clear openwork voids using g.clear() (never colorHex = 0)
          g.clear(x, y, z);
          continue;
        }
        const isEdge = h >= maxH - 2 || v === -11 || h <= 2;
        g.set(x, y, z, isEdge ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds the movable track-mounted cast-bronze guide-light brazier seated on
 * the curved rail (`bx = CX + 20, bz = CZ + 7, gy = 9..50`) with glowing amber
 * embers and flame (`emissive_glow`) projecting light toward the sundial gnomon.
 */
function buildTrackGuideBrazier(g, pal) {
  const bx = CX + 20;
  const bz = CZ + 7;

  // Heavy sliding bronze carriage shoe & guide rollers resting on the track (gy = 9..14)
  for (let y = 9; y <= 14; y++) {
    const rMax = y <= 11 ? 6.2 : 5.2;
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        if (Math.hypot(dx, dz) > rMax) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 14 ? pal.bronzeBright : pal.bronzeDark, 'metallic_forged');
      }
    }
  }

  // Fluted cast-bronze brazier pedestal shaft (gy = 15..33)
  for (let y = 15; y <= 33; y++) {
    const rad = y === 24 ? 3.8 : 2.9;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > rad) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 24 ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
      }
    }
  }

  // Flared cast-bronze guide-light fire bowl with directional reflector hood (gy = 34..45)
  for (let y = 34; y <= 45; y++) {
    const t = (y - 34) / 11;
    const outerR = y <= 41 ? (3.5 + t * 5.8) : 7.6;
    const innerR = y <= 36 ? 0 : Math.max(0, outerR - 1.6);

    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        // Above y = 41, keep only the back reflector hood (+X side) to focus light toward the sundial (-X)
        if (y >= 42 && dx < 1) continue;

        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const col = y === 41 || y === 45 ? pal.bronzeBright : pal.bronzeMid;
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y >= 37 && y <= 41) {
          // Glowing coal bed inside the guide-light brazier
          const isHot = r < 4.0 || y === 41;
          g.set(x, y, z, isHot ? pal.flameWarm : pal.emberDeep, 'emissive_glow');
        }
      }
    }
  }

  // Bright directional guide-light flame rising from the brazier center (gy = 41..50)
  for (let dy = 0; dy <= 9; dy++) {
    const t = dy / 9;
    const rad = 3.2 * (1 - t * 0.85);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > rad) continue;
        const x = bx + dx;
        const y = 41 + dy;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = dy <= 3 ? pal.flameCore : (dy <= 6 ? pal.flameBright : pal.flameWarm);
        g.set(x, y, z, col, 'emissive_glow');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Deepwell carved bluestone sundial & platform
    stoneShadow: paint('ashlar', 0x2c323b),
    stoneDark: paint('ashlar', 0x454e5a),
    stoneMid: paint('ashlar', 0x5f6a78),
    stoneLight: paint('ashlar', 0x7c8896),
    // Cast bronze gnomon, sundial collar, guide rail & sliding brazier (metallic_forged)
    bronzeDark: paint('metal', 0x594222),
    bronzeMid: paint('metal', 0x8f6b34),
    bronzeBright: paint('metal', 0xc99f4e),
    // Glowing target notch, cellar latch rune & guide-light brazier fire (emissive_glow)
    runeCyanGlow: paint('glaze', 0x54d8f2),
    runeAmberGlow: paint('glaze', 0xffb848),
    emberDeep: paint('glaze', 0xd63c14),
    flameWarm: paint('glaze', 0xff7c20),
    flameBright: paint('glaze', 0xffbe3e),
    flameCore: paint('glaze', 0xfff094),
  };

  // 1. Carved bluestone platform with curved bronze guide rail grounded at gy = 0..8
  buildSundialPlatformAndTrack(g, pal);

  // 2. Fluted pedestal, inclined bluestone sundial disc & pierced openwork bronze gnomon
  buildInclinedSundialAndGnomon(g, pal);

  // 3. Track-mounted sliding bronze guide-light brazier with glowing amber flame
  buildTrackGuideBrazier(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.680, y: 0, z: -0.560 }),
  max: Object.freeze({ x: 0.680, y: 1.380, z: 0.560 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '影投射日晷盘',
  nameEn: 'Shadow Projection Sundial Plinth',
  lore: '倾斜青石晷盘立有镂空青铜表竿，移动侧旁导光火盆使投影尖端落入指定刻槽即可松开地窖石闩。',
  category: 'relic',
  domain: 'labyrinth_structures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'sundial', 'puzzle', 'gnomon', 'brazier', 'deepwell']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'medium_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 45000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
