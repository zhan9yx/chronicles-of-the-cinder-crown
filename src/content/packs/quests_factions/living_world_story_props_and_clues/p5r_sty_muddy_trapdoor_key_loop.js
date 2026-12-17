/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_muddy_trapdoor_key_loop.js
 * Session 5 Phase 5 - Wave P5F21 (Mud-Caked Trapdoor Key Shackle).
 *
 * Implements the V3.2 Mastercraft story clue relic
 * `c11_sty_muddy_trapdoor_key_loop`
 * (`pack_c11_living_world_story_props_and_clues`):
 * - Damp moss-flecked culvert slate base grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_organic`), streaked with glistening
 *   wet blue-black moat silt (`glazed_ceramic`).
 * - Heavy square-arch forged wrought-iron shackle with bolted cross-pin
 *   (interior eye cleanly carved with `g.clear()`) threading three fanned
 *   medieval keys of distinct brass, rusted iron, and patinated bronze alloys
 *   with pierced bows and unique asymmetric ward bit teeth (`metallic_forged`).
 * - Thick clumps of blue-black moat-culvert mud and damp moss caked tightly
 *   around the shackle eye, pin threads, and key teeth.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_muddy_trapdoor_key_loop';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 26;
const GRID_D = 58;
const CX = 33;
const CZ = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '带泥暗门钥',
  nameEn: 'Mud-Caked Trapdoor Key Shackle',
  category: 'relic',
  subCategory: 'story_clue_key_shackle',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'moat_culvert_trapdoor_keys' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['key', 'shackle', 'mud', 'trapdoor', 'clue', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.08, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.08, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'examine_muddy_keys',
      kind: 'inspect',
      offset: Object.freeze([0, 0.06, 0.14]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the damp mossy culvert-slate resting slab grounded strictly flush
 * at gy = 0..2 across both LOD0 and LOD1, streaked with wet moat silt and moss.
 */
function buildDampCulvertSlate(g, pal) {
  for (let dx = -28; dx <= 28; dx++) {
    for (let dz = -24; dz <= 24; dz++) {
      const angle = Math.atan2(dz, dx);
      const jitter = Math.sin(angle * 7) * 0.9 + Math.cos(angle * 11) * 0.5;
      const d = Math.hypot(dx / (27.5 + jitter), dz / (23.0 + jitter * 0.8));
      if (d > 1.0) continue;

      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      for (let y = 0; y <= 2; y++) {
        if (y === 2 && d > 0.94) continue;
        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        const nearShackle = Math.hypot(dx + 14, dz) < 12.0;

        if (y === 2 && nearShackle && hash <= 7) {
          // Glistening wet blue-black moat silt smear around the shackle
          const mat = hash <= 3 ? 'glazed_ceramic' : 'matte_organic';
          const col = hash <= 2 ? pal.wetSiltSheen : (hash <= 5 ? pal.mudBlueBlack : pal.mudSlate);
          g.set(x, y, z, col, mat);
        } else if (y === 2 && hash <= 2 && d > 0.55) {
          // Damp dark-green culvert moss patches along slate perimeter
          g.set(x, y, z, hash === 0 ? pal.mossBright : pal.mossDark, 'matte_organic');
        } else {
          let col = pal.slateMid;
          if (y === 0) col = pal.slateDark;
          else if (hash <= 3) col = pal.slateDark;
          else if (hash >= 16) col = pal.slateLight;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 2. Builds the heavy square-arch forged wrought-iron shackle on the left side
 * (`sx = CX - 15, sz = CZ, gy = 3..9`) with a bolted cross-pin, cleanly carved
 * inner opening via `g.clear()`, and thick blue-black moat mud caked on the eye.
 */
function buildWroughtIronShackle(g, pal) {
  const sx = CX - 15;
  const sz = CZ;

  // Square U-shaped iron shackle lying slightly propped (gy = 3..7)
  // Outer span: dx in [-10..+9], dz in [-9..+9]; Inner void: dx in [-6..+5], dz in [-5..+5]
  for (let dx = -10; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      // Chamfered back corners of the square shackle
      if (dx <= -9 && Math.abs(dz) >= 8) continue;

      const inInnerVoid = dx >= -6 && dx <= 5 && Math.abs(dz) <= 5;
      const x = sx + dx;
      const z = sz + dz;

      for (let y = 3; y <= 6; y++) {
        if (!inBounds(x, y, z)) continue;
        if (inInnerVoid) {
          g.clear(x, y, z);
          continue;
        }
        // Cross-pin bolt runs along dx in [6..8] across dz in [-11..11]
        if (dx >= 6 && Math.abs(dz) < 6) {
          // Slender cylindrical iron shackle pin passing through the keys
          if (dx === 7 && (y === 4 || y === 5)) {
            g.set(x, y, z, y === 5 ? pal.ironHighlight : pal.ironBody, 'metallic_forged');
          }
          continue;
        }
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 13;
        const isRust = hash <= 2;
        const col = isRust ? pal.ironRust : (y === 6 ? pal.ironHighlight : (y === 3 ? pal.ironDark : pal.ironBody));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Protruding forged iron cross-pin bolt head & cotter eye at dz = -10..-12 and +10..+12
  for (const side of [-1, 1]) {
    for (let step = 10; step <= 12; step++) {
      const z = sz + side * step;
      for (let dx = 5; dx <= 9; dx++) {
        for (let y = 3; y <= 7; y++) {
          if (step === 12 && (dx === 5 || dx === 9 || y === 3 || y === 7)) continue;
          const x = sx + dx;
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, y >= 6 ? pal.ironHighlight : pal.ironDark, 'metallic_forged');
        }
      }
    }
  }

  // Thick clumps of blue-black moat-culvert mud & wet silt caked onto the shackle eye & corners
  const mudClumps = [
    { x: sx + 7, y: 4, z: sz - 8, r: 3.8 },
    { x: sx + 7, y: 4, z: sz + 8, r: 3.4 },
    { x: sx - 8, y: 4, z: sz + 5, r: 3.6 },
    { x: sx - 4, y: 3, z: sz - 8, r: 2.8 },
  ];
  for (const mc of mudClumps) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -1; dy <= 4; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx, dy * 1.15, dz);
          if (d > mc.r) continue;
          const x = mc.x + dx;
          const y = mc.y + dy;
          const z = mc.z + dz;
          if (!inBounds(x, y, z)) continue;
          const hash = ((x * 23 + y * 17 + z * 13) >>> 0) % 11;
          if (hash === 0 && dy >= 2) {
            g.set(x, y, z, pal.mossBright, 'matte_organic');
          } else if (dy >= 2 && hash <= 3) {
            g.set(x, y, z, pal.wetSiltSheen, 'glazed_ceramic');
          } else {
            g.set(x, y, z, hash % 2 === 0 ? pal.mudBlueBlack : pal.mudSlate, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * Helper to sculpt a single ornate medieval key lying flat/slightly angled on the
 * culvert slate, threaded onto the shackle cross-pin, with a pierced bow (`g.clear()`),
 * collared shaft, custom asymmetric ward bit profile, and caked moat mud flecks.
 */
function sculptKey(g, pal, opts) {
  const {
    originX, originZ, baseY, angle,
    shaftLen, bowR, bowHoleR,
    metalDark, metalMid, metalBright,
    bitPattern, // array of { uStart, uEnd, depth }
    mudAtBit,
  } = opts;

  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  const toWorld = (u, v) => ({
    x: Math.round(originX + u * cosA - v * sinA),
    z: Math.round(originZ + u * sinA + v * cosA),
  });

  // 1. Pierced key bow centered around u = 0, v = 0 (threaded over shackle pin)
  const bLim = Math.ceil(bowR + 1);
  for (let u = -bLim; u <= bLim; u++) {
    for (let v = -bLim; v <= bLim; v++) {
      const r = Math.hypot(u, v);
      if (r > bowR) continue;
      const p = toWorld(u, v);
      for (let dy = 0; dy <= 2; dy++) {
        const y = baseY + dy;
        if (!inBounds(p.x, y, p.z)) continue;
        if (r < bowHoleR) {
          // Leave clean pierced bow hole (don't erase the shackle pin at u <= -1)
          if (u > -1) g.clear(p.x, y, p.z);
          continue;
        }
        const col = dy === 2 ? metalBright : (dy === 0 ? metalDark : metalMid);
        g.set(p.x, y, p.z, col, 'metallic_forged');
      }
    }
  }

  // 2. Cylindrical key shank from u = bowR - 1 to u = shaftLen
  for (let u = Math.floor(bowR - 1); u <= shaftLen; u++) {
    const isCollar = u === Math.floor(bowR + 2) || u === Math.floor(bowR + 3) || u === shaftLen - 9;
    const halfV = isCollar ? 2 : 1;
    for (let v = -halfV; v <= halfV; v++) {
      const p = toWorld(u, v);
      for (let dy = 0; dy <= (isCollar ? 3 : 2); dy++) {
        const y = baseY + dy;
        if (!inBounds(p.x, y, p.z)) continue;
        const col = dy >= 2 ? metalBright : (dy === 0 ? metalDark : metalMid);
        g.set(p.x, y, p.z, col, 'metallic_forged');
      }
    }
  }

  // 3. Asymmetric ward bit teeth projecting along +v near the tip of the shank
  for (const tooth of bitPattern) {
    for (let u = tooth.uStart; u <= tooth.uEnd; u++) {
      for (let v = 1; v <= tooth.depth; v++) {
        const p = toWorld(u, v);
        for (let dy = 0; dy <= 1; dy++) {
          const y = baseY + dy;
          if (!inBounds(p.x, y, p.z)) continue;
          const isMuddy = mudAtBit && v >= tooth.depth - 1 && ((u + v) % 3 === 0);
          if (isMuddy) {
            g.set(p.x, y, p.z, pal.mudBlueBlack, 'matte_organic');
          } else {
            g.set(p.x, y, p.z, dy === 1 ? metalBright : metalMid, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * 3. Threads three distinct medieval keys (tarnished brass sluice key, heavy
 * forged iron trapdoor key, and patinated bronze cellar-bolt key) onto the shackle.
 */
function buildThreeTrapdoorKeys(g, pal) {
  const pinX = CX - 8;
  const pinZ = CZ;

  // Key 1: Long tarnished-brass sluice-gate key fanned upward-right (-0.48 rad)
  sculptKey(g, pal, {
    originX: pinX + 2,
    originZ: pinZ - 3,
    baseY: 4,
    angle: -0.46,
    shaftLen: 33,
    bowR: 5.0,
    bowHoleR: 2.6,
    metalDark: pal.brassDark,
    metalMid: pal.brassMid,
    metalBright: pal.brassBright,
    bitPattern: [
      { uStart: 22, uEnd: 24, depth: 7 },
      { uStart: 25, uEnd: 26, depth: 4 },
      { uStart: 27, uEnd: 29, depth: 8 },
      { uStart: 30, uEnd: 32, depth: 5 },
    ],
    mudAtBit: true,
  });

  // Key 2: Heavy forged dark-iron trapdoor skeleton key extending straight-right (+0.04 rad)
  sculptKey(g, pal, {
    originX: pinX + 2,
    originZ: pinZ,
    baseY: 6,
    angle: 0.05,
    shaftLen: 36,
    bowR: 5.5,
    bowHoleR: 2.8,
    metalDark: pal.ironDark,
    metalMid: pal.ironBody,
    metalBright: pal.ironHighlight,
    bitPattern: [
      { uStart: 24, uEnd: 27, depth: 9 },
      { uStart: 28, uEnd: 29, depth: 3 },
      { uStart: 30, uEnd: 31, depth: 8 },
      { uStart: 32, uEnd: 35, depth: 9 },
    ],
    mudAtBit: true,
  });

  // Key 3: Shorter patinated bronze cellar-bolt key fanned downward-right (+0.54 rad)
  sculptKey(g, pal, {
    originX: pinX + 2,
    originZ: pinZ + 3,
    baseY: 3,
    angle: 0.54,
    shaftLen: 29,
    bowR: 4.5,
    bowHoleR: 2.2,
    metalDark: pal.bronzeDark,
    metalMid: pal.bronzeMid,
    metalBright: pal.bronzeBright,
    bitPattern: [
      { uStart: 19, uEnd: 21, depth: 6 },
      { uStart: 22, uEnd: 24, depth: 4 },
      { uStart: 25, uEnd: 28, depth: 7 },
    ],
    mudAtBit: false,
  });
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
    // Damp culvert slate resting pad
    slateDark: paint('ashlar', 0x323940),
    slateMid: paint('ashlar', 0x48525c),
    slateLight: paint('ashlar', 0x626e7a),
    // Blue-black moat-culvert mud, wet silt sheen & damp moss
    mudBlueBlack: paint('ashlar', 0x1c2628),
    mudSlate: paint('ashlar', 0x2b3a3c),
    wetSiltSheen: paint('glaze', 0x26383a),
    mossDark: paint('silk', 0x264424),
    mossBright: paint('silk', 0x446e34),
    // Wrought iron shackle & iron skeleton key (metallic_forged)
    ironDark: paint('metal', 0x22252b),
    ironBody: paint('metal', 0x393e47),
    ironHighlight: paint('metal', 0x5c6470),
    ironRust: paint('metal', 0x6e3c24),
    // Tarnished brass sluice key (metallic_forged)
    brassDark: paint('metal', 0x7c5a20),
    brassMid: paint('metal', 0xb88b34),
    brassBright: paint('metal', 0xe0b758),
    // Patinated bronze cellar key (metallic_forged)
    bronzeDark: paint('metal', 0x54442c),
    bronzeMid: paint('metal', 0x866c44),
    bronzeBright: paint('metal', 0x649482),
  };

  // 1. Damp mossy culvert slate slab grounded strictly flush at gy = 0..2
  buildDampCulvertSlate(g, pal);

  // 2. Square-arch wrought-iron shackle with bolted cross-pin & caked blue-black mud
  buildWroughtIronShackle(g, pal);

  // 3. Three fanned medieval keys (brass, iron, bronze) with distinct ward bit teeth
  buildThreeTrapdoorKeys(g, pal);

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
  min: Object.freeze({ x: -0.125, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.125, y: 0.045, z: 0.105 }),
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
  name: '带泥暗门钥',
  nameEn: 'Mud-Caked Trapdoor Key Shackle',
  lore: '方形熟铁扣串着三把齿纹迥异的黄铜与旧铁钥匙，扣眼沾满护城河暗渠特有的青黑腥泥。',
  category: 'relic',
  domain: 'quests_factions',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'key', 'shackle', 'mud', 'trapdoor', 'story_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic']),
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
